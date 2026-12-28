// Small dense linear algebra. A matrix is an array of rows.
export type Vector = number[]
export type Matrix = number[][]

export const zeros = (rows: number, cols: number): Matrix => Array.from({length: rows}, () => new Array<number>(cols).fill(0))
export const diag = (d: Vector): Matrix => d.map((v, i) => d.map((_, j) => (i === j ? v : 0)))
export const eye = (n: number, scale = 1): Matrix => diag(new Array<number>(n).fill(scale))
export const transpose = (a: Matrix): Matrix => (a.length ? a[0].map((_, j) => a.map((row) => row[j])) : [])
export const dot = (a: Vector, b: Vector): number => a.reduce((sum, v, i) => sum + v * b[i], 0)
export const norm = (a: Vector): number => Math.sqrt(dot(a, a))
export const plus = (a: Vector, b: Vector, scale = 1): Vector => a.map((v, i) => v + scale * b[i])
export const times = (a: Vector, scale: number): Vector => a.map((v) => v * scale)
export const largest = (a: Vector): number => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
export const apply = (a: Matrix, x: Vector): Vector => a.map((row) => dot(row, x))
export const add = (a: Matrix, b: Matrix, scale = 1): Matrix => a.map((row, i) => plus(row, b[i], scale))

export const multiply = (a: Matrix, b: Matrix): Matrix => a.map((row) => {
    const out = new Array<number>(b[0].length).fill(0)
    row.forEach((v, k) => {
        if (v !== 0) for (let j = 0; j < out.length; j++) out[j] += v * b[k][j]
    })
    return out
})

// A' v, which also works when A has no rows.
export const applyTransposed = (a: Matrix, v: Vector, cols: number): Vector => {
    const out = new Array<number>(cols).fill(0)
    a.forEach((row, i) => row.forEach((x, j) => {
        out[j] += x * v[i]
    }))
    return out
}

export interface Operator {
    apply: (x: Vector) => Vector            // A x
    transposed: (v: Vector) => Vector       // A' v
}

// Products that skip the zeros of A, for a matrix that is applied many times.
export const sparse = (a: Matrix, cols: number): Operator => {
    const at = a.map((row) => row.flatMap((v, j) => (v === 0 ? [] : [j])))
    return {
        apply: (x) => a.map((row, i) => {
            let sum = 0
            for (const j of at[i]) sum += row[j] * x[j]
            return sum
        }),
        transposed: (v) => {
            const out = new Array<number>(cols).fill(0)
            a.forEach((row, i) => {
                for (const j of at[i]) out[j] += row[j] * v[i]
            })
            return out
        },
    }
}

// Solves A X = B by Gaussian elimination with partial pivoting.
export const solveMany = (a: Matrix, b: Matrix): Matrix => {
    const n = a.length
    const m = a.map((row, i) => [...row, ...b[i]])
    for (let c = 0; c < n; c++) {
        let pivot = c
        for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r
        ;[m[c], m[pivot]] = [m[pivot], m[c]]
        for (let r = c + 1; r < n; r++) {
            const f = m[r][c] / m[c][c]
            if (f !== 0) for (let k = c; k < m[c].length; k++) m[r][k] -= f * m[c][k]
        }
    }
    for (let c = n - 1; c >= 0; c--) {
        for (let k = n; k < m[c].length; k++) {
            for (let r = c + 1; r < n; r++) m[c][k] -= m[c][r] * m[r][k]
            m[c][k] /= m[c][c]
        }
    }
    return m.map((row) => row.slice(n))
}

export const solve = (a: Matrix, b: Vector): Vector => solveMany(a, b.map((v) => [v])).map(([v]) => v)
