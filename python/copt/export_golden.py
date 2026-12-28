"""Write reference values for the TypeScript engine: python -m copt.export_golden"""

import json
from collections.abc import Sequence
from pathlib import Path

import numpy as np

from copt.control import (
    adaptive,
    bode,
    cascade,
    cbf,
    common_lyapunov,
    controllability,
    detour,
    digital,
    dissipativity,
    feedback_linearization,
    hjb,
    identify,
    ilqr,
    invariant,
    kalman,
    limits,
    linear,
    lqg,
    margins,
    nonlinear_mpc,
    observer,
    pid,
    pmp,
    poles,
    quadruped,
    scenarios,
    sliding,
    stability,
    sysid,
    tracking,
    transcription,
    trot,
    uncertainty,
    whole_body,
)
from copt.convex import (
    admm,
    augmented,
    barrier,
    descent,
    duality,
    forces,
    functions,
    kkt,
    qp,
    regression,
    sdp,
    sets,
    sqp,
)
from copt.convex import nonlinear as fitted
from copt.convex.polytope import area, vertices
from copt.measure import circle, polytope
from copt.noise import Noise
from copt.types import Array

OUTPUT = Path(__file__).parents[2] / "document/scripts/golden.json"
Values = dict[str, list[float]]


def flat(*parts: Array | Sequence[Array] | Sequence[float] | float) -> list[float]:
    return np.concatenate([np.ravel(np.asarray(p, dtype=np.float64)) for p in parts]).tolist()


def convex() -> Values:
    x = np.array([1.4, -0.9, 0.3])
    start = np.array([2.0, 1.0])
    out: Values = {
        "projections": flat(
            sets.ball(x, 1), sets.box(x, np.array([1, 0.5, 0.8])), sets.friction_cone(x, 0.6),
            sets.shell(x / 9, 0.6, 1.2), *sets.separator(x, sets.friction_cone(x, 0.6)),
        ),
    }
    named: dict[str, functions.Function] = {
        "quadratic": functions.Quadratic(10), "logSumExp": functions.LogSumExp(),
        "smoothNorm": functions.SmoothNorm(), "doubleWell": functions.DoubleWell(),
    }
    for name, f in named.items():
        out[f"{name} derivatives"] = flat(f.value(start), f.gradient(start), f.hessian(start))
        for method in ("gradient", "newton"):
            path = descent.minimise(f, start, method)
            out[f"{name} {method}"] = flat([s.x for s in path])
    stand = qp.solve(forces.stance(np.array([0.05, 0.02, 0.3]), np.array([30.0, 0, 0]), 0.6,
                                   [0, 1, 2, 3]))
    out["stance"] = flat(stand.x, float(stand.solved))
    c = np.array([1.2, 1.1, -0.4])
    out["dual"] = flat(qp.solve(duality.primal(200, c)).z, duality.ascend(200, c, 80, 9)[-1].x)
    out["central path"] = flat([p.x for p in barrier.barrier(*polytope())])
    return out


def control() -> Values:
    k = stability.Feedback(20, 5, 8)
    p = stability.lyapunov(stability.closed_loop(k), np.eye(2))
    mpc = scenarios.balance(15)
    x = np.array([0.3, 0.2, 0.0, 0.0])
    plan, states = mpc.plan(x)
    ticks = cbf.simulate(scenarios.START, scenarios.GOAL, scenarios.OBSTACLES, 1.0, 30)
    swings = ilqr.ilqr(
        scenarios.swing_up(), scenarios.HANGING, [np.zeros(1)] * scenarios.SWING_STEPS, 12
    )
    flight = pid.simulate(pid.Gains(6, 4, 4), 3, 0.4, 5, 10)
    loop = poles.Loop(6, 4, 4)
    found = np.roots(poles.characteristic(loop))
    spare = margins.margins(loop, 0.1)
    a, b = controllability.two_poles((1.0, 0.6))
    return {
        "poles": flat(np.sort(found.real), np.sort(np.abs(found.imag)),
                      poles.routh(poles.characteristic(loop))),
        "sampling": flat(poles.radius(poles.sampled(loop, 0.1)),
                         poles.radius(poles.sampled(poles.Loop(6, 0, 4), 0.1)),
                         poles.respond(loop, 0.1, 0.05, 2)[::20]),
        "margins": flat(spare.crossover, spare.phase, spare.delay, spare.upper, spare.lower,
                        spare.peak),
        "two poles": flat(controllability.controllability(a, b),
                          controllability.least_energy(a, b, np.array([0.05, 0, 0, 0]), 2),
                          controllability.simulate((1.0, 0.6), (0.1, 0.0), 1)[0],
                          controllability.gain((1.0, 1.0))),
        "lyapunov": flat(p, stability.region(p, k)),
        "pendulum": flat(stability.simulate(k, np.array([0.3, 0.0]), 0.02, 50)),
        "pid": flat([s.z for s in flight[::50]], [s.thrust for s in flight[::50]]),
        "lqr": flat(mpc.terminal.K, mpc.terminal.P, mpc.a, mpc.b),
        "mpc plan": flat(plan.x[:15], states),
        "mpc run": flat(scenarios.run(mpc, x, 60, True)[0]),
        "cbf": flat([t.state for t in ticks[::20]], float(len(ticks))),
        "ilqr": flat([s.cost for s in swings], swings[-1].xs),
    }


