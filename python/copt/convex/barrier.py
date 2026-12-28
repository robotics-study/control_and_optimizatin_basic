"""The logarithmic barrier method for a linear program: minimize c.x subject to Gx <= h."""

from dataclasses import dataclass

import numpy as np

from copt.types import Array


@dataclass(frozen=True)
class Centre:
    t: float
    x: Array  # minimizer of t c.x - sum log(h - Gx)
    newton: int  # Newton steps used
    gap: float  # m / t, a bound on c.x - p*


def centre(c: Array, G: Array, h: Array, t: float, x: Array) -> tuple[Array, int]:
    """Newton's method with backtracking, started from a strictly feasible x."""

    def value(z: Array) -> float:
        slack = h - G @ z
        return t * float(c @ z) - float(np.log(slack).sum()) if (slack > 0).all() else np.inf

    for step in range(100):
        d = 1 / (h - G @ x)
        gradient = t * c + G.T @ d
        dx = -np.linalg.solve(G.T @ ((d * d)[:, None] * G), gradient)
        slope = float(gradient @ dx)
        if -slope / 2 < 1e-9:
            return x, step
        size, now = 1.0, value(x)
        while value(x + size * dx) > now + 0.1 * size * slope and size > 1e-12:
            size *= 0.5
        x = x + size * dx
    return x, 100


def barrier(
    c: Array, G: Array, h: Array, x: Array, t: float = 1.0, mu: float = 5.0, tol: float = 1e-6,
) -> list[Centre]:
    """Points of the central path at t, mu t, mu^2 t, ... until the gap m / t is below tol."""
    path: list[Centre] = []
    while True:
        x, steps = centre(c, G, h, t, x)
        path.append(Centre(t, x, steps, len(h) / t))
        if len(h) / t < tol:
            return path
        t *= mu
