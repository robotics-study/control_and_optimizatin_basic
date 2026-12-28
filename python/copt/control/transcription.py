"""Direct transcription: an optimal control problem as a nonlinear program with a chain structure.

minimize   integral of (1/2)(e'Q e + u'R u) + (1/2) e(T)'Qf e(T),   e = x - goal
subject to x' = f(x, u),  x(0) = start,  |u| <= force,  |x_0| <= track

States and inputs at the nodes are unknowns, and every interval contributes one defect.
"""

from dataclasses import dataclass, field, replace
from typing import Literal

import numpy as np

from copt.control.plants import Dynamics, rk4
from copt.convex import sqp
from copt.convex.stages import Chain
from copt.types import Array

Method = Literal["shooting", "trapezoidal", "simpson"]


@dataclass(frozen=True)
class Task:
    """A plant with a single input."""

    dynamics: Dynamics
    q: Array
    r: Array
    final: Array
    goal: Array
    start: Array
    force: float
    track: float
    soft: float = 1e3  # weight of the slack variables of the track limit


def slopes(f: Dynamics, v: Array, n: int, eps: float = 1e-5) -> Array:
    """df/d(x, u) by central differences at every column of v = (x, u), first index the node."""
    out = []
    for e in eps * np.eye(len(v)):
        high, low = v + e[:, None], v - e[:, None]
        out.append((f(high[:n], high[n:]) - f(low[:n], low[n:])) / (2 * eps))
    return np.moveaxis(np.array(out), (0, 1, 2), (2, 1, 0))


def curvature(f: Dynamics, v: Array, y: Array, n: int, eps: float = 1e-4) -> Array:
    """Hessian of y'f in (x, u) at every column of v, first index the node."""

    def at(point: Array) -> Array:
        return np.asarray(np.sum(y * f(point[:n], point[n:]), axis=0))

    size, out = len(v), np.zeros((v.shape[1], len(v), len(v)))
    unit = eps * np.eye(size)[:, :, None]
    for i in range(size):
        for j in range(i + 1):
            both, apart = unit[i] + unit[j], unit[i] - unit[j]
            bend = at(v + both) - at(v + apart) - at(v - apart) + at(v - both)
            out[:, i, j] = out[:, j, i] = bend / (4 * eps**2)
    return out


@dataclass(frozen=True)
class Plan:
    xs: Array  # one state per node
    us: Array  # one input per node; the last one is unused by multiple shooting
    mids: Array  # inputs at the midpoints, used by Hermite-Simpson collocation
    slacks: Array


