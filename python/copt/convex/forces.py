"""Contact forces of a standing quadruped as a quadratic program."""

import numpy as np

from copt.convex.qp import Problem
from copt.types import Array

MASS = 15.0
GRAVITY = 9.81
LIMIT = 150.0  # largest normal force of one foot, in newtons
FEET = np.array([[0.19, 0.14, 0.0], [0.19, -0.14, 0.0], [-0.19, 0.14, 0.0], [-0.19, -0.14, 0.0]])


def cross(r: Array) -> Array:
    """Matrix with cross(r) f = r x f."""
    return np.array([[0, -r[2], r[1]], [r[2], 0, -r[0]], [-r[1], r[0], 0]])


def pyramid(mu: float) -> Array:
    """Rows G with G f <= 0 for a pyramid inside the friction cone. They also imply f_z >= 0."""
    side = mu / np.sqrt(2)
    return np.array([[1, 0, -side], [-1, 0, -side], [0, 1, -side], [0, -1, -side]])


def stance(com: Array, push: Array, mu: float, feet: list[int]) -> Problem:
    """Smallest forces that balance gravity and an external push acting at the centre of mass."""
    k = len(feet)
    force = np.hstack([np.eye(3)] * k)
    torque = np.hstack([cross(FEET[i] - com) for i in feet])
    load = np.array([-push[0], -push[1], MASS * GRAVITY - push[2]])
    return Problem(
        P=np.eye(3 * k), q=np.zeros(3 * k), h=np.tile([0, 0, 0, 0, LIMIT], k),
        G=np.kron(np.eye(k), np.vstack([pyramid(mu), [0, 0, 1]])),
        A=np.vstack([force, torque]), b=np.concatenate([load, np.zeros(3)]),
    )
