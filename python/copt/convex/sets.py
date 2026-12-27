"""Euclidean projection onto sets in R^3, and the hyperplane that separates a point from them."""

from collections.abc import Callable

import numpy as np

from copt.types import Array

Projector = Callable[[Array], Array]


def ball(x: Array, radius: float) -> Array:
    """{x : |x| <= radius}"""
    length = float(np.linalg.norm(x))
    return x if length <= radius else x * (radius / length)


def box(x: Array, half: Array) -> Array:
    """{x : |x_i| <= half_i}"""
    return np.clip(x, -half, half)


def friction_cone(f: Array, mu: float) -> Array:
    """{f : |(f_x, f_y)| <= mu f_z}, the contact forces that do not slip."""
    tangent = float(np.hypot(f[0], f[1]))
    if tangent <= mu * f[2]:
        return f
    if mu * tangent <= -f[2]:  # f lies in the polar cone, whose nearest point is the apex
        return np.zeros(3)
    normal = (mu * tangent + f[2]) / (1 + mu * mu)
    return np.array([mu * normal * f[0] / tangent, mu * normal * f[1] / tangent, normal])


def shell(x: Array, inner: float, outer: float) -> Array:
    """{x : inner <= |x| <= outer}, which is not convex. The origin has no unique nearest point."""
    length = float(np.linalg.norm(x))
    if length == 0:
        return np.array([inner, 0.0, 0.0])
    return x * (min(max(length, inner), outer) / length)


def separator(x: Array, nearest: Array) -> tuple[Array, float]:
    """Unit normal a and offset b with a.z <= b for every z in a convex set, and a.x > b."""
    a = (x - nearest) / np.linalg.norm(x - nearest)
    return a, float(a @ nearest)


def chord_outside(project: Projector, a: Array, b: Array, samples: int = 101) -> float:
    """Fraction of the segment from a to b that leaves the set. It is 0 for a convex set."""
    out = 0
    for theta in np.linspace(0, 1, samples):
        z = theta * a + (1 - theta) * b
        out += bool(np.linalg.norm(z - project(z)) > 1e-9)
    return out / samples
