"""SQP on the problems of Hock and Schittkowski and on the path past obstacles."""

import numpy as np
import pytest

from copt.control.detour import bent, clearance, program
from copt.control.scenarios import detour
from copt.convex.sqp import Problem, Rows, Settings, convexify, residual, solve
from copt.convex.sqp import local as at
from copt.types import Array

HS6 = Problem(
    lambda x: float((1 - x[0]) ** 2), lambda x: np.array([-2 * (1 - x[0]), 0.0]),
    lambda x, z, y: np.array([[2 - 20 * y[0], 0.0], [0.0, 0.0]]),
    equality=Rows(
        lambda x: np.array([10 * (x[1] - x[0] ** 2)]), lambda x: np.array([[-20 * x[0], 10.0]])
    ),
)
HS7 = Problem(
    lambda x: float(np.log(1 + x[0] ** 2) - x[1]),
    lambda x: np.array([2 * x[0] / (1 + x[0] ** 2), -1.0]),
    lambda x, z, y: np.diag([
        2 * (1 - x[0] ** 2) / (1 + x[0] ** 2) ** 2 + y[0] * (4 + 12 * x[0] ** 2), 2 * y[0],
    ]),
    equality=Rows(
        lambda x: np.array([(1 + x[0] ** 2) ** 2 + x[1] ** 2 - 4]),
        lambda x: np.array([[4 * x[0] * (1 + x[0] ** 2), 2 * x[1]]]),
    ),
)


def pairs(x: Array) -> Array:
    """Second derivatives of the product x1 x2 x3 x4."""
    return np.array([
        [0.0 if i == j else np.prod([x[k] for k in range(4) if k not in (i, j)]) for j in range(4)]
        for i in range(4)
    ])


def curvature71(x: Array, z: Array, y: Array) -> Array:
    a, b = x[3], 2 * x[0] + x[1] + x[2]
    h = np.array([[2 * a, a, a, b], [a, 0, 0, x[0]], [a, 0, 0, x[0]], [b, x[0], x[0], 0]])
    return np.asarray(h - z[0] * pairs(x) + 2 * y[0] * np.eye(4))


HS71 = Problem(
    lambda x: float(x[0] * x[3] * (x[0] + x[1] + x[2]) + x[2]),
    lambda x: np.array([
        x[3] * (2 * x[0] + x[1] + x[2]), x[0] * x[3], x[0] * x[3] + 1, x[0] * (x[0] + x[1] + x[2]),
    ]),
    curvature71,
    Rows(
        lambda x: np.concatenate([[25 - np.prod(x)], 1 - x, x - 5]),
        lambda x: np.vstack([
            [-np.prod(np.delete(x, i)) for i in range(4)], -np.eye(4), np.eye(4),
        ]),
    ),
    Rows(lambda x: np.array([x @ x - 40]), lambda x: 2 * x[None]),
)


def circle(weight: float) -> Problem:
    """minimize weight (|x|^2 - 1) - x1 on the unit circle: x = (1, 0), y = 1/2 - weight."""
    return Problem(
        lambda x: float(weight * (x @ x - 1) - x[0]), lambda x: 2 * weight * x - [1.0, 0.0],
        lambda x, z, y: 2 * (weight + y[0]) * np.eye(2),
        equality=Rows(lambda x: np.array([x @ x - 1]), lambda x: 2 * x[None]),
    )


@pytest.mark.parametrize(("problem", "start", "best", "cost"), [
    (HS6, [-1.2, 1.0], [1.0, 1.0], 0.0),
    (HS7, [2.0, 2.0], [0.0, 3**0.5], -(3**0.5)),
    (HS71, [1.0, 5.0, 5.0, 1.0], [1.0, 4.7429994, 3.8211503, 1.3794082], 17.0140173),
])
def test_published_solutions(
    problem: Problem, start: list[float], best: list[float], cost: float
) -> None:
    found = solve(problem, np.array(start))
    last = found.steps[-1]
    assert found.status == "converged" and len(found.steps) <= 12
    assert last.x == pytest.approx(best, abs=1e-5) and last.cost == pytest.approx(cost, abs=1e-6)
    assert residual(at(problem, last.x), last.z, last.y) <= 1e-6


NEAR = np.array([np.cos(0.1), np.sin(0.1)])


def test_quadratic_convergence() -> None:
    """The error of x and y together is at least squared by every step."""
    known = np.zeros(0), np.array([-1.5])
    found = solve(circle(2.0), NEAR, Settings(tolerance=1e-12), known)
    errors = [float(np.linalg.norm(s.x - [1, 0])) + abs(float(s.y[0]) + 1.5) for s in found.steps]
    assert found.status == "converged" and len(errors) <= 5
    assert all(b <= a**2 + 1e-15 for a, b in zip(errors, errors[1:], strict=False))


