// TypeScript 엔진이 python과 같은 값을 내는지 확인한다. 기준값은 python -m copt.export_golden이 쓴다.
import {readFileSync} from "node:fs"
import {dirname, join} from "node:path"
import {fileURLToPath} from "node:url"
import {build} from "esbuild"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const names = ["sets", "functions", "descent", "qp", "barrier", "forces", "duality", "stability", "pid", "mpc", "cbf", "ilqr", "scenarios", "poles", "margins", "controllability", "clock", "noise", "observer", "kalman", "tracking", "linear", "regression", "kkt", "bode", "hjb", "pmp", "lqg", "dissipativity", "feedbackLinearization", "sliding", "leastSquares", "identify", "augmented", "admm", "limits", "detour", "sqp", "sysid", "cascade", "digital", "uncertainty", "adaptive", "quadruped", "wholeBody", "trot", "sdp", "commonLyapunov", "polytope", "invariant", "transcription", "nonlinearMpc"]
const {outputFiles} = await build({
    stdin: {contents: names.map((n) => `export * as ${n} from "./src/engine/${n}"`).join("\n"), resolveDir: root},
    bundle: true, format: "esm", write: false,
})
const e = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`)
const golden = JSON.parse(readFileSync(join(root, "scripts/golden.json"), "utf8"))
const got = {}

const x = [1.4, -0.9, 0.3]
const cone = e.sets.frictionCone(x, 0.6)
const {a, b} = e.sets.separator(x, cone)
got.projections = [e.sets.ball(x, 1), e.sets.box(x, [1, 0.5, 0.8]), cone, e.sets.shell(x.map((v) => v / 9), 0.6, 1.2), a, b]
for (const name of ["quadratic", "logSumExp", "smoothNorm", "doubleWell"]) {
    const f = name === "quadratic" ? e.functions.quadratic(10) : e.functions[name]
    got[`${name} derivatives`] = [f.value([2, 1]), f.gradient([2, 1]), f.hessian([2, 1])]
    for (const method of ["gradient", "newton"]) got[`${name} ${method}`] = e.descent.minimise(f, [2, 1], method).map((s) => s.x)
}
const stand = e.qp.solve(e.forces.stance([0.05, 0.02, 0.3], [30, 0, 0], 0.6, [0, 1, 2, 3]))
got.stance = [stand.x, Number(stand.solved)]
const target = [1.2, 1.1, -0.4]
got.dual = [e.qp.solve(e.duality.primal(200, target)).z, e.duality.ascend(200, target, 80, 9).at(-1).x]
const {c, G, h} = e.barrier.POLYTOPE
got["central path"] = e.barrier.barrier(c, G, h, [0, 0, 0]).map((p) => p.x)

const k = {kp: 20, kd: 5, limit: 8}
const p = e.stability.lyapunov(e.stability.closedLoop(k), [[1, 0], [0, 1]])
got.lyapunov = [p, e.stability.region(p, k)]
got.pendulum = e.stability.simulate(k, [0.3, 0], 0.02, 50)
const flight = e.pid.simulate({kp: 6, ki: 4, kd: 4, antiWindup: true}, 3, 0.4, 5, 10).filter((_, i) => i % 50 === 0)
got.pid = [flight.map((s) => s.z), flight.map((s) => s.thrust)]
const mpc = e.scenarios.balance(15)
const planner = e.mpc.planner(mpc)
got.lqr = [mpc.terminal.K, mpc.terminal.P, mpc.a, mpc.b]
const plan = planner.plan([0.3, 0.2, 0, 0])
got["mpc plan"] = [plan.found.x.slice(0, 15), plan.states]
got["mpc run"] = e.scenarios.run(mpc, [0.3, 0.2, 0, 0], 60, planner).map((m) => m.x)
const {START, GOAL, OBSTACLES, HANGING, SWING_STEPS} = e.scenarios
const ticks = e.cbf.simulate(START, GOAL, OBSTACLES, 1, 30)
got.cbf = [ticks.filter((_, i) => i % 20 === 0).map((t) => t.state), ticks.length]
const swings = e.ilqr.ilqr(e.scenarios.swingUp(), HANGING, Array.from({length: SWING_STEPS}, () => [0]), 12)
got.ilqr = [swings.map((s) => s.cost), swings.at(-1).xs]

const loop = {kp: 6, ki: 4, kd: 4}
const found = e.poles.roots(e.poles.characteristic(loop))
const ascending = (v) => v.sort((a, b) => a - b)
got.poles = [ascending(found.map(([re]) => re)), ascending(found.map(([, im]) => Math.abs(im))), e.poles.routh(e.poles.characteristic(loop))]
got.sampling = [e.poles.radius(e.poles.sampled(loop, 0.1)), e.poles.radius(e.poles.sampled({kp: 6, ki: 0, kd: 4}, 0.1)), e.poles.respond(loop, 0.1, 0.05, 2).filter((_, i) => i % 20 === 0)]
const spare = e.margins.margins(loop, 0.1)
got.margins = [spare.crossover, spare.phase, spare.delay, spare.upper, spare.lower, spare.peak]
const two = e.controllability
const [ta, tb] = two.twoPoles([1, 0.6])
got["two poles"] = [two.controllability(ta, tb), two.leastEnergy(ta, tb, [0.05, 0, 0, 0], 2), two.simulate([1, 0.6], [0.1, 0], 1).xs, two.gain([1, 1])]

const stream = new e.noise.Noise(7)
got["noise uniform"] = Array.from({length: 50}, () => stream.uniform())
got["noise gaussian"] = [Array.from({length: 50}, () => stream.gaussian()), stream.gaussians([0.1, 2])]

const every = (n, values) => values.filter((_, i) => i % n === 0)
const [plant] = e.observer.model()
got["observer gains"] = [e.observer.fullOrder(plant, 0.8), e.observer.reducedOrder(plant, 0.8)]
got["output feedback"] = [["state", false], ["full", true], ["reduced", false]].map(([source, integral]) => {
    const {xs, estimates, us} = e.observer.simulate({source, speed: 20, noise: 1, load: 1, integral}, [0, 0.2, 0, 0], 150)
    return [every(10, xs), every(10, estimates), every(10, us)]
})
const squares = (deviations) => deviations.map((s, i) => deviations.map((_, j) => (i === j ? s ** 2 : 0)))
const {gain, P} = e.kalman.steady(plant, [[1, 0, 0, 0], [0, 1, 0, 0]], squares(e.kalman.KICK), squares(e.observer.SENSOR))
got["steady filter"] = [gain, P]
const fall = e.kalman.swing({start: 1.5, error: 0.6, doubt: 0.3, inflation: 2}, 120, 3)
got["extended filter"] = [
    every(10, fall.xs), every(10, fall.beliefs).map((s) => s.x), fall.beliefs.at(-1).P, every(10, fall.ratios), every(10, e.kalman.angleError(fall.xs, fall.beliefs)),
]
const track = e.tracking.tracker(swings.at(-1))
got["tracking gains"] = [every(5, track.varying), track.costs[0], track.fixed]
got["tracking runs"] = [["varying", 15, 0.5], ["fixed", 45, 0], ["open", 60, 0]].map(([mode, when, drag]) => every(5, e.tracking.follow(track, mode, [0, 0, 1, 0], when, drag).xs))

const fit = e.scenarios.friction(1.5, 2.5, 3, 5)
const wide = [[1, 2, 0, -1], [0, 1, -1, 1]]
const robust = e.regression.huber(fit.a, fit.y, 0.067)
got["friction data"] = [fit.a, fit.y]
got.regression = [
    e.regression.leastSquares(fit.a, fit.y), e.regression.ridge(fit.a, fit.y, 0.02), robust.x, robust.weights, robust.costs.slice(0, 8),
    e.regression.minimumNorm(wide, [1, 2]),
]
const parts = e.regression.svd([...wide, [3, 0, 1, 1], [1, -1, 2, 0], [0, 0, 1, 5]])
got.svd = [parts.u, parts.sizes, parts.v]
const [free, pushed] = e.linear.discretise(...e.linear.cart(true), 0.05)
got.exponential = [
    e.linear.expm([[0, 20], [-20, 0]]), free, pushed, e.linear.truncated(...e.linear.cart(false), 0.1, 1),
    e.linear.truncated(...e.linear.cart(false), 0.1, 4),
]
const program = e.kkt.horizon(free, pushed, mpc.q, [[mpc.r]], mpc.terminal.P, [0.3, 0.2, 0, 0], 4)
const eliminated = Object.values(e.kkt.orders(4, 1, 4))
const both = ({x, y}) => [x, y]
got["KKT solutions"] = [
    eliminated.map((order) => e.kkt.solveOrdered(program, order)).map(({x, y, d}) => [x, y, d]),
    both(e.kkt.nullSpace(program)), both(e.kkt.schur(program)),
]
got["KKT fill"] = eliminated.map((order) => Object.values(e.kkt.work(e.kkt.fill(e.kkt.matrix(program), order))))
const centring = e.kkt.newton(e.kkt.logarithms, [[1, 2]], [4], [1, 3])
got["equality newton"] = [centring.map((s) => s.x), centring.map((s) => s.y)]

{
    const fits = ["marquardt", "trust-region"].map((method) => (
        e.leastSquares.solve(e.identify.fitting(e.identify.record(50, 4, 1, 0, 1)), [1.5, 0.5, 1], method).steps
    ))
    got["least squares fits"] = fits.map((f) => [f.map((s) => s.x), f.map((s) => s.cost), f.slice(0, 6).map((s) => s.damping)])
    const corner = e.duality.primal(200, [1.1, 0.9, -0.3])
    const tied = {...corner, A: [[1, 1, 1]], b: [1]}
    const rounds = [e.augmented.solve(corner, 1000, 1, 8), e.augmented.solve(tied, 100, 4, 6), e.augmented.solve(corner, 100, 10, 4, false)]
    got["augmented lagrangian"] = rounds.map((path) => ["x", "z", "y", "condition", "newton"].map((key) => path.map((r) => r[key])))
    const pole = [0.3, 0.2, 0, 0]
    const {hard, deviations} = e.limits.limited(mpc)
    const split = [
        e.admm.solve(hard(pole)), e.admm.solve(deviations(pole).problem),
        e.admm.solve(tied, {scaled: false, adaptive: false, rho: 10}), e.admm.solve(hard([0.55, 0.1, 1.2, 0])),
    ]
    got.splitting = split.map((s) => [s.x, s.y, s.primal.length, s.rho.at(-1), s.path[8]])
    const loop = e.limits.regulate(mpc, pole, 40, {}, true)
    got["splitting loop"] = [every(5, loop.states), loop.iterations]
    const paths = [[1.2, 0.3], [0.8, -1]].map(([wall, bend]) => {
        const task = e.scenarios.detour(wall)
        return e.sqp.solve(e.detour.program(task), e.detour.bent(task, bend)).steps
    })
    got["path clearance"] = paths.map((steps, i) => steps.map((s) => e.detour.clearance(e.scenarios.detour([1.2, 0.8][i]), s.x)))
    const circle = e.sqp.solve({
        cost: ([u, v]) => 2 * (u * u + v * v - 1) - u, gradient: ([u, v]) => [4 * u - 1, 4 * v],
        hessian: (_, z, y) => [[4 + 2 * y[0], 0], [0, 4 + 2 * y[0]]],
        equality: {value: ([u, v]) => [u * u + v * v - 1], jacobian: ([u, v]) => [[2 * u, 2 * v]]},
    }, [Math.cos(0.1), Math.sin(0.1)]).steps
    got["sequential programs"] = [...paths, circle].map((f) => (
        ["x", "cost", "length", "elastic", "corrected", "penalty"].map((key) => f.map((s) => Number.isFinite(s[key]) || Array.isArray(s[key]) ? s[key] : Number(s[key])))
    ))
}

{
    const {SHAPED: shaped, upright, fastest} = e.scenarios
    const {spare: room, stable: held} = e.bode.analyse(shaped)
    got["loop shape"] = [
        [0.1, 4, 12].map((w) => e.bode.size(shaped, w)), [0.1, 4, 12].map((w) => e.bode.phase(shaped, w)), e.bode.straight(shaped, 7),
        room.crossover, room.delay, room.lower, room.upper, room.peak, Number(held), e.bode.characteristic(shaped), e.bode.phaseFromGain(shaped, 4),
        every(100, e.bode.respond(shaped, 1, 0, 4)), every(100, e.bode.respond(shaped, 0, -1, 4)),
    ]
    const raising = upright(undefined, undefined, 40)
    const surface = e.hjb.solve(raising, 1e-4)
    const {xs: raised, us: torques} = e.hjb.rollout(raising, surface.values, [2, 0.5], 60)
    got["value function"] = [every(7, [...surface.values]), surface.changes, raised, torques]
    const shots = e.pmp.continuation([0.5, 0.5, 4], [2, 1])
    got["minimum time"] = [
        every(7, [...e.hjb.solve(fastest(41), 1e-4).values]), e.pmp.minimumTime([2, 1]), e.pmp.costate([2, 1]), e.pmp.boxTime([2, 1], 0.2),
        shots.map((s) => s.iterates.at(-1)), shots.map((s) => s.errors.length),
    ]
}

{
    const [a, b] = e.observer.model()
    const c = [[1, 0, 0, 0], [0, 1, 0, 0]]
    got["LQG cost"] = e.lqg.averageCost(a, b, c, mpc.q, [[mpc.r]], squares(e.kalman.KICK), squares(e.observer.SENSOR))
    for (const [name, sensor, q] of [["state", null, 0], ["tip", "tip", 1], ["both", "both", 1]]) {
        const d = e.lqg.design(sensor, q)
        const at = e.lqg.loop(d)
        const {distance, lower, upper, phase, delay} = e.lqg.spare(at)
        const {xs, us} = e.lqg.simulate(d, sensor ?? "tip", 1.2, 0.5, 0.1, 300)
        got[`LQG ${name}`] = [d.k, d.l ?? d.k, [0.5, 5, 50].map(at), distance, lower, Math.min(upper, 1e6), phase, delay, every(20, xs), every(20, us)]
    }
}

{
    const {dissipativity: d, feedbackLinearization: f, sliding} = e
    const [held, from, tilted] = [{kp: 20, kd: 5, limit: 15}, [0.4, -1], [0.1, 0.2, 0, 0.3]]
    const tied = d.bound(held)
    got["energy balance"] = ["constant", "sine", "noise", "along"].map((kind) => every(20, d.simulate(held, kind, 6, from, 200, 3).rows))
    got["state bound"] = [tied.cross, tied.rate, tied.reach, d.size(tied, held, from), d.angleBound(tied, 2, 6, 0.5)]
    got["gravity cancellation"] = [[true, false].map((cancel) => every(30, f.hold(1.5, 0.8, 9, cancel, 0.1, 300))), f.resting(1.5, -0.8, 9, true)]
    got["cart-pole outputs"] = [["p", "theta", "lqr"].map((output) => {
        const {xs, us} = f.drive(output, tilted, 9, 60)
        return [every(10, xs), every(10, us)]
    }), f.internal(tilted)]
    got["sliding mode"] = ["sign", "layer", "twisting"].map((law) => {
        const c = {...sliding.SETTING, law, period: 0.004, lag: law === "layer" ? 0.01 : 0}
        const {xs, us} = sliding.simulate(c, [0.8, 0], 1.2)
        const {angle, surface, switching} = sliding.summary(c, xs, us, 0.4)
        return [every(30, xs), every(30, us), angle, surface, switching]
    })
}

{
    const s = e.sysid
    const {y, u} = s.firstOrder(60, 0.1, 0.3, 4)
    const start = s.arx(y.map((v) => [v]), u, 1, 1)
    const added = s.probe("five", 1, 120)
    const data = s.run(s.physicalGain(s.GUESS), added, 1, 0, 2)
    const model = s.arx(data.y, data.u, 2, 2)
    const free = s.swing(1, 3)
    got["identification"] = [start, s.outputError(y, u, start[0]), s.excitation(added, 6), model, s.conditioning(data), s.physicalGain(s.GUESS), s.modelGain(model), s.exactModel(), s.rigidBody(free.y, free.u, 10)]
}

{
    const {cascade: c, digital: g, uncertainty: u} = e
    const k = {outer: 2, inner: 10, forward: true, integral: true, wind: 1, mass: 1.2}
    const plain = {outer: 2, inner: 5, forward: false, integral: false, wind: 0, mass: 1}
    const flights = [c.simulate(k, "path", 3), c.simulate(plain, "step", 3), c.simulate(plain, "model", 3)]
    const room = c.margins(k)
    got.cascade = flights.map((f) => [every(100, f.xs), every(100, f.targets), every(100, f.tilts)])
    got["cascade margins"] = [c.characteristic(k), room.crossover, room.phase, room.delay, room.peak,
        [k, plain].map((s) => [0.5, 1.5, 8].map((w) => c.errorRatio(s, w))), [0.1, 3, 30].map((w) => c.phase(k, w))]
    const settings = ["none", "smith", "state"].map((predictor) => ({period: 0.03, delay: 0.11, resolution: 0.004, vibration: 41, predictor, guess: 0.17}))
    const emulated = [0, 0.5, 1].map((theta) => g.emulate(theta, 1, 16, 0.05))
    got["digital loop"] = [
        settings.map((d) => {
            const run = g.simulate(d, 1, g.LOAD, 4)
            return [every(50, run.heights), every(10, run.readings)]
        }), settings.map((d) => g.growth(g.transition(d))),
        g.errorGain({...settings[0], period: 0.05, delay: 0.05, guess: 0}), g.alias(326.7, 0.02), emulated, Math.hypot(...g.respond(emulated[1], 4, 0.05)),
    ]
    const [d, f, heavy] = [{kp: 6, kd: 4, delay: 0.1}, {spread: 0.3, slowest: 0.2}, {gain: 0.7, lag: 0.2}]
    got.uncertainty = [[0.1, 5, 50].map((w) => u.radius(f, w)), u.stabilityBound(d, f), u.performanceBound(d, f, 0.8), u.worstPerformance(d, f, 0.8),
        u.delayLimit(d, heavy), Number(u.allStable(d, f)), u.largestGain(d), u.smallestDestabilizer(d), u.weight(0.3, 2.3, 15, 7), every(50, u.respond(d, heavy, 4))]
}

{
    const a = e.adaptive
    got["adaptation"] = [
        a.referenceModel(1, 3, Math.sin, 5, 3), a.regulator(1, 1, 10, 0.05, 2), a.regulator(1, 1, 10, 0, 2, 0.05),
        a.l1Controller(4, Math.sin, 100, 20, 2), a.piController(4, Math.sin, 20, 2), a.pickUp("sweep", 2, 20, 0.05, 1, 6),
        a.trackingError(a.pickUp("hold", 2, 20, 0, 0, 6), "hold"),
    ].map((rows) => every(50, rows)).concat(a.filterNorm(20))
}

{
    const {quadruped: g, wholeBody: w, trot: t} = e
    const ones = [1, -1, 0.5, 0.2]
    const at = {p: [0.1, 0.2, 0.3], R: g.rotation([0.2, -0.1, 0.4]), q: g.HOME.map((row, i) => row.map((v, j) => v + ones[i] * [0.1, 0.2, -0.3][j])), v: Array.from({length: 18}, (_, i) => Math.sin(i))}
    const {M, h, com, feet, J, drift} = g.terms(at)
    got["floating base"] = [M, h, com, feet, J, drift]
    const still = g.standing()
    const {state, forces} = g.step(still, g.terms(still), new Array(12).fill(0), 0.6, 0.01, [20, 60, 0])
    got["contact step"] = [forces, state.p, state.R, state.q, state.v]
    const b = t.body(true)
    const x = [0.1, -0.05, 0.3, 0.02, 0, 0.26, 0.4, 0, 0.2, 0.5, 0.1, 0]
    const wanted = Array.from({length: 5}, () => [0, 0, 0.3, 0, 0, b.height, 0, 0, 0, 0.5, 0, 0])
    const r = t.footholds(x.slice(3, 6), 0.3, x.slice(9), [0.4, 0, 0])
    const problem = t.program(b, x, wanted, [[r[0], r[3]], [r[0], r[3]], [r[0], r[3]], [r[1], r[2]]], 0.6)
    got["single rigid body"] = [b.inertia, t.body(false).inertia, b.height, problem.P.slice(0, 3), problem.q, e.qp.solve(problem).x]
    const base = {motion: "sway", method: "weighted", first: "position", weight: 10, mu: 0.6, size: 0.05, rate: 1.5}
    for (const [c, seconds] of [[base, 0.4], [{...base, method: "hierarchical", first: "orientation"}, 0.4], [{...base, motion: "lift", size: 0.03}, 1]]) {
        const {moments, failed} = w.simulate(c, seconds)
        const some = every(40, moments)
        got[`whole body ${c.motion} ${c.method}`] = [some.map((m) => m.torque), some.map((m) => m.com), some.map((m) => m.wanted), failed]
    }
    const walk = t.simulate({speed: 0.5, turn: 0.5, horizon: 10, mu: 0.6, assumed: 0.6, push: [0, 5], when: 0.3, held: true}, 0.6)
    const some = every(40, walk.moments)
    got.trot = [some.map((m) => m.planned), some.map((m) => m.state.p), walk.failed]
}
{
    const {sdp, commonLyapunov: l, polytope, invariant, scenarios} = e
    const solved = [...[0.1, 0.001].map(sdp.separated), ...[0, 0.5, 1].map((tilt) => sdp.section(tilt, 2))].map(sdp.solve)
    got["semidefinite programs"] = solved.map(({x, z, gaps}) => [x, z[0], gaps.length])
    const wild = {kp: 30, kd: 0.5, shortest: 0.6, longest: 1.2, angle: 0.6}
    for (const [name, s] of [["common", {kp: 20, kd: 6, shortest: 0.7, longest: 1.1, angle: 0.6}], ["no common", wild]]) {
        const {p, rate} = l.common(l.corners(s).map(([lever, inverse]) => l.matrix(s, lever, inverse)))
        const {xs, lengths} = l.simulate(s, p, [0.15, 0], 0.01, 300)
        got[`${name} lyapunov function`] = [p, rate, l.level(p, s.angle), every(30, xs), every(30, lengths)]
    }
    for (const [name, mpc, start] of [["cart", scenarios.cart(9), [-1.5, 0]], ["leaning", scenarios.leaning(5), [0.4, -0.6]]]) {
        const sets = invariant.feasibleSets(mpc.plant, mpc.terminal, 9)
        const {xs, plans} = invariant.simulate(mpc, start, 20)
        got[`feasible sets ${name}`] = [sets.map(polytope.vertices), sets.map(polytope.area)]
        got[`feasible sets ${name} loop`] = [xs, plans.map((p) => p.cost), plans[0].states]
    }
}
{
    const {transcription: t, nonlinearMpc: m, scenarios} = e
    for (const method of ["shooting", "trapezoidal", "simpson"]) {
        const at = scenarios.swingProgram(12, method, 0.7)
        const s = t.optimize(at)
        const some = every(7, t.between(at, s.plan))
        got[`transcription ${method}`] = [s.steps.at(-1).cost, s.plan.xs, s.plan.us, s.before, s.after, t.errors(at, s.plan), some.map((r) => r.rest), some.map((r) => r.time), s.steps.length, s.switch]
    }
    const rounds = t.adapt(scenarios.swingProgram(12, "simpson", 0.7), 2e-3)
    got["mesh refinement"] = [rounds.map((r) => r.t.mesh), rounds.at(-1).solved.plan.xs]
    for (const [name, programs] of [["real-time", 1], ["converged", 20]]) {
        const c = scenarios.swingMpc(12)
        const loop = m.run(c, [0.1, 0.2, 0, 0], m.still(c, [0, 0, 0, 0]), 30, programs, {10: 0.1})
        got[`nonlinear mpc ${name}`] = [loop.map((p) => p.x), loop.map((p) => p.u), loop[12].plan.xs, loop.map((p) => p.programs), m.cost(c, loop)]
    }
}

let failed = 0
for (const [name, want] of Object.entries(golden)) {
    const values = (got[name] ?? []).flat(Infinity)
    const gap = values.length === want.length ? Math.max(...want.map((v, i) => Math.abs(v - values[i]) / (1 + Math.abs(v)))) : Infinity
    const ok = gap < 1e-6
    if (!ok) failed++
    console.log(`${ok ? "ok  " : "FAIL"} ${name} (${want.length} values, largest gap ${gap.toExponential(1)})`)
}
// 첫 화면의 시각이 시작 시각보다 앞서도 재생 위치가 뒤로 가지 않아야 한다.
const elapse = e.clock.clock(0.25)
const passed = [940, 1100, 1190, 1700].map(elapse)
const steady = passed.join() === "0,0,1,2"
if (!steady) failed++
console.log(`${steady ? "ok  " : "FAIL"} playback clock (${passed.join(", ")})`)
process.exit(failed ? 1 : 0)
