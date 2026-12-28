import {apply, applyTransposed, diag, eye, largest, Matrix, multiply, norm, plus, solve, solveMany, times, transpose, Vector, zeros} from "./linalg"
import {householder, rotate} from "./regression"

// minimise (1/2) x'Px + q'x   subject to   Ax = b
export interface Program {
    P: Matrix
    q: Vector
    A: Matrix
    b: Vector
}

export interface Solution {
    x: Vector
    y: Vector           // multipliers of Ax = b
}

export const matrix = ({P, A, b}: Program): Matrix => {
    const across = transpose(A)
    return [...P.map((row, i) => [...row, ...across[i]]), ...A.map((row) => [...row, ...b.map(() => 0)])]
}

export const right = ({q, b}: Program): Vector => [...times(q, -1), ...b]

// From a basis of the null space of A. P may be indefinite.
export const nullSpace = ({P, q, A, b}: Program): Solution => {
    const [p, n] = [A.length, A[0].length]
    const {r, reflections} = householder(transpose(A))
    // The rows of Q' are Q' applied to the unit vectors.
    const basis = eye(n).map((e) => rotate(reflections, e))
    const y = basis.map((row) => row.slice(0, p))
    const z = basis.map((row) => row.slice(p))
    const upper = r.slice(0, p)
    const base = apply(y, solve(transpose(upper), b))            // A = R'Y', so R' (Y'x) = b
    const across = transpose(z)
    const reduced = multiply(multiply(across, P), z)
    const step = solve(reduced, apply(across, plus(apply(P, base), q)))
    const x = plus(base, apply(z, step), -1)
    return {x, y: solve(upper, times(apply(transpose(y), plus(apply(P, x), q)), -1))}
}

// Block elimination. P has to be invertible.
export const schur = ({P, q, A, b}: Program): Solution => {
    const p = b.length
    const solved = solveMany(P, transpose(A).map((row, i) => [...row, q[i]]))
    const across = solved.map((row) => row.slice(0, p))
    const along = solved.map((row) => row[p])
    const y = times(solve(multiply(A, across), plus(b, apply(A, along))), -1)
    return {x: times(plus(apply(across, y), along), -1), y}
}

export interface Factors {
    lower: Matrix
    d: Vector
}

// Unit lower triangular L and the diagonal d with K = L diag(d) L', without pivoting.
export const ldl = (k: Matrix): Factors => {
    const rest = k.map((row) => [...row])
    const n = k.length
    const lower = eye(n)
    const d: Vector = []
    const size = Math.max(...k.map(largest))
    for (let j = 0; j < n; j++) {
        d.push(rest[j][j])
        if (Math.abs(d[j]) <= 1e-13 * size) throw new Error("zero pivot: this order needs 2 x 2 pivots or a regularised matrix")
        for (let i = j + 1; i < n; i++) {
            if (rest[i][j] === 0) continue
            lower[i][j] = rest[i][j] / d[j]
            for (let c = j + 1; c < n; c++) rest[i][c] -= lower[i][j] * rest[j][c]
        }
    }
    return {lower, d}
}

// The solution w of L diag(d) L' w = b.
export const substitute = ({lower, d}: Factors, b: Vector): Vector => {
    const w = [...b]
    for (let j = 0; j < w.length; j++) for (let i = j + 1; i < w.length; i++) w[i] -= lower[i][j] * w[j]
    for (let j = w.length - 1; j >= 0; j--) {
        w[j] /= d[j]
        for (let i = j + 1; i < w.length; i++) w[j] -= lower[i][j] * w[i]
    }
    return w
}

// Eliminates the unknowns in the given order.
export const solveOrdered = (program: Program, order: number[]): Solution & {d: Vector} => {
    const k = matrix(program)
    const {lower, d} = ldl(order.map((i) => order.map((j) => k[i][j])))
    const whole = right(program)
    const w = substitute({lower, d}, order.map((i) => whole[i]))
    const out = new Array<number>(w.length).fill(0)
    order.forEach((i, j) => {
        out[i] = w[j]
    })
    const n = program.q.length
    return {x: out.slice(0, n), y: out.slice(n), d}
}

// Step at which each entry of L becomes nonzero: 0 in K, j + 1 when column j creates it, -1 if it
// stays zero. Only the pattern is used, not the values. Entries above the diagonal are -1.
export const fill = (k: Matrix, order: number[]): Matrix => {
    const born: Matrix = order.map((i, row) => order.map((j, col) => (col <= row && k[i][j] !== 0 ? 0 : -1)))
    for (let j = 0; j < born.length; j++) {
        const rows: number[] = []
        for (let i = j + 1; i < born.length; i++) if (born[i][j] >= 0) rows.push(i)
        for (const i of rows) for (const c of rows) if (c <= i && born[i][c] < 0) born[i][c] = j + 1
    }
    return born
}

