"""Plants used by the control pages, with a common integrator."""

from collections.abc import Callable

import numpy as np

from copt.types import Array

GRAVITY = 9.81
CART, POLE, LENGTH = 1.0, 0.2, 0.6  # kg, kg, m
FRAME, INERTIA, ARM = 1.0, 0.01, 0.2  # planar multirotor: kg, kg m^2, m

Dynamics = Callable[[Array, Array], Array]


def cart_pole(cart: float, pole: float, length: float) -> Dynamics:
    """State (p, theta, v, omega). theta = 0 is upright and the pole tip is at p + L sin(theta)."""

    def f(x: Array, u: Array) -> Array:
        _, theta, v, omega = x
        s, c, total = np.sin(theta), np.cos(theta), cart + pole
        push = (u[0] + pole * length * omega**2 * s) / total
        alpha = (GRAVITY * s - c * push) / (length * (1 - pole * c**2 / total))
        return np.array([v, omega, push - pole * length * alpha * c / total, alpha])

    return f


cartpole = cart_pole(CART, POLE, LENGTH)


def multirotor(mass: float, inertia: float = INERTIA, arm: float = ARM) -> Dynamics:
    """Planar multirotor with the state (x, z, theta, vx, vz, omega) and the thrusts (rear, front).

    z points up. A positive pitch theta tilts the thrust towards positive x.
    """

    def f(x: Array, u: Array) -> Array:
        total = (u[0] + u[1]) / mass
        s, c = np.sin(x[2]), np.cos(x[2])
        return np.array([
            x[3], x[4], x[5], total * s, total * c - GRAVITY, arm * (u[0] - u[1]) / inertia,
        ])

    return f


planar_multirotor = multirotor(FRAME)


def pendulum(x: Array, u: Array) -> Array:
    """State (theta, omega) of a pendulum with unit mass and length. theta = 0 is upright."""
    return np.array([x[1], GRAVITY * np.sin(x[0]) + u[0]])


def double_integrator(x: Array, u: Array) -> Array:
    """State (position, velocity) of a unit mass pushed by the force u."""
    return np.array([x[1], u[0] + 0 * x[1]])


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
