from dataclasses import replace

import numpy as np
import pytest

from copt.control import bode, margins
from copt.control.bode import Design, Factor
from copt.control.poles import Loop
from copt.control.scenarios import SHAPED

LEAD = Design(4.08, (1.0, 16.0))
DESIGNS = [LEAD, replace(LEAD, lag=(0.4, 0.05)), replace(LEAD, mode=12.0), SHAPED]


def test_stability_agrees_with_the_closed_loop_poles() -> None:
    rng = np.random.default_rng(0)
    stable = 0
    for _ in range(80):
        zero, lag = 10 ** rng.uniform(-0.5, 1.2), 10 ** rng.uniform(-1.5, 0)
        d = Design(
            10 ** rng.uniform(-0.5, 2), (zero, zero * 10 ** rng.uniform(0, 1.5)),
            (lag, lag / 10 ** rng.uniform(0, 1.3)), 12.0 if rng.integers(2) else None,
            10 ** rng.uniform(0.9, 1.6) if rng.integers(2) else None,
        )
        slowest = float(np.max(np.roots(bode.characteristic(d)).real))
        assert bode.analyse(d)[1] == (slowest < 0)
        stable += slowest < 0
    assert 15 < stable < 65


@pytest.mark.parametrize("d", DESIGNS)
def test_state_space_has_the_same_frequency_response(d: Design) -> None:
    a, b, c = bode.open_loop(d)
    for w in (0.3, 4.0, 22.0):
        exact = c @ np.linalg.solve(1j * w * np.eye(len(a)) - a, b)
        assert bode.size(d, w) * np.exp(1j * bode.phase(d, w)) == pytest.approx(exact)


def test_asymptotes_are_off_by_a_factor_of_root_two_at_a_corner() -> None:
    # Corners several decades apart, so that one does not disturb another.
    d = Design(1.0, (1e-4, 1e4))
    for corner in (1e-4, 1 / bode.LAG, 1e4):
        ratio = bode.size(d, corner) / bode.straight(d, corner)[0]
        assert max(ratio, 1 / ratio) == pytest.approx(np.sqrt(2), rel=1e-4)
    # The straight line for the phase of one real root is off by at most 5.7 degrees.
    gaps = [
        abs(bode.term(Factor(1.0, 1), w)[1] - np.pi / 4 * min(max(np.log10(w) + 1, 0), 2))
        for w in margins.GRID
    ]
    assert np.degrees(max(gaps)) == pytest.approx(5.71, abs=0.01)
    flexible = replace(LEAD, mode=12.0)
    for w in (1e-3, 1e4):
        r, a = bode.straight(flexible, w)
        assert r == pytest.approx(bode.size(flexible, w), rel=1e-3)
        assert a == pytest.approx(bode.phase(flexible, w), abs=0.01)


@pytest.mark.parametrize("d", DESIGNS)
@pytest.mark.parametrize("w", [0.5, 4.0, 15.0])
def test_phase_follows_from_the_gain(d: Design, w: float) -> None:
    assert bode.phase_from_gain(d, w) == pytest.approx(bode.phase(d, w), abs=2e-3)


def test_lead_compensator_reaches_its_largest_phase_between_the_corners() -> None:
    zero, pole = Factor(1.0, 1), Factor(16.0, -1)
    lift = [bode.term(zero, w)[1] - bode.term(pole, w)[1] for w in margins.GRID]
    assert margins.GRID[int(np.argmax(lift))] == pytest.approx(4.0, rel=0.01)
    assert max(lift) == pytest.approx(np.arcsin(15 / 17), abs=1e-4)


def test_tuning_places_the_crossover() -> None:
    d = bode.tuned(SHAPED, 3.0)
    assert bode.analyse(d)[0].crossover == pytest.approx(3.0)


def test_simulation_agrees_with_margins_and_static_gain() -> None:
    limit = bode.analyse(SHAPED)[0].delay
    for change, grows in ((-0.02, False), (0.02, True)):
        run = np.array(bode.respond(replace(SHAPED, delay=limit + change), 1.0, 0.0, 30))
        error = np.abs(run - 1)
        assert (np.max(error[-1000:]) > np.max(error[1000:3000])) == grows
    assert not bode.analyse(replace(SHAPED, notch=None))[1]
    # A mode at a higher frequency exceeds |L| = 1 as well, at a phase far from -180 degrees.
    high = replace(LEAD, lag=(0.4, 0.4 / 9), mode=25.0)
    assert bode.size(high, 25.0) > 1 and bode.analyse(high)[1]
    assert bode.respond(high, 1.0, 0.0, 80)[-1] == pytest.approx(1, abs=1e-3)
    assert abs(bode.respond(replace(high, mode=12.0), 1.0, 0.0, 60)[-1]) > 10
    assert bode.respond(LEAD, 0.0, -1.0, 20)[-1] == pytest.approx(-1 / 4.08, rel=1e-3)
    assert bode.respond(SHAPED, 0.0, -1.0, 80)[-1] == pytest.approx(-1 / (16 * 2.15), rel=1e-2)


def test_margins_of_a_loop_whose_phase_is_below_180_degrees_at_a_crossover() -> None:
    # |L| = 1 at three frequencies. At the first the phase is just below -180 degrees.
    k = Loop(3.5, 15, 4.5)
    found = margins.margins(k, 0.0)
    assert margins.phase(k, 0.0, found.crossover) > -np.pi
    assert 0 < found.delay == pytest.approx(found.phase / found.crossover)
