from dataclasses import replace

import numpy as np
import pytest

from copt.control import whole_body
from copt.control.quadruped import MASS, TORQUE, State, Terms, fallen, rotation, standing, terms
from copt.control.whole_body import Setting, Task
from copt.convex import qp
from copt.convex.forces import pyramid
from copt.legged import conflict
from copt.types import Array

ALL = [0, 1, 2, 3]


def disturbed(seed: int) -> tuple[State, Terms]:
    rng = np.random.default_rng(seed)
    s = standing()
    s = State(s.p, rotation(rng.uniform(-0.1, 0.1, 3)), s.q + rng.uniform(-0.1, 0.1, (4, 3)),
              0.2 * rng.normal(size=18))
    return s, terms(s)


def wanted(seed: int) -> list[Task]:
    _, t = disturbed(seed)
    b = np.random.default_rng(seed + 100).normal(size=6)
    return [Task(t.M[:3] / MASS, b[:3], 10), Task(np.eye(18)[3:6], b[3:]),
            Task(np.eye(18)[6:], np.zeros(12), 0.01)]


@pytest.mark.parametrize("seed", range(3))
def test_elimination_of_the_torques_leaves_the_solution_unchanged(seed: int) -> None:
    s, t = disturbed(seed)
    tasks = wanted(seed)
    short = whole_body.solve(t, s.v, ALL, 0.6, tasks, False)
    G, h, A, b = whole_body.constraints(t, s.v, ALL, 0.6)
    P, q = whole_body.cost(tasks, 30, whole_body.SMALL)
    # All 18 equations of motion with the torques as further variables, limited directly.
    motion = np.hstack([t.M, -t.J.T, -np.eye(18)[:, 6:]])
    long = qp.solve(qp.Problem(
        np.block([[P, np.zeros((30, 12))], [np.zeros((12, 42))]]), np.pad(q, (0, 12)),
        np.block([[G[:16], np.zeros((16, 12))], [np.zeros((12, 30)), np.eye(12)],
                  [np.zeros((12, 30)), -np.eye(12)]]),
        np.concatenate([np.zeros(16), TORQUE, TORQUE]),
        np.vstack([motion, np.hstack([A[6:], np.zeros((12, 12))])]),
        np.concatenate([-t.h, b[6:]]),
    ))
    assert short.solved
    assert long.solved
    assert np.allclose(short.x, long.x[:30], atol=1e-2)
    assert np.allclose(whole_body.torques(t, short.x, ALL), long.x[30:], atol=1e-2)


def test_solution_satisfies_dynamics_contact_and_limits() -> None:
    s, t = disturbed(7)
    x = whole_body.solve(t, s.v, ALL, 0.4, wanted(7), False).x
    torque = whole_body.torques(t, x, ALL)
    total = t.M @ x[:18] + t.h - t.J.T @ x[18:] - np.concatenate([np.zeros(6), torque])
    assert np.allclose(total, 0, atol=1e-5)
    slowed = t.J @ x[:18] + t.drift + whole_body.DAMPED * t.J @ s.v
    assert np.allclose(slowed, 0, atol=1e-6)
    assert np.max(x[18:].reshape(4, 3) @ pyramid(0.4).T) < 1e-6
    assert np.max(np.abs(torque) - TORQUE) < 1e-6


@pytest.mark.parametrize("seed", range(5))
def test_program_without_torque_limits_is_feasible_with_zero_forces(seed: int) -> None:
    s, t = disturbed(seed)
    _, _, A, b = whole_body.constraints(t, s.v, ALL, 0.6)
    square = A[:, :18]
    assert np.linalg.cond(square) < 1e4
    dv = np.linalg.solve(square, b)
    assert np.allclose(A @ np.concatenate([dv, np.zeros(12)]), b)


def test_torque_limits_make_the_program_infeasible(monkeypatch: pytest.MonkeyPatch) -> None:
    _, t = disturbed(0)
    fast = np.zeros(18)
    fast[3:6] = 40
    moving = terms(State(standing().p, np.eye(3), standing().q, fast))
    assert not whole_body.solve(moving, fast, ALL, 0.6, wanted(0), False).solved
    assert not whole_body.solve(moving, fast, ALL, 0.6, wanted(0), True).solved
    assert whole_body.solve(t, np.zeros(18), ALL, 0.6, wanted(0), False).solved
    monkeypatch.setattr(whole_body, "TORQUE", 1e4 * TORQUE)
    assert whole_body.solve(moving, fast, ALL, 0.6, wanted(0), False).solved


