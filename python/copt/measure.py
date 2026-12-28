"""Print the tables of the site: python -m copt.measure [name ...]"""

import sys
from collections.abc import Callable, Sequence
from concurrent.futures import ProcessPoolExecutor
from functools import partial

import numpy as np
from numpy.typing import NDArray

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
from copt.convex import descent, duality, functions, qp
from copt.convex.barrier import barrier
from copt.convex.forces import stance
from copt.types import Array

Complex = NDArray[np.complex128]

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


def loads() -> None:
    print("mu | |horizontal| and normal force of a front foot | of a rear foot (push 40 N along x)")
    for mu in (1.0, 0.6, 0.45):
        com, force = np.array([0, 0, 0.3]), np.array([40.0, 0, 0])
        f = qp.solve(stance(com, force, mu, [0, 1, 2, 3])).x.reshape(-1, 3)
        front, rear = (f"{abs(f[i, 0]):.2f}, {f[i, 2]:.2f}" for i in (0, 2))
        print(mu, front, rear, sep=" | ")


def effort() -> None:
    print("contact force QP, mu | push (N) | primal-dual iterations for c_x = 0, 0.05, 0.1 m")
    for mu in (1.0, 0.6, 0.45, 0.4):
        for push in (0.0, 20.0, 40.0):
            coms = (np.array([x, 0, 0.3]) for x in (0.0, 0.05, 0.1))
            force = np.array([push, 0, 0])
            found = [qp.solve(stance(com, force, mu, [0, 1, 2, 3])) for com in coms]
            counts = [len(r.gaps) - 1 if r.solved else "unsolved" for r in found]
            print(mu, push, *counts, sep=" | ")


def ascent() -> None:
    c, k = np.array([1.1, 0.9, -0.3]), 200.0
    x = qp.solve(duality.primal(k, c)).x
    best = k / 2 * float((x - c) @ (x - c))
    largest = float(np.linalg.eigvalsh(duality.WALLS @ duality.WALLS.T)[-1])
    print("dual ascent, step size | iterations until p* - g < 1e-3 J and penetration < 1 mm")
    print("bound on the step size 2k / lambda_max", round(2 * k / largest, 1))
    for rate in (10.0, 60.0, 135.0, 200.0, 260.0, 280.0):
        path = duality.ascend(k, c, rate, 2000)
        depths = (float(np.max(duality.WALLS @ a.x - duality.OFFSETS)) for a in path)
        hits = (i for i, d in enumerate(depths) if best - path[i].dual < 1e-3 and d < 1e-3)
        print(rate, next(hits, "none in 2000"), sep=" | ")


def scalar() -> None:
    print("minimise x^2 / 2 subject to x >= 1: x | s z before each primal-dual iteration")
    one, g = np.eye(1), np.array([[-1.0], [1.0]])
    found = qp.solve(qp.Problem(one, np.zeros(1), g[:1], np.array([-1.0])))
    for x, gap in zip(found.path, found.gaps, strict=True):
        print(f"{x[0]:.6f} | {gap:.0e}")
    lost = qp.solve(qp.Problem(one, np.zeros(1), g, np.array([-1.0, 0.0])))
    ray = (lost.z / np.max(lost.z)).round(3)
    print("with x <= 0 added: solved", lost.solved, "after", len(lost.gaps), "z / max z", ray)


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
    radius = float(np.sqrt(mpc.r / (mpc.r + b.T @ p @ b))[0, 0])
    print("distance of the Nyquist plot from -1 is at least", round(radius, 3), end=", ")
    print(f"gain factor {1 / (1 + radius):.2f} to {1 / (1 - radius):.2f}")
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


def attraction() -> None:
    print("torque limit | start at rest, deg | |x| after 15 s (kp 20, kd 5)")
    for limit in (4.0, 8.0, 15.0):
        k = stability.Feedback(20, 5, limit)
        # Beyond this angle gravity exceeds the torque limit.
        edge = float(np.degrees(np.arcsin(min(limit / plants.GRAVITY, 1.0))))
        for start in (0.99 * edge, 1.01 * edge):
            end = stability.simulate(k, np.array([np.radians(start), 0.0]), 0.01, 1500)[-1]
            print(limit, round(start, 2), f"{np.linalg.norm(end):.1e}", sep=" | ")


