"""Input-output linearization of a pendulum with an uncertain mass and of the cart-pole."""

import math
from collections.abc import Callable

import numpy as np

from copt.control.lqr import linearise, lqr
from copt.control.plants import CART, GRAVITY, LENGTH, POLE, cartpole, pendulum, rk4
from copt.control.scenarios import Q, R
from copt.types import Array

DT = 0.01
Scalar = Callable[[Array], float]
MODEL = 1.0  # kg, mass that the controller of the pendulum assumes


def lie(h: Scalar, f: Callable[[Array], Array], eps: float = 1e-4) -> Scalar:
    """Lie derivative of h along f by a central difference in the direction f(x)."""
    return lambda x: (h(x + eps * f(x)) - h(x - eps * f(x))) / (2 * eps)


def torque(x: Array, target: float, kp: float, kd: float, cancel: bool) -> float:
    """PD torque on a pendulum of the assumed mass, with or without cancellation of gravity."""
    v = -kp * (x[0] - target) - kd * x[1]
    return float(MODEL * (v - (GRAVITY * math.sin(x[0]) if cancel else 0)))


def hold(
    mass: float, target: float, kp: float, cancel: bool, start: float, steps: int
) -> Array:
    """Rows (theta, omega, torque) of a pendulum with a point mass, released at rest at start."""
    kd = 2 * math.sqrt(kp)  # critically damped if the model is exact
    x, rows = np.array([start, 0.0]), []
    for _ in range(steps + 1):
        u = torque(x, target, kp, kd, cancel)
        rows.append([*x, u])
        x = rk4(pendulum, x, np.array([u / mass]), DT)
        if abs(x[0]) > math.pi:
            break
    return np.array(rows)


def resting(mass: float, target: float, kp: float, cancel: bool) -> float:
    """Resting angle nearest to upright that attracts from upright, for a |target| below pi."""
    ratio = MODEL / mass
    side = -1 if target < 0 else 1

    def outward(angle: float) -> float:
        """Acceleration at rest away from upright. It is negative at pi."""
        lift = (1 - ratio) if cancel else 1.0
        return side * (GRAVITY * lift * math.sin(angle) - ratio * kp * (angle - target))

    grid = [side * math.pi * n / 400 for n in range(401)]
    low, high = next(
        (a, b) for a, b in zip(grid, grid[1:], strict=False) if outward(a) >= 0 > outward(b)
    )
    for _ in range(50):
        middle = (low + high) / 2
        low, high = (middle, high) if outward(middle) >= 0 else (low, middle)
    return low


def force(x: Array, v: float, output: str) -> float:
    """Force that gives the output p or theta of the cart-pole the acceleration v."""
    s, c, total = math.sin(x[1]), math.cos(x[1]), CART + POLE
    if output == "p":
        push, alpha = v, (GRAVITY * s - c * v) / LENGTH
    else:
        push, alpha = (GRAVITY * s - LENGTH * v) / c, v
    # Horizontal momentum balance of cart and pole for the two accelerations.
    return float(total * push + POLE * LENGTH * (alpha * c - x[3] ** 2 * s))


def internal(x: Array) -> Array:
    """Coordinates of the internal dynamics for the output theta. The force acts on neither."""
    s, c = math.sin(x[1]), math.cos(x[1])
    return np.array([x[0] + LENGTH * math.log((1 + s) / c), x[2] + LENGTH * x[3] / c])


def drive(output: str, x: Array, kp: float, steps: int) -> tuple[list[Array], list[float]]:
    """Cart-pole with a linearized output p or theta, or with LQR on the full state."""
    kd = 2 * math.sqrt(kp)
    a, b = linearise(cartpole, np.zeros(4), np.zeros(1), DT)
    gain = lqr(a, b, Q, R).K[0]
    xs, us = [x], []
    for _ in range(steps):
        x = xs[-1]
        if output == "lqr":
            u = -float(gain @ x)
        else:
            i = 0 if output == "p" else 1
            u = force(x, -kp * x[i] - kd * x[i + 2], output)
        us.append(u)
        xs.append(rk4(cartpole, x, np.array([u]), DT))
        if abs(xs[-1][1]) > 1.4:  # the pole has fallen
            break
    return xs, us
