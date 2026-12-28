import math

import numpy as np
import pytest

from copt.control import dissipativity, feedback_linearization, sliding
from copt.control.plants import GRAVITY, LENGTH, cartpole, pendulum, rk4
from copt.control.sliding import Setting
from copt.control.stability import Feedback
from copt.types import Array

FREE = Feedback(20, 5, math.inf)
KINDS = ("constant", "sine", "noise", "along")


@pytest.mark.parametrize("kind", KINDS)
@pytest.mark.parametrize("limit", [math.inf, 15])
def test_stored_energy_is_supplied_minus_dissipated(kind: str, limit: float) -> None:
    k = Feedback(20, 5, limit)
    rows, _ = dissipativity.simulate(k, kind, 8, np.array([0.5, 1.0]), 500)
    energy = np.array([dissipativity.stored(k, x) for x in rows])
    assert np.allclose(energy - energy[0], rows[:, 2] - rows[:, 3], atol=1e-3)


@pytest.mark.parametrize("gains", [(12, 1), (20, 5), (20, 1), (40, 12)])
def test_derivative_of_the_storage_function_satisfies_the_inequality(
    gains: tuple[float, float],
) -> None:
    k = Feedback(*gains, math.inf)
    b = dissipativity.bound(k)
    stream = np.random.default_rng(1)
    for theta, omega, w in stream.uniform([-9, -20, -30], [9, 20, 30], (500, 3)):
        x = np.array([theta, omega])
        way = pendulum(x, k(x) + w)
        slope = (b.size(k, x + 1e-6 * way) ** 2 - b.size(k, x - 1e-6 * way) ** 2) / 4e-6
        root = b.size(k, x)
        assert abs(theta) <= b.reach * root + 1e-9
        assert slope <= -b.rate * root**2 + root * abs(w) + 1e-4 * (1 + root**2)


@pytest.mark.parametrize("kind", KINDS)
@pytest.mark.parametrize("gains", [(12, 1), (20, 5), (40, 2)])
def test_angle_stays_below_the_bound(kind: str, gains: tuple[float, float]) -> None:
    k, start = Feedback(*gains, math.inf), np.array([0.6, -1.0])
    b = dissipativity.bound(k)
    rows, ws = dissipativity.simulate(k, kind, 5, start, 1000)
    first = b.size(k, start)
    assert max(map(abs, ws)) <= 5
    for n, x in enumerate(rows):
        assert abs(x[0]) <= b.angle(first, 5, n * dissipativity.DT) + 1e-9


def test_bound_needs_a_gain_above_gravity() -> None:
    with pytest.raises(ValueError, match="kp > g"):
        dissipativity.bound(Feedback(9, 5, math.inf))


def test_worked_example_of_the_bound() -> None:
    b = dissipativity.bound(FREE)
    assert (b.rate, b.reach) == pytest.approx((0.7266, 0.2466), abs=1e-4)


def test_cascade_of_two_stable_systems_escapes_in_finite_time() -> None:
    def cascade(x: Array, _: Array) -> Array:
        return np.array([-x[0] + x[0] ** 2 * x[1], -x[1]])

    for first, bounded in ((0.9, True), (1.1, False)):
        x = np.array([first, 2.0])
        for _ in range(4000):
            x = rk4(cascade, x, np.zeros(1), 1e-3)
            if abs(x[0]) > 1e3:
                break
        assert (abs(x[0]) < 1) == bounded


def field(x: Array) -> Array:
    return cartpole(x, np.zeros(1))


def direction(x: Array) -> Array:
    return cartpole(x, np.ones(1)) - field(x)


def test_relative_degree_of_the_cart_pole_outputs() -> None:
    x = np.array([0.1, 0.4, -0.2, 0.7])
    lie = feedback_linearization.lie
    for i in (0, 1):
        def h(z: Array, i: int = i) -> float:
            return float(z[i])

        assert lie(h, direction)(x) == pytest.approx(0, abs=1e-9)
        assert abs(lie(lie(h, field), direction)(x)) > 0.5
    for i in (0, 1):
        def eta(z: Array, i: int = i) -> float:
            return float(feedback_linearization.internal(z)[i])

        assert lie(eta, direction)(x) == pytest.approx(0, abs=1e-7)
    second = lie(lambda z: float(feedback_linearization.internal(z)[1]), field)(x)
    s, c = math.sin(x[1]), math.cos(x[1])
    assert second == pytest.approx(GRAVITY * s / c + LENGTH * x[3] ** 2 * s / c**2, rel=1e-6)


