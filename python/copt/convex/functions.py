"""Functions on R^2 with their gradients and Hessians."""

from dataclasses import dataclass

import numpy as np

from copt.types import Array

PLANES = np.array([[1.0, 2.0], [1.0, -2.0], [-1.5, 0.0]])
OFFSETS = np.array([-0.5, 0.0, 0.2])


@dataclass(frozen=True)
class Quadratic:
    """(x^2 + gamma y^2) / 2, whose Hessian has condition number max(gamma, 1/gamma)"""

    gamma: float

    def value(self, x: Array) -> float:
        return float(x[0] ** 2 + self.gamma * x[1] ** 2) / 2

    def gradient(self, x: Array) -> Array:
        return np.array([x[0], self.gamma * x[1]])

    def hessian(self, x: Array) -> Array:
        return np.diag([1.0, self.gamma])


class LogSumExp:
    """log(sum_i exp(a_i.x + b_i)), a smooth maximum of planes"""

    def weights(self, x: Array) -> tuple[Array, float]:
        z = PLANES @ x + OFFSETS
        top = float(np.max(z))  # subtracting the largest exponent prevents overflow
        e = np.exp(z - top)
        return e / e.sum(), top + float(np.log(e.sum()))

    def value(self, x: Array) -> float:
        return self.weights(x)[1]

    def gradient(self, x: Array) -> Array:
        return PLANES.T @ self.weights(x)[0]

    def hessian(self, x: Array) -> Array:
        w = self.weights(x)[0]
        mean = PLANES.T @ w
        return PLANES.T @ np.diag(w) @ PLANES - np.outer(mean, mean)


class SmoothNorm:
    """sqrt(1 + |x|^2), whose curvature vanishes far from the origin"""

    def value(self, x: Array) -> float:
        return float(np.sqrt(1 + x @ x))

    def gradient(self, x: Array) -> Array:
        return x / self.value(x)

    def hessian(self, x: Array) -> Array:
        v = self.value(x)
        return np.eye(2) / v - np.outer(x, x) / v**3


class DoubleWell:
    """x^4/4 - x^2/2 + y^2/2, which is not convex"""

    def value(self, x: Array) -> float:
        return float(x[0] ** 4 / 4 - x[0] ** 2 / 2 + x[1] ** 2 / 2)

    def gradient(self, x: Array) -> Array:
        return np.array([x[0] ** 3 - x[0], x[1]])

    def hessian(self, x: Array) -> Array:
        return np.diag([3 * x[0] ** 2 - 1, 1.0])


Function = Quadratic | LogSumExp | SmoothNorm | DoubleWell


def tangent(f: Function, x: Array, y: Array) -> float:
    """First-order approximation of f at x, evaluated at y. A convex f never lies below it."""
    return f.value(x) + float(f.gradient(x) @ (y - x))


def jensen_gap(f: Function, x: Array, y: Array, theta: float) -> float:
    """Height of the chord above the graph. It is nonnegative everywhere iff f is convex."""
    chord = theta * f.value(x) + (1 - theta) * f.value(y)
    return chord - f.value(theta * x + (1 - theta) * y)
