"""Altitude loop closed by a computer: sampling, hold, delay, encoder resolution, prediction."""

from dataclasses import dataclass, replace

import numpy as np

from copt.control.linear import discretise
from copt.control.pid import LAG, MASS
from copt.control.poles import plant
from copt.types import Array

STEP = 0.005  # s, grid of the simulation. Period and delays are multiples of it.
KP, KD = 6.0, 4.0  # N/m and N s/m
SHAKE = 0.02  # m, amplitude of the vibration in the measured height
LOAD = -1.0  # N
# One step of the plant with the state (z, v, thrust) for a held command and a constant load.
FREE, FORCED = discretise(plant()[0], np.array([[0, 0], [0, 1 / MASS], [1 / LAG, 0]]), STEP)


@dataclass(frozen=True)
class Digital:
    period: float  # s, between two samples
    delay: float = 0.0  # s, between a sample and the change of the input at the plant
    resolution: float = 0.0  # m, one step of the encoder, 0 for an exact measurement
    vibration: float = 0.0  # Hz, frequency of a vibration of the height sensor
    predictor: str = "none"  # or "smith", or "state"
    guess: float = 0.0  # s, delay assumed by the predictor


def steps(seconds: float) -> int:
    return round(seconds / STEP)


def alias(w: float, period: float) -> float:
    """Lowest frequency that has the same samples as a sinusoid of frequency w, in rad/s."""
    turn = 2 * np.pi / period
    return float(abs(w - turn * np.floor(w / turn + 0.5)))


def quantize(z: float, resolution: float) -> float:
    return float(np.floor(z / resolution + 0.5)) * resolution if resolution else z


def memory(d: Digital) -> int:
    """Number of past commands that still act on the plant or on the model."""
    hold = max(steps(d.period), 1)
    return int(-(-max(steps(d.delay), steps(d.guess)) // hold))


def advance(
    d: Digital, state: Array, target: float, load: float, nudge: float
) -> tuple[Array, list[float], float]:
    """One sampling period: the state at the next sample, the heights in between, the reading.

    The state holds z, v and thrust of the plant, the last height used by the controller, the same
    three states for a model without and for a model with the assumed delay, and past commands.
    """
    push, weight = FORCED[:, 0], FORCED[:, 1] * load
    hold, late, guess = max(steps(d.period), 1), steps(d.delay), steps(d.guess)
    x, last, fast, slow, past = state[:3], state[3], state[4:7], state[7:10], list(state[10:])
    seen = value = quantize(float(x[0]) + nudge, d.resolution)
    if d.predictor == "state":
        # The measured state is carried forward with the commands that are on their way.
        y = np.array([seen, (seen - last) / (hold * STEP), slow[2]])
        for i in range(guess):
            y = FREE @ y + push * past[-((i - guess) // hold) - 1]
        position, rate = y[0], y[1]
    else:
        if d.predictor == "smith":
            value = seen + fast[0] - slow[0]
        position, rate = value, (value - last) / (hold * STEP)
    past.insert(0, KP * (target - position) - KD * rate)
    heights = []
    for i in range(hold):
        x = FREE @ x + push * past[-((i - late) // hold)] + weight
        fast = FREE @ fast + push * past[0]
        slow = FREE @ slow + push * past[-((i - guess) // hold)]
        heights.append(float(x[0]))
    return np.concatenate([x, [value], fast, slow, past[: memory(d)]]), heights, seen


@dataclass(frozen=True)
class Run:
    heights: list[float]  # every STEP seconds
    readings: list[float]  # one per sampling period


def simulate(d: Digital, target: float, load: float, seconds: float) -> Run:
    """Closed loop from rest at zero. The run ends once the height leaves +-10 m."""
    state, period = np.zeros(10 + memory(d)), max(steps(d.period), 1) * STEP
    heights = [0.0]
    readings: list[float] = []
    while len(heights) <= steps(seconds):
        nudge = SHAKE * np.sin(2 * np.pi * d.vibration * len(readings) * period)
        state, found, seen = advance(d, state, target, load, float(nudge))
        heights += found
        readings.append(seen)
        if abs(heights[-1]) > 10:
            break
    return Run(heights[: steps(seconds) + 1], readings)


def transition(d: Digital) -> Array:
    """Matrix from the state at one sample to the state at the next, without quantization."""
    linear = replace(d, resolution=0.0)
    columns = [advance(linear, e, 0.0, 0.0, 0.0)[0] for e in np.eye(10 + memory(d))]
    # Leave out the model states that the controller does not read.
    unread = {"none": range(4, 10), "state": range(4, 9), "smith": range(0)}[d.predictor]
    keep = [i for i in range(len(columns)) if i not in unread]
    return np.array(columns).T[np.ix_(keep, keep)]


def error_gain(d: Digital, seconds: float = 20.0) -> float:
    """Largest height error per unit of a bounded measurement error, for a stable loop.

    It is the sum of |g| over the samples, where g is the response to an error in one sample.
    """
    linear, hold = replace(d, resolution=0.0), max(steps(d.period), 1)
    state, first, _ = advance(linear, np.zeros(10 + memory(d)), 0.0, 0.0, 1.0)
    total = np.abs(first)
    for _ in range(steps(seconds) // hold):
        state, found, _ = advance(linear, state, 0.0, 0.0, 0.0)
        total = total + np.abs(found)
    return float(np.max(total))


def emulate(theta: float, zero: float, pole: float, period: float) -> tuple[float, float, float]:
    """b0, b1, a1 of C(z) = (b0 + b1/z) / (1 + a1/z) for C(s) = (1 + s/zero) / (1 + s/pole).

    The derivative is replaced by a difference: theta = 0 forward, 1 backward, 1/2 Tustin.
    """
    now, before = period * theta, period * (1 - theta)
    scale = now + 1 / pole
    return (now + 1 / zero) / scale, (before - 1 / zero) / scale, (before - 1 / pole) / scale


def respond(coefficients: tuple[float, float, float], w: float, period: float) -> complex:
    """Frequency response of the discrete-time compensator."""
    b0, b1, a1 = coefficients
    back = complex(np.exp(-1j * w * period))
    return (b0 + b1 * back) / (1 + a1 * back)
