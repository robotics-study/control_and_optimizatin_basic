import {add, apply, applyTransposed, dot, eye, Matrix, multiply, plus, times, transpose, Vector, zeros} from "./linalg"
import {Dynamics, jacobians, rk4} from "./plants"
import {Chain, solver} from "./stages"
import {Problem, solve, Status, Step} from "./sqp"

// Direct transcription: an optimal control problem as a nonlinear program with a chain structure.
//   minimize   integral of (1/2)(e'Q e + u'R u) + (1/2) e(T)'Qf e(T),   e = x - goal
//   subject to x' = f(x, u),  x(0) = start,  |u| <= force,  |x_0| <= track
// States and inputs at the nodes are unknowns, and every interval contributes one defect.
export type Method = "shooting" | "trapezoidal" | "simpson"

const SWITCH = 0.3                          // residual below which the exact Hessian replaces the Gauss-Newton matrix
const SAMPLES = 10                          // points per interval at which the dynamics are checked between the nodes

// A plant with a single input.
export interface Task {
    dynamics: Dynamics
    q: Matrix
    r: number
    final: Matrix
    goal: Vector
    start: Vector
    force: number
    track: number
    soft: number                            // weight of the slack variables of the track limit
}

export interface Transcription {
    task: Task
    mesh: Vector                            // times of the nodes
    method: Method
    exact: boolean                          // Hessian of the Lagrangian instead of the Gauss-Newton matrix
}

export interface Plan {
    xs: Vector[]                            // one state per node
    us: Vector                              // one input per node; the last one is unused by multiple shooting
    mids: Vector                            // inputs at the midpoints, used by Hermite-Simpson collocation
    slacks: Vector
}

const range = (count: number, from = 0) => Array.from({length: count}, (_, i) => from + i)

// Every stage has the fields (x, u, midpoint input, slack). Those that the method does not use and the given initial state are
// removed from the unknowns.
const fieldsOf = ({task: {goal}}: Transcription) => goal.length + 3

const unknowns = (t: Transcription): number[] => {
    const [n, wide, last] = [t.task.goal.length, fieldsOf(t), t.mesh.length - 1]
    return range((last + 1) * wide).filter((i) => {
        const [k, field] = [Math.floor(i / wide), i % wide]
        if (k === 0 && (field < n || field === n + 2)) return false
        if (field === n + 1) return t.method === "simpson" && k < last
        return !(field === n && k === last && t.method === "shooting")
    })
}

export const read = (t: Transcription, w: Vector): Plan => {
    const [n, wide] = [t.task.goal.length, fieldsOf(t)]
    const full = [...t.task.start, ...new Array<number>(t.mesh.length * wide - n).fill(0)]
    unknowns(t).forEach((i, k) => {
        full[i] = w[k]
    })
    const rows = t.mesh.map((_, k) => full.slice(k * wide, (k + 1) * wide))
    return {xs: rows.map((r) => r.slice(0, n)), us: rows.map((r) => r[n]), mids: rows.slice(0, -1).map((r) => r[n + 1]), slacks: rows.map((r) => r[n + 2])}
}

export const write = (t: Transcription, {xs, us, mids, slacks}: Plan): Vector => {
    const full = xs.flatMap((x, k) => [...x, us[k], mids[k] ?? 0, slacks[k]])
    return unknowns(t).map((i) => full[i])
}

const chain = (t: Transcription): Chain => {
    const sizes = t.mesh.map(() => 0)
    for (const i of unknowns(t)) sizes[Math.floor(i / fieldsOf(t))]++
    return {sizes, links: t.mesh.slice(1).map(() => t.task.goal.length)}
}

// States on the straight line from the start to the goal, without input.
export const guess = ({task: {start, goal}, mesh}: Transcription): Plan => ({
    xs: mesh.map((time) => {
        const share = time / mesh[mesh.length - 1]
        return start.map((v, i) => (1 - share) * v + share * goal[i])
    }),
    us: mesh.map(() => 0), mids: mesh.slice(1).map(() => 0), slacks: mesh.map(() => 0),
})

// df/d(x, u) by central differences, one row per component of f.
const slopes = (f: Dynamics, x: Vector, u: number): Matrix => {
    const [a, b] = jacobians(f, x, [u])
    return a.map((row, i) => [...row, ...b[i]])
}

