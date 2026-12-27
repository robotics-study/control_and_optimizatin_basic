import {add, apply, dot, Matrix, multiply, solve, Vector} from "./linalg"
import {jacobians, pendulum, rk4} from "./plants"

export interface Feedback {
    kp: number
    kd: number
    limit: number
}

export const torque = ({kp, kd, limit}: Feedback, x: Vector): Vector => [Math.min(Math.max(-kp * x[0] - kd * x[1], -limit), limit)]

// Jacobian of the closed loop at the upright equilibrium.
export const closedLoop = ({kp, kd}: Feedback): Matrix => {
    const [a, b] = jacobians(pendulum, [0, 0], [0])
    return add(a, multiply(b, [[kp, kd]]), -1)
}

// Real and imaginary parts of the two eigenvalues of a 2x2 matrix.
export const eigenvalues = ([[a, b], [c, d]]: Matrix): Array<[number, number]> => {
    const half = (a + d) / 2
    const inside = half * half - (a * d - b * c)
    const root = Math.sqrt(Math.abs(inside))
    return inside >= 0 ? [[half + root, 0], [half - root, 0]] : [[half, root], [half, -root]]
}

// P with A'P + PA = -Q. The equation is linear in the entries of P.
export const lyapunov = (a: Matrix, q: Matrix): Matrix => {
    const n = a.length
    const at = (i: number, j: number) => i * n + j
    const system = Array.from({length: n * n}, () => new Array<number>(n * n).fill(0))
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        system[at(i, j)][at(k, j)] += a[k][i]
        system[at(i, j)][at(i, k)] += a[k][j]
    }
    const p = solve(system, q.flat().map((v) => -v))
    return a.map((_, i) => p.slice(at(i, 0), at(i + 1, 0)))
}

export const energy = (p: Matrix, x: Vector): number => dot(x, apply(p, x))

// Time derivative of V = x'Px along the nonlinear closed loop.
export const decrease = (p: Matrix, k: Feedback, x: Vector): number => 2 * dot(x, apply(p, pendulum(x, torque(k, x))))

// Points with x'Px = 1, one per angle.
export const contour = ([[a, b], [, d]]: Matrix, angles: number): Vector[] => {
    // Cholesky factor of the inverse of P.
    const det = a * d - b * b
    const l = Math.sqrt(d / det)
    const m = -b / det / l
    const r = Math.sqrt(a / det - m * m)
    return Array.from({length: angles}, (_, i) => {
        const [c, s] = [Math.cos(i * 2 * Math.PI / angles), Math.sin(i * 2 * Math.PI / angles)]
        return [l * c, m * c + r * s]
    })
}

// Largest sampled c such that V decreases on every sampled state with 0 < V <= c.
export const region = (p: Matrix, k: Feedback, angles = 180, radii = 200): number => {
    const unit = contour(p, angles)
    for (let i = 1; i <= radii; i++) {
        if (unit.some((e) => decrease(p, k, e.map((v) => v * i * 0.05)) >= 0)) return ((i - 1) * 0.05) ** 2
    }
    return (radii * 0.05) ** 2
}

export const simulate = (k: Feedback, x: Vector, dt: number, steps: number): Vector[] => {
    const path = [x]
    for (let n = 0; n < steps; n++) path.push(rk4(pendulum, path[n], torque(k, path[n]), dt))
    return path
}
