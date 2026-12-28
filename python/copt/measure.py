"""Print the tables of the site: python -m copt.measure [name ...]"""

import sys
from collections.abc import Callable, Sequence
from concurrent.futures import ProcessPoolExecutor
from dataclasses import replace
from functools import partial

import numpy as np
from numpy.typing import NDArray

from copt import certificates, legged, trajectories
from copt.control import (
    adaptive,
    bode,
    cascade,
    cbf,
    controllability,
    detour,
    digital,
    dissipativity,
    feedback_linearization,
    hjb,
    identify,
    ilqr,
    kalman,
    limits,
    linear,
    lqg,
    margins,
    observer,
    pid,
    plants,
    pmp,
    poles,
    scenarios,
    sliding,
    stability,
    sysid,
    tracking,
    uncertainty,
)
from copt.control.lqr import lqr
from copt.control.plants import jacobians
from copt.convex import (
    admm,
    augmented,
    descent,
    duality,
    functions,
    kkt,
    nonlinear,
    qp,
    regression,
    sqp,
)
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
    # Reduced-order observer with the pole at -8: u = -(46.81 s + 157.72) / (s + 12) theta.
    top, bottom = np.array([46.81, 157.72]), np.array([1, 12, -plants.GRAVITY, -117.72])
    print("reduced order, -8", round(sensitivity(partial(ratio, top, bottom))[0], 2), sep=" | ")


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


def observer_speeds() -> None:
    """Standard deviations over 100 s near the upright state, start angles without noise."""
    print("feedback | observer speed 1/s | sd of the estimated omega rad/s | sd of the force N"
          " | largest start angle at rest rad")
    rows = [("full", s) for s in (3.0, 5.0, 10.0, 20.0, 40.0, 80.0)]
    rows += [("reduced", s) for s in (3.0, 10.0, 40.0)]
    for source, speed in [("state", 1.0), *rows]:
        run = observer.simulate(observer.Setup(source, speed), np.zeros(4), 5250)
        error = (np.array(run.xs) - np.array(run.estimates))[250:, 3]
        quiet = observer.Setup(source, speed, noise=0.0)
        starts = (np.array([0, 0.01 * i, 0, 0]) for i in range(1, 158))
        falls = (i for i, x in enumerate(starts) if len(observer.simulate(quiet, x, 500).us) < 500)
        spread = float(np.std(run.us[250:]))
        print(source, speed, f"{error.std():.3f}", f"{spread:.2f}", f"{next(falls) / 100:.2f}",
              sep=" | ")


def unknown_force() -> None:
    print("force of 1 N, observer speed 10, no noise: integral action | state | estimate at 30 s")
    for integral in (False, True):
        run = observer.simulate(observer.Setup("full", 10, 0, 1, integral), np.zeros(4), 1500)
        print(integral, run.xs[-1].round(3), run.estimates[-1].round(3), sep=" | ")


def filters() -> None:
    print("p and theta measured: estimator | stationary sd of the predicted p mm, theta mrad,"
          " v mm/s, omega mrad/s | trace of P")
    a, _ = observer.model()
    c, w = np.eye(4)[:2], np.diag(kalman.KICK**2)
    v = np.diag(observer.SENSOR**2)
    gain, p = kalman.steady(a, c, w, v)
    rows = {"Kalman filter": a @ gain}
    for speed in (3.0, 5.0, 10.0, 20.0):
        pole = float(np.exp(-speed * observer.PERIOD))
        rows[f"observer, {speed}"] = observer.full_order(a, pole)
    for name, used in rows.items():
        found = observer.spread(a - used @ c, w + used @ v @ used.T)
        sd = 1000 * np.sqrt(np.diag(found))
        print(name, sd.round(2), f"{np.trace(found):.2e}", sep=" | ")
    print("agrees with the Riccati solution", np.allclose(p, observer.spread(
        a - a @ gain @ c, w + a @ gain @ v @ gain.T @ a.T)))
    print("error poles of the Kalman filter", np.abs(np.linalg.eigvals(a - a @ gain @ c)).round(3))


def falls(error: float, doubt: float, inflation: float) -> str:
    """20 noise seeds. Diverged: root mean square angle error above 0.3 rad in the last 2 s."""
    late = []
    for seed in range(20):
        run = kalman.swing(1.5, error, doubt, inflation, 300, seed)
        rms = np.sqrt(np.mean(kalman.angle_error(run)[-100:] ** 2))
        late.append((rms, np.sqrt(run.beliefs[-1].P[1, 1]), np.mean(run.ratios[-100:])))
    columns = np.array(late).T
    middle = " | ".join(f"{x:.3f}" for x in np.median(columns, axis=1))
    return f"{error} | {doubt} | {inflation} | {np.sum(columns[0] > 0.3)} | {middle}"


ERRORS = [0.0, 0.4, 0.8, 1.0, 1.2]


def divergence() -> None:
    print("first angle error rad | assumed sd rad | noise factor | diverged of 20 | medians: rms"
          " angle error rad, sd of the filter rad, normalised innovation squared")
    settings = [(e, d, f) for d, f in ((0.1, 1.0), (1.0, 1.0), (0.1, 3.0)) for e in ERRORS]
    with ProcessPoolExecutor() as pool:
        print(*pool.map(falls, *zip(*settings, strict=True)), sep="\n")


def pushes() -> None:
    print("push at s | largest push of the cart in m/s, to the right and to the left, for which"
          " it and all smaller ones reach the goal: planned force, fixed gain, time-varying gain")
    t = tracking.tracker(tracking.planned())
    for when in (15, 30, 45, 60):
        out = []
        for mode in ("open", "fixed", "varying"):
            for side in (1, -1):
                sizes = (np.array([0, 0, side * 0.1 * i, 0]) for i in range(1, 100))
                missed = (
                    i for i, push in enumerate(sizes)
                    if not tracking.reaches(t, tracking.follow(t, mode, push, when))
                )
                out.append(f"{next(missed) / 10:.1f}")
        print(round(when * t.task.dt, 2), *out, sep=" | ")


def friction() -> None:
    print("friction N s/m | |theta| at 3 s and |p| at 5 s: planned force, time-varying gain")
    t = tracking.tracker(tracking.planned())
    for drag in (0.0, 0.1, 0.5, 1.0, 2.0):
        ends = [tracking.follow(t, m, np.zeros(4), 0, drag) for m in ("open", "varying")]
        print(drag, *(f"{abs(x[75][1]):.3f}, {abs(x[-1][0]):.3f}" for x in ends), sep=" | ")


def schedule() -> None:
    print("time s | theta rad | gains of the time-varying LQR on p, theta, v, omega")
    t = tracking.tracker(tracking.planned())
    for k in (0, 15, 30, 40, 42, 45, 60, 75):
        print(round(k * t.task.dt, 2), round(t.xs[k][1], 2), t.varying[k][0].round(1), sep=" | ")