// Hessian of y'f in (x, u).
export const curvature = (f: Dynamics, x: Vector, u: number, y: Vector, eps = 1e-4): Matrix => {
    const [n, v] = [x.length, [...x, u]]
    const at = (i: number, a: number, j: number, b: number) => {
        const p = [...v]
        p[i] += a
        p[j] += b
        return dot(y, f(p.slice(0, n), p.slice(n)))
    }
    const out = zeros(n + 1, n + 1)
    for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) {
        const bend = at(i, eps, j, eps) - at(i, eps, j, -eps) - at(i, -eps, j, eps) + at(i, -eps, j, -eps)
        out[i][j] = out[j][i] = bend / (4 * eps ** 2)
    }
    return out
}

// S'M S
const congruent = (m: Matrix, s: Matrix): Matrix => multiply(transpose(s), multiply(m, s))

interface Piece {
    cost: number
    slope: Vector                           // gradient of the cost of the interval in its own unknowns
    hessian: Matrix
    defect: Vector
    link: Matrix                            // Jacobian of the defect in the same unknowns
}

interface Selection {
    left: Matrix                            // (x, u) at the start of the interval
    right: Matrix                           // and at its end
    middle: Vector                          // the input at the midpoint
}

const selection = (n: number): Selection => {
    const wide = 2 * n + 3
    const unit = (from: number) => eye(wide).slice(from, from + n + 1)
    return {left: unit(0), right: unit(n + 2), middle: eye(wide)[n + 1]}
}

// Cost and defect of the interval k with their derivatives in (x_k, u_k, midpoint input, x_{k+1}, u_{k+1}). The Hessian is that
// of the Lagrangian for multipliers y, or the Gauss-Newton matrix.
const piece = (t: Transcription, {xs, us, mids}: Plan, k: number, {left, right, middle}: Selection, y?: Vector): Piece => {
    const {task: {dynamics: f, q, r, goal}, method} = t
    const [n, h] = [goal.length, t.mesh[k + 1] - t.mesh[k]]
    const [a, b] = [xs[k], xs[k + 1]]
    const weight = [...q.map((row) => [...row, 0]), [...goal.map(() => 0), r]]
    const wide = 2 * n + 3
    const out: Piece = {cost: 0, slope: new Array<number>(wide).fill(0), hessian: zeros(wide, wide), defect: plus(a, b, -1), link: add(left.slice(0, n), right.slice(0, n), -1)}
    // Weighted running cost at the point (x, u), whose derivative in the unknowns is side.
    const charge = (x: Vector, u: number, share: number, side: Matrix): Vector => {
        const e = [...plus(x, goal, -1), u]
        const slope = times(apply(weight, e), share)
        out.cost += dot(e, slope) / 2
        out.slope = plus(out.slope, applyTransposed(side, slope, wide))
        out.hessian = add(out.hessian, congruent(weight, side), share)
        return slope
    }
    if (method === "shooting") {
        const step: Dynamics = (x, u) => rk4(f, x, u, h)
        out.defect = plus(step(a, [us[k]]), b, -1)
        out.link = add(multiply(slopes(step, a, us[k]), left), right.slice(0, n), -1)
        charge(a, us[k], h, left)
        if (y) out.hessian = add(out.hessian, congruent(curvature(step, a, us[k], y), left))
        return out
    }
    const share = method === "simpson" ? h / 6 : h / 2
    const ends: Array<[Vector, number, Matrix]> = [[a, us[k], left], [b, us[k + 1], right]]
    const values = ends.map(([x, u]) => f(x, [u]))
    const turns = ends.map(([x, u, side]) => multiply(slopes(f, x, u), side))
    ends.forEach(([x, u, side], i) => {
        out.defect = plus(out.defect, values[i], share)
        out.link = add(out.link, turns[i], share)
        charge(x, u, share, side)
        if (y) out.hessian = add(out.hessian, congruent(curvature(f, x, u, y), side), share)
    })
    if (method === "trapezoidal") return out
    const x = a.map((v, i) => (v + b[i]) / 2 + h / 8 * (values[0][i] - values[1][i]))
    const inner = [...a.map((_, i) => left[i].map((v, j) => (v + right[i][j]) / 2 + h / 8 * (turns[0][i][j] - turns[1][i][j]))), middle]
    const slant = slopes(f, x, mids[k])
    out.defect = plus(out.defect, f(x, [mids[k]]), 4 * share)
    out.link = add(out.link, multiply(slant, inner), 4 * share)
    const slope = charge(x, mids[k], 4 * share, inner)
    if (y) {
        out.hessian = add(out.hessian, congruent(curvature(f, x, mids[k], y), inner), 4 * share)
        // The midpoint state depends on the nodes through f, so it is curved as well.
        const force = plus(slope.slice(0, n), applyTransposed(slant, y, n + 1).slice(0, n), 4 * share)
        ends.forEach(([p, u, side], i) => {
            out.hessian = add(out.hessian, congruent(curvature(f, p, u, force), side), (i ? -1 : 1) * h / 8)
        })
    }
    return out
}

