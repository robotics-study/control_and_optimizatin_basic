import {add, dot, largest, Matrix, multiply, plus, solve as solveLinear, sparse, times, transpose, Vector} from "./linalg"

// minimize (1/2) x'Px + q'x   subject to   Gx <= h,  Ax = b
export interface Problem {
    P: Matrix
    q: Vector
    G: Matrix
    h: Vector
    A?: Matrix
    b?: Vector
}

export interface Solution {
    x: Vector
    z: Vector           // multipliers of Gx <= h
    y: Vector           // multipliers of Ax = b
    solved: boolean     // false when the residuals do not vanish: infeasible or unbounded
    gaps: number[]      // s.z before each iteration
    path: Vector[]      // x before each iteration
}

const LIMIT = 40
const TOLERANCE = 1e-9
const DIVERGED = 1e8    // multipliers of an infeasible problem grow without bound
export const REGULAR = 1e-10   // keeps the KKT matrix invertible when rows of A are dependent

// Largest step in (0, 1] that keeps v + t dv nonnegative.
const longest = (v: Vector, dv: Vector): number => v.reduce((t, x, i) => (dv[i] < 0 ? Math.min(t, -x / dv[i]) : t), 1)

// Prepares the solution of [P + G'diag(w)G, A'; A, -REGULAR I] (dx, dy) = r for many r.
export type Factorization = (problem: Problem, w: Vector) => (right: Vector) => Vector

const dense: Factorization = ({P, G, A = [], b = []}, w) => {
    const across = transpose(A)
    const upper = add(P, multiply(transpose(G), G.map((row, i) => times(row, w[i]))))
    const kkt = [
        ...upper.map((row, i) => [...row, ...(across[i] ?? [])]),
        ...A.map((row, i) => [...row, ...b.map((_, j) => (i === j ? -REGULAR : 0))]),
    ]
    return (right) => solveLinear(kkt, right)
}

// Primal-dual interior-point method with Mehrotra's predictor-corrector.
export const solve = (problem: Problem, factorize: Factorization = dense): Solution => {
    const {P, q, G, h, A = [], b = []} = problem
    const n = q.length
    let x: Vector = new Array<number>(n).fill(0)
    let y: Vector = b.map(() => 0)
    let z: Vector = h.map(() => 1)
    let s: Vector = h.map((v) => Math.max(v, 1))
    const scale = 1 + Math.max(largest(q), largest(h), largest(b))
    const [cost, below, equality] = [P, G, A].map((m) => sparse(m, n))
    const gaps: number[] = []
    const path: Vector[] = []
    for (let round = 0; round < LIMIT; round++) {
        const dual = plus(plus(plus(cost.apply(x), q), below.transposed(z)), equality.transposed(y))
        const slack = plus(plus(below.apply(x), s), h, -1)
        const equal = plus(equality.apply(x), b, -1)
        const gap = dot(s, z)
        gaps.push(gap)
        path.push(x)
        if (Math.max(largest(dual), largest(slack), largest(equal), gap) < TOLERANCE * scale) return {x, z, y, solved: true, gaps, path}
        // Eliminating ds and dz leaves a symmetric system in dx and dy.
        const reduced = factorize(problem, z.map((v, i) => v / s[i]))
        // Step toward s_i z_i = s_i z_i - target_i and zero residuals.
        const newton = (target: Vector) => {
            const inner = below.transposed(slack.map((r, i) => (z[i] * r - target[i]) / s[i]))
            const step = reduced([...dual.map((d, i) => -d - inner[i]), ...times(equal, -1)])
            const dx = step.slice(0, n)
            const moved = below.apply(dx)
            const ds = slack.map((r, i) => -r - moved[i])
            return {dx, dy: step.slice(n), ds, dz: ds.map((d, i) => -(target[i] + z[i] * d) / s[i])}
        }
        const product = s.map((v, i) => v * z[i])
        const guess = newton(product)
        const reach = Math.min(longest(s, guess.ds), longest(z, guess.dz))
        // The predictor shows how far the gap can fall. The less it falls, the more centering.
        const sigma = (dot(plus(s, guess.ds, reach), plus(z, guess.dz, reach)) / gap) ** 3
        const {dx, dy, ds, dz} = newton(product.map((v, i) => v + guess.ds[i] * guess.dz[i] - sigma * gap / h.length))
        const t = Math.min(1, 0.99 * Math.min(longest(s, ds), longest(z, dz)))
        x = plus(x, dx, t)
        y = plus(y, dy, t)
        s = plus(s, ds, t)
        z = plus(z, dz, t)
        if (largest(z) > DIVERGED * scale) break
    }
    return {x, z, y, solved: false, gaps, path}
}