def estimation() -> Values:
    a, _ = observer.model()
    runs = [
        observer.simulate(observer.Setup(source, 20, 1, 1, integral), np.array([0, 0.2, 0, 0]), 150)
        for source, integral in (("state", False), ("full", True), ("reduced", False))
    ]
    c, sensor = np.eye(4)[:2], np.diag(observer.SENSOR**2)
    swing = kalman.swing(1.5, 0.6, 0.3, 2.0, 120, 3)
    return {
        "observer gains": flat(observer.full_order(a, 0.8), observer.reduced_order(a, 0.8)),
        "output feedback": flat(*(part for run in runs for part in (
            run.xs[::10], run.estimates[::10], run.us[::10]))),
        "steady filter": flat(*kalman.steady(a, c, np.diag(kalman.KICK**2), sensor)),
        "extended filter": flat(
            swing.xs[::10], [b.x for b in swing.beliefs[::10]], swing.beliefs[-1].P,
            swing.ratios[::10], kalman.angle_error(swing)[::10],
        ),
    }


def tracked() -> Values:
    # Rounding differences grow over the iterations of iLQR, so an early plan is compared.
    start = [np.zeros(1)] * scenarios.SWING_STEPS
    t = tracking.tracker(ilqr.ilqr(scenarios.swing_up(), scenarios.HANGING, start, 12)[-1])
    push = np.array([0.0, 0.0, 1.0, 0.0])
    return {
        "tracking gains": flat(t.varying[::5], t.costs[0], t.fixed),
        "tracking runs": flat(tracking.follow(t, "varying", push, 15, 0.5)[::5],
                              tracking.follow(t, "fixed", push, 45)[::5],
                              tracking.follow(t, "open", push, 60)[::5]),
    }


def noise() -> Values:
    stream = Noise(7)
    return {
        "noise uniform": [stream.uniform() for _ in range(50)],
        "noise gaussian": flat([stream.gaussian() for _ in range(50)],
                               stream.gaussians(np.array([0.1, 2.0]))),
    }


def linear_algebra() -> Values:
    a, y = scenarios.friction(1.5, 2.5, 3, 5)
    wide = np.array([[1.0, 2, 0, -1], [0, 1, -1, 1]])
    robust = regression.huber(a, y, 0.067)
    u, sizes, v = regression.svd(np.vstack([wide, [[3, 0, 1, 1], [1, -1, 2, 0], [0, 0, 1, 5]]]))
    ad, bd = linear.discretise(*linear.cart(True), 0.05)
    end = scenarios.balance(1).terminal.P
    program = kkt.horizon(ad, bd, scenarios.Q, scenarios.R, end, np.array([0.3, 0.2, 0, 0]), 4)
    solved: list[Array] = []
    counts: list[float] = []
    for order in kkt.orders(4, 1, 4).values():
        solved += kkt.solve_ordered(program, order)
        counts += kkt.work(kkt.fill(program.matrix(), order))
    path = kkt.newton(
        lambda x: np.where(x > 0, -1 / x, np.nan), lambda x: np.diag(1 / x**2),
        np.array([[1.0, 2.0]]), np.array([4.0]), np.array([1.0, 3.0]),
    )
    return {
        "friction data": flat(a, y),
        "regression": flat(regression.least_squares(a, y), regression.ridge(a, y, 0.02),
                           robust.x, robust.weights, robust.costs[:8],
                           regression.minimum_norm(wide, np.array([1.0, 2.0]))),
        "svd": flat(u, sizes, v),
        "exponential": flat(linear.expm(20 * np.array([[0.0, 1.0], [-1.0, 0.0]])), ad, bd,
                            *linear.truncated(*linear.cart(False), 0.1, 1),
                            *linear.truncated(*linear.cart(False), 0.1, 4)),
        "KKT solutions": flat(*solved, *kkt.null_space(program), *kkt.schur(program)),
        "KKT fill": counts,
        "equality newton": flat([s.x for s in path], [s.y for s in path]),
    }


