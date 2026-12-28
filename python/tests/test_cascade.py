"""Planar multirotor, feedforward with two degrees of freedom, and the position-attitude cascade."""

from dataclasses import replace

import numpy as np
import pytest

from copt.control import cascade, plants
from copt.control.cascade import Setting

HOVER = np.full(2, plants.GRAVITY / 2)


def test_multirotor_hovers_and_its_linearization_is_two_double_integrators_in_series() -> None:
    f = plants.planar_multirotor
    np.testing.assert_allclose(f(np.zeros(6), HOVER), 0, atol=1e-12)
    a, b = plants.jacobians(f, np.zeros(6), HOVER)
    # Pitch accelerates the vehicle sideways with g, and only the thrust difference turns it.
    expected = np.zeros((6, 6))
    expected[:3, 3:] = np.eye(3)
    expected[3, 2] = plants.GRAVITY
    np.testing.assert_allclose(a, expected, atol=1e-6)
    turn = plants.ARM / plants.INERTIA
    np.testing.assert_allclose(b[3:], np.array([[0, 0], [1, 1], [turn, -turn]]), atol=1e-6)


def test_multirotor_conserves_momentum_along_its_disc_and_gains_energy_from_the_rotors() -> None:
    rng = np.random.default_rng(0)
    mass, inertia, arm = 1.3, 0.02, 0.25
    f = plants.multirotor(mass, inertia, arm)
    for _ in range(5):
        x, u = rng.normal(size=6), rng.uniform(0, 8, 2)
        dx = f(x, u)
        s, c = np.sin(x[2]), np.cos(x[2])
        # No force acts along the body x axis except gravity.
        assert dx[3] * c - (dx[4] + plants.GRAVITY) * s == pytest.approx(0, abs=1e-12)
        power = mass * (x[3:5] @ dx[3:5] + plants.GRAVITY * x[4]) + inertia * x[5] * dx[5]
        ends = [x[3] * s + x[4] * c + side * arm * x[5] for side in (1, -1)]
        assert power == pytest.approx(u @ ends)


@pytest.mark.parametrize("kind", ["model", "path"])
def test_reference_derivatives_are_consistent(kind: str) -> None:
    h = 1e-5
    for t in (0.3, 1.1, 2.7):
        before, now, after = (cascade.reference(kind, t + s) for s in (-h, 0, h))
        for k in (0, 1):
            np.testing.assert_allclose((after[k] - before[k]) / (2 * h), now[k + 1], atol=1e-6)


def test_inner_loop_must_be_faster_by_the_sum_of_the_damping_ratios() -> None:
    # Without motor lag: stable iff inner / outer > a / b + b / a for the damping ratios a and b.
    for a, b in ((0.7, 0.7), (1.0, 0.7), (0.5, 1.0)):
        limit = a / b + b / a
        for factor, expected in ((0.99, False), (1.01, True)):
            r = factor * limit
            free = np.convolve([1, 2 * a * r, r * r], [1, 0, 0])
            roots = np.roots(np.polyadd(free, r * r * np.array([2 * b, 1])))
            assert (max(roots.real) < 0) == expected


def test_motor_lag_bounds_the_inner_bandwidth_from_above() -> None:
    # The inner loop alone, lag s^3 + s^2 + 2 z w s + w^2, is stable iff w < 2 z / lag = 28 rad/s.
    for inner in (27.9, 28.1):
        poles = np.roots(cascade.attitude(Setting(1, inner)))
        assert (max(poles.real) < 0) == (inner < 28)
    assert [cascade.stable(Setting(2, i)) for i in (4.0, 4.1, 25.9, 26.0)] == [
        False, True, True, False]


