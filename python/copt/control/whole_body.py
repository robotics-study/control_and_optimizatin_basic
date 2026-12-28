"""Whole-body control of the Go2: joint torques from a quadratic program over (dv, forces)."""

from dataclasses import dataclass, field, replace

import numpy as np

from copt.control.quadruped import (
    GRAVITY,
    HOME,
    MASS,
    TORQUE,
    State,
    Terms,
    fallen,
    standing,
    step,
    terms,
)
from copt.convex import qp
from copt.convex.forces import pyramid
from copt.types import Array

DT, HOLD = 0.0025, 4  # integration step in seconds, steps per solution of the program
STIFF, DAMPED = 100.0, 20.0  # feedback of every task, in 1/s^2 and 1/s
SMALL, TINY = 1e-5, 1e-9  # weights that make the last and the earlier programs strictly convex
ACCELERATION, FORCE = 10.0, 30.0  # typical sizes in m/s^2 or rad/s^2 and in N
RAISED, LIFT = 0.08, 0.8  # height of the lifted foot in metres, time of the lift in seconds
AWAY = -np.array([1.0, 0.7, 0.0]) / np.hypot(1.0, 0.7)  # from the FL foot towards the RR foot


@dataclass(frozen=True)
class Task:
    """Wanted: A dv = b."""

    A: Array
    b: Array
    weight: float = 1.0


@dataclass(frozen=True)
class Setting:
    motion: str = "sway"  # "sway" moves the center of mass sideways, "lift" raises the FL foot
    method: str = "weighted"  # or "hierarchical"
    first: str = "position"  # task that is weighted or solved first, or "orientation"
    weight: float = 10.0  # of the first task relative to the second one
    mu: float = 0.6
    size: float = 0.05  # amplitude of the sway, or shift of the center of mass before the lift, m
    rate: float = 1.5  # frequency of the sway in Hz


@dataclass
class Run:
    states: list[State]
    forces: list[Array] = field(default_factory=list)  # contact forces, one row per foot
    torques: list[Array] = field(default_factory=list)
    coms: list[Array] = field(default_factory=list)
    wanted: list[Array] = field(default_factory=list)  # reference of the center of mass
    failed: int = 0  # programs without a solution, for which the last torque is kept


def rows(feet: list[int]) -> list[int]:
    return [3 * i + j for i in feet for j in range(3)]


def constraints(t: Terms, v: Array, stance: list[int], mu: float
                ) -> tuple[Array, Array, Array, Array]:
    """G x <= h and A x = b for x = (dv, forces of the stance feet), without the torques."""
    chosen, k = rows(stance), len(stance)
    J = t.J[chosen]
    # The first six equations of motion contain no torque. The remaining ones define it.
    A = np.block([[t.M[:6], -J[:, :6].T], [J, np.zeros((3 * k, 3 * k))]])
    b = np.concatenate([-t.h[:6], -t.drift[chosen] - DAMPED * J @ v])
    joints = np.hstack([t.M[6:], -J[:, 6:].T])
    cone = np.hstack([np.zeros((4 * k, 18)), np.kron(np.eye(k), pyramid(mu))])
    G = np.vstack([cone, joints, -joints])
    return G, np.concatenate([np.zeros(4 * k), TORQUE - t.h[6:], TORQUE + t.h[6:]]), A, b


def scaled(problem: qp.Problem) -> qp.Solution:
    """Solution of the program after scaling accelerations, forces and constraints to size one."""
    unit = np.full(len(problem.q), FORCE)
    unit[:18] = ACCELERATION
    G, A = problem.G * unit, problem.A * unit
    g, a = 1 / np.linalg.norm(G, axis=1), 1 / np.linalg.norm(A, axis=1)
    found = qp.solve(qp.Problem(
        problem.P * np.outer(unit, unit), problem.q * unit, G * g[:, None], problem.h * g,
        A * a[:, None], problem.b * a,
    ))
    return replace(found, x=found.x * unit, z=found.z * g, y=found.y * a)


def cost(tasks: list[Task], n: int, small: float) -> tuple[Array, Array]:
    """P and q of the weighted sum of the squared task errors."""
    P, q = small * np.eye(n), np.zeros(n)
    for task in tasks:
        P[:18, :18] += task.weight * task.A.T @ task.A
        q[:18] -= task.weight * task.A.T @ task.b
    return P, q