def shaping() -> Values:
    d = scenarios.SHAPED
    spare, stable = bode.analyse(d)
    return {
        "loop shape": flat(
            [bode.size(d, w) for w in (0.1, 4.0, 12.0)],
            [bode.phase(d, w) for w in (0.1, 4.0, 12.0)], list(bode.straight(d, 7.0)),
            spare.crossover, spare.delay, spare.lower, spare.upper, spare.peak, float(stable),
            bode.characteristic(d), bode.phase_from_gain(d, 4.0),
            bode.respond(d, 1.0, 0.0, 4.0)[::100], bode.respond(d, 0.0, -1.0, 4.0)[::100],
        ),
    }


def optimality() -> Values:
    task = scenarios.upright(nodes=40)
    found = hjb.solve(task, 1e-4)
    xs, us = hjb.rollout(task, found.values, np.array([2.0, 0.5]), 60)
    fast = hjb.solve(scenarios.fastest(41), 1e-4)
    x = np.array([2.0, 1.0])
    shots = pmp.continuation(np.array([0.5, 0.5, 4.0]), x)
    return {
        "value function": flat(found.values[::7], found.changes, xs, us),
        "minimum time": flat(
            fast.values[::7], pmp.minimum_time(x), pmp.costate(x), pmp.box_time(x, 0.2),
            *(s.z for s in shots), [float(len(s.errors)) for s in shots],
        ),
    }


def output_feedback() -> Values:
    a, b = observer.model()
    c, v = np.eye(4)[:2], np.diag(observer.SENSOR**2)
    w = np.diag(kalman.KICK**2)
    out: Values = {
        "LQG cost": flat(*lqg.average_cost(a, b, c, observer.COST, observer.EFFORT, w, v)),
    }
    for name, sensor, q in (("state", None, 0.0), ("tip", "tip", 1.0), ("both", "both", 1.0)):
        d = lqg.design(sensor, q)
        s, at = lqg.spare(lqg.loop(d)), lqg.loop(d)
        run = lqg.simulate(d, sensor or "tip", 1.2, 0.5, 0.1, 300)
        out[f"LQG {name}"] = flat(
            d.k, d.k if d.l is None else d.l, [x for w in (0.5, 5.0, 50.0)
                                               for x in (at(w).real, at(w).imag)],
            s.distance, s.lower, min(s.upper, 1e6), s.phase, s.delay, run.xs[::20], run.us[::20],
        )
    return out


def nonlinear() -> Values:
    k = stability.Feedback(20, 5, 15)
    x = np.array([0.4, -1.0])
    tied = dissipativity.bound(k)
    pushed = [dissipativity.simulate(k, kind, 6, x, 200, 3)[0][::20]
              for kind in ("constant", "sine", "noise", "along")]
    lifted = [feedback_linearization.hold(1.5, 0.8, 9, cancel, 0.1, 300)[::30]
              for cancel in (True, False)]
    rest = feedback_linearization.resting(1.5, -0.8, 9, True)
    tilted = np.array([0.1, 0.2, 0.0, 0.3])
    runs = [feedback_linearization.drive(output, tilted, 9, 60) for output in ("p", "theta", "lqr")]
    switched = []
    for law in ("sign", "layer", "twisting"):
        c = sliding.Setting(law, 0.004, lag=0.01 if law == "layer" else 0.0)
        xs, us = sliding.simulate(c, np.array([0.8, 0.0]), 1.2)
        found = sliding.summary(c, xs, us, 0.4)
        switched.append(flat(xs[::30], us[::30], found.angle, found.surface, found.switching))
    return {
        "energy balance": flat(*pushed),
        "state bound": flat(tied.cross, tied.rate, tied.reach, tied.size(k, x),
                            tied.angle(2.0, 6.0, 0.5)),
        "gravity cancellation": flat(*lifted, rest),
        "cart-pole outputs": flat(*(part for xs, us in runs for part in (xs[::10], us[::10])),
                                  feedback_linearization.internal(tilted)),
        "sliding mode": flat(*switched),
    }


