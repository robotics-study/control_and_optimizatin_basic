"""Tables of the pages on direct transcription and nonlinear MPC, printed by copt.measure."""

from collections.abc import Callable
from dataclasses import replace
from functools import cache

import numpy as np

from copt.control import nonlinear_mpc, scenarios
from copt.control.ilqr import ilqr
from copt.control.nonlinear_mpc import Controller, Moment, sample, still
from copt.control.plants import rk4
from copt.control.scenarios import HANGING, swing_mpc, swing_program
from copt.control.transcription import (
    Method,
    Plan,
    Solved,
    Task,
    Transcription,
    adapt,
    errors,
    expand,
    interpolate,
    optimize,
    program,
    simulate,
)
from copt.noise import Noise
from copt.types import Array

METHODS: tuple[Method, ...] = ("shooting", "trapezoidal", "simpson")
COLLOCATION: tuple[Method, ...] = ("trapezoidal", "simpson")
WIDE = 1.2  # track limit in m that the optimal swing-up does not reach
LOOP = 160  # samples of a closed loop
CAPPED = 20  # programs per sample of the converged scheme in the comparisons
COUNTS = (15, 30, 60, 120)  # intervals of the uniform meshes
MESHES = (40, 60)  # intervals of the table on the track limit
TRACKS = (1.2, 0.9, 0.8, 0.7, 0.6, 0.5)  # m
HORIZONS = (20, 30, 40)
IMPULSES = (0.1, 0.2, 0.3, 0.4, 0.5, 0.6)  # N s
FACTORS = (1.0, 1.05, 1.2, 1.5, 2.0)  # of the terminal cost
STARTS = 12  # random first plans
REFINED: tuple[tuple[Method, float], ...] = (
    ("trapezoidal", 1e-3), ("simpson", 1e-3), ("simpson", 1e-4))


def scalar(dynamics: Callable[[Array, Array], Array], start: float) -> Task:
    """One state and one input with unit weights, and limits that are far away."""
    one = np.eye(1)
    return Task(dynamics, one, one, 0 * one, np.zeros(1), np.array([start]), 50, 50, soft=1.0)


def orders(values: list[Array]) -> list[list[str]]:
    """log2 of the ratio of successive rows, for a step size that is halved."""
    rates = np.log2(np.array(values[:-1]) / np.array(values[1:]))
    return [["-"] * len(values[0]), *([f"{r:.2f}" for r in row] for row in rates)]


def defect_orders() -> None:
    # x' = u x with u = cos(t) has the solution exp(sin(t)).
    print("h | trapezoidal defect | order | Hermite-Simpson defect | order")
    found = []
    steps = (0.4, 0.2, 0.1, 0.05)
    for h in steps:
        mesh = 1 + np.array([0.0, h])
        row: list[float] = []
        for method in COLLOCATION:
            t = Transcription(scalar(lambda x, u: u * x, np.exp(np.sin(1.0))), mesh, method)
            exact = Plan(
                np.exp(np.sin(mesh))[:, None], np.cos(mesh), np.cos(mesh[:1] + h / 2), np.zeros(2))
            row.append(abs(expand(t, t.write(exact)).defects[0]))
        found.append(np.array(row))
    for h, sizes, rate in zip(steps, found, orders(found), strict=True):
        print(f"{h} | {sizes[0]:.3e} | {rate[0]} | {sizes[1]:.3e} | {rate[1]}")


def quadratic(method: Method, n: int, seconds: float = 2.0) -> tuple[Transcription, Solved, Array]:
    """min (1/2) integral of x^2 + u^2 with x' = u, x(0) = 1, and the errors of its solution."""
    t = Transcription(
        scalar(lambda x, u: u + 0 * x, 1.0), np.linspace(0, seconds, n + 1), method)
    s = optimize(t)
    left = seconds - t.mesh
    states, costate = np.cosh(left) / np.cosh(seconds), np.sinh(left) / np.cosh(seconds)
    kept = slice(0, n) if method == "shooting" else slice(0, n + 1)
    wrong = np.abs(s.plan.us + costate)[kept]
    return t, s, np.array([
        abs(s.steps[-1].cost - np.tanh(seconds) / 2), np.max(np.abs(s.plan.xs[:, 0] - states)),
        wrong[0], np.max(wrong[1:n]), np.max(np.abs(s.after[:, 0] - costate)),
    ])