def regressions() -> None:
    truth = scenarios.FRICTION
    print("speeds rad/s | cond(A) | outliers | RMS error of (c, b) over 300 seeds:", end=" ")
    print("least squares | ridge 0.02 | Huber 0.067 | mean Huber iterations")
    for half in (1.8, 0.2, 0.05):
        condition = np.linalg.cond(scenarios.friction(2 - half, 2 + half, 0, 0)[0])
        for outliers in (0, 4):
            errors, rounds = [], []
            for seed in range(300):
                a, y = scenarios.friction(2 - half, 2 + half, outliers, seed)
                robust = regression.huber(a, y, 0.067)
                rounds.append(len(robust.costs))
                fits = (regression.least_squares(a, y), regression.ridge(a, y, 0.02), robust.x)
                errors.append([x - truth for x in fits])
            rms = np.sqrt(np.mean(np.square(errors), axis=0))
            cells = (f"{c:.3f}, {b:.3f}" for c, b in rms)
            print(f"{2 - half:.2f} to {2 + half:.2f}", f"{condition:.1f}", outliers, *cells,
                  f"{np.mean(rounds):.0f}", sep=" | ")


def exponentials() -> None:
    print("rotation by t rad | largest term of the series | error of the series | of expm")
    turn = np.array([[0.0, 1.0], [-1.0, 0.0]])
    for t in (1.0, 10.0, 20.0, 30.0, 40.0):
        exact = np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]])
        k = np.arange(1, 171)
        largest = np.exp(np.max(k * np.log(t) - np.cumsum(np.log(k))))
        errors = [np.max(np.abs(m - exact)) for m in
                  (linear.series(t * turn, 170), linear.expm(t * turn))]
        print(t, *(f"{v:.1e}" for v in (max(largest, 1.0), *errors)), sep=" | ")


def integrators() -> None:
    print("hanging cart-pole, 0.2 rad at rest: step s | error of theta after 2 s and |eigenvalue|")
    print("explicit Euler | RK4 | zero-order hold")
    a, b = linear.cart(False)
    start = np.array([0.0, 0.2, 0.0, 0.0])
    exact = float((linear.expm(2 * a) @ start)[1])
    for h in (0.01, 0.05, 0.1, 0.2, 0.4):
        cells = []
        for ad in (linear.truncated(a, b, h, 1)[0], linear.truncated(a, b, h, 4)[0],
                   linear.discretise(a, b, h)[0]):
            end = float(linear.rollout(ad, b, start, np.zeros((round(2 / h), 1)))[-1][1])
            cells.append(f"{abs(end - exact):.1e}, {poles.radius(ad):.4f}")
        print(h, *cells, sep=" | ")


def amplitudes() -> None:
    print("start angle at rest rad | largest |theta - linear theta| within 1 s, hanging | upright")
    for angle in (0.05, 0.2, 0.5, 1.0):
        cells = []
        for upright in (False, True):
            ad = linear.discretise(*linear.cart(upright), 0.01)[0]
            offset, x = np.array([0.0, angle, 0.0, 0.0]), np.zeros(4)
            centre = np.array([0.0, 0.0 if upright else np.pi, 0.0, 0.0])
            x, worst = centre + offset, 0.0
            for _ in range(100):
                x = plants.rk4(plants.cartpole, x, np.zeros(1), 0.01)
                offset = ad @ offset
                worst = max(worst, abs(float((x - centre - offset)[1])))
            cells.append(f"{worst:.4f}")
        print(angle, *cells, sep=" | ")


def orderings() -> None:
    print("horizon | unknowns | order | nonzeros below the diagonal of K, of L | multiplications")
    a, b = linear.discretise(*linear.cart(True), scenarios.BALANCE_DT)
    end = scenarios.balance(1).terminal.P
    for steps in (5, 10, 20, 40):
        k = kkt.horizon(a, b, scenarios.Q, scenarios.R, end, np.zeros(4), steps).matrix()
        for name, order in kkt.orders(4, 1, steps).items():
            print(steps, len(k), name, *kkt.work(kkt.fill(k, order)), sep=" | ")


def singular() -> None:
    print("smallest eigenvalue of P | cond of the KKT matrix | error of null space | of Schur")
    # Reflections turn a diagonal cost into a full matrix without changing its eigenvalues.
    v = np.arange(1.0, 7.0) / np.linalg.norm(np.arange(1.0, 7.0))
    turn = np.eye(6) - 2 * np.outer(v, v)
    a = np.array([[1.0, 2, 0, -1, 1, 0], [0, 1, -1, 1, 0, 2]])
    x, y = np.array([1.0, -2, 0.5, 3, -1, 2]), np.array([1.0, -1])
    for small in (1.0, 1e-4, 1e-8, 1e-12):
        p = turn @ np.diag([1, 1, 1, 1, 1, small]) @ turn
        program = kkt.Program(p, -(p @ x + a.T @ y), a, a @ x)
        errors = [np.max(np.abs(f(program)[0] - x)) for f in (kkt.null_space, kkt.schur)]
        cells = (f"{v:.0e}" for v in errors)
        print(f"{small:.0e}", f"{np.linalg.cond(program.matrix()):.0f}", *cells, sep=" | ")


def centring() -> None:
    print("minimise -log x1 - log x2 subject to x1 + 2 x2 = 4 from (1, 3): x | y | residuals")
    path = kkt.newton(
        lambda x: np.where(x > 0, -1 / x, np.nan), lambda x: np.diag(1 / x**2),
        np.array([[1.0, 2.0]]), np.array([4.0]), np.array([1.0, 3.0]),
    )
    for s in path:
        print(s.x.round(6), s.y.round(6), f"{s.dual:.1e} | {s.primal:.1e} | {s.size}", sep=" | ")


def loop_shapes() -> None:
    print("altitude loop | stable | C(0) N/m | crossover rad/s | phase margin | upper gain margin "
          "| M_S | overshoot % | height error m, 20 s after a load of 1 N")
    first = bode.Design(4.08, (1.0, 16.0))
    lag = replace(first, lag=(0.4, 0.4 / 9))
    final = scenarios.SHAPED
    rows = {
        "lead": first, "lead and lag": lag, "with the suspension": replace(lag, mode=12.0),
        "with the notch": replace(lag, mode=12.0, notch=12.0), "crossover 3 rad/s": final,
        "delay 0.05 s": replace(final, delay=0.05), "notch at 10 rad/s": replace(final, notch=10.0),
        "notch at 14 rad/s": replace(final, notch=14.0),
    }
    for name, d in rows.items():
        spare, stable = bode.analyse(d)
        cells = [f"{bode.static(d):.2f}"]
        if stable:
            peak = 100 * (max(bode.respond(d, 1.0, 0.0, 20)) - 1)
            cells += [
                f"{spare.crossover:.2f}", f"{np.degrees(spare.phase):.1f}", f"{spare.upper:.2f}",
                f"{spare.peak:.2f}", f"{peak:.0f}", f"{-bode.respond(d, 0.0, -1.0, 20)[-1]:.3f}",
            ]
        print(name, stable, *cells, sep=" | ")
    print("phase at 3 rad/s, deg:", f"{np.degrees(bode.phase(final, 3.0)):.2f},",
          f"from the gain alone {np.degrees(bode.phase_from_gain(final, 3.0)):.2f}")


