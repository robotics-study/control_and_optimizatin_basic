"""Convex model predictive control of a trotting Go2 with the single rigid body model."""

from dataclasses import dataclass, field

import numpy as np

from copt.control.quadruped import (
    GRAVITY,
    HIP,
    MASS,
    SIDES,
    THIGH,
    TORQUE,
    State,
    Terms,
    fallen,
    standing,
    step,
    terms,
)
from copt.control.whole_body import DT, ramp
from copt.convex import qp
from copt.convex.forces import LIMIT, cross, pyramid
from copt.types import Array

PERIOD, STANCE = 0.4, 0.2  # of the gait, and time of one foot on the ground, in seconds
OFFSET = np.array([0.0, 0.5, 0.5, 0.0])  # phase of FL FR RL RR
STEP, EVERY = 0.04, 16  # step of the prediction in seconds, integration steps between solutions
CLEARANCE, REACH = 0.07, 0.2  # height of a swing foot, largest step from below the hip, meters
STIFF, DAMPED = 900.0, 60.0  # feedback of a swing foot, in 1/s^2 and 1/s
KICK = 0.05  # duration of a push in seconds
# Weights of roll, pitch, yaw, position, angular velocity and velocity, and of the forces.
Q = np.array([60, 60, 10, 0, 0, 60, 0.3, 0.3, 0.3, 2, 2, 0.5])
R = 2e-5


@dataclass(frozen=True)
class Body:
    """Single rigid body that stands for the robot."""

    mass: float
    inertia: Array
    height: float  # of the center of mass


@dataclass(frozen=True)
class Setting:
    speed: float = 0.5  # commanded forward velocity in m/s
    turn: float = 0.0  # commanded yaw rate in rad/s
    horizon: int = 10
    mu: float = 0.6  # friction coefficient of the ground
    assumed: float = 0.6  # friction coefficient in the program
    push: tuple[float, float] = (0.0, 0.0)  # impulse on the trunk in N s, forwards and to the left
    when: float = 1.0  # time of the push in seconds
    held: bool = True  # inertia with the feet in place, otherwise with locked joints


@dataclass
class Run:
    states: list[State]
    forces: list[Array] = field(default_factory=list)  # contact forces, one row per foot
    planned: list[Array] = field(default_factory=list)  # forces of the program
    failed: int = 0  # programs without a solution


def body(held: bool = True) -> Body:
    """Mass, and inertia about the center of mass for a rotation of the trunk in the standing pose.

    With `held` the feet stay in place while the trunk turns, otherwise the joints are locked.
    """
    s = standing()
    t = terms(s)
    follow = -np.linalg.solve(t.J[:, 6:], t.J[:, :6]) if held else np.zeros((12, 6))
    arm = cross(t.com - s.p)
    turn = np.vstack([arm, np.eye(3)])  # acceleration of the trunk for a fixed center of mass
    moment = turn.T @ (t.M[:6, :6] + t.M[:6, 6:] @ follow) @ turn
    return Body(MASS, (moment + moment.T) / 2, float(t.com[2]))


def phases(time: float) -> Array:
    """Part of the gait period that has passed for every foot. A foot carries load at first."""
    return np.asarray((time / PERIOD + OFFSET + 1e-9) % 1)


def loaded(time: float) -> list[int]:
    return [i for i, phase in enumerate(phases(time)) if phase < STANCE / PERIOD]


def heading(yaw: float) -> Array:
    return np.array([[np.cos(yaw), -np.sin(yaw), 0], [np.sin(yaw), np.cos(yaw), 0], [0, 0, 1]])


def euler(R: Array) -> Array:
    """Roll, pitch and yaw with R = Rz(yaw) Ry(pitch) Rx(roll)."""
    return np.array([np.arctan2(R[2, 1], R[2, 2]), -np.arcsin(np.clip(R[2, 0], -1, 1)),
                     np.arctan2(R[1, 0], R[0, 0])])


def model(b: Body, yaw: float, arms: list[Array], dt: float) -> tuple[Array, Array, Array]:
    """x' = A x + B f + d for x = (roll, pitch, yaw, position, angular velocity, velocity).

    The system matrix of the continuous-time model has the square zero, so this is exact.
    """
    turn = heading(yaw)
    rate = np.zeros((12, 12))
    rate[:3, 6:9], rate[3:6, 9:] = turn.T, np.eye(3)
    inverse = turn @ np.linalg.inv(b.inertia) @ turn.T
    force = np.vstack([
        np.zeros((6, 3 * len(arms))), np.hstack([inverse @ cross(r) for r in arms]),
        np.hstack([np.eye(3) / b.mass] * len(arms)),
    ])
    fall = np.zeros(12)
    fall[11] = -GRAVITY
    once = dt * np.eye(12) + dt**2 / 2 * rate
    return np.eye(12) + dt * rate, once @ force, once @ fall


def predict(b: Body, x: Array, wanted: Array, feet: list[Array]) -> tuple[Array, Array]:
    """free and forced with (x_1, ..., x_N) = free + forced f. `feet[k]` holds the loaded feet."""
    ends = np.cumsum([0, *(3 * len(f) for f in feet)])
    free, forced = np.zeros(12 * len(feet)), np.zeros((12 * len(feet), ends[-1]))
    state, row = x, np.zeros((12, ends[-1]))
    for k, points in enumerate(feet):
        A, B, d = model(b, wanted[k, 2], list(points - wanted[k, 3:6]), STEP)
        state, row = A @ state + d, A @ row
        row[:, ends[k] : ends[k + 1]] = B
        free[12 * k : 12 * k + 12], forced[12 * k : 12 * k + 12] = state, row
    return free, forced