export interface Expansion {
    cost: number
    gradient: Vector                        // in all fields, including the initial state
    hessian: Matrix
    defects: Vector
    jacobian: Matrix
    pieces: Piece[]
}

export const expand = (t: Transcription, w: Vector, y?: Vector): Expansion => {
    const {task: {final, goal, soft}, mesh} = t
    const [n, wide, plan] = [goal.length, fieldsOf(t), read(t, w)]
    const size = mesh.length * wide
    const sides = selection(n)
    const pieces = mesh.slice(1).map((_, k) => piece(t, plan, k, sides, y?.slice(k * n, (k + 1) * n)))
    const gradient = new Array<number>(size).fill(0)
    const [hessian, jacobian] = [zeros(size, size), zeros(n * pieces.length, size)]
    const own = [...range(n + 2), ...range(n + 1, wide)]
    pieces.forEach(({slope, hessian: bend, link}, k) => own.forEach((i, a) => {
        gradient[k * wide + i] += slope[a]
        own.forEach((j, b) => {
            hessian[k * wide + i][k * wide + j] += bend[a][b]
        })
        link.forEach((row, e) => {
            jacobian[k * n + e][k * wide + i] = row[a]
        })
    }))
    const off = plus(plan.xs[mesh.length - 1], goal, -1)
    const pull = apply(final, off)
    final.forEach((row, i) => {
        gradient[size - wide + i] += pull[i]
        row.forEach((v, j) => {
            hessian[size - wide + i][size - wide + j] += v
        })
    })
    plan.slacks.forEach((s, k) => {
        const i = k * wide + n + 2
        gradient[i] += soft * (1 + s)
        hessian[i][i] += soft
    })
    const penalty = soft * plan.slacks.reduce((sum, s) => sum + s + s ** 2 / 2, 0)
    return {
        cost: pieces.reduce((sum, p) => sum + p.cost, 0) + dot(off, pull) / 2 + penalty, gradient, hessian,
        defects: pieces.flatMap((p) => p.defect), jacobian, pieces,
    }
}

// G and h with G w <= h for the limits of the force and of the track.
export const limits = (t: Transcription): {G: Matrix; h: Vector} => {
    const [n, wide, kept] = [t.task.goal.length, fieldsOf(t), unknowns(t)]
    const place = new Map(kept.map((i, k) => [i, k]))
    const G: Matrix = []
    const h: Vector = []
    const put = (bound: number, entries: Array<[number, number]>) => {
        const row = new Array<number>(kept.length).fill(0)
        for (const [i, v] of entries) row[place.get(i) ?? 0] = v
        G.push(row)
        h.push(bound)
    }
    t.mesh.forEach((_, k) => {
        for (const i of [k * wide + n, k * wide + n + 1]) if (place.has(i)) for (const sign of [1, -1]) put(t.task.force, [[i, sign]])
        const [p, slack] = [k * wide, k * wide + n + 2]
        if (k) {
            for (const sign of [1, -1]) put(t.task.track, [[p, sign], [slack, -1]])
            put(0, [[slack, -1]])
        }
    })
    return {G, h}
}

export interface Reduced {
    model: Expansion
    kept: number[]                          // unknowns among the fields of all stages
    gradient: Vector
    hessian: Matrix
    jacobian: Matrix
}

