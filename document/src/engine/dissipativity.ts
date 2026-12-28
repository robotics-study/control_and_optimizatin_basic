import {Vector} from "./linalg"
import {Noise} from "./noise"
import {Dynamics, GRAVITY, pendulum, rk4} from "./plants"
import {Feedback, torque} from "./stability"

export const DT = 0.01
const HOLD = 10             // steps for which a random torque is held

export type Kind = "constant" | "sine" | "noise" | "along"

// Kinetic energy, energy of the spring kp and potential energy relative to upright.
export const stored = ({kp}: Feedback, [theta, omega]: Vector): number => omega ** 2 / 2 + kp * theta ** 2 / 2 - GRAVITY * (1 - Math.cos(theta))

// |theta(t)| <= reach (exp(-rate t) w0 + (1 - exp(-rate t)) level / rate) for |w| <= level.
export interface Bound {
    cross: number           // factor of theta omega in V
    rate: number
    reach: number
}

// Bound from V with cross = kd / 2. It needs kp > g, kd > 0 and an unlimited torque.
export const bound = ({kp, kd}: Feedback): Bound => {
    const spare = kp - GRAVITY
    if (spare <= 0 || kd <= 0) throw new Error("the storage function needs kp > g and kd > 0")
    const e = kd / 2
    // Smallest eigenvalue of the pencil Q - rate P with Q = e diag(spare, 1) and 2V <= x'Px.
    const a = kp + e * e
    const b = e * (kp + 2 * e * e + spare)
    const c = e * e * spare
    return {cross: e, rate: 2 * c / (b + Math.sqrt(b * b - 4 * a * c)), reach: 1 / Math.sqrt(spare + e * e)}
}

// sqrt(2V) for V = stored energy + cross theta omega + cross kd theta^2 / 2.
export const size = ({cross}: Bound, k: Feedback, x: Vector): number => Math.sqrt(2 * (stored(k, x) + cross * x[0] * x[1] + cross * k.kd * x[0] ** 2 / 2))

export const angleBound = ({rate, reach}: Bound, first: number, level: number, time: number): number => {
    const fade = Math.exp(-rate * time)
    return reach * (fade * first + (1 - fade) * level / rate)
}

// Disturbance torque of every step. The kind "along" depends on the state instead.
export const torques = (kind: Exclude<Kind, "along">, level: number, steps: number, seed = 1): number[] => {
    if (kind === "constant") return new Array<number>(steps).fill(level)
    // The sine is near the resonance of the example kp = 20.
    if (kind === "sine") return Array.from({length: steps}, (_, n) => level * Math.sin(3.2 * n * DT))
    const stream = new Noise(seed)
    const held = Array.from({length: Math.floor(steps / HOLD) + 1}, () => level * (2 * stream.uniform() - 1))
    return Array.from({length: steps}, (_, n) => held[Math.floor(n / HOLD)])
}

// Rows (theta, omega, supplied energy, dissipated energy) and the disturbance torques.
export const simulate = (k: Feedback, kind: Kind, level: number, x: Vector, steps: number, seed = 1): {rows: Vector[]; ws: number[]} => {
    const motion: Dynamics = (z, [w]) => {
        const [u] = torque(k, z)
        return [...pendulum(z, [u + w]), z[1] * w, -z[1] * (u + k.kp * z[0])]
    }
    const given = kind === "along" ? null : torques(kind, level, steps, seed)
    const rows = [[...x, 0, 0]]
    const ws: number[] = []
    for (let n = 0; n < steps; n++) {
        // A torque in the direction of motion supplies the largest power at every instant.
        const w = given ? given[n] : rows[n][1] >= 0 ? level : -level
        ws.push(w)
        rows.push(rk4(motion, rows[n], [w], DT))
    }
    return {rows, ws}
}