def convergence_orders() -> None:
    print("method | N | error of the cost | state | first input | input inside | costate | orders")
    for method in METHODS:
        counts = (5, 10, 20, 40)
        found = [quadratic(method, n)[2] for n in counts]
        for n, row, rate in zip(counts, found, orders(found), strict=True):
            print(f"{method} | {n} | {' | '.join(f'{v:.1e}' for v in row)} | {' '.join(rate)}")


def departure(t: Transcription, plan: Plan) -> float:
    """Time until the pole of the plant without feedback is 0.1 rad away from the plan."""
    apart = np.abs(simulate(t, plan) - plan.xs)[:, 1]
    return float(t.mesh[np.argmax(apart > 0.1)]) if np.any(apart > 0.1) else float(t.mesh[-1])


def swing_solutions() -> None:
    print("method | N | unknowns | SQP steps, of these Gauss-Newton | status | cost | "
          "largest relative error of an interval | pole leaves the plan at s")
    for method in METHODS:
        for n in COUNTS[:3]:
            t = swing_program(n, method, WIDE)
            s = optimize(t)
            print(f"{method} | {n} | {len(t.kept)} | {len(s.steps) - 1}, {s.switch} | {s.status} "
                  f"| {s.steps[-1].cost:.3f} | {np.max(errors(t, s.plan)):.1e} | "
                  f"{departure(t, s.plan):.2f}")


def precise_cost(t: Transcription, plan: Plan) -> float:
    """Cost of the interpolated plan by a Gauss rule with six points per interval."""
    points, weights = np.polynomial.legendre.leggauss(6)
    h = np.diff(t.mesh)
    times = (t.mesh[:-1, None] + h[:, None] * (points + 1) / 2).ravel()
    xs, us, _ = interpolate(t, plan, times)
    e, last = xs - t.task.goal, plan.xs[-1] - t.task.goal
    rate = np.einsum("ij,jk,ik->i", e, t.task.q, e) + t.task.r[0, 0] * us**2
    return float((h[:, None] * weights / 4).ravel() @ rate + last @ t.task.final @ last / 2)


def ilqr_comparison() -> None:
    print("method | status | cost | iterations")
    s = optimize(swing_program(scenarios.SWING_STEPS, "shooting", 5.0))
    print(f"shooting, no active limit | {s.status} | {s.steps[-1].cost:.3f} | {len(s.steps) - 1}")
    plans = ilqr(scenarios.swing_up(), HANGING, [np.zeros(1)] * scenarios.SWING_STEPS)
    print(f"iLQR from zero input | - | {plans[-1].cost:.3f} | {len(plans) - 1}")


def refinements() -> None:
    print("method | mesh | N | shortest, longest step s | SQP steps | cost | "
          "cost with a Gauss rule | largest error")
    for method, tolerance in REFINED:
        for t, s in adapt(swing_program(COUNTS[0], method, 0.8), tolerance):
            h = np.diff(t.mesh)
            print(f"{method} | adapted to {tolerance:g} | {len(h)} | "
                  f"{np.min(h):.3f}, {np.max(h):.3f} | {len(s.steps) - 1} | "
                  f"{s.steps[-1].cost:.3f} | {precise_cost(t, s.plan):.3f} | "
                  f"{np.max(errors(t, s.plan)):.1e}")
        for n in COUNTS:
            t = swing_program(n, method, 0.8)
            s = optimize(t)
            rest = np.max(errors(t, s.plan))
            print(f"{method} | uniform | {n} | {3 / n:.3f} | {len(s.steps) - 1} | "
                  f"{s.steps[-1].cost:.3f} | {precise_cost(t, s.plan):.3f} | {rest:.1e}")
            if rest < tolerance:
                break


