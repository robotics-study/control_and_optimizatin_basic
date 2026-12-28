"""A pendulum whose length is unknown or varies: one Lyapunov function for every length."""

import math
from collections.abc import Callable, Sequence
from dataclasses import dataclass

import numpy as np

from copt.control.plants import GRAVITY, rk4
from copt.convex.sdp import Inequality, Problem, Solution, solve
from copt.types import Array

MARGIN = 1e-6


@dataclass(frozen=True)
class Setting:
    """u = -kp theta - kd omega for a unit mass at a length between shortest and longest."""

    kp: float = 20.0
    kd: float = 6.0
    shortest: float = 0.7  # m
    longest: float = 1.1  # m
    angle: float = 0.6  # rad. The analysis covers |theta| <= angle.


def matrix(s: Setting, lever: float, inverse: float) -> Array:
    """Closed loop in the state (theta, l^2 omega), affine in l sin(theta) / theta and 1 / l^2."""
    return np.array([[0.0, inverse], [GRAVITY * lever - s.kp, -s.kd * inverse]])


def corners(s: Setting) -> list[tuple[float, float]]:
    """Points whose convex hull contains (l sin(theta) / theta, 1 / l^2) for every l and theta."""
    a, b = s.shortest, s.longest
    # The curve 1 / l^2 lies between its chord and the tangents at both ends.
    curve = [(a, 1 / a**2), (b, 1 / b**2)]
    if b > a:
        slopes = [-2 / a**3, -2 / b**3]
        meet = (3 / a**2 - 3 / b**2) / (slopes[1] - slopes[0])
        curve.append((meet, 3 / a**2 + slopes[0] * meet))
    low = math.sin(s.angle) / s.angle
    return [(factor * lever, inverse) for factor in (1.0, low) for lever, inverse in curve]


def common(matrices: Sequence[Array]) -> tuple[Array, float, Solution]:
    """P with trace 1 that minimizes the largest eigenvalue t of all A'P + PA.

    A common quadratic Lyapunov function exists if and only if t < 0. The computed value counts as
    negative only below -MARGIN, because t = 0 is attained by a singular P for many unstable A.
    """
    n = len(matrices[0])
    # A basis of the symmetric matrices with trace zero.
    units = [np.diag(np.eye(n)[i] - np.eye(n)[-1]) for i in range(n - 1)]
    units += [np.eye(n)[[i]].T @ np.eye(n)[[j]] + np.eye(n)[[j]].T @ np.eye(n)[[i]]
              for i in range(n) for j in range(i + 1, n)]
    middle = np.eye(n) / n
    none, one = np.zeros((1, n, n)), np.eye(n)[None]

    def rate(a: Array, p: Array) -> Array:
        return np.asarray(a.T @ p + p @ a)

    blocks = [Inequality(middle, np.concatenate([units, none]))]
    blocks += [Inequality(-rate(a, middle), np.concatenate([[-rate(a, u) for u in units], one]))
               for a in matrices]
    found = solve(Problem(np.eye(len(units) + 1)[-1], blocks))
    return blocks[0].base + blocks[0].move(found.x), float(found.x[-1]), found


def level(p: Array, angle: float) -> float:
    """Largest c for which x'Px <= c implies |theta| <= angle."""
    return angle**2 / float(np.linalg.inv(p)[0, 0])


def plant(s: Setting, length: float) -> Callable[[Array, Array], Array]:
    """The nonlinear pendulum. A change of the length leaves the angular momentum unchanged."""

    def f(x: Array, _: Array) -> Array:
        omega = x[1] / length**2
        return np.array([
            omega, GRAVITY * length * math.sin(x[0]) - s.kp * x[0] - s.kd * omega,
        ])

    return f


def simulate(s: Setting, p: Array, x: Array, dt: float, steps: int) -> tuple[Array, Array]:
    """States and lengths if every step uses the length for which x'Px grows fastest."""
    xs, lengths = [x], []
    for _ in range(steps):
        rates = {
            length: float(xs[-1] @ p @ plant(s, length)(xs[-1], np.zeros(0)))
            for length in (s.shortest, s.longest)
        }
        lengths.append(max(rates, key=lambda length: rates[length]))
        xs.append(rk4(plant(s, lengths[-1]), xs[-1], np.zeros(0), dt))
        if abs(xs[-1][0]) > math.pi / 2:
            break
    return np.array(xs), np.array(lengths)
