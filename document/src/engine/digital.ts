import {Matrix, Vector} from "./linalg"
import {discretise} from "./linear"
import {LAG, MASS} from "./pid"
import {Complex, over, PLANT} from "./poles"

export const STEP = 0.005                   // s, grid of the simulation. Period and delays are multiples of it.
export const [KP, KD] = [6, 4]              // N/m and N s/m
export const SHAKE = 0.02                   // m, amplitude of the vibration in the measured height
export const LOAD = -1                      // N
// One step of the plant with the state (z, v, thrust) for a held command and a constant load.
const [FREE, FORCED] = discretise(PLANT[0], [[0, 0], [0, 1 / MASS], [1 / LAG, 0]], STEP)

export type Predictor = "none" | "smith" | "state"

export interface Digital {
    period: number          // s, between two samples
    delay: number           // s, between a sample and the change of the input at the plant
    resolution: number      // m, one step of the encoder, 0 for an exact measurement
    vibration: number       // Hz, frequency of a vibration of the height sensor
    predictor: Predictor
    guess: number           // s, delay assumed by the predictor
}

export const steps = (seconds: number): number => Math.round(seconds / STEP)
const hold = (d: Digital): number => Math.max(steps(d.period), 1)

// Lowest frequency that has the same samples as a sinusoid of frequency w, in rad/s.
export const alias = (w: number, period: number): number => {
    const turn = 2 * Math.PI / period
    return Math.abs(w - turn * Math.floor(w / turn + 0.5))
}

export const quantize = (z: number, resolution: number): number => (resolution ? Math.floor(z / resolution + 0.5) * resolution : z)

// Number of past commands that still act on the plant or on the model.
export const memory = (d: Digital): number => Math.ceil(Math.max(steps(d.delay), steps(d.guess)) / hold(d))

const move = (x: Vector, command: number, load: number): Vector =>
    x.map((_, i) => FREE[i][0] * x[0] + FREE[i][1] * x[1] + FREE[i][2] * x[2] + FORCED[i][0] * command + FORCED[i][1] * load)

interface Advance {
    state: Vector
    heights: number[]       // between this sample and the next, the next included
    seen: number            // reading of the sensor
    used: number            // height used by the controller
}

// One sampling period. The state holds z, v and thrust of the plant, the last height used by the controller, the
// same three states for a model without and for a model with the assumed delay, and past commands.
export const advance = (d: Digital, state: Vector, target: number, load: number, nudge: number): Advance => {
    const [span, late, guess] = [hold(d), steps(d.delay), steps(d.guess)]
    let [x, fast, slow] = [state.slice(0, 3), state.slice(4, 7), state.slice(7, 10)]
    const [last, past] = [state[3], state.slice(10)]
    const seen = quantize(x[0] + nudge, d.resolution)
    const value = d.predictor === "smith" ? seen + fast[0] - slow[0] : seen
    let [position, rate] = [value, (value - last) / (span * STEP)]
    if (d.predictor === "state") {
        // The measured state is carried forward with the commands that are on their way.
        let y = [seen, rate, slow[2]]
        for (let i = 0; i < guess; i++) y = move(y, past[Math.ceil((guess - i) / span) - 1], 0)
        ;[position, rate] = y
    }
    past.unshift(KP * (target - position) - KD * rate)
    const heights: number[] = []
    for (let i = 0; i < span; i++) {
        x = move(x, past[Math.max(Math.ceil((late - i) / span), 0)], load)
        fast = move(fast, past[0], 0)
        slow = move(slow, past[Math.max(Math.ceil((guess - i) / span), 0)], 0)
        heights.push(x[0])
    }
    return {state: [...x, value, ...fast, ...slow, ...past.slice(0, memory(d))], heights, seen, used: position}
}

export interface Run {
    heights: number[]       // every STEP seconds
    readings: number[]      // one per sampling period
    used: number[]          // height used by the controller, one per sampling period
}