def programs() -> Values:
    data = identify.record(50, 4.0, 1.0, 0.0, 1)
    fits = [fitted.solve(identify.fitting(data), np.array([1.5, 0.5, 1.0]), method).steps
            for method in ("marquardt", "trust-region")]
    corner = duality.primal(200.0, np.array([1.1, 0.9, -0.3]))
    tied = qp.Problem(corner.P, corner.q, corner.G, corner.h, np.array([[1.0, 1, 1]]), np.ones(1))
    rounds = [augmented.solve(corner, 1000.0, limit=8), augmented.solve(tied, 100.0, 4.0, 6),
              augmented.solve(corner, 100.0, 10.0, 4, updates=False)]
    mpc, start = scenarios.balance(15), np.array([0.3, 0.2, 0.0, 0.0])
    split = [admm.solve(limits.hard(mpc, start)), admm.solve(limits.deviations(mpc, start)[0]),
             admm.solve(tied, admm.Settings(scaled=False, adaptive=False, rho=10.0)),
             admm.solve(limits.hard(mpc, np.array([0.55, 0.1, 1.2, 0.0])))]
    loop = limits.regulate(mpc, start, 40, admm.Settings(), True)
    tasks = [(scenarios.detour(1.2), 0.3), (scenarios.detour(0.8), -1.0)]
    paths = [sqp.solve(detour.program(task), detour.bent(task, bend)).steps
             for task, bend in tasks]
    near = np.array([np.cos(0.1), np.sin(0.1)])
    round_trip = sqp.solve(circle(), near).steps
    return {
        "least squares fits": flat(*(part for f in fits for part in (
            [s.x for s in f], [s.cost for s in f], [s.damping for s in f[:6]]))),
        "augmented lagrangian": flat(*(part for path in rounds for part in (
            [r.x for r in path], [r.z for r in path], [r.y for r in path],
            [r.condition for r in path], [r.newton for r in path]))),
        "splitting": flat(*(part for s in split for part in (
            s.x, s.y, len(s.primal), s.rho[-1], s.path[8]))),
        "splitting loop": flat(loop.states[::5], loop.iterations),
        "sequential programs": flat(*(part for f in (*paths, round_trip) for part in (
            [s.x for s in f], [s.cost for s in f], [s.length for s in f],
            [int(s.elastic) for s in f], [int(s.corrected) for s in f], [s.penalty for s in f]))),
        "path clearance": [detour.clearance(task, s.x)
                           for (task, _), f in zip(tasks, paths, strict=True) for s in f],
    }


def identification() -> Values:
    y, u = sysid.first_order(60, 0.1, 0.3, 4)
    start = sysid.arx(y[:, None], u, 1, 1)
    added = sysid.probe("five", 1.0, 120)
    data = sysid.run(sysid.physical_gain(*sysid.GUESS), added, 1.0, 0.0, 2)
    model = sysid.arx(data.y, data.u, 2, 2)
    return {
        "identification": flat(
            start, sysid.output_error(y, u, start[0]), sysid.excitation(added, 6), model,
            sysid.conditioning(data.y, data.u), sysid.physical_gain(*sysid.GUESS),
            sysid.model_gain(model), sysid.exact_model(),
            sysid.rigid_body(*sysid.swing(1.0, 3), 10),
        ),
    }


