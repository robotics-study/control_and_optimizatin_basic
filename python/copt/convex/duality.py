"""A fingertip pulled by a spring towards a target behind rigid walls.

minimise (k/2) |x - c|^2   subject to   Gx <= h

The rows of G are the unit normals of the walls, so a multiplier is a contact force in newtons.
"""

from dataclasses import dataclass

import numpy as np

from copt.convex.qp import Problem
from copt.types import Array

SLOPE = 0.5  # inclination of the ramp in radians
WALLS = np.array([[0.0, 0.0, -1.0], [np.cos(SLOPE), 0.0, -np.sin(SLOPE)], [0.0, 1.0, 0.0]])
OFFSETS = np.array([0.0, 0.5, 0.6])


@dataclass(frozen=True)
class Ascent:
    multipliers: Array
    x: Array  # minimiser of the Lagrangian
    dual: float  # g(multipliers), a lower bound on the optimal value


def primal(k: float, c: Array) -> Problem:
    """The same problem in the form of the QP solver, without the constant k |c|^2 / 2."""
    return Problem(P=k * np.eye(3), q=-k * c, G=WALLS, h=OFFSETS)


def evaluate(k: float, c: Array, multipliers: Array) -> Ascent:
    x = c - WALLS.T @ multipliers / k
    value = k / 2 * float((x - c) @ (x - c)) + float(multipliers @ (WALLS @ x - OFFSETS))
    return Ascent(multipliers, x, value)


def ascend(k: float, c: Array, rate: float, steps: int) -> list[Ascent]:
    """Projected gradient ascent on the dual. The gradient of g is the penetration Gx - h."""
    path = [evaluate(k, c, np.zeros(len(OFFSETS)))]
    for _ in range(steps):
        now = path[-1]
        push = now.multipliers + rate * (WALLS @ now.x - OFFSETS)
        path.append(evaluate(k, c, np.maximum(push, 0.0)))
    return path
