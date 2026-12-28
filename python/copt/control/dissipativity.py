"""Energy balance and input-to-state bound of a pendulum that a PD controller holds upright."""

import math
from dataclasses import dataclass

import numpy as np

from copt.control.plants import GRAVITY, pendulum, rk4
from copt.control.stability import Feedback
from copt.noise import Noise
from copt.types import Array

DT = 0.01
HOLD = 10  # steps for which a random torque is held


def stored(k: Feedback, x: Array) -> float:
    """Kinetic energy, energy of the spring kp and potential energy relative to upright."""
    potential = k.kp * x[0] ** 2 / 2 - GRAVITY * (1 - math.cos(x[0]))
    return float(x[1] ** 2 / 2 + potential)


@dataclass(frozen=True)
class Bound:
    """|theta(t)| <= reach (exp(-rate t) w0 + (1 - exp(-rate t)) level / rate) for |w| <= level."""

    cross: float  # factor of theta omega in V
    rate: float
    reach: float

    def size(self, k: Feedback, x: Array) -> float:
        """sqrt(2V) for V = stored energy + cross theta omega + cross kd theta^2 / 2."""
        added = self.cross * x[0] * x[1] + self.cross * k.kd * x[0] ** 2 / 2
        return math.sqrt(2 * (stored(k, x) + added))

    def angle(self, first: float, level: float, time: float) -> float:
        fade = math.exp(-self.rate * time)
        return self.reach * (fade * first + (1 - fade) * level / self.rate)


def bound(k: Feedback) -> Bound:
    """Bound from V with cross = kd / 2. It needs kp > g, kd > 0 and an unlimited torque."""
    spare = k.kp - GRAVITY
    if spare <= 0 or k.kd <= 0:
        raise ValueError("the storage function needs kp > g and kd > 0")
    e = k.kd / 2
    # Smallest eigenvalue of the pencil Q - rate P with Q = e diag(spare, 1) and 2V <= x'Px.
    a = k.kp + e * e
    b = e * (k.kp + 2 * e * e + spare)
    c = e * e * spare
    rate = 2 * c / (b + math.sqrt(b * b - 4 * a * c))
    return Bound(e, rate, 1 / math.sqrt(spare + e * e))


def torques(kind: str, level: float, steps: int, seed: int = 1) -> list[float]:
    """Disturbance torque of every step. The kind "along" depends on the state instead."""
    if kind == "constant":
        return [level] * steps
    if kind == "sine":  # near the resonance of the example kp = 20
        return [level * math.sin(3.2 * n * DT) for n in range(steps)]
    stream = Noise(seed)
    held = [level * (2 * stream.uniform() - 1) for _ in range(steps // HOLD + 1)]
    return [held[n // HOLD] for n in range(steps)]


def simulate(
    k: Feedback, kind: str, level: float, x: Array, steps: int, seed: int = 1
) -> tuple[Array, list[float]]:
    """Rows (theta, omega, supplied energy, dissipated energy) and the disturbance torques."""

    def motion(z: Array, w: Array) -> Array:
        u = k(z)
        power = np.array([z[1] * w[0], -z[1] * (u[0] + k.kp * z[0])])
        return np.concatenate([pendulum(z, u + w), power])

    rows = [np.array([*x, 0.0, 0.0])]
    given = [] if kind == "along" else torques(kind, level, steps, seed)
    ws: list[float] = []
    for n in range(steps):
        # A torque in the direction of motion supplies the largest power at every instant.
        w = given[n] if given else (level if rows[-1][1] >= 0 else -level)
        ws.append(w)
        rows.append(rk4(motion, rows[-1], np.array([w]), DT))
    return np.array(rows), ws
