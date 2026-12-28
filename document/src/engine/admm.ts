import {add, apply, applyTransposed, dot, eye, largest, Matrix, multiply, plus, times, transpose, Vector} from "./linalg"
import {Factors, ldl, substitute} from "./kkt"
import {Problem} from "./qp"

// Operator splitting (ADMM) for quadratic programs, with the iteration of OSQP:
// minimize (1/2) x'Px + q'x subject to Cx = z, l <= z <= u.
// primal infeasible: no x satisfies the constraints. dual infeasible: the cost is unbounded below.
export type Status = "solved" | "limit" | "primal infeasible" | "dual infeasible"

const SIGMA = 1e-6          // keeps P + sigma I positive definite
const STIFF = 1e3           // factor on the penalty of equality constraints
const CHECK = 10            // iterations between two tests of infeasibility and of the penalty

export interface Settings {
    rho: number
    relaxation: number      // between 0 and 2
    scaled: boolean
    adaptive: boolean
    tolerance: number       // absolute and relative
    limit: number
}

export const DEFAULTS: Settings = {rho: 0.1, relaxation: 1.6, scaled: true, adaptive: true, tolerance: 1e-4, limit: 4000}

export interface Point {
    x: Vector
    y: Vector               // multipliers of Cx = z, positive where the upper bound is active
}

export interface Solution extends Point {
    z: Vector
    status: Status
    primal: number[]        // |Cx - z| after every iteration
    dual: number[]          // |Px + q + C'y|
    rho: number[]           // penalty of every iteration, a change needs a new factorization
    path: Vector[]          // x after every iteration
}

const clip = (v: Vector, low: Vector, high: Vector): Vector => v.map((e, i) => Math.min(high[i], Math.max(low[i], e)))
const scale = (a: Matrix, left: Vector, right: Vector): Matrix => a.map((row, i) => row.map((v, j) => left[i] * v * right[j]))

// Scales d of the variables, e of the rows and the factor of the cost. Every pass divides the rows of the KKT matrix by the
// root of their largest entry, which brings these entries close to 1.
export const equilibrate = (p: Matrix, q: Vector, c: Matrix): {d: Vector; e: Vector; factor: number} => {
    let d = q.map(() => 1)
    let e = c.map(() => 1)
    let factor = 1
    const root = (v: Vector, sizes: Vector) => v.map((s, i) => s / Math.sqrt(sizes[i] || 1))
    for (let round = 0; round < 10; round++) {
        const cs = scale(c, e, d)
        const ps = scale(p, times(d, factor), d)
        const above = ps.map((row, j) => cs.reduce((m, r) => Math.max(m, Math.abs(r[j])), largest(row)))
        d = root(d, above)
        e = root(e, cs.map(largest))
        const sizes = scale(p, times(d, factor), d).map(largest)
        const size = Math.max(sizes.reduce((sum, v) => sum + v, 0) / sizes.length, factor * largest(q.map((v, i) => d[i] * v)))
        factor /= size || 1
    }
    return {d, e, factor}
}

// Largest y'z over l <= z <= u, infinite when y points towards a missing bound.
const support = (low: Vector, high: Vector, y: Vector): number =>
    y.reduce((sum, v, i) => sum + (v > 0 ? high[i] * v : v < 0 ? low[i] * v : 0), 0)

