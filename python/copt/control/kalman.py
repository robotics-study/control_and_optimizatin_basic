"""Kalman filter and extended Kalman filter: the full state of a cart-pole from its position."""

from dataclasses import dataclass

import numpy as np

from copt.control.lqr import lqr
from copt.control.plants import Dynamics, cartpole, jacobians, rk4
from copt.noise import Noise
from copt.types import Array

PERIOD = 0.02
POSITION = np.array([[1.0, 0.0, 0.0, 0.0]])  # only p is measured
SENSOR = 0.005  # m, standard deviation of the measured position
KICK = np.array([0.0, 0.0, 0.01, 0.02])  # standard deviations of the disturbance per period


@dataclass(frozen=True)
class Belief:
    """Gaussian distribution of the state."""

    x: Array
    P: Array


def predict(belief: Belief, moved: Array, a: Array, w: Array) -> Belief:
    """Belief one period later. moved is the propagated mean and a the Jacobian at the mean."""
    p = a @ belief.P @ a.T + w
    return Belief(moved, (p + p.T) / 2)


def update(belief: Belief, c: Array, v: Array, y: Array) -> tuple[Belief, float]:
    """Condition on y = c x + noise. Also returns the normalised innovation squared."""
    s = c @ belief.P @ c.T + v
    gain = np.linalg.solve(s, c @ belief.P).T
    innovation = y - c @ belief.x
    keep = np.eye(len(belief.x)) - gain @ c
    # The Joseph form is a sum of positive semidefinite matrices for every gain.
    p = keep @ belief.P @ keep.T + gain @ v @ gain.T
    ratio = float(innovation @ np.linalg.solve(s, innovation))
    return Belief(belief.x + gain @ innovation, p), ratio


def steady(a: Array, c: Array, w: Array, v: Array) -> tuple[Array, Array]:
    """Constant gain and predicted covariance: the LQR problem of the transposed system."""
    dual = lqr(a.T, c.T, w, v)
    p = dual.P
    return np.linalg.solve(c @ p @ c.T + v, c @ p).T, p


def step(x: Array, u: Array) -> Array:
    return rk4(cartpole, x, u, PERIOD)


def extended(
    f: Dynamics, first: Belief, us: list[Array], ys: list[Array], w: Array, v: Array
) -> tuple[list[Belief], list[float]]:
    """Extended Kalman filter for a measured position. ys[k + 1] follows the input us[k]."""
    belief, ratio = update(first, POSITION, v, ys[0])
    beliefs, ratios = [belief], [ratio]
    for u, y in zip(us, ys[1:], strict=True):
        a, _ = jacobians(f, belief.x, u)
        belief, ratio = update(predict(belief, f(belief.x, u), a, w), POSITION, v, y)
        beliefs.append(belief)
        ratios.append(ratio)
    return beliefs, ratios


@dataclass(frozen=True)
class Swing:
    xs: list[Array]
    beliefs: list[Belief]
    ratios: list[float]


def swing(
    start: float, error: float, doubt: float, inflation: float, steps: int, seed: int
) -> Swing:
    """The pole falls from the angle start while the cart rolls freely.

    The first estimate of the angle is off by error, and doubt is the standard deviation that the
    filter assumes for it. inflation multiplies the assumed standard deviations of the disturbance.
    """
    stream = Noise(seed)
    xs, ys = [np.array([0.0, start, 0.0, 0.0])], []
    us = [np.zeros(1)] * steps
    for k in range(steps + 1):
        ys.append(POSITION @ xs[-1] + SENSOR * stream.gaussian())
        if k < steps:
            xs.append(step(xs[-1], us[k]) + stream.gaussians(KICK))
    first = Belief(
        xs[0] + np.array([0.0, error, 0.0, 0.0]), np.diag([0.01, doubt, 0.02, 0.1]) ** 2
    )
    w = np.diag((inflation * KICK) ** 2)
    beliefs, ratios = extended(step, first, us, ys, w, np.array([[SENSOR**2]]))
    return Swing(xs, beliefs, ratios)


def angle_error(run: Swing) -> Array:
    """Estimated minus true angle, on (-pi, pi]."""
    gap = np.array([b.x[1] - x[1] for x, b in zip(run.xs, run.beliefs, strict=True)])
    return np.pi - (np.pi - gap) % (2 * np.pi)
