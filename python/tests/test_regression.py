import math

import numpy as np
import pytest

from copt.control.scenarios import FRICTION, SPIKE, friction
from copt.convex import qp, regression
from copt.types import Array

LINE = np.array([[1.0, 1], [1, 2], [1, 3]])
TORQUE = np.array([0.7, 0.8, 1.2])


def test_example_of_the_page() -> None:
    x = regression.least_squares(LINE, TORQUE)
    assert np.allclose(x, [0.4, 0.25])
    assert np.allclose(LINE @ x - TORQUE, [-0.05, 0.1, -0.05])


def test_residual_is_orthogonal_to_the_columns() -> None:
    a, y = friction(0.2, 3.8, 3, 4)
    x = regression.least_squares(a, y)
    assert np.allclose(a.T @ (a @ x - y), 0, atol=1e-12)


def test_householder_gives_an_orthogonal_factor() -> None:
    a = np.array([[2.0, -1, 0], [1, 3, 1], [-2, 0, 4], [0, 1, 1]])
    r, reflections = regression.householder(a)
    q = np.array([regression.rotate(reflections, e) for e in np.eye(4)])
    assert np.allclose(q.T @ q, np.eye(4))
    assert np.allclose(q @ np.triu(r), a)
    assert np.allclose(np.tril(r, -1), 0, atol=1e-14)


def test_dependent_columns_are_rejected() -> None:
    with pytest.raises(ValueError):
        regression.least_squares(np.ones((3, 2)), TORQUE)
    with pytest.raises(ValueError):
        regression.least_squares(np.ones((1, 2)), np.ones(1))


def test_triangularisation_survives_where_the_normal_equations_fail() -> None:
    e = 1e-9
    a = np.array([[1.0, 1], [e, 0], [0, e]])
    assert np.linalg.matrix_rank(a.T @ a) == 1  # 1 + e^2 is rounded to 1
    assert np.allclose(regression.least_squares(a, np.array([2.0, e, e])), [1, 1], rtol=1e-6)


@pytest.mark.parametrize("shape", [(5, 3), (3, 3), (2, 4)])
def test_singular_values(shape: tuple[int, int]) -> None:
    a = np.array([math.sin(1.7 * k * k + 1) for k in range(math.prod(shape))]).reshape(shape)
    u, sizes, v = regression.svd(a)
    assert np.allclose(u * sizes @ v.T, a)
    assert np.allclose(v.T @ v, np.eye(shape[1]))
    expected = np.zeros(shape[1])
    expected[: min(shape)] = np.linalg.svd(a, compute_uv=False)
    assert np.allclose(sizes, expected, atol=1e-12)


def test_minimum_norm_solution() -> None:
    wide, b = np.array([[1.0, 2, 0, -1], [0, 1, -1, 1]]), np.array([1.0, 2])
    x = regression.minimum_norm(wide, b)
    assert np.allclose(x, wide.T @ np.linalg.solve(wide @ wide.T, b))
    # Dependent columns share the coefficient equally.
    assert np.allclose(regression.minimum_norm(np.ones((3, 2)), np.full(3, 4.0)), [2, 2])


def test_ridge_scales_the_components_along_the_singular_vectors() -> None:
    a, y = friction(1.8, 2.2, 0, 2)
    u, sizes, v = regression.svd(a)
    expected = v @ (sizes / (sizes**2 + 0.3) * (u.T @ y))
    assert np.allclose(regression.ridge(a, y, 0.3), expected)
    assert np.allclose(regression.ridge(a, y, 1e12), 0, atol=1e-9)
    assert np.allclose(regression.ridge(a, y, 1e12, FRICTION), FRICTION, atol=1e-9)


def test_small_ridge_weight_reduces_the_mean_square_error() -> None:
    a, _ = friction(1.8, 2.2, 0, 0)
    _, sizes, v = regression.svd(a)
    along = v.T @ FRICTION

    def error(weight: float) -> float:
        """Variance and squared bias for noise with standard deviation 0.05."""
        spread = 0.05**2 * sizes**2 + weight**2 * along**2
        return float(np.sum(spread / (sizes**2 + weight) ** 2))

    assert error(1e-3) < error(0) and error(0.02) < error(1e-3)
    measured = [regression.least_squares(*friction(1.8, 2.2, 0, s)) - FRICTION for s in range(400)]
    assert np.mean(np.sum(np.square(measured), axis=1)) == pytest.approx(error(0), rel=0.2)


def test_huber_matches_the_quadratic_program() -> None:
    a, y = friction(0.2, 3.8, 4, 1)
    m, limit = len(y), 0.067
    fit = regression.huber(a, y, limit)
    # minimize u'u / 2 + limit 1'v subject to -u - v <= Ax - y <= u + v, 0 <= u <= limit, v >= 0
    eye, none = np.eye(m), np.zeros((m, m))
    cost = np.zeros((2 + 2 * m,) * 2)
    cost[2 : 2 + m, 2 : 2 + m] = eye
    thin = np.zeros((m, 2))
    g = np.block([[a, -eye, -eye], [-a, -eye, -eye], [thin, -eye, none], [thin, eye, none],
                  [thin, none, -eye]])
    h = np.concatenate([y, -y, np.zeros(m), np.full(m, limit), np.zeros(m)])
    slope = np.concatenate([np.zeros(2 + m), np.full(m, limit)])
    found = qp.solve(qp.Problem(cost, slope, g, h))
    assert found.solved
    assert np.allclose(fit.x, found.x[:2], atol=1e-6)


def test_huber_cost_never_increases_and_outliers_lose_weight() -> None:
    a, y = friction(0.2, 3.8, 4, 1)
    fit = regression.huber(a, y, 0.067)
    assert np.all(np.diff(fit.costs) <= 1e-12)
    far = np.abs(y - a @ FRICTION) > SPIKE / 2
    assert np.sum(far) == 4
    assert np.max(fit.weights[far]) < 0.06 < np.min(fit.weights[~far])


def test_huber_limits_are_least_squares_and_the_median() -> None:
    a, y = np.ones((3, 1)), np.array([1.0, 2, 6])
    assert regression.huber(a, y, 100).x[0] == pytest.approx(3)
    assert regression.huber(a, y, 1e-3).x[0] == pytest.approx(2, abs=2e-3)
    assert regression.penalty(np.array([0.5, -3]), 1.0) == pytest.approx(0.125 + 2.5)


def test_one_outlier_has_a_bounded_influence() -> None:
    def shift(size: float) -> Array:
        return regression.huber(LINE, TORQUE + np.array([0, size, 0]), 0.1).x

    assert np.allclose(shift(10), shift(1000), atol=1e-6)


def test_huber_does_not_protect_against_a_distant_regressor() -> None:
    a = np.column_stack([np.ones(5), [1.0, 2, 3, 4, 20]])
    y = a @ FRICTION
    y[4] = 2.0
    assert regression.least_squares(a, y)[1] == pytest.approx(0.0596, abs=1e-4)
    assert regression.huber(a, y, 0.067).x[1] == pytest.approx(0.0590, abs=1e-4)
