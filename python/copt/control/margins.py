"""Frequency response and stability margins of the altitude loop."""

from collections.abc import Callable
from dataclasses import dataclass
from functools import partial

import numpy as np

from copt.control.pid import LAG, MASS
from copt.control.poles import Loop

GRID = [10 ** (-2 + 5 * i / 1000) for i in range(1001)]  # rad/s


def size(k: Loop, w: float) -> float:
    """|L(jw)|"""
    top = np.hypot(k.ki - k.kd * w**2, k.kp * w)
    return float(top / (MASS * w**3 * np.hypot(1, LAG * w)))


def phase(k: Loop, delay: float, w: float) -> float:
    """Continuous phase of L(jw) in radians: three integrators, PID zeros, lag and delay."""
    zeros = np.arctan2(k.kp * w, k.ki - k.kd * w**2)
    return float(-1.5 * np.pi + zeros - np.arctan(LAG * w) - w * delay)


def beyond(phase_at: Callable[[float], float], turn: float, w: float) -> float:
    """Phase left before the curve crosses the negative real axis after some full turns."""
    return phase_at(w) + np.pi + turn


def crossings(f: Callable[[float], float]) -> list[float]:
    """Frequencies at which f changes sign, refined by bisection."""
    out = []
    values = [f(w) for w in GRID]
    for i in range(len(GRID) - 1):
        if (values[i] > 0) == (values[i + 1] > 0):
            continue
        low, high = GRID[i], GRID[i + 1]
        for _ in range(50):
            middle = (low + high) / 2
            low, high = (middle, high) if (f(middle) > 0) == (values[i] > 0) else (low, middle)
        out.append((low + high) / 2)
    return out


@dataclass(frozen=True)
class Margins:
    """Valid for a loop that is stable without delay. Infinite if there is no crossing."""

    crossover: float  # frequency with |L| = 1 at which the least delay is tolerated
    phase: float  # radians
    delay: float  # further seconds of delay until the loop oscillates
    upper: float  # the loop gain may grow by this factor
    lower: float  # and shrink to this factor
    peak: float  # largest |1 / (1 + L)|, the inverse distance of L from -1


def margins_of(
    size_at: Callable[[float], float], phase_at: Callable[[float], float], delay: float
) -> Margins:
    """Margins of any loop from |L| and the continuous phase of L without its delay."""

    def late(w: float) -> float:
        return phase_at(w) - w * delay

    # Below -180 degrees, a further delay first has to turn the curve around to -180 - 360.
    spare = [
        ((np.pi + phase_at(w)) % (2 * np.pi) / w - delay, w)
        for w in crossings(lambda w: size_at(w) - 1)
    ]
    least, crossover = min(spare, default=(np.inf, np.nan))
    turns = (0.0, 2 * np.pi, 4 * np.pi)  # a delay can wind the curve past -180 degrees again
    gains = [
        1 / size_at(w) for turn in turns
        for w in crossings(partial(beyond, late, turn))
    ]
    response = [size_at(w) * np.exp(1j * late(w)) for w in GRID]
    return Margins(
        crossover, least * crossover, least,
        min((g for g in gains if g > 1), default=np.inf),
        max((g for g in gains if g < 1), default=0.0),
        float(max(1 / abs(1 + v) for v in response)),
    )


def margins(k: Loop, delay: float) -> Margins:
    return margins_of(partial(size, k), partial(phase, k, 0.0), delay)
