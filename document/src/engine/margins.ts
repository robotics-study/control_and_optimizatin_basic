import {LAG, MASS} from "./pid"
import {Complex, Loop} from "./poles"

export const GRID = Array.from({length: 1001}, (_, i) => 10 ** (-2 + 5 * i / 1000))      // rad/s

// |L(jw)|
export const size = ({kp, ki, kd}: Loop, w: number): number => (
    Math.hypot(ki - kd * w ** 2, kp * w) / (MASS * w ** 3 * Math.hypot(1, LAG * w)))

// Continuous phase of L(jw) in radians: three integrators, PID zeros, lag and delay.
export const phase = ({kp, ki, kd}: Loop, delay: number, w: number): number => (
    -1.5 * Math.PI + Math.atan2(kp * w, ki - kd * w ** 2) - Math.atan(LAG * w) - w * delay)

export const response = (k: Loop, delay: number, w: number): Complex => {
    const [r, a] = [size(k, w), phase(k, delay, w)]
    return [r * Math.cos(a), r * Math.sin(a)]
}

// Frequencies at which f changes sign, refined by bisection.
const crossings = (f: (w: number) => number): number[] => {
    const values = GRID.map(f)
    return GRID.slice(1).flatMap((end, i) => {
        if (values[i] > 0 === values[i + 1] > 0) return []
        let [low, high] = [GRID[i], end]
        for (let k = 0; k < 50; k++) {
            const middle = (low + high) / 2
            if (f(middle) > 0 === values[i] > 0) low = middle
            else high = middle
        }
        return [(low + high) / 2]
    })
}

// Valid for a loop that is stable without delay. Infinite if there is no crossing.
export interface Margins {
    crossover: number           // frequency with |L| = 1 at which the least delay is tolerated
    phase: number               // radians
    delay: number               // further seconds of delay until the loop oscillates
    upper: number               // the loop gain may grow by this factor
    lower: number               // and shrink to this factor
    peak: number                // largest |1 / (1 + L)|, the inverse distance of L from -1
}

export const margins = (k: Loop, delay: number): Margins => {
    const spare = crossings((w) => size(k, w) - 1).map((w) => ({w, left: (Math.PI + phase(k, delay, w)) / w}))
    const least = spare.reduce((best, s) => (s.left < best.left ? s : best), {w: NaN, left: Infinity})
    // A delay can wind the curve past -180 degrees again.
    const gains = [0, 1, 2].flatMap((turn) => crossings((w) => phase(k, delay, w) + Math.PI + 2 * Math.PI * turn)).map((w) => 1 / size(k, w))
    return {
        crossover: least.w, phase: least.left * least.w, delay: least.left,
        upper: Math.min(Infinity, ...gains.filter((g) => g > 1)), lower: Math.max(0, ...gains.filter((g) => g < 1)),
        peak: Math.max(...GRID.map((w) => {
            const [re, im] = response(k, delay, w)
            return 1 / Math.hypot(1 + re, im)
        })),
    }
}
