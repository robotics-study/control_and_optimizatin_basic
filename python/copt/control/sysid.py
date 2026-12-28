"""System identification by linear regression: ARX models and the masses of a cart-pole."""

from dataclasses import dataclass

import numpy as np

from copt.control.linear import discretise
from copt.control.lqr import lqr
from copt.control.observer import COST, EFFORT, LIMIT
from copt.control.plants import GRAVITY, cart_pole, cartpole, jacobians, rk4
from copt.convex.nonlinear import Problem, solve
from copt.convex.regression import least_squares, svd
from copt.noise import Noise
from copt.types import Array

PERIOD, SPLIT = 0.05, 5  # s, sampling period and integration steps in it
FINE = 0.01  # s, sampling period for the estimation of the masses
SENSOR = np.array([1e-4, 2e-4])  # standard deviations of position (m) and angle (rad)
GUESS = (1.5, 0.3, 0.5)  # masses (kg) and length (m) that the first controller assumes
PROBES = {"none": [], "one": [1.0], "five": [1.0, 3.0, 6.0, 10.0, 15.0]}  # rad/s


def regressors(y: Array, u: Array, na: int, nb: int) -> tuple[Array, Array]:
    """Rows [y_k .. y_(k-na+1), u_k .. u_(k-nb+1)] and the outputs y_(k+1) they explain.

    y has one row per sample and one more row than u has entries.
    """
    first = max(na, nb) - 1
    past = [y[first - i : len(y) - 1 - i] for i in range(na)]
    past += [u[first - i : len(u) - i, None] for i in range(nb)]
    return np.hstack(past), y[first + 1 :]


def arx(y: Array, u: Array, na: int, nb: int) -> Array:
    """Least-squares coefficients, one row per output. Raises if they are not unique."""
    rows, after = regressors(y, u, na, nb)
    return np.array([least_squares(rows, column) for column in after.T])


def conditioning(y: Array, u: Array) -> Array:
    """Singular values of the ARX regressor with columns of unit length, for two lags."""
    rows, _ = regressors(y, u, 2, 2)
    lengths = np.linalg.norm(rows, axis=0)
    return svd(rows / np.where(lengths > 0, lengths, 1.0))[1]


def excitation(u: Array, order: int) -> Array:
    """Singular values of the matrix with rows u_k .. u_(k+order-1), per square root of a row."""
    rows = np.array([u[k : k + order] for k in range(len(u) - order + 1)])
    return svd(rows)[1] / np.sqrt(len(rows))


def output_error(y: Array, u: Array, start: Array) -> Array:
    """(a, b) of x_(k+1) = a x_k + b u_k, x_0 = 0, that fits y_k = x_k + noise best."""

    def simulate(theta: Array) -> tuple[Array, Array]:
        x, slope = 0.0, np.zeros(2)
        xs, slopes = [x], [slope]
        for push in u:
            slope = theta[0] * slope + np.array([x, push])
            x = theta[0] * x + theta[1] * push
            xs.append(x)
            slopes.append(slope)
        return np.array(xs), np.array(slopes)

    problem = Problem(lambda v: simulate(v)[0] - y, lambda v: simulate(v)[1])
    return solve(problem, start).steps[-1].x


def first_order(count: int, equation: float, output: float, seed: int) -> tuple[Array, Array]:
    """y and u of x_(k+1) = 0.9 x_k + 0.5 u_k + e_k, y_k = x_k + v_k, with white unit input."""
    stream, x = Noise(seed), 0.0
    us, ys = [], [output * stream.gaussian()]
    for _ in range(count):
        us.append(stream.gaussian())
        x = 0.9 * x + 0.5 * us[-1] + equation * stream.gaussian()
        ys.append(x + output * stream.gaussian())
    return np.array(ys), np.array(us)


# All controllers act on z_k = (p_k, theta_k, p_(k-1), theta_(k-1), u_(k-1)). This map gives the
# state of the cart-pole with velocities from backward differences.
SLOPE = np.eye(2) / PERIOD
STATE = np.block([[np.eye(2), np.zeros((2, 3))], [SLOPE, -SLOPE, np.zeros((2, 1))]])


def physical_gain(cart: float, pole: float, length: float) -> Array:
    """LQR gain on z for a cart-pole with these parameters."""
    a, b = jacobians(cart_pole(cart, pole, length), np.zeros(4), np.zeros(1))
    return (lqr(*discretise(a, b, PERIOD), COST, EFFORT).K @ STATE)[0]