@dataclass(frozen=True)
class Transcription:
    task: Task
    mesh: Array  # times of the nodes
    method: Method
    exact: bool = True  # Hessian of the Lagrangian instead of the Gauss-Newton matrix
    kept: Array = field(init=False)

    def __post_init__(self) -> None:
        # Every stage has the fields (x, u, midpoint input, slack). Those that the method does not
        # use and the given initial state are removed from the unknowns.
        n, last = len(self.task.goal), len(self.mesh) - 1
        kept = np.ones((last + 1, n + 3), dtype=np.bool_)
        kept[0, :n] = kept[0, n + 2] = kept[last, n + 1] = False
        if self.method != "simpson":
            kept[:, n + 1] = False
        if self.method == "shooting":
            kept[last, n] = False
        object.__setattr__(self, "kept", np.flatnonzero(kept))

    @property
    def wide(self) -> int:
        return len(self.task.goal) + 3

    def full(self, w: Array) -> Array:
        out = np.zeros(len(self.mesh) * self.wide)
        out[: len(self.task.goal)] = self.task.start
        out[self.kept] = w
        return out

    def read(self, w: Array) -> Plan:
        n, rows = len(self.task.goal), self.full(w).reshape(-1, self.wide)
        return Plan(rows[:, :n], rows[:, n], rows[:-1, n + 1], rows[:, n + 2])

    def write(self, plan: Plan) -> Array:
        rows = np.column_stack([plan.xs, plan.us, np.append(plan.mids, 0.0), plan.slacks])
        return np.asarray(rows.ravel()[self.kept])

    def chain(self) -> Chain:
        sizes = np.bincount(self.kept // self.wide)
        return Chain(tuple(int(s) for s in sizes), (len(self.task.goal),) * (len(sizes) - 1))

    def guess(self) -> Array:
        """States on the straight line from the start to the goal, without input."""
        share = (self.mesh / self.mesh[-1])[:, None]
        none = np.zeros(len(self.mesh))
        xs = (1 - share) * self.task.start + share * self.task.goal
        return self.write(Plan(xs, none, none[1:], none))


@dataclass(frozen=True)
class Expansion:
    """Cost and defects with their derivatives in all fields, including the initial state."""

    cost: float
    gradient: Array
    hessian: Array
    defects: Array
    jacobian: Array


def expand(t: Transcription, w: Array, y: Array | None = None) -> Expansion:
    """The Hessian is that of the Lagrangian for multipliers y, or the Gauss-Newton matrix."""
    task, n, wide = t.task, len(t.task.goal), t.wide
    rows, h = t.full(w).reshape(-1, wide), np.diff(t.mesh)
    steps = len(h)
    v, m = rows[:, : n + 1].T, rows[:-1, n + 1]
    weight = np.zeros((n + 1, n + 1))
    weight[:n, :n], weight[n, n] = task.q, task.r[0, 0]
    state = np.eye(n, n + 1)
    # Local unknowns of an interval: (x, u) at its start, the midpoint input, (x, u) at its end.
    left, right = np.zeros((n + 1, 2 * n + 3)), np.zeros((n + 1, 2 * n + 3))
    left[:, : n + 1] = right[:, n + 2 :] = np.eye(n + 1)
    middle = np.zeros((1, 2 * n + 3))
    middle[0, n + 1] = 1.0

    def running(point: Array, share: Array) -> tuple[float, Array]:
        e = point.copy()
        e[:n] -= task.goal[:, None]
        slope = share * (weight @ e)
        return float(np.sum(e * slope)) / 2, slope.T

    ys = None if y is None else y.reshape(steps, n).T
    ends = v[:, :-1], v[:, 1:]
    dz = np.tile(state @ left - state @ right, (steps, 1, 1))
    hess = np.zeros((steps, 2 * n + 3, 2 * n + 3))
    grad = np.zeros((steps, 2 * n + 3))
    cost = 0.0
    if t.method == "shooting":
        def step(x: Array, u: Array) -> Array:
            return rk4(task.dynamics, x, u, h)  # type: ignore[arg-type]

        defects = step(ends[0][:n], ends[0][n:]) - ends[1][:n]
        dz = slopes(step, ends[0], n) @ left - state @ right
        cost, slope = running(ends[0], h)
        grad += slope @ left
        hess += np.einsum("k,ij->kij", h, left.T @ weight @ left)
        if ys is not None:
            hess += left.T @ curvature(step, ends[0], ys, n) @ left
    else:
        f = task.dynamics
        values = [f(e[:n], e[n:]) for e in ends]
        jac = [slopes(f, e, n) for e in ends]
        simpson = t.method == "simpson"
        share = h / 6 if simpson else h / 2
        defects = ends[0][:n] - ends[1][:n] + share * (values[0] + values[1])
        for e, j, side in zip(ends, jac, (left, right), strict=True):
            dz += share[:, None, None] * (j @ side)
            part, slope = running(e, share)
            cost += part
            grad += slope @ side
            hess += np.einsum("k,ij->kij", share, side.T @ weight @ side)
            if ys is not None:
                hess += share[:, None, None] * (side.T @ curvature(f, e, ys, n) @ side)
        if simpson:
            lean = (h / 8)[:, None, None]
            center = np.vstack([
                (ends[0][:n] + ends[1][:n]) / 2 + h / 8 * (values[0] - values[1]), m,
            ])
            inner = np.zeros((steps, n + 1, 2 * n + 3))
            inner[:, :n] = state @ (left + right) / 2 + lean * (jac[0] @ left - jac[1] @ right)
            inner[:, n:] = middle
            defects = defects + 4 * share * f(center[:n], center[n:])
            slant = slopes(f, center, n)
            dz += (4 * share)[:, None, None] * (slant @ inner)
            part, slope = running(center, 4 * share)
            cost += part
            grad += np.einsum("ki,kij->kj", slope, inner)
            turned = np.swapaxes(inner, 1, 2)
            hess += (4 * share)[:, None, None] * (turned @ weight @ inner)
            if ys is not None:
                bend = (4 * share)[:, None, None] * curvature(f, center, ys, n)
                hess += turned @ bend @ inner
                # The midpoint state depends on the nodes through f, so it is curved as well.
                force = slope[:, :n].T + 4 * share * np.einsum("kij,ik->jk", slant[:, :, :n], ys)
                for e, side, sign in zip(ends, (left, right), (1, -1), strict=True):
                    hess += sign * lean * (side.T @ curvature(f, e, force, n) @ side)

    size = rows.size
    gradient, hessian = np.zeros(size), np.zeros((size, size))
    jacobian = np.zeros((steps * n, size))
    fields = np.r_[: n + 2, wide : wide + n + 1]
    for k in range(steps):
        i = k * wide + fields
        gradient[i] += grad[k]
        hessian[np.ix_(i, i)] += hess[k]
        jacobian[k * n : (k + 1) * n, i] = dz[k]
    end = np.arange(size - wide, size - wide + n)
    off = rows[-1, :n] - task.goal
    gradient[end] += task.final @ off
    hessian[np.ix_(end, end)] += task.final
    slack = np.arange(n + 2, size, wide)
    s = rows[:, n + 2]
    gradient[slack] += task.soft * (1 + s)
    hessian[slack, slack] += task.soft
    cost += float(off @ task.final @ off) / 2 + task.soft * float(np.sum(s + s**2 / 2))
    return Expansion(cost, gradient, hessian, defects.T.ravel(), jacobian)


def limits(t: Transcription) -> tuple[Array, Array]:
    """G and h with G w <= h for the limits of the force and of the track."""
    n, wide, size = len(t.task.goal), t.wide, len(t.mesh) * t.wide
    eye = np.eye(size)
    rows, bounds = [], []
    present = set(t.kept.tolist())
    for k in range(len(t.mesh)):
        p, slack = eye[k * wide], eye[k * wide + n + 2]
        for i in (k * wide + n, k * wide + n + 1):
            if i in present:
                rows += [eye[i], -eye[i]]
                bounds += [t.task.force] * 2
        if k:
            rows += [p - slack, -p - slack, -slack]
            bounds += [t.task.track, t.task.track, 0.0]
    return np.array(rows)[:, t.kept], np.array(bounds)


def program(t: Transcription) -> sqp.Problem:
    g, h = limits(t)
    return sqp.Problem(
        lambda w: expand(t, w).cost,
        lambda w: expand(t, w).gradient[t.kept],
        lambda w, _, y: expand(t, w, y if t.exact else None).hessian[np.ix_(t.kept, t.kept)],
        sqp.Rows(lambda w: g @ w - h, lambda _: g),
        sqp.Rows(lambda w: expand(t, w).defects, lambda w: expand(t, w).jacobian[:, t.kept]),
        t.chain().solve,
    )
