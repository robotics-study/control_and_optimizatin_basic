"""Masses and pole length of a cart-pole from a recorded motion, by nonlinear least squares."""

from dataclasses import dataclass

import numpy as np

from copt.control.plants import CART, LENGTH, POLE, cart_pole, jacobians, rk4
from copt.convex.nonlinear import Problem
from copt.noise import Noise
from copt.types import Array

PERIOD = 0.04  # s
SENSOR = np.array([0.005, 0.01])  # standard deviations of position (m) and angle (rad)
HELD = np.array([0.0, np.pi - 1.2, 0.0, 0.0])  # start at rest, 1.2 rad from hanging
TRUE = np.array([CART, POLE, LENGTH])  # kg, kg, m


@dataclass(frozen=True)
class Recording:
    forces: Array
    measured: Array  # position and angle after every period, one row per sample


def motion(parameters: Array, forces: Array, drag: float = 0.0) -> Array:
    """States from the start HELD. drag (N s/m) resists the motion of the cart."""
    plant = cart_pole(*parameters)
    xs = [HELD]
    for u in forces:
        xs.append(rk4(lambda x, v: plant(x, v - drag * x[2:3]), xs[-1], np.array([u]), PERIOD))
    return np.array(xs)


def record(steps: int, push: float, noise: float, drag: float, seed: int) -> Recording:
    """Simulated experiment with the force push sin(4t) and noise times SENSOR on the samples."""
    forces, stream = push * np.sin(4 * PERIOD * np.arange(steps)), Noise(seed)
    exact = motion(TRUE, forces, drag)[1:, :2]
    return Recording(forces, exact + [stream.gaussians(noise * SENSOR) for _ in exact])


def fitting(data: Recording) -> Problem:
    """Residuals in standard deviations of the sensors. The model has no drag."""

    def residual(parameters: Array) -> Array:
        if not np.min(parameters) > 0:
            return np.full(data.measured.size, np.nan)
        with np.errstate(all="ignore"):
            found = motion(parameters, data.forces)[1:, :2]
        return np.ravel((found - data.measured) / SENSOR)

    # The step keeps the perturbed parameters positive.
    def jacobian(parameters: Array) -> Array:
        eps = min(1e-5, float(np.min(parameters)) / 2)
        return jacobians(lambda p, _: residual(p), parameters, np.zeros(0), eps)[0]

    return Problem(residual, jacobian)
