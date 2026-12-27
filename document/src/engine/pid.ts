import {GRAVITY} from "./plants"

export const MASS = 1
export const THRUST = 20        // newtons
export const LAG = 0.05                // time constant of the motors in seconds
const FILTER = 0.02             // time constant of the derivative filter in seconds

export interface Gains {
    kp: number
    ki: number
    kd: number
    antiWindup: boolean
}

export interface Sample {
    time: number
    z: number
    target: number
    thrust: number
    terms: [number, number, number]
}

const controller = ({kp, ki, kd, antiWindup}: Gains, dt: number) => {
    let integral = 0
    let rate = 0
    let last: number | null = null
    return (target: number, z: number): Pick<Sample, "thrust" | "terms"> => {
        const error = target - z
        // Differentiating the measurement avoids a spike when the target jumps.
        const raw = last === null ? 0 : -(z - last) / dt
        rate += dt / (FILTER + dt) * (raw - rate)
        last = z
        const [p, d] = [kp * error, kd * rate]
        const grown = integral + ki * error * dt
        const wanted = MASS * GRAVITY + p + grown + d
        const thrust = Math.min(Math.max(wanted, 0), THRUST)
        // The integral is frozen while it would push further into saturation.
        if (!antiWindup || thrust === wanted || (wanted - thrust) * error < 0) integral = grown
        return {thrust, terms: [p, integral, d]}
    }
}

// Step to a height at t = 0 from hover. A payload in kg is attached at t = drop.
export const simulate = (gains: Gains, height: number, payload: number, drop: number, seconds: number, dt = 0.01): Sample[] => {
    const pid = controller(gains, dt)
    let [z, v, motor] = [0, 0, MASS * GRAVITY]
    const out: Sample[] = []
    for (let n = 0; n < Math.round(seconds / dt); n++) {
        const time = n * dt
        const {thrust, terms} = pid(height, z)
        out.push({time, z, target: height, thrust, terms})
        const mass = MASS + (time >= drop ? payload : 0)
        motor += dt / LAG * (thrust - motor)
        v += dt * (motor / mass - GRAVITY)
        z += dt * v
    }
    return out
}

export const overshoot = (samples: Sample[]): number => Math.max(0, Math.max(...samples.map((s) => s.z)) / samples[0].target - 1)
