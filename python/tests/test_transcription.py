from collections.abc import Callable
from dataclasses import replace

import numpy as np
import pytest

from copt import trajectories
from copt.control import ilqr, nonlinear_mpc, scenarios
from copt.control.nonlinear_mpc import feedback, prepare, push, run, sample, shift, still
from copt.control.plants import CART, LENGTH, POLE, cartpole, rk4
from copt.control.scenarios import HANGING, swing_mpc, swing_program
from copt.control.transcription import (
    Method,
    Task,
    Transcription,
    adapt,
    between,
    curvature,
    errors,
    expand,
    interpolate,
    optimize,
    program,
    refine,
    simulate,
)
from copt.convex import qp, sqp
from copt.convex.stages import Chain
from copt.noise import Noise
from copt.types import Array

METHODS: list[Method] = ["shooting", "trapezoidal", "simpson"]


def stages(seed: int = 0) -> tuple[Chain, qp.Problem]:
    """A random program with stages of different sizes and coupled costs."""
    chain = Chain((2, 4, 3, 4), (2, 3, 2))
    g, n = Noise(seed), 13
    starts = np.cumsum((0, *chain.sizes))
    root, a, row = np.zeros((n, n)), np.zeros((7, n)), 0
    for k in range(4):
        own = slice(starts[k], starts[k + 1])
        size = chain.sizes[k]
        root[own, own] = 2 * np.eye(size) + 0.3 * g.gaussians(np.ones(size**2)).reshape(size, size)
        if k:
            both, links = slice(starts[k - 1], starts[k + 1]), chain.links[k - 1]
            width = both.stop - both.start
            a[row : row + links, both] = g.gaussians(np.ones(links * width)).reshape(links, width)
            root[own, starts[k - 1]] = 0.2
            row += links
    rows = np.vstack([np.eye(n), -np.eye(n)])
    return chain, qp.Problem(
        root.T @ root, g.gaussians(np.ones(n)), rows, np.full(2 * n, 0.6), a,
        0.1 * g.gaussians(np.ones(7)),
    )


def test_stage_elimination_solves_the_kkt_system() -> None:
    chain, problem = stages()
    w = np.geomspace(1e-6, 1e6, len(problem.h))
    right = Noise(1).gaussians(np.ones(20))
    fast, slow = (f(problem, w)(right) for f in (chain.factorize, qp.dense))
    assert np.allclose(fast, slow, rtol=1e-7, atol=1e-7)


@pytest.mark.parametrize("seed", range(3))
def test_stage_elimination_gives_the_same_solution(seed: int) -> None:
    chain, problem = stages(seed)
    fast, slow = chain.solve(problem), qp.solve(problem)
    assert fast.solved and slow.solved
    assert len(fast.gaps) == len(slow.gaps)
    assert np.allclose(fast.x, slow.x, atol=1e-7)
    assert np.allclose(fast.z, slow.z, atol=1e-6)


def small(method: Method, exact: bool = True) -> Transcription:
    t = swing_program(3, method, 0.8)
    return replace(t, mesh=np.array([0, 0.1, 0.25, 0.45]), exact=exact)


@pytest.mark.parametrize("method", METHODS)
def test_derivatives_match_differences(method: Method) -> None:
    t = small(method)
    p = program(t)
    assert p.equality is not None
    noise = Noise(0)
    w = t.guess() + 0.3 * noise.gaussians(np.ones(len(t.kept)))
    y, z = 5 * noise.gaussians(np.ones(12)), np.zeros(0)

    def value(w: Array) -> float:
        assert p.equality is not None
        return p.cost(w) + float(y @ p.equality.value(w))

    def slope(w: Array) -> Array:
        assert p.equality is not None
        return p.gradient(w) + p.equality.jacobian(w).T @ y

    steps = 1e-5 * np.eye(len(w))
    by_differences = np.array([(value(w + d) - value(w - d)) / 2e-5 for d in steps])
    assert np.allclose(slope(w), by_differences, atol=1e-6)
    bends = np.array([(slope(w + d) - slope(w - d)) / 2e-5 for d in steps])
    assert np.allclose(p.hessian(w, z, y), bends, atol=1e-3)
    plan = t.read(w)
    assert np.array_equal(t.write(plan), w)
    # The Gauss-Newton matrix is the exact one without the curvature of the dynamics.
    coarse = program(replace(t, exact=False)).hessian(w, z, y)
    assert np.min(np.linalg.eigvalsh(coarse)) > 0


