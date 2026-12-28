import {ldl, solveOrdered} from "./kkt"
import {add, apply, applyTransposed, dot, eye, largest, Matrix, multiply, plus, times, transpose, Vector, zeros} from "./linalg"
import {Problem as Quadratic, Solution, solve as solveQp} from "./qp"
import {minimumNorm} from "./regression"

// Sequential quadratic programming for smooth problems that need not be convex:
// minimize f(x) subject to g(x) <= 0, c(x) = 0.
// infeasible: the violation cannot be reduced any further with the linearized constraints
export type Status = "converged" | "infeasible" | "stalled" | "limit"

const PENALTY_LIMIT = 1e6                                       // largest weight of the violation in the elastic problem

// Constraint functions, one per row, and their Jacobian.
export interface Rows {
    value: (x: Vector) => Vector
    jacobian: (x: Vector) => Matrix
}

export interface Problem {
    cost: (x: Vector) => number
    gradient: (x: Vector) => Vector
    // Hessian of f + z'g + y'c in x for the multipliers z and y, or an approximation of it
    hessian: (x: Vector, z: Vector, y: Vector) => Matrix
    inequality?: Rows                                           // g(x) <= 0
    equality?: Rows                                             // c(x) = 0
    // Solver that uses the structure of the quadratic programs, which have to be feasible.
    quadratic?: (problem: Quadratic) => Solution
}

export interface Settings {
    limit: number
    tolerance: number
    penalty: number                                             // first weight of the violation in the merit function
    correction: boolean                                         // second-order correction after a rejected full step
    lineSearch: boolean                                         // false accepts every full step, without a guarantee of convergence
}

const DEFAULTS: Settings = {limit: 100, tolerance: 1e-6, penalty: 1, correction: true, lineSearch: true}

// Values and first derivatives at one point.
export interface Local {
    x: Vector
    cost: number
    gradient: Vector
    g: Vector
    c: Vector
    dg: Matrix
    dc: Matrix
    violation: number                                           // sum of the violations, which the merit function weights
}

export interface Step {
    x: Vector
    z: Vector                                                   // multipliers of g(x) <= 0
    y: Vector                                                   // multipliers of c(x) = 0
    cost: number
    violation: number
    residual: number                                            // largest entry of the KKT residual at x
    penalty: number
    length: number                                              // step size t that led to x, 0 at the start
    shift: number                                               // multiple of the identity added to the Hessian
    elastic: boolean                                            // the linearized constraints had no common point
    corrected: boolean
}

export interface Result {
    steps: Step[]
    status: Status
}

const total = (g: Vector, c: Vector): number => g.reduce((sum, v) => sum + Math.max(v, 0), 0) + c.reduce((sum, v) => sum + Math.abs(v), 0)

export const local = ({cost, gradient, inequality, equality}: Problem, x: Vector): Local => {
    const [g, dg] = inequality ? [inequality.value(x), inequality.jacobian(x)] : [[], []]
    const [c, dc] = equality ? [equality.value(x), equality.jacobian(x)] : [[], []]
    return {x, cost: cost(x), gradient: gradient(x), g, c, dg, dc, violation: total(g, c)}
}

// Largest violation of the KKT conditions, for multipliers z that are nonnegative.
export const residual = ({x, gradient, g, c, dg, dc}: Local, z: Vector, y: Vector): number => Math.max(
    largest(plus(plus(gradient, applyTransposed(dg, z, x.length)), applyTransposed(dc, y, x.length))),
    0, ...g, largest(g.map((v, i) => v * z[i])), largest(c),
)

// Rows with a multiplier clearly above zero.
const tight = (z: Vector): boolean[] => z.map((v) => v > 1e-3 * (1 + Math.max(...z)))

const definite = (h: Matrix): boolean => {
    try {
        return Math.min(...ldl(h).d) > 1e-8 * Math.max(...h.map(largest))
    } catch {                                                   // a zero pivot also shows that the matrix is not positive definite
        return false
    }
}

