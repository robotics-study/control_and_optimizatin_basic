"""Pole tests for the linear altitude loop: characteristic roots, Routh array and sampling."""

from collections.abc import Sequence
from dataclasses import dataclass

import numpy as np

from copt.control.linear import discretise
from copt.control.pid import LAG, MASS
from copt.types import Array

STEP = 0.005  # integration step of the simulation in seconds


@dataclass(frozen=True)
class Loop:
    """u = Kp e + Ki (integral of e) - Kd v on a mass with motor lag, without saturation."""

    kp: float
    ki: float
    kd: float


def characteristic(k: Loop, gain: float = 1.0) -> Array:
    """Coefficients, highest power first, with all three gains multiplied by gain."""
    full = [MASS * LAG, MASS, gain * k.kd, gain * k.kp, gain * k.ki]
    # Without an integral term the controller has no integrator, hence no root at zero.
    return np.array(full if k.ki else full[:-1])


def routh(coefficients: Array) -> list[float]:
    """First column of the Routh array. Its sign changes count the roots with Re s > 0."""
    n = len(coefficients)
    rows = [list(coefficients[0::2]), list(coefficients[1::2])]
    rows[1] += [0.0] * (len(rows[0]) - len(rows[1]))
    for _ in range(n - 2):
        up, low = rows[-2:]
        pivot = low[0] or 1e-12  # the usual replacement of a zero pivot by a small number
        rows.append([
            (pivot * up[j + 1] - up[0] * low[j + 1]) / pivot for j in range(len(up) - 1)
        ] + [0.0])
    return [float(r[0]) for r in rows]


def sign_changes(column: Sequence[float]) -> int:
    signs = [v > 0 for v in column]
    return sum(a != b for a, b in zip(signs, signs[1:], strict=False))


def plant() -> tuple[Array, Array]:
    """State (z, v, thrust deviation)."""
    a = np.array([[0, 1, 0], [0, 0, 1 / MASS], [0, 0, -1 / LAG]])
    return a, np.array([[0], [0], [1 / LAG]])


def sampled(k: Loop, period: float) -> Array:
    """Closed-loop matrix from one sample to the next, with the input held in between."""
    a, b = discretise(*plant(), period)
    gain = np.array([[k.kp + k.ki * period, k.kd, 0.0]])
    if not k.ki:
        return a - b @ gain
    keep = np.array([[-k.ki * period, 0.0, 0.0, 1.0]])
    return np.vstack([np.hstack([a - b @ gain, b]), keep])


def radius(matrix: Array) -> float:
    """Largest eigenvalue magnitude. A sampled loop is stable if it is below one."""
    return float(np.max(np.abs(np.linalg.eigvals(matrix))))


def respond(k: Loop, period: float, delay: float, seconds: float) -> list[float]:
    """Heights every STEP seconds after a unit step. The run ends once it leaves +-10 m."""
    a, b = discretise(*plant(), STEP)
    hold, late = max(round(period / STEP), 1), round(delay / STEP)
    x, integral, command = np.zeros(3), 0.0, 0.0
    queue, out = [0.0] * late, [0.0]
    for n in range(round(seconds / STEP)):
        if n % hold == 0:
            error = 1.0 - x[0]
            integral += k.ki * error * hold * STEP
            command = k.kp * error + integral - k.kd * x[1]
        queue.append(command)
        x = a @ x + b[:, 0] * queue.pop(0)
        out.append(float(x[0]))
        if abs(x[0]) > 10:
            break
    return out
