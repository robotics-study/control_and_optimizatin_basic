import {apply, applyTransposed, dot, largest, Matrix, norm, plus, solve, times, Vector} from "./linalg"
import {GRAVITY, rk4} from "./plants"

type Signal = (t: number) => number
export type Path = "hold" | "sweep"

// States after every step of dt. It ends early when a component exceeds 1e6.
const integrate = (f: (z: Vector, t: number) => Vector, start: Vector, seconds: number, dt: number): Vector[] => {
    // Time is integrated as an additional state, so f sees it at the stages of the step.
    let z = [...start, 0]
    const rows = [start]
    for (let k = 0; k < Math.round(seconds / dt); k++) {
        z = rk4((v) => [...f(v.slice(0, -1), v[v.length - 1]), 1], z, [], dt)
        rows.push(z.slice(0, -1))
        if (largest(rows[k + 1]) > 1e6) break
    }
    return rows
}

// Rows (x, x_m, k_x, k_r) for x' = a x + b u, u = k_x x + k_r r, x_m' = -2 x_m + 2 r.
export const referenceModel = (a: number, b: number, reference: Signal, rate: number, seconds: number): Vector[] => {
    const side = Math.sign(b)
    return integrate(([x, model, kx, kr], t) => {
        const [r, e] = [reference(t), x - model]
        return [a * x + b * (kx * x + kr * r), 2 * (r - model), -rate * side * e * x, -rate * side * e * r]
    }, [0, 0, 0, 0], seconds, 0.01)
}

// Rows (x, k, ..) for x' = a x + u + d, u = -k x, k' = rate (x^2 - leak k), from x = 1. A positive lag
// passes u through two first-order filters that the design does not know.
export const regulator = (a: number, disturbance: number, rate: number, leak: number, seconds: number, lag = 0): Vector[] =>
    integrate(([x, k, first, second]) => {
        const push = lag ? second : -k * x
        const slow = lag ? [(-k * x - first) / lag, (first - second) / lag] : [0, 0]
        return [a * x + push + disturbance, rate * (x ** 2 - leak * k), ...slow]
    }, [1, 0, 0, 0], seconds, 0.005)

// Rows (x, x_hat, theta_hat, u) of L1 adaptive control for x' = -2x + u + theta x.
export const l1Controller = (theta: number, reference: Signal, rate: number, bandwidth: number, seconds: number): Vector[] =>
    integrate(([x, guess, estimate, u], t) => [
        -2 * x + u + theta * x,
        -2 * guess + u + estimate * x,
        -rate * (guess - x) * x,
        -bandwidth * (u + estimate * x - 2 * reference(t)),
    ], [0, 0, 0, 0], seconds, Math.min(0.01, 0.5 / Math.sqrt(rate)))

// Rows (x, u) for the limit of the L1 controller for an infinite adaptation rate.
export const piController = (theta: number, reference: Signal, bandwidth: number, seconds: number): Vector[] =>
    integrate(([x, area], t) => [(theta - 2) * x - bandwidth * (x + area), 2 * (x - reference(t))], [0, 0], seconds, 0.01)
        .map(([x, area]) => [x, -bandwidth * (x + area)])

// L1 norm of s / ((s + 2)(s + bandwidth)), the integral of its absolute impulse response.
export const filterNorm = (bandwidth: number): number => {
    // The step response starts and ends at zero with one extremum: the norm is twice its height.
    const peak = Math.log(bandwidth / 2) / (bandwidth - 2)
    return 2 * (Math.exp(-2 * peak) - Math.exp(-bandwidth * peak)) / (bandwidth - 2)
}

export const [UPPER, LOWER] = [0.5, 0.4]        // m, lengths of the links
const [ELBOW, HAND] = [2, 0.5]                  // kg, known masses at the elbow and at the hand
export const FRICTION = [1.5, 0.8]              // N m s/rad, unknown to the controller
const [STIFF, DAMP] = [4, [8, 4]]               // 1/s, and N m s/rad
export const PICKUP = 4                         // s
export const DT = 0.01

