"""Equality-constrained problems: KKT systems, their factorisation and Newton's method."""

from collections.abc import Callable, Sequence
from dataclasses import dataclass

import numpy as np

from copt.convex.regression import householder, rotate
from copt.types import Array


@dataclass(frozen=True)
class Program:
    """minimise (1/2) x'Px + q'x   subject to   Ax = b"""

    P: Array
    q: Array
    A: Array
    b: Array

    def matrix(self) -> Array:
        p = len(self.b)
        return np.block([[self.P, self.A.T], [self.A, np.zeros((p, p))]])

    def right(self) -> Array:
        return np.concatenate([-self.q, self.b])


def null_space(program: Program) -> tuple[Array, Array]:
    """x and the multipliers, from a basis of the null space of A. P may be indefinite."""
    p, n = program.A.shape
    r, reflections = householder(program.A.T)
    # The rows of Q' are Q' applied to the unit vectors.
    q = np.array([rotate(reflections, e) for e in np.eye(n)])
    y, z = q[:, :p], q[:, p:]
    inner = np.linalg.solve(r[:p].T, program.b)  # A = R'Y', so R' (Y'x) = b
    base = y @ inner
    reduced = z.T @ program.P @ z
    x = base - z @ np.linalg.solve(reduced, z.T @ (program.P @ base + program.q))
    return x, np.linalg.solve(r[:p], -y.T @ (program.P @ x + program.q))


def schur(program: Program) -> tuple[Array, Array]:
    """x and the multipliers by block elimination. P has to be invertible."""
    p = len(program.b)
    solved = np.linalg.solve(program.P, np.column_stack([program.A.T, program.q]))
    across, along = solved[:, :p], solved[:, p]
    y = -np.linalg.solve(program.A @ across, program.b + program.A @ along)
    return -(across @ y + along), y


def ldl(k: Array) -> tuple[Array, Array]:
    """Unit lower triangular L and the diagonal d with K = L diag(d) L', without pivoting."""
    rest, n = np.array(k, dtype=np.float64), len(k)
    lower, d = np.eye(n), np.zeros(n)
    size = float(np.max(np.abs(k)))
    for j in range(n):
        d[j] = rest[j, j]
        if abs(d[j]) <= 1e-13 * size:
            raise ValueError("zero pivot: this order needs 2 x 2 pivots or a regularised matrix")
        lower[j + 1 :, j] = rest[j + 1 :, j] / d[j]
        rest[j + 1 :, j + 1 :] -= np.outer(lower[j + 1 :, j], rest[j, j + 1 :])
    return lower, d


def substitute(lower: Array, d: Array, right: Array) -> Array:
    """The solution w of L diag(d) L' w = right."""
    w = np.array(right, dtype=np.float64)
    for j in range(len(w)):
        w[j + 1 :] -= lower[j + 1 :, j] * w[j]
    w = w / d
    for j in reversed(range(len(w))):
        w[j] -= lower[j + 1 :, j] @ w[j + 1 :]
    return np.asarray(w)


def solve_ordered(program: Program, order: Sequence[int]) -> tuple[Array, Array, Array]:
    """x, the multipliers and the pivots, eliminating the unknowns in the given order."""
    index = np.array(order)
    lower, d = ldl(program.matrix()[np.ix_(index, index)])
    out = np.empty(len(index))
    out[index] = substitute(lower, d, program.right()[index])
    return out[: len(program.q)], out[len(program.q) :], d


def fill(k: Array, order: Sequence[int]) -> Array:
    """Step at which each entry of L becomes nonzero: 0 in K, j + 1 when column j creates it.

    Entries that stay zero are -1. Only the pattern is used, not the values.
    """
    index = np.array(order)
    born = np.where(k[np.ix_(index, index)] != 0, 0, -1)
    for j in range(len(born)):
        rows = j + 1 + np.flatnonzero(born[j + 1 :, j] >= 0)
        for i in rows:
            hit = rows[rows <= i]
            born[i, hit] = np.where(born[i, hit] < 0, j + 1, born[i, hit])
    return np.asarray(np.where(np.tri(len(born), dtype=bool), born, -1), dtype=np.float64)


def work(born: Array) -> tuple[int, int, int]:
    """Entries below the diagonal in K, those in L, and the multiplications of the factorisation."""
    counts = np.sum(born >= 0, axis=0) - 1
    start = int(np.sum(born[np.tri(len(born), k=-1, dtype=bool)] == 0))
    return start, int(np.sum(counts)), int(np.sum(counts * (counts + 3) // 2))


def horizon(
    a: Array, b: Array, q: Array, r: Array, end: Array, x: Array, steps: int
) -> Program:
    """Linear quadratic control with final cost end, in the variables (u_0, x_1, u_1, ..., x_N)."""
    n, m = b.shape
    wide = n + m
    cost, dynamics = np.zeros((steps * wide,) * 2), np.zeros((steps * n, steps * wide))
    for k in range(steps):
        rows, u = slice(k * n, (k + 1) * n), k * wide
        cost[u : u + m, u : u + m] = r
        cost[u + m : u + wide, u + m : u + wide] = q if k < steps - 1 else end
        dynamics[rows, u : u + m] = -b
        dynamics[rows, u + m : u + wide] = np.eye(n)
        if k:
            dynamics[rows, u - n : u] = -a
    right = np.zeros(steps * n)
    right[:n] = a @ x
    return Program(cost, np.zeros(steps * wide), dynamics, right)


def orders(n: int, m: int, steps: int) -> dict[str, list[int]]:
    """Three elimination orders for the KKT matrix of horizon()."""
    wide, first = n + m, steps * (n + m)
    u = [list(range(k * wide, k * wide + m)) for k in range(steps)]
    x = [list(range(k * wide + m, (k + 1) * wide)) for k in range(steps)]
    y = [list(range(first + k * n, first + (k + 1) * n)) for k in range(steps)]
    return {
        "blocks": list(range(first + steps * n)),
        "stages": [i for k in reversed(range(steps)) for i in x[k] + y[k] + u[k]],
        "condensed": [i for k in range(steps) for i in x[k] + y[k]] + [i for v in u for i in v],
    }


@dataclass(frozen=True)
class Step:
    x: Array
    y: Array
    dual: float  # norm of grad f + A'y
    primal: float  # norm of Ax - b
    size: float  # step size that led to this iterate


def newton(
    gradient: Callable[[Array], Array], hessian: Callable[[Array], Array],
    a: Array, b: Array, x: Array, limit: int = 50,
) -> list[Step]:
    """Infeasible start Newton method. gradient returns nan outside the domain of f."""

    def residual(x: Array, y: Array) -> Array:
        return np.concatenate([gradient(x) + a.T @ y, a @ x - b])

    n, y, size = len(x), np.zeros(len(b)), 0.0
    path: list[Step] = []
    for _ in range(limit):
        r = residual(x, y)
        now = float(np.linalg.norm(r))
        dual, primal = float(np.linalg.norm(r[:n])), float(np.linalg.norm(r[n:]))
        path.append(Step(x, y, dual, primal, size))
        if now < 1e-10:
            break
        system = Program(hessian(x), r[:n], a, -r[n:])
        step = np.linalg.solve(system.matrix(), system.right())
        size = 1.0
        # A comparison with nan is false, so a point outside the domain is rejected.
        while size > 1e-12 and not (
            float(np.linalg.norm(residual(x + size * step[:n], y + size * step[n:])))
            <= (1 - 0.1 * size) * now
        ):
            size /= 2
        x, y = x + size * step[:n], y + size * step[n:]
    return path
