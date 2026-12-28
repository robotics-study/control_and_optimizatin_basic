import {add, apply, eye, Matrix, multiply, Vector} from "./linalg"
import {discretise} from "./linear"
import {LAG, MASS} from "./pid"

export const STEP = 0.005       // integration step of the simulation in seconds

export type Complex = [number, number]

// u = Kp e + Ki (integral of e) - Kd v on a mass with motor lag, without saturation.
export interface Loop {
    kp: number
    ki: number
    kd: number
}

// Coefficients, highest power first, with all three gains multiplied by gain.
export const characteristic = ({kp, ki, kd}: Loop, gain = 1): Vector => {
    const full = [MASS * LAG, MASS, gain * kd, gain * kp, gain * ki]
    // Without an integral term the controller has no integrator, hence no root at zero.
    return ki ? full : full.slice(0, -1)
}

export const times = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c]
export const over = ([a, b]: Complex, [c, d]: Complex): Complex => {
    const size = c * c + d * d
    return [(a * c + b * d) / size, (b * c - a * d) / size]
}
export const evaluate = (coefficients: Vector, s: Complex): Complex => coefficients.reduce<Complex>((sum, c) => {
    const [re, im] = times(sum, s)
    return [re + c, im]
}, [0, 0])

// All roots at once by the Durand-Kerner iteration.
export const roots = (coefficients: Vector): Complex[] => {
    const monic = coefficients.map((c) => c / coefficients[0])
    const bound = 1 + Math.max(...monic.slice(1).map(Math.abs))
    const n = monic.length - 1
    let z = Array.from({length: n}, (_, i): Complex => {
        const angle = 2 * Math.PI * i / n + 0.4
        return [bound ** 0.5 * Math.cos(angle), bound ** 0.5 * Math.sin(angle)]
    })
    for (let round = 0; round < 500; round++) {
        let moved = 0
        z = z.map((own, i) => {
            const spread = z.reduce<Complex>((p, other, j) => (i === j ? p : times(p, [own[0] - other[0], own[1] - other[1]])), [1, 0])
            const [re, im] = over(evaluate(monic, own), spread)
            moved = Math.max(moved, Math.hypot(re, im))
            return [own[0] - re, own[1] - im]
        })
        if (moved < 1e-13 * bound) break
    }
    return z.sort((a, b) => a[0] - b[0] || a[1] - b[1])
}

// First column of the Routh array. Its sign changes count the roots with Re s > 0.
export const routh = (coefficients: Vector): Vector => {
    const rows = [0, 1].map((k) => coefficients.filter((_, i) => i % 2 === k))
    while (rows[1].length < rows[0].length) rows[1].push(0)
    for (let n = 2; n < coefficients.length; n++) {
        const [up, low] = rows.slice(-2)
        const pivot = low[0] || 1e-12       // the usual replacement of a zero pivot by a small number
        rows.push([...up.slice(1).map((v, j) => (pivot * v - up[0] * low[j + 1]) / pivot), 0])
    }
    return rows.map((row) => row[0])
}

export const signChanges = (column: Vector): number => column.filter((v, i) => i > 0 && v > 0 !== column[i - 1] > 0).length

// State (z, v, thrust deviation).
export const PLANT: [Matrix, Matrix] = [[[0, 1, 0], [0, 0, 1 / MASS], [0, 0, -1 / LAG]], [[0], [0], [1 / LAG]]]

// Closed-loop matrix from one sample to the next, with the input held in between.
export const sampled = ({kp, ki, kd}: Loop, period: number): Matrix => {
    const [a, b] = discretise(...PLANT, period)
    const closed = add(a, multiply(b, [[kp + ki * period, kd, 0]]), -1)
    return ki ? [...closed.map((row, i) => [...row, ...b[i]]), [-ki * period, 0, 0, 1]] : closed
}

// Characteristic polynomial by the Faddeev-LeVerrier recursion.
export const polynomial = (a: Matrix): Vector => {
    const out = [1]
    let m = eye(a.length)
    for (let k = 1; k <= a.length; k++) {
        const am = multiply(a, m)
        const c = -am.reduce((sum, row, i) => sum + row[i], 0) / k
        out.push(c)
        m = add(am, eye(a.length), c)
    }
    return out
}

// Largest eigenvalue magnitude. A sampled loop is stable if it is below one.
export const radius = (a: Matrix): number => Math.max(...roots(polynomial(a)).map(([re, im]) => Math.hypot(re, im)))

// Heights every STEP seconds after a unit step. The run ends once it leaves +-10 m.
export const respond = ({kp, ki, kd}: Loop, period: number, delay: number, seconds: number): Vector => {
    const [a, b] = discretise(...PLANT, STEP)
    const push = b.map(([v]) => v)
    const hold = Math.max(Math.round(period / STEP), 1)
    const queue = new Array<number>(Math.round(delay / STEP)).fill(0)
    let [x, integral, command] = [[0, 0, 0], 0, 0]
    const out = [0]
    for (let n = 0; n < Math.round(seconds / STEP); n++) {
        if (n % hold === 0) {
            const error = 1 - x[0]
            integral += ki * error * hold * STEP
            command = kp * error + integral - kd * x[1]
        }
        queue.push(command)
        const u = queue.shift() ?? 0
        x = apply(a, x).map((v, i) => v + push[i] * u)
        out.push(x[0])
        if (Math.abs(x[0]) > 10) break
    }
    return out
}
