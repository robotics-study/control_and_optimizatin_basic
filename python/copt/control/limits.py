"""The QP of the cart-pole MPC with hard limits, in two sets of variables, and its closed loop."""

from dataclasses import dataclass

import numpy as np

from copt.control.mpc import Mpc
from copt.control.plants import cartpole, rk4
from copt.control.scenarios import BALANCE_DT
from copt.convex.admm import Point, Settings, solve
from copt.convex.qp import Problem
from copt.types import Array


def hard(mpc: Mpc, x: Array) -> Problem:
    """The QP of mpc.problem without slack variables. It has no solution for some states."""
    big, soft = mpc.horizon, mpc.problem(x)
    return Problem(
        soft.P[:big, :big], soft.q[:big], soft.G[: 4 * big, :big], soft.h[: 4 * big]
    )


def inputs(mpc: Mpc, x: Array, v: Array) -> Array:
    """The inputs u_k = v_k - K x_k along the linear prediction from x."""
    us = []
    for push in v:
        u = push - mpc.terminal.K @ x
        x = mpc.a @ x + mpc.b @ u
        us.append(u[0])
    return np.array(us)


def deviations(mpc: Mpc, x: Array) -> tuple[Problem, Array, Array]:
    """The same QP in the deviations v from the LQR input, and T, t with u = Tv + t."""
    problem, big = hard(mpc, x), mpc.horizon
    offset = inputs(mpc, x, np.zeros(big))
    turn = np.array([inputs(mpc, np.zeros(len(x)), e) for e in np.eye(big)]).T
    changed = Problem(
        turn.T @ problem.P @ turn, turn.T @ (problem.P @ offset + problem.q), problem.G @ turn,
        problem.h - problem.G @ offset,
    )
    return changed, turn, offset


@dataclass(frozen=True)
class Loop:
    states: list[Array]
    forces: list[float]
    iterations: list[int]  # ADMM iterations per sampling instant


def shifted(point: Point, horizon: int) -> Point:
    """The solution one sampling instant later: every sequence moves up and ends with zero."""
    blocks = np.reshape(np.concatenate([point.x, point.y]), (-1, horizon))
    moved = np.hstack([blocks[:, 1:], np.zeros((len(blocks), 1))])
    return Point(moved[0], moved[1:].ravel())


def regulate(mpc: Mpc, x: Array, steps: int, settings: Settings, warm: bool) -> Loop:
    """MPC with hard limits on the nonlinear cart-pole, where ADMM solves the QP in v."""
    states, forces, counts, start = [x], [], [], None
    for _ in range(steps):
        problem, turn, offset = deviations(mpc, states[-1])
        found = solve(problem, settings, start)
        start = shifted(Point(found.x, found.y), mpc.horizon) if warm else None
        push = float(np.clip((turn @ found.x + offset)[0], -mpc.force, mpc.force))
        forces.append(push)
        counts.append(len(found.primal))
        states.append(rk4(cartpole, states[-1], np.array([push]), BALANCE_DT))
    return Loop(states, forces, counts)
