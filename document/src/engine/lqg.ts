import {add, apply, diag, eye, Matrix, multiply, norm, plus, solveMany, times, transpose, Vector} from "./linalg"
import {steady} from "./kalman"
import {cart} from "./linear"
import {lqr} from "./lqr"
import {crossings, GRID} from "./margins"
import {Noise} from "./noise"
import {LIMIT} from "./observer"
import {cartpole, LENGTH, rk4} from "./plants"
import {Complex, evaluate, over, times as product} from "./poles"
import {leastSquares} from "./regression"
import {Q, R} from "./scenarios"

export const STEP = 0.004                       // s, integration step of plant and filter
const DRIFT = diag([0, 0, 5e-3, 2e-2])          // intensity of the disturbance: m2/s3 and rad2/s3

export type SensorName = "cart" | "tip" | "both"

interface Sensor {
    c: Matrix                       // linearized at the upright state
    read: (x: Vector) => Vector
    v: Vector                       // intensity of the measurement noise of every output
}

export const SENSORS: Record<SensorName, Sensor> = {
    cart: {c: [[1, 0, 0, 0]], read: ([p]) => [p], v: [8e-8]},
    tip: {c: [[1, LENGTH, 0, 0]], read: ([p, theta]) => [p + LENGTH * Math.sin(theta)], v: [8e-8]},
    both: {c: [[1, 0, 0, 0], [0, 1, 0, 0]], read: ([p, theta]) => [p, theta], v: [8e-8, 5e-7]},
}

const trace = (a: Matrix): number => a.reduce((sum, row, i) => sum + row[i], 0)
const scaled = (a: Matrix, by: number): Matrix => a.map((row) => times(row, by))

// Least average cost per step of discrete-time LQG: with a known state, and what is added.
export const averageCost = (a: Matrix, b: Matrix, c: Matrix, q: Matrix, r: Matrix, w: Matrix, v: Matrix): [number, number] => {
    const best = lqr(a, b, q, r)
    const {gain, P} = steady(a, c, w, v)
    const after = add(P, multiply(multiply(gain, c), P), -1)
    const s = add(r, multiply(multiply(transpose(b), best.P), b))
    return [trace(multiply(best.P, w)), trace(multiply(multiply(multiply(transpose(best.K), s), best.K), after))]
}

// Gain K and stabilizing P of A'P + PA - PB inv(R) B'P + Q = 0.
// The Newton iteration H <- (H + inv(H)) / 2 tends to the matrix sign of the Hamiltonian. Its
// stable subspace, the span of [I, P], is the null space of sign(H) + I.
export const care = (a: Matrix, b: Matrix, q: Matrix, r: Matrix): {K: Matrix; P: Matrix} => {
    const n = a.length
    const largest = (m: Matrix) => Math.max(...m.flat().map(Math.abs))
    const push = multiply(b, solveMany(r, transpose(b)))
    let h = [...a.map((row, i) => [...row, ...times(push[i], -1)]), ...transpose(a).map((row, i) => [...times(q[i], -1), ...times(row, -1)])]
    for (let round = 0; ; round++) {
        if (round === 60) throw new Error("no stabilizing solution: the Hamiltonian has imaginary eigenvalues")
        const inverse = solveMany(h, eye(2 * n))
        const scale = Math.sqrt(norm(inverse.flat()) / norm(h.flat()))      // tends to one
        const next = scaled(add(scaled(h, scale), inverse, 1 / scale), 0.5)
        const change = largest(add(next, h, -1))
        h = next
        if (change <= 1e-9 * largest(h)) break
    }
    const shifted = add(h, eye(2 * n))
    const left = [...h.slice(0, n).map((row) => row.slice(n)), ...shifted.slice(n).map((row) => row.slice(n))]
    const right = [...shifted.slice(0, n), ...h.slice(n)].map((row) => times(row.slice(0, n), -1))
    const p = transpose(transpose(right).map((column) => leastSquares(left, column)))
    const P = scaled(add(p, transpose(p)), 0.5)
    return {K: solveMany(r, multiply(transpose(b), P)), P}
}

// Gain L of the stationary continuous-time Kalman filter: the dual regulator.
export const filterGain = (a: Matrix, c: Matrix, w: Matrix, v: Matrix): Matrix => transpose(care(transpose(a), transpose(c), w, v).K)

// Numerators and denominator of C inv(sI - A) B, highest power first (Faddeev-LeVerrier).
export const transfer = (a: Matrix, b: Matrix, c: Matrix): {top: Vector[][]; bottom: Vector} => {
    const n = a.length
    const powers: Matrix[] = []
    const bottom = [1]
    let m = eye(n)
    for (let k = 1; k <= n; k++) {
        powers.push(multiply(multiply(c, m), b))
        const am = multiply(a, m)
        bottom.push(-trace(am) / k)
        m = add(am, eye(n), bottom[k])
    }
    return {top: c.map((_, i) => b[0].map((__, j) => powers.map((p) => p[i][j]))), bottom}
}

