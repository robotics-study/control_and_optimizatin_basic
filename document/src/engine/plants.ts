import {Matrix, plus, times, transpose, Vector} from "./linalg"

export const GRAVITY = 9.81
export const [CART, POLE, LENGTH] = [1, 0.2, 0.6]       // kg, kg, m

export type Dynamics = (x: Vector, u: Vector) => Vector

// State (p, theta, v, omega). theta = 0 is upright and the pole tip is at p + L sin(theta).
export const cartPole = (cart: number, pole: number, length: number): Dynamics => ([, theta, v, omega], [force]) => {
    const [s, c, total] = [Math.sin(theta), Math.cos(theta), cart + pole]
    const push = (force + pole * length * omega ** 2 * s) / total
    const alpha = (GRAVITY * s - c * push) / (length * (1 - pole * c ** 2 / total))
    return [v, omega, push - pole * length * alpha * c / total, alpha]
}

export const cartpole = cartPole(CART, POLE, LENGTH)

export const [FRAME, INERTIA, ARM] = [1, 0.01, 0.2]     // planar multirotor: kg, kg m^2, m

// Planar multirotor with the state (x, z, theta, vx, vz, omega) and the thrusts (rear, front).
// z points up. A positive pitch theta tilts the thrust towards positive x.
export const multirotor = (mass: number, inertia = INERTIA, arm = ARM): Dynamics => ([, , theta, vx, vz, omega], [rear, front]) => {
    const total = (rear + front) / mass
    return [vx, vz, omega, total * Math.sin(theta), total * Math.cos(theta) - GRAVITY, arm * (rear - front) / inertia]
}
export const planarMultirotor = multirotor(FRAME)

// State (theta, omega) of a pendulum with unit mass and length. theta = 0 is upright.
export const pendulum: Dynamics = ([theta, omega], [torque]) => [omega, GRAVITY * Math.sin(theta) + torque]

// State (position, velocity) of a unit mass pushed by a force.
export const doubleIntegrator: Dynamics = ([, velocity], [force]) => [velocity, force]

// One Runge-Kutta step with the input held constant.
export const rk4 = (f: Dynamics, x: Vector, u: Vector, dt: number): Vector => {
    const k1 = f(x, u)
    const k2 = f(plus(x, k1, dt / 2), u)
    const k3 = f(plus(x, k2, dt / 2), u)
    const k4 = f(plus(x, k3, dt), u)
    return x.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
}

// df/dx and df/du by central differences.
export const jacobians = (f: Dynamics, x: Vector, u: Vector, eps = 1e-5): [Matrix, Matrix] => {
    const nudge = (v: Vector, i: number, by: number) => v.map((e, j) => (i === j ? e + by : e))
    const slope = (high: Vector, low: Vector) => times(plus(high, low, -1), 1 / (2 * eps))
    return [
        transpose(x.map((_, i) => slope(f(nudge(x, i, eps), u), f(nudge(x, i, -eps), u)))),
        transpose(u.map((_, i) => slope(f(x, nudge(u, i, eps)), f(x, nudge(u, i, -eps))))),
    ]
}
