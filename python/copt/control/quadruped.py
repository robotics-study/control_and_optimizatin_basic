"""Rigid-body dynamics of the Unitree Go2 with a floating base: 13 bodies, 18 velocities.

M(q) dv + h(q, v) = S' torque + J(q)' force,   v = (trunk velocity, trunk angular velocity, joints)

Both trunk velocities are expressed in the world frame. Masses and inertias are those of
go2_mjx.xml in MuJoCo Menagerie (third_party/unitree_go2/LICENSE). Rotor inertia and joint friction
are left out.
"""

from dataclasses import dataclass

import numpy as np

from copt.convex import qp
from copt.convex.forces import cross, pyramid
from copt.types import Array

GRAVITY = 9.81
HIP, THIGH, SHANK = np.array([0.1934, 0.0465, 0.0]), 0.0955, 0.213  # front left leg, in meters
SOLE = np.array([-0.002, 0.0, -0.213])  # center of the spherical foot in the frame of the calf
TORQUE = np.tile([24.0, 24.0, 45.43], 4)  # limits of hip, thigh and calf in N m
HOME = np.tile([0.0, 0.9, -1.8], (4, 1))
SIDES = np.array([[1, 1], [1, -1], [-1, 1], [-1, -1]])  # front/rear and left/right of FL FR RL RR
NEAR = 0.02  # feet below this height may touch the ground within one step


@dataclass(frozen=True)
class Link:
    mass: float
    com: Array  # in the frame of the link
    inertia: Array  # about the center of mass


@dataclass(frozen=True)
class State:
    p: Array  # origin of the trunk
    R: Array  # rotation of the trunk
    q: Array  # joint angles, one row per leg
    v: Array  # 18 velocities


@dataclass(frozen=True)
class Terms:
    M: Array  # mass matrix
    h: Array  # Coriolis, centrifugal and gravity terms
    com: Array
    feet: Array  # positions of the feet, one row per leg
    J: Array  # Jacobian of the feet, 12 x 18
    drift: Array  # dJ/dt v


def link(mass: float, com: list[float], inertia: list[float], front: int = 1, left: int = 1
         ) -> Link:
    """Link of the front left leg, mirrored for the other legs."""
    xx, yy, zz, xy, xz, yz = inertia
    mirror = np.diag([front, left, 1])
    full = np.array([[xx, xy, xz], [xy, yy, yz], [xz, yz, zz]])
    return Link(mass, mirror @ np.array(com), mirror @ full @ mirror)


TRUNK = link(6.921, [0.021112, 0, -0.005366],
             [0.02448, 0.098077, 0.1070002, 0.0001217, 0.0014848, -0.0000312])
LEGS = [
    (
        link(0.678, [-0.0054, 0.00194, -0.000105],
             [0.00048, 0.000884, 0.000596, -0.000003, 0.0000011, -0.0000014], front, left),
        link(1.152, [-0.00374, -0.0223, -0.0327],
             [0.00584, 0.0058, 0.00103, 0.0000872, -0.000289, 0.000808], 1, left),
        link(0.241352, [0.006296, -0.000622, -0.141417],
             [0.0014635, 0.00149, 0.0000533, 0.0000002, 0.000006, 0.0000122], 1, left),
    )
    for front, left in SIDES
]
MASS = TRUNK.mass + sum(part.mass for leg in LEGS for part in leg)


def rotation(w: Array) -> Array:
    """Rotation by the angle |w| about the axis w (Rodrigues' formula)."""
    angle, k = float(np.linalg.norm(w)), cross(w)
    # np.sinc keeps the two coefficients finite at angle zero.
    return np.asarray(np.eye(3) + np.sinc(angle / np.pi) * k
                      + 0.5 * np.sinc(angle / 2 / np.pi) ** 2 * k @ k)