def test_curvature_of_a_known_function() -> None:
    v = np.array([[0.3, 0.7], [0.2, -0.4]])
    bend = curvature(lambda x, u: x**2 * u, v, np.array([[2.0, 3.0]]), 1)
    x, u, y = v[0], v[1], np.array([2.0, 3.0])
    assert np.allclose(bend[:, 0, 0], 2 * u * y, atol=1e-6)
    assert np.allclose(bend[:, 0, 1], 2 * x * y, atol=1e-6)


@pytest.mark.parametrize(("method", "order"), [("shooting", 1), ("trapezoidal", 2), ("simpson", 4)])
def test_orders_on_the_linear_quadratic_problem(method: Method, order: int) -> None:
    coarse, fine = (trajectories.quadratic(method, n)[2] for n in (20, 40))
    rates = np.log2(coarse / fine)
    # Cost, states and costate have the order of the method, the first input is of lower order.
    assert np.allclose(rates[[0, 1, 4]], order, atol=0.15)
    assert rates[2] == pytest.approx(order / 2 if order > 1 else 1, abs=0.1)


def test_defects_of_an_exact_solution_match_the_leading_terms() -> None:
    # x' = u x with u = cos(t): the derivatives of exp(sin(t)) follow from products.
    at, h = 1.0, 0.01
    mesh = np.array([at - h / 2, at + h / 2])
    task = trajectories.scalar(lambda x, u: u * x, float(np.exp(np.sin(mesh[0]))))
    s, c, x = np.sin(at), np.cos(at), np.exp(np.sin(at))
    third = x * (c**3 - 3 * s * c - c)
    fourth = x * (c**4 - 6 * s * c**2 - 4 * c**2 + 3 * s**2 + s)
    fifth = x * (c**5 - 10 * s * c**3 - 10 * c**3 + 15 * s**2 * c + 15 * s * c + c)
    # At this step the rounding of the Hermite-Simpson defect is 1e-3 of its value.
    wanted = {"trapezoidal": h**3 / 12 * third, "simpson": h**5 * (fifth / 2880 - c * fourth / 576)}
    for method in trajectories.COLLOCATION:
        t = Transcription(task, mesh, method)
        exact = trajectories.Plan(
            np.exp(np.sin(mesh))[:, None], np.cos(mesh), np.array([c]), np.zeros(2))
        found = expand(t, t.write(exact)).defects[0]
        assert found == pytest.approx(wanted[method], rel=2e-2)


def test_shooting_without_limits_agrees_with_ilqr() -> None:
    s = scenarios.swing_up()
    t = swing_program(scenarios.SWING_STEPS, "shooting", 5.0)
    found = optimize(t)
    us = [np.array([u]) for u in found.plan.us[:-1]]
    xs = [HANGING]
    for u in us:
        xs.append(s.step(xs[-1], u))
    assert found.status == "converged"
    # Without feedback the defects below the tolerance grow along the unstable motion.
    assert np.allclose(np.array(xs), found.plan.xs, atol=1e-2)
    # iLQR started at this solution finds nothing better.
    again = ilqr.ilqr(s, HANGING, us)
    assert again[-1].cost == pytest.approx(found.steps[-1].cost, abs=1e-3)


