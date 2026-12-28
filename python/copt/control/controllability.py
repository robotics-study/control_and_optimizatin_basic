"""Controllability and observability, with two poles on one cart as the example."""

import numpy as np

from copt.control.linear import discretise
from copt.control.lqr import lqr
from copt.control.plants import GRAVITY, rk4
from copt.types import Array

PERIOD = 0.02


def controllability(a: Array, b: Array) -> Array:
    """[B, AB, ..., A^(n-1) B]"""
    blocks = [b]
    for _ in range(len(a) - 1):
        blocks.append(a @ blocks[-1])
    return np.hstack(blocks)


def observability(a: Array, c: Array) -> Array:
    """[C; CA; ...; CA^(n-1)], by duality with controllability."""
    return controllability(a.T, c.T).T


def two_poles(lengths: tuple[float, float]) -> tuple[Array, Array]:
    """Linearized angles (theta1, omega1, theta2, omega2). The input is the cart acceleration."""
    (g1, g2), (b1, b2) = ([GRAVITY / x for x in lengths], [-1 / x for x in lengths])
    a = np.array([[0, 1, 0, 0], [g1, 0, 0, 0], [0, 0, 0, 1], [0, 0, g2, 0]])
    return a, np.array([[0], [b1], [0], [b2]])


def least_energy(a: Array, b: Array, x: Array, seconds: float) -> float:
    """Smallest integral of u^2 that brings x to zero, from the finite-horizon Gramian."""
    ad, bd = discretise(a, b, PERIOD)
    gramian, free = np.zeros_like(a), x
    for _ in range(round(seconds / PERIOD)):
        gramian = ad @ gramian @ ad.T + bd @ bd.T
        free = ad @ free
    return float(free @ np.linalg.solve(gramian, free)) * PERIOD


def gain(lengths: tuple[float, float]) -> Array:
    """LQR gain on (theta1, omega1, theta2, omega2, p, v).

    Poles of equal length move alike, so only their mean angle can be regulated.
    """
    same = lengths[0] == lengths[1]
    n = 2 if same else 4
    poles, push = two_poles(lengths)
    a, b = np.zeros((n + 2, n + 2)), np.zeros((n + 2, 1))
    a[:n, :n], b[:n] = poles[:n, :n], push[:n]
    a[n, n + 1], b[n + 1, 0] = 1.0, 1.0
    cost = np.diag([1.0] * n + [0.1, 0.1])
    k = lqr(*discretise(a, b, PERIOD), cost, np.array([[0.01]])).K
    return np.hstack([k[:, :2] / 2, k[:, :2] / 2, k[:, 2:]]) if same else k


def simulate(
    lengths: tuple[float, float], angles: tuple[float, float], seconds: float
) -> tuple[list[Array], list[float]]:
    """Nonlinear closed loop. It ends when a pole lies flat."""

    def motion(x: Array, u: Array) -> Array:
        turn = [
            (GRAVITY * np.sin(x[i]) - np.cos(x[i]) * u[0]) / length
            for i, length in zip((0, 2), lengths, strict=True)
        ]
        return np.array([x[1], turn[0], x[3], turn[1], x[5], u[0]])

    k = gain(lengths)
    xs, us = [np.array([angles[0], 0, angles[1], 0, 0, 0])], []
    for _ in range(round(seconds / PERIOD)):
        u = -(k @ xs[-1])
        us.append(float(u[0]))
        xs.append(rk4(motion, xs[-1], u, PERIOD))
        if max(abs(xs[-1][0]), abs(xs[-1][2])) > np.pi / 2:
            break
    return xs, us