def digital_loops() -> Values:
    k = cascade.Setting(2.0, 10.0, wind=1.0, integral=True, mass=1.2)
    plain = cascade.Setting(2.0, 5.0, forward=False)
    flights = [cascade.simulate(k, "path", 3), cascade.simulate(plain, "step", 3),
               cascade.simulate(plain, "model", 3)]
    room = cascade.margins(k)
    out: Values = {
        "cascade": flat(*(part for f in flights for part in (
            f.xs[::100], f.targets[::100], f.tilts[::100]))),
        "cascade margins": flat(
            cascade.characteristic(k), room.crossover, room.phase, room.delay, room.peak,
            [cascade.error_ratio(s, w) for s in (k, plain) for w in (0.5, 1.5, 8.0)],
            [cascade.phase(k, w) for w in (0.1, 3.0, 30.0)],
        ),
    }
    runs, radii = [], []
    for predictor in ("none", "smith", "state"):
        d = digital.Digital(0.03, 0.11, 0.004, 41.0, predictor, 0.17)
        run = digital.simulate(d, 1.0, digital.LOAD, 4)
        runs.append(flat(run.heights[::50], run.readings[::10]))
        radii.append(poles.radius(digital.transition(d)))
    direct = digital.Digital(0.05, 0.05)
    emulated = [digital.emulate(theta, 1.0, 16.0, 0.05) for theta in (0.0, 0.5, 1.0)]
    out["digital loop"] = flat(*runs, radii, digital.error_gain(direct), digital.alias(326.7, 0.02),
                               *emulated, abs(digital.respond(emulated[1], 4.0, 0.05)))
    pd, f = uncertainty.Design(6.0, 4.0, 0.1), uncertainty.Family(0.3, 0.2)
    heavy = uncertainty.Plant(0.7, 0.2)
    out["uncertainty"] = flat(
        [uncertainty.radius(f, w) for w in (0.1, 5.0, 50.0)], uncertainty.stability_bound(pd, f),
        uncertainty.performance_bound(pd, f, 0.8), uncertainty.worst_performance(pd, f, 0.8),
        uncertainty.delay_limit(pd, heavy), float(uncertainty.all_stable(pd, f)),
        uncertainty.largest_gain(pd), uncertainty.smallest_destabilizer(pd),
        uncertainty.weight(0.3, 2.3, 15.0, 7.0), uncertainty.respond(pd, heavy, 4)[::50],
    )
    return out


def adaptation() -> Values:
    def wave(t: float) -> float:
        return float(np.sin(t))

    return {
        "adaptation": flat(
            adaptive.reference_model(1, 3, wave, 5, 3)[::50],
            adaptive.regulator(1, 1, 10, 0.05, 2)[::50],
            adaptive.regulator(1, 1, 10, 0, 2, 0.05)[::50],
            adaptive.l1_controller(4, wave, 100, 20, 2)[::50],
            adaptive.pi_controller(4, wave, 20, 2)[::50],
            adaptive.pick_up("sweep", 2, 20, 0.05, 1, 6)[::50],
            adaptive.tracking_error(adaptive.pick_up("hold", 2, 20, 0, 0, 6), "hold")[::50],
            adaptive.filter_norm(20),
        ),
    }


def legged() -> Values:
    q = quadruped.HOME + np.outer([1, -1, 0.5, 0.2], [0.1, 0.2, -0.3])
    R = quadruped.rotation(np.array([0.2, -0.1, 0.4]))
    s = quadruped.State(np.array([0.1, 0.2, 0.3]), R, q, np.sin(np.arange(18.0)))
    t = quadruped.terms(s)
    still = quadruped.standing()
    push = np.array([20.0, 60, 0] + [0.0] * 15)
    pushed, held = quadruped.step(still, quadruped.terms(still), np.zeros(12), 0.6, 0.01, push)
    b = trot.body()
    x = np.array([0.1, -0.05, 0.3, 0.02, 0, 0.26, 0.4, 0, 0.2, 0.5, 0.1, 0])
    wanted = np.tile([0, 0, 0.3, 0, 0, b.height, 0, 0, 0, 0.5, 0, 0], (5, 1))
    feet = trot.footholds(x[3:6], 0.3, x[9:], np.array([0.4, 0, 0]))
    problem = trot.program(b, x, wanted, [feet[[0, 3]]] * 3 + [feet[[1, 2]]], 0.6)
    out = {
        "floating base": flat(t.M, t.h, t.com, t.feet, t.J, t.drift),
        "contact step": flat(held, pushed.p, pushed.R, pushed.q, pushed.v),
        "single rigid body": flat(b.inertia, trot.body(False).inertia, b.height, problem.P[:3],
                                  problem.q, qp.solve(problem).x),
    }
    for c in (
        whole_body.Setting(), whole_body.Setting(method="hierarchical", first="orientation"),
        whole_body.Setting("lift", size=0.03),
    ):
        run = whole_body.simulate(c, 1.0 if c.motion == "lift" else 0.4)
        out[f"whole body {c.motion} {c.method}"] = flat(
            run.torques[::40], run.coms[::40], run.wanted[::40], run.failed)
    walk = trot.simulate(trot.Setting(turn=0.5, push=(0, 5), when=0.3), 0.6)
    out["trot"] = flat(walk.planned[::40], [s.p for s in walk.states[:-1:40]], walk.failed)
    return out