def test_costate_is_the_sensitivity_and_jumps_at_the_track_limit() -> None:
    t = swing_program(20, "simpson", 0.8)
    s = optimize(t)
    assert s.status == "converged"
    assert np.max(np.abs(s.plan.xs[:, 0])) == pytest.approx(0.8, abs=1e-6)
    jump = s.before - s.after
    active = np.abs(np.abs(s.plan.xs[:, 0]) - 0.8) < 1e-6
    assert np.max(np.abs(jump[:, 1:])) < 1e-5
    assert np.max(np.abs(jump[active, 0])) > 1
    assert np.max(np.abs(jump[~active])) < 1e-5
    assert np.allclose(s.after[-1], t.task.final @ s.plan.xs[-1])
    step = 1e-3
    costs = [
        optimize(replace(t, task=replace(t.task, start=HANGING + e)), s.plan).steps[-1].cost
        for e in (np.array([step, 0, 0, 0]), np.array([-step, 0, 0, 0]))
    ]
    assert (costs[0] - costs[1]) / (2 * step) == pytest.approx(s.after[0, 0], rel=1e-3)


@pytest.mark.parametrize("method", METHODS)
def test_interpolants_pass_through_the_nodes(method: Method) -> None:
    t = swing_program(12, method, 0.8)
    s = optimize(t, limit=3)  # the property holds only when the defects vanish, hence not here
    solved = optimize(t)
    xs, us, _ = interpolate(t, solved.plan, t.mesh)
    assert np.allclose(xs, solved.plan.xs, atol=1e-6)
    assert np.allclose(us[:-1], solved.plan.us[:-1])
    middle = interpolate(t, solved.plan, t.mesh[1:] - np.diff(t.mesh) / 2)[1]
    if method == "simpson":
        assert np.allclose(middle, solved.plan.mids)
    assert len(s.steps) <= 7
    _, rest = between(t, solved.plan)
    assert rest.shape == (120, 4)


def test_refinement_reaches_the_tolerance_with_fewer_intervals() -> None:
    rounds = adapt(swing_program(15, "simpson", 0.8), 1e-3)
    (first, _), (last, s) = rounds[0], rounds[-1]
    assert np.max(errors(last, s.plan)) <= 1e-3
    uniform = swing_program(len(last.mesh) - 1, "simpson", 0.8)
    assert np.max(errors(uniform, optimize(uniform).plan)) > 1e-3
    assert set(first.mesh) <= set(last.mesh)
    finer, start = refine(last, s.plan, 1e-3)  # nothing is left to divide
    assert np.array_equal(finer.mesh, last.mesh)
    assert np.allclose(start.xs, s.plan.xs, atol=1e-6)


def test_plan_without_feedback_leaves_the_unstable_state() -> None:
    t = swing_program(30, "simpson", 0.8)
    s = optimize(t)
    apart = np.abs(simulate(t, s.plan) - s.plan.xs)[:, 1]
    assert np.max(apart[t.mesh < 0.5]) < 1e-2
    assert apart[-1] > 0.1
    assert 1 < trajectories.departure(t, s.plan) < 3
    still_there = replace(t, task=replace(t.task, start=np.zeros(4)))
    assert trajectories.departure(still_there, optimize(still_there).plan) == 3


def test_push_transfers_the_impulse() -> None:
    x, impulse = np.array([0.1, 0.7, -0.2, 1.1]), 0.3
    y = push(x, impulse)
    s, c = np.sin(x[1]), np.cos(x[1])
    dv, dw = (y - x)[2:]
    # Linear momentum in p and angular momentum of the pole about the cart.
    assert (CART + POLE) * dv + POLE * LENGTH * c * dw == pytest.approx(impulse)
    assert POLE * LENGTH * c * dv + POLE * LENGTH**2 * dw == pytest.approx(impulse * LENGTH * c)
    assert np.array_equal(y[:2], x[:2]) and s != 0


def test_feedback_of_an_unperturbed_problem_equals_one_sqp_step() -> None:
    c = swing_mpc(12)
    plan = still(c, HANGING)
    new, found = feedback(prepare(c.t, plan), HANGING)
    at = replace(c.t, task=replace(c.t.task, start=HANGING))
    steps = sqp.solve(program(at), at.write(plan), sqp.Settings(1, line_search=False)).steps
    assert np.allclose(at.write(new), steps[1].x, atol=1e-7)
    assert nonlinear_mpc.optimality(c.t, new, found) == pytest.approx(steps[1].residual, rel=1e-5)


