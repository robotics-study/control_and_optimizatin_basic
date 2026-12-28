import {add, apply, eye, Matrix, multiply, plus, times, Vector, zeros} from "./linalg"
import {cartpole, jacobians} from "./plants"

const TERMS = 13        // for a norm of at most 1/2 the remainder of the series is below 1e-15

// I + M + M^2/2! + ... up to the power terms.
export const series = (m: Matrix, terms: number): Matrix => {
    let total = eye(m.length)
    let term = total
    for (let k = 1; k <= terms; k++) {
        term = multiply(term, m).map((row) => times(row, 1 / k))
        total = add(total, term)
    }
    return total
}

// Matrix exponential by scaling and squaring: exp(M) = exp(M / 2^s)^(2^s).
export const expm = (m: Matrix): Matrix => {
    const size = Math.max(...m.map((row) => row.reduce((sum, v) => sum + Math.abs(v), 0)))
    if (!Number.isFinite(size)) throw new Error("the matrix has entries that are not finite")
    const squarings = size ? Math.max(0, Math.ceil(Math.log2(size)) + 1) : 0
    let power = series(m.map((row) => times(row, 2 ** -squarings)), TERMS)
    for (let k = 0; k < squarings; k++) power = multiply(power, power)
    return power
}

// [[A, B], [0, 0]] dt, the matrix of the state extended by a constant input.
export const held = (a: Matrix, b: Matrix, dt: number): Matrix => {
    const inputs = b[0].length
    return [...a.map((row, i) => times([...row, ...b[i]], dt)), ...zeros(inputs, a.length + inputs)]
}

const split = (m: Matrix, n: number): [Matrix, Matrix] => {
    const top = m.slice(0, n)
    return [top.map((row) => row.slice(0, n)), top.map((row) => row.slice(n))]
}

// Exact Ad and Bd for an input held over dt (zero-order hold).
export const discretise = (a: Matrix, b: Matrix, dt: number): [Matrix, Matrix] => split(expm(held(a, b, dt)), a.length)

// Ad and Bd of the explicit Euler method (order 1) or the classical RK4 method (order 4).
export const truncated = (a: Matrix, b: Matrix, dt: number, order: number): [Matrix, Matrix] => split(series(held(a, b, dt), order), a.length)

// States x_0 .. x_N of the discrete-time model.
export const rollout = (ad: Matrix, bd: Matrix, x: Vector, us: Vector[]): Vector[] => {
    const xs = [x]
    for (const u of us) xs.push(plus(apply(ad, xs[xs.length - 1]), apply(bd, u)))
    return xs
}

// Cart-pole linearised at the upright or at the hanging equilibrium point.
export const cart = (upright: boolean): [Matrix, Matrix] => jacobians(cartpole, [0, upright ? 0 : Math.PI, 0, 0], [0])
