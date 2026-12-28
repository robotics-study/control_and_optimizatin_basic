"""Semidefinite programming by a primal-dual interior-point method.

minimize c'x   subject to   F(x) = F0 + x1 F1 + ... + xm Fm positive semidefinite, for every block
"""

import math
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Literal

import numpy as np

from copt.convex.symmetric import power, smallest
from copt.types import Array

LIMIT = 60
TOLERANCE = 1e-8
CERTAIN = 1e-7  # largest relative error of a certificate
DIVERGED = 1e9  # the iterates of a problem without strictly feasible points may grow without bound
SHRINK = 0.95  # part of the step to the boundary of the cone

Status = Literal["solved", "infeasible", "unbounded", "stalled"]


@dataclass(frozen=True)
class Inequality:
    """One linear matrix inequality F0 + x1 F1 + ... + xm Fm >= 0."""

    base: Array  # F0
    slopes: Array  # F1 ... Fm, stacked along the first axis

    def move(self, dx: Array) -> Array:
        return np.asarray(np.tensordot(dx, self.slopes, 1))

    def against(self, z: Array) -> Array:
        """tr(Fi Z) for i = 1 ... m, also for a matrix Z that is not symmetric."""
        return np.asarray(np.einsum("ijk,kj->i", self.slopes, z))


@dataclass(frozen=True)
class Problem:
    c: Array
    blocks: Sequence[Inequality]  # independent slopes, so that x is determined by F(x)


@dataclass(frozen=True)
class Solution:
    x: Array
    z: list[Array]  # dual variable of every block
    status: Status
    gaps: list[float]  # sum of tr(S Z) before each iteration
    path: list[Array]  # x before each iteration


def symmetric(a: Array) -> Array:
    return np.asarray((a + a.T) / 2)


def longest(roots: list[Array], steps: list[Array]) -> float:
    """Largest a with S + a dS >= 0 for every block, where the roots are S^(-1/2)."""
    low = min(smallest(symmetric(r @ d @ r)) for r, d in zip(roots, steps, strict=True))
    return -1 / low if low < 0 else math.inf


def certificate(problem: Problem, x: Array, z: list[Array]) -> Status | None:
    """Whether z proves that no feasible x exists, or x that the objective has no lower bound."""
    blocks = problem.blocks
    against = -sum(float(np.sum(b.base * m)) for b, m in zip(blocks, z, strict=True))
    rest = np.sum([b.against(m) for b, m in zip(blocks, z, strict=True)], axis=0)
    if against > 0 and np.max(np.abs(rest)) <= CERTAIN * against:
        return "infeasible"
    fall = -float(problem.c @ x)
    if fall > 0 and min(smallest(b.move(x)) for b in blocks) >= -CERTAIN * fall:
        return "unbounded"
    return None


class Linearized:
    """The equations F(x) = S, tr(Fi Z) = ci, SZ = center I, linearized at an iterate."""

    def __init__(self, problem: Problem, inverse: list[Array], primal: list[Array], z: list[Array]):
        self.problem, self.inverse, self.primal, self.z = problem, inverse, primal, z
        # Entry (i, j) is the sum of tr(Fi S^-1 Fj Z). The matrix is symmetric.
        self.system = np.sum([
            [b.against(t @ f @ m) for f in b.slopes]
            for b, t, m in zip(problem.blocks, inverse, z, strict=True)
        ], axis=0)

    def step(self, center: float, extra: list[Array]) -> tuple[Array, list[Array], list[Array]]:
        """Change of x, S and Z. extra is the product dS dZ that the linearization leaves out."""
        blocks = self.problem.blocks
        aims = [
            center * t - t @ (r @ m + e)
            for t, r, m, e in zip(self.inverse, self.primal, self.z, extra, strict=True)
        ]
        right = np.sum([b.against(a) for b, a in zip(blocks, aims, strict=True)], axis=0)
        dx = np.asarray(np.linalg.solve(self.system, right - self.problem.c), dtype=np.float64)
        ds = [r + b.move(dx) for r, b in zip(self.primal, blocks, strict=True)]
        dz = [
            symmetric(a - t @ b.move(dx) @ m) - m
            for a, t, b, m in zip(aims, self.inverse, blocks, self.z, strict=True)
        ]
        return dx, ds, dz


