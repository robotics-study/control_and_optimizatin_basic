"""Loop shaping for the altitude loop: Bode plot, asymptotes, gain-phase relation, compensators."""

from dataclasses import dataclass
from functools import partial

import numpy as np

from copt.control.linear import discretise
from copt.control.margins import Margins, margins_of
from copt.control.pid import LAG, MASS
from copt.control.poles import routh, sign_changes
from copt.types import Array

MODE_DAMPING = 0.02  # damping ratio of the elastic suspension of the height sensor
NOTCH_DAMPING = 0.3  # damping ratio of the poles of the notch filter
STEP = 0.002  # integration step of the simulation in seconds


@dataclass(frozen=True)
class Factor:
    """(1 + s/corner)^power, or (1 + 2 damping s/corner + (s/corner)^2)^power."""

    corner: float  # rad/s
    power: int  # 1 for zeros, -1 for poles
    damping: float | None = None


@dataclass(frozen=True)
class Design:
    """Compensator from the height error to the thrust, and the plant it acts on."""

    gain: float  # C(0) without the lag compensator, in N/m
    lead: tuple[float, float]  # zero and pole in rad/s, zero < pole
    lag: tuple[float, float] = (1.0, 1.0)  # zero and pole in rad/s, equal corners cancel
    notch: float | None = None  # rad/s
    mode: float | None = None  # rad/s, natural frequency of the sensor suspension
    delay: float = 0.0  # seconds


def factors(d: Design) -> list[Factor]:
    """Everything in L except the gain, the two integrators and the delay."""
    out = [Factor(1 / LAG, -1)]
    for zero, pole in (d.lead, d.lag):
        out += [Factor(zero, 1), Factor(pole, -1)]
    if d.notch is not None:
        out += [Factor(d.notch, 1, MODE_DAMPING), Factor(d.notch, -1, NOTCH_DAMPING)]
    return out + ([] if d.mode is None else [Factor(d.mode, -1, MODE_DAMPING)])


def static(d: Design) -> float:
    """C(0): the lag compensator (s + zero) / (s + pole) multiplies the gain by zero / pole."""
    return d.gain * d.lag[0] / d.lag[1]


def term(f: Factor, w: float) -> tuple[float, float]:
    """Magnitude and phase of the bracket of a factor at s = jw."""
    x = w / f.corner
    re, im = (1.0, x) if f.damping is None else (1 - x * x, 2 * f.damping * x)
    return float(np.hypot(re, im)), float(np.arctan2(im, re))


def size(d: Design, w: float) -> float:
    """|L(jw)|"""
    out = static(d) / (MASS * w * w)
    for f in factors(d):
        out *= term(f, w)[0] ** f.power
    return out


def phase(d: Design, w: float) -> float:
    """Continuous phase of L(jw) in radians without the delay."""
    return -np.pi + sum(f.power * term(f, w)[1] for f in factors(d))


def straight(d: Design, w: float) -> tuple[float, float]:
    """Asymptotes of |L| and of the phase without the delay."""
    r, a = static(d) / (MASS * w * w), -np.pi
    for f in factors(d):
        x = w / f.corner
        order = 1 if f.damping is None else 2
        r *= max(1.0, x) ** (order * f.power)
        # A real root turns the phase over two decades, a lightly damped pair at its corner.
        rise = min(max((np.log10(x) + 1) / 2, 0.0), 1.0) if f.damping is None else float(x > 1)
        a += f.power * order * np.pi / 2 * rise
    return r, a


def characteristic(d: Design) -> Array:
    """Numerator plus denominator of L without the delay, highest power first."""
    top, bottom = np.array([static(d)]), np.array([MASS, 0.0, 0.0])
    for f in factors(d):
        c = 1 / f.corner
        bracket = np.array([c, 1.0] if f.damping is None else [c * c, 2 * f.damping * c, 1.0])
        top, bottom = (
            (np.convolve(top, bracket), bottom) if f.power > 0
            else (top, np.convolve(bottom, bracket))
        )
    return np.polyadd(top, bottom)


