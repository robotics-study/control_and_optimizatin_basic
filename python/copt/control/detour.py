"""Path of a disc-shaped robot past circular obstacles in a corridor, as a nonlinear program.

minimize (N/2) sum |p_k+1 - p_k|^2   subject to   |p_k - o_i| >= r_i,  |y_k| <= wall
"""

from dataclasses import dataclass

import numpy as np

from copt.convex.sqp import Problem, Rows
from copt.types import Array


@dataclass(frozen=True)
class Detour:
    start: Array
    goal: Array
    discs: Array  # rows (x, y, radius), the radius includes the robot
    wall: float  # largest |y| of the center of the robot, in m
    points: int  # free points between start and goal


def bent(task: Detour, bend: float) -> Array:
    """Points on the segment to the goal, moved in y by bend times half a sine wave."""
    along = np.arange(1, task.points + 1) / (task.points + 1)
    side = np.outer(bend * np.sin(np.pi * along), [0.0, 1.0])
    return np.ravel(task.start + along[:, None] * (task.goal - task.start) + side)


def program(task: Detour) -> Problem:
    n, discs, scale = task.points, task.discs, task.points + 1.0
    # The differences between neighbors are D x + e, where e holds the two fixed ends.
    d = np.kron(np.eye(n + 1, n) - np.eye(n + 1, n, -1), np.eye(2))
    e = np.zeros(2 * n + 2)
    e[:2], e[-2:] = -task.start, task.goal
    height = np.eye(2 * n)[1::2]  # picks the y coordinates

    def value(x: Array) -> Array:
        away = x.reshape(-1, 1, 2) - discs[None, :, :2]
        clear = (discs[:, 2] ** 2 - np.sum(away**2, axis=2)).ravel()
        return np.concatenate([clear, x[1::2] - task.wall, -x[1::2] - task.wall])

    def jacobian(x: Array) -> Array:
        rows = np.zeros((n * len(discs), 2 * n))
        for k, p in enumerate(x.reshape(-1, 2)):
            block = slice(k * len(discs), (k + 1) * len(discs))
            rows[block, 2 * k : 2 * k + 2] = -2 * (p - discs[:, :2])
        return np.vstack([rows, height, -height])

    def hessian(x: Array, z: Array, y: Array) -> Array:
        """Every obstacle constraint contributes -2 z I to the block of its point."""
        clear = np.sum(z[: n * len(discs)].reshape(n, -1), axis=1)
        return np.asarray(scale * d.T @ d - 2 * np.diag(np.repeat(clear, 2)))

    return Problem(
        lambda x: scale * float(np.sum((d @ x + e) ** 2)) / 2,
        lambda x: np.asarray(scale * d.T @ (d @ x + e)), hessian, Rows(value, jacobian),
    )


def clearance(task: Detour, x: Array) -> float:
    """Smallest distance of the straight segments from the obstacles, negative inside one."""
    ends = np.vstack([task.start, x.reshape(-1, 2), task.goal])
    least = np.inf
    for a, b in zip(ends[:-1], ends[1:], strict=True):
        for disc in task.discs:
            along = float((disc[:2] - a) @ (b - a)) / max(float((b - a) @ (b - a)), 1e-300)
            nearest = a + min(max(along, 0.0), 1.0) * (b - a)
            least = min(least, float(np.linalg.norm(disc[:2] - nearest) - disc[2]))
    return least