// A positive definite h + weight rows'rows + shift I, with one of the two terms at most. For a step that keeps rows d fixed
// the first term is a constant, so it leaves the step as it is and Newton's method keeps its convergence. The shift is used
// only when that term fails.
export const convexify = (h: Matrix, rows: Matrix): {h: Matrix; weight: number; shift: number} => {
    if (definite(h)) return {h, weight: 0, shift: 0}
    const n = h.length
    const size = Math.max(...h.map(largest)) || 1
    const square = rows.length ? multiply(transpose(rows), rows) : zeros(n, n)
    const steep = Math.max(...square.map(largest))
    if (steep > 0) {
        for (let k = 0; k < 6; k++) {
            const weight = size / steep * 4 ** k
            const changed = add(h, square, weight)
            if (definite(changed)) return {h: changed, weight, shift: 0}
        }
    }
    let shift = 1e-3 * size
    while (!definite(add(h, eye(n, shift)))) shift *= 4
    return {h: add(h, eye(n, shift)), weight: 0, shift}
}

interface Direction {
    d: Vector
    z: Vector
    y: Vector
}

// Step and multipliers of the quadratic model with linearized constraints, if feasible.
const direction = ({gradient: q, g, c, dg, dc}: Local, P: Matrix, quadratic: Problem["quadratic"] = solveQp): Direction | null => {
    if (g.length) {
        const {x: d, z, y, solved} = quadratic({P, q, G: dg, h: times(g, -1), A: dc, b: times(c, -1)})
        return solved ? {d, z, y} : null
    }
    try {
        const {x: d, y} = solveOrdered({P, q, A: dc, b: times(c, -1)}, [...q, ...c].map((_, i) => i))
        return {d, z: [], y}
    } catch {                                                   // dependent rows of the Jacobian
        return null
    }
}

// The shortest step that removes the constraint values left at the trial point.
const correct = ({quadratic}: Problem, {x, dg, dc}: Local, {g, c}: Local, held: boolean[]): Vector | null => {
    if (![...g, ...c].every(Number.isFinite)) return null
    if (quadratic) {
        // The least-squares problem would destroy the structure, the same QP with H = I keeps it.
        const found = quadratic({P: eye(x.length), q: x.map(() => 0), G: dg, h: times(g, -1), A: dc, b: times(c, -1)})
        return found.solved ? found.x : null
    }
    const rows = [...dg.filter((_, i) => held[i]), ...dc]
    const values = [...g.filter((_, i) => held[i]), ...c]
    return values.length && rows.some((row) => largest(row) > 0) ? times(minimumNorm(rows, values), -1) : null
}

// The same model with violations e >= 0 of every row, which cost weight * sum(e).
const elastic = ({gradient, g, c, dg, dc}: Local, h: Matrix, weight: number): Direction => {
    const [n, m, p] = [gradient.length, g.length, c.length]
    const both = m + 2 * p
    const none = (k: number) => new Array<number>(k).fill(0)
    const {x, z, y} = solveQp({
        P: [...h.map((row) => [...row, ...none(both)]), ...zeros(both, n + both)],
        q: [...gradient, ...none(both).map(() => weight)],
        G: [...dg.map((row, i) => [...row, ...eye(m, -1)[i], ...none(2 * p)]), ...eye(both, -1).map((row) => [...none(n), ...row])],
        h: [...times(g, -1), ...none(both)],
        A: dc.map((row, i) => [...row, ...none(m), ...eye(p, -1)[i], ...eye(p)[i]]),
        b: times(c, -1),
    })
    return {d: x.slice(0, n), z: z.slice(0, m), y}
}

// Violation of the linearized constraints after the step d.
const linearized = ({g, c, dg, dc}: Local, d: Vector): number => total(plus(g, apply(dg, d)), plus(c, apply(dc, d)))

