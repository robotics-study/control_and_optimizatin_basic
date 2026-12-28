import {add, apply, dot, eye, Matrix, multiply, solve as solveLinear, times, transpose, Vector, zeros} from "./linalg"
import {Dynamics, GRAVITY, rk4} from "./plants"
import {at, Inequality, Solution, solve} from "./sdp"

// t* = 0 is attained by a singular P for many unstable matrices, so a computed value counts as
// negative only below this margin.
export const MARGIN = 1e-6

// u = -kp theta - kd omega for a unit mass at a length between shortest and longest.
export interface Setting {
    kp: number
    kd: number
    shortest: number        // m
    longest: number         // m
    angle: number           // rad. The analysis covers |theta| <= angle.
}

// Closed loop in the state (theta, l^2 omega), affine in l sin(theta) / theta and 1 / l^2.
export const matrix = ({kp, kd}: Setting, lever: number, inverse: number): Matrix => [[0, inverse], [GRAVITY * lever - kp, -kd * inverse]]

// Points whose convex hull contains (l sin(theta) / theta, 1 / l^2) for every l and theta.
export const corners = ({shortest: a, longest: b, angle}: Setting): Vector[] => {
    // The curve 1 / l^2 lies between its chord and the tangents at both ends.
    const slopes = [-2 / a ** 3, -2 / b ** 3]
    const meet = (3 / a ** 2 - 3 / b ** 2) / (slopes[1] - slopes[0])
    const curve = [[a, 1 / a ** 2], [b, 1 / b ** 2], ...(b > a ? [[meet, 3 / a ** 2 + slopes[0] * meet]] : [])]
    return [1, Math.sin(angle) / angle].flatMap((factor) => curve.map(([lever, inverse]) => [factor * lever, inverse]))
}

export interface Common {
    p: Matrix               // trace 1
    rate: number            // largest eigenvalue of all A'P + PA
    found: Solution
}

// The P with trace 1 for which the largest eigenvalue of all A'P + PA is smallest.
// A common quadratic Lyapunov function exists if and only if it is negative.
export const common = (matrices: Matrix[]): Common => {
    const n = matrices[0].length
    const single = (i: number, j: number): Matrix => zeros(n, n).map((row, k) => row.map((_, l) => Number(k === i && l === j)))
    // A basis of the symmetric matrices with trace zero.
    const units = Array.from({length: n - 1}, (_, i) => add(single(i, i), single(n - 1, n - 1), -1))
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) units.push(add(single(i, j), single(j, i)))
    const middle = eye(n, 1 / n)
    const against = (a: Matrix, p: Matrix) => add(multiply(transpose(a), p), multiply(p, a)).map((row) => times(row, -1))
    const positive: Inequality = {base: middle, slopes: [...units, zeros(n, n)]}
    const found = solve({
        c: [...units.map(() => 0), 1],
        blocks: [positive, ...matrices.map((a) => ({base: against(a, middle), slopes: [...units.map((u) => against(a, u)), eye(n)]}))],
    })
    return {p: at(positive, found.x), rate: found.x[units.length], found}
}

// Largest c for which x'Px <= c implies |theta| <= angle.
export const level = (p: Matrix, angle: number): number => angle ** 2 / solveLinear(p, p.map((_, i) => Number(i === 0)))[0]

// The nonlinear pendulum. A change of the length leaves the angular momentum unchanged.
export const plant = ({kp, kd}: Setting, length: number): Dynamics => ([theta, momentum]) => {
    const omega = momentum / length ** 2
    return [omega, GRAVITY * length * Math.sin(theta) - kp * theta - kd * omega]
}

// States and lengths if every step uses the length for which x'Px grows fastest, or a fixed one.
export const simulate = (s: Setting, p: Matrix, start: Vector, dt: number, steps: number, fixed?: number): {xs: Vector[]; lengths: number[]} => {
    const xs = [start]
    const lengths: number[] = []
    const choices = fixed === undefined ? [s.shortest, s.longest] : [fixed]
    for (let k = 0; k < steps && Math.abs(xs[k][0]) <= Math.PI / 2; k++) {
        const slope = apply(p, xs[k])
        const rates = choices.map((length) => dot(slope, plant(s, length)(xs[k], [])))
        lengths.push(choices[rates.indexOf(Math.max(...rates))])
        xs.push(rk4(plant(s, lengths[k]), xs[k], [], dt))
    }
    return {xs, lengths}
}