def semidefinite() -> Values:
    solved = [sdp.solve(sdp.separated(d)) for d in (0.1, 0.001)]
    solved += [sdp.solve(sdp.section(tilt, 2.0)) for tilt in (0.0, 0.5, 1.0)]
    wild = common_lyapunov.Setting(kp=30, kd=0.5, shortest=0.6, longest=1.2)
    out = {"semidefinite programs": flat(*[v for s in solved for v in (s.x, s.z[0], len(s.gaps))])}
    for name, s in (("common", common_lyapunov.Setting()), ("no common", wild)):
        matrices = [common_lyapunov.matrix(s, *c) for c in common_lyapunov.corners(s)]
        p, rate, _ = common_lyapunov.common(matrices)
        xs, lengths = common_lyapunov.simulate(s, p, np.array([0.15, 0.0]), 0.01, 300)
        out[f"{name} lyapunov function"] = flat(
            p, rate, common_lyapunov.level(p, s.angle), xs[::30], lengths[::30])
    return out


def invariant_sets() -> Values:
    out = {}
    for name, mpc, start in (("cart", scenarios.cart(9), np.array([-1.5, 0])),
                             ("leaning", scenarios.leaning(5), np.array([0.4, -0.6]))):
        sets = invariant.feasible_sets(mpc.plant, mpc.terminal, 9)
        xs, plans = invariant.simulate(mpc, start, 20)
        out[f"feasible sets {name}"] = flat(*map(vertices, sets), *map(area, sets))
        out[f"feasible sets {name} loop"] = flat(xs, [p.cost for p in plans], plans[0].states)
    return out


def transcriptions() -> Values:
    out = {}
    for method in ("shooting", "trapezoidal", "simpson"):
        t = scenarios.swing_program(12, method, 0.7)
        s = transcription.optimize(t)
        times, rest = transcription.between(t, s.plan)
        # Nothing of the open-loop simulation is exported, because it amplifies rounding.
        out[f"transcription {method}"] = flat(
            s.steps[-1].cost, s.plan.xs, s.plan.us, s.before, s.after,
            transcription.errors(t, s.plan), rest[::7], times[::7], len(s.steps), s.switch)
    rounds = transcription.adapt(scenarios.swing_program(12, "simpson", 0.7), 2e-3)
    out["mesh refinement"] = flat(*[t.mesh for t, _ in rounds], rounds[-1][1].plan.xs)
    return out


def nonlinear_predictive() -> Values:
    out = {}
    for name, programs in (("real-time", 1), ("converged", 20)):
        c = scenarios.swing_mpc(12)
        loop = nonlinear_mpc.run(
            c, np.array([0.1, 0.2, 0, 0]), nonlinear_mpc.still(c, np.zeros(4)), 30, programs,
            {10: 0.1})
        out[f"nonlinear mpc {name}"] = flat(
            [m.x for m in loop], [m.u for m in loop], loop[12].plan.xs,
            [m.programs for m in loop], nonlinear_mpc.cost(c, loop))
    return out


def main() -> None:
    values: Values = {}
    for part in (
        convex, control, noise, linear_algebra, estimation, tracked, shaping, optimality, nonlinear,
        output_feedback, programs, identification, digital_loops,
        adaptation, legged, semidefinite, invariant_sets,
        transcriptions, nonlinear_predictive,
    ):
        values |= part()
    OUTPUT.write_text(json.dumps(values))


if __name__ == "__main__":
    main()
