import numpy as np
import pytest

from copt.control import hjb, pmp
from copt.control.hjb import Axis, Grid, Problem
from copt.control.plants import double_integrator, rk4
from copt.control.scenarios import BOX, fastest, upright
from copt.types import Array


def test_interpolation_is_exact_for_affine_functions_in_three_dimensions() -> None:
    grid = Grid((Axis(-1, 2, 7), Axis(0, 1, 3), Axis(-4, 4, 5)))
    slope = np.array([0.7, -1.2, 0.3])
    x = np.random.default_rng(0).uniform([[-1], [0], [-4]], [[2], [1], [4]], (3, 50))
    assert np.allclose(grid.interpolate(slope @ grid.points() + 2, x), slope @ x + 2)
    # Outside the grid the value of the nearest point of the boundary is used.
    far, near = np.array([[5.0], [0.5], [9.0]]), np.array([[2.0], [0.5], [4.0]])
    values = slope @ grid.points()
    assert grid.interpolate(values, far) == pytest.approx(grid.interpolate(values, near))


def test_a_periodic_axis_has_no_edge() -> None:
    grid = Grid((Axis(-np.pi, np.pi, 40, True),))
    values = np.cos(grid.points()[0])
    x = np.array([[3.1, 3.1 + 2 * np.pi, 3.1 - 2 * np.pi]])
    assert np.allclose(grid.interpolate(values, x), np.cos(3.1), atol=0.01)


def test_values_of_the_example_with_three_nodes() -> None:
    line = Problem(
        lambda x, u: u + 0 * x, lambda x, u: np.ones_like(x[0]), [np.array([-1.0])], 0.25,
        Grid((Axis(0, 1, 3),)), lambda x: x[0] == 0,
    )
    sweeps = [hjb.solve(line, limit=n).values.tolist() for n in (1, 2, 3)]
    assert sweeps == [[0, 0.25, 0.25], [0, 0.375, 0.5], [0, 0.4375, 0.6875]]
    assert np.allclose(hjb.solve(line, 1e-12).values, [0, 0.5, 1])


def linear(nodes: int, dt: float) -> Problem:
    def cost(x: Array, u: Array) -> Array:
        return np.asarray(x[0] ** 2 + x[1] ** 2 + u[0] ** 2)

    inputs = list(np.linspace(-4, 4, 81)[:, None])
    return Problem(double_integrator, cost, inputs, dt, Grid((Axis(-3, 3, nodes),) * 2))


def test_values_approach_the_solution_of_the_riccati_equation() -> None:
    p = np.array([[np.sqrt(3), 1], [1, np.sqrt(3)]])
    x = np.array([[1.0, 0.5, -0.8], [0.0, 0.5, 1.0]])
    exact = np.sum(x * (p @ x), axis=0)
    gaps = []
    for nodes, dt in ((31, 0.2), (61, 0.1), (121, 0.05)):
        task = linear(nodes, dt)
        gaps.append(np.max(np.abs(task.grid.interpolate(hjb.solve(task, 1e-5).values, x) - exact)))
    assert gaps[0] > gaps[1] > gaps[2]
    assert gaps[2] < 0.1 * np.max(exact)


def test_value_iteration_increases_and_converges() -> None:
    task = upright(nodes=40)
    early, later = hjb.solve(task, limit=10).values, hjb.solve(task, limit=20).values
    assert np.all(later >= early)
    done = hjb.solve(task, 1e-6)
    assert done.changes[-1] <= 1e-6
    again = np.min(hjb.candidates(task, done.values, task.grid.points()), axis=0)
    assert np.allclose(again, done.values, atol=1e-5)


@pytest.mark.parametrize("torque", [3.0, 5.0])
def test_swing_up_costs_what_the_value_function_says(torque: float) -> None:
    task = upright(torque, nodes=200)
    values = hjb.solve(task, 1e-4).values
    start = np.array([3.0, 0.0])
    xs, us = hjb.rollout(task, values, start, 240)
    assert np.cos(xs[-1][0]) > 0.999 and abs(xs[-1][1]) < 0.1
    promised = float(task.grid.interpolate(values, start[:, None])[0])
    assert hjb.achieved(task, xs, us) == pytest.approx(promised, rel=0.06)


def states(count: int) -> Array:
    return np.random.default_rng(1).uniform(-3, 3, (count, 2))


def test_two_arcs_reach_the_origin_in_the_minimum_time() -> None:
    for x in states(100):
        s, (first, last) = pmp.side(x), pmp.arcs(x)
        middle = rk4(double_integrator, x, pmp.feedback(x), first)
        assert np.allclose(rk4(double_integrator, middle, np.array([s]), last), 0, atol=1e-9)
        assert abs(middle[0] + middle[1] * abs(middle[1]) / 2) < 1e-9
        assert pmp.minimum_time(x) == pytest.approx(pmp.transfer_time(x, np.zeros(2)))
    assert pmp.minimum_time(np.zeros(2)) == 0


def test_minimum_time_satisfies_the_hjb_equation() -> None:
    for x in states(100):
        if abs(x[0] + x[1] * abs(x[1]) / 2) < 0.02:
            continue
        slope = [
            (pmp.minimum_time(x + e) - pmp.minimum_time(x - e)) / 2e-6 for e in 1e-6 * np.eye(2)
        ]
        p = pmp.costate(x)
        assert np.allclose(slope, p, atol=1e-4)
        assert 1 + p[0] * x[1] - abs(p[1]) == pytest.approx(0, abs=1e-9)


def test_grid_solver_approaches_the_minimum_time() -> None:
    x = np.array([[2.0, -1.0, 0.6, 1.6], [1.0, 1.4, 0.4, -0.6]])
    exact = [pmp.box_time(v, BOX) for v in x.T]
    gaps = [
        np.mean(np.abs(task.grid.interpolate(hjb.solve(task).values, x) - exact))
        for task in (fastest(41, 0.2), fastest(161, 0.1), fastest(321, 0.05))
    ]
    assert gaps[0] > gaps[1] > gaps[2] and gaps[2] < 0.08
    assert pmp.box_time(np.array([0.1, -0.2]), BOX) == 0


def test_shooting_finds_the_costate_and_continuation_helps() -> None:
    x, guess = np.array([2.0, 1.0]), np.array([0.5, 0.5, 4.0])
    assert not pmp.shoot(guess, x, 0.01).solved
    shots = pmp.continuation(guess, x)
    assert len(shots) == len(pmp.STAGES) and shots[-1].solved
    assert np.allclose(shots[-1].z, [*pmp.costate(x), pmp.minimum_time(x)], atol=0.02)
    assert np.allclose(pmp.extremal(shots[-1].z, x, 0.01)[-1][:2], 0, atol=1e-8)
    # The final time of the smoothed problem decreases to the minimum time.
    times = [s.z[2] for s in shots]
    assert all(a > b for a, b in zip(times, times[1:], strict=False))


def test_shooting_reports_a_failure() -> None:
    flat = pmp.shoot(np.array([0.0, 5.0, 1.0]), np.array([2.0, 1.0]), 0.01)
    assert not flat.solved
    assert len(pmp.continuation(np.array([-1.0, -1.0, 3.0]), np.array([2.0, 1.0]))) == 1
