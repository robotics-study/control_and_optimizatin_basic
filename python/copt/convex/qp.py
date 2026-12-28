"""Quadratic programming by a primal-dual interior-point method (Mehrotra predictor-corrector).

minimize (1/2) x'Px + q'x   subject to   Gx <= h,  Ax = b
"""

from collections.abc import Callable
from dataclasses import dataclass, field

import numpy as np

from copt.types import Array

LIMIT = 40
TOLERANCE = 1e-9
DIVERGED = 1e8  # multipliers of an infeasible problem grow without bound
REGULAR = 1e-10  # keeps the KKT matrix invertible when rows of A are dependent


@dataclass(frozen=True)
class Problem:
    P: Array
    q: Array
    G: Array
    h: Array
    A: Array = field(default_factory=lambda: np.zeros((0, 0)))
    b: Array = field(default_factory=lambda: np.zeros(0))


@dataclass(frozen=True)
class Solution:
    x: Array
    z: Array  # multipliers of Gx <= h
    y: Array  # multipliers of Ax = b
    solved: bool  # False when the residuals do not vanish, which means infeasible or unbounded
    gaps: list[float]  # s.z before each iteration
    path: list[Array]  # x before each iteration


# Factorizes [P + G'diag(w)G, A'; A, -REGULAR I] and returns the solution for a right side.
Factorization = Callable[[Problem, Array], Callable[[Array], Array]]


def dense(problem: Problem, w: Array) -> Callable[[Array], Array]:
    P, G, p = problem.P, problem.G, len(problem.b)
    A = problem.A if p else np.zeros((0, len(P)))
    kkt = np.block([[P + G.T @ (w[:, None] * G), A.T], [A, -REGULAR * np.eye(p)]])
    return lambda right: np.linalg.solve(kkt, right)


def longest(v: Array, dv: Array) -> float:
    """Largest step in (0, 1] that keeps v + t dv nonnegative."""
    shrinking = dv < 0
    return min(1.0, float(np.min(-v[shrinking] / dv[shrinking]))) if shrinking.any() else 1.0


def solve(problem: Problem, factorize: Factorization = dense) -> Solution:
    P, q, G, h, b = problem.P, problem.q, problem.G, problem.h, problem.b
    n, m, p = len(q), len(h), len(b)
    A = problem.A if p else np.zeros((0, n))
    x, y, z = np.zeros(n), np.zeros(p), np.ones(m)
    s = np.maximum(h, 1.0)
    scale = 1 + max(float(np.max(np.abs(v), initial=0.0)) for v in (q, h, b))
    gaps: list[float] = []
    path: list[Array] = []
    for _ in range(LIMIT):
        dual = P @ x + q + G.T @ z + A.T @ y
        slack = G @ x + s - h
        equal = A @ x - b
        gap = float(s @ z)
        gaps.append(gap)
        path.append(x)
        worst = max(float(np.max(np.abs(v), initial=0.0)) for v in (dual, slack, equal))
        if worst < TOLERANCE * scale and gap < TOLERANCE * scale:
            return Solution(x, z, y, True, gaps, path)
        # Eliminating ds and dz leaves a symmetric system in dx and dy.
        eliminate = factorize(problem, z / s)

        def newton(target: Array) -> tuple[Array, Array, Array, Array]:
            """Step toward s_i z_i = s_i z_i - target_i and zero residuals."""
            rhs = np.concatenate([-dual - G.T @ ((z * slack - target) / s), -equal])  # noqa: B023
            step = eliminate(rhs)  # noqa: B023
            dx, dy = step[:n], step[n:]
            ds = -slack - G @ dx  # noqa: B023
            return dx, dy, ds, -(target + z * ds) / s  # noqa: B023

        try:
            _, _, ds, dz = newton(s * z)
        except np.linalg.LinAlgError:  # slacks of an infeasible problem became too small
            break
        t = min(longest(s, ds), longest(z, dz))
        # The predictor shows how far the gap can fall. The less it falls, the more centering.
        sigma = (float((s + t * ds) @ (z + t * dz)) / gap) ** 3
        dx, dy, ds, dz = newton(s * z + ds * dz - sigma * gap / m)
        t = min(1.0, 0.99 * min(longest(s, ds), longest(z, dz)))
        x, y, s, z = x + t * dx, y + t * dy, s + t * ds, z + t * dz
        if np.max(z) > DIVERGED * scale:
            break
    return Solution(x, z, y, False, gaps, path)