@pytest.mark.parametrize("output", ["p", "theta"])
def test_force_assigns_the_acceleration_of_the_output(output: str) -> None:
    x = np.array([0.1, 0.4, -0.2, 0.7])
    u = feedback_linearization.force(x, 1.7, output)
    assert cartpole(x, np.array([u]))[2 if output == "p" else 3] == pytest.approx(1.7)


def test_exact_model_gives_the_linear_response() -> None:
    rows = feedback_linearization.hold(1.0, 0.8, 9, True, 0.0, 200)
    t = np.arange(201) * feedback_linearization.DT
    linear = 0.8 * (1 - (1 + 3 * t) * np.exp(-3 * t))
    assert np.allclose(rows[:, 0], linear, atol=0.01)


@pytest.mark.parametrize("mass", [0.5, 1.3, 2.0])
@pytest.mark.parametrize("target", [0.8, -0.5])
def test_resting_angle_matches_the_simulation(mass: float, target: float) -> None:
    for cancel in (True, False):
        end = feedback_linearization.resting(mass, target, 12, cancel)
        rows = feedback_linearization.hold(mass, target, 12, cancel, 0.0, 3000)
        assert rows[-1, 0] == pytest.approx(end, abs=1e-3)


def test_mass_limit_of_the_cancellation() -> None:
    limit = 1 + 4 / GRAVITY  # kp = 4
    below = feedback_linearization.resting(0.98 * limit, 0.0, 4, True)
    above = feedback_linearization.resting(1.02 * limit, 0.0, 4, True)
    assert below == pytest.approx(0, abs=1e-6)
    assert above > 0.2
    # With three times the mass the pendulum swings past the hanging position.
    assert len(feedback_linearization.hold(3.0, 0.8, 4, True, 0.1, 1500)) < 1500


def test_internal_dynamics_of_both_outputs() -> None:
    tilted = np.array([0.0, 0.1, 0.0, 0.0])
    fallen, _ = feedback_linearization.drive("p", tilted, 9, 600)
    assert len(fallen) < 100 and abs(fallen[-1][0]) < 0.01
    xs, _ = feedback_linearization.drive("theta", tilted, 9, 600)
    # For small angles the final speed is g times the integral of 0.1 (1 + 3t) exp(-3t).
    assert abs(xs[-1][1]) < 1e-5 and xs[-1][2] == pytest.approx(GRAVITY * 0.2 / 3, rel=0.03)
    balanced, _ = feedback_linearization.drive("lqr", tilted, 9, 600)
    assert np.allclose(balanced[-1], 0, atol=2e-3)


def late(c: Setting) -> sliding.Summary:
    xs, us = sliding.simulate(c, np.array([0.8, 0.0]), 4)
    return sliding.summary(c, xs, us, 2)


def test_surface_is_reached_within_the_bound() -> None:
    c = Setting("sign", 0.001)
    xs, _ = sliding.simulate(c, np.array([0.8, 0.0]), 1.5)
    s = np.array([sliding.surface(c.slope, x) for x in xs])
    reached = float(np.argmax(s <= 0)) * c.period
    assert 2.4 / 8 <= reached <= 2.4 / 2
    after = xs[round(reached / c.period):, 0]
    t = np.arange(len(after)) * c.period
    assert np.allclose(after, after[0] * np.exp(-3 * t), atol=0.005)


def test_accuracy_is_first_order_and_second_order_in_the_period() -> None:
    ratio = [late(Setting(law, 0.008)).surface / late(Setting(law, 0.002)).surface
             for law in ("sign", "twisting")]
    assert 3 < ratio[0] < 5 and 10 < ratio[1] < 25


def test_boundary_layer_bounds_and_sampling_limit() -> None:
    c = Setting("layer", 0.01)
    assert late(c).surface <= c.layer * c.load / c.gain + 1e-6
    assert late(c).angle <= c.layer * c.load / c.gain / c.slope + 1e-6
    # The sampled layer is stable for gain * period < 2 * layer.
    assert late(Setting("layer", 0.01, layer=0.03)).switching < 20
    assert late(Setting("layer", 0.01, layer=0.02)).switching > 200


def test_load_above_the_gain_leaves_the_surface() -> None:
    assert late(Setting("sign", 0.002, load=8)).surface > 1
    assert late(Setting("twisting", 0.002)).surface < 1e-3
    assert late(Setting("twisting", 0.002, lag=0.05)).surface > 0.05


def test_lyapunov_matrix_of_super_twisting() -> None:
    p = np.array([[6.0, -1.0], [-1.0, 2.0]])
    assert np.linalg.eigvalsh(p)[0] > 0
    for kappa in np.linspace(1, 3, 21):
        a = np.array([[-2.0, 1.0], [-2 * kappa, 0.0]])
        assert np.linalg.eigvalsh(a.T @ p + p @ a)[-1] <= -0.596