def track_limits() -> None:
    print("track limit m | N | status | SQP steps, of these with a shifted Hessian | cost | "
          "largest |p| m | largest force N | nodes at the limit | jump of the costate of p | "
          "sensitivity of the cost to p(0)")
    for track in TRACKS:
        for n in MESHES:
            s = optimize(swing_program(n, "simpson", track))
            jump = np.abs(s.before - s.after)[:, 0]
            force = max(np.max(np.abs(s.plan.us)), np.max(np.abs(s.plan.mids)))
            print(f"{track} | {n} | {s.status} | {len(s.steps) - 1}, "
                  f"{sum(q.shift > 0 for q in s.steps)} | {s.steps[-1].cost:.3f} | "
                  f"{np.max(np.abs(s.plan.xs[:, 0])):.3f} | {force:.1f} | "
                  f"{np.sum(jump > 1e-3)} | {np.max(jump):.2f} | {s.after[0, 0]:.2f}")


def costate_checks() -> None:
    print("component of x(0) | costate at t = 0 | change of the optimal cost by differences")
    t, step = swing_program(30, "simpson", WIDE), 1e-3
    s = optimize(t)
    for i in range(4):
        costs = []
        for sign in (1, -1):
            start = t.task.start + sign * step * np.eye(4)[i]
            moved = replace(t, task=replace(t.task, start=start))
            costs.append(optimize(moved, s.plan).steps[-1].cost)
        print(f"{i} | {s.after[0, i]:.5f} | {(costs[0] - costs[1]) / (2 * step):.5f}")


def structure() -> None:
    print("method | N | unknowns n | equations p | nonzero entries of the Jacobian | "
          "multiplications dense | by stages")
    for method in METHODS:
        for n in (20, 40, 80):
            t = swing_program(n, method, WIDE)
            w = t.guess() + 0.1 * Noise(0).gaussians(np.ones(len(t.kept)))
            jacobian = expand(t, w).jacobian[:, t.kept]
            order = len(t.kept) + len(jacobian)
            sizes = np.array(t.chain().sizes) + np.array([0, *t.chain().links])
            stages = np.sum(sizes**3 / 3) + np.sum(sizes[1:] ** 2 * np.array(t.chain().sizes[:-1]))
            print(f"{method} | {n} | {len(t.kept)} | {len(jacobian)} | "
                  f"{np.sum(jacobian != 0) / jacobian.size:.1%} | {order**3 / 3:.1e} | "
                  f"{stages:.1e}")


# Nonlinear MPC


@cache
def first_plan(horizon: int) -> Plan:
    c = swing_mpc(horizon)
    return sample(c, still(c, HANGING), HANGING, nonlinear_mpc.LIMIT)[0]


def summary(c: Controller, moments: list[Moment]) -> str:
    """Cost, last time with more than 0.2 rad, largest position, programs, open samples."""
    states = np.array([m.x for m in moments])
    away = np.flatnonzero(np.abs(states[:, 1]) > 0.2)
    upright = (away[-1] + 1) * scenarios.BALANCE_DT if len(away) else 0.0
    counts = [m.programs for m in moments]
    return (f"{nonlinear_mpc.cost(c, moments):.2f} | {upright:.2f} | "
            f"{np.max(np.abs(states[:, 0])):.2f} | {sum(counts)} | {max(counts)} | "
            f"{sum(not m.residual <= nonlinear_mpc.TOLERANCE for m in moments)}")


HEAD = ("cost | upright from s | largest |p| m | programs | most per sample | "
        "samples with a residual above 1e-3")


