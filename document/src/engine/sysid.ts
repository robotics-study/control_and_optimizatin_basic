import {diag, dot, eye, largest, Matrix, multiply, norm, plus, solveMany, times, transpose, Vector, zeros} from "./linalg"
import {solve} from "./leastSquares"
import {discretise} from "./linear"
import {lqr} from "./lqr"
import {Noise} from "./noise"
import {LIMIT} from "./observer"
import {cartPole, cartpole, GRAVITY, jacobians, rk4} from "./plants"
import {leastSquares, svd} from "./regression"
import {Q, R} from "./scenarios"

export const [PERIOD, SPLIT] = [0.05, 5]        // s, sampling period and integration steps in it
export const FINE = 0.01                        // s, sampling period for the estimation of the masses
export const SENSOR = [1e-4, 2e-4]              // standard deviations of position (m) and angle (rad)
export const GUESS = [1.5, 0.3, 0.5]            // masses (kg) and length (m) that the first controller assumes
export type Probe = "none" | "one" | "five"
export const PROBES: Record<Probe, Vector> = {none: [], one: [1], five: [1, 3, 6, 10, 15]}      // rad/s

// Rows [y_k .. y_(k-na+1), u_k .. u_(k-nb+1)] and the outputs y_(k+1) they explain. y has one row per
// sample and one more row than u has entries.
export const regressors = (y: Matrix, u: Vector, na: number, nb: number): {rows: Matrix; after: Matrix} => {
    const first = Math.max(na, nb) - 1
    const rows = u.slice(first).map((_, k) => [
        ...Array.from({length: na}, (_, i) => y[first + k - i]).flat(), ...Array.from({length: nb}, (_, i) => u[first + k - i]),
    ])
    return {rows, after: y.slice(first + 1)}
}

// Least-squares coefficients, one row per output. Throws if they are not unique.
export const arx = (y: Matrix, u: Vector, na: number, nb: number): Matrix => {
    const {rows, after} = regressors(y, u, na, nb)
    return transpose(after).map((column) => leastSquares(rows, column))
}

// Singular values of the matrix with rows u_k .. u_(k+order-1), per square root of a row.
export const excitation = (u: Vector, order: number): Vector => {
    const rows = Array.from({length: u.length - order + 1}, (_, k) => u.slice(k, k + order))
    return times(svd(rows).sizes, 1 / Math.sqrt(rows.length))
}

// (a, b) of x_(k+1) = a x_k + b u_k, x_0 = 0, that fits y_k = x_k + noise best.
export const outputError = (y: Vector, u: Vector, start: Vector): Vector => {
    const simulate = ([a, b]: Vector) => {
        let [x, slope] = [0, [0, 0]]
        const [xs, slopes] = [[x], [slope]]
        for (const push of u) {
            slope = [a * slope[0] + x, a * slope[1] + push]
            x = a * x + b * push
            xs.push(x)
            slopes.push(slope)
        }
        return {xs, slopes}
    }
    const {steps} = solve({residual: (v) => plus(simulate(v).xs, y, -1), jacobian: (v) => simulate(v).slopes}, start)
    return steps[steps.length - 1].x
}

// y and u of x_(k+1) = 0.9 x_k + 0.5 u_k + e_k, y_k = x_k + v_k, with white unit input.
export const firstOrder = (count: number, equation: number, output: number, seed: number): {y: Vector; u: Vector} => {
    const stream = new Noise(seed)
    let x = 0
    const [u, y]: [Vector, Vector] = [[], [output * stream.gaussian()]]
    for (let k = 0; k < count; k++) {
        u.push(stream.gaussian())
        x = 0.9 * x + 0.5 * u[k] + equation * stream.gaussian()
        y.push(x + output * stream.gaussian())
    }
    return {y, u}
}

