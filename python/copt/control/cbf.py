"""A control barrier function filter for a differential-drive robot among round obstacles."""

from dataclasses import dataclass

import numpy as np

from copt.convex.qp import Problem, Solution, solve
from copt.types import Array

AHEAD = 0.15  # the controlled point lies this far in front of the axle, in metres
ROBOT = 0.25  # radius of the robot in metres
SPEED = 1.0  # limit on each velocity component of the point, in m/s


@dataclass(frozen=True)
class Obstacle:
    x: float
    y: float
    radius: float
    vx: float = 0.0
    vy: float = 0.0


def point(state: Array) -> Array:
    """The controlled point of the state (x, y, heading)."""
    return state[:2] + AHEAD * np.array([np.cos(state[2]), np.sin(state[2])])


def barrier(p: Array, o: Obstacle) -> float:
    """h(p) = |p - o|^2 - R^2. While h >= 0 the robot does not touch the obstacle."""
    reach = o.radius + ROBOT + AHEAD
    return float((p[0] - o.x) ** 2 + (p[1] - o.y) ** 2) - reach**2


def nominal(p: Array, goal: Array) -> Array:
    """Proportional controller towards the goal, which ignores the obstacles."""
    u = 1.2 * (goal - p)
    return u * min(1.0, SPEED / max(float(np.linalg.norm(u)), 1e-9))


def safe(p: Array, wanted: Array, obstacles: list[Obstacle], alpha: float) -> Solution:
    """The velocity closest to the wanted one with dh/dt >= -alpha h for every obstacle."""
    rows, sides = [], []
    for o in obstacles:
        away = 2 * np.array([p[0] - o.x, p[1] - o.y])
        rows.append(-away)
        sides.append(alpha * barrier(p, o) - float(away @ np.array([o.vx, o.vy])))
    limits = np.vstack([np.eye(2), -np.eye(2)])
    return solve(Problem(
        P=np.eye(2), q=-wanted,
        G=np.vstack([*rows, limits]), h=np.array([*sides, *[SPEED] * 4]),
    ))


def wheels(state: Array, u: Array) -> tuple[float, float]:
    """Forward speed and turn rate that give the controlled point the velocity u."""
    c, s = np.cos(state[2]), np.sin(state[2])
    return float(c * u[0] + s * u[1]), float(-s * u[0] + c * u[1]) / AHEAD


@dataclass(frozen=True)
class Tick:
    state: Array
    wanted: Array
    applied: Array
    margins: list[float]  # h for each obstacle
    obstacles: list[Obstacle]


def simulate(
    state: Array, goal: Array, obstacles: list[Obstacle], alpha: float | None,
    seconds: float, dt: float = 0.02,
) -> list[Tick]:
    """Closed loop until the goal is reached. alpha = None switches the filter off."""
    out: list[Tick] = []
    for _ in range(round(seconds / dt)):
        p = point(state)
        wanted = nominal(p, goal)
        u = wanted
        if alpha is not None:
            found = safe(p, wanted, obstacles, alpha)
            u = found.x if found.solved else np.zeros(2)
        out.append(Tick(state, wanted, u, [barrier(p, o) for o in obstacles], obstacles))
        if np.linalg.norm(goal - p) < 0.05:
            break
        v, w = wheels(state, u)
        # Midpoint integration keeps the arc accurate at high turn rates.
        middle = state[2] + w * dt / 2
        state = state + dt * np.array([v * np.cos(middle), v * np.sin(middle), w])
        obstacles = [
            Obstacle(o.x + dt * o.vx, o.y + dt * o.vy, o.radius, o.vx, o.vy) for o in obstacles
        ]
    return out
