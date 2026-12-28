"""LQG control and loop transfer recovery: a cart-pole balanced from one sensor."""

from collections.abc import Callable
from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from copt.control import kalman, linear
from copt.control.lqr import lqr
from copt.control.margins import GRID, crossings
from copt.control.observer import COST, EFFORT, LIMIT
from copt.control.plants import LENGTH, cartpole, rk4
from copt.convex.regression import least_squares
from copt.noise import Noise
from copt.types import Array

STEP = 0.004  # s, integration step of plant and filter
DRIFT = np.diag([0.0, 0.0, 5e-3, 2e-2])  # intensity of the disturbance: m2/s3 and rad2/s3


@dataclass(frozen=True)
class Sensor:
    c: Array  # linearized at the upright state
    read: Callable[[Array], Array]
    v: Array  # intensity of the measurement noise


SENSORS = {
    "cart": Sensor(np.array([[1.0, 0, 0, 0]]), lambda x: x[:1], np.array([[8e-8]])),
    "tip": Sensor(np.array([[1.0, LENGTH, 0, 0]]),
                  lambda x: np.array([x[0] + LENGTH * np.sin(x[1])]), np.array([[8e-8]])),
    "both": Sensor(np.eye(4)[:2], lambda x: x[:2], np.diag([8e-8, 5e-7])),
}


def average_cost(
    a: Array, b: Array, c: Array, q: Array, r: Array, w: Array, v: Array
) -> tuple[float, float]:
    """Least average cost per step of discrete-time LQG: with a known state, and what is added."""
    best = lqr(a, b, q, r)
    gain, p = kalman.steady(a, c, w, v)
    after = p - gain @ c @ p
    s = r + b.T @ best.P @ b
    return float(np.trace(best.P @ w)), float(np.trace(best.K.T @ s @ best.K @ after))


def care(a: Array, b: Array, q: Array, r: Array) -> tuple[Array, Array]:
    """Gain K and stabilizing P of A'P + PA - PB inv(R) B'P + Q = 0.

    The Newton iteration H <- (H + inv(H)) / 2 tends to the matrix sign of the Hamiltonian. Its
    stable subspace, the span of [I, P], is the null space of sign(H) + I.
    """
    n = len(a)
    h = np.block([[a, -b @ np.linalg.solve(r, b.T)], [-q, -a.T]])
    for _ in range(60):
        inverse = np.linalg.inv(h)
        scale = np.sqrt(np.linalg.norm(inverse) / np.linalg.norm(h))  # tends to one
        new = (scale * h + inverse / scale) / 2
        change, h = np.max(np.abs(new - h)), new
        if change <= 1e-9 * np.max(np.abs(h)):
            break
    else:
        raise ValueError("no stabilizing solution: the Hamiltonian has imaginary eigenvalues")
    left = np.vstack([h[:n, n:], h[n:, n:] + np.eye(n)])
    right = -np.vstack([h[:n, :n] + np.eye(n), h[n:, :n]])
    p = np.column_stack([least_squares(left, column) for column in right.T])
    p = (p + p.T) / 2
    return np.linalg.solve(r, b.T @ p), p


def filter_gain(a: Array, c: Array, w: Array, v: Array) -> Array:
    """Gain L of the stationary continuous-time Kalman filter: the dual regulator."""
    return care(a.T, c.T, w, v)[0].T


def transfer(a: Array, b: Array, c: Array) -> tuple[Array, Array]:
    """Numerators and denominator of C inv(sI - A) B, highest power first (Faddeev-LeVerrier)."""
    n = len(a)
    m, top, bottom = np.eye(n), [], [1.0]
    for k in range(1, n + 1):
        top.append(c @ m @ b)
        bottom.append(-float(np.trace(a @ m)) / k)
        m = a @ m + bottom[-1] * np.eye(n)
    return np.array(top), np.array(bottom)


def value(coefficients: Array, s: complex) -> NDArray[np.complex128]:
    """Polynomial with scalar or matrix coefficients at s."""
    total = np.zeros(coefficients.shape[1:], dtype=np.complex128)
    for c in coefficients:
        total = total * s + c
    return total


