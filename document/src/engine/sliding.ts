import {Vector} from "./linalg"
import {GRAVITY, pendulum, rk4} from "./plants"

const FINEST = 5e-4             // s, largest integration step
const RATE = Math.PI            // rad/s, angular frequency of the disturbance

export type Law = "sign" | "layer" | "twisting"

export interface Setting {
    law: Law
    period: number              // s, sampling period of the controller
    gain: number                // N m, amplitude of the switching torque and assumed bound on the load
    layer: number               // rad/s, half-width of the boundary layer
    slope: number               // 1/s, decay rate on the sliding surface
    load: number                // N m, amplitude of the disturbance
    lag: number                 // s, time constant of a motor that the controller does not know
}

export const SETTING: Setting = {law: "sign", period: 0.005, gain: 5, layer: 0.5, slope: 3, load: 3, lag: 0}

export const surface = (slope: number, [theta, omega]: Vector): number => omega + slope * theta

// Torque and the next value of the integral of super-twisting.
export const torque = (c: Setting, x: Vector, z: number): [number, number] => {
    const s = surface(c.slope, x)
    const known = -GRAVITY * Math.sin(x[0]) - c.slope * x[1]
    if (c.law === "sign") return [known - c.gain * Math.sign(s), z]
    if (c.law === "layer") return [known - c.gain * Math.min(Math.max(s / c.layer, -1), 1), z]
    const limit = RATE * c.gain         // slope of a disturbance whose amplitude is the gain
    return [known - 2 * Math.sqrt(limit * Math.abs(s)) * Math.sign(s) + z, z - 2 * limit * Math.sign(s) * c.period]
}

export const disturbance = (c: Setting, time: number): number => c.load * Math.sin(RATE * time)

// States and torques at the sampling instants. The torque is held over a period.
export const simulate = (c: Setting, start: Vector, seconds: number): {xs: Vector[]; us: number[]} => {
    const parts = Math.ceil(c.period / FINEST - 1e-9)
    const h = c.period / parts
    const keep = c.lag ? Math.exp(-h / c.lag) : 0
    let [x, motor, z] = [start, 0, 0]
    const xs = [x]
    const us: number[] = []
    for (let k = 0; k < Math.round(seconds / c.period); k++) {
        const [u, next] = torque(c, x, z)
        z = next
        us.push(u)
        for (let i = 0; i < parts; i++) {
            motor = u + keep * (motor - u)
            x = rk4(pendulum, x, [motor + disturbance(c, (k * parts + i + 0.5) * h)], h)
        }
        xs.push(x)
    }
    return {xs, us}
}

export interface Summary {
    angle: number               // largest |theta|
    surface: number             // largest |s|
    switching: number           // sum of |u[k+1] - u[k]| per second
}

// Values over the last seconds of a simulation.
export const summary = (c: Setting, xs: Vector[], us: number[], seconds: number): Summary => {
    const n = Math.round(seconds / c.period)
    const [late, torques] = [xs.slice(-n), us.slice(-n)]
    const change = torques.slice(1).reduce((sum, u, k) => sum + Math.abs(u - torques[k]), 0) / seconds
    const most = (f: (x: Vector) => number) => late.reduce((m, x) => Math.max(m, Math.abs(f(x))), 0)
    return {angle: most((x) => x[0]), surface: most((x) => surface(c.slope, x)), switching: change}
}
