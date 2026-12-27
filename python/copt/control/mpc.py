"""Linear model predictive control with input limits and a soft limit on the first state."""

from dataclasses import dataclass

import numpy as np

from copt.control.lqr import Regulator
from copt.convex.qp import Problem, Solution, solve
from copt.types import Array

SOFT = 300.0  # price per metre and per squared metre of leaving the allowed range


@dataclass(frozen=True)
class Mpc:
    a: Array
    b: Array
    q: Array
    r: Array
    terminal: Regulator
    horizon: int
    force: float  # |u| <= force
    track: float  # |x_0| <= track

    def rollout(self) -> tuple[Array, Array]:
        """Matrices with (x_1, ..., x_N) = F x_0 + H (u_0, ..., u_{N-1})."""
        n, m, big = len(self.a), self.b.shape[1], self.horizon
        free, forced = np.zeros((big * n, n)), np.zeros((big * n, big * m))
        power, row = np.eye(n), np.zeros((n, big * m))
        for k in range(big):
            row = self.a @ row
            row[:, k * m : (k + 1) * m] = self.b
            power = self.a @ power
            free[k * n : (k + 1) * n], forced[k * n : (k + 1) * n] = power, row
        return free, forced

    def problem(self, x: Array) -> Problem:
        """The QP over the inputs and one slack variable per step, for a single input."""
        n, big = len(self.a), self.horizon
        free, forced = self.rollout()
        weight = np.kron(np.eye(big), self.q)
        weight[-n:, -n:] = self.terminal.P
        cost, slope = SOFT * np.eye(2 * big), np.full(2 * big, SOFT)
        cost[:big, :big] = forced.T @ weight @ forced + self.r[0, 0] * np.eye(big)
        slope[:big] = forced.T @ weight @ free @ x
        # A single slack for the whole horizon would price only the largest violation. A cart
        # outside the range must first move outwards to lean back, so it would never return.
        first, eye, none = forced[::n], np.eye(big), np.zeros((big, big))
        drift = free[::n] @ x
        g = np.block([
            [eye, none], [-eye, none], [first, -eye], [-first, -eye], [none, -eye],
        ])
        h = np.concatenate([
            np.full(2 * big, self.force), self.track - drift, self.track + drift, np.zeros(big),
        ])
        return Problem(cost, slope, g, h)

    def plan(self, x: Array) -> tuple[Solution, Array]:
        """The solution of the QP and the predicted states x_1 .. x_N, one per row."""
        found = solve(self.problem(x))
        free, forced = self.rollout()
        states = free @ x + forced @ found.x[: self.horizon]
        return found, states.reshape(self.horizon, len(self.a))
