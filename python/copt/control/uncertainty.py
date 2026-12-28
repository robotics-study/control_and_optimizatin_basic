"""Family of altitude plants with unknown mass and motor lag: norm bounds and exact tests."""

from collections.abc import Callable
from dataclasses import dataclass, replace

import numpy as np

from copt.control.linear import discretise
from copt.control.margins import GRID
from copt.control.pid import LAG, MASS
from copt.types import Array

STEP = 0.005  # s, simulation step. The delay is rounded to a multiple of it.
FASTEST = 0.02  # s, smallest motor lag of the family
SLACK = 2.0  # largest |S| that the performance weight admits at high frequency


@dataclass(frozen=True)
class Design:
    kp: float  # N/m
    kd: float  # N s/m
    delay: float = 0.0  # s


@dataclass(frozen=True)
class Plant:
    gain: float = 1.0  # nominal mass divided by the actual mass
    lag: float = LAG  # s


@dataclass(frozen=True)
class Family:
    spread: float  # the gain lies between 1 - spread and 1 + spread
    slowest: float  # s, largest motor lag

    def members(self, gains: int = 2, lags: int = 17) -> list[Plant]:
        return [Plant(float(g), float(lag))
                for g in np.linspace(1 - self.spread, 1 + self.spread, gains)
                for lag in np.linspace(FASTEST, self.slowest, lags)]


NOMINAL = Plant()


def loop(d: Design, p: Plant, w: float) -> complex:
    """L(jw) of the PD controller, the delay and one plant of the family."""
    s = 1j * w
    top = p.gain / MASS * (d.kp + d.kd * s) * np.exp(-s * d.delay)
    return complex(top / (s * s * (p.lag * s + 1)))


def deviation(p: Plant, w: float) -> complex:
    """Relative error P / P0 - 1 of the nominal plant."""
    return p.gain * (1 + 1j * w * LAG) / (1 + 1j * w * p.lag) - 1


def radius(f: Family, w: float) -> float:
    """Largest relative error in the family.

    The error is affine in the gain, so its size is largest at an end of the gain interval.
    """
    return max(abs(deviation(p, w)) for p in f.members())


def weight(level: float, high: float, crossing: float, w: float) -> float:
    """|W| of the first-order weight that rises from level to high and is about 1 at crossing."""
    s = 1j * w / crossing
    return float(abs((s + level) / (s / high + 1)))


def tracking(band: float, w: float) -> float:
    """|Wp| for |S| <= 1 / |Wp|: |S| below about w / band and never above SLACK."""
    return float(abs(1 / SLACK + band / (1j * w)))


def peak(f: Callable[[float], float]) -> tuple[float, float]:
    """Largest value on the frequency grid and where it occurs."""
    values = [f(float(w)) for w in GRID]
    i = int(np.argmax(values))
    return values[i], float(GRID[i])


def complementary(d: Design, w: float) -> float:
    at = loop(d, NOMINAL, w)
    return abs(at / (1 + at))


def sensitivity(d: Design, p: Plant, w: float) -> float:
    return 1 / abs(1 + loop(d, p, w))


def stability_bound(d: Design, f: Family) -> float:
    """max |Wm T|. A value below one proves stability of every plant with that error bound."""
    return peak(lambda w: radius(f, w) * complementary(d, w))[0]


def performance_bound(d: Design, f: Family, band: float) -> float:
    """max |Wp S| + |Wm T|. Below one, every plant satisfies |Wp S| < 1."""
    return peak(lambda w: tracking(band, w) * sensitivity(d, NOMINAL, w)
                + radius(f, w) * complementary(d, w))[0]


def worst_performance(d: Design, f: Family, band: float) -> float:
    """max |Wp S| over the members of the family themselves."""
    return peak(lambda w: tracking(band, w) * max(
        sensitivity(d, p, w) for p in f.members(3, 5)))[0]


def delay_limit(d: Design, p: Plant) -> float:
    """Largest delay for which this plant stays stable. Negative if it is unstable without delay.

    |L| decreases with the frequency, so the crossover is unique and bisection finds it.
    """
    low, high = 1e-4, 1e4
    for _ in range(80):
        w = float(np.sqrt(low * high))
        low, high = (w, high) if abs(loop(d, p, w)) > 1 else (low, w)
    return float(np.arctan2(d.kd * low, d.kp) - np.arctan(p.lag * low)) / low


def stable(d: Design, p: Plant) -> bool:
    return delay_limit(d, p) > d.delay


def all_stable(d: Design, f: Family) -> bool:
    return all(stable(d, p) for p in f.members(9, 9))


def largest_gain(d: Design) -> float:
    """Largest gain that keeps the nominal lag stable, at most 100."""
    low, high = 1e-3, 100.0
    if stable(d, Plant(high)):
        return high
    for _ in range(60):
        gain = float(np.sqrt(low * high))
        low, high = (gain, high) if stable(d, replace(NOMINAL, gain=gain)) else (low, gain)
    return low


def smallest_destabilizer(d: Design) -> tuple[float, float, float]:
    """k, a, w0 of the smallest stable error k (a - s) / (a + s) that puts a pole at +-j w0."""
    size, w = peak(lambda v: complementary(d, v))
    at = loop(d, NOMINAL, w)
    wanted = float(np.angle(-(1 + at) / at)) % (2 * np.pi)
    sign = -1.0 if wanted < np.pi else 1.0
    lagging = 2 * np.pi - wanted if sign > 0 else np.pi - wanted  # = 2 arctan(w / a)
    return sign / size, float(w / np.tan(lagging / 2)), w


def respond(d: Design, p: Plant, seconds: float) -> list[float]:
    """Height after a reference step of 1 m. The run is cut off at +-10 m."""
    a = np.array([[0, 1, 0], [0, 0, p.gain / MASS], [0, 0, -1 / p.lag]])
    free, forced = discretise(a, np.array([[0.0], [0.0], [1 / p.lag]]), STEP)
    x: Array = np.zeros(3)
    waiting = [0.0] * round(d.delay / STEP)
    heights = [0.0]
    for _ in range(round(seconds / STEP)):
        waiting.append(d.kp * (1 - x[0]) - d.kd * x[1])
        x = free @ x + forced[:, 0] * waiting.pop(0)
        heights.append(float(np.clip(x[0], -10, 10)))
        if abs(x[0]) > 10:
            break
    return heights
