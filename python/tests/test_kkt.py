import math

import numpy as np
import pytest

from copt.control import linear, scenarios
from copt.control.lqr import lqr, riccati
from copt.convex import kkt
from copt.types import Array

SMALL = kkt.Program(np.diag([1.0, 2.0]), np.zeros(2), np.array([[1.0, 1.0]]), np.array([3.0]))
START = np.array([0.3, 0.2, 0.0, 0.0])


def control(steps: int, x: Array = START) -> tuple[kkt.Program, Array, Array, Array]:
    a, b = linear.discretise(*linear.cart(True), 0.05)
    end = lqr(a, b, scenarios.Q, scenarios.R)
    return kkt.horizon(a, b, scenarios.Q, scenarios.R, end.P, x, steps), a, b, end.P


def test_example_of_the_page() -> None:
    for x, y in (kkt.null_space(SMALL), kkt.schur(SMALL), kkt.solve_ordered(SMALL, [0, 1, 2])[:2]):
        assert np.allclose(x, [2, 1]) and np.allclose(y, [-2])


def test_indefinite_cost_with_positive_curvature_on_the_constraint() -> None:
    # -x1^2/2 + x2^2 on x1 = 1 has a minimum although P is indefinite.
    p = kkt.Program(np.diag([-1.0, 2.0]), np.zeros(2), np.array([[1.0, 0.0]]), np.array([1.0]))
    x, y = kkt.null_space(p)
    assert np.allclose(x, [1, 0]) and np.allclose(y, [1])


@pytest.mark.parametrize("p", [np.diag([1.0, 2.0]), np.diag([-1.0, 2.0]), np.diag([0.0, 1.0])])
def test_inertia_of_the_matrix(p: Array) -> None:
    k = kkt.Program(p, np.zeros(2), np.array([[1.0, 0.0]]), np.zeros(1)).matrix()
    signs = np.linalg.eigvalsh(k)
    assert np.sum(signs > 0) == 2 and np.sum(signs < 0) == 1


def test_every_order_gives_the_lqr_input_and_the_same_solution() -> None:
    program, a, b, _ = control(6)
    k = lqr(a, b, scenarios.Q, scenarios.R).K
    reference, multipliers = kkt.null_space(program)
    assert reference[0] == pytest.approx(-float((k @ START)[0]), rel=1e-6)
    for order in kkt.orders(4, 1, 6).values():
        x, y, d = kkt.solve_ordered(program, order)
        assert np.allclose(x, reference) and np.allclose(y, multipliers)
        assert np.sum(d > 0) == 30 and np.sum(d < 0) == 24


def test_elimination_by_stages_is_the_riccati_recursion() -> None:
    a, b = linear.discretise(*linear.cart(True), 0.05)
    p, steps = np.diag([3.0, 20, 1, 1]), 4
    program = kkt.horizon(a, b, scenarios.Q, scenarios.R, p, START, steps)
    d = kkt.solve_ordered(program, kkt.orders(4, 1, steps)["stages"])[2]
    for k in range(steps):
        # The pivots of the state block are those of P, the pivot of the input is R + B'PB.
        block, single = d[9 * k : 9 * k + 4], d[9 * k + 8]
        assert np.allclose(block, kkt.ldl(p)[1])
        assert single == pytest.approx(float((scenarios.R + b.T @ p @ b)[0, 0]))
        p = riccati(a, b, scenarios.Q, scenarios.R, p)[1]


def test_eliminating_states_first_leaves_the_condensed_hessian() -> None:
    program, a, b, end = control(5)
    order = kkt.orders(4, 1, 5)["condensed"]
    k = program.matrix()[np.ix_(order, order)]
    rest = k[40:, 40:] - k[40:, :40] @ np.linalg.solve(k[:40, :40], k[:40, 40:])
    power = [np.linalg.matrix_power(a, i) @ b for i in range(5)]
    forced = np.block([[power[i - j] if i >= j else 0 * b for j in range(5)] for i in range(5)])
    weight = np.kron(np.eye(5), scenarios.Q)
    weight[-4:, -4:] = end
    assert np.allclose(rest, forced.T @ weight @ forced + scenarios.R[0, 0] * np.eye(5))


