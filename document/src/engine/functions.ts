import {diag, dot, eye, Matrix, plus, Vector} from "./linalg"

// Functions on R^2 with their gradients and Hessians.
export interface Fn {
    value: (x: Vector) => number
    gradient: (x: Vector) => Vector
    hessian: (x: Vector) => Matrix
}

export const quadratic = (gamma: number): Fn => ({
    value: ([x, y]) => (x * x + gamma * y * y) / 2,
    gradient: ([x, y]) => [x, gamma * y],
    hessian: () => diag([1, gamma]),
})

const PLANES = [[1, 2], [1, -2], [-1.5, 0]]
const OFFSETS = [-0.5, 0, 0.2]

const weights = (x: Vector) => {
    const z = PLANES.map((p, i) => dot(p, x) + OFFSETS[i])
    const top = Math.max(...z)        // subtracting the largest exponent prevents overflow
    const e = z.map((v) => Math.exp(v - top))
    const sum = e.reduce((a, b) => a + b, 0)
    return {w: e.map((v) => v / sum), value: top + Math.log(sum)}
}

const mix = (w: Vector): Vector => [0, 1].map((j) => PLANES.reduce((s, p, i) => s + w[i] * p[j], 0))

export const logSumExp: Fn = {
    value: (x) => weights(x).value,
    gradient: (x) => mix(weights(x).w),
    hessian: (x) => {
        const {w} = weights(x)
        const mean = mix(w)
        return [0, 1].map((j) => [0, 1].map((k) => PLANES.reduce((s, p, i) => s + w[i] * p[j] * p[k], 0) - mean[j] * mean[k]))
    },
}

export const smoothNorm: Fn = {
    value: (x) => Math.sqrt(1 + dot(x, x)),
    gradient: (x) => x.map((v) => v / smoothNorm.value(x)),
    hessian: (x) => {
        const v = smoothNorm.value(x)
        return eye(2, 1 / v).map((row, i) => row.map((e, j) => e - x[i] * x[j] / v ** 3))
    },
}

export const doubleWell: Fn = {
    value: ([x, y]) => x ** 4 / 4 - x * x / 2 + y * y / 2,
    gradient: ([x, y]) => [x ** 3 - x, y],
    hessian: ([x]) => diag([3 * x * x - 1, 1]),
}

// First-order approximation of f at x, evaluated at y.
export const tangent = (f: Fn, x: Vector, y: Vector): number => f.value(x) + dot(f.gradient(x), plus(y, x, -1))

// Height of the chord above the graph.
export const jensenGap = (f: Fn, x: Vector, y: Vector, theta: number): number =>
    theta * f.value(x) + (1 - theta) * f.value(y) - f.value(x.map((v, i) => theta * v + (1 - theta) * y[i]))
