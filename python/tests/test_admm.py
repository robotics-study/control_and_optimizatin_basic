"""ADMM for quadratic programs: optimality, certificates, invariants and warm starts."""

import numpy as np
import pytest

from copt.control import limits, scenarios
from copt.convex import qp
from copt.convex.admm import Point, Settings, equilibrate, rows, solve
from copt.types import Array

STATE = np.array([0.3, 0.2, 0.0, 0.0])
FINE = Settings(tolerance=1e-8)


def mixed(seed: int) -> qp.Problem:
    draw = np.random.default_rng(seed)
    root, inside = draw.normal(size=(5, 5)), draw.normal(size=5)
    g, a = draw.normal(size=(6, 5)), draw.normal(size=(2, 5))
    return qp.Problem(
        root @ root.T + 0.1 * np.eye(5), 3 * draw.normal(size=5), g, g @ inside + 0.3, a,
        a @ inside,
    )


@pytest.mark.parametrize("scaled", [True, False])
@pytest.mark.parametrize("relaxation", [1.0, 1.6])
def test_reaches_the_solution_of_the_interior_point_method(
    scaled: bool, relaxation: float
) -> None:
    for seed in range(4):
        problem = mixed(seed)
        exact = qp.solve(problem)
        found = solve(
            problem, Settings(tolerance=1e-8, scaled=scaled, relaxation=relaxation)
        )
        assert found.status == "solved"
        assert found.x == pytest.approx(exact.x, abs=1e-5)
        assert found.y == pytest.approx(np.concatenate([exact.z, exact.y]), abs=1e-4)
        # These hold after every projection, not only in the limit.
        c, low, high = rows(problem)
        assert np.all(found.z <= high + 1e-12) and np.all(found.z >= low - 1e-12)
        assert found.y @ (c @ exact.x - found.z) <= 1e-6


def test_lyapunov_function_decreases() -> None:
    """rho |z - z*|^2 + |y - y*|^2 / rho for a fixed penalty, no scaling and no relaxation."""
    problem = mixed(1)
    problem = qp.Problem(problem.P, problem.q, problem.G, problem.h)
    exact, rho = qp.solve(problem), 2.0
    z, y, x = np.minimum(0.0, problem.h), np.zeros(6), np.zeros(5)
    k = problem.P + 1e-6 * np.eye(5) + rho * problem.G.T @ problem.G
    values = []
    for _ in range(60):
        x = np.linalg.solve(k, 1e-6 * x - problem.q + problem.G.T @ (rho * z - y))
        z = np.minimum(problem.G @ x + y / rho, problem.h)
        y = y + rho * (problem.G @ x - z)
        gap = z - problem.G @ exact.x
        values.append(rho * gap @ gap + (y - exact.z) @ (y - exact.z) / rho)
    assert all(b <= a + 1e-9 for a, b in zip(values, values[1:], strict=False))
    fixed = Settings(rho=rho, relaxation=1.0, scaled=False, adaptive=False, tolerance=0, limit=60)
    assert solve(problem, fixed).x == pytest.approx(x, abs=1e-9)


def test_certificates() -> None:
    clash = qp.Problem(np.eye(1), np.zeros(1), np.array([[-1.0], [1.0]]), np.array([-1.0, 0.0]))
    found = solve(clash)
    assert found.status == "primal infeasible"
    # C'y = 0 and h'y < 0 with y >= 0 contradict Cx <= h.
    assert abs(clash.G[:, 0] @ found.y) < 1e-3 and clash.h @ found.y < 0
    ray = qp.Problem(np.zeros((1, 1)), np.ones(1), np.ones((1, 1)), np.zeros(1))
    fall = solve(ray)
    assert fall.status == "dual infeasible" and fall.x[0] < 0
    assert solve(mixed(0), Settings(limit=3)).status == "limit"


def test_equilibration() -> None:
    draw = np.random.default_rng(3)
    root = draw.normal(size=(4, 4))
    units = np.array([1e-3, 1.0, 1e2, 10.0])
    p, c = units[:, None] * (root @ root.T) * units, draw.normal(size=(6, 4)) * units
    d, e, factor = equilibrate(p, np.ones(4), c)
    k = np.block([[factor * d[:, None] * p * d, (e[:, None] * c * d).T], [e[:, None] * c * d,
                  np.zeros((6, 6))]])
    largest = np.max(np.abs(k), axis=0)
    assert np.max(largest) / np.min(largest) < 5
    free = equilibrate(np.zeros((1, 1)), np.zeros(1), np.zeros((1, 1)))
    assert free[2] == 1.0


def test_warm_start_at_the_solution_stops_at_once() -> None:
    problem = mixed(2)
    exact = solve(problem, FINE)
    again = solve(problem, Settings(), Point(exact.x, exact.y))
    assert len(again.primal) == 1


def error(problem: qp.Problem, x: Array) -> float:
    return float(np.max(np.abs(x - qp.solve(problem).x)))


def test_mpc_problem_in_both_sets_of_variables() -> None:
    mpc = scenarios.balance(15)
    plain = limits.hard(mpc, STATE)
    changed, turn, offset = limits.deviations(mpc, STATE)
    assert turn @ qp.solve(changed).x + offset == pytest.approx(qp.solve(plain).x, abs=1e-5)
    # Without active limits the LQR input is optimal, so the cost of v is a sum of squares.
    assert changed.P == pytest.approx(changed.P[0, 0] * np.eye(15), rel=1e-6, abs=1e-8)
    assert changed.q == pytest.approx(np.zeros(15), abs=1e-7)
    assert error(changed, solve(changed, Settings(tolerance=1e-6)).x) < 0.01
    far = limits.hard(mpc, np.array([0.55, 0.1, 1.2, 0.0]))
    assert solve(far).status == "primal infeasible" and not qp.solve(far).solved


def test_warm_start_saves_iterations_in_the_closed_loop() -> None:
    mpc, settings = scenarios.balance(15), Settings()
    cold = limits.regulate(mpc, STATE, 40, settings, False)
    warm = limits.regulate(mpc, STATE, 40, settings, True)
    assert sum(warm.iterations) < 0.5 * sum(cold.iterations)
    assert warm.states[-1] == pytest.approx(cold.states[-1], abs=0.01)
    assert max(abs(s[0]) for s in warm.states) < 0.605
