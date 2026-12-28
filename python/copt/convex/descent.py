"""Unconstrained minimization: gradient descent and Newton's method with backtracking."""

from dataclasses import dataclass
from typing import Literal

import numpy as np

from copt.convex.functions import Function
from copt.types import Array

Method = Literal["gradient", "newton"]


@dataclass(frozen=True)
class Step:
    x: Array
    value: float
    slope: float  # -grad f . dx, which for Newton's method is the squared Newton decrement
    t: float  # step size that leads away from x


def direction(f: Function, x: Array, method: Method) -> Array:
    g = f.gradient(x)
    if method == "gradient":
        return -g
    dx = -np.linalg.solve(f.hessian(x), g)
    # Where f is not convex the Newton step can point uphill.
    return dx if g @ dx < 0 else -g


def backtrack(f: Function, x: Array, dx: Array, alpha: float, beta: float) -> float:
    """Shrink t until f falls by at least the fraction alpha of the linear prediction."""
    t, value, slope = 1.0, f.value(x), float(f.gradient(x) @ dx)
    while f.value(x + t * dx) > value + alpha * t * slope and t > 1e-12:
        t *= beta
    return t


def minimise(
    f: Function, x: Array, method: Method, alpha: float = 0.1, beta: float = 0.5,
    tol: float = 1e-10, limit: int = 500, line_search: bool = True,
) -> list[Step]:
    """All iterates until the predicted decrease is below tol."""
    steps: list[Step] = []
    for _ in range(limit):
        dx = direction(f, x, method)
        slope = -float(f.gradient(x) @ dx)
        if slope / 2 <= tol or not np.isfinite(slope):
            break
        t = backtrack(f, x, dx, alpha, beta) if line_search else 1.0
        steps.append(Step(x, f.value(x), slope, t))
        x = x + t * dx
        if np.max(np.abs(x)) > 1e8:
            break
    return [*steps, Step(x, f.value(x), 0.0, 0.0)]