def swing_values() -> None:
    print("torque N m | nodes in theta | sweeps (tol 1e-4) | V(pi, 0) | cost of the closed loop "
          "| after 15 s |theta - 2 pi n|")
    start = np.array([np.pi, 0.0])
    for torque in (5.0, 3.0, 2.0):
        for nodes in (50, 100, 200):
            task = scenarios.upright(torque, nodes=nodes)
            found = hjb.solve(task, 1e-4)
            xs, us = hjb.rollout(task, found.values, start, 300)
            value = float(task.grid.interpolate(found.values, start[:, None])[0])
            left = abs((xs[-1][0] + np.pi) % (2 * np.pi) - np.pi)
            print(torque, nodes, len(found.changes), f"{value:.2f}",
                  f"{hjb.achieved(task, xs, us):.2f}", f"{left:.3f}", sep=" | ")


def steep_values() -> None:
    x = np.array([0.3, 0.0])
    print(f"torque 3 N m, start (0.3, 0), gravity torque {plants.GRAVITY * np.sin(0.3):.2f} N m")
    print("nodes in theta | V on the grid | cost of the closed loop")
    for nodes in (50, 100, 200):
        task = scenarios.upright(3.0, nodes=nodes)
        values = hjb.solve(task, 1e-4).values
        value = float(task.grid.interpolate(values, x[:, None])[0])
        cost = hjb.achieved(task, *hjb.rollout(task, values, x, 300))
        print(nodes, f"{value:.2f}", f"{cost:.2f}", sep=" | ")


def riccati_limit() -> None:
    print("double integrator, Q = I, R = 1: nodes per axis | dt | V(1, 0) on the grid | exact")
    for nodes, dt in ((31, 0.2), (61, 0.1), (121, 0.05)):
        grid = hjb.Grid((hjb.Axis(-3, 3, nodes),) * 2)
        inputs = list(np.linspace(-4, 4, 81)[:, None])
        task = hjb.Problem(plants.double_integrator, lambda x, u: x[0]**2 + x[1]**2 + u[0]**2,
                           inputs, dt, grid)
        value = grid.interpolate(hjb.solve(task, 1e-5).values, np.array([[1.0], [0.0]]))[0]
        print(nodes, dt, f"{value:.3f}", f"{np.sqrt(3):.3f}", sep=" | ")


def fastest_grid() -> None:
    print("nodes in p | dt s | sweeps | mean error s | largest error s (|p| <= 2, |v| <= 1.4)")
    x = np.array([[p, v] for p in np.arange(-10, 11) / 5 for v in np.arange(-7, 8) / 5]).T
    exact = np.array([pmp.box_time(s, scenarios.BOX) for s in x.T])
    for nodes, dt in ((41, 0.2), (81, 0.1), (161, 0.1), (321, 0.05)):
        task = scenarios.fastest(nodes, dt)
        found = hjb.solve(task)
        gap = np.abs(task.grid.interpolate(found.values, x) - exact)
        print(nodes, dt, len(found.changes), f"{gap.mean():.3f}", f"{gap.max():.3f}", sep=" | ")


def full_steps(z: Array, x: Array) -> str:
    """How Newton's method ends on the shooting residual for eps = 1 with full steps only."""
    for _ in range(30):
        r = pmp.residual(z, x, 1.0)
        if np.linalg.norm(r) < 1e-9:
            return "solved"
        slope, _ = jacobians(lambda v, _: pmp.residual(v, x, 1.0), z, np.zeros(0))
        if abs(np.linalg.det(slope)) < 1e-12:
            return "singular"
        z = z - np.linalg.solve(slope, r)
        if z[2] <= 0:
            return "negative T"
    return "not solved"


def shooting() -> None:
    x = np.array([2.0, 1.0])
    print("eps | Newton steps | p1, p2, T (start (2, 1), guess (0.5, 0.5, 4))")
    for eps, shot in zip(pmp.STAGES, pmp.continuation(np.array([0.5, 0.5, 4.0]), x), strict=True):
        print(eps, len(shot.errors) - 1, *(f"{v:.4f}" for v in shot.z), sep=" | ")
    print("exact", *(f"{v:.4f}" for v in (*pmp.costate(x), pmp.minimum_time(x))), sep=" | ")
    print("guesses that lead to a solution: eps = 1 | eps = 0.01 directly | with continuation")
    line = (-1.0, 0.0, 1.0, 2.0)
    guesses = [np.array([p, q, final]) for p in line for q in line for final in (2.0, 4.0)]
    counts = [sum(pmp.shoot(z, x, eps).solved for z in guesses) for eps in (1.0, 0.01)]
    runs = [pmp.continuation(z, x) for z in guesses]
    counts.append(sum(len(r) == len(pmp.STAGES) and r[-1].solved for r in runs))
    print(*(f"{c} of {len(guesses)}" for c in counts), sep=" | ")
    ends = [full_steps(z, x) for z in guesses]
    print("eps = 1 without step halving:", *(f"{e} {ends.count(e)}" for e in sorted(set(ends))))


def doyle() -> None:
    a, b, c = np.array([[1.0, 1.0], [0.0, 1.0]]), np.array([[0.0], [1.0]]), np.array([[1.0, 0.0]])
    print("q = sigma | K, L | stable input factors, computed | from the polynomial | distance")
    for q in (5.0, 60.0, 2300.0):
        k = lqg.care(a, b, q * np.ones((2, 2)), np.eye(1))[0]
        gain = lqg.filter_gain(a, c, q * np.ones((2, 2)), np.eye(1))
        s = lqg.spare(lqg.loop(lqg.Design(a, b, c, k, gain)))
        f, d = k[0, 1], gain[1, 0]
        print(q, k.round(4), gain.T.round(4), f"{s.lower:.4f} to {s.upper:.4f}",
              f"{1 - (d + f - 4) / (2 * d * f):.4f} to {1 + 1 / (d * f):.4f}", f"{s.distance:.4f}",
              sep=" | ")
    print("W = q B B', K = (10, 10): q | L | stable input factors | distance")
    k = 10 * np.ones((1, 2))
    for q in (2400.0, 24_990_000.0):
        gain = lqg.filter_gain(a, c, q * b @ b.T, np.eye(1))
        s = lqg.spare(lqg.loop(lqg.Design(a, b, c, k, gain)))
        print(q, gain.T.round(4), f"{s.lower:.3f} to {s.upper:.3f}", f"{s.distance:.3f}", sep=" | ")


def stationary_cost(
    a: Array, b: Array, c: Array, q: Array, r: Array, w: Array, v: Array, k: Array, gain: Array
) -> float:
    """Average cost per step of u = -K x_hat with an arbitrary filter gain.

    The estimation error e before the measurement does not depend on x, and x_hat = x - e_after.
    """
    n = len(a)
    keep = np.eye(n) - gain @ c
    joint = np.block([[a - b @ k, b @ k @ keep], [np.zeros((n, n)), a @ keep]])
    noise = np.block([
        [w + b @ k @ gain @ v @ (b @ k @ gain).T, b @ k @ gain @ v @ (a @ gain).T + w],
        [(b @ k @ gain @ v @ (a @ gain).T + w).T, w + a @ gain @ v @ (a @ gain).T],
    ])
    p = observer.spread(joint, noise)
    use = np.hstack([-k, k @ keep])  # u = use (x, e) - K gain v
    direct = k @ gain @ v @ (k @ gain).T
    return float(np.trace(q @ p[:n, :n]) + np.trace(r @ (use @ p @ use.T + direct)))


