"""Sliding mode control of a pendulum with an unknown matched disturbance and a sampled input."""

import math
from dataclasses import dataclass

import numpy as np

from copt.control.plants import GRAVITY, pendulum, rk4
from copt.types import Array

FINEST = 5e-4  # s, largest integration step
RATE = math.pi  # rad/s, angular frequency of the disturbance


@dataclass(frozen=True)
class Setting:
    law: str  # "sign", "layer" or "twisting"
    period: float  # s, sampling period of the controller
    gain: float = 5.0  # N m, amplitude of the switching torque and assumed bound on the load
    layer: float = 0.5  # rad/s, half-width of the boundary layer
    slope: float = 3.0  # 1/s, decay rate on the sliding surface
    load: float = 3.0  # N m, amplitude of the disturbance
    lag: float = 0.0  # s, time constant of a motor that the controller does not know


def surface(slope: float, x: Array) -> float:
    return float(x[1] + slope * x[0])


def sign(v: float) -> float:
    return float((v > 0) - (v < 0))


def torque(c: Setting, x: Array, z: float) -> tuple[float, float]:
    """Torque and the next value of the integral of super-twisting."""
    s = surface(c.slope, x)
    known = -GRAVITY * math.sin(x[0]) - c.slope * x[1]
    if c.law == "sign":
        return known - c.gain * sign(s), z
    if c.law == "layer":
        return known - c.gain * min(max(s / c.layer, -1), 1), z
    limit = RATE * c.gain  # slope of a disturbance whose amplitude is the gain
    root = 2 * math.sqrt(limit * abs(s)) * sign(s)
    return known - root + z, z - 2 * limit * sign(s) * c.period


def disturbance(c: Setting, time: float) -> float:
    return c.load * math.sin(RATE * time)


def simulate(c: Setting, x: Array, seconds: float) -> tuple[Array, Array]:
    """States and torques at the sampling instants. The torque is held over a period."""
    parts = math.ceil(c.period / FINEST - 1e-9)
    h = c.period / parts
    keep = math.exp(-h / c.lag) if c.lag else 0.0
    motor, z, rows, us = 0.0, 0.0, [x], []
    for k in range(round(seconds / c.period)):
        u, z = torque(c, x, z)
        us.append(u)
        for i in range(parts):
            motor = u + keep * (motor - u)
            middle = (k * parts + i + 0.5) * h
            x = rk4(pendulum, x, np.array([motor + disturbance(c, middle)]), h)
        rows.append(x)
    return np.array(rows), np.array(us)


@dataclass(frozen=True)
class Summary:
    angle: float  # largest |theta|
    surface: float  # largest |s|
    switching: float  # sum of |u[k+1] - u[k]| per second


def summary(c: Setting, xs: Array, us: Array, seconds: float) -> Summary:
    """Values over the last seconds of a simulation."""
    n = round(seconds / c.period)
    late = xs[-n:]
    change = float(np.sum(np.abs(np.diff(us[-n:])))) / seconds
    return Summary(
        float(np.max(np.abs(late[:, 0]))),
        max(abs(surface(c.slope, x)) for x in late), change,
    )
