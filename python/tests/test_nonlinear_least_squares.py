"""Nonlinear least squares: the trust-region step, local rates, scaling and identification."""

from collections.abc import Callable

import numpy as np
import pytest

from copt.control.identify import TRUE, fitting, motion, record
from copt.control.plants import cart_pole, cartpole
from copt.convex.nonlinear import Problem, solve, trust_step
from copt.types import Array


def curved(bend: float) -> Problem:
    """r = (x + 1, bend x^2 + x - 1) with a stationary point at 0, J'J = 2 and S = -2 bend."""
    return Problem(
        lambda x: np.array([x[0] + 1, bend * x[0] ** 2 + x[0] - 1]),
        lambda x: np.array([[1.0], [2 * bend * x[0] + 1]]),
    )


ROSENBROCK = Problem(
    lambda x: np.array([10 * (x[1] - x[0] ** 2), 1 - x[0]]),
    lambda x: np.array([[-20 * x[0], 10.0], [-1.0, 0.0]]),
)


def test_trust_step_satisfies_the_optimality_conditions() -> None:
    draw = np.random.default_rng(2)
    j, r = draw.normal(size=(7, 4)), draw.normal(size=7)
    free = np.linalg.lstsq(j, -r, rcond=None)[0]
    inside, zero = trust_step(j, r, 10 * float(np.linalg.norm(free)))
    assert zero == 0 and inside == pytest.approx(free)
    for radius in (0.5, 0.1, 1e-3):
        p, damping = trust_step(j, r, radius * float(np.linalg.norm(free)))
        assert np.linalg.norm(p) == pytest.approx(radius * np.linalg.norm(free), rel=1e-9)
        assert damping > 0
        assert (j.T @ j + damping * np.eye(4)) @ p == pytest.approx(-j.T @ r)
        others = draw.normal(size=(200, 4))
        others *= np.linalg.norm(p) / np.linalg.norm(others, axis=1)[:, None]
        best = np.linalg.norm(j @ p + r)
        assert np.all(np.linalg.norm(others @ j.T + r, axis=1) >= best - 1e-12)


def test_trust_step_of_a_rank_deficient_jacobian_is_the_shortest_one() -> None:
    j, r = np.array([[1.0, 1.0], [0.0, 0.0]]), np.array([-2.0, 5.0])
    assert trust_step(j, r, 10.0)[0] == pytest.approx([1.0, 1.0])
    assert trust_step(j, r, 0.5)[0] == pytest.approx([0.5 / 2**0.5] * 2)


@pytest.mark.parametrize("bend", [0.5, -0.5, 0.1])
def test_gauss_newton_error_shrinks_by_the_predicted_factor(bend: float) -> None:
    fit = solve(curved(bend), np.array([1e-3]), "gauss-newton", tolerance=1e-14, limit=5)
    errors = [s.x[0] for s in fit.steps]
    assert errors[2] / errors[1] == pytest.approx(bend, rel=2e-2)


def test_gauss_newton_leaves_a_minimum_with_a_large_residual() -> None:
    """The second derivative at 0 is 2 - 2 bend = 6 > 0, but the error factor is -2."""
    start = np.array([1e-3])
    away = solve(curved(-2.0), start, "gauss-newton", limit=5)
    assert abs(away.steps[5].x[0]) > 20e-3
    for method in ("marquardt", "trust-region"):
        fit = solve(curved(-2.0), start, method)  # type: ignore[arg-type]
        assert fit.status == "converged" and abs(fit.steps[-1].x[0]) < 1e-6


def test_quadratic_convergence_without_residual() -> None:
    fit = solve(ROSENBROCK, np.array([-1.2, 1.0]))
    assert fit.status == "converged" and fit.steps[-1].x == pytest.approx([1.0, 1.0])
    costs = [s.cost for s in fit.steps]
    assert all(b <= a for a, b in zip(costs, costs[1:], strict=False))