def solve(t: Terms, v: Array, stance: list[int], mu: float, tasks: list[Task], hierarchical: bool
          ) -> qp.Solution:
    """Accelerations and contact forces for tasks in the order of their priority."""
    G, h, A, b = constraints(t, v, stance, mu)
    n = A.shape[1]
    if not hierarchical:
        return scaled(qp.Problem(*cost(tasks, n, SMALL), G, h, A, b))
    for task in tasks[:-1]:
        found = scaled(qp.Problem(*cost([replace(task, weight=1.0)], n, TINY), G, h, A, b))
        if not found.solved:
            return found
        # The minimizers of this level are the feasible points with the same value of the task at
        # which every inequality with a positive multiplier stays active.
        held = found.z > h - G @ found.x
        fixed = np.hstack([task.A, np.zeros((len(task.A), n - 18))])
        A = np.vstack([A, fixed, G[held]])
        b = np.concatenate([b, fixed @ found.x, h[held]])
        G, h = G[~held], h[~held]
    return scaled(qp.Problem(*cost(tasks[-1:], n, SMALL), G, h, A, b))


def torques(t: Terms, x: Array, stance: list[int]) -> Array:
    """Joint torques that belong to accelerations and forces, from the last twelve equations."""
    return np.asarray(t.M[6:] @ x[:18] + t.h[6:] - t.J[rows(stance), 6:].T @ x[18:])


def rotation_vector(R: Array) -> Array:
    axis = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]) / 2
    size = float(np.linalg.norm(axis))
    return axis * (np.arctan2(size, (np.trace(R) - 1) / 2) / size if size > 1e-9 else 1.0)


def ramp(time: float, length: float) -> tuple[float, float, float]:
    """Smooth transition from 0 to 1 within the given time, with its first two derivatives."""
    s = min(max(time / length, 0.0), 1.0)
    return (s**3 * (10 - 15 * s + 6 * s**2), 30 * s**2 * (1 - s) ** 2 / length,
            60 * s * (1 - s) * (1 - 2 * s) / length**2)


def reference(c: Setting, home: Array, time: float) -> tuple[Array, Array, Array]:
    """Position, velocity and acceleration wanted for the center of mass."""
    if c.motion == "lift":
        s, ds, dds = ramp(time, LIFT)
        return home + c.size * s * AWAY, c.size * ds * AWAY, c.size * dds * AWAY
    way, w = np.array([0.0, c.size, 0.0]), 2 * np.pi * c.rate
    s, ds, dds = ramp(time, 1 / c.rate)  # starts without a jump
    wave, slope, bend = np.sin(w * time), w * np.cos(w * time), -w * w * np.sin(w * time)
    return (home + s * wave * way, (ds * wave + s * slope) * way,
            (dds * wave + 2 * ds * slope + s * bend) * way)


def wishes(c: Setting, s: State, t: Terms, start: Terms, time: float
           ) -> tuple[list[Task], list[int]]:
    """Tasks in the order of priority and the feet that carry load."""
    com, velocity, acceleration = reference(c, start.com, time)
    # The first three rows of M divided by the mass are the Jacobian of the center of mass.
    A = t.M[:3] / MASS
    drift = t.h[:3] / MASS - np.array([0, 0, GRAVITY])
    move = Task(A, acceleration - STIFF * (t.com - com) - DAMPED * (A @ s.v - velocity) - drift)
    turn = Task(np.eye(18)[3:6], -STIFF * rotation_vector(s.R) - DAMPED * s.v[3:6])
    pair = [move, turn] if c.first == "position" else [turn, move]
    posture = -STIFF * (s.q - HOME).ravel() - DAMPED * s.v[6:]
    order = [replace(pair[0], weight=c.weight), pair[1], Task(np.eye(18)[6:], posture, 0.01)]
    if c.motion == "sway" or time < LIFT:
        return order, [0, 1, 2, 3]
    up = np.array([0, 0, RAISED])
    u, du, ddu = ramp(time - LIFT, 0.4)
    foot, rate = t.feet[0] - start.feet[0], t.J[:3] @ s.v
    swing = ddu * up - STIFF * (foot - u * up) - DAMPED * (rate - du * up) - t.drift[:3]
    return [*order[:2], Task(t.J[:3], swing), order[2]], [1, 2, 3]


def simulate(c: Setting, seconds: float) -> Run:
    """The controller and the contact simulation in a loop, until the robot falls."""
    s = standing()
    start, run, torque = terms(s), Run([s]), np.zeros(12)
    for n in range(round(seconds / DT)):
        t = terms(s)
        if n % HOLD == 0:
            order, stance = wishes(c, s, t, start, n * DT)
            found = solve(t, s.v, stance, c.mu, order, c.method == "hierarchical")
            run.failed += not found.solved
            if found.solved:
                torque = np.clip(torques(t, found.x, stance), -TORQUE, TORQUE)
        s, forces = step(s, t, torque, c.mu, DT)
        run.states.append(s)
        run.forces.append(forces)
        run.torques.append(torque)
        run.coms.append(t.com)
        run.wanted.append(reference(c, start.com, n * DT)[0])
        if fallen(s):
            break
    return run
