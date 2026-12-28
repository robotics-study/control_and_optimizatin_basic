"""Tables of the pages on semidefinite programming and invariant sets, printed by copt.measure."""

from collections.abc import Callable
from dataclasses import replace

import numpy as np

from copt.control import common_lyapunov, scenarios
from copt.control.common_lyapunov import Setting
from copt.control.invariant import (
    Predictive,
    closed,
    feasible_sets,
    maximal_admissible,
    simulate,
)
from copt.control.lqr import lqr
from copt.control.plants import pendulum, rk4
from copt.convex import sdp
from copt.convex.polytope import Polytope, area, box, vertices
from copt.convex.symmetric import eigen
from copt.noise import Noise
from copt.types import Array

HORIZONS = (1, 2, 3, 4, 5, 6, 8, 9, 12)
FAR_START = np.array([-1.5, 0.0])
ROUNDING = 5e-16  # relative change of the data
STEPS = 60  # sampling periods of a closed loop
GRID = 15  # starts per axis
MATRICES = 3
PENDULUMS = (
    Setting(), Setting(kd=2), Setting(kd=1), Setting(kd=2, shortest=0.6, longest=1.2),
    Setting(kd=1, shortest=0.6, longest=1.2), Setting(kd=0.5, shortest=0.6, longest=1.2),
    Setting(kp=30, kd=0.5, shortest=0.6, longest=1.2),
)


def perturbed_gaps() -> None:
    print("perturbation | status | iterations | value | x2 | tr(SZ)")
    for delta in (1e-1, 1e-2, 1e-3, 1e-4, 1e-6, 0.0):
        s = sdp.solve(sdp.separated(delta))
        print(f"{delta:g} | {s.status} | {len(s.gaps) - 1} | {s.x[0]:.6f} | {s.x[1]:.3g} | "
              f"{s.gaps[-1]:.1e}")


def with_rounding(trials: int) -> list[sdp.Solution]:
    """The example with delta = 0, solved for data changed by a few units of the last place."""
    rng = np.random.default_rng(0)
    p = sdp.separated(0)
    block = p.blocks[0]

    def change(a: Array) -> Array:
        e = rng.uniform(-ROUNDING, ROUNDING, a.shape)
        return np.asarray(a * (1 + (e + np.swapaxes(e, -1, -2)) / 2))

    return [sdp.solve(sdp.Problem(p.c, [sdp.Inequality(change(block.base), change(block.slopes))]))
            for _ in range(trials)]


def effect_of_rounding() -> None:
    found = with_rounding(200)
    low, high = np.quantile([s.x[0] for s in found], [0.05, 0.95])
    print("trials | solved | x1, 5% quantile | x1, 95% quantile")
    print(f"{len(found)} | {sum(s.status == 'solved' for s in found)} | {low:.2f} | {high:.2f}")


def eigenvalue_programs() -> None:
    print(f"order n | iterations | largest relative error, {MATRICES} matrices")
    for n in (2, 4, 8, 16):
        rounds, errors = [], []
        for seed in range(MATRICES):
            a = Noise(seed).gaussians(np.ones(n * n)).reshape(n, n)
            a = a + a.T
            s, exact = sdp.solve(sdp.largest_eigenvalue(a)), eigen(a)[0][-1]
            rounds.append(len(s.gaps) - 1)
            errors.append(abs(s.x[0] - exact) / abs(exact))
        print(f"{n} | {min(rounds)}-{max(rounds)} | {max(errors):.1e}")


def corner_matrices(s: Setting) -> list[Array]:
    return [common_lyapunov.matrix(s, *c) for c in common_lyapunov.corners(s)]


def slowest(s: Setting) -> float:
    """Largest real part of the poles of the linear closed loop over all constant lengths."""
    lengths = np.linspace(s.shortest, s.longest, 201)
    return max(float(max(np.linalg.eigvals(common_lyapunov.matrix(s, v, v**-2)).real))
               for v in lengths)