@pytest.mark.parametrize("method", ["gauss-newton", "marquardt", "trust-region"])
def test_iterates_do_not_depend_on_the_units(method: str) -> None:
    unit = np.array([1e3, 1e-2])
    other = Problem(
        lambda x: ROSENBROCK.residual(x / unit), lambda x: ROSENBROCK.jacobian(x / unit) / unit
    )
    start = np.array([-1.2, 1.0])
    first = solve(ROSENBROCK, start, method, limit=8)  # type: ignore[arg-type]
    second = solve(other, unit * start, method, limit=8)  # type: ignore[arg-type]
    assert len(first.steps) == len(second.steps)
    for a, b in zip(first.steps, second.steps, strict=True):
        assert unit * a.x == pytest.approx(b.x, rel=1e-6, abs=1e-9)


def scalar(r: Callable[[Array], Array], dr: Callable[[Array], Array]) -> Problem:
    return Problem(r, lambda x: dr(x)[None])


def test_failures_are_reported() -> None:
    flat = scalar(lambda x: x**2 + 1, lambda x: 2 * x)
    # At x = 0 the gradient vanishes, next to it the Jacobian of the first variable is zero.
    assert solve(flat, np.zeros(1), "gauss-newton").status == "converged"
    singular = Problem(lambda x: np.array([x[0], 1.0]), lambda x: np.array([[1.0, 0], [0, 0]]))
    assert solve(singular, np.ones(2), "gauss-newton").status == "singular"
    with np.errstate(invalid="ignore", divide="ignore"):
        root = scalar(lambda x: np.sqrt(x) - 3, lambda x: 0.5 / np.sqrt(x))
        log = scalar(np.log, lambda x: 1 / x)
        assert solve(log, np.array([5.0]), "gauss-newton").status == "diverged"
        for method in ("marquardt", "trust-region"):
            fit = solve(log, np.array([5.0]), method)  # type: ignore[arg-type]
            assert fit.steps[-1].x == pytest.approx([1.0])
        assert solve(root, np.ones(1), limit=1).status == "limit"
    # The tolerance zero is never met, so the step finally vanishes in the rounding of x.
    assert solve(ROSENBROCK, np.array([-1.2, 1.1]), tolerance=0.0).status in (
        "stalled", "converged"
    )
    assert solve(curved(0.5), np.ones(1), tolerance=0.0).status == "stalled"


def test_parametric_plant_is_the_plant_of_the_site() -> None:
    x, u = np.array([0.1, 0.7, -0.3, 1.1]), np.array([2.0])
    assert cart_pole(1.0, 0.2, 0.6)(x, u) == pytest.approx(cartpole(x, u), abs=0)
    # Without a force only the ratio of the masses acts on the motion.
    still = np.zeros(1)
    assert cart_pole(3.0, 0.6, 0.6)(x, still) == pytest.approx(cartpole(x, still))


def test_identification_recovers_the_parameters() -> None:
    exact = fitting(record(50, 4.0, 0.0, 0.0, 1))
    for method in ("marquardt", "trust-region"):
        fit = solve(exact, np.array([1.5, 0.5, 1.0]), method)  # type: ignore[arg-type]
        assert fit.status == "converged" and fit.steps[-1].x == pytest.approx(TRUE, rel=1e-6)
    noisy = fitting(record(50, 4.0, 1.0, 0.0, 1))
    fit = solve(noisy, np.array([1.5, 0.5, 1.0]))
    assert fit.steps[-1].x == pytest.approx(TRUE, rel=0.02)
    # 100 samples minus 3 parameters: twice the cost has the mean 97 and the deviation 14.
    assert abs(2 * fit.steps[-1].cost - 97) < 3 * 14


def test_without_a_force_only_the_mass_ratio_is_identifiable() -> None:
    problem = fitting(record(50, 0.0, 0.0, 0.0, 1))
    sizes = np.linalg.svd(problem.jacobian(TRUE) * TRUE, compute_uv=False)
    assert sizes[2] < 1e-6 * sizes[1]
    x = solve(problem, np.array([1.2, 0.3, 0.7]), "marquardt").steps[-1].x
    assert x[1] / x[0] == pytest.approx(0.2, rel=1e-3) and x[2] == pytest.approx(0.6, rel=1e-3)


def test_residuals_outside_the_domain_are_nan() -> None:
    problem = fitting(record(5, 1.0, 0.0, 0.0, 1))
    assert np.all(np.isnan(problem.residual(np.array([-1.0, 0.2, 0.6]))))
    assert motion(TRUE, np.zeros(3)).shape == (4, 4)
