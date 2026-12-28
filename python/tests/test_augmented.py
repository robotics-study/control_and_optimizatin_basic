"""Quadratic penalty and augmented Lagrangian method against closed forms."""

import numpy as np
import pytest

from copt.convex import duality, qp
from copt.convex.augmented import factors, minimize, solve, value

TARGET = np.array([1.1, 0.9, -0.3])
# minimize x^2 / 2 subject to x = 1: penalty minimizer w / (1 + w), multiplier -1
LINE = qp.Problem(
    np.eye(1), np.zeros(1), np.zeros((0, 1)), np.zeros(0), np.eye(1), np.ones(1)
)


def test_scalar_example() -> None:
    for turn in solve(LINE, 9.0, 10.0, 4, updates=False):
        assert turn.x[0] == pytest.approx(turn.weight / (1 + turn.weight))
        assert turn.y[0] == pytest.approx(-turn.weight / (1 + turn.weight))
        assert turn.violation == pytest.approx(1 / (1 + turn.weight))
    rounds = solve(LINE, 9.0)
    # The error of the multiplier shrinks by 1 / (1 + 9) in every round.
    for k, turn in enumerate(rounds[:6]):
        assert turn.y[0] + 1 == pytest.approx(0.1 ** (k + 1), rel=1e-6)
    assert rounds[-1].violation <= 1e-9 and len(rounds) == 10


def test_fingertip_reaches_the_solution_of_the_qp() -> None:
    problem = duality.primal(200.0, TARGET)
    exact = qp.solve(problem)
    for growth in (1.0, 5.0):
        last = solve(problem, 1000.0, growth)[-1]
        assert last.x == pytest.approx(exact.x, abs=1e-7)
        assert last.z == pytest.approx(exact.z, abs=1e-5)


def test_multiplier_error_shrinks_by_the_eigenvalue_factor() -> None:
    problem = duality.primal(200.0, TARGET)
    exact = qp.solve(problem).z
    rounds = solve(problem, 200.0)
    errors = [float(np.linalg.norm(r.z - exact)) for r in rounds]
    predicted = factors(problem, exact > 1e-6, 200.0)
    assert errors[16] / errors[15] == pytest.approx(np.max(predicted), rel=1e-4)


def test_mixed_constraints_and_the_value() -> None:
    draw = np.random.default_rng(5)
    root = draw.normal(size=(4, 4))
    problem = qp.Problem(
        root @ root.T + np.eye(4), draw.normal(size=4), draw.normal(size=(3, 4)),
        np.array([0.1, -0.2, 0.3]), draw.normal(size=(1, 4)), np.array([0.4]),
    )
    exact = qp.solve(problem)
    last = solve(problem, 10.0, 3.0)[-1]
    assert last.x == pytest.approx(exact.x, abs=1e-6)
    assert last.y == pytest.approx(exact.y, abs=1e-5)
    # At the optimal multipliers the minimum over x is the optimal value for every weight.
    for weight in (0.5, 50.0):
        x, _, _ = minimize(problem, np.zeros(4), exact.z, exact.y, weight)
        assert x == pytest.approx(exact.x, abs=1e-6)
        best = exact.x @ (problem.P @ exact.x) / 2 + problem.q @ exact.x
        assert value(problem, x, exact.z, exact.y, weight) == pytest.approx(best)


def test_condition_number_grows_with_the_weight_of_the_penalty() -> None:
    corner = qp.Problem(
        np.diag([1.0, 1.0]), np.array([-2.0, 0.0]), np.array([[1.0, 0.0]]), np.array([1.0])
    )
    rounds = solve(corner, 10.0, 10.0, 4, updates=False)
    assert [r.condition for r in rounds] == pytest.approx([1 + r.weight for r in rounds])
    assert solve(corner, 10.0)[-1].condition == pytest.approx(11.0)