// Closed loop from rest at zero. The run ends once the height leaves +-10 m.
export const simulate = (d: Digital, target: number, load: number, seconds: number): Run => {
    let state: Vector = new Array(10 + memory(d)).fill(0)
    const out: Run = {heights: [0], readings: [], used: []}
    while (out.heights.length <= steps(seconds)) {
        const nudge = SHAKE * Math.sin(2 * Math.PI * d.vibration * out.readings.length * hold(d) * STEP)
        const next = advance(d, state, target, load, nudge)
        state = next.state
        out.heights.push(...next.heights)
        out.readings.push(next.seen)
        out.used.push(next.used)
        if (Math.abs(out.heights[out.heights.length - 1]) > 10) break
    }
    return {...out, heights: out.heights.slice(0, steps(seconds) + 1)}
}

// Leave out the model states that the controller does not read.
const UNREAD: Record<Predictor, [number, number]> = {none: [4, 10], state: [4, 9], smith: [0, 0]}

// Matrix from the state at one sample to the state at the next, without quantization.
export const transition = (d: Digital): Matrix => {
    const linear = {...d, resolution: 0}
    const n = 10 + memory(d)
    const [from, to] = UNREAD[d.predictor]
    const keep = Array.from({length: n}, (_, i) => i).filter((i) => i < from || i >= to)
    const columns = keep.map((k) => advance(linear, Array.from({length: n}, (_, i) => Number(i === k)), 0, 0, 0).state)
    return keep.map((i) => columns.map((column) => column[i]))
}

// Largest eigenvalue magnitude as the limit of |A^N|^(1/N) with N = 2^doublings. With long delays the characteristic
// polynomial has too many coefficients for its roots to be accurate.
export const growth = (a: Matrix, doublings = 28): number => {
    const n = a.length
    let m = Float64Array.from(a.flat())
    let log = 0
    for (let k = 0; k <= doublings; k++) {
        const size = Math.sqrt(m.reduce((sum, v) => sum + v * v, 0))
        if (!size) return 0
        log += Math.log(size) / 2 ** k
        if (k === doublings) break
        const next = new Float64Array(n * n)
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            const f = m[i * n + j] / size
            if (f) for (let c = 0; c < n; c++) next[i * n + c] += f * m[j * n + c] / size
        }
        m = next
    }
    return Math.exp(log)
}

// Largest height error per unit of a bounded measurement error, for a stable loop. It is the sum of |g| over the
// samples, where g is the response to an error in one sample.
export const errorGain = (d: Digital, seconds = 20): number => {
    const linear = {...d, resolution: 0}
    let next = advance(linear, new Array(10 + memory(d)).fill(0), 0, 0, 1)
    const total = next.heights.map(Math.abs)
    for (let n = 0; n < Math.floor(steps(seconds) / hold(d)); n++) {
        next = advance(linear, next.state, 0, 0, 0)
        next.heights.forEach((z, i) => {
            total[i] += Math.abs(z)
        })
    }
    return Math.max(...total)
}

// b0, b1, a1 of C(z) = (b0 + b1/z) / (1 + a1/z) for C(s) = (1 + s/zero) / (1 + s/pole). The derivative is
// replaced by a difference: theta = 0 forward, 1 backward, 1/2 Tustin.
export const emulate = (theta: number, zero: number, pole: number, period: number): [number, number, number] => {
    const [now, before] = [period * theta, period * (1 - theta)]
    const scale = now + 1 / pole
    return [(now + 1 / zero) / scale, (before - 1 / zero) / scale, (before - 1 / pole) / scale]
}

// Frequency response of the discrete-time compensator.
export const respond = ([b0, b1, a1]: [number, number, number], w: number, period: number): Complex => {
    const [re, im] = [Math.cos(w * period), -Math.sin(w * period)]
    return over([b0 + b1 * re, b1 * im], [1 + a1 * re, a1 * im])
}
