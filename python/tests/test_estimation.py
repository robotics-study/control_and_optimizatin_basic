import numpy as np
import pytest

from copt.control import kalman, observer, plants
from copt.control.kalman import Belief
from copt.control.lqr import lqr
from copt.control.observer import Setup
from copt.noise import Noise
from copt.types import Array

C = np.eye(4)[:2]


@pytest.mark.parametrize("pole", [0.4, 0.8, 0.95])
def test_observer_gains_place_every_error_pole(pole: float) -> None:
    a, _ = observer.model()
    full = a - observer.full_order(a, pole) @ C
    assert np.allclose(np.poly(full), np.poly([pole] * 4), atol=1e-10)
    reduced = a[2:, 2:] - observer.reduced_order(a, pole) @ a[:2, 2:]
    assert np.allclose(reduced, pole * np.eye(2), atol=1e-10)


def test_closed_loop_poles_are_those_of_feedback_and_observer() -> None:
    a, b = observer.model()
    k = observer.feedback(a, b, False)[:, :4]
    gain = observer.full_order(a, 0.8)
    joint = np.block([[a, -b @ k], [gain @ C, a - b @ k - gain @ C]])
    separate = np.polymul(np.poly(a - b @ k), np.poly(a - gain @ C))
    assert np.allclose(np.poly(joint), separate, atol=1e-10)


@pytest.mark.parametrize("source", ["state", "full", "reduced"])
def test_output_feedback_balances_the_nonlinear_plant(source: str) -> None:
    run = observer.simulate(Setup(source, 10.0, noise=0.0), np.array([0, 0.3, 0, 0]), 600)
    assert np.allclose(run.xs[-1], 0, atol=1e-4)
    assert np.allclose(run.estimates[-1], 0, atol=1e-4)


def test_unstabilised_start_ends_the_run() -> None:
    run = observer.simulate(Setup("full", 10.0, noise=0.0), np.array([0, 1.4, 0, 0]), 600)
    assert len(run.us) < 600 and len(run.xs) == len(run.estimates) == len(run.us) + 1


def test_estimation_error_has_the_predicted_covariance() -> None:
    a, _ = observer.model()
    gain = observer.full_order(a, float(np.exp(-20 * observer.PERIOD)))
    expected = observer.spread(a - gain @ C, gain @ np.diag(observer.SENSOR**2) @ gain.T)
    run = observer.simulate(Setup("full", 20.0), np.zeros(4), 6000)
    error = np.array(run.xs[200:]) - np.array(run.estimates[200:])
    assert np.allclose(error.std(axis=0), np.sqrt(np.diag(expected)), rtol=0.08)


def test_integral_action_removes_the_effect_of_an_unknown_force() -> None:
    a, b = observer.model()
    k = observer.feedback(a, b, False)[:, :4]
    ends = [
        observer.simulate(Setup("full", 10, 0.0, 1.0, integral), np.zeros(4), 1500)
        for integral in (False, True)
    ]
    # Without integral action the estimate and the state settle where both models are in balance.
    gain = observer.full_order(a, float(np.exp(-10 * observer.PERIOD)))
    joint = np.block([[a, -b @ k], [gain @ C, a - b @ k - gain @ C]])
    rest = np.linalg.solve(np.eye(8) - joint, np.concatenate([b[:, 0], np.zeros(4)]))
    assert np.allclose(ends[0].xs[-1], rest[:4], atol=2e-2)
    assert abs(rest[0]) > 1
    assert ends[1].xs[-1][0] == pytest.approx(0, abs=1e-6)
    assert np.allclose(ends[1].estimates[-1][1], rest[5], atol=1e-6)  # the bias remains


def linear_case() -> tuple[Array, Array, Array, Array]:
    a, _ = observer.model()
    return a, C, np.diag([1e-6, 1e-6, 1e-4, 4e-4]), np.diag(observer.SENSOR**2)


def test_filter_equals_batch_least_squares() -> None:
    a, c, w, v = linear_case()
    stream = Noise(4)
    steps, first = 6, Belief(np.array([0.1, -0.1, 0.2, 0.0]), np.diag([0.04, 0.01, 0.09, 0.16]))
    ys = [stream.gaussians(np.array([0.1, 0.1])) for _ in range(steps)]
    belief, _ = kalman.update(first, c, v, ys[0])
    for y in ys[1:]:
        belief, _ = kalman.update(kalman.predict(belief, a @ belief.x, a, w), c, v, y)
    # Residuals of the prior, the dynamics and the measurements, divided by their deviations.
    n, rows, right = 4, [], []

    def block(index: int, value: Array) -> Array:
        out = np.zeros((len(value), n * steps))
        out[:, n * index:n * (index + 1)] = value
        return out

    rows.append(block(0, np.diag(1 / np.sqrt(np.diag(first.P)))))
    right.append(first.x / np.sqrt(np.diag(first.P)))
    for k in range(steps):
        rows.append(block(k, np.diag(1 / observer.SENSOR) @ c))
        right.append(ys[k] / observer.SENSOR)
        if k:
            root = np.diag(1 / np.sqrt(np.diag(w)))
            rows.append(block(k, root) - block(k - 1, root @ a))
            right.append(np.zeros(n))
    tall = np.vstack(rows)
    whole = np.linalg.lstsq(tall, np.concatenate(right), rcond=None)[0]
    assert np.allclose(whole[-n:], belief.x, atol=1e-8)
    assert np.allclose(np.linalg.inv(tall.T @ tall)[-n:, -n:], belief.P, rtol=1e-6, atol=1e-12)