export interface Design {
    a: Matrix
    b: Matrix
    c: Matrix
    k: Matrix               // feedback gain
    l: Matrix | null        // filter gain, or null if the state itself is measured
}

export type Response = (w: number) => Complex

// Loop transfer function at the plant input, L(jw).
export const loop = ({a, b, c, k, l}: Design): Response => {
    if (!l) {
        const {top, bottom} = transfer(a, b, k)
        return (w) => over(evaluate(top[0][0], [0, w]), evaluate(bottom, [0, w]))
    }
    const plant = transfer(a, b, c)
    const inner = transfer(add(add(a, multiply(b, k), -1), multiply(l, c), -1), l, k)
    return (w) => {
        const total = c.reduce<Complex>((sum, _, i) => {
            const [re, im] = product(evaluate(inner.top[0][i], [0, w]), evaluate(plant.top[i][0], [0, w]))
            return [sum[0] + re, sum[1] + im]
        }, [0, 0])
        return over(total, product(evaluate(inner.bottom, [0, w]), evaluate(plant.bottom, [0, w])))
    }
}

// How far a stable loop is from instability.
export interface Spare {
    distance: number        // smallest |1 + L|
    lower: number           // factors on the plant input for which the loop stays stable
    upper: number
    phase: number           // radians, in either direction
    delay: number           // s
}

export const spare = (at: Response): Spare => {
    const turn = 2 * Math.PI
    // The real axis is crossed left of the origin at -1/g if the factor g ends stability.
    // L is also real at zero frequency, where a pole at the origin would divide by zero.
    const gains = [1e-9, ...crossings((w) => at(w)[1])].map((w) => at(w)[0]).filter((v) => v < 0).map((v) => -1 / v)
    const unit = crossings((w) => Math.hypot(...at(w)) - 1)
    const left = unit.map((w) => {
        const [re, im] = at(w)
        return (Math.PI + Math.atan2(im, re)) % turn
    })
    return {
        distance: Math.min(...GRID.map((w) => {
            const [re, im] = at(w)
            return Math.hypot(1 + re, im)
        })),
        lower: Math.max(0, ...gains.filter((g) => g < 1)), upper: Math.min(Infinity, ...gains.filter((g) => g > 1)),
        phase: Math.min(...left.map((v) => Math.min(v, turn - v))), delay: Math.min(...left.map((v, i) => v / unit[i])),
    }
}

// LQR of the upright cart-pole, with a filter for the sensor unless the state is measured.
// recovery is the intensity of the additional noise at the plant input that the filter assumes.
export const design = (sensor: SensorName | null, recovery = 0): Design => {
    const [a, b] = cart(true)
    const k = care(a, b, diag(Q), [[R]]).K
    if (!sensor) return {a, b, c: eye(4), k, l: null}
    const {c, v} = SENSORS[sensor]
    return {a, b, c, k, l: filterGain(a, c, add(DRIFT, multiply(b, transpose(b)), recovery), diag(v))}
}

// Nonlinear cart-pole from the angle start with a filter that starts at zero.
// The plant receives factor times the commanded force. It ends when the pole lies flat.
export const simulate = ({a, b, c, k, l}: Design, sensor: SensorName, factor: number, noise: number, start: number, steps: number, seed = 1) => {
    const {read, v} = SENSORS[sensor]
    const stream = new Noise(seed)
    const deviation = v.map((e) => noise * Math.sqrt(e / STEP))
    let z = [0, start, 0, 0, 0, 0, 0, 0]
    const xs = [z.slice(0, 4)]
    const us: number[] = []         // commanded force
    const command = (now: Vector) => {
        const [u] = apply(k, l ? now.slice(4) : now.slice(0, 4))
        return Math.min(Math.max(-u, -LIMIT), LIMIT)
    }
    const moved = (now: Vector, error: Vector): Vector => {
        const u = command(now)
        const [x, guess] = [now.slice(0, 4), now.slice(4)]
        const plant = cartpole(x, [factor * u])
        if (!l) return [...plant, 0, 0, 0, 0]
        const gap = plus(plus(read(x), error), apply(c, guess), -1)
        return [...plant, ...plus(plus(apply(a, guess), apply(b, [u])), apply(l, gap))]
    }
    for (let n = 0; n < steps; n++) {
        const error = stream.gaussians(deviation)
        us.push(command(z))
        z = rk4(moved, z, error, STEP)
        xs.push(z.slice(0, 4))
        if (Math.abs(z[1]) > Math.PI / 2) break
    }
    return {xs, us}
}
