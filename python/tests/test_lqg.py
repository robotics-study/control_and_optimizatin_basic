import numpy as np
import pytest

from copt import measure
from copt.control import lqg, margins, observer, poles
from copt.control.lqr import lqr
from copt.noise import Noise
from copt.types import Array

ONE = np.eye(1)
A, B, C = np.array([[1.0, 1.0], [0.0, 1.0]]), np.array([[0.0], [1.0]]), np.array([[1.0, 0.0]])


def closed(d: lqg.Design, factor: float) -> Array:
    """Matrix of plant and filter when the plant receives factor times the command."""
    assert d.l is not None
    push = d.b @ d.k
    return np.block([[d.a, -factor * push], [d.l @ d.c, d.a - push - d.l @ d.c]])


def settles(m: Array) -> bool:
    return bool(np.max(np.linalg.eigvals(m).real) < 0)


@pytest.mark.parametrize("q", [5.0, 60.0, 2300.0])
def test_regulator_and_filter_of_the_example_of_doyle(q: float) -> None:
    gain = 2 + np.sqrt(4 + q)
    ones = q * np.ones((2, 2))
    assert np.allclose(lqg.care(A, B, ones, ONE)[0], gain)
    assert np.allclose(lqg.filter_gain(A, C, ones, ONE), gain)


def test_riccati_solution_is_stabilizing_and_needs_a_stabilizable_pair() -> None:
    d = lqg.design(None)
    k, p = lqg.care(d.a, d.b, observer.COST, observer.EFFORT)
    left = d.a.T @ p + p @ d.a - k.T @ observer.EFFORT @ k + observer.COST
    assert np.max(np.abs(left)) < 1e-9 * np.max(p)
    assert settles(d.a - d.b @ k) and np.min(np.linalg.eigvalsh(p)) > 0
    with pytest.raises((ValueError, np.linalg.LinAlgError)):
        lqg.care(np.array([[0.0, 1.0], [-1.0, 0.0]]), np.zeros((2, 1)), np.zeros((2, 2)), ONE)


def test_continuous_gain_is_the_limit_of_the_sampled_one() -> None:
    d = lqg.design(None)
    a, b = lqg.linear.discretise(d.a, d.b, 1e-3)
    sampled = lqr(a, b, observer.COST * 1e-3, observer.EFFORT * 1e-3).K
    assert np.allclose(sampled, d.k, rtol=0.02)


def test_average_cost_of_the_golden_ratio_example() -> None:
    known, added = lqg.average_cost(*[ONE] * 7)
    golden = (1 + 5**0.5) / 2
    assert known == pytest.approx(golden) and added == pytest.approx(golden - 1)


def test_certainty_equivalence_attains_the_predicted_cost_and_no_other_gain_is_better() -> None:
    a, b = observer.model()
    c, v = np.eye(4)[:2], np.diag(observer.SENSOR**2)
    w, q, r = np.diag([1e-6, 1e-6, 1e-4, 4e-4]), observer.COST, observer.EFFORT
    k, gain = lqr(a, b, q, r).K, lqg.kalman.steady(a, c, w, v)[0]
    best = sum(lqg.average_cost(a, b, c, q, r, w, v))
    assert measure.stationary_cost(a, b, c, q, r, w, v, k, gain) == pytest.approx(best, rel=1e-6)
    stream = Noise(3)
    for _ in range(10):
        other = k * (1 + 0.1 * np.array([stream.gaussian() for _ in range(4)]))
        wrong = gain * (1 + 0.1 * stream.gaussian())
        assert measure.stationary_cost(a, b, c, q, r, w, v, other, gain) > best
        assert measure.stationary_cost(a, b, c, q, r, w, v, k, wrong) > best


def test_loop_agrees_with_direct_solves_and_with_the_characteristic_polynomials() -> None:
    d = lqg.design("both", 10.0)
    assert d.l is not None
    at, eye = lqg.loop(d), np.eye(4)
    for w in (0.3, 4.0, 50.0):
        s = 1j * w
        plant = d.c @ np.linalg.solve(s * eye - d.a, d.b)
        inner = d.k @ np.linalg.solve(s * eye - d.a + d.b @ d.k + d.l @ d.c, d.l)
        assert at(w) == pytest.approx(complex((inner @ plant)[0, 0]), rel=1e-6)
        # Separation: the numerator of 1 + L is the product of the two designed polynomials.
        ends = [d.a - d.b @ d.k, d.a - d.l @ d.c, d.a, d.a - d.b @ d.k - d.l @ d.c]
        top, bottom, open_plant, inside = (np.linalg.det(s * eye - m) for m in ends)
        assert 1 + at(w) == pytest.approx(top * bottom / (open_plant * inside), rel=1e-6)