def test_second_order_correction_accepts_the_full_step() -> None:
    """The full step shortens the distance from 0.1 to 0.005, yet it raises the merit function."""
    known = np.zeros(0), np.array([-1.5])
    plain = solve(circle(2.0), NEAR, Settings(correction=False, limit=1), known)
    better = solve(circle(2.0), NEAR, Settings(limit=1), known)
    assert plain.steps[1].length < 1 and not plain.steps[1].corrected
    assert better.steps[1].length == 1 and better.steps[1].corrected


def test_convexify_keeps_the_newton_step() -> None:
    h, row = np.diag([1.0, -1.0]), np.array([[0.0, 1.0]])
    changed, weight, shift = convexify(h, row)
    assert weight > 1 and shift == 0 and np.min(np.linalg.eigvalsh(changed)) > 0
    # A row along the first axis cannot repair the second one.
    changed, weight, shift = convexify(h, np.array([[1.0, 0.0]]))
    assert weight == 0 and shift > 1 and np.min(np.linalg.eigvalsh(changed)) > 0


def test_infeasible_problems_end_at_a_minimum_of_the_violation() -> None:
    nothing = Problem(
        lambda x: float(x @ x), lambda x: 2 * x, lambda x, z, y: 2 * np.eye(1),
        Rows(lambda x: x**2 + 1, lambda x: 2 * x[None]),
    )
    found = solve(nothing, np.ones(1))
    assert found.status == "infeasible" and found.steps[-1].x == pytest.approx([0.0], abs=1e-6)
    # Two equal rows of the Jacobian with different right-hand sides.
    clash = Problem(
        lambda x: float(x @ x) / 2, lambda x: x, lambda x, z, y: np.eye(2),
        equality=Rows(lambda x: np.array([x[0], x[0] - 1]), lambda x: np.array([[1.0, 0]] * 2)),
    )
    assert solve(clash, np.zeros(2)).status == "infeasible"


def test_wrong_derivatives_stall_and_the_limit_is_reported() -> None:
    wrong = Problem(lambda x: float(x @ x), lambda x: -2 * x, lambda x, z, y: np.eye(1))
    assert solve(wrong, np.ones(1)).status == "stalled"
    assert solve(HS71, np.array([1.0, 5, 5, 1]), Settings(limit=2)).status == "limit"
    free = Problem(lambda x: float(x @ x), lambda x: 2 * x, lambda x, z, y: 2 * np.eye(1))
    assert solve(free, np.ones(1)).steps[-1].x == pytest.approx([0.0])


def test_derivatives_of_the_path_problem() -> None:
    task, eps = detour(1.2), 1e-6
    problem = program(task)
    x = bent(task, 0.4) + 0.01 * np.arange(2 * task.points)
    assert problem.inequality is not None
    draw = np.random.default_rng(1)
    z = draw.uniform(size=len(problem.inequality.value(x)))

    def slope(v: Array) -> Array:
        assert problem.inequality is not None
        return problem.gradient(v) + problem.inequality.jacobian(v).T @ z

    for i, e in enumerate(eps * np.eye(len(x))):
        assert (problem.cost(x + e) - problem.cost(x - e)) / (2 * eps) == pytest.approx(
            problem.gradient(x)[i], abs=1e-5
        )
        rows = (problem.inequality.value(x + e) - problem.inequality.value(x - e)) / (2 * eps)
        assert rows == pytest.approx(problem.inequality.jacobian(x)[:, i], abs=1e-6)
        assert (slope(x + e) - slope(x - e)) / (2 * eps) == pytest.approx(
            problem.hessian(x, z, np.zeros(0))[:, i], abs=1e-5
        )


def test_path_past_the_obstacles() -> None:
    costs = {}
    for bend in (0.0, 0.3, 1.0, -1.0):
        task = detour(1.2)
        found = solve(program(task), bent(task, bend))
        assert found.status == "converged"
        last = found.steps[-1]
        points = last.x.reshape(-1, 2)
        for disc in task.discs:
            away = np.linalg.norm(points - disc[:2], axis=1)
            assert np.min(away) >= disc[2] - 1e-6
        costs[bend] = last.cost
        if bend == 0.3:
            assert any(s.elastic for s in found.steps)
    # The three routes are different local minima.
    assert costs[0.0] == pytest.approx(costs[0.3], abs=1e-5)
    assert costs[0.0] < costs[1.0] - 0.5 < costs[-1.0]


def test_segments_between_the_points_can_cut_an_obstacle() -> None:
    task = detour(1.2)
    x = solve(program(task), bent(task, 1.0)).steps[-1].x
    # A chord of length s cuts a circle of radius r by up to r - sqrt(r^2 - s^2 / 4).
    assert -0.05 < clearance(task, x) < 0
    assert clearance(task, bent(task, 1.0)) > clearance(task, bent(task, 0.0))
    # The corridor of half-width 0.2 m has no free passage, but the points jump over the obstacles.
    narrow = detour(0.2)
    jump = solve(program(narrow), bent(narrow, 0.1))
    assert jump.status == "converged" and clearance(narrow, jump.steps[-1].x) < -0.1
