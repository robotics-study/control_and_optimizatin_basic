import {apply, dot, eye, largest, Matrix, norm, plus, times, transpose, Vector} from "./linalg"

const DEPENDENT = 1e-13         // a relative pivot below this counts as zero

const sign = (v: number): number => (v < 0 || Object.is(v, -0) ? -1 : 1)

// The factor R of A = QR and the unit vectors v of the reflections I - 2vv' that form Q.
export const householder = (a: Matrix): {r: Matrix; reflections: Vector[]} => {
    const r = a.map((row) => [...row])
    const [rows, cols] = [r.length, r[0].length]
    const reflections: Vector[] = []
    for (let k = 0; k < Math.min(rows, cols); k++) {
        const v = r.slice(k).map((row) => row[k])
        // The sign avoids a subtraction of nearly equal numbers.
        v[0] += sign(v[0]) * norm(v)
        const size = norm(v)
        if (size) for (let i = 0; i < v.length; i++) v[i] /= size
        for (let j = k; j < cols; j++) {
            let along = 0
            for (let i = 0; i < v.length; i++) along += v[i] * r[k + i][j]
            for (let i = 0; i < v.length; i++) r[k + i][j] -= 2 * v[i] * along
        }
        reflections.push(v)
    }
    return {r, reflections}
}

// Q'b
export const rotate = (reflections: Vector[], b: Vector): Vector => {
    const out = [...b]
    reflections.forEach((v, k) => {
        const along = v.reduce((sum, e, i) => sum + e * out[k + i], 0)
        v.forEach((e, i) => {
            out[k + i] -= 2 * e * along
        })
    })
    return out
}

// The x that minimises |Ax - b|^2, for a matrix with independent columns.
export const leastSquares = (a: Matrix, b: Vector): Vector => {
    const n = a[0].length
    const {r, reflections} = householder(a)
    const pivots = r.slice(0, n).map((row, i) => Math.abs(row[i]))
    if (pivots.length < n || Math.min(...pivots) <= DEPENDENT * Math.max(...pivots)) {
        throw new Error("the columns are linearly dependent, so the solution is not unique")
    }
    const x = rotate(reflections, b).slice(0, n)
    for (let i = n - 1; i >= 0; i--) {
        for (let j = i + 1; j < n; j++) x[i] -= r[i][j] * x[j]
        x[i] /= r[i][i]
    }
    return x
}

export interface Svd {
    u: Matrix
    sizes: Vector       // singular values in descending order
    v: Matrix
}

// Tangent and cosine of the rotation V = [[c, ct], [-ct, c]] for which V'[[first, product], [product, second]]V is diagonal.
export const rotation = (first: number, second: number, product: number): {t: number; c: number} => {
    const slope = (second - first) / (2 * product)
    const t = sign(slope) / (Math.abs(slope) + Math.hypot(1, slope))
    return {t, c: 1 / Math.hypot(1, t)}
}

// One-sided Jacobi rotations make the columns of AV orthogonal. Their lengths are the singular values.
export const svd = (a: Matrix): Svd => {
    const n = a[0].length
    const u = transpose(a)          // stored by columns
    const v = eye(n)
    for (let sweep = 0, rotated = true; sweep < 60 && rotated; sweep++) {
        rotated = false
        for (let i = 0; i < n - 1; i++) {
            for (let j = i + 1; j < n; j++) {
                const [first, second, product] = [dot(u[i], u[i]), dot(u[j], u[j]), dot(u[i], u[j])]
                if (Math.abs(product) <= 1e-15 * Math.sqrt(first * second)) continue
                rotated = true
                const {t, c} = rotation(first, second, product)
                for (const m of [u, v]) [m[i], m[j]] = [times(plus(m[i], m[j], -t), c), times(plus(m[j], m[i], t), c)]
            }
        }
    }
    const sizes = u.map(norm)
    const order = sizes.map((_, i) => i).sort((i, j) => sizes[j] - sizes[i])
    return {
        u: transpose(order.map((i) => times(u[i], 1 / (sizes[i] || 1)))), sizes: order.map((i) => sizes[i]),
        v: transpose(order.map((i) => v[i])),
    }
}

// The shortest minimiser of |Ax - b|. Relatively small singular values count as zero.
export const minimumNorm = (a: Matrix, b: Vector, tolerance = 1e-10): Vector => {
    const {u, sizes, v} = svd(a)
    const parts = apply(transpose(u), b).map((e, i) => (sizes[i] > tolerance * sizes[0] ? e / sizes[i] : 0))
    return apply(v, parts)
}

// The x that minimises |Ax - b|^2 + weight |x - prior|^2, as one least-squares problem.
export const ridge = (a: Matrix, b: Vector, weight: number, prior?: Vector): Vector => {
    const n = a[0].length
    const root = Math.sqrt(weight)
    return leastSquares([...a, ...eye(n, root)], [...b, ...(prior ? times(prior, root) : new Array<number>(n).fill(0))])
}

// Sum of the Huber penalty: r^2 / 2 up to the limit, linear beyond it.
export const penalty = (residuals: Vector, limit: number): number => residuals.reduce((sum, r) => {
    const size = Math.abs(r)
    return sum + (size <= limit ? size ** 2 / 2 : limit * (size - limit / 2))
}, 0)

export interface Fit {
    x: Vector
    weights: Vector     // weight of every measurement in the last problem
    costs: number[]     // Huber cost of every iterate
}

// Iteratively reweighted least squares, starting from the least-squares solution.
export const huber = (a: Matrix, b: Vector, limit: number): Fit => {
    let x = leastSquares(a, b)
    let weights = b.map(() => 1)
    const costs: number[] = []
    for (let round = 0; round < 200; round++) {
        const residuals = plus(apply(a, x), b, -1)
        costs.push(penalty(residuals, limit))
        weights = residuals.map((r) => limit / Math.max(Math.abs(r), limit))
        const next = leastSquares(a.map((row, i) => times(row, Math.sqrt(weights[i]))), b.map((v, i) => v * Math.sqrt(weights[i])))
        const change = largest(plus(next, x, -1))
        x = next
        if (change <= 1e-10 * (1 + largest(x))) break
    }
    return {x, weights, costs}
}
