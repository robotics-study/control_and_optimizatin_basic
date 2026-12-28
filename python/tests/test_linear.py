import math

import numpy as np
import pytest

from copt.control import linear
from copt.control.controllability import controllability
from copt.control.plants import rk4


@pytest.mark.parametrize("t", [0.0, 0.3, 10.0, 40.0])
def test_exponential_of_a_rotation_generator(t: float) -> None:
    turn = np.array([[0.0, t], [-t, 0.0]])
    exact = [[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]]
    assert np.allclose(linear.expm(turn), exact, atol=1e-13)


def test_exponential_of_a_jordan_block_contains_powers_of_t() -> None:
    m = np.array([[-1.0, 1, 0], [0, -1, 1], [0, 0, -1]]) * 2
    exact = math.exp(-2) * np.array([[1, 2, 2], [0, 1, 2], [0, 0, 1]])
    assert np.allclose(linear.expm(m), exact, rtol=1e-13)


def test_exponential_adds_exponents_only_for_commuting_matrices() -> None:
    a, b = np.array([[0.0, 1], [0, 0]]), np.array([[0.0, 0], [1, 0]])
    assert np.allclose(linear.expm(2 * a + 3 * a), linear.expm(2 * a) @ linear.expm(3 * a))
    assert not np.allclose(linear.expm(a + b), linear.expm(a) @ linear.expm(b), atol=0.1)


def test_series_alone_loses_all_digits() -> None:
    alone = linear.series(np.array([[-20.0]]), 170)[0, 0]
    assert abs(alone / math.exp(-20) - 1) > 1
    assert linear.expm(np.array([[-20.0]]))[0, 0] == pytest.approx(math.exp(-20), rel=1e-13)


def test_exponential_rejects_overflowed_entries() -> None:
    with pytest.raises(ValueError):
        linear.expm(np.array([[np.inf]]))


def test_cart_pole_matrices_and_modes() -> None:
    a, b = linear.cart(True)
    assert np.allclose(a[2:, 1], [-1.962, 19.62], atol=1e-6)
    assert np.allclose(b[:, 0], [0, 0, 1, -1 / 0.6], atol=1e-6)
    rate = math.sqrt(19.62)
    # The common center of mass stays at rest: 1.2 p + 0.2 * 0.6 theta = 0.
    mode = np.array([-0.1, 1.0, -0.1 * rate, rate])
    assert np.allclose(a @ mode, rate * mode, atol=1e-5)
    assert np.allclose(linear.expm(0.5 * a) @ mode, math.exp(0.5 * rate) * mode, atol=1e-4)
    # The double eigenvalue zero has one eigenvector, so the drift grows linearly.
    assert np.linalg.matrix_rank(a, tol=1e-6) == 3
    assert np.allclose(linear.expm(3 * a) @ [0, 0, 1, 0], [3, 0, 1, 0])


def test_hold_of_a_double_integrator() -> None:
    ad, bd = linear.discretise(np.array([[0.0, 1], [0, 0]]), np.array([[0.0], [1]]), 0.3)
    assert np.allclose(ad, [[1, 0.3], [0, 1]])
    assert np.allclose(bd[:, 0], [0.045, 0.3])


def test_hold_agrees_with_the_formula_for_an_invertible_matrix() -> None:
    a, b = np.array([[0.0, 1], [-4, -0.6]]), np.array([[0.0], [2]])
    ad, bd = linear.discretise(a, b, 0.7)
    assert np.allclose(ad, linear.expm(0.7 * a))
    assert np.allclose(bd, np.linalg.solve(a, (ad - np.eye(2)) @ b))


def test_two_short_periods_equal_a_long_one() -> None:
    a, b = linear.cart(True)
    half, whole = (linear.discretise(a, b, dt) for dt in (0.1, 0.2))
    assert np.allclose(half[0] @ half[0], whole[0])
    assert np.allclose(half[0] @ half[1] + half[1], whole[1])


def test_rk4_with_a_held_input_is_the_truncated_series() -> None:
    a, b = linear.cart(False)
    ad, bd = linear.truncated(a, b, 0.2, 4)
    x, u = np.array([0.1, 0.3, -0.2, 0.5]), np.array([1.5])
    assert np.allclose(rk4(lambda x, u: a @ x + b @ u, x, u, 0.2), ad @ x + bd @ u)


@pytest.mark.parametrize("order", [1, 4])
def test_global_error_has_the_order_of_the_method(order: int) -> None:
    a, b = linear.cart(False)
    x, us = np.array([0, 0.2, 0, 0.0]), np.ones((1, 1))
    exact = linear.rollout(*linear.discretise(a, b, 1.0), x, us)[-1]
    errors = []
    for n in (200, 400):
        step = linear.truncated(a, b, 1 / n, order)
        errors.append(np.max(np.abs(linear.rollout(*step, x, np.ones((n, 1)))[-1] - exact)))
    assert errors[0] / errors[1] == pytest.approx(2**order, rel=0.05)


def test_stability_limits_of_the_explicit_methods_on_an_oscillation() -> None:
    a, b = linear.cart(False)
    rate = math.sqrt(19.62)

    def radius(h: float, order: int) -> float:
        # The first and third state only follow the pole, so the oscillation is the 2 x 2 block.
        ad = linear.truncated(a, b, h, order)[0][np.ix_([1, 3], [1, 3])]
        return float(np.max(np.abs(np.linalg.eigvals(ad))))

    assert radius(0.05, 1) == pytest.approx(math.hypot(1, 0.05 * rate))
    limit = 2 * math.sqrt(2) / rate
    assert radius(0.99 * limit, 4) < 1 < radius(1.01 * limit, 4)


def test_sampling_at_half_the_oscillation_period_loses_controllability() -> None:
    a, b = np.array([[0.0, 1], [-19.62, 0]]), np.array([[0.0], [1 / 0.6]])
    half = math.pi / math.sqrt(19.62)
    ad, bd = linear.discretise(a, b, half)
    assert np.allclose(ad, -np.eye(2))
    assert np.linalg.matrix_rank(controllability(ad, bd), tol=1e-9) == 1
    ad, bd = linear.discretise(a, b, 0.5 * half)
    assert np.linalg.matrix_rank(controllability(ad, bd), tol=1e-9) == 2


def test_factors_of_the_modes_in_one_step() -> None:
    a = linear.cart(True)[0]
    up = linear.truncated(a, np.zeros((4, 1)), 0.1, 4)[0]
    assert np.max(np.linalg.eigvals(up).real) == pytest.approx(1.5571, abs=1e-4)
    euler = linear.truncated(a, np.zeros((4, 1)), 0.1, 1)[0]
    slowest, *_, fastest = np.sort(np.linalg.eigvals(euler).real)
    assert (slowest, fastest) == pytest.approx((0.5571, 1.4429), abs=1e-4)
