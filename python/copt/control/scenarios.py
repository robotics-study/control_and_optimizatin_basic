"""Settings shared by the demos on the site, the tables in the text and the reference values."""

import numpy as np

from copt.control.cbf import Obstacle
from copt.control.ilqr import Task
from copt.control.lqr import linearise, lqr
from copt.control.mpc import Mpc
from copt.control.plants import cartpole, rk4
from copt.types import Array

BALANCE_DT = 0.05
Q = np.diag([1.0, 10.0, 0.1, 0.1])
R = np.array([[0.05]])
START = np.array([0.0, 0.0, 0.0])
GOAL = np.array([5.5, 0.0])
OBSTACLES = [
    Obstacle(1.7, 0.2, 0.5), Obstacle(3.3, -1.05, 0.45), Obstacle(4.4, 2.6, 0.35, 0.0, -0.45),
]
HANGING = np.array([0.0, np.pi, 0.0, 0.0])
SWING_STEPS = 75


def balance(horizon: int, force: float = 6.0, track: float = 0.6) -> Mpc:
    """MPC for the cart-pole around the upright state, with the LQR cost as terminal cost."""
    a, b = linearise(cartpole, np.zeros(4), np.zeros(1), BALANCE_DT)
    return Mpc(a, b, Q, R, lqr(a, b, Q, R), horizon, force, track)


def swing_up() -> Task:
    return Task(
        cartpole, 0.04, np.zeros(4), np.diag([0.1, 0.1, 0.02, 0.02]), np.array([[0.02]]),
        np.diag([200.0, 400.0, 50.0, 50.0]),
    )


def run(mpc: Mpc, x: Array, steps: int, planned: bool) -> tuple[list[Array], list[float]]:
    """Closed loop on the nonlinear cart-pole, with MPC or with the saturated LQR."""
    xs, us = [x], []
    for _ in range(steps):
        u = mpc.plan(xs[-1])[0].x[0] if planned else float(-(mpc.terminal.K @ xs[-1])[0])
        us.append(float(np.clip(u, -mpc.force, mpc.force)))
        xs.append(rk4(cartpole, xs[-1], np.array(us[-1:]), BALANCE_DT))
        if abs(xs[-1][1]) > np.pi / 2:
            break
    return xs, us
