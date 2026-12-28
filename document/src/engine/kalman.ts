import {add, apply, diag, dot, eye, Matrix, multiply, plus, solve, solveMany, transpose, Vector} from "./linalg"
import {lqr} from "./lqr"
import {Noise} from "./noise"
import {cartpole, Dynamics, jacobians, rk4} from "./plants"

export const PERIOD = 0.02
export const POSITION = [[1, 0, 0, 0]]      // only p is measured
export const SENSOR = 0.005                 // m, standard deviation of the measured position
export const KICK = [0, 0, 0.01, 0.02]      // standard deviations of the disturbance per period

// Gaussian distribution of the state.
export interface Belief {
    x: Vector
    P: Matrix
}

const around = (a: Matrix, p: Matrix): Matrix => multiply(multiply(a, p), transpose(a))

// Belief one period later. moved is the propagated mean and a the Jacobian at the mean.
export const predict = ({P}: Belief, moved: Vector, a: Matrix, w: Matrix): Belief => {
    const p = add(around(a, P), w)
    return {x: moved, P: add(p, transpose(p)).map((row) => row.map((v) => v / 2))}
}

// Condition on y = c x + noise. ratio is the normalised innovation squared.
export const update = ({x, P}: Belief, c: Matrix, v: Matrix, y: Vector): {belief: Belief; ratio: number} => {
    const s = add(around(c, P), v)
    const gain = transpose(solveMany(s, multiply(c, P)))
    const innovation = plus(y, apply(c, x), -1)
    const keep = add(eye(x.length), multiply(gain, c), -1)
    // The Joseph form is a sum of positive semidefinite matrices for every gain.
    const p = add(around(keep, P), around(gain, v))
    return {belief: {x: plus(x, apply(gain, innovation)), P: p}, ratio: dot(innovation, solve(s, innovation))}
}

// Constant gain and predicted covariance: the LQR problem of the transposed system.
export const steady = (a: Matrix, c: Matrix, w: Matrix, v: Matrix): {gain: Matrix; P: Matrix} => {
    const {P} = lqr(transpose(a), transpose(c), w, v)
    return {gain: transpose(solveMany(add(around(c, P), v), multiply(c, P))), P}
}

export const step: Dynamics = (x, u) => rk4(cartpole, x, u, PERIOD)

// Extended Kalman filter for a measured position. ys[k + 1] follows the input us[k].
export const extended = (f: Dynamics, first: Belief, us: Vector[], ys: Vector[], w: Matrix, v: Matrix) => {
    const out = [update(first, POSITION, v, ys[0])]
    us.forEach((u, k) => {
        const {belief} = out[k]
        const [a] = jacobians(f, belief.x, u)
        out.push(update(predict(belief, f(belief.x, u), a, w), POSITION, v, ys[k + 1]))
    })
    return {beliefs: out.map((o) => o.belief), ratios: out.map((o) => o.ratio)}
}

export interface Fall {
    start: number       // angle at which the pole is released
    error: number       // error of the first estimate of the angle
    doubt: number       // standard deviation that the filter assumes for that error
    inflation: number   // factor on the assumed standard deviations of the disturbance
}

// The pole falls while the cart rolls freely.
export const swing = ({start, error, doubt, inflation}: Fall, steps: number, seed: number) => {
    const stream = new Noise(seed)
    const xs: Vector[] = [[0, start, 0, 0]]
    const us = Array.from({length: steps}, () => [0])
    const ys: Vector[] = []
    for (let k = 0; k <= steps; k++) {
        ys.push([xs[k][0] + SENSOR * stream.gaussian()])
        if (k < steps) xs.push(plus(step(xs[k], us[k]), stream.gaussians(KICK)))
    }
    const first = {x: plus(xs[0], [0, error, 0, 0]), P: diag([0.01, doubt, 0.02, 0.1].map((s) => s ** 2))}
    const w = diag(KICK.map((s) => (inflation * s) ** 2))
    return {xs, ...extended(step, first, us, ys, w, [[SENSOR ** 2]])}
}

// Estimated minus true angle, on (-pi, pi].
export const angleError = (xs: Vector[], beliefs: Belief[]): Vector => xs.map((x, k) => {
    const turn = 2 * Math.PI
    const rest = (Math.PI - (beliefs[k].x[1] - x[1])) % turn
    return Math.PI - (rest < 0 ? rest + turn : rest)
})
