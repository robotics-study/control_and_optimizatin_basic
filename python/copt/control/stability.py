"""Lyapunov analysis of a pendulum held upright by a torque-limited state feedback."""

from dataclasses import dataclass

import numpy as np

from copt.control.plants import jacobians, pendulum, rk4
from copt.types import Array


@dataclass(frozen=True)
class Feedback:
    kp: float
    kd: float
    limit: float

    def __call__(self, x: Array) -> Array:
        u = -self.kp * x[0] - self.kd * x[1]
        return np.array([min(max(u, -self.limit), self.limit)])


def closed_loop(k: Feedback) -> Array:
    """Jacobian of the closed loop at the upright equilibrium."""
    a, b = jacobians(pendulum, np.zeros(2), np.zeros(1))
    return a - b @ np.array([[k.kp, k.kd]])


def lyapunov(a: Array, q: Array) -> Array:
    """P with A'P + PA = -Q. The equation is linear in the entries of P."""
    eye = np.eye(len(a))
    return np.linalg.solve(np.kron(a.T, eye) + np.kron(eye, a.T), -q.ravel()).reshape(a.shape)


def decrease(p: Array, k: Feedback, x: Array) -> float:
    """Time derivative of V = x'Px along the nonlinear closed loop."""
    return 2 * float(x @ p @ pendulum(x, k(x)))


def region(p: Array, k: Feedback, angles: int = 180, radii: int = 200) -> float:
    """Largest sampled c such that V decreases on every sampled state with 0 < V <= c."""
    root = np.linalg.cholesky(np.linalg.inv(p))  # maps the unit circle to V = 1
    for r in np.arange(1, radii + 1) * 0.05:
        for a in np.arange(angles) * 2 * np.pi / angles:
            if decrease(p, k, r * root @ np.array([np.cos(a), np.sin(a)])) >= 0:
                return float((r - 0.05) ** 2)
    return float((radii * 0.05) ** 2)


def simulate(k: Feedback, x: Array, dt: float, steps: int) -> list[Array]:
    path = [x]
    for _ in range(steps):
        path.append(rk4(pendulum, path[-1], k(path[-1]), dt))
    return path