export interface Work {
    before: number          // entries below the diagonal of K
    after: number           // entries below the diagonal of L
    products: number        // multiplications and divisions of the factorisation
}

export const work = (born: Matrix): Work => {
    const counts = born.map((_, j) => born.filter((row) => row[j] >= 0).length - 1)
    return {
        before: born.reduce((sum, row, i) => sum + row.filter((v, j) => v === 0 && j < i).length, 0),
        after: counts.reduce((sum, c) => sum + c, 0), products: counts.reduce((sum, c) => sum + c * (c + 3) / 2, 0),
    }
}

// Linear quadratic control with final cost end, in the variables (u_0, x_1, u_1, ..., x_N).
export const horizon = (a: Matrix, b: Matrix, q: Matrix, r: Matrix, end: Matrix, x: Vector, steps: number): Program => {
    const [n, m] = [b.length, b[0].length]
    const wide = n + m
    const P = zeros(steps * wide, steps * wide)
    const A = zeros(steps * n, steps * wide)
    const put = (to: Matrix, row: number, col: number, block: Matrix, scale = 1) => block.forEach((line, i) => line.forEach((v, j) => {
        to[row + i][col + j] = scale * v
    }))
    for (let k = 0; k < steps; k++) {
        const u = k * wide
        put(P, u, u, r)
        put(P, u + m, u + m, k < steps - 1 ? q : end)
        put(A, k * n, u, b, -1)
        put(A, k * n, u + m, eye(n))
        if (k) put(A, k * n, u - n, a, -1)
    }
    const drift = apply(a, x)
    return {P, q: new Array<number>(steps * wide).fill(0), A, b: Array.from({length: steps * n}, (_, i) => (i < n ? drift[i] : 0))}
}

export type Order = "blocks" | "stages" | "condensed"

// Three elimination orders for the KKT matrix of horizon().
export const orders = (n: number, m: number, steps: number): Record<Order, number[]> => {
    const [wide, first] = [n + m, steps * (n + m)]
    const range = (from: number, count: number) => Array.from({length: count}, (_, i) => from + i)
    const stages = range(0, steps)
    const u = stages.map((k) => range(k * wide, m))
    const x = stages.map((k) => range(k * wide + m, n))
    const y = stages.map((k) => range(first + k * n, n))
    return {
        blocks: range(0, first + steps * n),
        stages: [...stages].reverse().flatMap((k) => [...x[k], ...y[k], ...u[k]]),
        condensed: [...stages.flatMap((k) => [...x[k], ...y[k]]), ...u.flat()],
    }
}

export interface Step {
    x: Vector
    y: Vector
    dual: number            // norm of grad f + A'y
    primal: number          // norm of Ax - b
    size: number            // step size that led to this iterate
}

export interface Smooth {
    gradient: (x: Vector) => Vector         // NaN outside the domain
    hessian: (x: Vector) => Matrix
}

// Infeasible start Newton method.
export const newton = ({gradient, hessian}: Smooth, a: Matrix, b: Vector, start: Vector, limit = 50): Step[] => {
    const n = start.length
    const residual = (x: Vector, y: Vector) => [...plus(gradient(x), applyTransposed(a, y, n)), ...plus(apply(a, x), b, -1)]
    let [x, y, size] = [start, b.map(() => 0), 0]
    const path: Step[] = []
    for (let round = 0; round < limit; round++) {
        const r = residual(x, y)
        const now = norm(r)
        path.push({x, y, dual: norm(r.slice(0, n)), primal: norm(r.slice(n)), size})
        if (now < 1e-10) break
        const system = {P: hessian(x), q: r.slice(0, n), A: a, b: times(r.slice(n), -1)}
        const step = solve(matrix(system), right(system))
        const move = (t: number): [Vector, Vector] => [plus(x, step.slice(0, n), t), plus(y, step.slice(n), t)]
        size = 1
        // A comparison with NaN is false, so a point outside the domain is rejected.
        while (size > 1e-12 && !(norm(residual(...move(size))) <= (1 - 0.1 * size) * now)) size /= 2
        ;[x, y] = move(size)
    }
    return path
}

// -log x1 - ... - log xn, whose minimiser on Ax = b is the analytic centre of {x > 0, Ax = b}.
export const logarithms: Smooth = {
    gradient: (x) => x.map((v) => (v > 0 ? -1 / v : NaN)),
    hessian: (x) => diag(x.map((v) => 1 / v ** 2)),
}
