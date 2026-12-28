"""Sampling, hold, delay, quantization and prediction in the altitude loop."""

import numpy as np
import pytest

from copt.control import digital, margins, poles
from copt.control.digital import STEP, Digital


def test_alias_has_the_same_samples_and_lies_below_the_nyquist_frequency() -> None:
    period = 0.02
    n = np.arange(50)
    for hertz in (3.0, 26.0, 50.5, 60.0, 99.0, 130.0):
        w = 2 * np.pi * hertz
        low = digital.alias(w, period)
        assert 0 <= low <= np.pi / period + 1e-9
        np.testing.assert_allclose(np.cos(w * n * period), np.cos(low * n * period), atol=1e-9)
    assert digital.alias(2 * np.pi * 50.5, period) == pytest.approx(np.pi)


def test_quantizer_error_is_at_most_half_a_step() -> None:
    z = np.linspace(-1, 1, 997)
    read = np.array([digital.quantize(v, 0.05) for v in z])
    assert max(abs(read - z)) <= 0.025 + 1e-12
    assert digital.quantize(0.123, 0.0) == 0.123
    # Uniformly distributed errors have the variance q^2 / 12.
    assert np.var(read - z) == pytest.approx(0.05**2 / 12, rel=0.02)


def test_transition_matrix_reproduces_the_simulation() -> None:
    for predictor in ("none", "smith", "state"):
        d = Digital(0.03, 0.11, 0.0, 0.0, predictor, 0.17)
        a = digital.transition(d)
        x = np.zeros(10 + digital.memory(d))
        x[0] = 1.0
        keep = {"none": [0, 1, 2, 3], "state": [0, 1, 2, 3, 9], "smith": list(range(10))}[predictor]
        y = np.append(x[keep], x[10:])
        for _ in range(20):
            x, y = digital.advance(d, x, 0.0, 0.0, 0.0)[0], a @ y
        np.testing.assert_allclose(y[:3], x[:3], atol=1e-10)


def test_longest_period_follows_the_delay_rule() -> None:
    # Hold and difference quotient together act like a delay of about one period.
    room = margins.margins(poles.Loop(digital.KP, 0, digital.KD), 0.0).delay
    for delay in (0.05, 0.15):
        for period, stable in ((room - delay - 0.01, True), (room - delay + 0.01, False)):
            n = digital.steps(period)
            assert (poles.radius(digital.transition(Digital(n * STEP, delay))) < 1) == stable


def test_limit_cycle_stays_within_the_bound() -> None:
    d = Digital(0.02, 0.05, 0.01)
    error = np.array(digital.simulate(d, 1.0, 0.0, 20).heights[-2000:]) - 1
    assert 0.002 < max(abs(error)) <= 0.005 * digital.error_gain(d)
    exact = digital.simulate(Digital(0.02, 0.05), 1.0, 0.0, 20).heights[-1]
    assert exact == pytest.approx(1, abs=1e-6)


def test_scalar_limit_cycle_of_a_quantized_measurement() -> None:
    # x+ = a x - a q round(x / q) stays bounded and does not converge to zero for a = 1.5.
    a, q, x, seen = 1.5, 1.0, 0.1, []
    for _ in range(400):
        x = a * x - a * digital.quantize(x, q)
        seen.append(x)
    assert max(np.abs(seen)) <= a * q / 2
    assert max(np.abs(seen[-50:])) > q / 3


def test_vibration_above_the_nyquist_frequency_becomes_a_slow_motion() -> None:
    def swing(period: float) -> float:
        run = digital.simulate(Digital(period, 0.05, 0.0, 50.5), 1.0, 0.0, 20)
        return float(max(abs(np.array(run.heights[-1000:]) - 1)))

    assert swing(0.02) > 0.025
    assert swing(0.01) < 1e-4


def test_smith_predictor_moves_the_delay_out_of_the_loop() -> None:
    late = Digital(0.02, 0.2, 0.0, 0.0, "smith", 0.2)
    delayed = np.array(digital.simulate(late, 1.0, 0.0, 6).heights)
    free = np.array(digital.simulate(Digital(0.02), 1.0, 0.0, 6).heights)
    shift = digital.steps(0.2)
    np.testing.assert_allclose(delayed[shift:], free[:-shift], atol=1e-9)


def test_state_predictor_with_the_exact_delay_has_the_poles_of_the_undelayed_loop() -> None:
    d = Digital(0.02, 0.2, 0.0, 0.0, "state", 0.2)
    assert poles.radius(digital.transition(d)) < 0.95
    # A constant load is not part of the model: the offset grows but stays finite.
    ends = [digital.simulate(Digital(0.02, 0.2, 0.0, 0.0, p, 0.2), 0.0, digital.LOAD, t).heights[-1]
            for p in ("state", "smith") for t in (15, 30)]
    assert ends[0] == pytest.approx(ends[1], abs=1e-3)
    assert ends[3] < ends[2] - 2.5  # the Smith predictor drifts with an integrating plant


def test_smith_drift_rate() -> None:
    # The drift is d T / m: the model misses the speed that the load adds during the delay.
    run = digital.simulate(Digital(0.02, 0.2, 0.0, 0.0, "smith", 0.2), 0.0, digital.LOAD, 30)
    speed = (run.heights[-1] - run.heights[-1001]) / (1000 * STEP)
    assert speed == pytest.approx(-0.2, abs=1e-3)


def test_unstable_loop_ends_the_run() -> None:
    run = digital.simulate(Digital(0.05, 0.4), 1.0, 0.0, 60)
    assert len(run.heights) < digital.steps(60)


def test_emulated_compensators() -> None:
    w, period = 4.0, 0.05
    exact = complex((1 + 1j * w) / (1 + 1j * w / 16))
    # Tustin's rule evaluates C at the frequency (2 / h) tan(w h / 2).
    warped = 2 / period * np.tan(w * period / 2)
    found = digital.respond(digital.emulate(0.5, 1, 16, period), w, period)
    assert found == pytest.approx(complex((1 + 1j * warped) / (1 + 1j * warped / 16)))
    for theta in (0.0, 0.5, 1.0):
        fine = digital.respond(digital.emulate(theta, 1, 16, 1e-5), w, 1e-5)
        assert abs(fine - exact) < 1e-3
    # The forward difference maps the stable pole -16 to 1 - 16 h, outside the circle for h = 0.2.
    assert digital.emulate(0.0, 1, 16, 0.2)[2] == pytest.approx(2.2)
    assert abs(digital.emulate(1.0, 1, 16, 0.2)[2]) < 1