export const solve = (problem: Problem, settings: Partial<Settings> = {}, start: Point | null = null): Solution => {
    const {rho: first, relaxation, scaled, adaptive, tolerance, limit} = {...DEFAULTS, ...settings}
    const {P, q: linear, G, h, A = [], b = []} = problem
    const c = [...G, ...A]
    const [low, high] = [[...h.map(() => -Infinity), ...b], [...h, ...b]]
    const n = linear.length
    const {d, e, factor} = scaled ? equilibrate(P, linear, c) : {d: linear.map(() => 1), e: c.map(() => 1), factor: 1}
    const p = scale(P, times(d, factor), d)
    const q = linear.map((v, i) => factor * d[i] * v)
    const a = scale(c, e, d)
    const across = transpose(a)
    const [floor, roof] = [low, high].map((v) => v.map((x, i) => e[i] * x))
    const weight = low.map((v, i) => (v === high[i] ? STIFF : 1))
    let x = start ? start.x.map((v, i) => v / d[i]) : q.map(() => 0)
    let y = start ? start.y.map((v, i) => factor * v / e[i]) : c.map(() => 0)
    let z = clip(apply(a, x), floor, roof)
    let rho = first
    let factors: Factors | null = null
    const found: Solution = {
        x: x.map((v, i) => d[i] * v), y: y.map((v, i) => e[i] * v / factor), z: z.map((v, i) => v / e[i]),
        status: "limit", primal: [], dual: [], rho: [], path: [],
    }
    for (let count = 1; count <= limit; count++) {
        const r = times(weight, rho)
        factors ??= ldl(add(add(p, eye(n, SIGMA)), multiply(across, a.map((row, i) => times(row, r[i])))))
        const ahead = substitute(factors, plus(x.map((v, i) => SIGMA * v - q[i]), applyTransposed(a, z.map((v, i) => r[i] * v - y[i]), n)))
        const beside = apply(a, ahead)
        const [oldX, oldY] = [x, y]
        x = plus(times(ahead, relaxation), x, 1 - relaxation)
        const mixed = plus(times(beside, relaxation), z, 1 - relaxation)
        z = clip(mixed.map((v, i) => v + oldY[i] / r[i]), floor, roof)
        y = y.map((v, i) => v + r[i] * (mixed[i] - z[i]))
        // The tests use the original units.
        found.x = x.map((v, i) => d[i] * v)
        found.y = y.map((v, i) => e[i] * v / factor)
        found.z = z.map((v, i) => v / e[i])
        const [cx, px, cy] = [apply(c, found.x), apply(P, found.x), applyTransposed(c, found.y, n)]
        const [primal, dual] = [largest(plus(cx, found.z, -1)), largest(plus(plus(px, linear), cy))]
        found.primal.push(primal)
        found.dual.push(dual)
        found.rho.push(rho)
        found.path.push(found.x)
        const sizes = [Math.max(largest(cx), largest(found.z)), Math.max(largest(px), largest(cy), largest(linear))]
        if (primal <= tolerance * (1 + sizes[0]) && dual <= tolerance * (1 + sizes[1])) return {...found, status: "solved"}
        if (count % CHECK) continue
        const dx = x.map((v, i) => d[i] * (v - oldX[i]))
        const dy = y.map((v, i) => e[i] * (v - oldY[i]) / factor)
        const [big, wide] = [largest(dy), largest(dx)]
        if (big > 1e-10 && largest(applyTransposed(c, dy, n)) <= 1e-4 * big
            && support(low, high, dy.map((v) => (Math.abs(v) > 1e-4 * big ? v : 0))) <= -1e-4 * big) {
            return {...found, y: times(dy, 1 / big), status: "primal infeasible"}
        }
        const along = apply(c, dx)
        if (wide > 1e-10 && largest(apply(P, dx)) <= 1e-4 * wide && dot(linear, dx) <= -1e-4 * wide
            && along.every((v, i) => (high[i] === Infinity || v <= 1e-4 * wide) && (low[i] === -Infinity || v >= -1e-4 * wide))) {
            return {...found, x: times(dx, 1 / wide), status: "dual infeasible"}
        }
        const ratio = (primal / Math.max(sizes[0], 1e-12)) / Math.max(dual / Math.max(sizes[1], 1e-12), 1e-12)
        if (adaptive && !(ratio >= 0.04 && ratio <= 25)) {      // a change of rho by at least 5
            rho = Math.min(1e6, Math.max(1e-6, rho * Math.sqrt(ratio)))
            factors = null
        }
    }
    return found
}
