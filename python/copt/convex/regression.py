"""Linear least squares, ridge regression and the Huber penalty."""

import math
from dataclasses import dataclass

import numpy as np

from copt.types import Array

DEPENDENT = 1e-13  # a relative pivot below this counts as zero


def householder(a: Array) -> tuple[Array, list[Array]]:
    """The factor R of A = QR and the unit vectors v of the reflections I - 2vv' that form Q."""
    r = np.array(a, dtype=np.float64)
    reflections = []
    for k in range(min(r.shape)):
        v = r[k:, k].copy()
        # The sign avoids a subtraction of nearly equal numbers.
        v[0] += math.copysign(float(np.linalg.norm(v)), v[0])
        size = float(np.linalg.norm(v))
        v = v / size if size else v
        r[k:, k:] -= 2 * np.outer(v, v @ r[k:, k:])
        reflections.append(v)
    return r, reflections


def rotate(reflections: list[Array], b: Array) -> Array:
    """Q'b"""
    out = np.array(b, dtype=np.float64)
    for k, v in enumerate(reflections):
        out[k:] -= 2 * v * (v @ out[k:])
    return out


def least_squares(a: Array, b: Array) -> Array:
    """The x that minimises |Ax - b|^2, for a matrix with independent columns."""
    n = a.shape[1]
    r, reflections = householder(a)
    pivots = np.abs(np.diag(r))
    if len(pivots) < n or np.min(pivots) <= DEPENDENT * np.max(pivots):
        raise ValueError("the columns are linearly dependent, so the solution is not unique")
    x = rotate(reflections, b)[:n]
    for i in reversed(range(n)):
        x[i] = (x[i] - r[i, i + 1 :] @ x[i + 1 :]) / r[i, i]
    return x


def rotation(first: float, second: float, product: float) -> Array:
    """The rotation V for which V'[[first, product], [product, second]]V is diagonal."""
    slope = (second - first) / (2 * product)
    t = math.copysign(1.0, slope) / (abs(slope) + math.hypot(1.0, slope))
    c = 1 / math.hypot(1.0, t)
    return np.array([[c, c * t], [-c * t, c]])


def svd(a: Array) -> tuple[Array, Array, Array]:
    """U, the singular values in descending order, and V, by one-sided Jacobi rotations.

    The rotations make the columns of AV orthogonal. Their lengths are the singular values.
    """
    n = a.shape[1]
    u, v = np.array(a, dtype=np.float64), np.eye(n)
    for _ in range(60):
        rotated = False
        for i in range(n - 1):
            for j in range(i + 1, n):
                first, second = float(u[:, i] @ u[:, i]), float(u[:, j] @ u[:, j])
                product = float(u[:, i] @ u[:, j])
                if abs(product) <= 1e-15 * math.sqrt(first * second):
                    continue
                rotated = True
                turn = rotation(first, second, product)
                u[:, [i, j]] = u[:, [i, j]] @ turn
                v[:, [i, j]] = v[:, [i, j]] @ turn
        if not rotated:
            break
    sizes = np.linalg.norm(u, axis=0)
    order = np.argsort(-sizes, kind="stable")
    sizes = sizes[order]
    return u[:, order] / np.where(sizes > 0, sizes, 1.0), sizes, v[:, order]


def minimum_norm(a: Array, b: Array, tolerance: float = 1e-10) -> Array:
    """The shortest minimiser of |Ax - b|. Relatively small singular values count as zero."""
    u, sizes, v = svd(a)
    kept = sizes > tolerance * sizes[0]
    return np.asarray(v[:, kept] @ (u[:, kept].T @ b / sizes[kept]))


def ridge(a: Array, b: Array, weight: float, prior: Array | None = None) -> Array:
    """The x that minimises |Ax - b|^2 + weight |x - prior|^2, as one least-squares problem."""
    n = a.shape[1]
    root = math.sqrt(weight)
    below = np.zeros(n) if prior is None else root * prior
    return least_squares(np.vstack([a, root * np.eye(n)]), np.concatenate([b, below]))


def penalty(residuals: Array, limit: float) -> float:
    """Sum of the Huber penalty: r^2 / 2 up to the limit, linear beyond it."""
    size = np.abs(residuals)
    return float(np.sum(np.where(size <= limit, size**2 / 2, limit * (size - limit / 2))))


@dataclass(frozen=True)
class Fit:
    x: Array
    weights: Array  # weight of every measurement in the last problem
    costs: list[float]  # Huber cost of every iterate


def huber(a: Array, b: Array, limit: float) -> Fit:
    """Iteratively reweighted least squares, starting from the least-squares solution."""
    x, costs, weights = least_squares(a, b), [], np.ones(len(b))
    for _ in range(200):
        residuals = a @ x - b
        costs.append(penalty(residuals, limit))
        weights = limit / np.maximum(np.abs(residuals), limit)
        root = np.sqrt(weights)
        new = least_squares(root[:, None] * a, root * b)
        change, x = float(np.max(np.abs(new - x))), new
        if change <= 1e-10 * (1 + float(np.max(np.abs(x)))):
            break
    return Fit(x, weights, costs)
