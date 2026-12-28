"""Adaptive control: a scalar plant, and a two-link arm that picks up an unknown payload."""

from collections.abc import Callable
from typing import Literal

import numpy as np

from copt.control.plants import GRAVITY, rk4
from copt.types import Array

Signal = Callable[[float], float]
Path = Literal["hold", "sweep"]


def integrate(f: Callable[[Array, float], Array], z: Array, seconds: float, dt: float) -> Array:
    """States after every step of dt. It ends early when a component exceeds 1e6."""
    rows, clock = [np.append(z, 0.0)], np.array([1.0])
    for _ in range(round(seconds / dt)):
        # Time is integrated as an additional state, so f sees it at the stages of the step.
        rows.append(rk4(lambda v, one: np.append(f(v[:-1], float(v[-1])), one), rows[-1],
                        clock, dt))
        if np.max(np.abs(rows[-1][:-1])) > 1e6:
            break
    return np.array(rows)[:, :-1]


def reference_model(a: float, b: float, reference: Signal, rate: float, seconds: float) -> Array:
    """Rows (x, x_m, k_x, k_r) for x' = a x + b u, u = k_x x + k_r r, x_m' = -2 x_m + 2 r."""
    side = np.sign(b)

    def f(z: Array, t: float) -> Array:
        x, model, kx, kr = z
        r = reference(t)
        e = x - model
        return np.array([a * x + b * (kx * x + kr * r), 2 * (r - model),
                         -rate * side * e * x, -rate * side * e * r])

    return integrate(f, np.zeros(4), seconds, 0.01)


def regulator(
    a: float, disturbance: float, rate: float, leak: float, seconds: float, lag: float = 0.0
) -> Array:
    """Rows (x, k, ..) for x' = a x + u + d, u = -k x, k' = rate (x^2 - leak k), from x = 1.

    A positive lag passes u through two first-order filters that the design does not know.
    """

    def f(z: Array, _: float) -> Array:
        x, k, first, second = z
        push = second if lag else -k * x
        slow = [(-k * x - first) / lag, (first - second) / lag] if lag else [0.0, 0.0]
        return np.array([a * x + push + disturbance, rate * (x**2 - leak * k), *slow])

    return integrate(f, np.array([1.0, 0.0, 0.0, 0.0]), seconds, 0.005)


def l1_controller(
    theta: float, reference: Signal, rate: float, bandwidth: float, seconds: float
) -> Array:
    """Rows (x, x_hat, theta_hat, u) of L1 adaptive control for x' = -2x + u + theta x."""

    def f(z: Array, t: float) -> Array:
        x, guess, estimate, u = z
        return np.array([
            -2 * x + u + theta * x,
            -2 * guess + u + estimate * x,
            -rate * (guess - x) * x,
            -bandwidth * (u + estimate * x - 2 * reference(t)),
        ])

    return integrate(f, np.zeros(4), seconds, min(0.01, 0.5 / np.sqrt(rate)))


def pi_controller(theta: float, reference: Signal, bandwidth: float, seconds: float) -> Array:
    """Rows (x, u) for the limit of the L1 controller for an infinite adaptation rate."""

    def f(z: Array, t: float) -> Array:
        x, area = z
        u = -bandwidth * (x + area)
        return np.array([(theta - 2) * x + u, 2 * (x - reference(t))])

    rows = integrate(f, np.zeros(2), seconds, 0.01)
    return np.column_stack([rows[:, 0], -bandwidth * (rows[:, 0] + rows[:, 1])])


def filter_norm(bandwidth: float) -> float:
    """L1 norm of s / ((s + 2)(s + bandwidth)), the integral of its absolute impulse response."""
    # The step response starts and ends at zero with one extremum: the norm is twice its height.
    peak = np.log(bandwidth / 2) / (bandwidth - 2)
    return float(2 * (np.exp(-2 * peak) - np.exp(-bandwidth * peak)) / (bandwidth - 2))


UPPER, LOWER = 0.5, 0.4  # m, lengths of the links
ELBOW, HAND = 2.0, 0.5  # kg, known masses at the elbow and at the hand
FRICTION = np.array([1.5, 0.8])  # N m s/rad, unknown to the controller
STIFF, DAMP = 4.0, np.array([8.0, 4.0])  # 1/s, and N m s/rad
PICKUP = 4.0  # s
DT = 0.01


def matrices(q: Array, dq: Array, elbow: float, hand: float) -> tuple[Array, Array, Array]:
    """M, C and g of a planar arm with point masses. q[0] is measured from the horizontal."""
    bend, both = np.cos(q[1]), LOWER * np.cos(q[0] + q[1])
    mixed, side = hand * UPPER * LOWER * bend, hand * UPPER * LOWER * np.sin(q[1])
    m22 = hand * LOWER**2
    m = np.array([[(elbow + hand) * UPPER**2 + m22 + 2 * mixed, m22 + mixed], [m22 + mixed, m22]])
    c = np.array([[-side * dq[1], -side * (dq[0] + dq[1])], [side * dq[0], 0.0]])
    shoulder = UPPER * np.cos(q[0])
    g = GRAVITY * np.array([(elbow + hand) * shoulder + hand * both, hand * both])
    return m, c, g


def regressor(q: Array, dq: Array, v: Array, dv: Array) -> Array:
    """Y with Y (payload, d1, d2) = M dv + C v + g + diag(d) v for the unknown part."""
    m, c, g = matrices(q, dq, 0.0, 1.0)
    return np.column_stack([m @ dv + c @ v + g, np.diag(v)])


def target(path: Path, t: float) -> tuple[Array, Array, Array]:
    """Desired angles with their first and second derivatives."""
    rest = np.array([0.6, 0.9])
    if path == "hold":
        return rest, np.zeros(2), np.zeros(2)
    size, w = np.array([[0.4, 0.2], [0.5, 0.25]]), np.array([[1.0, 2.3], [1.4, 3.1]])
    phase = w * t
    return (rest + np.sum(size * np.sin(phase), axis=1), np.sum(size * w * np.cos(phase), axis=1),
            -np.sum(size * w**2 * np.sin(phase), axis=1))


def pick_up(
    path: Path, payload: float, rate: float, leak: float, shake: float, seconds: float
) -> Array:
    """Rows (q, dq, estimates) of the Slotine-Li controller. The payload is attached at PICKUP.

    rate 0 keeps the estimates at zero. shake is the amplitude of a disturbance torque.
    """
    def f(z: Array, t: float) -> Array:
        q, dq, guess = z[:2], z[2:4], z[4:]
        want, dwant, ddwant = target(path, t)
        v = dwant - STIFF * (q - want)
        dv = ddwant - STIFF * (dq - dwant)
        s = dq - v
        m, c, g = matrices(q, dq, ELBOW, HAND)
        y = regressor(q, dq, v, dv)
        torque = m @ dv + c @ v + g + y @ guess - DAMP * s
        m, c, g = matrices(q, dq, ELBOW, HAND + (payload if t >= PICKUP else 0.0))
        noise = shake * np.sin(np.array([7.0, 11.0]) * t)
        ddq = np.linalg.solve(m, torque + noise - c @ dq - g - FRICTION * dq)
        return np.concatenate([dq, ddq, -rate * (y.T @ s + leak * guess)])

    want, dwant, _ = target(path, 0.0)
    return integrate(f, np.concatenate([want, dwant, np.zeros(3)]), seconds, DT)


def tracking_error(rows: Array, path: Path) -> Array:
    """Length of the vector of the two angle errors at every sample."""
    return np.array([
        np.linalg.norm(z[:2] - target(path, k * DT)[0]) for k, z in enumerate(rows)
    ])