def terms(s: State) -> Terms:
    """Mass matrix, bias force and foot Jacobian, summed over the bodies."""
    M, h = np.zeros((18, 18)), np.zeros(18)
    J, drift, feet = np.zeros((12, 18)), np.zeros(12), np.zeros((4, 3))
    moment = np.zeros(3)
    up = np.array([0, 0, GRAVITY])

    def add(part: Link, R: Array, r: Array, jacobian: Array, spin: Array, a: Array, turn: Array
            ) -> None:
        """Newton-Euler terms of one body, projected on the 18 velocities."""
        inertia = R @ part.inertia @ R.T
        linear, angular = jacobian[:3], jacobian[3:]
        nonlocal moment
        M[:] += part.mass * linear.T @ linear + angular.T @ inertia @ angular
        h[:] += linear.T @ (part.mass * (a + up)) + angular.T @ (
            inertia @ turn + cross(spin) @ inertia @ spin)
        moment += part.mass * r

    def jacobian(r: Array, axes: list[Array], origins: list[Array], leg: int) -> Array:
        """Velocity of the point p + r and angular velocity of its body, 6 x 18."""
        out = np.zeros((6, 18))
        out[:3, :3] = out[3:, 3:6] = np.eye(3)
        out[:3, 3:6] = -cross(r)
        for j, (axis, origin) in enumerate(zip(axes, origins, strict=True)):
            out[:3, 6 + 3 * leg + j] = cross(axis) @ (r - origin)
            out[3:, 6 + 3 * leg + j] = axis
        return out

    base = s.v[3:6]
    r = s.R @ TRUNK.com
    add(TRUNK, s.R, r, jacobian(r, [], [], 0), base, cross(base) @ cross(base) @ r, np.zeros(3))
    for leg, parts in enumerate(LEGS):
        front, left = SIDES[leg]
        offsets = [HIP * [front, left, 1], np.array([0, left * THIGH, 0]), np.array([0, 0, -SHANK])]
        R, origin, spin = s.R, np.zeros(3), base
        a, turn = np.zeros(3), np.zeros(3)  # accelerations of the origin and the frame for dv = 0
        axes: list[Array] = []
        origins: list[Array] = []
        for j, part in enumerate(parts):
            move = cross(turn) + cross(spin) @ cross(spin)
            a, origin = a + move @ R @ offsets[j], origin + R @ offsets[j]
            local = np.eye(3)[min(j, 1)]  # the hip turns about x, thigh and calf about y
            axis, rate = R @ local, s.v[6 + 3 * leg + j]
            turn, spin = turn + rate * cross(spin) @ axis, spin + rate * axis
            R = R @ rotation(s.q[leg, j] * local)
            axes.append(axis)
            origins.append(origin)
            move = cross(turn) + cross(spin) @ cross(spin)
            r = origin + R @ part.com
            add(part, R, r, jacobian(r, axes, origins, leg), spin, a + move @ (r - origin), turn)
        r = origin + R @ SOLE
        rows = slice(3 * leg, 3 * leg + 3)
        J[rows], feet[leg] = jacobian(r, axes, origins, leg)[:3], s.p + r
        drift[rows] = a + move @ (r - origin)
    return Terms(M, h, s.p + moment / MASS, feet, J, drift)


def standing(q: Array = HOME) -> State:
    """At rest with the trunk level and the feet on the ground."""
    s = State(np.zeros(3), np.eye(3), q, np.zeros(18))
    return State(np.array([0, 0, -np.min(terms(s).feet[:, 2])]), s.R, q, s.v)


def step(s: State, t: Terms, torque: Array, mu: float, dt: float, push: Array | None = None
         ) -> tuple[State, Array]:
    """Advance by dt with contact at the feet. Returns the state and the forces, one row per foot.

    The forces solve the convex contact problem of Anitescu (2006): the smallest change of the free
    motion, measured by kinetic energy, for which no foot enters the ground. `push` is an external
    generalized force.
    """
    load = np.concatenate([np.zeros(6), torque]) - t.h + (0 if push is None else push)
    near = [i for i in range(4) if t.feet[i, 2] < NEAR]
    rows = [3 * i + j for i in near for j in range(3)]
    J = t.J[rows]
    moved = np.linalg.solve(t.M, np.column_stack([load, J.T]))
    free: Array = s.v + dt * moved[:, 0]
    forces = np.zeros((4, 3))
    if near:
        # A foot above the ground may close its gap within the step. A foot below it is lifted
        # slowly, because a fast correction would add energy.
        gaps: Array = t.feet[near, 2] / dt
        reach = np.zeros(len(rows))
        reach[2::3] = np.where(gaps > 0, gaps, 0.1 * gaps)
        g = np.asarray(np.kron(np.eye(len(near)), pyramid(mu)), dtype=np.float64)
        found = qp.solve(qp.Problem(dt * J @ moved[:, 1:], J @ free + reach, g, np.zeros(len(g))))
        forces[near] = found.x.reshape(-1, 3)
        free = free + dt * moved[:, 1:] @ found.x
    R = rotation(dt * free[3:6]) @ s.R
    return State(s.p + dt * free[:3], R, s.q + dt * free[6:].reshape(4, 3), free), forces


def fallen(s: State) -> bool:
    """The trunk is lower than 0.15 m or tilted by more than 60 degrees."""
    return bool(s.p[2] < 0.15 or s.R[2, 2] < 0.5)
