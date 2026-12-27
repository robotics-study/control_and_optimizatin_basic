"""Print the tables of the site: python -m copt.measure [name ...]"""

import sys
from collections.abc import Callable, Sequence
from concurrent.futures import ProcessPoolExecutor

import numpy as np

from copt.control import (
    cbf,
    controllability,
    ilqr,
    margins,
    pid,
    plants,
    poles,
    scenarios,
    stability,
)
from copt.convex import descent, functions, qp
from copt.convex.barrier import barrier
from copt.convex.forces import stance
from copt.types import Array

FUNCTIONS: dict[str, functions.Function] = {
    "quadratic 1": functions.Quadratic(1), "quadratic 10": functions.Quadratic(10),
    "quadratic 100": functions.Quadratic(100), "log-sum-exp": functions.LogSumExp(),
    "smooth norm": functions.SmoothNorm(),
}


def iterations() -> None:
    print("function | gradient | newton (tol 1e-10, alpha 0.1, beta 0.5, start (2, 1))")
    for name, f in FUNCTIONS.items():
        x = np.array([2.0, 1.0])
        counts = [len(descent.minimise(f, x, m, limit=5000)) - 1 for m in ("gradient", "newton")]
        print(name, *counts, sep=" | ")


def polytope() -> tuple[Array, Array, Array, Array]:
    """The linear program of the interior-point page: a cube with one corner cut off."""
    g = np.vstack([np.eye(3), -np.eye(3), np.ones((1, 3)) / np.sqrt(3)])
    return np.array([-1.0, -0.6, -0.8]), g, np.array([1.0] * 6 + [1.0]), np.zeros(3)


def interior() -> None:
    c, g, h, x = polytope()
    print("mu | outer steps | newton steps (barrier, gap below 1e-6)")
    for mu in (2.0, 5.0, 20.0, 100.0):
        path = barrier(c, g, h, x, mu=mu)
        print(mu, len(path), sum(p.newton for p in path), sep=" | ")
    found = qp.solve(qp.Problem(np.zeros((3, 3)), c, g, h))
    print("primal-dual iterations", len(found.gaps) - 1, "x", found.x.round(4), found.z.round(4))


def feet() -> None:
    print("push N | smallest mu that balances it (four feet, centre of mass at 0.3 m)")
    for push in (0.0, 20.0, 40.0, 60.0):
        for mu in np.arange(1, 121) / 100:
            com, force = np.array([0, 0, 0.3]), np.array([push, 0, 0])
            if qp.solve(stance(com, force, float(mu), [0, 1, 2, 3])).solved:
                print(push, mu, sep=" | ")
                break


def regions() -> None:
    print("torque limit | certified c | angle at rest inside the set (deg)")
    for limit in (4.0, 8.0, 15.0, 30.0):
        k = stability.Feedback(20, 5, limit)
        p = stability.lyapunov(stability.closed_loop(k), np.eye(2))
        c = stability.region(p, k)
        print(limit, round(c, 3), round(float(np.degrees(np.sqrt(c / p[0, 0]))), 1), sep=" | ")


def altitude() -> None:
    print("gains | overshoot | error at 5 s | error 5 s after a 0.4 kg payload")
    rows = {
        "P": pid.Gains(6, 0, 0), "PD": pid.Gains(6, 0, 4), "PID": pid.Gains(6, 4, 4),
        "PID, windup": pid.Gains(6, 4, 4, anti_windup=False),
    }
    for name, g in rows.items():
        s = pid.simulate(g, 3.0, 0.4, 5.0, 10.0)
        before, after = s[499], s[-1]
        print(
            name, f"{pid.overshoot(s[:500]):.3f}", f"{before.z - before.target:.3f}",
            f"{after.z - after.target:.3f}", sep=" | ",
        )


ANGLES = np.linspace(-0.3, 0.3, 7).tolist()
RATES = np.linspace(-0.9, 0.9, 7).tolist()


def recoveries(horizon: int, track: float = 0.6) -> str:
    """Starts at p = 0.3 m on a grid of angles and rates. A horizon of 0 is the saturated LQR."""
    mpc = scenarios.balance(max(horizon, 1), track=track)
    far = []
    for angle in ANGLES:
        for rate in RATES:
            xs, _ = scenarios.run(mpc, np.array([0.3, angle, 0, rate]), 100, horizon > 0)
            if len(xs) == 101 and abs(xs[-1][1]) < 0.1:
                far.append(max(abs(x[0]) for x in xs))
    within = sum(p <= 0.61 for p in far)
    return f"{horizon or 'saturated LQR'} | {track} | {len(far)} | {within} | {np.mean(far):.3f}"


def balancing() -> None:
    print("horizon | track limit m | upright of 49 starts | also within 0.61 m | mean largest |p|")
    with ProcessPoolExecutor() as pool:
        horizons = (0, 5, 10, 15, 25, 40, 5, 15, 25)
        print(*pool.map(recoveries, horizons, [0.6] * 6 + [50.0] * 3), sep="\n")


