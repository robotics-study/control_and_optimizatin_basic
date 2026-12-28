"""Nonlinear least squares: Gauss-Newton, Levenberg-Marquardt and a trust-region method.

minimize f(x) = (1/2) |r(x)|^2
"""

from collections.abc import Callable
from dataclasses import dataclass
from typing import Literal

import numpy as np

from copt.convex.regression import least_squares, ridge, svd
from copt.types import Array

Method = Literal["gauss-newton", "marquardt", "trust-region"]
# stalled: the step is lost in the rounding of x or f before the gradient vanishes
Status = Literal["converged", "stalled", "limit", "singular", "diverged"]

SHRINK, GROW = 0.25, 0.75  # ratios of actual to predicted decrease that change the radius


@dataclass(frozen=True)
class Problem:
    residual: Callable[[Array], Array]  # returns nan outside the domain
    jacobian: Callable[[Array], Array]


@dataclass(frozen=True)
class Step:
    x: Array
    cost: float
    slope: float  # norm of the gradient in the scaled variables
    damping: float  # multiplier of the last step that was tried, 0 at the start
    radius: float  # trust-region radius after that step
    accepted: bool


@dataclass(frozen=True)
class Fit:
    steps: list[Step]  # one entry per trial, a rejected one repeats x
    status: Status


def trust_step(j: Array, r: Array, radius: float) -> tuple[Array, float]:
    """The p that minimizes |Jp + r| subject to |p| <= radius, and its multiplier."""
    u, sizes, v = svd(j)
    kept = sizes > 1e-12 * sizes[0]
    squares, v = sizes[kept] ** 2, v[:, kept]
    slope = sizes[kept] * (u[:, kept].T @ r)  # the gradient J'r in the basis v
    damping, parts = 0.0, slope / squares
    for _ in range(50):
        length = float(np.linalg.norm(parts))
        if length <= radius * (1 + 1e-10):
            break
        # Newton's method for 1/radius - 1/|p| = 0. This function is convex, so no step overshoots.
        rate = float(np.sum(slope**2 / (squares + damping) ** 3)) / length
        damping += length * (length - radius) / (radius * rate)
        parts = slope / (squares + damping)
    return -v @ parts, damping


def solve(
    problem: Problem, x: Array, method: Method = "trust-region", factor: float = 1.0,
    tolerance: float = 1e-7, limit: int = 100,
) -> Fit:
    """factor times the scaled length of x is the first radius, 1e-3 the first damping.

    The iteration ends when the scaled gradient is below the tolerance relative to |r|, or below
    the tolerance itself when |r| < 1.
    """
    r, j = problem.residual(x), problem.jacobian(x)
    cost = float(r @ r) / 2
    # Scaling every variable by the largest norm of its column makes the iterates independent of
    # the units. A column of zeros keeps the scale 1.
    scale = np.linalg.norm(j, axis=0)
    unit = np.where(scale > 0, scale, 1.0)
    trusted = method == "trust-region"
    radius = (factor * (float(np.linalg.norm(unit * x)) or 1.0)) if trusted else np.inf
    damping = 1e-3 if method == "marquardt" else 0.0
    steps = [Step(x, cost, float(np.linalg.norm(j.T @ r / unit)), 0.0, radius, True)]
    for _ in range(limit):
        if steps[-1].slope <= tolerance * max(1.0, (2 * cost) ** 0.5):
            return Fit(steps, "converged")
        scaled, used = j / unit, damping
        if method == "gauss-newton":
            try:
                p = least_squares(scaled, -r)
            except ValueError:
                return Fit(steps, "singular")
        elif method == "marquardt":
            p = ridge(scaled, -r, damping)
        else:
            p, used = trust_step(scaled, r, radius)
        length = float(np.linalg.norm(p))
        if length <= 1e-14 * float(np.linalg.norm(unit * x)):
            return Fit(steps, "stalled")
        new = x + p / unit
        tried = problem.residual(new)
        value = float(tried @ tried) / 2
        if method == "gauss-newton" and not np.isfinite(value):
            return Fit(steps, "diverged")
        # The model decreases by this amount, which is positive unless the gradient vanishes.
        predicted = float(p @ p) * used + float((scaled @ p) @ (scaled @ p)) / 2
        ratio = (cost - value) / predicted
        # A comparison with nan is false, so a point outside the domain is rejected.
        accepted = method == "gauss-newton" or ratio > 1e-4
        if method == "marquardt":
            damping = damping / 10 if accepted else damping * 10
        elif trusted and not ratio >= SHRINK:
            radius = length / 4
        elif trusted and ratio > GROW and length > 0.99 * radius:
            radius *= 2
        if accepted:
            x, r, cost, j = new, tried, value, problem.jacobian(new)
            unit = np.maximum(unit, np.linalg.norm(j, axis=0))
        slope = float(np.linalg.norm(j.T @ r / unit))
        steps.append(Step(x, cost, slope, used, radius, accepted))
    return Fit(steps, "limit")