def equivalence() -> None:
    a, b = observer.model()
    c, v = np.eye(4)[:2], np.diag(observer.SENSOR**2)
    w, q, r = np.diag(kalman.KICK**2), observer.COST, observer.EFFORT
    known, added = lqg.average_cost(a, b, c, q, r, w, v)
    print(f"cost per period: state known {known:.3e} | added {added:.3e} | {known + added:.3e}")
    print("filter | cost per period from the stationary covariance of state and estimate")
    k = lqr(a, b, q, r).K
    gains = {"Kalman": kalman.steady(a, c, w, v)[0]}
    for speed in (3.0, 10.0, 40.0):
        placed = observer.full_order(a, float(np.exp(-speed * observer.PERIOD)))
        gains[f"observer, alpha {speed:g}"] = np.linalg.solve(a, placed)
    for name, gain in gains.items():
        print(name, f"{stationary_cost(a, b, c, q, r, w, v, k, gain):.3e}", sep=" | ")


def recovery() -> None:
    def row(name: str, d: lqg.Design) -> None:
        s = lqg.spare(lqg.loop(d))
        n, push = len(d.a), d.b @ d.k
        if d.l is None:
            joint, noise = d.a - push, lqg.DRIFT
            force = d.k
        else:
            v = lqg.SENSORS[name.split()[0]].v
            joint = np.block([[d.a, -push], [d.l @ d.c, d.a - push - d.l @ d.c]])
            noise = np.block([[lqg.DRIFT, np.zeros((n, n))], [np.zeros((n, n)), d.l @ v @ d.l.T]])
            force = np.hstack([np.zeros((1, n)), d.k])
        p = stability.lyapunov(joint.T, noise)
        print(name, f"{s.distance:.3f}", f"{s.lower:.2f} to {s.upper:.2f}",
              f"{np.degrees(s.phase):.1f}", f"{1000 * s.delay:.1f}",
              f"{np.sqrt((force @ p @ force.T)[0, 0]):.2f}", f"{1000 * np.sqrt(p[1, 1]):.1f}",
              sep=" | ")

    print("sensor, q | min |1 + L| | gain range | phase deg | delay ms | rms u N | rms theta mrad")
    row("state", lqg.design(None))
    for sensor in lqg.SENSORS:
        for q in (0.0, 1.0, 1e2, 1e4):
            row(f"{sensor} {q:g}", lqg.design(sensor, q))
    a = linear.cart(True)[0]
    pole = float(np.max(np.linalg.eigvals(a).real))
    zero = float(np.sqrt(plants.GRAVITY / plants.LENGTH))
    print("cart sensor: pole, zero, bound on min |1 + L|", f"{pole:.3f}", f"{zero:.3f}",
          f"{(pole - zero) / (pole + zero):.4f}", sep=" | ")


