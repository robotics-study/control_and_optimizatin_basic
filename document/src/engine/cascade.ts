import {Vector} from "./linalg"
import {Margins, marginsOf} from "./margins"
import {LAG, THRUST} from "./pid"
import {ARM, Dynamics, FRAME, GRAVITY, INERTIA, multirotor, rk4} from "./plants"
import {Complex, evaluate, over, routh, signChanges, times} from "./poles"

export const STEP = 0.005               // sampling period of both loops in seconds
export const DAMPING = 0.7              // damping ratio of the inner and of the outer loop
export const INTEGRAL = 0.3             // integral gain divided by the cube of the outer natural frequency
export const TILT = 0.8                 // largest commanded pitch in rad
export const [DISTANCE, MODEL] = [2, 3]                 // step in m, and the triple pole of the reference model in rad/s
export const PATH = {width: 1.5, height: 0.4, w: 1.5}   // half-width and half-height in m, frequency in rad/s

export type Kind = "step" | "model" | "path"

export interface Setting {
    outer: number       // natural frequency of the position loop in rad/s
    inner: number       // natural frequency of the attitude loop in rad/s
    forward: boolean    // feedforward of the reference acceleration
    integral: boolean
    wind: number        // constant horizontal force in N
    mass: number        // kg. The controller assumes FRAME.
}

// Position (x, z) relative to the hover point, with its first two derivatives.
export const reference = (kind: Kind, t: number): [Vector, Vector, Vector] => {
    if (kind === "step") return [[DISTANCE, 0], [0, 0], [0, 0]]
    if (kind === "model") {     // step response of 1 / (s / MODEL + 1)^3
        const a = MODEL * t
        const late = DISTANCE * Math.exp(-a)
        return [[DISTANCE - late * (1 + a + a * a / 2), 0], [late * MODEL * a * a / 2, 0], [late * MODEL ** 2 * (a - a * a / 2), 0]]
    }
    const {width, height, w} = PATH
    const [size, rates] = [[width, height], [w, 2 * w]]
    return [
        size.map((r, i) => r * Math.sin(rates[i] * t)), size.map((r, i) => r * rates[i] * Math.cos(rates[i] * t)),
        size.map((r, i) => -r * rates[i] ** 2 * Math.sin(rates[i] * t)),
    ]
}

// Proportional, integral and derivative gain of the position loop.
export const gains = (s: Setting): [number, number, number] => [s.outer ** 2, s.integral ? INTEGRAL * s.outer ** 3 : 0, 2 * DAMPING * s.outer]

// The multirotor with wind, extended by the thrusts of its two rotors behind the motor lag.
const lagged = (s: Setting): Dynamics => {
    const body = multirotor(s.mass)
    return (x, u) => {
        const thrusts = x.slice(6)
        const rates = body(x.slice(0, 6), thrusts)
        rates[3] += s.wind / s.mass
        return [...rates, ...thrusts.map((f, i) => (u[i] - f) / LAG)]
    }
}

export interface Flight {
    xs: Vector[]        // x, z, theta, vx, vz, omega and the two thrusts, one row per sample
    targets: Vector[]
    tilts: Vector       // commanded pitch
}

// Nonlinear closed loop. The run ends when the vehicle turns over or leaves the scene.
export const simulate = (s: Setting, kind: Kind, seconds: number): Flight => {
    const f = lagged(s)
    const [kp, ki, kd] = gains(s)
    const [first, speed] = reference(kind, 0)
    const hover = FRAME * GRAVITY / 2
    let x: Vector = [0, 0, 0, ...(kind === "path" ? speed : [0, 0]), 0, hover, hover]
    let total = [0, 0]
    const out: Flight = {xs: [x], targets: [first], tilts: [0]}
    for (let n = 0; n < Math.round(seconds / STEP); n++) {
        const [r, dr, ddr] = reference(kind, n * STEP)
        const error = [r[0] - x[0], r[1] - x[1]]
        // Outer loop: the wanted acceleration, turned into a thrust vector.
        const pull = error.map((e, i) => kp * e + total[i] + kd * (dr[i] - x[3 + i]) + (s.forward ? ddr[i] : 0) + (i ? GRAVITY : 0))
        pull[1] = Math.max(pull[1], 1)          // the rotors cannot push downwards
        const wanted = Math.atan2(pull[0], pull[1])
        const tilt = Math.min(Math.max(wanted, -TILT), TILT)
        // No integration while the pitch command is limited.
        if (tilt === wanted) total = total.map((v, i) => v + ki * error[i] * STEP)
        // Inner loop: the torque that turns the vehicle to the commanded pitch.
        const thrust = FRAME * (pull[0] * Math.sin(x[2]) + pull[1] * Math.cos(x[2]))
        const torque = INERTIA * (s.inner ** 2 * (tilt - x[2]) - 2 * DAMPING * s.inner * x[5])
        const rotors = [1, -1].map((side) => Math.min(Math.max(thrust / 2 + side * torque / (2 * ARM), 0), THRUST / 2))
        x = rk4(f, x, rotors, STEP)
        out.xs.push(x)
        out.targets.push(reference(kind, (n + 1) * STEP)[0])
        out.tilts.push(tilt)
        if (Math.abs(x[2]) > Math.PI / 2 || Math.max(Math.abs(x[0]), Math.abs(x[1])) > 6) break
    }
    return out
}

// Denominator of the inner closed loop, highest power first. Its numerator is inner^2.
export const attitude = (s: Setting): Vector => [LAG, 1, 2 * DAMPING * s.inner, s.inner ** 2]

// Characteristic polynomial of the linear cascade for the horizontal motion.
export const characteristic = (s: Setting): Vector => {
    const [kp, ki, kd] = gains(s)
    const top = s.integral ? [kd, kp, ki] : [kd, kp]
    const out = [...attitude(s), ...top.map(() => 0)]
    top.forEach((k, i) => {
        out[out.length - top.length + i] += s.inner ** 2 * k
    })
    return out
}

export const stable = (s: Setting): boolean => signChanges(routh(characteristic(s))) === 0

// Frequency response of the inner closed loop from the commanded to the actual pitch.
export const angle = (s: Setting, w: number): Complex => over([s.inner ** 2, 0], evaluate(attitude(s), [0, w]))

// |L| of the position loop, broken at the pitch command.
export const size = (s: Setting, w: number): number => {
    const [kp, ki, kd] = gains(s)
    return Math.hypot(kp, w * kd - ki / w) * Math.hypot(...angle(s, w)) / w ** 2
}

// Continuous phase of L for a stable inner loop, whose own phase lies between -270 and 0.
export const phase = (s: Setting, w: number): number => {
    const [kp, ki, kd] = gains(s)
    const [re, im] = angle(s, w)
    const late = -Math.atan2(im, re)
    return Math.atan2(kd * w - ki / w, kp) - Math.PI - (late < 0 ? late + 2 * Math.PI : late)
}

export const margins = (s: Setting): Margins => marginsOf((w) => size(s, w), (w) => phase(s, w), 0)

// Amplitude of the tracking error over the amplitude of a sinusoidal reference.
export const errorRatio = (s: Setting, w: number): number => {
    const [kp, ki, kd] = gains(s)
    const t = angle(s, w)
    const back = times(t, [kp, kd * w - ki / w])
    return Math.hypot(...(s.forward ? [1 - t[0], t[1]] : [1, 0])) * w ** 2 / Math.hypot(back[0] - w ** 2, back[1])
}
