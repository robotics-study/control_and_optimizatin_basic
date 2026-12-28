from functools import partial

import numpy as np
import pytest

from copt import certificates, legged, measure, trajectories


@pytest.mark.parametrize("table", [
    t for t in measure.TABLES
    if t not in (measure.balancing, certificates.lost_starts, *legged.SLOW, *trajectories.SLOW)
])
def test_tables_print(
    table: measure.Callable[[], None], capsys: pytest.CaptureFixture[str]
) -> None:
    measure.main([table.__name__])
    assert len(capsys.readouterr().out.splitlines()) >= 3


def test_balancing_reports_every_horizon(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(measure, "ANGLES", [0.0])
    monkeypatch.setattr(measure, "RATES", [0.0])
    assert measure.recoveries(0).startswith("saturated LQR | 0.6 | 1 | 1")
    assert measure.recoveries(5).startswith("5 | 0.6 | 1 | 1")
    measure.balancing()
    assert len(capsys.readouterr().out.splitlines()) == 10


def test_partial_fractions_match_the_closed_form() -> None:
    times = np.linspace(0, 5, 51)
    # (1 - s) / ((s + 1)(s + 2)) starts in the wrong direction.
    y = measure.step_response([-1, 1], [1, 3, 2], times)
    assert np.allclose(y, 0.5 - 2 * np.exp(-times) + 1.5 * np.exp(-2 * times))


def test_sensitivity_integral_equals_the_unstable_poles() -> None:
    # A stabilizing PD loop around the inverted pendulum with motor lag: one pole at sqrt(g).
    top, bottom = np.array([4, 14.81]), np.array([0.05, 1, -0.4905, -9.81])
    _, area = measure.sensitivity(partial(measure.ratio, top, bottom))
    assert area == pytest.approx(np.pi * np.sqrt(9.81), abs=1e-3)


def test_ackermann_places_the_poles() -> None:
    a, b = measure.controllability.two_poles((1.0, 0.8))
    k = measure.ackermann(a, b, [-2, -2, -3, -3])
    assert np.allclose(np.poly(a - b @ k), np.poly([-2, -2, -3, -3]), rtol=1e-6)
