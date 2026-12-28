"""Polytopes {x : Gx <= h}: intersection, preimage, projection, vertices and redundant rows.

Functions that need vertices work in the plane. The others work in any dimension.
"""

from dataclasses import dataclass

import numpy as np

from copt.types import Array

FAR = 1e4  # half-width of the square that is clipped
CLOSE = 1e-9  # shorter edges and smaller violations are treated as zero


@dataclass(frozen=True)
class Polytope:
    G: Array
    h: Array

    def contains(self, x: Array, tolerance: float = CLOSE) -> bool:
        return bool(np.all(self.G @ x <= self.h + tolerance))


def box(low: Array, high: Array) -> Polytope:
    """low <= x <= high"""
    eye = np.eye(len(low))
    return Polytope(np.vstack([eye, -eye]), np.concatenate([high, -low]))


def intersection(*sets: Polytope) -> Polytope:
    return Polytope(np.vstack([s.G for s in sets]), np.concatenate([s.h for s in sets]))


def preimage(target: Polytope, a: Array) -> Polytope:
    """{x : Ax in target}. A need not be invertible."""
    return Polytope(target.G @ a, target.h)


def eliminate(joint: Polytope) -> Polytope:
    """{x : (x, u) in joint for some number u}, by Fourier-Motzkin elimination of the last variable.

    A row with a positive coefficient of u is an upper bound on u, one with a negative
    coefficient a lower bound. Some u exists if no lower bound exceeds an upper bound.
    """
    last = joint.G[:, -1]
    upper, lower, free = last > 1e-12, last < -1e-12, np.abs(last) <= 1e-12
    g = np.column_stack([joint.G[:, :-1], joint.h])
    above, below = g[upper] / last[upper, None], g[lower] / -last[lower, None]
    pairs = (above[:, None] + below[None]).reshape(-1, g.shape[1])
    rows = np.vstack([g[free], pairs])
    return Polytope(rows[:, :-1], rows[:, -1])


def clip(polytope: Polytope) -> tuple[Array, list[int]]:
    """Vertices in counterclockwise order, and the row that forms the edge after each of them.

    Without a feasible point there are no vertices. A half-plane that does not cut the polygon
    formed by the previous rows is redundant and leaves no edge.
    """
    corners = [np.array([x, y]) for x, y in ((-FAR, -FAR), (FAR, -FAR), (FAR, FAR), (-FAR, FAR))]
    labels = [-1] * 4
    for row, (g, h) in enumerate(zip(polytope.G, polytope.h, strict=True)):
        size = float(np.linalg.norm(g))
        if size <= 1e-12:  # the row reads 0 <= h
            if h < -CLOSE:
                return np.zeros((0, 2)), []
            continue
        depth = [float(g @ v - h) / size for v in corners]
        if max(depth, default=0.0) <= CLOSE:
            continue
        kept: list[Array] = []
        names: list[int] = []
        for i, v in enumerate(corners):
            j = (i + 1) % len(corners)
            inside, after = depth[i] <= 0, depth[j] <= 0
            if inside:
                kept.append(v)
                names.append(labels[i])
            if inside != after:
                kept.append(v + depth[i] / (depth[i] - depth[j]) * (corners[j] - v))
                names.append(row if inside else labels[i])
        corners, labels = kept, names
    long = [
        i for i, v in enumerate(corners)
        if np.max(np.abs(corners[(i + 1) % len(corners)] - v)) > CLOSE
    ]
    return np.array([corners[i] for i in long]).reshape(-1, 2), [labels[i] for i in long]


def bounded(polytope: Polytope) -> tuple[Array, list[int]]:
    corners, labels = clip(polytope)
    if -1 in labels:
        raise ValueError("the set is not bounded")
    return corners, labels


def vertices(polytope: Polytope) -> Array:
    return bounded(polytope)[0]


def reduced(polytope: Polytope) -> Polytope:
    """The same set without redundant rows. The remaining rows have unit normals."""
    rows = bounded(polytope)[1]
    if not rows:
        raise ValueError("the set has no interior")
    g = polytope.G[rows]
    sizes = np.linalg.norm(g, axis=1)
    return Polytope(g / sizes[:, None], polytope.h[rows] / sizes)


def area(polytope: Polytope) -> float:
    v = vertices(polytope)
    w = np.roll(v, -1, axis=0)
    return float(np.sum(v[:, 0] * w[:, 1] - v[:, 1] * w[:, 0])) / 2


def subset(inner: Polytope, outer: Polytope, tolerance: float = CLOSE) -> bool:
    """Whether inner lies in outer. A linear function is largest at a vertex."""
    return all(outer.contains(v, tolerance) for v in vertices(inner))
