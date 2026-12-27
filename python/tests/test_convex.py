import numpy as np
import pytest

from copt.convex import barrier, descent, duality, forces, functions, qp, sets
from copt.convex.functions import DoubleWell, Function, LogSumExp, Quadratic, SmoothNorm
from copt.measure import polytope

CONVEX: list[Function] = [Quadratic(10), LogSumExp(), SmoothNorm()]
HALF = np.array([1.0, 0.5, 0.8])
SETS: list[sets.Projector] = [
    lambda x: sets.ball(x, 1.0), lambda x: sets.box(x, HALF), lambda x: sets.friction_cone(x, 0.6),
]


@pytest.mark.parametrize("project", SETS)
def test_projection_is_nearest_and_separates(project: sets.Projector) -> None:
    rng = np.random.default_rng(0)
    for x in rng.normal(size=(50, 3)) * 2:
        p = project(x)
        assert np.allclose(project(p), p, atol=1e-12)
        if np.allclose(p, x):
            continue
        a, b = sets.separator(x, p)
        inside = np.array([project(z) for z in rng.normal(size=(50, 3)) * 2])
        assert a @ x > b
        assert np.max(inside @ a) <= b + 1e-9
        assert np.min(np.linalg.norm(inside - x, axis=1)) >= np.linalg.norm(p - x) - 1e-9


def test_only_the_shell_loses_its_chords() -> None:
    a, b = np.array([1.0, 0, 0.1]), np.array([-1.0, 0, 0.1])
    assert sets.chord_outside(lambda x: sets.ball(x, 1.2), a, b) == 0
    assert sets.chord_outside(lambda x: sets.shell(x, 0.6, 1.2), a, b) > 0.4
    assert np.linalg.norm(sets.shell(np.zeros(3), 0.6, 1.2)) == 0.6


@pytest.mark.parametrize("f", [*CONVEX, DoubleWell()])
def test_derivatives(f: Function) -> None:
    x, eps = np.array([0.7, -0.4]), 1e-5
    steps = eps * np.eye(2)
    slope = [(f.value(x + e) - f.value(x - e)) / (2 * eps) for e in steps]
    bend = [(f.gradient(x + e) - f.gradient(x - e)) / (2 * eps) for e in steps]
    assert np.allclose(f.gradient(x), slope, atol=1e-8)
    assert np.allclose(f.hessian(x), bend, atol=1e-8)


def test_convexity_conditions() -> None:
    rng = np.random.default_rng(1)
    for x, y in rng.normal(size=(100, 2, 2)) * 2:
        for f in CONVEX:
            assert functions.tangent(f, x, y) <= f.value(y) + 1e-12
            assert functions.jensen_gap(f, x, y, 0.3) >= -1e-12
            assert np.min(np.linalg.eigvalsh(f.hessian(x))) >= -1e-12
    a, b = np.array([1.0, 0]), np.array([-1.0, 0])
    assert functions.jensen_gap(DoubleWell(), a, b, 0.5) < 0


def test_newton_needs_one_step_on_a_quadratic_and_few_elsewhere() -> None:
    x = np.array([2.0, 1.0])
    assert len(descent.minimise(Quadratic(100), x, "newton")) == 2
    slow = [len(descent.minimise(Quadratic(g), x, "gradient", limit=5000)) for g in (1, 10, 100)]
    assert slow[0] < slow[1] < slow[2]
    for f in CONVEX:
        path = descent.minimise(f, x, "newton")
        assert np.allclose(f.gradient(path[-1].x), 0, atol=1e-4)
        assert all(a.value > b.value for a, b in zip(path, path[1:], strict=False))


def test_newton_without_line_search_diverges() -> None:
    f, x = SmoothNorm(), np.array([2.0, 1.0])
    assert np.max(np.abs(descent.minimise(f, x, "newton", line_search=False)[-1].x)) > 1e8


def test_newton_leaves_the_concave_region_downhill() -> None:
    path = descent.minimise(DoubleWell(), np.array([0.2, 1.0]), "newton")
    assert abs(path[-1].x[0]) == pytest.approx(1)


def test_qp_satisfies_the_kkt_conditions() -> None:
    rng = np.random.default_rng(2)
    for _ in range(20):
        root = rng.normal(size=(5, 5))
        inside = rng.normal(size=5)
        g, a = rng.normal(size=(8, 5)), rng.normal(size=(2, 5))
        problem = qp.Problem(
            root @ root.T, rng.normal(size=5), g, g @ inside + rng.uniform(0, 1, 8), a, a @ inside
        )
        s = qp.solve(problem)
        assert s.solved
        slack = problem.h - g @ s.x
        assert np.min(slack) > -1e-6 and np.min(s.z) >= 0
        assert np.allclose(a @ s.x, problem.b, atol=1e-6)
        assert np.allclose(s.z * slack, 0, atol=1e-6)
        assert np.allclose(problem.P @ s.x + problem.q + g.T @ s.z + a.T @ s.y, 0, atol=1e-6)


def test_barrier_and_primal_dual_agree() -> None:
    c, g, h, x = polytope()
    path = barrier.barrier(c, g, h, x)
    exact = qp.solve(qp.Problem(np.zeros((3, 3)), c, g, h))
    best = float(c @ exact.x)
    assert float(c @ path[-1].x) == pytest.approx(best, abs=1e-5)
    for p in path:
        assert -1e-7 <= float(c @ p.x) - best <= p.gap + 1e-7


def test_feet_carry_the_load_inside_the_friction_cone() -> None:
    push, com = np.array([30.0, 10.0, 0.0]), np.array([0.05, 0.02, 0.3])
    f = qp.solve(forces.stance(com, push, 0.6, [0, 1, 2, 3])).x.reshape(-1, 3)
    assert np.allclose(f.sum(axis=0) + push, [0, 0, forces.MASS * forces.GRAVITY], atol=1e-5)
    assert np.allclose(np.cross(forces.FEET - com, f).sum(axis=0), 0, atol=1e-5)
    assert np.all(np.hypot(f[:, 0], f[:, 1]) <= 0.6 * f[:, 2] + 1e-6)


@pytest.mark.parametrize(("com", "push", "mu", "feet"), [
    ([0.3, 0.0, 0.3], 0.0, 0.6, [0, 1, 2, 3]),  # outside the support polygon
    ([0.0, 0.05, 0.3], 0.0, 0.6, [0, 3]),  # beside the line between two feet
    ([0.0, 0.0, 0.3], 60.0, 0.2, [0, 1, 2, 3]),  # not enough friction
])
def test_impossible_stances_are_reported(
    com: list[float], push: float, mu: float, feet: list[int]
) -> None:
    problem = forces.stance(np.array(com), np.array([push, 0, 0]), mu, feet)
    assert not qp.solve(problem).solved


def test_dual_ascent_approaches_the_primal_from_below() -> None:
    c = np.array([1.2, 1.1, -0.4])
    primal = qp.solve(duality.primal(200, c))
    best = 100 * float((primal.x - c) @ (primal.x - c))
    path = duality.ascend(200, c, 100, 60)
    values = [p.dual for p in path]
    assert all(a <= b + 1e-9 for a, b in zip(values, values[1:], strict=False))
    assert values[-1] == pytest.approx(best) and max(values) <= best + 1e-6
    assert np.allclose(path[-1].multipliers, primal.z, atol=1e-4)
