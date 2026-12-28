"""Operator splitting (ADMM) for quadratic programs, with the iteration of OSQP.

minimize (1/2) x'Px + q'x   subject to   Cx = z,  l <= z <= u
"""

from dataclasses import dataclass, field, replace
from typing import Literal

import numpy as np

from copt.convex.kkt import ldl, substitute
from copt.convex.qp import Problem
from copt.types import Array

# primal infeasible: no x satisfies the constraints. dual infeasible: the cost is unbounded below.
Status = Literal["solved", "limit", "primal infeasible", "dual infeasible"]

SIGMA = 1e-6  # keeps P + sigma I positive definite
STIFF = 1e3  # factor on the penalty of equality constraints
CHECK = 10  # iterations between two tests of infeasibility and of the penalty


@dataclass(frozen=True)
class Settings:
    rho: float = 0.1
    relaxation: float = 1.6  # between 0 and 2
    scaled: bool = True
    adaptive: bool = True
    tolerance: float = 1e-4  # absolute and relative
    limit: int = 4000


@dataclass(frozen=True)
class Point:
    x: Array
    y: Array  # multipliers of Cx = z, positive where the upper bound is active


@dataclass(frozen=True)
class Solution:
    x: Array
    y: Array
    z: Array
    status: Status
    primal: list[float]  # |Cx - z| after every iteration
    dual: list[float]  # |Px + q + C'y|
    rho: list[float]  # penalty of every iteration, a change needs a new factorization
    path: list[Array] = field(default_factory=list)  # x after every iteration


def rows(problem: Problem) -> tuple[Array, Array, Array]:
    """C, l and u for the constraints Gx <= h and Ax = b."""
    free = np.full(len(problem.h), -np.inf)
    if not len(problem.b):
        return problem.G, free, problem.h
    return (
        np.vstack([problem.G, problem.A]), np.concatenate([free, problem.b]),
        np.concatenate([problem.h, problem.b]),
    )


def equilibrate(p: Array, q: Array, c: Array) -> tuple[Array, Array, float]:
    """Scales d of the variables, e of the rows and the factor of the cost.

    Every pass divides the rows of the KKT matrix by the root of their largest entry, which
    brings these entries close to 1.
    """
    d, e, factor = np.ones(len(q)), np.ones(len(c)), 1.0
    for _ in range(10):
        ps = factor * d[:, None] * p * d
        cs = e[:, None] * c * d
        above = np.maximum(np.max(np.abs(ps), axis=0), np.max(np.abs(cs), axis=0, initial=0.0))
        across = np.max(np.abs(cs), axis=1, initial=0.0)
        d = d / np.sqrt(np.where(above > 0, above, 1.0))
        e = e / np.sqrt(np.where(across > 0, across, 1.0))
        ps = factor * d[:, None] * p * d
        size = max(float(np.mean(np.max(np.abs(ps), axis=0))), factor * norm(d * q))
        factor /= size if size > 0 else 1.0
    return d, e, factor


def norm(v: Array) -> float:
    return float(np.max(np.abs(v), initial=0.0))


def support(low: Array, high: Array, y: Array) -> float:
    """Largest y'z over l <= z <= u, infinite when y points towards a missing bound."""
    up, down = y > 0, y < 0
    return float(high[up] @ y[up]) + float(low[down] @ y[down])


def solve(
    problem: Problem, settings: Settings | None = None, start: Point | None = None
) -> Solution:
    s = settings or Settings()
    c, low, high = rows(problem)
    n, m = len(problem.q), len(c)
    d, e, factor = (
        equilibrate(problem.P, problem.q, c) if s.scaled else (np.ones(n), np.ones(m), 1.0)
    )
    p, q, a = factor * d[:, None] * problem.P * d, factor * d * problem.q, e[:, None] * c * d
    floor, roof = e * low, e * high
    weight = np.where(low == high, STIFF, 1.0)
    x = np.zeros(n) if start is None else start.x / d
    y = np.zeros(m) if start is None else factor * start.y / e
    z = np.clip(a @ x, floor, roof)
    rho = s.rho
    factors: tuple[Array, Array] | None = None
    found = Solution(d * x, e * y / factor, z / e, "limit", [], [], [], [])
    for count in range(1, s.limit + 1):
        r = rho * weight
        if factors is None:
            factors = ldl(p + SIGMA * np.eye(n) + a.T @ (r[:, None] * a))
        ahead = substitute(*factors, SIGMA * x - q + a.T @ (r * z - y))
        beside = a @ ahead
        old_x, old_y = x, y
        x = s.relaxation * ahead + (1 - s.relaxation) * x
        mixed = s.relaxation * beside + (1 - s.relaxation) * z
        z = np.clip(mixed + y / r, floor, roof)
        y = y + r * (mixed - z)
        # The tests use the original units.
        real, multipliers, slack = d * x, e * y / factor, z / e
        cx, px, cy = c @ real, problem.P @ real, c.T @ multipliers
        primal, dual = norm(cx - slack), norm(px + problem.q + cy)
        found.primal.append(primal)
        found.dual.append(dual)
        found.rho.append(rho)
        found.path.append(real)
        sizes = max(norm(cx), norm(slack)), max(norm(px), norm(cy), norm(problem.q))
        done = replace(found, x=real, y=multipliers, z=slack)
        if primal <= s.tolerance * (1 + sizes[0]) and dual <= s.tolerance * (1 + sizes[1]):
            return replace(done, status="solved")
        if count % CHECK == 0:
            dx, dy = d * (x - old_x), e * (y - old_y) / factor
            big, wide = norm(dy), norm(dx)
            if big > 1e-10 and norm(c.T @ dy) <= 1e-4 * big and (
                support(low, high, np.where(np.abs(dy) > 1e-4 * big, dy, 0.0)) <= -1e-4 * big
            ):
                return replace(done, y=dy / big, status="primal infeasible")
            along = c @ dx
            if wide > 1e-10 and norm(problem.P @ dx) <= 1e-4 * wide and (
                problem.q @ dx <= -1e-4 * wide
                and np.all(along[np.isfinite(high)] <= 1e-4 * wide)
                and np.all(along[np.isfinite(low)] >= -1e-4 * wide)
            ):
                return replace(done, x=dx / wide, status="dual infeasible")
            ratio = (primal / max(sizes[0], 1e-12)) / max(dual / max(sizes[1], 1e-12), 1e-12)
            if s.adaptive and not 0.04 <= ratio <= 25:  # a change of rho by at least 5
                rho, factors = float(np.clip(rho * ratio**0.5, 1e-6, 1e6)), None
        found = done
    return found
