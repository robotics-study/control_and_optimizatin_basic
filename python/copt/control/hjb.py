"""Value iteration on a grid for the Hamilton-Jacobi-Bellman equation."""

from collections.abc import Callable
from dataclasses import dataclass
from itertools import product

import numpy as np
from numpy.typing import NDArray

from copt.control.plants import Dynamics, rk4
from copt.types import Array

Index = NDArray[np.int64]
Mask = NDArray[np.bool_]


@dataclass(frozen=True)
class Axis:
    low: float
    high: float
    nodes: int
    periodic: bool = False  # the node at high is then the one at low and is not stored

    @property
    def spacing(self) -> float:
        return (self.high - self.low) / (self.nodes if self.periodic else self.nodes - 1)


@dataclass(frozen=True)
class Grid:
    """Nodes in any dimension. The last axis varies fastest."""

    axes: tuple[Axis, ...]

    def points(self) -> Array:
        """One node per column."""
        lines = [a.low + a.spacing * np.arange(a.nodes) for a in self.axes]
        return np.array([m.ravel() for m in np.meshgrid(*lines, indexing="ij")])

    def locate(self, x: Array) -> tuple[Index, Array]:
        """Corners of the cell around each column of x, with their interpolation weights.

        A state outside the grid is moved to the nearest point of its boundary.
        """
        cells, shares = [], []
        for a, v in zip(self.axes, x, strict=True):
            s = (v - a.low) / a.spacing
            s = s % a.nodes if a.periodic else np.clip(s, 0, a.nodes - 1)
            cell = np.minimum(np.floor(s), a.nodes - (1 if a.periodic else 2)).astype(np.int64)
            cells.append(cell)
            shares.append(s - cell)
        index, weight = [], []
        for corner in product((0, 1), repeat=len(self.axes)):
            i, w = np.zeros_like(cells[0]), np.ones_like(shares[0])
            for a, cell, share, side in zip(self.axes, cells, shares, corner, strict=True):
                i = i * a.nodes + (cell + side) % a.nodes
                w = w * (share if side else 1 - share)
            index.append(i)
            weight.append(w)
        return np.array(index), np.array(weight)

    def interpolate(self, values: Array, x: Array) -> Array:
        index, weight = self.locate(x)
        return np.asarray((weight * values[index]).sum(axis=0))


@dataclass(frozen=True)
class Problem:
    dynamics: Dynamics
    cost: Callable[[Array, Array], Array]  # running cost of the states in the columns of x
    inputs: list[Array]  # the finite set over which the minimum is taken
    dt: float
    grid: Grid
    target: Callable[[Array], Mask] | None = None  # states at which the motion ends


@dataclass(frozen=True)
class Solution:
    values: Array  # one per node
    changes: list[float]  # largest change of a value in every sweep


def candidates(p: Problem, values: Array, x: Array) -> Array:
    """Cost of every input, one row each, held over dt and followed by the given values."""
    return np.array([
        p.cost(x, u) * p.dt + p.grid.interpolate(values, rk4(p.dynamics, x, u, p.dt))
        for u in p.inputs
    ])


def solve(p: Problem, tol: float = 1e-6, limit: int = 5000) -> Solution:
    """Value iteration from V = 0. The states reached from the nodes are computed only once."""
    x = p.grid.points()
    moves = [p.grid.locate(rk4(p.dynamics, x, u, p.dt)) for u in p.inputs]
    stages = [p.cost(x, u) * p.dt for u in p.inputs]
    ends = np.zeros(x.shape[1], dtype=bool) if p.target is None else p.target(x)
    values = np.zeros(x.shape[1])
    changes: list[float] = []
    while len(changes) < limit and (not changes or changes[-1] > tol):
        new = np.array([
            stage + (weight * values[index]).sum(axis=0)
            for stage, (index, weight) in zip(stages, moves, strict=True)
        ]).min(axis=0)
        new[ends] = 0
        changes.append(float(np.max(np.abs(new - values))))
        values = new
    return Solution(values, changes)


def control(p: Problem, values: Array, x: Array) -> Array:
    """The input that attains the minimum of the Bellman equation at any state."""
    return p.inputs[int(np.argmin(candidates(p, values, x[:, None])[:, 0]))]


def rollout(p: Problem, values: Array, x: Array, steps: int) -> tuple[list[Array], list[Array]]:
    """Closed loop with the input recomputed every dt."""
    xs, us = [x], []
    for _ in range(steps):
        us.append(control(p, values, xs[-1]))
        xs.append(rk4(p.dynamics, xs[-1], us[-1], p.dt))
    return xs, us


def achieved(p: Problem, xs: list[Array], us: list[Array]) -> float:
    """Cost along a trajectory, with the same sum as in the Bellman equation."""
    return sum(float(p.cost(x, u)) * p.dt for x, u in zip(xs, us, strict=False))
