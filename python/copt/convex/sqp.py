"""Sequential quadratic programming for smooth problems that need not be convex.

minimize f(x)   subject to   g(x) <= 0,  c(x) = 0
"""

from collections.abc import Callable
from dataclasses import dataclass
from typing import Literal

import numpy as np
from numpy.typing import NDArray

from copt.convex import qp
from copt.convex.kkt import Program, ldl, solve_ordered
from copt.convex.regression import minimum_norm
from copt.types import Array

Mask = NDArray[np.bool_]
# infeasible: the violation cannot be reduced any further with the linearized constraints
Status = Literal["converged", "infeasible", "stalled", "limit"]

PENALTY_LIMIT = 1e6  # largest weight of the violation in the elastic problem


@dataclass(frozen=True)
class Rows:
    """Constraint functions, one per row, and their Jacobian."""

    value: Callable[[Array], Array]
    jacobian: Callable[[Array], Array]


@dataclass(frozen=True)
class Problem:
    cost: Callable[[Array], float]
    gradient: Callable[[Array], Array]
    # Hessian of f + z'g + y'c in x for the multipliers z and y, or an approximation of it
    hessian: Callable[[Array, Array, Array], Array]
    inequality: Rows | None = None  # g(x) <= 0
    equality: Rows | None = None  # c(x) = 0
    # Solver that uses the structure of the quadratic programs, which have to be feasible.
    quadratic: Callable[[qp.Problem], qp.Solution] | None = None


@dataclass(frozen=True)
class Settings:
    limit: int = 100
    tolerance: float = 1e-6
    penalty: float = 1.0  # first weight of the violation in the merit function
    correction: bool = True  # second-order correction after a rejected full step
    line_search: bool = True  # False accepts every full step, without a guarantee of convergence


@dataclass(frozen=True)
class Local:
    """Values and first derivatives at one point."""

    x: Array
    cost: float
    gradient: Array
    g: Array
    c: Array
    dg: Array
    dc: Array

    @property
    def violation(self) -> float:
        """Sum of the violations, which the merit function weights."""
        return float(np.sum(np.maximum(self.g, 0.0)) + np.sum(np.abs(self.c)))


@dataclass(frozen=True)
class Step:
    x: Array
    z: Array  # multipliers of g(x) <= 0
    y: Array  # multipliers of c(x) = 0
    cost: float
    violation: float
    residual: float  # largest entry of the KKT residual at x
    penalty: float
    length: float  # step size t that led to x, 0 at the start
    shift: float  # multiple of the identity added to the Hessian
    elastic: bool  # the linearized constraints had no common point
    corrected: bool


@dataclass(frozen=True)
class Result:
    steps: list[Step]
    status: Status


def evaluate(rows: Rows | None, x: Array) -> tuple[Array, Array]:
    if rows is None:
        return np.zeros(0), np.zeros((0, len(x)))
    return rows.value(x), rows.jacobian(x)


def local(problem: Problem, x: Array) -> Local:
    g, dg = evaluate(problem.inequality, x)
    c, dc = evaluate(problem.equality, x)
    return Local(x, problem.cost(x), problem.gradient(x), g, c, dg, dc)


def residual(at: Local, z: Array, y: Array) -> float:
    """Largest violation of the KKT conditions, for multipliers z that are nonnegative."""
    parts = at.gradient + at.dg.T @ z + at.dc.T @ y, np.maximum(at.g, 0.0), z * at.g, at.c
    return max(float(np.max(np.abs(v), initial=0.0)) for v in parts)


def tight(z: Array) -> Mask:
    """Rows with a multiplier clearly above zero."""
    return np.asarray(z > 1e-3 * (1 + np.max(z, initial=0.0)), dtype=np.bool_)


def definite(h: Array) -> bool:
    try:
        return bool(np.min(ldl(h)[1]) > 1e-8 * np.max(np.abs(h)))
    except ValueError:  # a zero pivot also shows that the matrix is not positive definite
        return False


def convexify(h: Array, rows: Array) -> tuple[Array, float, float]:
    """A positive definite h + weight rows'rows + shift I, with one of the two terms at most.

    For a step that keeps rows d fixed the first term is a constant, so it leaves the step as it
    is and Newton's method keeps its convergence. The shift is used only when that term fails.
    """
    if definite(h):
        return h, 0.0, 0.0
    size, square = float(np.max(np.abs(h))) or 1.0, rows.T @ rows
    steep = float(np.max(np.abs(square), initial=0.0))
    if steep > 0:
        for weight in size / steep * 4.0 ** np.arange(6):
            if definite(h + weight * square):
                return h + weight * square, float(weight), 0.0
    shift = 1e-3 * size
    while not definite(h + shift * np.eye(len(h))):
        shift *= 4
    return h + shift * np.eye(len(h)), 0.0, shift


def direction(
    at: Local, h: Array, quadratic: Callable[[qp.Problem], qp.Solution] | None = None
) -> tuple[Array, Array, Array] | None:
    """Step and multipliers of the quadratic model with linearized constraints, if feasible."""
    if len(at.g):
        found = (quadratic or qp.solve)(qp.Problem(h, at.gradient, at.dg, -at.g, at.dc, -at.c))
        return (found.x, found.z, found.y) if found.solved else None
    n, p = len(at.x), len(at.c)
    try:
        d, y, _ = solve_ordered(Program(h, at.gradient, at.dc, -at.c), range(n + p))
    except ValueError:  # dependent rows of the Jacobian
        return None
    return d, np.zeros(0), y


