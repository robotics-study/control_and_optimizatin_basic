"""Invariant sets and feasible sets of linear MPC with polyhedral constraints."""

from dataclasses import dataclass

import numpy as np

from copt.control.lqr import Regulator
from copt.convex import qp
from copt.convex.kkt import horizon
from copt.convex.polytope import Polytope, eliminate, intersection, preimage, reduced, subset
from copt.types import Array


@dataclass(frozen=True)
class Constrained:
    """x+ = Ax + Bu with x in states and u in inputs."""

    a: Array
    b: Array
    states: Polytope
    inputs: Polytope


def predecessor(c: Constrained, target: Polytope) -> Polytope:
    """The admissible states from which some admissible input leads into the target."""
    n, m = c.b.shape
    # Rows on (x, u): first Ax + Bu in target, then u in inputs.
    joint = Polytope(
        np.vstack([
            np.hstack([target.G @ c.a, target.G @ c.b]),
            np.hstack([np.zeros((len(c.inputs.h), n)), c.inputs.G]),
        ]),
        np.concatenate([target.h, c.inputs.h]),
    )
    for _ in range(m):
        joint = eliminate(joint)
    return reduced(intersection(c.states, joint))


def closed(c: Constrained, k: Array) -> Polytope:
    """The admissible states in which the input -Kx is admissible."""
    return reduced(intersection(c.states, preimage(c.inputs, -k)))


def maximal_admissible(a: Array, allowed: Polytope, limit: int = 200) -> tuple[Polytope, int]:
    """The states from which x+ = Ax stays in the allowed set, and the last step that matters."""
    found = reduced(allowed)
    later = allowed
    for step in range(limit):
        later = preimage(later, a)
        if subset(found, later):
            return found, step
        found = reduced(intersection(found, later))
    raise ValueError("no finite termination: A may not be Schur, or 0 is not an interior point")


def feasible_sets(c: Constrained, terminal: Polytope, steps: int) -> list[Polytope]:
    """X_0 ... X_N: the states that reach the terminal set within j admissible steps."""
    sets = [reduced(intersection(c.states, terminal))]
    for _ in range(steps):
        sets.append(predecessor(c, sets[-1]))
    return sets


@dataclass(frozen=True)
class Predictive:
    """MPC with hard constraints and the terminal constraint x_N in terminal."""

    plant: Constrained
    q: Array
    r: Array
    end: Array  # terminal cost x'Px / 2
    terminal: Polytope
    steps: int

    def problem(self, x: Array) -> qp.Problem:
        """The QP in the variables (u_0, x_1, u_1, ..., x_N)."""
        n, m = self.plant.b.shape
        program = horizon(self.plant.a, self.plant.b, self.q, self.r, self.end, x, self.steps)
        rows, right = [], []
        for k in range(self.steps):
            after = self.plant.states if k < self.steps - 1 else self.terminal
            for part, start in ((self.plant.inputs, k * (n + m)), (after, k * (n + m) + m)):
                row = np.zeros((len(part.h), len(program.q)))
                row[:, start : start + part.G.shape[1]] = part.G
                rows.append(row)
                right.append(part.h)
        return qp.Problem(
            program.P, program.q, np.vstack(rows), np.concatenate(right), program.A, program.b
        )

    def plan(self, x: Array) -> "Plan | None":
        """The optimal plan, or None if the constraints cannot be satisfied."""
        n, m = self.plant.b.shape
        found = qp.solve(self.problem(x))
        if not found.solved or not self.plant.states.contains(x):
            return None
        stages = found.x.reshape(self.steps, n + m)
        cost = float(x @ self.q @ x + found.x @ self.problem(x).P @ found.x) / 2
        return Plan(np.vstack([x, stages[:, m:]]), stages[:, :m], cost)


@dataclass(frozen=True)
class Plan:
    states: Array  # x_0 ... x_N
    inputs: Array  # u_0 ... u_{N-1}
    cost: float


def regulator(c: Constrained, q: Array, r: Array, lqr: Regulator, steps: int) -> Predictive:
    """MPC with the cost and the maximal admissible set of the LQR as terminal ingredients."""
    terminal, _ = maximal_admissible(c.a - c.b @ lqr.K, closed(c, lqr.K))
    return Predictive(c, q, r, lqr.P, terminal, steps)


def simulate(mpc: Predictive, x: Array, steps: int) -> tuple[list[Array], list[Plan]]:
    """Closed loop of the linear model until a problem has no solution."""
    xs, plans = [x], []
    for _ in range(steps):
        plan = mpc.plan(xs[-1])
        if plan is None:
            break
        plans.append(plan)
        xs.append(mpc.plant.a @ xs[-1] + mpc.plant.b @ plan.inputs[0])
    return xs, plans
