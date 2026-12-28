"""Quadratic penalty and augmented Lagrangian method for a convex QP.

minimize (1/2) x'Px + q'x   subject to   Gx <= h,  Ax = b
"""

from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from copt.convex.qp import Problem
from copt.types import Array

NEWTON = 100  # largest number of Newton steps in a round


@dataclass(frozen=True)
class Round:
    x: Array  # minimizer for the multipliers and the weight of this round
    z: Array  # multipliers of Gx <= h after the update
    y: Array  # multipliers of Ax = b after the update
    weight: float
    violation: float  # largest violation of a constraint at x
    condition: float  # condition number of the Hessian at x
    newton: int  # Newton steps of this round


def rows(problem: Problem) -> tuple[Array, Array]:
    """A and b, where a problem without equalities gets matrices without rows."""
    p = len(problem.b)
    return (problem.A if p else np.zeros((0, len(problem.q)))), problem.b


def value(problem: Problem, x: Array, z: Array, y: Array, weight: float) -> float:
    """The augmented Lagrangian. For z = 0 and y = 0 it is the quadratic penalty function."""
    a, b = rows(problem)
    push = np.maximum(z + weight * (problem.G @ x - problem.h), 0.0)
    pull = y + weight * (a @ x - b)
    outside = float(push @ push - z @ z + pull @ pull - y @ y) / (2 * weight)
    return float(x @ (problem.P @ x) / 2 + problem.q @ x) + outside


def minimize(
    problem: Problem, x: Array, z: Array, y: Array, weight: float
) -> tuple[Array, Array, int]:
    """Minimizer over x by Newton's method, the Hessian there and the number of steps.

    The function is piecewise quadratic, so the Newton step is exact once the set of rows with
    z + weight (Gx - h) > 0 is the right one.
    """
    a, b = rows(problem)
    count = 0
    while True:
        push = z + weight * (problem.G @ x - problem.h)
        active = problem.G[push > 0]
        slope = problem.P @ x + problem.q + active.T @ push[push > 0]
        slope = slope + a.T @ (y + weight * (a @ x - b))
        hessian = problem.P + weight * (active.T @ active + a.T @ a)
        dx = -np.linalg.solve(hessian, slope)
        if np.max(np.abs(dx)) <= 1e-12 * (1 + np.max(np.abs(x))) or count == NEWTON:
            return x, hessian, count
        t, now, rate = 1.0, value(problem, x, z, y, weight), float(slope @ dx)
        # The last term absorbs the rounding of two nearly equal values.
        while value(problem, x + t * dx, z, y, weight) > now + 0.1 * t * rate + 1e-12 * abs(now):
            t /= 2
        x, count = x + t * dx, count + 1


def solve(
    problem: Problem, weight: float, growth: float = 1.0, limit: int = 30,
    updates: bool = True, tolerance: float = 1e-9,
) -> list[Round]:
    """Rounds of the augmented Lagrangian method, or of the penalty method without updates."""
    a, b = rows(problem)
    x, z, y = np.zeros(len(problem.q)), np.zeros(len(problem.h)), np.zeros(len(b))
    path: list[Round] = []
    for _ in range(limit):
        x, hessian, count = minimize(problem, x, z, y, weight)
        above, off = problem.G @ x - problem.h, a @ x - b
        # Both are the multipliers for which x minimizes the ordinary Lagrangian.
        new_z, new_y = np.maximum(z + weight * above, 0.0), y + weight * off
        change = max(float(np.max(np.abs(v), initial=0.0)) for v in (new_z - z, new_y - y))
        violation = max(float(np.max(above, initial=0.0)), float(np.max(np.abs(off), initial=0.0)))
        condition = float(np.linalg.cond(hessian))
        path.append(Round(x, new_z, new_y, weight, violation, condition, count))
        if violation <= tolerance and change <= weight * tolerance:
            break
        if updates:
            z, y = new_z, new_y
        weight *= growth
    return path


def factors(problem: Problem, active: NDArray[np.bool_], weight: float) -> Array:
    """Factors by which the parts of the multiplier error shrink per round, for a fixed active set.

    They are 1 / (1 + weight s) with the eigenvalues s of C P^-1 C', C the active rows.
    """
    a, _ = rows(problem)
    c = np.vstack([problem.G[active], a])
    s = np.linalg.eigvalsh(c @ np.linalg.solve(problem.P, c.T))
    return np.asarray(1 / (1 + weight * s))
