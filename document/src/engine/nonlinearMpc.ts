import {apply, dot, Matrix, plus, times, Vector} from "./linalg"
import {linearise, lqr} from "./lqr"
import {CART, LENGTH, POLE, rk4} from "./plants"
import {Solution} from "./qp"
import {local, residual} from "./sqp"
import {limits, Plan, program, read, reduce, Reduced, structured, Task, Transcription, write} from "./transcription"

// Nonlinear MPC by Gauss-Newton SQP on a multiple shooting program. Every sample is solved to convergence, or with a fixed
// number of quadratic programs. One program per sample is the real-time iteration, whose work splits into a preparation before
// the measurement and a feedback after it.
export const TOLERANCE = 1e-3               // KKT residual at which a sample counts as solved
export const LIMIT = 60                     // quadratic programs per sample
const LOST = 1e3                            // residual above which a plan is replaced by one that stays at the state

export interface Controller {
    t: Transcription
    gain: Vector                            // u = -gain (x - goal), the law of the terminal cost
}

// Everything that does not depend on the next measurement.
interface Prepared {
    t: Transcription
    w: Vector
    at: Reduced
    G: Matrix
    h: Vector
}

export interface Moment {
    x: Vector                               // measured state, after the push
    u: number
    plan: Plan
    programs: number
    residual: number                        // of the plan that gave the input, NaN when a program was not solved
}

// The terminal cost is that of the LQR at the goal times the scale.
export const controller = (task: Omit<Task, "final">, dt: number, horizon: number, scale = 1): Controller => {
    const [a, b] = linearise(task.dynamics, task.goal, [0], dt)
    const {P, K} = lqr(a, b, task.q.map((row) => times(row, dt)), [[task.r * dt]])
    return {
        t: {task: {...task, final: P.map((row) => times(row, scale))}, mesh: Array.from({length: horizon + 1}, (_, k) => dt * k), method: "shooting", exact: false},
        gain: K[0],
    }
}

// State of the cart-pole after a horizontal impulse in N s on the tip of the pole.
export const push = ([p, theta, v, omega]: Vector, impulse: number): Vector => {
    const [s, c] = [Math.sin(theta), Math.cos(theta)]
    const dv = impulse * s ** 2 / (CART + POLE * s ** 2)
    return [p, theta, v + dv, omega + c * (impulse / POLE - dv) / LENGTH]
}

// A plan that stays at the state x without input.
export const still = ({t: {mesh}}: Controller, x: Vector): Plan => ({
    xs: mesh.map(() => x), us: mesh.map(() => 0), mids: mesh.slice(1).map(() => 0), slacks: mesh.map(() => 0),
})

const clip = (u: number, most: number) => Math.min(Math.max(u, -most), most)

// The plan one sample later. The law of the terminal cost supplies the new last input.
export const shift = ({t: {task, mesh}, gain}: Controller, {xs, us, mids, slacks}: Plan): Plan => {
    const last = xs[xs.length - 1]
    const u = clip(-apply([gain], plus(last, task.goal, -1))[0], task.force)
    const end = rk4(task.dynamics, last, [u], mesh[1])
    return {xs: [...xs.slice(1), end], us: [...us.slice(1, -1), u, 0], mids, slacks: [...slacks.slice(1), Math.max(Math.abs(end[0]) - task.track, 0)]}
}

const from = (t: Transcription, start: Vector): Transcription => ({...t, task: {...t.task, start}})

export const prepare = (base: Transcription, plan: Plan): Prepared => {
    const t = from(base, plan.xs[0])
    const w = write(t, plan)
    const {G, h} = limits(t)
    return {t, w, at: reduce(t, w), G, h: plus(h, apply(G, w), -1)}
}

// The initial state x changes only the linear terms of the program.
export const feedback = ({t, w, at: {model, kept, gradient, hessian, jacobian}, G, h}: Prepared, x: Vector): {plan: Plan; found: Solution} => {
    const d = plus(x, t.task.start, -1)
    const first = (row: Vector) => row.slice(0, d.length)
    const bent = apply(model.hessian.map(first), d)
    const found = structured(t)({
        P: hessian, q: gradient.map((g, i) => g + bent[kept[i]]), G, h, A: jacobian,
        b: plus(times(model.defects, -1), apply(model.jacobian.map(first), d), -1),
    })
    const plan = read(t, plus(w, found.x))
    return {plan: {...plan, xs: [x, ...plan.xs.slice(1)]}, found}
}

// KKT residual of the nonlinear program at the plan with the multipliers of the QP.
const optimality = (base: Transcription, plan: Plan, {z, y}: Solution): number => {
    const t = from(base, plan.xs[0])
    return residual(local(program(t), write(t, plan)), z, y)
}

// The new plan from the state x, the number of programs and the KKT residual. Full steps are taken until the residual falls
// below TOLERANCE or the programs are used up.
export const sample = (c: Controller, start: Plan, x: Vector, programs: number): {plan: Plan; programs: number; residual: number} => {
    let [plan, rest] = [start, NaN]
    for (let count = 1; count <= programs; count++) {
        const next = feedback(prepare(c.t, plan), x)
        rest = next.found.solved ? optimality(c.t, next.plan, next.found) : NaN
        // Full steps can diverge. A comparison with NaN is false.
        plan = rest <= LOST ? next.plan : still(c, x)
        if (rest <= TOLERANCE) return {plan, programs: count, residual: rest}
    }
    return {plan, programs, residual: rest}
}

export interface Loop {
    x: Vector                               // state before the next push
    plan: Plan                              // plan for the next sample
}

// One sample of the closed loop on the model itself, with an impulse in N s before the measurement.
export const advance = (c: Controller, {x: before, plan: old}: Loop, programs: number, impulse = 0): {moment: Moment; next: Loop} => {
    const x = push(before, impulse)
    const {plan, ...rest} = sample(c, old, x, programs)
    const u = clip(plan.us[0], c.t.task.force)
    return {moment: {x, u, plan, ...rest}, next: {x: rk4(c.t.task.dynamics, x, [u], c.t.mesh[1]), plan: shift(c, plan)}}
}

// One program per sample is the real-time iteration, LIMIT programs solve every sample.
export const run = (c: Controller, x: Vector, plan: Plan, steps: number, programs: number, pushes: Record<number, number> = {}): Moment[] => {
    const out: Moment[] = []
    let loop: Loop = {x, plan}
    for (let k = 0; k < steps; k++) {
        const {moment, next} = advance(c, loop, programs, pushes[k])
        out.push(moment)
        loop = next
    }
    return out
}

// Running cost of the closed loop, without the slack variables.
export const cost = ({t: {task, mesh}}: Controller, moments: Moment[]): number => moments.reduce((sum, {x, u}) => {
    const e = plus(x, task.goal, -1)
    return sum + mesh[1] / 2 * (dot(e, apply(task.q, e)) + task.r * u ** 2)
}, 0)