def test_predicted_pattern_matches_the_numerical_factor() -> None:
    program = control(4)[0]
    k = program.matrix()
    for order in kkt.orders(4, 1, 4).values():
        lower = kkt.ldl(k[np.ix_(order, order)])[0]
        born = kkt.fill(k, order)
        assert np.all(born[np.abs(lower) > 1e-12] >= 0)
        before, after, _ = kkt.work(born)
        assert before == np.count_nonzero(np.tril(k, -1))
        assert after == np.sum(born >= 0) - len(k)


def test_growth_of_the_work_with_the_horizon() -> None:
    def products(steps: int, name: str) -> int:
        k = control(steps)[0].matrix()
        return kkt.work(kkt.fill(k, kkt.orders(4, 1, steps)[name]))[2]

    # With stages the work per step is constant.
    increments = np.diff([products(n, "stages") for n in (4, 6, 8, 10)])
    assert increments[0] == increments[1] == increments[2]
    assert products(24, "condensed") > 4 * products(12, "condensed")


def test_dense_arrow_depends_on_the_order() -> None:
    k = np.eye(6) * 10
    k[0], k[:, 0] = 1, 1
    k[0, 0] = 10
    assert kkt.work(kkt.fill(k, range(6)))[1] == 15
    assert kkt.work(kkt.fill(k, [5, 4, 3, 2, 1, 0]))[1] == 5


def test_zero_pivot_is_reported() -> None:
    with pytest.raises(ValueError):
        kkt.solve_ordered(SMALL, [2, 0, 1])


def test_newton_becomes_feasible_and_converges_quadratically() -> None:
    path = kkt.newton(
        lambda x: np.where(x > 0, -1 / x, np.nan), lambda x: np.diag(1 / x**2),
        np.array([[1.0, 2.0]]), np.array([4.0]), np.array([1.0, 3.0]),
    )
    assert np.allclose(path[-1].x, [2, 1]) and np.allclose(path[-1].y, [0.5])
    assert path[1].primal < 1e-12  # a full step satisfies linear equalities
    assert path[3].dual < path[2].dual ** 2


def test_damped_steps_scale_the_primal_residual() -> None:
    path = kkt.newton(
        lambda x: np.where(x > 0, -1 / x, np.nan), lambda x: np.diag(1 / x**2),
        np.array([[1.0, 1.0]]), np.array([1.0]), np.array([0.5, 8.0]),
    )
    assert path[1].size < 1
    for old, new in zip(path, path[1:], strict=False):
        assert new.primal == pytest.approx((1 - new.size) * old.primal, abs=1e-12)
    assert np.allclose(path[-1].x, 0.5)


def test_newton_on_the_constraint_equals_newton_without_it() -> None:
    a, x = np.array([[1.0, 2.0]]), np.array([3.0, 0.5])
    path = kkt.newton(lambda x: -1 / x, lambda x: np.diag(1 / x**2), a, np.array([4.0]), x)
    # x = (4 - 2 t, t) removes the constraint and leaves f(t) = -log(4 - 2t) - log t.
    t = 0.5
    slope = 2 / (4 - 2 * t) - 1 / t
    curvature = 4 / (4 - 2 * t) ** 2 + 1 / t**2
    assert path[1].size == 1
    assert path[1].x[1] == pytest.approx(t - slope / curvature)
    assert math.isclose(path[1].x[0], 4 - 2 * path[1].x[1])


def test_refinement_removes_the_error_of_the_regularisation() -> None:
    k, right = SMALL.matrix(), SMALL.right()
    shifted, z, errors = k + 0.01 * np.diag([1.0, 1, -1]), np.zeros(3), []
    for _ in range(3):
        z = z + np.linalg.solve(shifted, right - k @ z)
        errors.append(np.max(np.abs(z - [2, 1, -2])))
    assert errors == pytest.approx([0.01664, 1.426e-4, 9.285e-7], rel=1e-3)