def test_covariance_converges_to_the_dual_riccati_solution() -> None:
    a, c, w, v = linear_case()
    belief = Belief(np.zeros(4), np.eye(4))
    for _ in range(600):
        belief, _ = kalman.update(kalman.predict(belief, a @ belief.x, a, w), c, v, np.zeros(2))
    gain, p = kalman.steady(a, c, w, v)
    assert np.allclose(kalman.predict(belief, belief.x, a, w).P, p, rtol=1e-7)
    assert np.allclose(lqr(a.T, c.T, w, v).K.T, a @ gain)
    # No other observer gain has a smaller error covariance.
    for pole in (0.7, 0.8, 0.9):
        other = observer.full_order(a, pole)
        spread = observer.spread(a - other @ c, w + other @ v @ other.T)
        assert np.min(np.linalg.eigvalsh(spread - p)) > -1e-12


def test_joseph_form_survives_a_precise_sensor() -> None:
    one = np.eye(1)
    belief, _ = kalman.update(Belief(np.zeros(1), one), one, 1e-17 * one, np.zeros(1))
    assert belief.P[0, 0] == pytest.approx(1e-17)
    gain = 1 / (1 + 1e-17)
    assert (1 - gain) * 1.0 == 0.0  # the short form loses the variance


def test_scalar_filter_follows_the_worked_example() -> None:
    one = np.eye(1)
    belief, ratio = kalman.update(Belief(np.zeros(1), 4 * one), one, one, np.array([5.0]))
    assert (belief.x[0], belief.P[0, 0], ratio) == pytest.approx((4, 0.8, 5))
    belief = kalman.predict(belief, belief.x, one, 0.2 * one)
    belief, ratio = kalman.update(belief, one, one, np.array([3.0]))
    assert (belief.x[0], belief.P[0, 0], ratio) == pytest.approx((3.5, 0.5, 0.5))


def test_extended_filter_is_exact_on_a_linear_model() -> None:
    a, _ = observer.model()
    stream = Noise(8)
    ys = [stream.gaussians(np.array([0.01])) for _ in range(5)]
    w, v = np.diag([0, 0, 1e-4, 1e-4]), np.array([[1e-4]])
    first = Belief(np.zeros(4), np.eye(4))
    beliefs, _ = kalman.extended(lambda x, u: a @ x, first, [np.zeros(1)] * 4, ys, w, v)
    belief, _ = kalman.update(first, kalman.POSITION, v, ys[0])
    for y in ys[1:]:
        moved = kalman.predict(belief, a @ belief.x, a, w)
        belief, _ = kalman.update(moved, kalman.POSITION, v, y)
    assert np.allclose(beliefs[-1].x, belief.x) and np.allclose(beliefs[-1].P, belief.P)


def test_extended_filter_diverges_from_a_wrong_first_angle() -> None:
    good = kalman.swing(1.5, 0.4, 0.1, 1.0, 300, 2)
    bad = kalman.swing(1.5, 1.2, 0.1, 1.0, 300, 2)
    sigma = [np.sqrt(run.beliefs[-1].P[1, 1]) for run in (good, bad)]
    errors = [np.sqrt(np.mean(kalman.angle_error(run)[-100:] ** 2)) for run in (good, bad)]
    assert errors[0] < 2 * sigma[0]
    assert errors[1] > 10 * sigma[1]
    # A consistent filter has a normalized innovation squared of one on average.
    assert np.mean(good.ratios[-100:]) < 1.5 < 4 < np.mean(bad.ratios[-100:])


def test_angle_error_is_wrapped() -> None:
    def belief(angle: float) -> Belief:
        return Belief(np.array([0, angle, 0, 0]), np.eye(4))

    run = kalman.Swing([np.zeros(4)] * 3, [belief(v) for v in (0.5, 2 * np.pi - 0.5, np.pi)], [])
    assert np.allclose(kalman.angle_error(run), [0.5, -0.5, np.pi])


def test_free_fall_keeps_the_horizontal_momentum() -> None:
    x = np.array([0.0, 1.5, 0.0, 0.0])
    for _ in range(200):
        x = kalman.step(x, np.zeros(1))
    total = plants.CART + plants.POLE
    momentum = total * x[2] + plants.POLE * plants.LENGTH * np.cos(x[1]) * x[3]
    assert momentum == pytest.approx(0, abs=1e-6)
