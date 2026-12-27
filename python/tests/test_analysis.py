import numpy as np
import pytest

from copt.control import controllability, margins, plants, poles
from copt.control.poles import STEP, Loop

LOOPS = [Loop(6, 0, 4), Loop(6, 4, 4), Loop(6, 20, 4)]


@pytest.mark.parametrize("ki", [0.0, 4.0, 20.0, 24.0])
@pytest.mark.parametrize("kd", [0.0, 0.25, 4.0])
def test_routh_counts_the_unstable_roots(ki: float, kd: float) -> None:
    c = poles.characteristic(Loop(6, ki, kd))
    assert poles.sign_changes(poles.routh(c)) == np.sum(np.roots(c).real > 0)


@pytest.mark.parametrize("loop", LOOPS)
def test_sampled_poles_approach_the_continuous_ones(loop: Loop) -> None:
    slowest = max(np.roots(poles.characteristic(loop)).real)
    assert np.log(poles.radius(poles.sampled(loop, 0.001))) / 0.001 == pytest.approx(
        slowest, abs=0.02
    )


def test_spectral_radius_predicts_the_simulation() -> None:
    loop = Loop(6, 4, 4)
    for period, stable in ((0.6, True), (0.7, False)):
        assert (poles.radius(poles.sampled(loop, period)) < 1) == stable
        heights = poles.respond(loop, period, 0.0, 60)
        assert (abs(heights[-1] - 1) < 0.1) == stable


@pytest.mark.parametrize("loop", LOOPS)
def test_delay_margin_separates_converging_from_diverging_runs(loop: Loop) -> None:
    limit = margins.margins(loop, 0.0).delay
    for change, grows in ((-0.02, False), (0.02, True)):
        error = np.abs(np.array(poles.respond(loop, STEP, limit + change, 60)) - 1)
        assert (np.max(error[-1000:]) > np.max(error[1000:2000])) == grows


def test_gain_margins_with_delay_match_the_simulation() -> None:
    m = margins.margins(Loop(6, 4, 4), 0.1)
    for factor, stable in (
        (0.9 * m.upper, True), (1.1 * m.upper, False), (1.2 * m.lower, True), (0.8 * m.lower, False)
    ):
        scaled = Loop(6 * factor, 4 * factor, 4 * factor)
        heights = np.array(poles.respond(scaled, STEP, 0.1, 200)[-1000:])
        assert (np.max(np.abs(heights - 1)) < 0.1) == stable


def test_equal_poles_are_uncontrollable() -> None:
    ranks = [
        np.linalg.matrix_rank(controllability.controllability(*controllability.two_poles(p)))
        for p in ((1.0, 0.5), (1.0, 1.0))
    ]
    assert ranks == [4, 2]
    recovered, _ = controllability.simulate((1.0, 0.5), (0.1, 0.0), 8)
    assert np.allclose(recovered[-1], 0, atol=0.01)
    fallen, _ = controllability.simulate((1.0, 1.0), (0.1, 0.0), 8)
    assert len(fallen) < 401
    together, _ = controllability.simulate((1.0, 1.0), (0.1, 0.1), 8)
    assert np.allclose(together[-1], 0, atol=0.01)


def test_least_energy_is_reached_by_the_gramian_input() -> None:
    a, b = controllability.two_poles((1.0, 0.6))
    x = np.array([0.05, 0, 0, 0])
    ad, bd = controllability.discretise(a, b, controllability.PERIOD)
    columns = [bd]
    for _ in range(99):
        columns.insert(0, ad @ columns[0])
    reach = np.hstack(columns)
    u = -np.linalg.pinv(reach) @ np.linalg.matrix_power(ad, 100) @ x
    energy = float(u @ u) * controllability.PERIOD
    assert controllability.least_energy(a, b, x, 2.0) == pytest.approx(energy, rel=1e-6)


def test_cart_position_is_invisible_from_the_angle() -> None:
    a, _ = plants.jacobians(plants.cartpole, np.zeros(4), np.zeros(1))
    seen = [controllability.observability(a, np.eye(4)[[i]]) for i in (0, 1)]
    ranks = [np.linalg.matrix_rank(o) for o in seen]
    assert ranks == [4, 2]