def recovered_runs() -> None:
    print("tip sensor, start 0.1 rad, 5 s, |u| <= 20 N: q | input factor | noise | rms u after 2 s")
    steps = round(5 / lqg.STEP)
    for q in (0.0, 1.0, 1e2, 1e3):
        d = lqg.design("tip", q)
        for factor, noise in ((1.0, 0.0), (0.8, 0.0), (1.4, 0.0), (1.8, 0.0), (1.0, 1.0)):
            us = lqg.simulate(d, "tip", factor, noise, 0.1, steps).us
            late = np.array(us[steps * 2 // 5:])
            fell = len(us) < steps
            print(f"{q:g}", factor, noise, "falls" if fell else f"{np.sqrt(np.mean(late**2)):.2f}",
                  sep=" | ")
    print("largest start angle at rest rad, no noise: LQR, then q = 0, 1, 100, 1000")
    for d in (lqg.design(None), *(lqg.design("tip", q) for q in (0.0, 1.0, 1e2, 1e3))):
        good = 0.0
        for angle in np.arange(1, 51) / 50:
            if len(lqg.simulate(d, "tip", 1.0, 0.0, float(angle), steps).us) < steps:
                break
            good = float(angle)
        print(good, end=" | ")
    print()


def disturbances() -> None:
    kinds = ("constant", "sine", "noise", "along")
    print("pendulum from rest at 0, |w| <= 5 N m, 20 s: kp, kd | rate 1/s | bound on |theta| rad |",
          " | ".join(kinds))
    for gains in ((20, 5), (20, 1), (40, 5)):
        k = stability.Feedback(*gains, np.inf)
        b = dissipativity.bound(k)
        runs = [dissipativity.simulate(k, kind, 5, np.zeros(2), 2000)[0] for kind in kinds]
        cells = (f"{np.max(np.abs(rows[:, 0])):.3f}" for rows in runs)
        print(*gains, f"{b.rate:.3f}", f"{5 * b.reach / b.rate:.3f}", *cells, sep=" | ")
    print("constant w N m, kp 20, kd 5 | largest |theta| rad, unlimited | torque limit 15 N m")
    for level in (2.0, 5.0, 6.0, 7.0, 8.0, 9.0, 12.0):
        largest = []
        for limit in (np.inf, 15.0):
            k = stability.Feedback(20, 5, limit)
            rows, _ = dissipativity.simulate(k, "constant", level, np.zeros(2), 2000)
            largest.append(f"{np.max(np.abs(rows[:, 0])):.3f}")
        print(level, *largest, sep=" | ")


def masses() -> None:
    print("target 0.8 rad, model 1 kg, kd = 2 sqrt(kp): kp | mass kg | theta after 20 s, "
          "cancelled | not cancelled")
    for kp in (9.0, 25.0):
        for mass in (0.5, 0.8, 1.0, 1.2, 1.5, 2.0):
            ends = (feedback_linearization.hold(mass, 0.8, kp, cancel, 0.1, 2000)[-1, 0]
                    for cancel in (True, False))
            print(kp, mass, *(f"{end:.3f}" for end in ends), sep=" | ")


def zero_dynamics() -> None:
    print("cart-pole, kp 9, kd 6, 6 s: start angle | output | stops at s | p | theta | cart speed "
          "| largest force N")
    for angle in (0.1, 0.4):
        for output in ("p", "theta", "lqr"):
            start = np.array([0.0, angle, 0.0, 0.0])
            xs, us = feedback_linearization.drive(output, start, 9, 600)
            cells = (f"{v:.3f}" for v in (*xs[-1][:3], max(map(abs, us))))
            print(angle, output, f"{len(us) * feedback_linearization.DT:.2f}", *cells, sep=" | ")


def sliding_row(c: sliding.Setting) -> str:
    xs, us = sliding.simulate(c, np.array([0.8, 0.0]), 8)
    found = sliding.summary(c, xs, us, 4)
    return f"{found.angle:.1e}, {found.surface:.1e}, {found.switching:.0f}"


def chattering() -> None:
    laws = ("sign", "layer", "twisting")
    print("largest |theta| rad, largest |s| rad/s, change of u N m per s, over 4 s to 8 s")
    print("period s |", " | ".join(laws))
    for period in (0.02, 0.01, 0.005, 0.002, 0.001):
        rows = (sliding_row(sliding.Setting(law, period)) for law in laws)
        print(period, *rows, sep=" | ")
    print("layer rad/s | period 0.01 s | period 0.001 s")
    for layer in (0.002, 0.003, 0.02, 0.03, 0.1, 0.5):
        rows = (sliding_row(sliding.Setting("layer", h, layer=layer)) for h in (0.01, 0.001))
        print(layer, *rows, sep=" | ")
    print("period 0.002 s: load N m, motor lag s |", " | ".join(laws))
    for load, lag in ((3.0, 0.0), (6.0, 0.0), (8.0, 0.0), (3.0, 0.02), (3.0, 0.05)):
        rows = (sliding_row(sliding.Setting(law, 0.002, load=load, lag=lag)) for law in laws)
        print(load, lag, *rows, sep=" | ")


def fitting_starts() -> None:
    print("method | starts that reach the parameters | median trials | largest | other endings")
    problem = identify.fitting(identify.record(50, 4.0, 1.0, 0.0, 1))
    starts = [np.array([m, p, s]) for m in (0.5, 1.5, 3.0) for p in (0.1, 0.5) for s in (0.4, 0.9)]
    best = nonlinear.solve(problem, identify.TRUE).steps[-1]
    print("fit", *(f"{v:.4f}" for v in best.x), f"cost {best.cost:.2f}", sep=" | ")
    for method in ("gauss-newton", "marquardt", "trust-region"):
        fits = [nonlinear.solve(problem, x, method) for x in starts]  # type: ignore[arg-type]
        good = [len(f.steps) - 1 for f in fits if abs(f.steps[-1].cost - best.cost) < 1e-3]
        rest = [f.status for f in fits if abs(f.steps[-1].cost - best.cost) >= 1e-3]
        print(method, f"{len(good)} of {len(starts)}", np.median(good), max(good), *rest, sep=" | ")


def residual_sizes() -> None:
    print("bend of r = (x + 1, bend x^2 + x - 1) | error ratio of Gauss-Newton | steps to 1e-6 "
          "with Gauss-Newton | with Levenberg-Marquardt | with the trust region")
    for bend in (0.0, 0.25, 0.5, 0.9, -2.0):
        def residual(x: Array, bend: float = bend) -> Array:
            return np.array([x[0] + 1, bend * x[0] ** 2 + x[0] - 1])

        def slope(x: Array, bend: float = bend) -> Array:
            return np.array([[1.0], [2 * bend * x[0] + 1]])

        cells = []
        for method in ("gauss-newton", "marquardt", "trust-region"):
            fit = nonlinear.solve(
                nonlinear.Problem(residual, slope), np.array([0.1]), method,  # type: ignore[arg-type]
                factor=0.3, tolerance=1e-9, limit=200,
            )
            near = [k for k, s in enumerate(fit.steps) if abs(s.x[0]) < 1e-6]
            cells.append(str(near[0]) if near else "none")
        near_zero = nonlinear.solve(
            nonlinear.Problem(residual, slope), np.array([1e-4]), "gauss-newton", limit=2
        ).steps
        print(bend, f"{near_zero[1].x[0] / near_zero[0].x[0]:.3f}", *cells, sep=" | ")


def unmodelled() -> None:
    print("force N | noise | drag N s/m | fitted M, m, L | cost | trials: Gauss-Newton | trust "
          "region (start 1.2, 0.3, 0.7)")
    start = np.array([1.2, 0.3, 0.7])
    for push, noise, drag in ((4.0, 0.0, 0.0), (4.0, 1.0, 0.0), (4.0, 1.0, 0.5), (0.0, 1.0, 0.0)):
        problem = identify.fitting(identify.record(50, push, noise, drag, 1))
        plain = nonlinear.solve(problem, start, "gauss-newton")
        trusted = nonlinear.solve(problem, start)
        last = trusted.steps[-1]
        print(push, noise, drag, *(f"{v:.3f}" for v in last.x), f"{last.cost:.1f}",
              f"{len(plain.steps) - 1} ({plain.status})", f"{len(trusted.steps) - 1}", sep=" | ")
    for push in (4.0, 0.0):
        problem = identify.fitting(identify.record(50, push, 0.0, 0.0, 1))
        sizes = regression.svd(problem.jacobian(identify.TRUE) * identify.TRUE)[1]
        print(f"singular values at the true parameters, force {push}",
              *(f"{v:.1e}" for v in sizes), sep=" | ")


def penalties() -> None:
    problem = duality.primal(200.0, np.array([0.9, 0.9, 0.2]))
    exact = qp.solve(problem)
    print("fingertip, k = 200 N/m, target (0.9, 0.9, 0.2) m, force", *exact.z.round(3), sep=" | ")
    print("weight N/m | violation mm | force error N | cond of the Hessian")
    for r in augmented.solve(problem, 200.0, 10.0, 6, updates=False):
        off = np.max(np.abs(r.z - exact.z))
        print(f"{r.weight:.0f}", f"{1000 * r.violation:.4f}", f"{off:.4f}", f"{r.condition:.0f}",
              sep=" | ")
    print("augmented Lagrangian: weight | growth | rounds to 1e-9 m | newton steps | largest cond")
    for weight, growth in ((200.0, 1.0), (1000.0, 1.0), (5000.0, 1.0), (200.0, 10.0)):
        path = augmented.solve(problem, weight, growth, 60)
        print(weight, growth, len(path), sum(r.newton for r in path),
              f"{max(r.condition for r in path):.0f}", sep=" | ")


def multiplier_rounds() -> None:
    problem = duality.primal(200.0, np.array([1.1, 0.9, -0.3]))
    exact = qp.solve(problem)
    print("three contacts, target (1.1, 0.9, -0.3) m, forces", *exact.z.round(3), sep=" | ")
    print("weight | predicted factor | error of the forces N after rounds 1, 2, 3, 4, 8")
    for weight in (200.0, 1000.0, 5000.0):
        errors = [float(np.linalg.norm(r.z - exact.z))
                  for r in augmented.solve(problem, weight, limit=8)]
        slowest = max(augmented.factors(problem, exact.z > 1e-6, weight))
        print(weight, f"{slowest:.3f}", *(f"{errors[k]:.2e}" for k in (0, 1, 2, 3, -1)), sep=" | ")


def splitting() -> None:
    mpc, states = scenarios.balance(15), ((0.3, 0.1), (0.3, 0.15), (0.3, 0.2), (0.3, 0.24))
    print("MPC with hard limits, N = 15, tolerance 1e-4. angle | interior point iterations | ADMM "
          "on u | ADMM on v | v without scaling | v with alpha = 1 | v with fixed rho = 0.1")
    for p, theta in states:
        x = np.array([p, theta, 0.0, 0.0])
        plain, changed = limits.hard(mpc, x), limits.deviations(mpc, x)[0]
        runs = [admm.solve(plain), *(admm.solve(changed, s) for s in (
            admm.Settings(), admm.Settings(scaled=False), admm.Settings(relaxation=1.0),
            admm.Settings(adaptive=False)))]
        print(theta, len(qp.solve(plain).gaps) - 1,
              *(f"{len(r.primal)}" if r.status == "solved" else r.status for r in runs), sep=" | ")
    x = np.array([0.3, 0.2, 0.0, 0.0])
    plain, (changed, turn, offset) = limits.hard(mpc, x), limits.deviations(mpc, x)
    exact = qp.solve(plain).x
    print("cond of the cost in u, in v", f"{np.linalg.cond(plain.P):.0f}",
          f"{np.linalg.cond(changed.P):.2f}", sep=" | ")
    print("angle 0.2: tolerance | iterations and largest error of u in N, for u | for v")
    for tolerance in (1e-2, 1e-3, 1e-4, 1e-5, 1e-6):
        s = admm.Settings(tolerance=tolerance, limit=20000)
        a, b = admm.solve(plain, s), admm.solve(changed, s)
        print(tolerance, len(a.primal), f"{np.max(np.abs(a.x - exact)):.1e}", len(b.primal),
              f"{np.max(np.abs(turn @ b.x + offset - exact)):.1e}", sep=" | ")
    far = np.array([0.55, 0.1, 1.2, 0.0])
    lost = admm.solve(limits.deviations(mpc, far)[0]), admm.solve(limits.hard(mpc, far))
    print("state (0.55, 0.1, 1.2, 0)", *(f"{r.status} after {len(r.primal)}" for r in lost),
          f"interior point solved {qp.solve(limits.hard(mpc, far)).solved}", sep=" | ")


def warm_starts() -> None:
    print("tolerance | start | ADMM iterations of 40 samples | first sample | largest later | "
          "largest |p| m (start 0.3 m, 0.2 rad)")
    for tolerance in (1e-3, 1e-4):
        for warm in (False, True):
            loop = limits.regulate(scenarios.balance(15), np.array([0.3, 0.2, 0.0, 0.0]), 40,
                                   admm.Settings(tolerance=tolerance), warm)
            print(tolerance, "warm" if warm else "cold", sum(loop.iterations), loop.iterations[0],
                  max(loop.iterations[1:]), f"{max(abs(s[0]) for s in loop.states):.4f}", sep=" | ")


def routes() -> None:
    print("bend m | wall m | status | iterations | infeasible QPs | cost | clearance of segments m")
    for wall, bend in ((1.2, 0.0), (1.2, 0.3), (1.2, 1.0), (1.2, -1.0), (0.8, 1.0), (0.2, 0.1)):
        task = scenarios.detour(wall)
        found = sqp.solve(detour.program(task), detour.bent(task, bend))
        last = found.steps[-1]
        print(bend, wall, found.status, len(found.steps) - 1, sum(s.elastic for s in found.steps),
              f"{last.cost:.3f}", f"{detour.clearance(task, last.x):.3f}", sep=" | ")
    task = scenarios.detour(1.2)
    steps = sqp.solve(detour.program(task), detour.bent(task, 0.3)).steps
    print("bend 0.3: KKT residual", *(f"{s.residual:.0e}" for s in steps), sep=" | ")


def circle() -> sqp.Problem:
    """minimize 2 (|x|^2 - 1) - x1 on the unit circle, with the minimum (1, 0) and y = -3/2."""
    return sqp.Problem(
        lambda x: float(2 * (x @ x - 1) - x[0]), lambda x: 4 * x - [1.0, 0.0],
        lambda x, z, y: (4 + 2 * y[0]) * np.eye(2),
        equality=sqp.Rows(lambda x: np.array([x @ x - 1]), lambda x: 2 * x[None]),
    )


def rejected_steps() -> None:
    start = np.array([np.cos(0.1), np.sin(0.1)])
    print("circle, start 0.1 rad from the minimum, y = -3/2: correction | distances | step sizes")
    for correction in (False, True):
        steps = sqp.solve(circle(), start, sqp.Settings(correction=correction),
                          (np.zeros(0), np.array([-1.5]))).steps
        print(correction, *(f"{np.linalg.norm(s.x - [1, 0]):.1e}" for s in steps),
              *(s.length for s in steps[1:]), sep=" | ")


def first_order_fits() -> None:
    print("truth a = 0.9, b = 0.5 | samples | mean and deviation over 20 seeds: ARX | output error")
    for name, equation, output in (("equation", 0.5, 0.0), ("output", 0.0, 0.5)):
        for count in (100, 1000, 5000):
            found, better = [], []
            for seed in range(1, 21):
                y, u = sysid.first_order(count, equation, output, seed)
                found.append(sysid.arx(y[:, None], u, 1, 1)[0])
                if count == 1000:
                    better.append(sysid.output_error(y, u, found[-1]))
            print(name, count, *(f"{np.mean(v, 0).round(4)} {np.std(v, 0).round(4)}"
                                 for v in (found, better) if v), sep=" | ")


def excitations() -> None:
    print("probe | singular values of the matrix with 12 shifted inputs, 400 samples, rms 1 N")
    for kind in sysid.PROBES:
        print(kind, sysid.excitation(sysid.probe(kind, 1.0, 400), 12).round(4), sep=" | ")


def probing() -> None:
    first = sysid.physical_gain(*sysid.GUESS)
    print("400 samples of 0.05 s, 10 seeds. Noise factor | probe | rms N | condition number | "
          "coefficient of u_k in theta | rms residual mrad | rms error on new data mrad | "
          "balanced from 0.15 rad for 8 s")
    print("exact coefficients", sysid.exact_model().round(5).tolist())
    for noise in (1.0, 3.0, 10.0):
        fresh = sysid.run(first, sysid.probe("five", 1.4, 400), noise, 0.0, 77)
        rows, after = sysid.regressors(fresh.y, fresh.u, 2, 2)
        for kind, size in (("none", 0.0), ("one", 0.35), ("five", 0.35), ("one", 1.4),
                           ("five", 1.4)):
            seen: list[list[float]] = []
            good = singular = 0
            for seed in range(1, 11):
                data = sysid.run(first, sysid.probe(kind, size, 400), noise, 0.0, seed)
                try:
                    model = sysid.arx(data.y, data.u, 2, 2)
                except ValueError:
                    singular += 1
                    continue
                own, target = sysid.regressors(data.y, data.u, 2, 2)
                sizes = sysid.conditioning(data.y, data.u)
                seen.append([
                    sizes[0] / sizes[-1], model[1, 4],
                    1e3 * float(np.std(own @ model[1] - target[:, 1])),
                    1e3 * float(np.std(rows @ model[1] - after[:, 1])),
                ])
                trial = sysid.run(sysid.model_gain(model), np.zeros(160), noise, 0.15, 99)
                good += sysid.balances(trial, 160)
            if singular:
                print(noise, kind, size, f"not unique in {singular} of 10", sep=" | ")
                continue
            condition, response, inside, outside = np.median(seen, axis=0)
            print(noise, kind, size, f"{condition:.0f}", f"{response:.5f}", f"{inside:.3f}",
                  f"{outside:.3f}", good, sep=" | ")


def rigid_body_fits() -> None:
    print("truth 1, 0.2, 0.6 | noise factor | window s | mean | deviation over 20 seeds | "
          "balanced from 0.15 rad with the LQR gain of the mean")
    for noise in (1.0, 5.0):
        data = [sysid.swing(noise, seed) for seed in range(1, 21)]
        for span in (5, 10, 30):
            found = np.array([sysid.rigid_body(y, u, span) for y, u in data])
            mean = found.mean(axis=0)
            good = np.min(mean) > 0 and sysid.balances(
                sysid.run(sysid.physical_gain(*mean), np.zeros(160), noise, 0.15, 99), 160)
            print(noise, span * sysid.FINE, mean.round(3), found.std(axis=0).round(3), good,
                  sep=" | ")


def cascades() -> None:
    print("inner rad/s (outer 2 rad/s, damping 0.7) | stable | phase margin | M_S | "
          "x error on the path, m, without and with feedforward | same from the linear model")
    for inner in (4.0, 5.0, 6.0, 10.0, 16.0, 20.0, 26.0):
        base = cascade.Setting(2.0, inner)
        if not cascade.stable(base):
            print(f"{inner:g} unstable")
            continue
        room, cells = cascade.margins(base), []
        for forward in (False, True):
            k = replace(base, forward=forward)
            flight = cascade.simulate(k, "path", 20)
            size = max(abs(flight.targets - flight.xs[:, :2])[-1000:, 0])
            linear_size = cascade.PATH[0] * cascade.error_ratio(k, cascade.PATH[2])
            cells.append(f"{size:.3f} ({linear_size:.3f})")
        print(f"{inner:g}", f"{np.degrees(room.phase):.1f}", f"{room.peak:.2f}", *cells, sep=" | ")
    for outer in (1.0, 2.0, 4.0, 6.0):
        held = [i / 20 for i in range(1, 800) if cascade.stable(cascade.Setting(outer, i / 20))]
        print(f"outer {outer:g}: stable for inner {held[0]:.2f} to {held[-1]:.2f} rad/s")


def overturning() -> None:
    print("step of 2 m: outer, inner rad/s | linear phase margin | end of the run s | "
          "largest pitch rad | rotor thrusts N at the end")
    for outer, inner in ((2.0, 10.0), (3.0, 15.0), (4.0, 16.0), (6.0, 17.0)):
        k = cascade.Setting(outer, inner)
        xs = cascade.simulate(k, "step", 10).xs
        print(f"{outer:g}, {inner:g}", f"{np.degrees(cascade.margins(k).phase):.1f}",
              f"{(len(xs) - 1) * cascade.STEP:.2f}", f"{max(abs(xs[:, 2])):.2f}",
              xs[-1, 6:].round(1), sep=" | ")


def cascade_loads() -> None:
    print("wind N, actual mass kg | integral | error x, z in mm after 20 s | largest pitch rad "
          "(outer 2, inner 10 rad/s, reference model)")
    for wind, mass in ((1.0, 1.0), (0.0, 1.2)):
        for integral in (False, True):
            k = cascade.Setting(2.0, 10.0, integral=integral, wind=wind, mass=mass)
            flight = cascade.simulate(k, "model", 20)
            error = 1000 * (flight.targets[-1] - flight.xs[-1, :2])
            print(f"{wind:g}, {mass:g}", integral, *(f"{e:.1f}" for e in error),
                  f"{max(abs(flight.xs[:, 2])):.2f}", sep=" | ")


def longest_periods() -> None:
    print("delay s | largest stable period s | delay margin of the continuous loop minus delay "
          "(PD 6, 4, measured height, rate from differences)")
    room = margins.margins(poles.Loop(6, 0, 4), 0.0).delay
    for delay in (0.0, 0.05, 0.1, 0.15, 0.2):
        n = 1
        while poles.radius(digital.transition(digital.Digital(n * digital.STEP, delay))) < 1:
            n += 1
        print(delay, f"{(n - 1) * digital.STEP:.3f}", f"{(room - delay):.3f}", sep=" | ")


def tail(run: digital.Run, target: float = 1.0) -> Array:
    """Height error in mm over the last 20 s."""
    return 1000 * (np.array(run.heights[-round(20 / digital.STEP):]) - target)


def encoders() -> None:
    print("resolution mm | period s | rms mm | largest mm | bound mm (delay 0.05 s, 20 to 40 s)")
    for resolution in (0.002, 0.01):
        for period in (0.005, 0.02, 0.05, 0.1):
            d = digital.Digital(period, 0.05, resolution)
            error = tail(digital.simulate(d, 1.0, 0.0, 40))
            print(1000 * resolution, period, f"{np.sqrt(np.mean(error**2)):.2f}",
                  f"{max(abs(error)):.2f}", f"{500 * resolution * digital.error_gain(d):.2f}",
                  sep=" | ")


def vibrations() -> None:
    print("vibration Hz (20 mm) | period s | alias Hz | largest height error mm (delay 0.05 s)")
    for vibration, period in ((50.5, 0.02), (50.5, 0.01), (60.0, 0.02), (50.5, 0.005)):
        error = tail(digital.simulate(digital.Digital(period, 0.05, 0.0, vibration), 1.0, 0.0, 40))
        alias = digital.alias(2 * np.pi * vibration, period) / (2 * np.pi)
        print(vibration, period, f"{alias:.1f}", f"{max(abs(error)):.2f}", sep=" | ")


def predictors() -> None:
    print("delay s (assumed 0.2) | predictor | overshoot % | largest error mm, 20 to 40 s | "
          "height m, 20 and 40 s after a load of -1 N (period 0.02 s)")
    for delay in (0.2, 0.3, 0.4, 0.45, 0.5):
        for predictor in ("none", "smith", "state"):
            d = digital.Digital(0.02, delay, 0.0, 0.0, predictor, 0.2)
            run = digital.simulate(d, 1.0, 0.0, 40)
            if max(np.abs(run.heights)) > 5:
                print(delay, predictor, "diverges", sep=" | ")
                continue
            pushed = digital.simulate(d, 0.0, digital.LOAD, 40).heights
            print(delay, predictor, f"{100 * (max(run.heights) - 1):.0f}",
                  f"{max(abs(tail(run))):.1f}", f"{pushed[len(pushed) // 2]:.2f}",
                  f"{pushed[-1]:.2f}", sep=" | ")


def emulations() -> None:
    print("lead (1 + s) / (1 + s / 16) at 4 rad/s: period | gain, phase of forward, Tustin, "
          "backward | exact | hold")
    exact = complex((1 + 4j) / (1 + 0.25j))
    for period in (0.02, 0.05, 0.2):
        cells = []
        for theta in (0.0, 0.5, 1.0):
            c = digital.emulate(theta, 1.0, 16.0, period)
            at = digital.respond(c, 4.0, period)
            cells.append(f"{abs(at):.3f}, {np.degrees(np.angle(at)):.1f}, pole {-c[2]:.2f}")
        print(period, *cells, f"{abs(exact):.3f}, {np.degrees(np.angle(exact)):.1f}",
              f"{-np.degrees(2 * period):.1f}", sep=" | ")


def mass_ranges() -> None:
    print("delay s | peak of T | at rad/s | allowed gain error by the bound | exact largest gain "
          "(PD 6, 4, lag 0.05 s)")
    for delay in (0.0, 0.05, 0.1, 0.15):
        d = uncertainty.Design(6.0, 4.0, delay)
        size, w = uncertainty.peak(partial(uncertainty.complementary, d))
        print(delay, f"{size:.2f}", f"{w:.2f}", f"{1 / size:.2f}",
              f"{uncertainty.largest_gain(d):.2f}", sep=" | ")


def families() -> None:
    print("delay | gain spread | largest lag | max |Wm T| | all stable | max |Wp S| + |Wm T| | "
          "worst |Wp S| of the family (band 0.8 rad/s)")
    for delay, spread, slowest in ((0.0, 0.3, 0.1), (0.05, 0.3, 0.1), (0.05, 0.6, 0.2),
                                   (0.15, 0.3, 0.1), (0.15, 0.3, 0.2)):
        d, f = uncertainty.Design(6.0, 4.0, delay), uncertainty.Family(spread, slowest)
        print(delay, spread, slowest, f"{uncertainty.stability_bound(d, f):.2f}",
              uncertainty.all_stable(d, f), f"{uncertainty.performance_bound(d, f, 0.8):.2f}",
              f"{uncertainty.worst_performance(d, f, 0.8):.2f}", sep=" | ")
    k, a, w = uncertainty.smallest_destabilizer(uncertainty.Design(6.0, 4.0))
    print(f"smallest destabilizing error without delay: {k:.3f} ({a:.3f} - s) / ({a:.3f} + s) "
          f"at {w:.2f} rad/s")


def periodic_force() -> None:
    print("controller | mass kg | error cm per N at 2, 2.2 and 0 rad/s | slowest poles "
          "(altitude plant, lag 0.05 s, C = 4 s + 6, with + (s - 8) / (s^2 + 4))")
    model = np.array([1.0, 0, 4.0])
    for name, top, bottom in (("PD", np.array([4.0, 6.0]), np.ones(1)), ("PD and internal model",
                              np.polyadd(np.convolve([4, 6], model), [1, -8]), model)):
        for mass in (1.0, 1.3):
            closed = np.polyadd(np.convolve(mass * np.array([pid.LAG, 1, 0, 0]), bottom), top)
            sizes = [100 * abs(np.polyval(np.convolve([pid.LAG, 1], bottom), 1j * w)
                               / np.polyval(closed, 1j * w)) for w in (2.0, 2.2, 0.0)]
            print(name, mass, *(f"{v:.1f}" for v in sizes), np.roots(closed).round(2), sep=" | ")


def reference_models() -> None:
    print("a = 1, b = 3, rate 5, 60 s: reference | largest error | largest in the last 10 s | "
          "k_x, k_r (exact values -1, 0.667)")
    references: dict[str, Callable[[float], float]] = {
        "1": lambda t: 1.0, "sin t": lambda t: float(np.sin(t)),
        "sin t + sin 3t": lambda t: float(np.sin(t) + np.sin(3 * t)),
    }
    for name, reference in references.items():
        rows = adaptive.reference_model(1, 3, reference, 5, 60)
        errors = np.abs(rows[:, 0] - rows[:, 1])
        print(name, f"{errors.max():.3f}", f"{errors[-1000:].max():.1e}", rows[-1, 2:].round(3),
              sep=" | ")


def drifts() -> None:
    print("a = 1, rate 10, x(0) = 1: d | sigma | lag s | seconds simulated | x and k at the end | "
          "k(150 s) | 1 + cube root of 3 rate d^2 150 | first time with k > 36.1")
    for d, leak, lag in ((0.0, 0.0, 0.0), (4.0, 0.0, 0.0), (0.0, 0.05, 0.0), (4.0, 0.05, 0.0),
                         (0.0, 0.0, 0.05), (4.0, 0.0, 0.05), (4.0, 0.05, 0.05)):
        rows = adaptive.regulator(1, d, 10, leak, 180, lag)
        above = np.flatnonzero(rows[:, 1] > 36.1)
        print(d, leak, lag, f"{(len(rows) - 1) * 0.005:.1f}", rows[-1, :2].round(3),
              f"{rows[30000, 1]:.2f}", f"{1 + float(np.cbrt(30 * d**2 * 150)):.2f}",
              f"{above[0] * 0.005:.0f} s" if len(above) else "never", sep=" | ")


def fast_adaptation() -> None:
    def one(_: float) -> float:
        return 1.0

    print("theta = 4, bandwidth 20, step reference, 5 s: rate | largest prediction error | bound | "
          "largest difference from the PI controller | bound")
    limit = adaptive.pi_controller(4, one, 20, 5)[:, 0]
    for rate in (100.0, 1e3, 1e4, 1e5):
        rows = adaptive.l1_controller(4, one, rate, 20, 5)
        x = np.interp(np.linspace(0, 5, len(limit)), np.linspace(0, 5, len(rows)), rows[:, 0])
        gaps = [float(np.max(np.abs(gap))) for gap in (rows[:, 0] - rows[:, 1], x - limit)]
        print(f"{rate:.0f}", f"{gaps[0]:.4f}", f"{4 / np.sqrt(rate):.4f}", f"{gaps[1]:.4f}",
              f"{4 / np.sqrt(rate) / (1 - 4 * adaptive.filter_norm(20)):.4f}", sep=" | ")


def payloads() -> None:
    print("payload 2 kg after 4 s, 30 s: path | rate | sigma | disturbance N m | "
          "largest error rad | largest in the last 5 s | estimates (exact 2, 1.5, 0.8)")
    paths: tuple[adaptive.Path, ...] = ("hold", "sweep")
    for path in paths:
        for rate, leak, shake in ((0.0, 0.0, 0.0), (20.0, 0.0, 0.0), (20.0, 0.05, 0.0),
                                  (20.0, 0.0, 3.0), (20.0, 0.05, 3.0)):
            rows = adaptive.pick_up(path, 2, rate, leak, shake, 30)
            errors = adaptive.tracking_error(rows, path)
            print(path, rate, leak, shake, f"{np.max(errors):.3f}", f"{np.max(errors[-500:]):.5f}",
                  rows[-1, 4:].round(2), sep=" | ")


TABLES: tuple[Callable[[], None], ...] = (
    iterations, interior, feet, loads, effort, ascent, scalar,
    regions, altitude, balancing, avoidance, swinging,
    roots, tolerances, lengths, sensors, robustness, angles, programs, restarts, perturbed,
    attraction, setpoint, sampling, ultimate, waterbed, placement, observers,
    observer_speeds, unknown_force, filters, divergence, pushes, friction, schedule,
    regressions, exponentials, integrators, amplitudes, orderings, singular, centring,
    loop_shapes, swing_values, steep_values, riccati_limit, fastest_grid, shooting,
    doyle, equivalence, recovery, recovered_runs,
    first_order_fits, excitations, probing, rigid_body_fits,
    reference_models, drifts, fast_adaptation, payloads,
    disturbances, masses, zero_dynamics, chattering,
    fitting_starts, residual_sizes, unmodelled, penalties, multiplier_rounds, splitting,
    warm_starts, routes, rejected_steps,
    periodic_force, cascades, overturning, cascade_loads, longest_periods, encoders, vibrations,
    predictors, emulations, mass_ranges, families,
    *certificates.TABLES,
    *legged.QUICK, *legged.SLOW,
    *trajectories.QUICK, *trajectories.SLOW,
)


def main(names: Sequence[str]) -> None:
    for table in TABLES:
        if not names or table.__name__ in names:
            table()
            print()


if __name__ == "__main__":
    main(sys.argv[1:])
