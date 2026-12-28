"""Eigenvalues of a symmetric matrix by the cyclic Jacobi method."""

import numpy as np

from copt.convex.regression import rotation
from copt.types import Array

SWEEPS = 30


def eigen(a: Array) -> tuple[Array, Array]:
    """Eigenvalues in ascending order and orthonormal eigenvectors, one per column.

    Every rotation V in the plane (i, j) makes the entry (i, j) of V'AV zero.
    """
    n = len(a)
    d, v = (np.array(a, dtype=np.float64) + np.transpose(a)) / 2, np.eye(n)
    size = float(np.max(np.abs(d), initial=0.0))
    for _ in range(SWEEPS):
        rotated = False
        for i in range(n - 1):
            for j in range(i + 1, n):
                if abs(d[i, j]) <= 1e-16 * size:
                    continue
                rotated = True
                turn = rotation(d[i, i], d[j, j], d[i, j])
                d[:, [i, j]] = d[:, [i, j]] @ turn
                d[[i, j]] = turn.T @ d[[i, j]]
                d[i, j] = d[j, i] = 0.0
                v[:, [i, j]] = v[:, [i, j]] @ turn
        if not rotated:
            break
    order = np.argsort(np.diag(d), kind="stable")
    return np.diag(d)[order], v[:, order]


def power(a: Array, exponent: float) -> Array:
    """A^exponent for a positive definite matrix."""
    values, v = eigen(a)
    return np.asarray(v * values**exponent @ v.T)


def smallest(a: Array) -> float:
    """The smallest eigenvalue."""
    return float(eigen(a)[0][0])
