"""Settings shared by the demos on the site, the tables in the text and the reference values."""

import numpy as np

from copt.control import transcription
from copt.control.bode import Design
from copt.control.cbf import Obstacle
from copt.control.detour import Detour
from copt.control.hjb import Axis, Grid, Problem
from copt.control.ilqr import Task
from copt.control.invariant import Constrained, Predictive, regulator
from copt.control.lqr import linearise, lqr
from copt.control.mpc import Mpc
from copt.control.nonlinear_mpc import Controller, controller
from copt.control.plants import cartpole, double_integrator, pendulum, rk4
from copt.convex.polytope import box
from copt.noise import Noise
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
SWING_FORCE = 20.0  # N
# Altitude loop with a crossover near 3 rad/s: lead, lag, notch on the suspension of the sensor.
SHAPED = Design(2.15, (0.75, 12.0), (0.3, 0.3 / 16), 12.0, 12.0)
BOX = 0.2  # half-width of the target set of the minimum-time problem, in m and m/s
FRICTION = np.array([0.4, 0.25])  # Coulomb friction (N m) and viscous friction (N m s/rad)
SAMPLES, TORQUE_NOISE, SPIKE = 24, 0.05, 1.5  # measurements, N m, N m


def balance(horizon: int, force: float = 6.0, track: float = 0.6) -> Mpc:
    """MPC for the cart-pole around the upright state, with the LQR cost as terminal cost."""
    a, b = linearise(cartpole, np.zeros(4), np.zeros(1), BALANCE_DT)
    return Mpc(a, b, Q, R, lqr(a, b, Q, R), horizon, force, track)


def detour(wall: float) -> Detour:
    """A robot of radius 0.2 m, a corridor and two obstacles."""
    discs = np.array([[1.4, 0.25, 0.6], [2.9, -0.35, 0.55]])
    return Detour(np.zeros(2), np.array([4.2, 0.0]), discs, wall, 13)


def swing_up() -> Task:
    return Task(
        cartpole, 0.04, np.zeros(4), np.diag([0.1, 0.1, 0.02, 0.02]), np.array([[0.02]]),
        np.diag([200.0, 400.0, 50.0, 50.0]),
    )


def swing_program(
    intervals: int, method: transcription.Method, track: float, seconds: float = 3.0
) -> transcription.Transcription:
    """The cost of swing_up() as an integral over the time, with limits of force and track."""
    s = swing_up()
    task = transcription.Task(
        cartpole, s.q / s.dt, s.r / s.dt, s.final, s.goal, HANGING, SWING_FORCE, track)
    return transcription.Transcription(task, np.linspace(0, seconds, intervals + 1), method)


def swing_mpc(horizon: int, track: float = 0.8, scale: float = 1.0) -> Controller:
    """Nonlinear MPC that swings the pole up and keeps it upright."""
    task = transcription.Task(
        cartpole, np.diag([5.0, 10.0, 0.5, 0.5]), np.array([[0.05]]), np.zeros((4, 4)),
        np.zeros(4), HANGING, SWING_FORCE, track)
    return controller(task, BALANCE_DT, horizon, scale)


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


def friction(slow: float, fast: float, outliers: int, seed: int) -> tuple[Array, Array]:
    """Regressors [1, speed] and measured torque of a joint turned at constant positive speeds.

    Averaged over whole turns the gravity torque vanishes, so friction and noise remain. The
    outliers carry an additional torque, as when a cable catches.
    """
    speeds = np.linspace(slow, fast, SAMPLES)
    a, stream = np.column_stack([np.ones(SAMPLES), speeds]), Noise(seed)
    torque = a @ FRICTION + stream.gaussians(np.full(SAMPLES, TORQUE_NOISE))
    left = list(range(SAMPLES))
    for _ in range(outliers):
        torque[left.pop(int(stream.uniform() * len(left)))] += SPIKE
    return a, torque


def upright(torque: float = 5.0, effort: float = 0.02, nodes: int = 100) -> Problem:
    """Swing-up of the pendulum with limited torque as an infinite-horizon problem."""
    grid = Grid((Axis(-np.pi, np.pi, nodes, True), Axis(-8, 8, nodes * 4 // 5 + 1)))

    def cost(x: Array, u: Array) -> Array:
        return np.asarray(2 * (1 - np.cos(x[0])) + 0.1 * x[1] ** 2 + effort * u[0] ** 2)

    return Problem(pendulum, cost, list(np.linspace(-torque, torque, 11)[:, None]), 0.05, grid)


def fastest(nodes: int = 161, dt: float = 0.1) -> Problem:
    """Minimum time of the double integrator to the box |p|, |v| <= BOX."""
    grid = Grid((Axis(-4, 4, nodes), Axis(-3, 3, (nodes - 1) * 3 // 4 + 1)))
    return Problem(
        double_integrator, lambda x, u: np.ones_like(x[0]), list(np.array([[-1.0], [0.0], [1.0]])),
        dt, grid, lambda x: np.max(np.abs(x), axis=0) <= BOX + 1e-9,
    )


def cart(steps: int, track: float = 0.05, force: float = 1.0) -> Predictive:
    """A unit mass on a track that ends at p = track, shortly behind the goal at p = 0."""
    a, b = linearise(double_integrator, np.zeros(2), np.zeros(1), 0.2)
    c = Constrained(a, b, box(np.array([-2, -1.5]), np.array([track, 1.5])),
                    box(np.array([-force]), np.array([force])))
    q, r = np.diag([1.0, 0.01]), np.array([[0.01]])
    return regulator(c, q, r, lqr(a, b, q, r), steps)


def leaning(steps: int, torque: float = 3.0) -> Predictive:
    """The pendulum around the upright state with bounds on angle, angular rate and torque."""
    a, b = linearise(pendulum, np.zeros(2), np.zeros(1), 0.1)
    top = np.array([0.6, 2.0])
    c = Constrained(a, b, box(-top, top), box(np.array([-torque]), np.array([torque])))
    q, r = np.diag([10.0, 1.0]), np.array([[0.1]])
    return regulator(c, q, r, lqr(a, b, q, r), steps)