def step_response(top: Sequence[float], bottom: Sequence[float], times: Array) -> Array:
    """Unit step response of top(s) / bottom(s) with distinct poles, by partial fractions."""
    out = np.full_like(times, top[-1] / bottom[-1])
    for p in np.roots(bottom):
        weight = np.polyval(top, p) / (p * np.polyval(np.polyder(bottom), p))
        out = out + (weight * np.exp(p * times)).real
    return out


def peak_and_settling(y: Array, times: Array) -> str:
    late = times[np.nonzero(np.abs(y - 1) > 0.02)[0][-1]]
    return f"{100 * max(float(np.max(y)) - 1, 0):.1f}% | {late:.2f}"


def setpoint() -> None:
    print("gains (7, 4, 4), motor lag 0.05 s: setpoint weight | overshoot | 2% settling time s")
    times = np.linspace(0, 20, 20001)
    bottom = poles.characteristic(poles.Loop(7, 4, 4)).tolist()
    for b in (1.0, 0.5, 0.0):
        print(b, peak_and_settling(step_response([7 * b, 4], bottom, times), times), sep=" | ")
    print("step m | anti-windup | overshoot | seconds at a thrust limit | largest integral term N")
    for height, anti in ((0.5, True), (3.0, True), (3.0, False)):
        s = pid.simulate(pid.Gains(7, 4, 4, anti), height, 0.0, 99.0, 10.0)
        held = 0.01 * sum(x.thrust in (0.0, pid.THRUST) for x in s)
        largest = max(x.terms[1] for x in s)
        print(height, anti, f"{pid.overshoot(s):.3f}", f"{held:.2f}", f"{largest:.2f}", sep=" | ")


def sampling() -> None:
    print("gains (6, 4, 4): sampling period s | spectral radius | overshoot | 2% settling time s")
    k = poles.Loop(6, 4, 4)
    for period in (0.005, 0.1, 0.2, 0.3, 0.4, 0.6):
        y = np.array(poles.respond(k, period, 0.0, 30.0))
        rho = poles.radius(poles.sampled(k, period))
        times = poles.STEP * np.arange(len(y), dtype=float)
        print(period, f"{rho:.3f}", peak_and_settling(y, times), sep=" | ")


def sensitivity(loop: Callable[[Complex], Complex]) -> tuple[float, float]:
    """Largest |S(jw)|, and the integral of ln |S(jw)| over w > 0, on a logarithmic grid."""
    x = np.linspace(-14, 14, 400001)
    size = np.abs(1 / (1 + loop(1j * np.exp(x))))
    return float(np.max(size)), float(np.trapezoid(np.log(size) * np.exp(x), x))


def ratio(top: Array, bottom: Array, s: Complex) -> Complex:
    return np.asarray(np.polyval(top, s) / np.polyval(bottom, s), dtype=complex)


def ultimate() -> None:
    """Ziegler-Nichols settings for 1 / (s + 1)^3, whose ultimate gain is 8."""
    period = 2 * np.pi / np.sqrt(3)
    kp, ti, td = 0.6 * 8, period / 2, period / 8
    top, plant = [kp * td, kp, kp / ti], [1, 3, 3, 1, 0]
    bottom = np.polyadd(plant, top)
    print("kp, Ti, Td", round(kp, 3), round(ti, 3), round(td, 3))
    print("closed-loop poles", np.roots(bottom).round(3))
    times = np.linspace(0, 40, 40001)
    peak, _ = sensitivity(partial(ratio, np.array(top), np.array(plant)))
    print("overshoot | 2% settling time s | M_S")
    print(peak_and_settling(step_response(top, bottom.tolist(), times), times), round(peak, 2),
          sep=" | ")


def waterbed() -> None:
    print("loop | M_S | integral of ln|S| over frequency")
    for name in ("PD", "PID", "PID, Ki 20"):
        k = LOOPS[name]
        plant = np.array([pid.MASS * pid.LAG, pid.MASS, 0, 0, 0])
        top = np.array([k.kd, k.kp, k.ki])
        peak, area = sensitivity(partial(ratio, top, plant))
        print(name, round(peak, 2), round(area, 3), sep=" | ")


def ackermann(a: Array, b: Array, wanted: Sequence[complex]) -> Array:
    """Gain that places the eigenvalues of a - b k, for a single input."""
    phi = np.zeros_like(a)
    for c in np.poly(wanted).real:
        phi = phi @ a + c * np.eye(len(a))
    return np.linalg.solve(controllability.controllability(a, b).T, np.eye(len(a))[-1:].T).T @ phi


