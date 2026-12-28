"""Observers and output feedback: a cart-pole balanced from measured position and angle."""

from dataclasses import dataclass

import numpy as np

from copt.control.lqr import linearise, lqr
from copt.control.plants import cartpole, rk4
from copt.noise import Noise
from copt.types import Array

PERIOD = 0.02
LIMIT = 20.0  # N
SENSOR = np.array([0.002, 0.005])  # standard deviations of the measured p (m) and theta (rad)
COST, EFFORT = np.diag([1.0, 10.0, 0.1, 0.1]), np.array([[0.05]])


def model() -> tuple[Array, Array]:
    """The cart-pole at the upright state. The first two states are measured."""
    return linearise(cartpole, np.zeros(4), np.zeros(1), PERIOD)


def full_order(a: Array, pole: float) -> Array:
    """Gain L that places every eigenvalue of A - L [I 0] at the given value."""
    n = len(a) // 2
    turned = np.linalg.solve(a[:n, n:].T, (a[:n, n:] @ a[n:, n:]).T).T  # A12 A22 inv(A12)
    rest = turned - pole * np.eye(n)
    top = a[:n, :n] + turned - 2 * pole * np.eye(n)
    return np.vstack([top, a[n:, :n] + np.linalg.solve(a[:n, n:], rest @ rest)])


def reduced_order(a: Array, pole: float) -> Array:
    """Gain N that places every eigenvalue of A22 - N A12 at the given value."""
    n = len(a) // 2
    return np.linalg.solve(a[:n, n:].T, (a[n:, n:] - pole * np.eye(n)).T).T


def spread(a: Array, w: Array) -> Array:
    """Stationary covariance of x+ = A x + noise with covariance W, by doubling the horizon."""
    total = w
    for _ in range(60):
        step = a @ total @ a.T
        total, a = total + step, a @ a
        if np.max(np.abs(step)) <= 1e-15 * np.max(np.abs(total)):
            break
    return total


@dataclass(frozen=True)
class Setup:
    source: str  # "state", "full" or "reduced": what the feedback uses
    speed: float = 10.0  # 1/s, the observer error decays like exp(-speed t)
    noise: float = 1.0  # factor on SENSOR
    load: float = 0.0  # N, constant force on the cart that the model does not contain
    integral: bool = False


@dataclass(frozen=True)
class Run:
    xs: list[Array]
    estimates: list[Array]
    us: list[float]


def feedback(a: Array, b: Array, integral: bool) -> Array:
    """LQR gain on the state and, if wanted, on the sum of the measured position."""
    if not integral:
        return np.hstack([lqr(a, b, COST, EFFORT).K, np.zeros((1, 1))])
    wide = np.zeros((5, 5))
    wide[:4, :4], wide[4, 0], wide[4, 4] = a, PERIOD, 1.0
    cost = np.diag([*np.diag(COST), 1.0])
    return lqr(wide, np.vstack([b, [[0.0]]]), cost, EFFORT).K


def simulate(setup: Setup, x: Array, steps: int, seed: int = 1) -> Run:
    """Nonlinear closed loop. The estimate starts at zero. It ends when the pole lies flat."""
    a, b = model()
    gain = feedback(a, b, setup.integral)[0]
    pole = float(np.exp(-setup.speed * PERIOD))
    full, reduced = full_order(a, pole), reduced_order(a, pole)
    stream = Noise(seed)
    guess, inner, total = np.zeros(4), np.zeros(2), 0.0
    xs, estimates, us = [x], [], []
    for k in range(steps + 1):
        y = xs[-1][:2] + setup.noise * stream.gaussians(SENSOR)
        if setup.source == "state":
            guess = xs[-1]
        elif setup.source == "reduced":
            if k == 0:
                inner = -reduced @ y
            guess = np.concatenate([y, inner + reduced @ y])
        estimates.append(guess)
        if k == steps or abs(xs[-1][1]) > np.pi / 2:
            break
        wanted = -float(gain[:4] @ guess) - gain[4] * total
        u = np.array([np.clip(wanted, -LIMIT, LIMIT)])
        if u[0] == wanted:  # no accumulation while the force is limited
            total += PERIOD * y[0]
        us.append(float(u[0]))
        # Model prediction, corrected by the measured output or by the measured change of it.
        inner = (a @ guess + b @ u)[2:] - reduced @ (a @ guess + b @ u)[:2]
        guess = a @ guess + b @ u + full @ (y - guess[:2])
        xs.append(rk4(cartpole, xs[-1], u + setup.load, PERIOD))
    return Run(xs, estimates, us)
