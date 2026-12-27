// TypeScript 엔진이 python과 같은 값을 내는지 확인한다. 기준값은 python -m copt.export_golden이 쓴다.
import {readFileSync} from "node:fs"
import {dirname, join} from "node:path"
import {fileURLToPath} from "node:url"
import {build} from "esbuild"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const names = ["sets", "functions", "descent", "qp", "barrier", "forces", "duality", "stability", "pid", "mpc", "cbf", "ilqr", "scenarios", "poles", "margins", "controllability", "clock"]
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
