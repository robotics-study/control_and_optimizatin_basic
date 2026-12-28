import {add, apply, applyTransposed, dot, largest, Matrix, multiply, plus, solve as solveLinear, solveMany, times, transpose, Vector} from "./linalg"
import {Problem} from "./qp"
import {svd} from "./regression"

// Quadratic penalty and augmented Lagrangian method for a convex QP:
// minimize (1/2) x'Px + q'x subject to Gx <= h, Ax = b.
const NEWTON = 100                          // largest number of Newton steps in a round

export interface Round {
    x: Vector                               // minimizer for the multipliers and the weight of this round
    z: Vector                               // multipliers of Gx <= h after the update
    y: Vector                               // multipliers of Ax = b after the update
    weight: number
    violation: number                       // largest violation of a constraint at x
    condition: number                       // condition number of the Hessian at x
    newton: number                          // Newton steps of this round
}

const positive = (v: Vector): Vector => v.map((e) => Math.max(e, 0))
const outer = (rows: Matrix, n: number): Matrix =>
    rows.length ? multiply(transpose(rows), rows) : Array.from({length: n}, () => new Array<number>(n).fill(0))

// The augmented Lagrangian. For z = 0 and y = 0 it is the quadratic penalty function.
export const value = ({P, q, G, h, A = [], b = []}: Problem, x: Vector, z: Vector, y: Vector, weight: number): number => {
    const push = positive(plus(z, plus(apply(G, x), h, -1), weight))
    const pull = plus(y, plus(apply(A, x), b, -1), weight)
    return dot(x, apply(P, x)) / 2 + dot(q, x) + (dot(push, push) - dot(z, z) + dot(pull, pull) - dot(y, y)) / (2 * weight)
}

// Minimizer over x by Newton's method, the Hessian there and the number of steps. The function is piecewise quadratic, so
// the Newton step is exact once the set of rows with z + weight (Gx - h) > 0 is the right one.
export const minimize = (problem: Problem, start: Vector, z: Vector, y: Vector, weight: number) => {
    const {P, q, G, h, A = [], b = []} = problem
    let [x, count] = [start, 0]
    for (;;) {
        const push = plus(z, plus(apply(G, x), h, -1), weight)
        const pull = plus(y, plus(apply(A, x), b, -1), weight)
        const slope = plus(plus(plus(apply(P, x), q), applyTransposed(G, positive(push), x.length)), applyTransposed(A, pull, x.length))
        const hessian = add(P, outer([...G.filter((_, i) => push[i] > 0), ...A], x.length), weight)
        const dx = times(solveLinear(hessian, slope), -1)
        if (largest(dx) <= 1e-12 * (1 + largest(x)) || count === NEWTON) return {x, hessian, count}
        const now = value(problem, x, z, y, weight)
        const rate = dot(slope, dx)
        let t = 1
        // The last term absorbs the rounding of two nearly equal values.
        while (value(problem, plus(x, dx, t), z, y, weight) > now + 0.1 * t * rate + 1e-12 * Math.abs(now)) t /= 2
        x = plus(x, dx, t)
        count++
    }
}

// Rounds of the augmented Lagrangian method, or of the penalty method without updates.
export const solve = (problem: Problem, weight: number, growth = 1, limit = 30, updates = true, tolerance = 1e-9): Round[] => {
    const {q, G, h, A = [], b = []} = problem
    let [x, z, y] = [q, h, b].map((v) => v.map(() => 0))
    const path: Round[] = []
    for (let round = 0; round < limit; round++) {
        const found = minimize(problem, x, z, y, weight)
        x = found.x
        const [above, off] = [plus(apply(G, x), h, -1), plus(apply(A, x), b, -1)]
        // Both are the multipliers for which x minimizes the ordinary Lagrangian.
        const [newZ, newY] = [positive(plus(z, above, weight)), plus(y, off, weight)]
        const change = Math.max(largest(plus(newZ, z, -1)), largest(plus(newY, y, -1)))
        const violation = Math.max(0, ...above, largest(off))
        const {sizes} = svd(found.hessian)
        path.push({x, z: newZ, y: newY, weight, violation, condition: sizes[0] / sizes[sizes.length - 1], newton: found.count})
        if (violation <= tolerance && change <= weight * tolerance) break
        if (updates) [z, y] = [newZ, newY]
        weight *= growth
    }
    return path
}

// Factors by which the parts of the multiplier error shrink per round, for a fixed active set. They are 1 / (1 + weight s)
// with the eigenvalues s of C P^-1 C', C the active rows. The matrix is symmetric, so these are its singular values.
export const factors = ({P, G, A = []}: Problem, active: boolean[], weight: number): Vector => {
    const c = [...G.filter((_, i) => active[i]), ...A]
    return c.length ? svd(multiply(c, solveMany(P, transpose(c)))).sizes.map((s) => 1 / (1 + weight * s)) : []
}
