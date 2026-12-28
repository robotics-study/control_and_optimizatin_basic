import {diag, eye, largest, Matrix, multiply, plus, times, transpose, Vector} from "./linalg"
import {rotation} from "./regression"

const SWEEPS = 30

export interface Eigen {
    values: Vector          // ascending
    vectors: Matrix         // orthonormal, one per column
}

// Eigenvalues of a symmetric matrix by the cyclic Jacobi method.
// Every rotation V in the plane (i, j) makes the entry (i, j) of V'AV zero.
export const eigen = (a: Matrix): Eigen => {
    const n = a.length
    const d = a.map((row, i) => row.map((v, j) => (v + a[j][i]) / 2))
    const v = eye(n)            // stored by columns
    const size = Math.max(...d.map(largest))
    for (let sweep = 0, rotated = true; sweep < SWEEPS && rotated; sweep++) {
        rotated = false
        for (let i = 0; i < n - 1; i++) {
            for (let j = i + 1; j < n; j++) {
                if (!(Math.abs(d[i][j]) > 1e-16 * size)) continue
                rotated = true
                const {t, c} = rotation(d[i][i], d[j][j], d[i][j])
                const turn = (first: Vector, second: Vector): [Vector, Vector] => (
                    [times(plus(first, second, -t), c), times(plus(second, first, t), c)]
                )
                for (const row of d) [row[i], row[j]] = [c * (row[i] - t * row[j]), c * (row[j] + t * row[i])]
                ;[d[i], d[j]] = turn(d[i], d[j])
                d[i][j] = d[j][i] = 0
                ;[v[i], v[j]] = turn(v[i], v[j])
            }
        }
    }
    const order = d.map((_, i) => i).sort((i, j) => d[i][i] - d[j][j])
    return {values: order.map((i) => d[i][i]), vectors: transpose(order.map((i) => v[i]))}
}

// A^exponent for a positive definite matrix.
export const power = (a: Matrix, exponent: number): Matrix => {
    const {values, vectors} = eigen(a)
    return multiply(multiply(vectors, diag(values.map((v) => v ** exponent))), transpose(vectors))
}

export const smallest = (a: Matrix): number => eigen(a).values[0]