export const reduce = (t: Transcription, w: Vector, y?: Vector): Reduced => {
    const [model, kept] = [expand(t, w, y), unknowns(t)]
    const pick = (row: Vector) => kept.map((i) => row[i])
    return {model, kept, gradient: pick(model.gradient), hessian: kept.map((i) => pick(model.hessian[i])), jacobian: model.jacobian.map(pick)}
}

export const structured = (t: Transcription) => solver(chain(t))

export const program = (t: Transcription): Problem => {
    const {G, h} = limits(t)
    // Cost, gradient, defects and Jacobian are asked for one after the other at the same point.
    let latest: {w: Vector; at: Reduced} | null = null
    const at = (w: Vector): Reduced => {
        if (latest?.w !== w) latest = {w, at: reduce(t, w)}
        return latest.at
    }
    return {
        cost: (w) => at(w).model.cost, gradient: (w) => at(w).gradient,
        hessian: (w, _, y) => (t.exact ? reduce(t, w, y) : at(w)).hessian,
        inequality: {value: (w) => plus(apply(G, w), h, -1), jacobian: () => G},
        equality: {value: (w) => at(w).model.defects, jacobian: (w) => at(w).jacobian},
        quadratic: structured(t),
    }
}

export interface Solved {
    plan: Plan
    steps: Step[]
    switch: number                          // number of steps with the Gauss-Newton matrix
    status: Status
    before: Vector[]                        // costate at each node as the limit from the left
    after: Vector[]                         // and from the right; they differ where the track limit is active
}

// Derivatives of each interval's part of the Lagrangian in the states at its two ends.
const costates = (t: Transcription, w: Vector, y: Vector): {before: Vector[]; after: Vector[]} => {
    const n = t.task.goal.length
    const parts = expand(t, w).pieces.map(({slope, link}, k) => plus(slope, applyTransposed(link, y.slice(k * n, (k + 1) * n), slope.length)))
    const first = parts.map((p) => p.slice(0, n))
    const xs = read(t, w).xs
    const end = apply(t.task.final, plus(xs[xs.length - 1], t.task.goal, -1))
    return {before: [first[0], ...parts.map((p) => times(p.slice(n + 2, 2 * n + 2), -1))], after: [...first, end]}
}

// Full Gauss-Newton steps, followed by Newton steps with the Hessian of the Lagrangian.
export const optimize = (t: Transcription, start = guess(t), limit = 40): Solved => {
    const coarse = solve(program({...t, exact: false}), write(t, start), {limit, tolerance: SWITCH, lineSearch: false})
    const last = coarse.steps[coarse.steps.length - 1]
    const fine = solve(program({...t, exact: true}), last.x, {limit, lineSearch: false}, last)
    const end = fine.steps[fine.steps.length - 1]
    return {
        plan: read(t, end.x), steps: [...coarse.steps, ...fine.steps.slice(1)], switch: coarse.steps.length - 1, status: fine.status,
        ...costates(t, end.x, end.y),
    }
}

export interface Moment {
    x: Vector
    u: number
    rate: Vector                            // time derivative of the interpolated state
}

// State, input and time derivative of the state between the nodes.
export const interpolate = ({task: {dynamics: f}, mesh, method}: Transcription, {xs, us, mids}: Plan, time: number): Moment => {
    let k = 0
    while (k < mesh.length - 2 && mesh[k + 1] <= time) k++
    const [h, tau, a, b, u, v] = [mesh[k + 1] - mesh[k], time - mesh[k], xs[k], xs[k + 1], us[k], us[k + 1]]
    const share = tau / h
    if (method === "shooting") {
        const eps = 1e-6
        return {x: rk4(f, a, [u], tau), u, rate: times(plus(rk4(f, a, [u], tau + eps), rk4(f, a, [u], tau - eps), -1), 1 / (2 * eps))}
    }
    const [left, right] = [f(a, [u]), f(b, [v])]
    if (method === "trapezoidal") {
        const rate = left.map((s, i) => s + share * (right[i] - s))
        return {x: a.map((p, i) => p + tau * (left[i] + rate[i]) / 2), u: u + share * (v - u), rate}
    }
    // The cubic with the given values and slopes at both nodes, and the parabola of the input.
    const rise = a.map((p, i) => (b[i] - p) / h)
    const bend = rise.map((s, i) => 3 * s - 2 * left[i] - right[i])
    const twist = rise.map((s, i) => left[i] + right[i] - 2 * s)
    return {
        x: a.map((p, i) => p + tau * (left[i] + share * (bend[i] + share * twist[i]))),
        u: u * (1 - share) * (1 - 2 * share) + v * share * (2 * share - 1) + 4 * mids[k] * share * (1 - share),
        rate: left.map((s, i) => s + share * (2 * bend[i] + 3 * share * twist[i])),
    }
}