def test_margins_agree_with_those_of_the_altitude_loop() -> None:
    k = poles.Loop(6.0, 4.0, 4.0)

    def at(w: float) -> complex:
        return complex(margins.size(k, w) * np.exp(1j * margins.phase(k, 0.0, w)))

    known, found = margins.margins(k, 0.0), lqg.spare(at)
    assert found.lower == pytest.approx(known.lower)
    assert found.upper == pytest.approx(known.upper)
    assert found.delay == pytest.approx(known.delay)
    assert found.distance == pytest.approx(1 / known.peak)


@pytest.mark.parametrize("sensor", ["cart", "tip", "both"])
@pytest.mark.parametrize("recovery", [0.0, 100.0])
def test_gain_range_ends_where_an_eigenvalue_reaches_the_axis(sensor: str, recovery: float) -> None:
    d = lqg.design(sensor, recovery)
    s = lqg.spare(lqg.loop(d))
    for limit, inward in ((s.lower, 1.001), (s.upper, 0.999)):
        assert settles(closed(d, limit * inward))
        assert not settles(closed(d, limit / inward))


def test_gain_margin_of_the_example_shrinks_like_the_polynomial_says() -> None:
    d = lqg.Design(A, B, C, 10 * np.ones((1, 2)), 10 * np.ones((2, 1)))
    s = lqg.spare(lqg.loop(d))
    assert s.upper == pytest.approx(1.01, abs=1e-6)
    f = g = 10.0
    for m in (0.95, 1.0, 1.005):
        poly = np.poly(closed(d, m))
        assert poly[3] == pytest.approx(f + g - 4 + 2 * (m - 1) * f * g)
        assert poly[4] == pytest.approx(1 + (1 - m) * f * g)


def test_regulator_with_a_measured_state_has_the_guaranteed_margins() -> None:
    s = lqg.spare(lqg.loop(lqg.design(None)))
    assert s.distance >= 1 - 1e-9 and s.lower <= 0.5 and np.isinf(s.upper)
    assert s.phase >= np.pi / 3


def test_recovery_needs_a_plant_without_zeros_in_the_right_half_plane() -> None:
    wanted = lqg.loop(lqg.design(None))
    grid = [0.5, 2.0, 5.0, 10.0]

    def gap(sensor: str, q: float) -> float:
        at = lqg.loop(lqg.design(sensor, q))
        return max(abs(at(w) - wanted(w)) / abs(wanted(w)) for w in grid)

    for sensor in ("tip", "both"):
        gaps = [gap(sensor, q) for q in (1.0, 1e2, 1e4, 1e6)]
        assert gaps == sorted(gaps, reverse=True)
    assert gap("both", 1e6) < 0.02
    # The filter gain approaches the direction of B.
    ratio = lqg.filter_gain(A, C, np.eye(2) + 1e10 * B @ B.T, ONE) / 1e5
    assert np.allclose(ratio, B, atol=0.01)
    pole = np.max(np.linalg.eigvals(lqg.design(None).a).real)
    zero = np.sqrt(9.81 / 0.6)
    for q in (0.0, 1e2, 1e6):
        assert lqg.spare(lqg.loop(lqg.design("cart", q))).distance < (pole - zero) / (pole + zero)


def test_simulation_shows_the_gain_margin() -> None:
    steps = round(5 / lqg.STEP)
    plain, recovered = lqg.design("tip"), lqg.design("tip", 100.0)
    assert len(lqg.simulate(plain, "tip", 1.0, 0.0, 0.1, steps).us) == steps
    assert len(lqg.simulate(plain, "tip", 1.5, 0.0, 0.1, steps).us) < steps
    end = lqg.simulate(recovered, "tip", 1.5, 0.0, 0.1, steps)
    assert len(end.us) == steps and np.max(np.abs(end.xs[-1])) < 0.05
    state = lqg.simulate(lqg.design(None), "tip", 0.5, 0.0, 0.1, steps)
    assert abs(state.xs[-1][1]) < 0.01

