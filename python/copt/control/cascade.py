"""Position-attitude cascade of the planar multirotor, with feedforward and integral action."""

from dataclasses import dataclass
from functools import partial

import numpy as np

from copt.control.margins import Margins, margins_of
from copt.control.pid import LAG, THRUST
from copt.control.plants import ARM, FRAME, GRAVITY, INERTIA, Dynamics, multirotor, rk4
from copt.control.poles import routh, sign_changes
from copt.types import Array

STEP = 0.005  # sampling period of both loops in seconds
DAMPING = 0.7  # damping ratio of the inner and of the outer loop
INTEGRAL = 0.3  # integral gain divided by the cube of the outer natural frequency
TILT = 0.8  # largest commanded pitch in rad
DISTANCE, MODEL = 2.0, 3.0  # step in m, and the triple pole of the reference model in rad/s
PATH = (1.5, 0.4, 1.5)  # half-width and half-height in m, frequency in rad/s


@dataclass(frozen=True)
class Setting:
    outer: float  # natural frequency of the position loop in rad/s
    inner: float  # natural frequency of the attitude loop in rad/s
    forward: bool = True  # feedforward of the reference acceleration
    integral: bool = False
    wind: float = 0.0  # constant horizontal force in N
    mass: float = FRAME  # kg. The controller assumes FRAME.


def reference(kind: str, t: float) -> tuple[Array, Array, Array]:
    """Position (x, z) relative to the hover point, with its first two derivatives."""
    zero = np.zeros(2)
    if kind == "step":
        return np.array([DISTANCE, 0.0]), zero, zero
    if kind == "model":  # step response of 1 / (s / MODEL + 1)^3
        a, late = MODEL * t, DISTANCE * np.exp(-MODEL * t)
        rows = (DISTANCE - late * (1 + a + a * a / 2), late * MODEL * a * a / 2,
                late * MODEL**2 * (a - a * a / 2))
        return np.array([rows[0], 0.0]), np.array([rows[1], 0.0]), np.array([rows[2], 0.0])
    width, height, w = PATH
    size, rates = np.array([width, height]), np.array([w, 2 * w])
    s, c = np.sin(rates * t), np.cos(rates * t)
    return size * s, size * rates * c, -size * rates**2 * s


def gains(s: Setting) -> tuple[float, float, float]:
    """Proportional, integral and derivative gain of the position loop."""
    return s.outer**2, INTEGRAL * s.outer**3 if s.integral else 0.0, 2 * DAMPING * s.outer


def lagged(s: Setting) -> Dynamics:
    """The multirotor with wind, extended by the thrusts of its two rotors behind the motor lag."""
    body = multirotor(s.mass)
    push = np.array([0, 0, 0, s.wind / s.mass, 0, 0])

    def f(x: Array, u: Array) -> Array:
        return np.append(body(x[:6], x[6:]) + push, (u - x[6:]) / LAG)

    return f


@dataclass(frozen=True)
class Flight:
    xs: Array  # x, z, theta, vx, vz, omega and the two thrusts, one row per sample
    targets: Array
    tilts: Array  # commanded pitch


def simulate(s: Setting, kind: str, seconds: float) -> Flight:
    """Nonlinear closed loop. The run ends when the vehicle turns over or leaves the scene."""
    f, (kp, ki, kd) = lagged(s), gains(s)
    x, total = np.zeros(8), np.zeros(2)
    x[6:] = FRAME * GRAVITY / 2
    if kind == "path":
        x[3:5] = reference(kind, 0.0)[1]
    xs, targets, tilts = [x], [reference(kind, 0.0)[0]], [0.0]
    for n in range(round(seconds / STEP)):
        r, dr, ddr = reference(kind, n * STEP)
        error = r - x[:2]
        # Outer loop: the wanted acceleration, turned into a thrust vector.
        pull = kp * error + total + kd * (dr - x[3:5]) + (ddr if s.forward else 0) + [0, GRAVITY]
        pull[1] = max(pull[1], 1.0)  # the rotors cannot push downwards
        wanted = float(np.arctan2(pull[0], pull[1]))
        tilt = min(max(wanted, -TILT), TILT)
        if tilt == wanted:  # no integration while the pitch command is limited
            total = total + ki * error * STEP
        # Inner loop: the torque that turns the vehicle to the commanded pitch.
        thrust = FRAME * float(pull @ [np.sin(x[2]), np.cos(x[2])])
        torque = INERTIA * (s.inner**2 * (tilt - x[2]) - 2 * DAMPING * s.inner * x[5])
        rotors = np.clip(thrust / 2 + np.array([1, -1]) * torque / (2 * ARM), 0, THRUST / 2)
        x = rk4(f, x, rotors, STEP)
        xs.append(x)
        targets.append(reference(kind, (n + 1) * STEP)[0])
        tilts.append(tilt)
        if abs(x[2]) > np.pi / 2 or max(abs(x[:2])) > 6:
            break
    return Flight(np.array(xs), np.array(targets), np.array(tilts))


def attitude(s: Setting) -> Array:
    """Denominator of the inner closed loop, highest power first. Its numerator is inner^2."""
    return np.array([LAG, 1.0, 2 * DAMPING * s.inner, s.inner**2])


def characteristic(s: Setting) -> Array:
    """Characteristic polynomial of the linear cascade for the horizontal motion."""
    kp, ki, kd = gains(s)
    free, top = [1.0, 0.0, 0.0], [kd, kp]
    if s.integral:
        free, top = [*free, 0.0], [*top, ki]
    return np.polyadd(np.convolve(attitude(s), free), s.inner**2 * np.array(top))


def stable(s: Setting) -> bool:
    return sign_changes(routh(characteristic(s))) == 0


def angle(s: Setting, w: float) -> complex:
    """Frequency response of the inner closed loop from the commanded to the actual pitch."""
    return complex(s.inner**2 / np.polyval(attitude(s), 1j * w))


def size(s: Setting, w: float) -> float:
    """|L| of the position loop, broken at the pitch command."""
    kp, ki, kd = gains(s)
    return abs((1j * w * kd + kp + ki / (1j * w)) * angle(s, w)) / w**2


def phase(s: Setting, w: float) -> float:
    """Continuous phase of L for a stable inner loop, whose own phase lies between -270 and 0."""
    kp, ki, kd = gains(s)
    lead = np.arctan2(kd * w - ki / w, kp)
    return float(lead - np.pi - (-np.angle(angle(s, w))) % (2 * np.pi))


def margins(s: Setting) -> Margins:
    return margins_of(partial(size, s), partial(phase, s), 0.0)


def error_ratio(s: Setting, w: float) -> float:
    """Amplitude of the tracking error over the amplitude of a sinusoidal reference."""
    kp, ki, kd = gains(s)
    p, t = 1j * w, angle(s, w)
    left = (1 - t if s.forward else 1) * p**2
    return float(abs(left / (p**2 + t * (kd * p + kp + ki / p))))