def analyse(d: Design) -> tuple[Margins, bool]:
    """Margins, and whether the closed loop is stable with its delay."""
    spare = margins_of(partial(size, d), partial(phase, d), d.delay)
    return spare, sign_changes(routh(characteristic(d))) == 0 and spare.delay > 0


def tuned(d: Design, crossover: float) -> Design:
    """The same corners with the gain for which |L| = 1 at the given frequency."""
    return Design(d.gain / size(d, crossover), d.lead, d.lag, d.notch, d.mode, d.delay)


def phase_from_gain(d: Design, w: float, span: float = 12.0, cells: int = 4000) -> float:
    """Bode's gain-phase relation: the phase at w computed from |L| alone."""
    h = 2 * span / cells

    def slope(u: float) -> float:
        up, down = size(d, w * np.exp(u + h / 2)), size(d, w * np.exp(u - h / 2))
        return float(np.log(up / down)) / h

    # The weight is singular at u = 0. The slope there is integrated in closed form.
    centre, total = slope(0.0), 0.0
    for i in range(cells):
        u = -span + (i + 0.5) * h
        total += (slope(u) - centre) * -float(np.log(np.tanh(abs(u) / 2))) * h
    return total / np.pi + centre * np.pi / 2


def series(blocks: list[tuple[Array, Array, Array, float]]) -> tuple[Array, Array, Array]:
    """State space of blocks (A, B, C, D) in series, for a last block with D = 0."""
    a, b, c, feed = blocks[0]
    for a2, b2, c2, d2 in blocks[1:]:
        a = np.block([[a, np.zeros((len(a), len(a2)))], [np.outer(b2, c), a2]])
        b, c, feed = np.append(b, b2 * feed), np.append(d2 * c, c2), d2 * feed
    return a, b, c


def open_loop(d: Design) -> tuple[Array, Array, Array]:
    """From the height error to the measured height. The state is described in respond."""

    def pair(corner: float, damping: float) -> tuple[Array, Array]:
        return np.array([[0, corner], [-corner, -2 * damping * corner]]), np.array([0, corner])

    blocks = [
        (np.array([[-p]]), np.array([p]), np.array([1 - p / z]), p / z) for z, p in (d.lead, d.lag)
    ]
    if d.notch is not None:
        change = 2 * (MODE_DAMPING - NOTCH_DAMPING)
        blocks.append((*pair(d.notch, NOTCH_DAMPING), np.array([0, change]), 1.0))
    blocks.append((np.array([[-1 / LAG]]), np.array([1 / LAG]), np.array([1.0]), 0.0))
    blocks.append((np.array([[0, 1.0], [0, 0]]), np.array([0, 1 / MASS]), np.array([1.0, 0]), 0.0))
    if d.mode is not None:
        blocks.append((*pair(d.mode, MODE_DAMPING), np.array([1.0, 0]), 0.0))
    a, b, c = series(blocks)
    return a, b * static(d), c


def respond(d: Design, target: float, load: float, seconds: float) -> list[float]:
    """Heights of the vehicle every STEP seconds after steps of target (m) and load (N).

    The run stops when the height leaves +-10 m.
    """
    a, b, c = open_loop(d)
    # The state ends with z and v of the vehicle, followed by two states of the suspension.
    body = len(a) - (2 if d.mode is None else 4)
    push = np.zeros(len(a))
    push[body + 1] = load / MASS
    # The error is held over a step. The load is a second input.
    step, inputs = discretise(a, np.column_stack([b, push]), STEP)
    queue = [0.0] * round(d.delay / STEP)
    x, out = np.zeros(len(a)), [0.0]
    for _ in range(round(seconds / STEP)):
        queue.append(target - float(c @ x))
        x = step @ x + inputs @ np.array([queue.pop(0), 1.0])
        out.append(float(x[body]))
        if abs(out[-1]) > 10:
            break
    return out