def placement() -> None:
    print("second length m | |det C| | norm of the gain that places the poles at -2, -2, -3, -3")
    for second in (0.5, 0.8, 0.9, 0.95):
        a, b = controllability.two_poles((1.0, second))
        det = abs(np.linalg.det(controllability.controllability(a, b)))
        k = ackermann(a, b, [-2, -2, -3, -3])
        print(second, round(float(det), 3), round(float(np.linalg.norm(k)), 1), sep=" | ")


def observers() -> None:
    """Pendulum of unit mass and length, poles at -2 +- 1j, angle measured."""
    a, b = plants.jacobians(plants.pendulum, np.zeros(2), np.zeros(1))
    c = np.array([[1.0, 0.0]])
    k = ackermann(a, b, [-2 + 1j, -2 - 1j])

    def through(a: Array, b: Array, c: Array, s: Complex) -> Complex:
        """c (sI - a)^-1 b"""
        found = c @ np.linalg.solve(s[:, None, None] * np.eye(2) - a, b + 0j)
        return np.asarray(found[:, 0, 0], dtype=complex)

    def estimated(gain: Array, s: Complex) -> Complex:
        return through(a - b @ k - gain @ c, gain, k, s) * through(a, b, c, s)

    peak, _ = sensitivity(partial(through, a, b, k))
    print("feedback gain", k.round(2), "M_S with the full state", round(peak, 2))
    print("both observer poles | observer gain | M_S")
    for pole in (8, 20, 50):
        gain = ackermann(a.T, c.T, [-pole, -pole]).T
        peak, _ = sensitivity(partial(estimated, gain))
        print(-pole, gain[:, 0].round(2), round(peak, 2), sep=" | ")


def angles() -> None:
    print("force limit N | largest start angle at rest that the saturated LQR recovers (rad)")
    for force in (6.0, 12.0, 1e6):
        mpc = scenarios.balance(1, force=force)
        good = []
        for angle in np.arange(1, 157) / 100:
            xs, _ = scenarios.run(mpc, np.array([0.0, angle, 0.0, 0.0]), 200, False)
            if len(xs) == 201 and np.max(np.abs(xs[-1])) < 0.01:
                good.append(float(angle))
        print(force, max(good), sep=" | ")


def programs() -> None:
    print("horizon | variables | inequalities | iterations from (0.3, 0.2, 0, 0) | cond(H)")
    x = np.array([0.3, 0.2, 0.0, 0.0])
    for n in (5, 10, 15, 25, 40):
        mpc = scenarios.balance(n)
        qp_n, found = mpc.problem(x), mpc.plan(x)[0]
        size = f"{np.linalg.cond(qp_n.P[:n, :n]):.1e}"
        print(n, len(qp_n.q), len(qp_n.h), len(found.gaps) - 1, size, sep=" | ")


def restarts() -> None:
    print("initial input N | accepted iterations and cost of three consecutive runs of iLQR")
    task = scenarios.swing_up()
    for force in (0.0, 5.0):
        us, out = [np.full(1, force)] * scenarios.SWING_STEPS, []
        for _ in range(3):
            plans = ilqr.ilqr(task, scenarios.HANGING, us)
            us = plans[-1].us
            out.append(f"{len(plans) - 1}: {plans[-1].cost:.2f}")
        print(force, *out, sep=" | ")


def perturbed() -> None:
    print("start angle error rad | final |theta| of the plan alone | with the gains K")
    task = scenarios.swing_up()
    plan = ilqr.ilqr(task, scenarios.HANGING, [np.zeros(1)] * scenarios.SWING_STEPS)[-1]
    for error in (0.01, 0.1, 0.5, 1.5):
        ends = []
        for scale in (0.0, 1.0):
            x = scenarios.HANGING + np.array([0.0, error, 0.0, 0.0])
            for wanted, u, gain in zip(plan.xs, plan.us, plan.gains, strict=False):
                x = task.step(x, u - scale * gain @ (x - wanted))
            ends.append(round(abs(float(x[1])), 3))
        print(error, *ends, sep=" | ")


TABLES: tuple[Callable[[], None], ...] = (
    iterations, interior, feet, loads, effort, ascent, scalar,
    regions, altitude, balancing, avoidance, swinging,
    roots, tolerances, lengths, sensors, robustness, angles, programs, restarts, perturbed,
    attraction, setpoint, sampling, ultimate, waterbed, placement, observers,
)


def main(names: Sequence[str]) -> None:
    for table in TABLES:
        if not names or table.__name__ in names:
            table()
            print()


if __name__ == "__main__":
    main(sys.argv[1:])