// The multipliers z and y of an earlier solution can be passed together with its x.
export const solve = (problem: Problem, start: Vector, settings: Partial<Settings> = {}, multipliers?: {z: Vector; y: Vector}): Result => {
    const {limit, tolerance, penalty, correction, lineSearch} = {...DEFAULTS, ...settings}
    let at = local(problem, start)
    let weight = penalty
    let {z, y} = multipliers ?? {z: at.g.map(() => 0), y: at.c.map(() => 0)}
    const entry = (length: number, shift: number, relaxed: boolean, corrected: boolean): Step => ({
        x: at.x, z, y, cost: at.cost, violation: at.violation, residual: residual(at, z, y), penalty: weight, length, shift,
        elastic: relaxed, corrected,
    })
    const steps = [entry(0, 0, false, false)]
    for (let round = 0; round < limit; round++) {
        if (steps[steps.length - 1].residual <= tolerance) return {steps, status: "converged"}
        const hessian = problem.hessian(at.x, z, y)
        let active = tight(z)
        let model: ReturnType<typeof convexify>
        let found: Direction | null
        for (;;) {
            model = convexify(hessian, [...at.dg.filter((_, i) => active[i]), ...at.dc])
            found = direction(at, model.h, problem.quadratic)
            // The added term is a constant only for rows that the step keeps active.
            const held = found ? tight(found.z) : active
            if (model.weight === 0 || active.every((on, i) => !on || held[i])) break
            active = active.map((on, i) => on && held[i])
        }
        // The elastic problem has no such structure. Slack variables belong into the problem.
        if (!found && problem.quadratic) return {steps, status: "stalled"}
        const relaxed = found === null
        if (!found) {
            let gain: number
            for (;;) {
                found = elastic(at, model.h, weight)
                gain = at.violation - linearized(at, found.d)
                // A larger weight is used until the step reduces the linearized violation.
                if (gain > 0.1 * at.violation || weight >= PENALTY_LIMIT) break
                weight *= 10
            }
            if (!(gain > 1e-6 * at.violation)) return {steps, status: "infeasible"}
        }
        const {d} = found
        const top = Math.max(largest(found.z), largest(found.y))
        // The merit function f + weight * violation is exact above the largest multiplier.
        if (!relaxed) weight = Math.max(weight, 1.1 * top)
        // The added term weight rows'rows changes the multipliers of these rows by weight rows d.
        const [across, along] = [apply(at.dg, d), apply(at.dc, d)]
        const newZ = found.z.map((v, i) => Math.max(0, v + (active[i] ? model.weight * across[i] : 0)))
        const newY = plus(found.y, along, model.weight)
        const fall = weight * (at.violation - linearized(at, d)) - dot(at.gradient, d)
        const now = at.cost + weight * at.violation
        const noise = 1e-14 * (1 + Math.abs(now))               // rounding of the merit function
        const accepted = (trial: Local, t: number) => !lineSearch || trial.cost + weight * trial.violation <= now - 1e-4 * t * fall + noise
        let [t, corrected] = [1, false]
        let trial = local(problem, plus(at.x, d))
        if (correction && !accepted(trial, 1)) {
            // The curvature of the active constraints is removed with the shortest extra step.
            const extra = correct(problem, at, trial, tight(newZ))
            if (extra) {
                const second = local(problem, plus(plus(at.x, d), extra))
                if (accepted(second, 1)) [trial, corrected] = [second, true]
            }
        }
        while (!accepted(trial, t)) {
            t /= 2
            if (t < 1e-10) return {steps, status: "stalled"}
            trial = local(problem, plus(at.x, d, t))
        }
        at = trial
        z = plus(z, plus(newZ, z, -1), t)
        y = plus(y, plus(newY, y, -1), t)
        steps.push(entry(t, model.shift, relaxed, corrected))
    }
    return {steps, status: steps[steps.length - 1].residual <= tolerance ? "converged" : "limit"}
}