def test_feedback_is_exact_for_a_linear_plant() -> None:
    # With linear dynamics and no active limit one program is the optimum, which is the LQR law.
    def line(x: Array, u: Array) -> Array:
        return np.stack([x[1], u[0] + 0 * x[1]])

    task = Task(line, np.eye(2), np.eye(1), np.eye(2), np.zeros(2), np.zeros(2), 50, 50)
    c = nonlinear_mpc.controller(task, 0.1, 10)
    x = np.array([1.0, -0.3])
    new, found = feedback(prepare(c.t, still(c, np.zeros(2))), x)
    assert found.solved
    assert np.allclose(new.us[0], -c.gain @ x, atol=1e-6)
    moved = shift(c, new)
    assert np.allclose(moved.xs[-1], rk4(line, new.xs[-1], -c.gain @ new.xs[-1], 0.1))


def test_real_time_iteration_swings_up_and_recovers() -> None:
    c = swing_mpc(20)
    loop = run(c, HANGING, still(c, HANGING), 110, 1, {50: 0.3})
    assert [m.programs for m in loop] == [1] * 110
    assert abs(loop[45].x[1]) < 0.05 and np.max(np.abs(loop[-1].x)) < 0.2
    assert np.max(np.abs([m.u for m in loop])) <= scenarios.SWING_FORCE
    before = loop[49]
    free = rk4(cartpole, before.x, np.array([before.u]), scenarios.BALANCE_DT)
    assert np.allclose(loop[50].x, push(free, 0.3))
    solved = run(c, HANGING, still(c, HANGING), 30, nonlinear_mpc.LIMIT)
    assert nonlinear_mpc.cost(c, solved) < nonlinear_mpc.cost(c, loop[:30])
    assert solved[-1].residual <= nonlinear_mpc.TOLERANCE


def test_diverged_plan_is_replaced() -> None:
    c = swing_mpc(12)
    wild = still(c, HANGING)
    wild = replace(wild, xs=wild.xs + 1e3 * Noise(0).gaussians(np.ones(52)).reshape(13, 4))
    plan, count, rest = sample(c, wild, HANGING, 1)
    assert count == 1 and not rest <= nonlinear_mpc.LOST
    assert np.array_equal(plan.xs, still(c, HANGING).xs)


def test_terminal_level_needs_a_factor_above_one() -> None:
    assert trajectories.terminal_level(swing_mpc(5)) == 0
    levels = [trajectories.terminal_level(swing_mpc(5, scale=s)) for s in (1.05, 1.5)]
    assert 0 < levels[0] < levels[1]


def test_unsolved_structured_program_stops() -> None:
    p = replace(program(swing_mpc(5).t), quadratic=lambda q: replace(qp.solve(q), solved=False))
    result = sqp.solve(p, swing_mpc(5).t.guess())
    assert result.status == "stalled" and len(result.steps) == 1


def test_structured_second_order_correction() -> None:
    t = swing_program(20, "simpson", 0.8)
    near = optimize(t, limit=20)
    w = near.steps[near.switch].x
    e = near.steps[near.switch]
    found = sqp.solve(program(t), w, sqp.Settings(40), (e.z, e.y))
    assert any(s.corrected for s in found.steps)
    assert found.status == "converged"
    assert found.steps[-1].cost == pytest.approx(near.steps[-1].cost, abs=1e-5)
    spoiled = replace(sqp.local(program(t), w), g=np.full(len(e.z), np.nan))
    assert sqp.correction(program(t), spoiled, spoiled, e.z > 1) is None


@pytest.mark.parametrize("table", trajectories.SLOW)
def test_slow_tables_print_with_small_settings(
    table: Callable[[], None], monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    small = {"COUNTS": (10,), "TRACKS": (0.8,), "HORIZONS": (12,), "IMPULSES": (0.2,),
             "FACTORS": (1.5,), "STARTS": 1, "LOOP": 16, "MESHES": (10,),
             "REFINED": (("simpson", 1e-2),)}
    for name, value in small.items():
        monkeypatch.setattr(trajectories, name, value)
    table()
    assert len(capsys.readouterr().out.splitlines()) >= 2
