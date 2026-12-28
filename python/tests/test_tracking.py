import numpy as np
import pytest

from copt.control import tracking
from copt.control.lqr import discretise, lqr
from copt.control.tracking import Tracker


@pytest.fixture(scope="module")
def tracker() -> Tracker:
    return tracking.tracker(tracking.planned())


def test_constant_matrices_give_the_lqr_gain() -> None:
    a, b = np.array([[1.0, 0.1], [0.2, 1.1]]), np.array([[0.0], [0.1]])
    q, r = np.eye(2), np.eye(1)
    regulator = lqr(a, b, q, r)
    gains, costs = tracking.tvlqr([(a, b)] * 400, q, r, 5 * q)
    assert np.allclose(gains[0], regulator.K) and np.allclose(costs[0], regulator.P)


def test_worked_example_without_input_at_one_step() -> None:
    one = np.eye(1)
    steps = [(2 * one, b * one) for b in (1.0, 0.0, 1.0)]
    gains, costs = tracking.tvlqr(steps, one, one, one)
    assert np.allclose(np.ravel(gains), [13 / 7, 0, 1])
    assert np.allclose(np.ravel(costs), [33 / 7, 13, 3, 1])


def test_recursion_approaches_the_differential_riccati_equation() -> None:
    # x' = u with cost q x^2 + r u^2 has S(t) = sqrt(q r) tanh(sqrt(q / r) (T - t)).
    q, r, dt = 4.0, 0.25, 1e-3
    a, b = discretise(np.zeros((1, 1)), np.eye(1), dt)
    _, costs = tracking.tvlqr([(a, b)] * 500, q * dt * np.eye(1), r * dt * np.eye(1),
                              np.zeros((1, 1)))
    assert costs[0][0, 0] == pytest.approx(np.tanh(4 * 0.5), rel=2e-3)


def test_cost_matrix_is_the_cost_of_the_linearised_loop(tracker: Tracker) -> None:
    steps = [
        tracking.jacobians(tracker.task.step, x, u)
        for x, u in zip(tracker.xs[:75], tracker.us, strict=False)
    ]
    x = start = np.array([0.1, -0.2, 0.3, 0.1])
    cost = 0.0
    for (a, b), gain in zip(steps, tracker.varying, strict=False):
        u = -gain @ x
        cost += float(x @ tracking.Q @ x + u @ tracking.R @ u)
        x = a @ x + b @ u
    assert cost + x @ tracker.costs[75] @ x == pytest.approx(start @ tracker.costs[0] @ start)


def test_only_the_time_varying_gain_survives_an_early_push(tracker: Tracker) -> None:
    push = np.array([0.0, 0.0, 1.0, 0.0])
    ends = {m: tracking.follow(tracker, m, push, 15) for m in ("open", "fixed", "varying")}
    good = {mode: tracking.reaches(tracker, xs) for mode, xs in ends.items()}
    assert good == {"open": False, "fixed": False, "varying": True}


def test_cost_to_go_decreases_after_a_small_push(tracker: Tracker) -> None:
    xs = tracking.follow(tracker, "varying", np.array([0, 0, 0.05, 0]), 10)
    gaps = [x - w for x, w in zip(xs, tracker.xs, strict=True)]
    values = [float(g @ s @ g) for g, s in zip(gaps, tracker.costs, strict=True)]
    assert np.max(np.diff(values[11:75])) < 0
    # The reference then jumps from the last planned state to the goal, 0.008 away.
    assert np.max(np.diff(values[75:])) < 0 and values[-1] < 1e-4 * values[11]


def test_friction_leaves_a_bounded_deviation(tracker: Tracker) -> None:
    assert tracking.reaches(tracker, tracking.follow(tracker, "varying", np.zeros(4), 0, 1.0))
    assert not tracking.reaches(tracker, tracking.follow(tracker, "open", np.zeros(4), 0, 1.0))