// M, C and g of a planar arm with point masses. q[0] is measured from the horizontal.
export const matrices = (q: Vector, dq: Vector, elbow: number, hand: number): {m: Matrix; c: Matrix; g: Vector} => {
    const both = LOWER * Math.cos(q[0] + q[1])
    const mixed = hand * UPPER * LOWER * Math.cos(q[1])
    const side = hand * UPPER * LOWER * Math.sin(q[1])
    const m22 = hand * LOWER ** 2
    return {
        m: [[(elbow + hand) * UPPER ** 2 + m22 + 2 * mixed, m22 + mixed], [m22 + mixed, m22]],
        c: [[-side * dq[1], -side * (dq[0] + dq[1])], [side * dq[0], 0]],
        g: [GRAVITY * ((elbow + hand) * UPPER * Math.cos(q[0]) + hand * both), GRAVITY * hand * both],
    }
}

// Y with Y (payload, d1, d2) = M dv + C v + g + diag(d) v for the unknown part.
export const regressor = (q: Vector, dq: Vector, v: Vector, dv: Vector): Matrix => {
    const {m, c, g} = matrices(q, dq, 0, 1)
    const load = [0, 1].map((i) => dot(m[i], dv) + dot(c[i], v) + g[i])
    return [[load[0], v[0], 0], [load[1], 0, v[1]]]
}

const REST = [0.6, 0.9]
const [SIZE, RATE]: Matrix[] = [[[0.4, 0.2], [0.5, 0.25]], [[1, 2.3], [1.4, 3.1]]]

// Desired angles with their first and second derivatives.
export const target = (path: Path, t: number): [Vector, Vector, Vector] => {
    if (path === "hold") return [REST, [0, 0], [0, 0]]
    const sum = (term: (size: number, w: number) => number) => SIZE.map((row, i) => row.reduce((total, size, j) => total + term(size, RATE[i][j]), 0))
    return [
        plus(REST, sum((size, w) => size * Math.sin(w * t))), sum((size, w) => size * w * Math.cos(w * t)),
        sum((size, w) => -size * w ** 2 * Math.sin(w * t)),
    ]
}

// Rows (q, dq, estimates) of the Slotine-Li controller. The payload is attached at PICKUP. rate 0 keeps
// the estimates at zero. shake is the amplitude of a disturbance torque.
export const pickUp = (path: Path, payload: number, rate: number, leak: number, shake: number, seconds: number): Vector[] => {
    const [want, dwant] = target(path, 0)
    return integrate((z, t) => {
        const [q, dq, guess] = [z.slice(0, 2), z.slice(2, 4), z.slice(4)]
        const [aim, daim, ddaim] = target(path, t)
        const v = plus(daim, plus(q, aim, -1), -STIFF)
        const dv = plus(ddaim, plus(dq, daim, -1), -STIFF)
        const s = plus(dq, v, -1)
        const known = matrices(q, dq, ELBOW, HAND)
        const y = regressor(q, dq, v, dv)
        const torque = [0, 1].map((i) => dot(known.m[i], dv) + dot(known.c[i], v) + known.g[i] + dot(y[i], guess) - DAMP[i] * s[i])
        const plant = matrices(q, dq, ELBOW, HAND + (t >= PICKUP ? payload : 0))
        const drag = apply(plant.c, dq)
        const noise = [7, 11].map((w) => shake * Math.sin(w * t))
        const ddq = solve(plant.m, torque.map((u, i) => u + noise[i] - drag[i] - plant.g[i] - FRICTION[i] * dq[i]))
        return [...dq, ...ddq, ...times(plus(applyTransposed(y, s, 3), guess, leak), -rate)]
    }, [...want, ...dwant, 0, 0, 0], seconds, DT)
}

// Length of the vector of the two angle errors at every sample.
export const trackingError = (rows: Vector[], path: Path): Vector => rows.map((z, k) => norm(plus(z.slice(0, 2), target(path, k * DT)[0], -1)))
