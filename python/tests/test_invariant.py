from dataclasses import replace

import numpy as np
import pytest

from copt import certificates
from copt.control import scenarios
from copt.control.invariant import (
    Constrained,
    closed,
    feasible_sets,
    maximal_admissible,
    predecessor,
    simulate,
)
from copt.control.lqr import lqr
from copt.convex.polytope import Polytope, area, box, subset, vertices

# Double integrator with a sampling period of 1 s and the deadbeat gain.
A, B, K = np.array([[1.0, 1], [0, 1]]), np.array([[0.5], [1]]), np.array([[1, 1.5]])
WIDE = Constrained(A, B, box(-5 * np.ones(2), 5 * np.ones(2)), box(-np.ones(1), np.ones(1)))


def test_deadbeat_example() -> None:
    loop = A - B @ K
    assert np.allclose(loop @ loop, 0)
    found, step = maximal_admissible(loop, closed(WIDE, K))
    assert step == 1
    assert area(found) == pytest.approx(4)
    assert {tuple(v) for v in vertices(found).round(9) + 0.0} == {(1, 0), (-2, 2), (-1, 0), (2, -2)}


def test_admissible_set_is_invariant_and_maximal() -> None:
    mpc = scenarios.cart(3)
    k = lqr(mpc.plant.a, mpc.plant.b, mpc.q, mpc.r).K
    loop, allowed = mpc.plant.a - mpc.plant.b @ k, closed(mpc.plant, k)
    for v in vertices(mpc.terminal):
        assert mpc.terminal.contains(loop @ v, 1e-9)
        assert allowed.contains(v, 1e-9)
    # Slightly outside a vertex the trajectory violates a constraint.
    for v in vertices(mpc.terminal):
        x, inside = 1.01 * v, True
        for _ in range(10):
            inside = inside and allowed.contains(x)
            x = loop @ x
        assert not inside


def test_no_finite_termination_without_contraction() -> None:
    a = np.array([[1.0, 0.1], [0, 1]])
    with pytest.raises(ValueError, match="finite termination"):
        maximal_admissible(a, WIDE.states, 20)


def test_predecessor_agrees_with_a_search_over_the_input() -> None:
    target = box(np.array([-1.0, -0.5]), np.array([1.0, 0.5]))
    before = predecessor(WIDE, target)
    inputs = np.linspace(-1, 1, 201)
    for x in np.random.default_rng(0).uniform(-3, 3, (300, 2)):
        slack = max(np.min(target.h - target.G @ (A @ x + B[:, 0] * u)) for u in inputs)
        if abs(slack) > 0.02:  # farther from the boundary than the grid can resolve
            assert before.contains(x) == (slack > 0)


def test_feasible_sets_grow_and_match_the_program() -> None:
    mpc = scenarios.cart(4)
    sets = feasible_sets(mpc.plant, mpc.terminal, 4)
    assert all(subset(a, b, 1e-7) for a, b in zip(sets, sets[1:], strict=False))
    for x in np.random.default_rng(1).uniform([-2, -1.5], [0.05, 1.5], (60, 2)):
        slack = np.min(sets[-1].h - sets[-1].G @ x)
        if abs(slack) > 1e-3:
            assert (mpc.plan(x) is not None) == (slack > 0)


def test_unstable_mode_bounds_the_feasible_sets() -> None:
    mpc = scenarios.leaning(1)
    c = mpc.plant
    growth, left = np.linalg.eig(c.a.T)
    i = int(np.argmax(growth))
    w = left[:, i]
    # z = w'x obeys z+ = growth z + w'b u, so |z| above this bound grows for every admissible input.
    bound = abs(w @ c.b[:, 0]) * 3 / (growth[i] - 1)
    largest = max(abs(w @ v) for v in vertices(feasible_sets(c, mpc.terminal, 40)[-1]))
    assert largest <= bound + 1e-9
    assert largest > 0.95 * bound


@pytest.mark.parametrize("start", [np.array([-1.5, 0]), np.array([-1.0, 1.0])])
def test_cost_decreases_by_the_stage_cost(start: np.ndarray) -> None:
    mpc = scenarios.cart(10)
    xs, plans = simulate(mpc, start, 40)
    assert len(plans) == 40
    for k in range(39):
        u = plans[k].inputs[0]
        stage = (xs[k] @ mpc.q @ xs[k] + u @ mpc.r @ u) / 2
        assert plans[k + 1].cost <= plans[k].cost - stage + 1e-7
    assert np.linalg.norm(xs[-1]) < 1e-3


def test_plan_in_the_terminal_set_is_the_regulator() -> None:
    mpc = scenarios.cart(5)
    gain = lqr(mpc.plant.a, mpc.plant.b, mpc.q, mpc.r)
    x = 0.5 * vertices(mpc.terminal)[0]
    plan = mpc.plan(x)
    assert plan is not None
    assert np.allclose(plan.inputs[0], -gain.K @ x, atol=1e-6)
    assert plan.cost == pytest.approx(x @ gain.P @ x / 2, abs=1e-6)


def test_feasibility_is_lost_without_the_terminal_set() -> None:
    mpc = scenarios.cart(5)
    start = np.array([-1.5, 0])
    assert mpc.plan(start) is None
    _, plans = simulate(replace(mpc, terminal=mpc.plant.states), start, 40)
    assert 0 < len(plans) < 40
    assert mpc.plan(np.array([0.2, 0])) is None  # behind the end of the track


def test_no_start_is_lost_with_the_terminal_set(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(certificates, "GRID", 5)
    certificates.lost_starts()
    rows = [line.split(" | ") for line in capsys.readouterr().out.splitlines()[1:]]
    assert [row[0] for row in rows] == ["2", "5", "8", "12"]
    assert all(row[4] == "0" for row in rows)
    assert int(rows[0][2]) > 0
    assert all(int(row[3]) <= int(row[1]) for row in rows)


def test_unstable_scalar_plant_reaches_the_limit_only_asymptotically() -> None:
    # x+ = 2x + u, |u| <= 1: the bound c of the control invariant set obeys c+ = (c + 1) / 2.
    # The second coordinate only makes the set planar.
    c = Constrained(np.diag([2.0, 0]), np.array([[1.0], [0]]), box(-2 * np.ones(2), 2 * np.ones(2)),
                    box(-np.ones(1), np.ones(1)))
    outer = c.states
    for j in range(1, 6):
        outer = predecessor(c, outer)
        assert np.max(vertices(outer)[:, 0]) == pytest.approx(1 + 2.0**-j)
    assert isinstance(outer, Polytope)