// All controllers act on z_k = (p_k, theta_k, p_(k-1), theta_(k-1), u_(k-1)). This map gives the state
// of the cart-pole with velocities from backward differences.
const STATE: Matrix = [
    [1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [1 / PERIOD, 0, -1 / PERIOD, 0, 0], [0, 1 / PERIOD, 0, -1 / PERIOD, 0],
]

// LQR gain on z for a cart-pole with these parameters.
export const physicalGain = ([cart, pole, length]: Vector): Vector => {
    const [a, b] = discretise(...jacobians(cartPole(cart, pole, length), [0, 0, 0, 0], [0]), PERIOD)
    return multiply(lqr(a, b, diag(Q), [[R]]).K, STATE)[0]
}

// ARX coefficients with two lags of the linearized cart-pole, sampled exactly.
export const exactModel = (): Matrix => {
    const [a, b] = discretise(...jacobians(cartpole, [0, 0, 0, 0], [0]), PERIOD)
    // x_(k-1) follows from y_(k-1) and y_k, and y_(k+1) follows from x_(k-1).
    const seen = [...eye(4).slice(0, 2), ...a.slice(0, 2)]
    const past = multiply(multiply(a, a).slice(0, 2), solveMany(seen, eye(4)))
    return past.map((row, i) => {
        const newer = row.slice(2)
        return [...newer, ...row.slice(0, 2), b[i][0], multiply(a, b)[i][0] - newer[0] * b[0][0] - newer[1] * b[1][0]]
    })
}

// LQR gain on z for the ARX model with two lags.
export const modelGain = (theta: Matrix): Vector => {
    const shift = eye(5)
    const a = [...theta.map((row) => [...row.slice(0, 4), row[5]]), shift[0], shift[1], zeros(1, 5)[0]]
    const b = [...theta.map((row) => [row[4]]), [0], [0], [1]]
    return lqr(a, b, multiply(transpose(STATE), multiply(diag(Q), STATE)), [[R]]).K[0]
}

export interface Run {
    xs: Vector[]
    y: Matrix           // measured position and angle
    u: Vector
}

// Sum of sinusoids with the root mean square size.
export const probe = (kind: Probe, size: number, steps: number): Vector => {
    const ws = PROBES[kind]
    const scale = size * Math.sqrt(2 / Math.max(ws.length, 1))
    // The phases keep the peak of the sum low.
    return Array.from({length: steps}, (_, k) => scale * ws.reduce((sum, w) => sum + Math.sin(w * PERIOD * k + w ** 2), 0))
}

// Nonlinear cart-pole under u = -gain z + added. It ends when the pole lies flat.
export const run = (gain: Vector, added: Vector, noise: number, start: number, seed: number): Run => {
    const stream = new Noise(seed)
    const measure = (x: Vector) => plus(x.slice(0, 2), stream.gaussians(times(SENSOR, noise)))
    let x = [0, start, 0, 0]
    const [xs, us]: [Vector[], Vector] = [[x], []]
    const y = [measure(x)]
    for (const extra of added) {
        const k = us.length
        const u = Math.min(Math.max(extra - dot(gain, [...y[k], ...y[Math.max(k - 1, 0)], k ? us[k - 1] : 0]), -LIMIT), LIMIT)
        for (let i = 0; i < SPLIT; i++) x = rk4(cartpole, x, [u], PERIOD / SPLIT)
        us.push(u)
        xs.push(x)
        y.push(measure(x))
        if (Math.abs(x[1]) > Math.PI / 2) break
    }
    return {xs, y, u: us}
}

export const balances = ({xs, u}: Run, steps: number): boolean => u.length === steps && largest(xs[steps]) < 0.3

// Positions of the cart-pole with hanging pole, and its force, in steps of FINE for 10 s.
export const swing = (noise: number, seed: number): {y: Matrix; u: Vector} => {
    const u = Array.from({length: Math.round(10 / FINE)}, (_, k) => 1.2 * [2, 5, 9].reduce((sum, w) => sum + Math.cos(w * FINE * k), 0))
    const stream = new Noise(seed)
    const measure = (x: Vector) => plus(x.slice(0, 2), stream.gaussians(times(SENSOR, noise)))
    let x = [0, Math.PI, 0, 0]
    const y = [measure(x)]
    for (const push of u) {
        x = rk4(cartpole, x, [push], FINE)
        y.push(measure(x))
    }
    return {y, u}
}

// Cart mass, pole mass and length. The equations of motion are integrated over span samples. They then
// contain velocities, here central differences, but no accelerations.
export const rigidBody = (y: Matrix, u: Vector, span: number): Vector => {
    const inner = y.slice(1, -1).map(([, angle], i) => {
        const [v, omega] = times(plus(y[i + 2], y[i], -1), 1 / (2 * FINE))
        return {v, omega, s: Math.sin(angle), c: Math.cos(angle)}
    })
    const change = (f: Vector) => Array.from({length: Math.floor((f.length - 1) / span)}, (_, i) => f[(i + 1) * span] - f[i * span])
    const total = (steps: Vector) => {
        let sum = 0
        return [0, ...steps.map((v) => sum += v)]
    }
    const fall = inner.map(({v, omega, s}) => (GRAVITY - v * omega) * s)
    const area = total(fall.slice(1).map((f, i) => FINE * (f + fall[i]) / 2))
    const impulse = total(u.slice(1, -1).map((push) => FINE * push))
    const [dv, dw] = [change(inner.map((m) => m.v)), change(inner.map((m) => m.omega * m.c))]
    const [mass, moment] = leastSquares(dv.map((a, i) => [a, dw[i]]), change(impulse))
    const [length] = leastSquares(change(inner.map((m) => m.omega)).map((a) => [a]), plus(change(area), change(inner.map((m) => m.v * m.c)), -1))
    return [mass - moment / length, moment / length, length]
}

// Singular values of the ARX regressor with columns of unit length, for two lags.
export const conditioning = ({y, u}: Run): Vector => {
    const columns = transpose(regressors(y, u, 2, 2).rows)
    return svd(transpose(columns.map((c) => times(c, 1 / (norm(c) || 1))))).sizes
}
