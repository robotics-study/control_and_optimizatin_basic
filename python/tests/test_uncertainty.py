"""Norm bounds for a family of altitude plants compared with exact stability tests."""

import numpy as np
import pytest

from copt.control import margins, poles, uncertainty
from copt.control.margins import GRID
from copt.control.uncertainty import NOMINAL, Design, Family, Plant

PD = Design(6.0, 4.0)


def test_radius_covers_the_family_and_is_attained() -> None:
    f = Family(0.3, 0.1)
    rng = np.random.default_rng(1)
    for w in (0.1, 2.0, 9.0, 60.0):
        inside = [abs(uncertainty.deviation(
            Plant(rng.uniform(0.7, 1.3), rng.uniform(uncertainty.FASTEST, 0.1)), w))
            for _ in range(200)]
        assert max(inside) <= uncertainty.radius(f, w) * (1 + 1e-3)
    assert uncertainty.radius(f, 1e-3) == pytest.approx(0.3, abs=1e-3)
    assert uncertainty.radius(f, 1e5) == pytest.approx(1.3 * 0.05 / 0.02 - 1, rel=1e-3)


def test_first_order_weight_covers_the_family() -> None:
    f = Family(0.3, 0.1)
    assert uncertainty.weight(0.3, 2.3, 15.0, 1e-3) == pytest.approx(0.3, rel=1e-4)
    assert uncertainty.weight(0.3, 2.3, 15.0, 1e5) == pytest.approx(2.3, rel=1e-4)
    w = GRID[::20]
    assert all(uncertainty.weight(0.3, 2.3, 15.0, v) >= uncertainty.radius(f, v) for v in w)


def test_the_middle_gain_gives_the_smallest_relative_error() -> None:
    low, high = 0.7, 1.9
    middle = (low + high) / 2
    worst = [max(high / g - 1, 1 - low / g) for g in (0.9 * middle, middle, 1.1 * middle)]
    assert worst[1] == pytest.approx((high - low) / (high + low))
    assert worst[1] < min(worst[0], worst[2])


def test_smallest_destabilizing_error() -> None:
    k, a, w = uncertainty.smallest_destabilizer(PD)
    assert a > 0
    assert abs(k) == pytest.approx(1 / uncertainty.peak(
        lambda v: uncertainty.complementary(PD, v))[0])
    plant = np.convolve([0.05, 1, 0, 0], [1, a])
    closed = np.polyadd(plant, np.convolve([4, 6], [1 - k, a * (1 + k)]))
    assert min(abs(np.roots(closed) - 1j * w)) < 1e-6
    # Errors that are 2% smaller leave the loop stable.
    smaller = np.polyadd(plant, np.convolve([4, 6], [1 - 0.98 * k, a * (1 + 0.98 * k)]))
    assert max(np.roots(smaller).real) < 0


@pytest.mark.parametrize("delay", [0.02, 0.3])
def test_the_destabilizer_exists_for_both_signs(delay: float) -> None:
    d = Design(2.0, 2.0, delay)
    k, a, w = uncertainty.smallest_destabilizer(d)
    at = uncertainty.loop(d, NOMINAL, w)
    error = k * (a - 1j * w) / (a + 1j * w)
    assert a > 0
    assert abs(1 + at * (1 + error)) < 1e-9


def test_exact_stability_agrees_with_the_poles_without_delay() -> None:
    # m lag s^3 + m s^2 + kd s + kp is stable iff kd > kp lag, for every mass.
    for p in (Plant(0.2, 0.05), Plant(3.0, 0.6), Plant(1.0, 0.7), Plant(0.2, 0.7)):
        roots = np.roots([p.lag, 1, 4 * p.gain, 6 * p.gain])
        assert uncertainty.stable(PD, p) == (max(roots.real) < 0) == (p.lag < 4 / 6)
    assert uncertainty.largest_gain(PD) == 100


def test_exact_limits_agree_with_the_margins() -> None:
    d = Design(6.0, 4.0, 0.1)
    known = margins.margins(poles.Loop(6, 0, 4), 0.1)
    assert uncertainty.delay_limit(d, NOMINAL) - 0.1 == pytest.approx(known.delay, abs=1e-4)
    assert uncertainty.largest_gain(d) == pytest.approx(known.upper, rel=1e-3)


def test_the_bound_is_sufficient_and_conservative() -> None:
    proved = conservative = 0
    for delay in (0.0, 0.1, 0.15):
        for spread in (0.1, 0.3, 0.5):
            for slowest in (0.06, 0.2):
                d, f = Design(6.0, 4.0, delay), Family(spread, slowest)
                if uncertainty.stability_bound(d, f) < 1:
                    assert uncertainty.all_stable(d, f)
                    proved += 1
                elif uncertainty.all_stable(d, f):
                    conservative += 1
    assert proved and conservative


def test_robust_performance_bound_holds_for_the_family() -> None:
    f = Family(0.3, 0.1)
    bound = uncertainty.performance_bound(PD, f, 0.8)
    assert bound < 1
    assert uncertainty.worst_performance(PD, f, 0.8) < 1
    assert not uncertainty.all_stable(Design(6.0, 4.0, 0.15), Family(0.3, 0.2))


def test_response_settles_or_leaves_the_scene() -> None:
    settled = uncertainty.respond(PD, Plant(0.7, 0.1), 12)
    assert settled[-1] == pytest.approx(1, abs=1e-3)
    nominal = uncertainty.respond(Design(6.0, 4.0, 0.05), NOMINAL, 5)
    np.testing.assert_allclose(
        nominal, poles.respond(poles.Loop(6, 0, 4), 0.005, 0.05, 5), atol=1e-9)
    assert abs(uncertainty.respond(Design(6.0, 4.0, 0.4), Plant(1.3, 0.2), 30)[-1]) == 10
