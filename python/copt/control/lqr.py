"""Discrete-time linear quadratic regulator."""

from dataclasses import dataclass

import numpy as np

from copt.control.plants import Dynamics, jacobians
from copt.types import Array


@dataclass(frozen=True)
class Regulator:
    K: Array  # u = -K x
    P: Array  # x'Px is the optimal cost from x
    iterations: int


def discretise(a: Array, b: Array, dt: float) -> tuple[Array, Array]:
    """Exact discretisation for an input held over dt: exp([[A, B], [0, 0]] dt)."""
    n, m = b.shape
    block = np.zeros((n + m, n + m))
    block[:n, :n], block[:n, n:] = a * dt / 1024, b * dt / 1024
    power, term = np.eye(n + m), np.eye(n + m)
    for k in range(1, 9):
        term = term @ block / k
        power = power + term
    for _ in range(10):  # exp(M) = exp(M / 1024)^1024
        power = power @ power
    return power[:n, :n], power[:n, n:]


def linearise(f: Dynamics, x: Array, u: Array, dt: float) -> tuple[Array, Array]:
    return discretise(*jacobians(f, x, u), dt)


def riccati(a: Array, b: Array, q: Array, r: Array, p: Array) -> tuple[Array, Array]:
    """One step of dynamic programming: the gain, and the cost matrix one step earlier."""
    k = np.linalg.solve(r + b.T @ p @ b, b.T @ p @ a)
    return k, q + a.T @ p @ (a - b @ k)


def lqr(a: Array, b: Array, q: Array, r: Array, tol: float = 1e-10) -> Regulator:
    """Value iteration from P = Q until the cost matrix stops changing."""
    p = q
    for n in range(1, 20001):
        k, new = riccati(a, b, q, r, p)
        if not np.isfinite(new).all():
            break
        if np.max(np.abs(new - p)) <= tol * np.max(np.abs(new)):
            return Regulator(k, new, n)
        p = new
    raise ValueError("the Riccati recursion did not converge: (A, B) may not be stabilisable")
