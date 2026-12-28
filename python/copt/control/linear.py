"""Linear systems x' = Ax + Bu: the matrix exponential and discrete-time models of the plant."""

import math

import numpy as np

from copt.control.plants import cartpole, jacobians
from copt.types import Array

TERMS = 13  # for a norm of at most 1/2 the remainder of the series is below 1e-15


def series(m: Array, terms: int) -> Array:
    """I + M + M^2/2! + ... up to the power terms."""
    total = term = np.eye(len(m))
    for k in range(1, terms + 1):
        term = term @ m / k
        total = total + term
    return total


def expm(m: Array) -> Array:
    """Matrix exponential by scaling and squaring: exp(M) = exp(M / 2^s)^(2^s)."""
    size = float(np.max(np.sum(np.abs(m), axis=1)))
    if not math.isfinite(size):
        raise ValueError("the matrix has entries that are not finite")
    squarings = max(0, math.ceil(math.log2(size)) + 1) if size else 0
    power = series(m / 2**squarings, TERMS)
    for _ in range(squarings):
        power = power @ power
    return power


def held(a: Array, b: Array, dt: float) -> Array:
    """[[A, B], [0, 0]] dt, the matrix of the state extended by a constant input."""
    n, m = b.shape
    return np.block([[a, b], [np.zeros((m, n + m))]]) * dt


def discretise(a: Array, b: Array, dt: float) -> tuple[Array, Array]:
    """Exact Ad and Bd for an input held over dt (zero-order hold)."""
    top = expm(held(a, b, dt))[: len(a)]
    return top[:, : len(a)], top[:, len(a) :]


def truncated(a: Array, b: Array, dt: float, order: int) -> tuple[Array, Array]:
    """Ad and Bd of the explicit Euler method (order 1) or the classical RK4 method (order 4)."""
    top = series(held(a, b, dt), order)[: len(a)]
    return top[:, : len(a)], top[:, len(a) :]


def rollout(ad: Array, bd: Array, x: Array, us: Array) -> Array:
    """States x_0 .. x_N of the discrete-time model, one per row."""
    xs = [x]
    for u in us:
        xs.append(ad @ xs[-1] + bd @ u)
    return np.array(xs)


def cart(upright: bool) -> tuple[Array, Array]:
    """Cart-pole linearised at the upright or at the hanging equilibrium point."""
    angle = 0.0 if upright else math.pi
    return jacobians(cartpole, np.array([0.0, angle, 0.0, 0.0]), np.zeros(1))
