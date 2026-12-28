import numpy as np
import pytest

from copt import certificates
from copt.convex import sdp
from copt.convex.qp import Problem as Qp
from copt.convex.qp import solve as solve_qp
from copt.convex.sdp import Inequality, Problem, solve
from copt.convex.symmetric import eigen, power, smallest
from copt.types import Array


def random(n: int, seed: int) -> Array:
    a = np.random.default_rng(seed).normal(size=(n, n))
    return np.asarray(a + a.T)


@pytest.mark.parametrize("n", [1, 2, 5, 9])
def test_jacobi_method_diagonalizes(n: int) -> None:
    a = random(n, n)
    values, v = eigen(a)
    assert np.allclose(values, np.linalg.eigvalsh(a))
    assert np.allclose(v.T @ v, np.eye(n))
    assert np.allclose(v @ np.diag(values) @ v.T, a)


def test_powers_and_repeated_eigenvalues() -> None:
    a = random(4, 1)
    a = a @ a + np.eye(4)
    assert np.allclose(power(a, -0.5) @ a @ power(a, -0.5), np.eye(4))
    assert np.allclose(eigen(3 * np.eye(4))[0], 3)
    assert smallest(np.zeros((2, 2))) == 0


@pytest.mark.parametrize("n", [2, 3, 6])
def test_largest_eigenvalue(n: int) -> None:
    a = random(n, 10 + n)
    s = solve(sdp.largest_eigenvalue(a))
    values, v = eigen(a)
    assert s.status == "solved"
    assert s.x[0] == pytest.approx(values[-1], abs=1e-6)
    # The dual solution is the projection on the eigenvector.
    assert np.allclose(s.z[0], np.outer(v[:, -1], v[:, -1]), atol=1e-5)


def test_two_by_two_matrix_with_a_known_solution() -> None:
    # x1 + x2 subject to x1 x2 >= 1 and x1 >= 0
    slopes = np.array([[[1.0, 0], [0, 0]], [[0.0, 0], [0, 1]]])
    s = solve(Problem(np.ones(2), [Inequality(np.array([[0.0, 1], [1, 0]]), slopes)]))
    assert np.allclose(s.x, 1, atol=1e-6)
    assert np.allclose(s.z[0], [[1, -1], [-1, 1]], atol=1e-6)


def test_diagonal_blocks_are_a_linear_program() -> None:
    g, h = np.array([[1.0, 2], [3, 1], [-1, 0], [0, -1]]), np.array([4.0, 6, 0, 0])
    c = np.array([-1.0, -1])
    blocks = [Inequality(np.array([[b]]), -row[:, None, None])
              for row, b in zip(g, h, strict=True)]
    s = solve(Problem(c, blocks))
    assert np.allclose(s.x, [1.6, 1.2], atol=1e-6)
    lp = solve_qp(Qp(1e-9 * np.eye(2), c, g, h, np.zeros((0, 2)), np.zeros(0)))
    assert np.allclose(s.x, lp.x, atol=1e-5)
    assert np.allclose([z[0, 0] for z in s.z], lp.z, atol=1e-5)


@pytest.mark.parametrize("seed", range(6))
def test_optimality_conditions_of_random_programs(seed: int) -> None:
    rng = np.random.default_rng(seed)
    n, m = 4, 3
    slopes = np.array([random(n, 100 * seed + i) for i in range(m)])
    root, dual = rng.normal(size=(2, n, n))
    base = root @ root.T - np.tensordot(rng.normal(size=m), slopes, 1)
    problem = Problem(np.einsum("ijk,jk->i", slopes, dual @ dual.T), [Inequality(base, slopes)])
    s = solve(problem)
    slack, z = base + problem.blocks[0].move(s.x), s.z[0]
    assert s.status == "solved"
    assert smallest(slack) > -1e-6 and smallest(z) > -1e-6
    assert np.allclose(problem.blocks[0].against(z), problem.c, atol=1e-6)
    assert np.allclose(slack @ z, 0, atol=1e-2)  # of the order of the root of tr(SZ)
    # The gap c'x + tr(F0 Z) equals tr(F(x) Z).
    assert problem.c @ s.x + np.sum(base * z) == pytest.approx(np.sum(slack * z), abs=1e-6)


def scalar(base: float, slope: float) -> Inequality:
    return Inequality(np.array([[base]]), np.array([[[slope]]]))


def test_certificates() -> None:
    apart = Problem(np.ones(1), [scalar(-1, 1), scalar(0, -1)])  # x >= 1 and x <= 0
    s = solve(apart)
    assert s.status == "infeasible"
    assert -s.z[0][0, 0] < 0 and s.z[0][0, 0] == pytest.approx(s.z[1][0, 0])
    assert solve(Problem(-np.ones(1), [scalar(-1, 1)])).status == "unbounded"


def test_duality_gap_disappears_under_a_perturbation() -> None:
    for delta in (1e-1, 1e-3):
        s = solve(sdp.separated(delta))
        assert s.status == "solved"
        assert s.x[0] == pytest.approx(-1 - delta, abs=1e-6)


def test_without_a_strictly_feasible_point_rounding_decides_the_result() -> None:
    # x1 = 0 is the only feasible value, but the method does not detect it.
    found = certificates.with_rounding(30)
    assert all(s.status == "stalled" for s in found)
    assert np.ptp([s.x[0] for s in found]) > 0.1


def test_singular_system_stops_the_method() -> None:
    twice = Inequality(np.eye(1), np.ones((2, 1, 1)))
    assert solve(Problem(np.array([1.0, 2.0]), [twice])).status == "stalled"


def test_quadratic_on_the_disc_by_the_s_procedure() -> None:
    # The largest value of x1^2 + x2 on the unit disc is 5/4, attained for the multiplier 1.
    slopes = np.array([np.diag([0.0, 0, 1]), np.diag([1.0, 1, -1])])
    base = np.array([[-1.0, 0, 0], [0, 0, -0.5], [0, -0.5, 0]])
    s = solve(Problem(np.array([1.0, 0]), [Inequality(base, slopes), Inequality(
        np.zeros((1, 1)), np.array([[[0.0]], [[1.0]]]))]))
    assert np.allclose(s.x, [1.25, 1], atol=1e-6)


def test_section_of_the_cone() -> None:
    assert smallest(sdp.coordinates(np.array([3.0, 4, 5]))) == pytest.approx(0, abs=1e-12)
    p, q = np.array([1.0, 2, 3]), np.array([-1.0, 0.5, 2])
    assert np.sum(sdp.coordinates(p) * sdp.coordinates(q)) == pytest.approx(p @ q)
    # A horizontal plane cuts the cone in the unit circle.
    s = solve(sdp.section(0, 0.7))
    assert np.allclose(s.x, [-np.cos(0.7), -np.sin(0.7)], atol=1e-6)
    # Beyond 45 degrees the section is a hyperbola and some objectives have no lower bound.
    assert solve(sdp.section(np.radians(60), np.pi)).status in ("unbounded", "solved")
    assert {solve(sdp.section(np.radians(60), a)).status for a in (0.0, np.pi)} == {
        "solved", "unbounded"}
