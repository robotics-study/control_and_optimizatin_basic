"""Nonlinear MPC by Gauss-Newton SQP on a multiple shooting program.

Every sample is solved to convergence, or with a fixed number of quadratic programs. One program
per sample is the real-time iteration, whose work splits into a preparation before the
measurement and a feedback after it.
"""

from collections.abc import Mapping
from dataclasses import dataclass, replace

import numpy as np

from copt.control.lqr import linearise, lqr
from copt.control.plants import CART, LENGTH, POLE, rk4
from copt.control.transcription import Expansion, Plan, Task, Transcription, expand, limits, program
from copt.convex import qp, sqp
from copt.types import Array

TOLERANCE = 1e-3  # KKT residual at which a sample counts as solved
LIMIT = 60  # quadratic programs per sample
LOST = 1e3  # residual above which a plan is replaced by one that stays at the state


@dataclass(frozen=True)
class Controller:
    t: Transcription
    gain: Array  # u = -gain (x - goal), the law of the terminal cost


@dataclass(frozen=True)
class Prepared:
    """Everything that does not depend on the next measurement."""

    t: Transcription
    w: Array
    model: Expansion
    G: Array
    h: Array


@dataclass(frozen=True)
class Moment:
    x: Array  # measured state, after the push
    u: float
    plan: Plan
    programs: int
    residual: float  # of the plan that gave the input, NaN when a program was not solved


def controller(task: Task, dt: float, horizon: int, scale: float = 1.0) -> Controller:
    """The terminal cost is that of the LQR at the goal times the scale."""
    a, b = linearise(task.dynamics, task.goal, np.zeros(1), dt)
    design = lqr(a, b, task.q * dt, task.r * dt)
    final = replace(task, final=scale * design.P)
    return Controller(
        Transcription(final, dt * np.arange(horizon + 1.0), "shooting", exact=False), design.K)


def push(x: Array, impulse: float) -> Array:
    """State of the cart-pole after a horizontal impulse in N s on the tip of the pole."""
    s, c = np.sin(x[1]), np.cos(x[1])
    dv = impulse * s**2 / (CART + POLE * s**2)
    return np.asarray(x + np.array([0, 0, dv, c * (impulse / POLE - dv) / LENGTH]))


def still(c: Controller, x: Array) -> Plan:
    """A plan that stays at the state x without input."""
    none = np.zeros(len(c.t.mesh))
    return Plan(np.tile(x, (len(none), 1)), none, none[1:], none)


def shift(c: Controller, plan: Plan) -> Plan:
    """The plan one sample later. The law of the terminal cost supplies the new last input."""
    task, last = c.t.task, plan.xs[-1]
    u = np.clip(-c.gain @ (last - task.goal), -task.force, task.force)
    end = rk4(task.dynamics, last, u, float(c.t.mesh[1]))
    return Plan(
        np.vstack([plan.xs[1:], end]), np.concatenate([plan.us[1:-1], u, [0.0]]), plan.mids,
        np.append(plan.slacks[1:], max(abs(end[0]) - task.track, 0.0)),
    )


def prepare(t: Transcription, plan: Plan) -> Prepared:
    at = replace(t, task=replace(t.task, start=plan.xs[0]))
    w = at.write(plan)
    G, h = limits(at)
    return Prepared(at, w, expand(at, w), G, h - G @ w)


def feedback(p: Prepared, x: Array) -> tuple[Plan, qp.Solution]:
    """The initial state x changes only the linear terms of the program."""
    e, k, first = p.model, p.t.kept, slice(len(x))
    d = x - p.t.task.start
    found = p.t.chain().solve(qp.Problem(
        e.hessian[np.ix_(k, k)], e.gradient[k] + e.hessian[k, first] @ d, p.G, p.h,
        e.jacobian[:, k], -e.defects - e.jacobian[:, first] @ d,
    ))
    plan = p.t.read(p.w + found.x)
    return replace(plan, xs=np.vstack([x, plan.xs[1:]])), found


def optimality(t: Transcription, plan: Plan, found: qp.Solution) -> float:
    """KKT residual of the nonlinear program at the plan with the multipliers of the QP."""
    at = replace(t, task=replace(t.task, start=plan.xs[0]))
    return sqp.residual(sqp.local(program(at), at.write(plan)), found.z, found.y)


def sample(c: Controller, plan: Plan, x: Array, programs: int) -> tuple[Plan, int, float]:
    """The new plan from the state x, the number of programs and the KKT residual.

    Full steps are taken until the residual falls below TOLERANCE or the programs are used up.
    """
    rest = np.nan
    for count in range(1, programs + 1):
        new, found = feedback(prepare(c.t, plan), x)
        rest = optimality(c.t, new, found) if found.solved else np.nan
        # Full steps can diverge. A comparison with NaN is false.
        plan = new if rest <= LOST else still(c, x)
        if rest <= TOLERANCE:
            return plan, count, rest
    return plan, programs, rest


def run(
    c: Controller, x: Array, plan: Plan, steps: int, programs: int,
    pushes: Mapping[int, float] | None = None,
) -> list[Moment]:
    """Closed loop on the model itself, with impulses in N s at the given samples.

    One program per sample is the real-time iteration, LIMIT programs solve every sample.
    """
    task, dt, out = c.t.task, float(c.t.mesh[1]), []
    for k in range(steps):
        x = push(x, (pushes or {}).get(k, 0.0))
        plan, count, rest = sample(c, plan, x, programs)
        u = float(np.clip(plan.us[0], -task.force, task.force))
        out.append(Moment(x, u, plan, count, rest))
        x = rk4(task.dynamics, x, np.array([u]), dt)
        plan = shift(c, plan)
    return out


def cost(c: Controller, moments: list[Moment]) -> float:
    """Running cost of the closed loop, without the slack variables."""
    task, dt = c.t.task, float(c.t.mesh[1])
    return sum(
        dt / 2 * float((m.x - task.goal) @ task.q @ (m.x - task.goal) + task.r[0, 0] * m.u**2)
        for m in moments
    )