def avoidance() -> None:
    print("alpha | time s | smallest clearance m | mean |u - wanted| | time s, static only")
    for alpha in (None, 0.5, 1.0, 3.0, 10.0):
        ticks = cbf.simulate(scenarios.START, scenarios.GOAL, scenarios.OBSTACLES, alpha, 30.0)
        clear = min(
            float(np.hypot(*(cbf.point(t.state) - [o.x, o.y]))) - o.radius - cbf.ROBOT - cbf.AHEAD
            for t in ticks for o in t.obstacles
        )
        change = np.mean([np.linalg.norm(t.applied - t.wanted) for t in ticks])
        static = [o for o in scenarios.OBSTACLES if o.vy == 0]
        alone = cbf.simulate(scenarios.START, scenarios.GOAL, static, alpha, 30.0)
        time, quick = (round(len(t) * 0.02, 2) for t in (ticks, alone))
        print(alpha, time, round(clear, 4), round(float(change), 3), quick, sep=" | ")


LOOPS = {
    "P": poles.Loop(6, 0, 0), "PD": poles.Loop(6, 0, 4), "PID": poles.Loop(6, 4, 4),
    "PID, Ki 20": poles.Loop(6, 20, 4), "PID, Ki 24": poles.Loop(6, 24, 4),
}


def roots() -> None:
    print("loop | Routh column | sign changes | roots | largest stable sampling period s")
    for name, k in LOOPS.items():
        c = poles.characteristic(k)
        column = poles.routh(c)
        steps = np.arange(1, 201) * 0.005
        bad = (float(t) for t in steps if poles.radius(poles.sampled(k, float(t))) >= 1)
        print(
            name, np.round(column, 3), poles.sign_changes(column), np.roots(c).round(2),
            round(next(bad) - 0.005, 3), sep=" | ",
        )


def tolerances() -> None:
    print("loop | delay s | crossover rad/s | phase deg | delay margin s | gain range | peak")
    for name in ("PD", "PID", "PID, Ki 20"):
        for delay in (0.0, 0.05, 0.1):
            m = margins.margins(LOOPS[name], delay)
            if m.delay <= 0:
                print(name, delay, "unstable", sep=" | ")
                continue
            print(
                name, delay, round(m.crossover, 2), round(float(np.degrees(m.phase)), 1),
                round(m.delay, 3), f"{m.lower:.2f} to {m.upper:.2f}", round(m.peak, 2), sep=" | ",
            )


def lengths() -> None:
    print("second length m | energy for 0.05 rad in 2 s | peak |a| m/s2 | largest theta1 rad")
    for second in (0.5, 0.8, 0.9, 0.95):
        pair = (1.0, second)
        energy = controllability.least_energy(
            *controllability.two_poles(pair), np.array([0.05, 0, 0, 0]), 2.0
        )
        us = controllability.simulate(pair, (0.01, 0.0), 8.0)[1]
        good = [
            a for a in np.arange(1, 61) * 0.005
            if len(controllability.simulate(pair, (float(a), 0.0), 8.0)[1]) == 400
        ]
        print(second, round(energy, 1), round(max(map(abs, us)), 2), round(max(good), 3), sep=" | ")


def sensors() -> None:
    print("measured states of the cart-pole | rank of the observability matrix (of 4)")
    a, _ = plants.jacobians(plants.cartpole, np.zeros(4), np.zeros(1))
    rows = {"p": [0], "theta": [1], "v": [2], "omega": [3], "theta, v": [1, 2]}
    for name, rows_used in rows.items():
        o = controllability.observability(a, np.eye(4)[rows_used])
        print(name, np.linalg.matrix_rank(o), sep=" | ")


def robustness() -> None:
    mpc = scenarios.balance(5)
    a, b, k, p = mpc.a, mpc.b, mpc.terminal.K, mpc.terminal.P
    good = [g for g in np.arange(1, 1001) / 100 if poles.radius(a - g * b @ k) < 1]
    print("LQR gain factor", good[0], "to", good[-1])
    print("samples of delay | spectral radius")
    for late in range(4):
        # The state is extended by the inputs that are still on their way.
        closed = np.zeros((4 + late, 4 + late))
        closed[:4, :4] = a if late else a - b @ k
        if late:
            closed[:4, 4:5] = b
            closed[4:-1, 5:] = np.eye(late - 1)
            closed[-1, :4] = -k
        print(late, round(poles.radius(closed), 3), sep=" | ")
    inverse = np.linalg.inv(p)
    c = min(mpc.force**2 / float((k @ inverse @ k.T)[0, 0]), mpc.track**2 / inverse[0, 0])
    angle = np.degrees(np.sqrt(c / p[1, 1]))
    print("terminal set x'Px <=", round(c, 3), "angle at rest (deg)", round(float(angle), 2))


def swinging() -> None:
    task = scenarios.swing_up()
    plans = ilqr.ilqr(task, scenarios.HANGING, [np.zeros(1)] * scenarios.SWING_STEPS)
    end = plans[-1]
    print("ilqr iterations", len(plans) - 1, "cost", plans[0].cost, "->", end.cost)
    print("last state", end.xs[-1].round(4), "largest force", max(abs(u[0]) for u in end.us))


TABLES: tuple[Callable[[], None], ...] = (
    iterations, interior, feet, regions, altitude, balancing, avoidance, swinging,
    roots, tolerances, lengths, sensors, robustness,
)


def main(names: Sequence[str]) -> None:
    for table in TABLES:
        if not names or table.__name__ in names:
            table()
            print()


if __name__ == "__main__":
    main(sys.argv[1:])