def uncertain_lengths() -> None:
    print("kp | kd | lengths m | slowest pole at a constant length | t* linear | t* with sine | "
          "angle after 15 s of switching from 0.15 rad")
    for s in PENDULUMS:
        matrices = corner_matrices(s)
        p, rate, _ = common_lyapunov.common(matrices)
        linear = common_lyapunov.common(matrices[: len(matrices) // 2])[1]
        xs, _ = common_lyapunov.simulate(s, p, np.array([0.15, 0.0]), 0.01, 1500)
        end = f"{np.max(np.abs(xs[-100:, 0])):.1e}" if len(xs) > 1500 else (
            f"beyond 90 degrees at {(len(xs) - 1) * 0.01:.2f} s")
        print(f"{s.kp:g} | {s.kd:g} | {s.shortest:g}-{s.longest:g} | {slowest(s):.2f} | "
              f"{linear:.3f} | {rate:.3f} | {end}")


def certified_ranges() -> None:
    print("kd | largest length with a common Lyapunov function, shortest 0.7 m, kp = 20")
    for kd in (0.5, 1.0, 2.0, 4.0, 6.0, 10.0):
        low, high = 0.7, 20 / 9.81
        for _ in range(14):
            middle = (low + high) / 2
            rate = common_lyapunov.common(corner_matrices(Setting(kd=kd, longest=middle)))[1]
            low, high = (middle, high) if rate < -common_lyapunov.MARGIN else (low, middle)
        print(f"{kd:g} | {low:.3f}")


def set_sizes() -> None:
    print("system | last step of O | rows of O | area of X_j for j = 0, 1, 2, 5, 10, 20, 40 | rows")
    systems: dict[str, Callable[[int], Predictive]] = {
        "cart": scenarios.cart, "pendulum": scenarios.leaning,
        "pendulum 2 N m": lambda n: scenarios.leaning(n, 2.0),
    }
    for name, make in systems.items():
        mpc = make(1)
        gain = lqr(mpc.plant.a, mpc.plant.b, mpc.q, mpc.r).K
        c = mpc.plant
        _, last = maximal_admissible(c.a - c.b @ gain, closed(c, gain))
        sets = [feasible_sets(c, mpc.terminal, 40)[j] for j in (0, 1, 2, 5, 10, 20, 40)]
        areas, rows = [f"{area(s):.3f}" for s in sets], [str(len(s.h)) for s in sets]
        print(f"{name} | {last} | {len(mpc.terminal.h)} | {' '.join(areas)} | {' '.join(rows)}")


def ellipse_area(p: Array, allowed: Polytope) -> float:
    """Area of the largest set x'Px <= c in the polytope."""
    inverse = np.linalg.inv(p)
    level = min(h**2 / float(g @ inverse @ g) for g, h in zip(allowed.G, allowed.h, strict=True))
    return float(np.pi * level / np.sqrt(np.linalg.det(p)))


def terminal_choices() -> None:
    print("system | area of the largest ellipse, of O | "
          "area of X_N for N = 2, 5, 10, 20 with O, with the origin")
    for name, make in (("cart", scenarios.cart), ("pendulum", scenarios.leaning)):
        mpc = make(1)
        c = mpc.plant
        allowed = closed(c, lqr(c.a, c.b, mpc.q, mpc.r).K)
        origin = box(np.full(2, -1e-4), np.full(2, 1e-4))
        rows = [[f"{area(feasible_sets(c, end, 20)[n]):.3f}" for n in (2, 5, 10, 20)]
                for end in (mpc.terminal, origin)]
        print(f"{name} | {ellipse_area(mpc.end, allowed):.3f} {area(mpc.terminal):.3f} | "
              f"{' '.join(rows[0])} | {' '.join(rows[1])}")


def input_weights() -> None:
    print("system | R over its nominal value | gain | last step of O | area of O")
    for name, make in (("cart", scenarios.cart), ("pendulum", scenarios.leaning)):
        mpc = make(1)
        c = mpc.plant
        for factor in (0.1, 1.0, 10.0, 100.0):
            k = lqr(c.a, c.b, mpc.q, factor * mpc.r).K
            largest, last = maximal_admissible(c.a - c.b @ k, closed(c, k))
            print(f"{name} | {factor:g} | {k[0, 0]:.2f} {k[0, 1]:.2f} | {last} | "
                  f"{area(largest):.3f}")


def horizons_and_terminal_sets() -> None:
    print("N | steps without terminal set | steps with it | costs of both, start (-1.5, 0)")
    for n in HORIZONS:
        with_set = scenarios.cart(n)
        cells, costs = [], []
        for mpc in (replace(with_set, terminal=with_set.plant.states), with_set):
            xs, plans = simulate(mpc, FAR_START, STEPS)
            done = len(plans) == STEPS
            cells.append("all" if done else f"infeasible at step {len(plans)}")
            costs.append(f"{running_cost(mpc, xs, [p.inputs[0] for p in plans]):.4f}"
                         if done else "-")
        print(f"{n} | {' | '.join(cells)} | {' '.join(costs)}")


def running_cost(mpc: Predictive, xs: list[Array], us: list[Array]) -> float:
    return sum(float(x @ mpc.q @ x + u @ mpc.r @ u) / 2 for x, u in zip(xs, us, strict=False))


def outcome(mpc: Predictive, safe: Polytope, x: Array) -> str:
    """Whether the closed loop reaches the safe set, in which the LQR plan is feasible forever."""
    for k in range(STEPS):
        plan = mpc.plan(x)
        if plan is None:
            return "lost" if k else "refused"
        if safe.contains(x):
            break
        x = mpc.plant.a @ x + mpc.plant.b @ plan.inputs[0]
    return "kept"


def lost_starts() -> None:
    print(f"N | starts of a {GRID} x {GRID} grid with a first plan | infeasible later | "
          "the same with terminal set")
    starts = [np.array([p, v]) for p in np.linspace(-1.95, 0.05, GRID)
              for v in np.linspace(-1.5, 1.5, GRID)]
    for n in (2, 5, 8, 12):
        with_set = scenarios.cart(n)
        cells = []
        for mpc in (replace(with_set, terminal=with_set.plant.states), with_set):
            ends = [outcome(mpc, with_set.terminal, x) for x in starts]
            cells.append(f"{len(ends) - ends.count('refused')} | {ends.count('lost')}")
        print(f"{n} | {' | '.join(cells)}")


def value_decrease() -> None:
    print("system | N | largest V(k+1) - V(k) + stage cost, starts at 0.999 of all vertices of X_N")
    for name, make in (("cart", scenarios.cart), ("pendulum", scenarios.leaning)):
        for n in (2, 5, 10):
            mpc = make(n)
            worst = -np.inf
            for v in vertices(feasible_sets(mpc.plant, mpc.terminal, n)[-1]):
                xs, plans = simulate(mpc, 0.999 * v, 30)
                assert len(plans) == 30
                for k in range(29):
                    stage = running_cost(mpc, xs[k : k + 1], [plans[k].inputs[0]])
                    worst = max(worst, plans[k + 1].cost - plans[k].cost + stage)
            print(f"{name} | {n} | {worst:.1e}")


def nonlinear_plant() -> None:
    print("N | load torque N m | starts at 0.999 of the vertices of X_N on the pendulum | "
          "infeasible later")
    for n in (2, 5, 10):
        mpc = scenarios.leaning(n)
        corners = vertices(feasible_sets(mpc.plant, mpc.terminal, n)[-1])
        for load in (0.0, 0.1, 0.3):
            lost = 0
            for v in corners:
                x = 0.999 * v
                for _ in range(40):
                    plan = mpc.plan(x)
                    if plan is None:
                        lost += 1
                        break
                    x = rk4(pendulum, x, plan.inputs[0] + load, 0.1)
            print(f"{n} | {load} | {len(corners)} | {lost}")


TABLES: tuple[Callable[[], None], ...] = (
    perturbed_gaps, effect_of_rounding, eigenvalue_programs, uncertain_lengths, certified_ranges,
    set_sizes, terminal_choices, input_weights, horizons_and_terminal_sets, lost_starts,
    value_decrease, nonlinear_plant,
)