def program(b: Body, x: Array, wanted: Array, feet: list[Array], mu: float) -> qp.Problem:
    """Condensed program over the forces of the loaded feet. Row k of `wanted` belongs to x_k."""
    free, forced = predict(b, x, wanted, feet)
    weighted = np.tile(Q, len(feet))[:, None] * forced
    count = forced.shape[1] // 3
    return qp.Problem(
        forced.T @ weighted + R * np.eye(3 * count), weighted.T @ (free - wanted[1:].ravel()),
        np.kron(np.eye(count), np.vstack([pyramid(mu), [0, 0, 1]])),
        np.tile([0, 0, 0, 0, LIMIT], count),
    )


def footholds(p: Array, yaw: float, velocity: Array, command: Array) -> Array:
    """Points of touchdown, one row per foot, for the center of mass at p (Raibert, 1986)."""
    hips = SIDES * [HIP[0], HIP[1] + THIGH]
    reach = STANCE / 2 * velocity + np.sqrt(p[2] / GRAVITY) * (velocity - command)
    out = np.zeros((4, 3))
    out[:, :2] = p[:2] + hips @ heading(yaw)[:2, :2].T + np.clip(reach, -REACH, REACH)[:2]
    return out


def plan(c: Setting, b: Body, x: Array, yaw: float, command: Array, feet: Array, time: float
         ) -> tuple[Array, bool]:
    """Forces of the first step, one row per foot. `yaw` is the reference of the heading."""
    ahead = np.arange(c.horizon + 1)[:, None] * STEP
    wanted = np.zeros((c.horizon + 1, 12))
    wanted[:, 2], wanted[:, 8] = yaw + c.turn * ahead[:, 0], c.turn
    wanted[:, 3:6] = [x[3], x[4], b.height] + ahead * command
    wanted[:, 9:] = command
    points, places = [], dict(enumerate(feet))
    for k in range(c.horizon):
        on = loaded(time + k * STEP)
        next_places = footholds(wanted[k, 3:6], wanted[k, 2], command, command)
        # A foot that lands later than the first step stands where the reference puts it.
        places = {i: places.get(i, next_places[i]) for i in on}
        points.append(np.array([places[i] for i in on]))
    found = qp.solve(program(b, x, wanted, points, c.assumed))
    out, on = np.zeros((4, 3)), loaded(time)
    out[on] = found.x[: 3 * len(on)].reshape(-1, 3)
    return out, found.solved


def swing(t: Terms, v: Array, leg: int, start: Array, goal: Array, passed: float) -> Array:
    """Acceleration of a foot that moves from its last stance to the next foothold."""
    length = PERIOD - STANCE
    u, du, ddu = ramp(passed, length)
    w, way, up = np.pi / length, (goal - start) * [1, 1, 0], np.array([0, 0, CLEARANCE])
    place = start * [1, 1, 0] + u * way + np.sin(w * passed) ** 2 * up
    speed = du * way + w * np.sin(2 * w * passed) * up
    rows = slice(3 * leg, 3 * leg + 3)
    return np.asarray(ddu * way + 2 * w * w * np.cos(2 * w * passed) * up
                      + STIFF * (place - t.feet[leg]) + DAMPED * (speed - t.J[rows] @ v))


def simulate(c: Setting, seconds: float) -> Run:
    """The controller on the full model of the robot, until it falls."""
    b, s = body(c.held), standing()
    run, planned, lifted, yaw = Run([s]), np.zeros((4, 3)), terms(s).feet, 0.0
    for n in range(round(seconds / DT)):
        time, t = n * DT, terms(s)
        angles, velocity, on = euler(s.R), t.M[:3] @ s.v / MASS, loaded(time)
        turn = heading(angles[2])
        command = turn @ np.array([c.speed * min(2 * time, 1), 0, 0])
        lifted[on] = t.feet[on]
        if n % EVERY == 0:
            x = np.concatenate([angles, t.com, s.v[3:6], velocity])
            x[2] = yaw + (angles[2] - yaw + np.pi) % (2 * np.pi) - np.pi
            planned, solved = plan(c, b, x, yaw, command, t.feet, time)
            run.failed += not solved
        torque = np.zeros(12)
        for leg in range(4):
            rows, joints = slice(3 * leg, 3 * leg + 3), slice(6 + 3 * leg, 9 + 3 * leg)
            J, passed = t.J[rows, joints], phases(time)[leg] * PERIOD - STANCE
            if leg in on:
                own = -J.T @ planned[leg]
            else:
                landing = t.com + (PERIOD - STANCE - passed) * velocity * [1, 1, 0]
                goal = footholds(landing, angles[2], velocity, command)[leg]
                wanted = swing(t, s.v, leg, lifted[leg], goal, passed)
                own = t.M[joints, joints] @ np.linalg.solve(J, wanted - t.drift[rows])
            torque[rows] = t.h[joints] + own
        torque = np.clip(torque, -TORQUE, TORQUE)
        push = np.zeros(18)
        if c.when <= time < c.when + KICK:
            push[:3] = turn @ np.array([*c.push, 0]) / KICK
        s, forces = step(s, t, torque, c.mu, DT, push)
        yaw += c.turn * DT
        run.states.append(s)
        run.forces.append(forces)
        run.planned.append(planned)
        if fallen(s):
            break
    return run