// Times inside the intervals and the residual x' - f(x, u) of the interpolant there.
export const between = (t: Transcription, plan: Plan): Array<{time: number; rest: Vector}> => t.mesh.slice(1).flatMap((end, k) =>
    range(SAMPLES).map((i) => {
        const time = t.mesh[k] + (end - t.mesh[k]) * (i + 0.5) / SAMPLES
        const {x, u, rate} = interpolate(t, plan, time)
        return {time, rest: plus(rate, t.task.dynamics(x, [u]), -1)}
    }))

// Integral of the residual over each interval, largest state relative to its size.
export const errors = (t: Transcription, plan: Plan): Vector => {
    const rest = between(t, plan)
    const sizes = t.task.goal.map((_, i) => 1 + Math.max(...plan.xs.map((x) => Math.abs(x[i]))))
    return t.mesh.slice(1).map((end, k) => (end - t.mesh[k]) * Math.max(...sizes.map((size, i) =>
        rest.slice(k * SAMPLES, (k + 1) * SAMPLES).reduce((sum, r) => sum + Math.abs(r.rest[i]), 0) / SAMPLES / size)))
}

const linear = (xs: Vector, ys: Vector, x: number): number => {
    let k = 0
    while (k < xs.length - 2 && xs[k + 1] <= x) k++
    return ys[k] + (ys[k + 1] - ys[k]) * (x - xs[k]) / (xs[k + 1] - xs[k])
}

// Intervals above the tolerance are divided, and the solution is interpolated.
export const refine = (t: Transcription, plan: Plan, tolerance: number): {finer: Transcription; start: Plan} => {
    const order = t.method === "simpson" ? 4 : 3        // of the integral of the residual
    const mesh = [...errors(t, plan).flatMap((e, k) => {
        const pieces = Math.min(Math.max(Math.ceil((e / tolerance) ** (1 / order)), 1), 4)
        return range(pieces).map((i) => t.mesh[k] + (t.mesh[k + 1] - t.mesh[k]) * i / pieces)
    }), t.mesh[t.mesh.length - 1]]
    const nodes = mesh.map((time) => interpolate(t, plan, time))
    return {
        finer: {...t, mesh},
        start: {
            xs: nodes.map((m) => m.x), us: nodes.map((m) => m.u), slacks: mesh.map((time) => linear(t.mesh, plan.slacks, time)),
            mids: mesh.slice(1).map((end, k) => interpolate(t, plan, (mesh[k] + end) / 2).u),
        },
    }
}

export interface Round {
    t: Transcription
    solved: Solved
}

// Solutions on successively refined meshes.
export const adapt = (t: Transcription, tolerance: number, rounds = 8): Round[] => {
    const out: Round[] = [{t, solved: optimize(t)}]
    while (out.length < rounds) {
        const {t: now, solved: {plan}} = out[out.length - 1]
        if (Math.max(...errors(now, plan)) <= tolerance) break
        const {finer, start} = refine(now, plan, tolerance)
        out.push({t: finer, solved: optimize(finer, start)})
    }
    return out
}

// States at the nodes when the plant is driven by the planned input without feedback.
export const simulate = (t: Transcription, plan: Plan, dt = 2e-3): Vector[] => {
    const out = [t.task.start]
    t.mesh.slice(1).forEach((end, k) => {
        const count = Math.ceil((end - t.mesh[k]) / dt)
        const h = (end - t.mesh[k]) / count
        let x = out[k]
        // The input is held at its value in the middle of the short step.
        for (let i = 0; i < count; i++) x = rk4(t.task.dynamics, x, [interpolate(t, plan, t.mesh[k] + h * (i + 0.5)).u], h)
        out.push(x)
    })
    return out
}
