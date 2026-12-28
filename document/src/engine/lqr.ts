import {add, largest, Matrix, multiply, solveMany, transpose, Vector} from "./linalg"
import {discretise} from "./linear"
import {Dynamics, jacobians} from "./plants"

export interface Regulator {
    K: Matrix           // u = -K x
    P: Matrix           // x'Px is the optimal cost from x
    iterations: number
}

export const linearise = (f: Dynamics, x: Vector, u: Vector, dt: number): [Matrix, Matrix] => {
    const [a, b] = jacobians(f, x, u)
    return discretise(a, b, dt)
}

// One step of dynamic programming: the gain, and the cost matrix one step earlier.
export const riccati = (a: Matrix, b: Matrix, q: Matrix, r: Matrix, p: Matrix): [Matrix, Matrix] => {
    const bp = multiply(transpose(b), p)
    const k = solveMany(add(r, multiply(bp, b)), multiply(bp, a))
    return [k, add(q, multiply(multiply(transpose(a), p), add(a, multiply(b, k), -1)))]
}

// Value iteration from P = Q until the cost matrix stops changing.
export const lqr = (a: Matrix, b: Matrix, q: Matrix, r: Matrix, tol = 1e-10): Regulator => {
    let p = q
    for (let n = 1; n <= 20000; n++) {
        const [k, next] = riccati(a, b, q, r, p)
        const size = largest(next.flat())
        if (!Number.isFinite(size)) break
        if (largest(add(next, p, -1).flat()) <= tol * size) return {K: k, P: next, iterations: n}
        p = next
    }
    throw new Error("the Riccati recursion did not converge: (A, B) may not be stabilisable")
}