def exact_model() -> Array:
    """ARX coefficients with two lags of the linearized cart-pole, sampled exactly."""
    a, b = discretise(*jacobians(cartpole, np.zeros(4), np.zeros(1)), PERIOD)
    # x_(k-1) follows from y_(k-1) and y_k, and y_(k+1) follows from x_(k-1).
    seen = np.vstack([np.eye(4)[:2], a[:2]])
    older, newer = np.hsplit((a @ a)[:2] @ np.linalg.inv(seen), 2)
    return np.hstack([newer, older, b[:2], (a @ b)[:2] - newer @ b[:2]])


def model_gain(theta: Array) -> Array:
    """LQR gain on z for the ARX model with two lags."""
    a, b = np.zeros((5, 5)), np.zeros((5, 1))
    a[:2, :4], a[:2, 4], a[2:4, :2] = theta[:, :4], theta[:, 5], np.eye(2)
    b[:2, 0], b[4, 0] = theta[:, 4], 1.0
    return lqr(a, b, STATE.T @ COST @ STATE, EFFORT).K[0]


@dataclass(frozen=True)
class Run:
    xs: list[Array]
    y: Array  # measured position and angle
    u: Array


def probe(kind: str, size: float, steps: int) -> Array:
    """Sum of sinusoids with the root mean square size."""
    ws, t = PROBES[kind], PERIOD * np.arange(steps)
    total = np.zeros(steps)
    for w in ws:
        total += np.sin(w * t + w**2)  # the phases keep the peak of the sum low
    return size * np.sqrt(2 / max(len(ws), 1)) * total


def run(gain: Array, added: Array, noise: float, start: float, seed: int) -> Run:
    """Nonlinear cart-pole under u = -gain z + added. It ends when the pole lies flat."""
    stream, x = Noise(seed), np.array([0.0, start, 0.0, 0.0])
    xs: list[Array] = [x]
    us: list[float] = []
    ys = [x[:2] + stream.gaussians(noise * SENSOR)]
    for extra in added:
        z = np.concatenate([ys[-1], ys[-2] if us else ys[-1], us[-1:] or [0.0]])
        us.append(float(np.clip(extra - gain @ z, -LIMIT, LIMIT)))
        for _ in range(SPLIT):
            x = rk4(cartpole, x, np.array(us[-1:]), PERIOD / SPLIT)
        xs.append(x)
        ys.append(x[:2] + stream.gaussians(noise * SENSOR))
        if abs(x[1]) > np.pi / 2:
            break
    return Run(xs, np.array(ys), np.array(us))


def balances(found: Run, steps: int) -> bool:
    return len(found.u) == steps and float(np.max(np.abs(found.xs[-1]))) < 0.3


def swing(noise: float, seed: int) -> tuple[Array, Array]:
    """Positions of the cart-pole with hanging pole, and its force, in steps of FINE for 10 s."""
    t = FINE * np.arange(round(10 / FINE))
    force = 1.2 * (np.cos(2 * t) + np.cos(5 * t) + np.cos(9 * t))
    stream, x = Noise(seed), np.array([0.0, np.pi, 0.0, 0.0])
    y = [x[:2] + stream.gaussians(noise * SENSOR)]
    for push in force:
        x = rk4(cartpole, x, np.array([push]), FINE)
        y.append(x[:2] + stream.gaussians(noise * SENSOR))
    return np.array(y), force


def rigid_body(y: Array, u: Array, span: int) -> Array:
    """Cart mass, pole mass and length.

    The equations of motion are integrated over span samples. They then contain velocities, here
    central differences, but no accelerations.
    """
    p, angle = y[1:-1].T
    v, omega = (y[2:] - y[:-2]).T / (2 * FINE)
    s, c = np.sin(angle), np.cos(angle)

    def change(f: Array) -> Array:
        return f[span::span] - f[:-span:span]

    fall = (GRAVITY - v * omega) * s
    area = np.concatenate([[0.0], np.cumsum(FINE * (fall[1:] + fall[:-1]) / 2)])
    impulse = np.concatenate([[0.0], np.cumsum(FINE * u[1:-1])])
    rows = np.column_stack([change(v), change(omega * c)])
    total, moment = least_squares(rows, change(impulse))
    length = least_squares(change(omega)[:, None], change(area) - change(v * c))[0]
    return np.array([total - moment / length, moment / length, length])