def solve(problem: Problem) -> Solution:
    c, blocks = problem.c, problem.blocks
    sizes = [len(b.base) for b in blocks]
    x = np.zeros(len(c))
    wide = max(1.0, *(float(np.max(np.abs(b.base))) for b in blocks))
    high = max(1.0, float(np.max(np.abs(c))))
    s, z = [wide * np.eye(n) for n in sizes], [high * np.eye(n) for n in sizes]
    gaps: list[float] = []
    path: list[Array] = []
    status: Status = "stalled"
    for _ in range(LIMIT):
        primal = [b.base + b.move(x) - v for b, v in zip(blocks, s, strict=True)]
        dual = c - np.sum([b.against(m) for b, m in zip(blocks, z, strict=True)], axis=0)
        gap = sum(float(np.sum(v * m)) for v, m in zip(s, z, strict=True))
        gaps.append(gap)
        path.append(x)
        close = max(float(np.max(np.abs(r))) for r in primal) < TOLERANCE * wide
        if close and max(abs(gap), np.max(np.abs(dual))) < TOLERANCE * high * wide:
            status = "solved"
            break
        found = certificate(problem, x, z)
        if found:
            status = found
            break
        if max(float(np.max(np.abs(v))) for v in (x, *z)) > DIVERGED * high * wide:
            break
        inverse = [power(v, -1) for v in s]
        roots = [power(v, -0.5) for v in s], [power(m, -0.5) for m in z]
        linear = Linearized(problem, inverse, primal, z)
        try:
            _, ds, dz = linear.step(0.0, [np.zeros_like(v) for v in s])
            up, across = min(1.0, longest(roots[0], ds)), min(1.0, longest(roots[1], dz))
            # The predictor shows how far the gap can fall. The less it falls, the more centering.
            left = sum(
                float(np.sum((v + up * dv) * (m + across * dm)))
                for v, dv, m, dm in zip(s, ds, z, dz, strict=True)
            )
            center = max(left / gap, 0.0) ** 3 * gap / sum(sizes)
            dx, ds, dz = linear.step(center, [v @ m for v, m in zip(ds, dz, strict=True)])
        except np.linalg.LinAlgError:  # the iterates of a degenerate problem reached the boundary
            break
        up = min(1.0, SHRINK * longest(roots[0], ds))
        across = min(1.0, SHRINK * longest(roots[1], dz))
        x = x + up * dx
        s = [v + up * d for v, d in zip(s, ds, strict=True)]
        z = [m + across * d for m, d in zip(z, dz, strict=True)]
    return Solution(x, z, status, gaps, path)


def largest_eigenvalue(a: Array) -> Problem:
    """minimize t subject to tI - A >= 0"""
    return Problem(np.ones(1), [Inequality(-a, np.eye(len(a))[None])])


def coordinates(p: Array) -> Array:
    """The symmetric 2x2 matrix with the coordinates (u, v, w).

    The inner product of two matrices is that of their coordinates, and the positive semidefinite
    matrices form the circular cone w >= |(u, v)|.
    """
    u, v, w = p
    return np.array([[w + u, v], [v, w - u]]) / math.sqrt(2)


def section(tilt: float, angle: float) -> Problem:
    """minimize tr(CX) subject to tr(AX) = 1, X >= 0, with X = A + x1 B1 + x2 B2.

    A is the unit normal of a plane tilted against the axis of the cone, C is horizontal.
    """
    s, c = math.sin(tilt), math.cos(tilt)
    along = np.array([[c, 0.0, -s], [0.0, 1.0, 0.0]])
    cost = along @ np.array([math.cos(angle), math.sin(angle), 0.0])
    base = coordinates(np.array([s, 0.0, c]))
    return Problem(cost, [Inequality(base, np.array([coordinates(b) for b in along]))])


def separated(delta: float) -> Problem:
    """minimize x1 with the optimal value 0 and the dual value -1 for delta = 0.

    For delta > 0 both values are -1 - delta.
    """
    slopes = np.array([[[0.0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0.0, 0, 0], [0, 1, 0], [0, 0, 0]]])
    base = np.diag([delta, delta, 1 + delta])
    return Problem(np.array([1.0, 0]), [Inequality(base, slopes)])
