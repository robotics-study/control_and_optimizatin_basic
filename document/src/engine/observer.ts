import {add, apply, diag, eye, Matrix, multiply, plus, solveMany, transpose, Vector} from "./linalg"
import {linearise, lqr} from "./lqr"
import {Noise} from "./noise"
import {cartpole, rk4} from "./plants"

export const PERIOD = 0.02
export const LIMIT = 20                     // N
export const SENSOR = [0.002, 0.005]               // standard deviations of the measured p (m) and theta (rad)
const COST = [1, 10, 0.1, 0.1]
const EFFORT = [[0.05]]

// The cart-pole at the upright state. The first two states are measured.
export const model = (): [Matrix, Matrix] => linearise(cartpole, [0, 0, 0, 0], [0], PERIOD)

const parts = (a: Matrix) => {
    const n = a.length / 2
    const cut = (row: number, col: number) => a.slice(row, row + n).map((r) => r.slice(col, col + n))
    return [cut(0, 0), cut(0, n), cut(n, 0), cut(n, n)]
}

// B inv(A)
const divide = (b: Matrix, a: Matrix): Matrix => transpose(solveMany(transpose(a), transpose(b)))

// Gain L that places every eigenvalue of A - L [I 0] at the given value.
export const fullOrder = (a: Matrix, pole: number): Matrix => {
    const [a11, a12, a21, a22] = parts(a)
    const turned = divide(multiply(a12, a22), a12)
    const rest = add(turned, eye(a11.length, -pole))
    return [...add(add(a11, turned), eye(a11.length, -2 * pole)), ...add(a21, solveMany(a12, multiply(rest, rest)))]
}

// Gain N that places every eigenvalue of A22 - N A12 at the given value.
export const reducedOrder = (a: Matrix, pole: number): Matrix => {
    const [, a12, , a22] = parts(a)
    return divide(add(a22, eye(a22.length, -pole)), a12)
}

export type Source = "state" | "full" | "reduced"

export interface Setup {
    source: Source      // what the feedback uses
    speed: number       // 1/s, the observer error decays like exp(-speed t)
    noise: number       // factor on SENSOR
    load: number        // N, constant force on the cart that the model does not contain
    integral: boolean
}

// LQR gain on the state and, if wanted, on the sum of the measured position.
export const feedback = (a: Matrix, b: Matrix, integral: boolean): Vector => {
    if (!integral) return [...lqr(a, b, diag(COST), EFFORT).K[0], 0]
    const wide = [...a.map((row) => [...row, 0]), [PERIOD, 0, 0, 0, 1]]
    return lqr(wide, [...b, [0]], diag([...COST, 1]), EFFORT).K[0]
}

// Nonlinear closed loop. The estimate starts at zero. It ends when the pole lies flat.
export const simulate = (setup: Setup, start: Vector, steps: number, seed = 1) => {
    const [a, b] = model()
    const gain = feedback(a, b, setup.integral)
    const pole = Math.exp(-setup.speed * PERIOD)
    const [full, reduced] = [fullOrder(a, pole), reducedOrder(a, pole)]
    const stream = new Noise(seed)
    let [guess, inner, total] = [[0, 0, 0, 0], [0, 0], 0]
    const xs = [start]
    const estimates: Vector[] = []
    const us: number[] = []
    for (let k = 0; k <= steps; k++) {
        const x = xs[k]
        const y = plus(x.slice(0, 2), stream.gaussians(SENSOR), setup.noise)
        if (setup.source === "state") guess = x
        if (setup.source === "reduced") {
            const direct = apply(reduced, y)
            if (k === 0) inner = direct.map((v) => -v)
            guess = [...y, ...plus(inner, direct)]
        }
        estimates.push(guess)
        if (k === steps || Math.abs(x[1]) > Math.PI / 2) break
        const wanted = -gain.slice(0, 4).reduce((sum, v, i) => sum + v * guess[i], 0) - gain[4] * total
        const u = Math.min(Math.max(wanted, -LIMIT), LIMIT)
        if (u === wanted) total += PERIOD * y[0]        // no accumulation while the force is limited
        us.push(u)
        // Model prediction, corrected by the measured output or by the measured change of it.
        const moved = plus(apply(a, guess), apply(b, [u]))
        inner = plus(moved.slice(2), apply(reduced, moved.slice(0, 2)), -1)
        guess = plus(moved, apply(full, plus(y, guess, -1)))
        xs.push(rk4(cartpole, x, [u + setup.load], PERIOD))
    }
    return {xs, estimates, us}
}