def test_characteristic_polynomial_belongs_to_the_simulated_plant() -> None:
    k = Setting(2, 8, integral=True, mass=1.0)
    f = cascade.lagged(k)
    kp, ki, kd = cascade.gains(k)

    def closed(x: np.ndarray, _: np.ndarray) -> np.ndarray:
        # Horizontal motion about hover, with the integral of the error as the last state.
        tilt = (-kp * x[0] - kd * x[3] + x[8]) / plants.GRAVITY
        torque = plants.INERTIA * (
            k.inner**2 * (tilt - x[2]) - 2 * cascade.DAMPING * k.inner * x[5])
        u = HOVER + np.array([1, -1]) * torque / (2 * plants.ARM)
        return np.append(f(x[:8], u), -ki * x[0])

    x = np.zeros(9)
    x[6:8] = HOVER
    a, _ = plants.jacobians(closed, x, np.zeros(1))
    for p in np.roots(cascade.characteristic(k)):
        assert min(abs(np.linalg.eigvals(a) - p)) < 1e-4


def test_feedforward_leaves_only_the_error_of_the_inner_loop() -> None:
    k = Setting(2, 10)
    for w in (0.3, 1.5):
        inner = cascade.angle(k, w)
        ratio = cascade.error_ratio(k, w) / cascade.error_ratio(replace(k, forward=False), w)
        assert ratio == pytest.approx(abs(1 - inner))
    # The nonlinear simulation agrees with the linear prediction for small amplitudes of pitch.
    flight = cascade.simulate(k, "path", 20)
    late = (flight.targets - flight.xs[:, :2])[-1000:, 0]
    assert max(abs(late)) == pytest.approx(1.5 * cascade.error_ratio(k, 1.5), rel=0.12)


def test_phase_margin_reaches_zero_at_the_limit_of_stability() -> None:
    assert abs(cascade.margins(Setting(2, 4.03)).phase) < 0.02
    assert cascade.margins(Setting(2, 10)).phase == pytest.approx(np.radians(40.4), abs=1e-2)


def test_integral_action_removes_the_offset_of_a_constant_force() -> None:
    wind = Setting(2, 10, wind=1.0)
    offset = cascade.simulate(wind, "model", 15).xs[-1]
    assert offset[0] - cascade.DISTANCE == pytest.approx(1 / 4, abs=1e-3)  # wind / (m outer^2)
    held = cascade.simulate(replace(wind, integral=True), "model", 25).xs[-1]
    assert held[0] == pytest.approx(cascade.DISTANCE, abs=1e-3)
    assert held[2] == pytest.approx(-np.arctan(1 / plants.GRAVITY), abs=1e-3)


def test_unstable_cascade_ends_the_run_early() -> None:
    flight = cascade.simulate(Setting(2, 29), "step", 10)
    assert len(flight.xs) < 10 / cascade.STEP
    assert np.all(np.isfinite(flight.xs))


def test_internal_model_rejects_a_sinusoid_for_every_mass() -> None:
    # C(s) = 4 s + 6 + (s - 8) / (s^2 + 4) on the altitude plant with lag 0.05 s.
    model = np.array([1.0, 0, 4.0])
    for mass in (1.0, 1.3):
        free = np.convolve(mass * np.array([0.05, 1, 0, 0]), model)
        closed = np.polyadd(free, np.polyadd(np.convolve([4, 6], model), [1, -8]))
        assert max(np.roots(closed).real) < -0.29
        plain = np.polyadd(mass * np.array([0.05, 1, 0, 0]), [4, 6])
        s = 2j
        assert abs(np.polyval(np.convolve([0.05, 1], model), s) / np.polyval(closed, s)) < 1e-12
        without = abs((0.05 * s + 1) / np.polyval(plain, s))
        assert without == pytest.approx({1.0: 0.128, 1.3: 0.134}[mass], abs=1e-3)


def test_right_half_plane_zero_bounds_the_squared_error_of_a_step() -> None:
    z = np.sqrt(plants.GRAVITY / 0.3)
    t = np.linspace(0, 6, 200001)
    # A step response with the zero z satisfies: integral of e(t) exp(-z t) = 1 / z.
    for error in (2 * np.exp(-z * t), 3 * np.exp(-2 * z * t)):
        assert np.trapezoid(error * np.exp(-z * t), t) == pytest.approx(1 / z, rel=1e-5)
        assert np.trapezoid(error**2, t) >= 2 / z * (1 - 1e-6)
    assert np.trapezoid(4 * np.exp(-2 * z * t), t) == pytest.approx(2 / z, rel=1e-5)
