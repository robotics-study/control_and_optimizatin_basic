"""Iterative LQR: trajectory optimisation for nonlinear dynamics."""

from dataclasses import dataclass

import numpy as np

from copt.control.plants import Dynamics, jacobians, rk4
from copt.types import Array


@dataclass(frozen=True)
class Task:
    dynamics: Dynamics
    dt: float
    goal: Array
    q: Array  # running cost of the state error
    r: Array  # running cost of the input
    final: Array  # cost of the last state error

    def step(self, x: Array, u: Array) -> Array:
        return rk4(self.dynamics, x, u, self.dt)

    def cost(self, xs: list[Array], us: list[Array]) -> float:
        running = sum(
            float((x - self.goal) @ self.q @ (x - self.goal)) + float(u @ self.r @ u)
            for x, u in zip(xs, us, strict=False)
        )
        last = xs[-1] - self.goal
        return (running + float(last @ self.final @ last)) / 2


@dataclass(frozen=True)
class Plan:
    xs: list[Array]
    us: list[Array]
    gains: list[Array]  # feedback u = u_k - K_k (x - x_k) around the plan
    cost: float


def backward(task: Task, plan: Plan, damping: float) -> tuple[list[Array], list[Array]]:
    """Feedforward and feedback terms from a Riccati recursion along the trajectory."""
    vx = task.final @ (plan.xs[-1] - task.goal)
    vxx = task.final
    ks: list[Array] = []
    gains: list[Array] = []
    for x, u in zip(reversed(plan.xs[:-1]), reversed(plan.us), strict=True):
        a, b = jacobians(task.step, x, u)
        qx = task.q @ (x - task.goal) + a.T @ vx
        qu = task.r @ u + b.T @ vx
        quu = task.r + b.T @ vxx @ b + damping * np.eye(len(u))
        qux = b.T @ vxx @ a
        k, gain = np.linalg.solve(quu, qu), np.linalg.solve(quu, qux)
        vx = qx - qux.T @ k
        vxx = task.q + a.T @ vxx @ a - qux.T @ gain
        vxx = (vxx + vxx.T) / 2
        ks.append(k)
        gains.append(gain)
    return ks[::-1], gains[::-1]


def forward(task: Task, plan: Plan, ks: list[Array], gains: list[Array], size: float) -> Plan:
    """Roll the real dynamics out with a fraction of the feedforward step."""
    xs, us = [plan.xs[0]], []
    for x, u, k, gain in zip(plan.xs, plan.us, ks, gains, strict=False):
        us.append(u - size * k - gain @ (xs[-1] - x))
        xs.append(task.step(xs[-1], us[-1]))
    return Plan(xs, us, gains, task.cost(xs, us))


def ilqr(task: Task, x: Array, us: list[Array], limit: int = 150) -> list[Plan]:
    """Every accepted trajectory, starting with the rollout of the initial inputs."""
    xs = [x]
    for u in us:
        xs.append(task.step(xs[-1], u))
    plans = [Plan(xs, us, [np.zeros((len(u), len(x))) for u in us], task.cost(xs, us))]
    damping = 1.0
    for _ in range(limit):
        ks, gains = backward(task, plans[-1], damping)
        for size in (1.0, 0.5, 0.25, 0.1, 0.03):
            new = forward(task, plans[-1], ks, gains, size)
            if new.cost < plans[-1].cost:
                break
        else:
            damping *= 10
            if damping > 1e8:
                break
            continue
        plans.append(new)
        damping = max(damping / 5, 1e-6)
        if plans[-2].cost - new.cost < 1e-5 * new.cost:
            break
    return plans