def correction(problem: Problem, at: Local, trial: Local, held: Mask) -> Array | None:
    """The shortest step that removes the constraint values left at the trial point."""
    if not (np.all(np.isfinite(trial.g)) and np.all(np.isfinite(trial.c))):
        return None
    if problem.quadratic:
        # The least-squares problem would destroy the structure, the same QP with H = I keeps it.
        n = len(at.x)
        found = problem.quadratic(
            qp.Problem(np.eye(n), np.zeros(n), at.dg, -trial.g, at.dc, -trial.c)
        )
        return found.x if found.solved else None
    rows = np.vstack([at.dg[held], at.dc])
    values = np.concatenate([trial.g[held], trial.c])
    return -minimum_norm(rows, values) if len(values) and np.any(rows) else None


def elastic(at: Local, h: Array, weight: float) -> tuple[Array, Array, Array]:
    """The same model with violations e >= 0 of every row, which cost weight * sum(e)."""
    n, m, p = len(at.x), len(at.g), len(at.c)
    both = m + 2 * p
    big = np.zeros((n + both, n + both))
    big[:n, :n] = h
    above = np.hstack([at.dg, -np.eye(m), np.zeros((m, 2 * p))])
    signs = np.hstack([np.zeros((both, n)), -np.eye(both)])
    equal = np.hstack([at.dc, np.zeros((p, m)), -np.eye(p), np.eye(p)])
    found = qp.solve(qp.Problem(
        big, np.concatenate([at.gradient, np.full(both, weight)]), np.vstack([above, signs]),
        np.concatenate([-at.g, np.zeros(both)]), equal, -at.c,
    ))
    return found.x[:n], found.z[:m], found.y


def solve(
    problem: Problem, x: Array, settings: Settings | None = None,
    multipliers: tuple[Array, Array] | None = None,
) -> Result:
    """The multipliers z and y of an earlier solution can be passed together with its x."""
    s = settings or Settings()
    at, weight = local(problem, x), s.penalty
    z, y = multipliers or (np.zeros(len(at.g)), np.zeros(len(at.c)))
    steps = [Step(
        x, z, y, at.cost, at.violation, residual(at, z, y), weight, 0.0, 0.0, False, False
    )]
    for _ in range(s.limit):
        if steps[-1].residual <= s.tolerance:
            return Result(steps, "converged")
        hessian, active = problem.hessian(at.x, z, y), tight(z)
        while True:
            kept = np.vstack([at.dg[active], at.dc])
            h, stiff, shift = convexify(hessian, kept)
            found, relaxed = direction(at, h, problem.quadratic), False
            # The added term is a constant only for rows that the step keeps active.
            left_out = active & ~tight(found[1]) if found else np.zeros_like(active)
            if stiff == 0 or not left_out.any():
                break
            active = active & ~left_out
        if found is None and problem.quadratic:
            # The elastic problem has no such structure. Slack variables belong into the problem.
            return Result(steps, "stalled")
        if found is None:
            relaxed = True
            while True:
                found = elastic(at, h, weight)
                left = linearized(at, found[0])
                # A larger weight is used until the step reduces the linearized violation.
                if at.violation - left > 0.1 * at.violation or weight >= PENALTY_LIMIT:
                    break
                weight *= 10
            if not at.violation - left > 1e-6 * at.violation:
                return Result(steps, "infeasible")
        d, new_z, new_y = found
        # The merit function f + weight * violation is exact above the largest multiplier.
        largest = max(float(np.max(np.abs(v), initial=0.0)) for v in (new_z, new_y))
        weight = weight if relaxed else max(weight, 1.1 * largest)
        # The added term stiff rows'rows changes the multipliers of these rows by stiff rows d.
        new_z = np.maximum(new_z + stiff * np.where(active, at.dg @ d, 0.0), 0.0)
        new_y = new_y + stiff * (at.dc @ d)
        fall = weight * (at.violation - linearized(at, d)) - float(at.gradient @ d)
        now = at.cost + weight * at.violation
        noise = 1e-14 * (1 + abs(now))  # rounding of the merit function

        def accepted(trial: Local, t: float) -> bool:
            merit = trial.cost + weight * trial.violation  # noqa: B023
            return not s.line_search or merit <= now - 1e-4 * t * fall + noise  # noqa: B023

        t, corrected = 1.0, False
        trial = local(problem, at.x + d)
        if s.correction and not accepted(trial, 1.0):
            # The curvature of the active constraints is removed with the shortest extra step.
            extra = correction(problem, at, trial, tight(new_z))
            if extra is not None:
                second = local(problem, at.x + d + extra)
                if accepted(second, 1.0):
                    trial, corrected = second, True
        while not accepted(trial, t):
            t /= 2
            if t < 1e-10:
                return Result(steps, "stalled")
            trial = local(problem, at.x + t * d)
        at, z, y = trial, z + t * (new_z - z), y + t * (new_y - y)
        steps.append(Step(
            at.x, z, y, at.cost, at.violation, residual(at, z, y), weight, t, shift, relaxed,
            corrected,
        ))
    return Result(steps, "converged" if steps[-1].residual <= s.tolerance else "limit")


def linearized(at: Local, d: Array) -> float:
    """Violation of the linearized constraints after the step d."""
    above, off = np.maximum(at.g + at.dg @ d, 0.0), np.abs(at.c + at.dc @ d)
    return float(np.sum(above) + np.sum(off))