@dataclass(frozen=True)
class Design:
    a: Array
    b: Array
    c: Array
    k: Array  # feedback gain
    l: Array | None  # noqa: E741  filter gain, or None if the state itself is measured


Response = Callable[[float], complex]


def loop(d: Design) -> Response:
    """Loop transfer function at the plant input, L(jw)."""
    if d.l is None:
        top, bottom = transfer(d.a, d.b, d.k)
        return lambda w: complex(value(top, 1j * w)[0, 0] / value(bottom, 1j * w))
    plant, below = transfer(d.a, d.b, d.c)
    inner, under = transfer(d.a - d.b @ d.k - d.l @ d.c, d.l, d.k)

    def at(w: float) -> complex:
        s = 1j * w
        product = (value(inner, s) @ value(plant, s))[0, 0]
        return complex(product / (value(under, s) * value(below, s)))

    return at


@dataclass(frozen=True)
class Spare:
    """How far a stable loop is from instability."""

    distance: float  # smallest |1 + L|
    lower: float  # factors on the plant input for which the loop stays stable
    upper: float
    phase: float  # radians, in either direction
    delay: float  # s


def spare(at: Response) -> Spare:
    # The real axis is crossed left of the origin at -1/g if the factor g ends stability.
    # L is also real at zero frequency, where a pole at the origin would divide by zero.
    real = [at(w).real for w in (1e-9, *crossings(lambda w: at(w).imag))]
    gains = [-1 / v for v in real if v < 0]
    unit = crossings(lambda w: abs(at(w)) - 1)
    left = [float((np.pi + np.angle(at(w))) % (2 * np.pi)) for w in unit]
    return Spare(
        min(abs(1 + at(w)) for w in GRID),
        max((g for g in gains if g < 1), default=0.0),
        min((g for g in gains if g > 1), default=np.inf),
        min((min(v, 2 * np.pi - v) for v in left), default=np.inf),
        min((v / w for v, w in zip(left, unit, strict=True)), default=np.inf),
    )


def design(sensor: str | None, recovery: float = 0.0) -> Design:
    """LQR of the upright cart-pole, with a filter for the sensor unless the state is measured.

    recovery is the intensity of the additional noise at the plant input that the filter assumes.
    """
    a, b = linear.cart(True)
    k = care(a, b, COST, EFFORT)[0]
    if sensor is None:
        return Design(a, b, np.eye(4), k, None)
    s = SENSORS[sensor]
    return Design(a, b, s.c, k, filter_gain(a, s.c, DRIFT + recovery * b @ b.T, s.v))


@dataclass(frozen=True)
class Run:
    xs: list[Array]
    us: list[float]  # commanded force


def simulate(
    d: Design, sensor: str, factor: float, noise: float, start: float, steps: int, seed: int = 1
) -> Run:
    """Nonlinear cart-pole from the angle start with a filter that starts at zero.

    The plant receives factor times the commanded force. It ends when the pole lies flat.
    """
    s, stream = SENSORS[sensor], Noise(seed)
    deviation = noise * np.sqrt(np.diag(s.v) / STEP)
    z = np.concatenate([[0.0, start, 0.0, 0.0], np.zeros(4)])
    xs, us = [z[:4]], []

    def command(z: Array) -> float:
        guess = z[:4] if d.l is None else z[4:]
        return float(np.clip(-(d.k @ guess)[0], -LIMIT, LIMIT))

    def moved(z: Array, error: Array) -> Array:
        u = np.array([command(z)])
        plant = cartpole(z[:4], factor * u)
        if d.l is None:
            return np.concatenate([plant, np.zeros(4)])
        filtered = d.a @ z[4:] + d.b @ u + d.l @ (s.read(z[:4]) + error - d.c @ z[4:])
        return np.concatenate([plant, filtered])

    for _ in range(steps):
        error = stream.gaussians(deviation)
        us.append(command(z))
        z = rk4(moved, z, error, STEP)
        xs.append(z[:4])
        if abs(z[1]) > np.pi / 2:
            break
    return Run(xs, us)
