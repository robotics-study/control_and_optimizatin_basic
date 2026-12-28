import {diag, dot, Vector} from "./linalg"
import {linearise, lqr} from "./lqr"
import {CART, cartpole, GRAVITY, LENGTH, pendulum, POLE, rk4} from "./plants"
import {Q, R} from "./scenarios"

export const DT = 0.01
export const MODEL = 1      // kg, mass that the controller of the pendulum assumes

export type Output = "p" | "theta" | "lqr"

// Lie derivative of h along f by a central difference in the direction f(x).
export const lie = (h: (x: Vector) => number, f: (x: Vector) => Vector, eps = 1e-4) => (x: Vector): number => {
    const way = f(x)
    return (h(x.map((v, i) => v + eps * way[i])) - h(x.map((v, i) => v - eps * way[i]))) / (2 * eps)
}

// PD torque on a pendulum of the assumed mass, with or without cancellation of gravity.
export const torque = ([theta, omega]: Vector, target: number, kp: number, kd: number, cancel: boolean): number =>
    MODEL * (-kp * (theta - target) - kd * omega - (cancel ? GRAVITY * Math.sin(theta) : 0))

// Rows (theta, omega, torque) of a pendulum with a point mass, released at rest at start.
export const hold = (mass: number, target: number, kp: number, cancel: boolean, start: number, steps: number): Vector[] => {
    const kd = 2 * Math.sqrt(kp)        // critically damped if the model is exact
    const rows: Vector[] = []
    let x = [start, 0]
    for (let n = 0; n <= steps; n++) {
        const u = torque(x, target, kp, kd, cancel)
        rows.push([...x, u])
        x = rk4(pendulum, x, [u / mass], DT)
        if (Math.abs(x[0]) > Math.PI) break
    }
    return rows
}

// Resting angle nearest to upright that attracts from upright, for a |target| below pi.
export const resting = (mass: number, target: number, kp: number, cancel: boolean): number => {
    const ratio = MODEL / mass
    const side = target < 0 ? -1 : 1
    // Acceleration at rest away from upright. It is negative at pi.
    const outward = (angle: number) => side * (GRAVITY * (cancel ? 1 - ratio : 1) * Math.sin(angle) - ratio * kp * (angle - target))
    const grid = Array.from({length: 401}, (_, n) => side * Math.PI * n / 400)
    const first = grid.findIndex((angle, n) => n < 400 && outward(angle) >= 0 && outward(grid[n + 1]) < 0)
    let [low, high] = [grid[first], grid[first + 1]]
    for (let i = 0; i < 50; i++) {
        const middle = (low + high) / 2
        if (outward(middle) >= 0) low = middle
        else high = middle
    }
    return low
}

// Force that gives the output p or theta of the cart-pole the acceleration v.
export const force = ([, theta, , omega]: Vector, v: number, output: "p" | "theta"): number => {
    const [s, c] = [Math.sin(theta), Math.cos(theta)]
    const [push, alpha] = output === "p" ? [v, (GRAVITY * s - c * v) / LENGTH] : [(GRAVITY * s - LENGTH * v) / c, v]
    // Horizontal momentum balance of cart and pole for the two accelerations.
    return (CART + POLE) * push + POLE * LENGTH * (alpha * c - omega ** 2 * s)
}

// Coordinates of the internal dynamics for the output theta. The force acts on neither.
export const internal = ([p, theta, v, omega]: Vector): Vector => {
    const [s, c] = [Math.sin(theta), Math.cos(theta)]
    return [p + LENGTH * Math.log((1 + s) / c), v + LENGTH * omega / c]
}

// Cart-pole with a linearized output p or theta, or with LQR on the full state.
export const drive = (output: Output, start: Vector, kp: number, steps: number): {xs: Vector[]; us: number[]} => {
    const kd = 2 * Math.sqrt(kp)
    const [gain] = lqr(...linearise(cartpole, [0, 0, 0, 0], [0], DT), diag(Q), [[R]]).K
    const xs = [start]
    const us: number[] = []
    for (let n = 0; n < steps; n++) {
        const x = xs[n]
        const i = output === "p" ? 0 : 1
        const u = output === "lqr" ? -dot(gain, x) : force(x, -kp * x[i] - kd * x[i + 2], output)
        us.push(u)
        xs.push(rk4(cartpole, x, [u], DT))
        if (Math.abs(xs[n + 1][1]) > 1.4) break         // the pole has fallen
    }
    return {xs, us}
}
