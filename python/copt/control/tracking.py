"""Time-varying LQR: feedback that keeps a nonlinear system on a planned trajectory."""

from dataclasses import dataclass

import numpy as np

from copt.control import scenarios
from copt.control.ilqr import Plan, Task, ilqr
from copt.control.lqr import linearise, lqr, riccati
from copt.control.plants import cartpole, jacobians, rk4
from copt.types import Array

Q, R = np.diag([10.0, 10.0, 1.0, 1.0]), np.array([[0.1]])  # cost of the deviation from the plan
LIMIT = 20.0  # N
HOLD = 50  # periods of regulation at the goal after the end of the plan


def tvlqr(
    steps: list[tuple[Array, Array]], q: Array, r: Array, final: Array
) -> tuple[list[Array], list[Array]]:
    """Gains and cost matrices along x+ = A_k x + B_k u, backwards from the final cost."""
    gains, costs = [], [final]
    for a, b in reversed(steps):
        gain, p = riccati(a, b, q, r, costs[-1])
        gains.append(gain)
        costs.append((p + p.T) / 2)
    return gains[::-1], costs[::-1]


@dataclass(frozen=True)
class Tracker:
    """A planned swing-up, extended by regulation at the upright state."""

    task: Task
    xs: list[Array]
    us: list[Array]
    varying: list[Array]  # gains of the time-varying LQR
    costs: list[Array]
    fixed: Array  # gain of the LQR at the upright state


def planned() -> Plan:
    """The swing-up of the iLQR page."""
    start = [np.zeros(1)] * scenarios.SWING_STEPS
    return ilqr(scenarios.swing_up(), scenarios.HANGING, start)[-1]


def tracker(plan: Plan) -> Tracker:
    task = scenarios.swing_up()
    hold = lqr(*linearise(cartpole, task.goal, np.zeros(1), task.dt), Q, R)
    steps = [jacobians(task.step, x, u) for x, u in zip(plan.xs, plan.us, strict=False)]
    gains, costs = tvlqr(steps, Q, R, hold.P)
    return Tracker(
        task, plan.xs[:-1] + [task.goal] * (HOLD + 1), plan.us + [np.zeros(1)] * HOLD,
        gains + [hold.K] * HOLD, costs + [hold.P] * HOLD, hold.K,
    )


def follow(t: Tracker, mode: str, push: Array, when: int, drag: float = 0.0) -> list[Array]:
    """Nonlinear closed loop. push is added to the state at the step when.

    mode is "open" for the planned force alone, "fixed" for the gain of the upright state and
    "varying" for the time-varying gain. drag (N s/m) is friction that the plan does not contain.
    """

    def rolling(x: Array, u: Array) -> Array:
        return cartpole(x, u - drag * x[2])

    xs = [t.xs[0]]
    for k, (wanted, u) in enumerate(zip(t.xs, t.us, strict=False)):
        x = xs.pop() + (k == when) * push
        gain = {"open": 0 * t.fixed, "fixed": t.fixed, "varying": t.varying[k]}[mode]
        force = np.clip(u - gain @ (x - wanted), -LIMIT, LIMIT)
        xs += [x, rk4(rolling, x, force, t.task.dt)]
    return xs


def reaches(t: Tracker, xs: list[Array]) -> bool:
    return bool(np.max(np.abs(xs[-1] - t.task.goal)) < 0.1)