def swing_loops() -> None:
    print(f"horizon N | first plan | programs allowed | {HEAD}")
    for n in HORIZONS:
        c = swing_mpc(n)
        for name, plan in (("at rest", still(c, HANGING)), ("converged", first_plan(n))):
            for programs in (1, 3, CAPPED):
                loop = nonlinear_mpc.run(c, HANGING, plan, LOOP // 2, programs)
                print(f"{n} | {name} | {programs} | {summary(c, loop)}")


def impulse_responses() -> None:
    print(f"impulse N s | programs allowed | {HEAD}")
    c, up = swing_mpc(30), np.zeros(4)
    for impulse in IMPULSES:
        for programs in (1, CAPPED):
            loop = nonlinear_mpc.run(c, up, still(c, up), LOOP // 2, programs, {0: impulse})
            print(f"{impulse} | {programs} | {summary(c, loop)}")


def predictor_errors() -> None:
    print("disturbance | error of one Gauss-Newton program | ratio | with the exact Hessian | "
          "ratio | error of keeping the plan")
    c = swing_mpc(30, track=5.0)
    x = np.array([0.1, 0.6, 0.0, 0.0])
    way = np.array([0.5, 1.0, -1.0, 2.0])
    base = replace(c.t, exact=True)

    def best(state: Array) -> tuple[Plan, Array]:
        plan = sample(c, still(c, state), state, nonlinear_mpc.LIMIT)[0]
        at = replace(base, task=replace(base.task, start=state))
        e = optimize(at, plan).steps[-1]
        return at.read(e.x), e.y

    plan, y = best(x)
    found = []
    sizes = (0.1, 0.05, 0.025, 0.0125, 0.00625)
    for size in sizes:
        moved = best(x + size * way)[0]
        row: list[float] = []
        for exact in (False, True):
            ready = nonlinear_mpc.prepare(c.t, plan)
            if exact:
                # The matrix of the Lagrangian replaces the Gauss-Newton matrix.
                at = replace(ready.t, exact=True)
                model = replace(ready.model, hessian=expand(at, ready.w, y).hessian)
                ready = replace(ready, model=model)
            new = nonlinear_mpc.feedback(ready, x + size * way)[0]
            row.append(np.max(np.abs(new.us - moved.us)))
        found.append(np.array([*row, np.max(np.abs(plan.us - moved.us))]))
    for size, off, rate in zip(sizes, found, orders(found), strict=True):
        print(f"{size} | {off[0]:.2e} | {rate[0]} | {off[1]:.2e} | {rate[1]} | {off[2]:.2e}")


def curves(t: Transcription, seed: int) -> Plan:
    """The straight line to the goal plus three sine waves with random weights."""
    share = t.mesh / t.mesh[-1]
    weights = Noise(seed).gaussians(np.ones(6)).reshape(3, 2)
    waves = np.stack([np.sin((i + 1) * np.pi * share) for i in range(3)], axis=1)
    xs = (1 - share[:, None]) * t.task.start
    xs[:, :2] += waves @ weights * [0.3, 1.5]
    none = np.zeros(len(share))
    return Plan(xs, none, none[1:], none)


def local_minima() -> None:
    print("program | start | status | cost | largest |p| m | angles rad | SQP steps")
    c = swing_mpc(HORIZONS[-1])
    programs = (("collocation, 3 s", swing_program(30, "trapezoidal", WIDE)),
                ("nonlinear MPC, 2 s", replace(c.t, exact=True)))
    for name, t in programs:
        for seed in range(STARTS):
            s = optimize(t, curves(t, seed))
            angles = s.plan.xs[:, 1]
            print(f"{name} | {seed} | {s.status} | {s.steps[-1].cost:.4g} | "
                  f"{np.max(np.abs(s.plan.xs[:, 0])):.2f} | "
                  f"{np.min(angles):.2f} to {np.max(angles):.2f} | {len(s.steps) - 1}")
            if t.task is c.t.task and s.status != "stalled":
                for allowed in (1, CAPPED):
                    loop = nonlinear_mpc.run(c, HANGING, s.plan, LOOP // 2, allowed)
                    print(f"closed loop from it, {allowed} | {HEAD} | {summary(c, loop)}")


def integration_errors() -> None:
    print("step s | error of one RK4 step from the hanging plan, largest | order | "
          "one Euler step | order")
    c = swing_mpc(40)
    f = c.t.task.dynamics
    plan = first_plan(40)
    found = []
    steps = (0.1, 0.05, 0.025)
    for h in steps:
        row = np.zeros(2)
        for x, u in zip(plan.xs[:-1], plan.us[:-1, None], strict=True):
            exact = x
            for _ in range(20):
                exact = rk4(f, exact, u, h / 20)
            row = np.maximum(row, [
                np.max(np.abs(rk4(f, x, u, h) - exact)), np.max(np.abs(x + h * f(x, u) - exact)),
            ])
        found.append(row)
    for h, row, rate in zip(steps, found, orders(found), strict=True):
        print(f"{h} | {row[0]:.1e} | {rate[0]} | {row[1]:.1e} | {rate[1]}")


def terminal_level(c: Controller, directions: int = 400) -> float:
    """Largest sampled level on which the LQR law keeps its limits and lowers the terminal cost.

    The cost has to fall by the stage cost on the nonlinear plant, as the stability proof asks.
    """
    task, dt = c.t.task, float(c.t.mesh[1])
    root = np.linalg.inv(np.linalg.cholesky(task.final).T)
    way = Noise(3).gaussians(np.ones(4 * directions)).reshape(4, directions)
    way = root @ (way / np.linalg.norm(way, axis=0))
    found = 0.0
    for level in np.geomspace(1e-4, 400, 400):
        x = np.sqrt(level) * way
        u = -c.gain @ x
        after = rk4(task.dynamics, x, u, dt)
        now, then = (np.einsum("ij,ik,kj->j", v, task.final, v) for v in (x, after))
        stage = dt * (np.einsum("ij,ik,kj->j", x, task.q, x) + task.r[0, 0] * u[0] ** 2)
        inside = np.abs(u[0]) <= task.force, np.abs(x[0]) <= task.track
        if not (np.all(then - now + stage <= 0) and np.all(inside)):
            break
        found = float(level)
    return found


def terminal_sets() -> None:
    print("factor of the terminal cost | level | largest angle at rest rad | "
          f"samples with the end of the plan inside, N = {' | '.join(map(str, HORIZONS))}")
    for scale in FACTORS:
        level = terminal_level(swing_mpc(20, scale=scale))
        angle = np.sqrt(level / swing_mpc(20, scale=scale).t.task.final[1, 1])
        inside = []
        for n in HORIZONS:
            c = swing_mpc(n, scale=scale)
            plan = sample(c, first_plan(n), HANGING, nonlinear_mpc.LIMIT)[0]
            loop = nonlinear_mpc.run(c, HANGING, plan, 40, CAPPED)
            ends = [m.plan.xs[-1] @ c.t.task.final @ m.plan.xs[-1] for m in loop]
            inside.append(f"{np.sum(np.array(ends) <= level)} of {len(ends)}")
        print(f"{scale} | {level:.3g} | {angle:.2f} | {' | '.join(inside)}")


def planned_cost(c: Controller, m: Moment) -> float:
    at = replace(c.t, task=replace(c.t.task, start=m.x))
    return program(at).cost(at.write(m.plan))


def value_decreases() -> None:
    print("horizon N | programs allowed | samples in which the cost of the plan fell by less than "
          "the stage cost | largest excess")
    for n in HORIZONS:
        c = swing_mpc(n, scale=1.2)
        task, dt = c.t.task, float(c.t.mesh[1])
        plan = sample(c, first_plan(n), HANGING, nonlinear_mpc.LIMIT)[0]
        for programs in (1, CAPPED):
            loop = nonlinear_mpc.run(c, HANGING, plan, LOOP // 2, programs)
            values = np.array([planned_cost(c, m) for m in loop])
            stage = np.array([
                dt / 2 * (m.x @ task.q @ m.x + task.r[0, 0] * m.u**2) for m in loop])
            excess = values[1:] - values[:-1] + stage[:-1]
            print(f"{n} | {programs} | {np.sum(excess > 1e-6)} | {np.max(excess):.1e}")


QUICK: tuple[Callable[[], None], ...] = (
    defect_orders, convergence_orders, costate_checks, structure, integration_errors,
)
SLOW: tuple[Callable[[], None], ...] = (
    swing_solutions, ilqr_comparison, refinements, track_limits, swing_loops, impulse_responses,
    predictor_errors, local_minima, terminal_sets, value_decreases,
)