def minimum(f: Task, g: Task, weight: float, G: Array, h: Array) -> Array:
    P = 1e-9 * np.eye(3) + weight * f.A.T @ f.A + g.A.T @ g.A
    found = qp.solve(qp.Problem(P, -weight * f.A.T @ f.b - g.A.T @ g.b, G, h))
    assert found.solved
    return found.x


def value(f: Task, x: Array) -> float:
    return float(np.sum((f.A @ x - f.b) ** 2) / 2)


@pytest.mark.parametrize("seed", range(4))
def test_weighted_solution_obeys_the_bound_of_the_theorem(seed: int) -> None:
    rng = np.random.default_rng(seed)
    f, g = (Task(rng.normal(size=(2, 3)), 3 * rng.normal(size=2)) for _ in range(2))
    G, h = np.vstack([np.eye(3), -np.eye(3)]), np.ones(6)
    # The first level is solved with a weight so large that the second one is negligible.
    lexicographic = minimum(f, g, 1e7, G, h)
    last = np.inf
    for weight in (1, 10, 100, 1000):
        x = minimum(f, g, weight, G, h)
        excess = value(f, x) - value(f, lexicographic)
        assert excess <= (value(g, lexicographic) - value(g, x)) / weight + 1e-6
        assert excess <= last + 1e-6
        last = excess


def test_finite_weight_can_be_exact_when_a_constraint_is_active() -> None:
    G, h = np.array([[1.0], [-1.0]]), np.array([1.0, 0.0])
    for w, x in ((0.5, 1 / 3), (2.0, 0.0)):
        found = qp.solve(qp.Problem(np.array([[w + 1]]), np.array([w - 1]), G, h))
        assert found.x[0] == pytest.approx(x, abs=1e-6)


def test_hierarchy_reaches_the_optimum_of_the_first_task_and_weights_approach_it() -> None:
    t, v, (move, turn, rest) = conflict(8.0)
    alone = whole_body.solve(t, v, ALL, 1.0, [replace(move, weight=1e6)], False).x
    exact = whole_body.solve(t, v, ALL, 1.0, [move, turn, rest], True).x
    assert value(move, exact[:18]) == pytest.approx(value(move, alone[:18]), rel=1e-3)
    gaps = []
    for weight in (1e4, 1e6, 1e7):
        order = [replace(move, weight=weight), replace(turn, weight=100), rest]
        found = whole_body.solve(t, v, ALL, 1.0, order, False)
        gaps.append(np.linalg.norm(found.x[:18] - exact[:18]))
    assert gaps[0] > gaps[1] > gaps[2]


def test_priorities_do_not_matter_without_a_conflict() -> None:
    t, v, (move, turn, rest) = conflict(3.0)
    pair = [whole_body.solve(t, v, ALL, 1.0, [*order, rest], True).x[:18]
            for order in ((move, turn), (turn, move))]
    assert np.allclose(pair[0], pair[1], atol=1e-3)
    assert np.allclose(move.A @ pair[0], move.b, atol=1e-4)


def test_references_are_consistent_with_their_derivatives() -> None:
    dt = 1e-5
    for c in (Setting(), Setting("lift", size=0.03)):
        for time in (0.1, 0.5, 1.3):
            (a, da, _), (_, v, dv), (b, db, _) = (
                whole_body.reference(c, np.zeros(3), time + k * dt) for k in (-1, 0, 1))
            assert np.allclose((b - a) / (2 * dt), v, atol=1e-6)
            assert np.allclose((db - da) / (2 * dt), dv, atol=1e-5)
    w = np.array([0.3, -0.2, 0.5])
    assert np.allclose(whole_body.rotation_vector(rotation(w)), w)


def test_the_center_of_mass_follows_the_sway() -> None:
    run = whole_body.simulate(Setting(rate=1.0, method="hierarchical"), 1.2)
    assert run.failed == 0
    assert np.max(np.linalg.norm(np.array(run.coms) - np.array(run.wanted), axis=1)) < 2e-3
    assert np.max(np.abs(np.array(run.wanted)[:, 1])) > 0.03


def test_a_foot_is_lifted_only_with_the_center_of_mass_above_the_other_three() -> None:
    run = whole_body.simulate(Setting("lift", "hierarchical", size=0.03), 1.4)
    assert not fallen(run.states[-1])
    assert terms(run.states[-1]).feet[0, 2] == pytest.approx(whole_body.RAISED, abs=3e-3)
    run = whole_body.simulate(Setting("lift", size=-0.02), 1.6)
    assert fallen(run.states[-1])
