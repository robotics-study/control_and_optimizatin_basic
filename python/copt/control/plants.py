"""Plants used by the control pages, with a common integrator."""

from collections.abc import Callable

import numpy as np

from copt.types import Array

GRAVITY = 9.81
CART, POLE, LENGTH = 1.0, 0.2, 0.6  # kg, kg, m

Dynamics = Callable[[Array, Array], Array]


def cartpole(x: Array, u: Array) -> Array:
    """State (p, theta, v, omega). theta = 0 is upright and the pole tip is at p + L sin(theta)."""
    _, theta, v, omega = x
    s, c, total = np.sin(theta), np.cos(theta), CART + POLE
    push = (u[0] + POLE * LENGTH * omega**2 * s) / total
    alpha = (GRAVITY * s - c * push) / (LENGTH * (1 - POLE * c**2 / total))
    return np.array([v, omega, push - POLE * LENGTH * alpha * c / total, alpha])


def pendulum(x: Array, u: Array) -> Array:
    """State (theta, omega) of a pendulum with unit mass and length. theta = 0 is upright."""
    return np.array([x[1], GRAVITY * np.sin(x[0]) + u[0]])


def rk4(f: Dynamics, x: Array, u: Array, dt: float) -> Array:
    """One step with the input held constant."""
    k1 = f(x, u)
    k2 = f(x + dt / 2 * k1, u)
    k3 = f(x + dt / 2 * k2, u)
    k4 = f(x + dt * k3, u)
    return x + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)


def jacobians(f: Dynamics, x: Array, u: Array, eps: float = 1e-5) -> tuple[Array, Array]:
    """df/dx and df/du by central differences."""
    a = [(f(x + e, u) - f(x - e, u)) / (2 * eps) for e in eps * np.eye(len(x))]
    b = [(f(x, u + e) - f(x, u - e)) / (2 * eps) for e in eps * np.eye(len(u))]
    return np.array(a).T, np.array(b).T
