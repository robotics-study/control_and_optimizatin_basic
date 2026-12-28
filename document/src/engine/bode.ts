import {apply, dot, Matrix, plus, times as scaled, Vector, zeros} from "./linalg"
import {discretise} from "./linear"
import {Margins, marginsOf} from "./margins"
import {LAG, MASS} from "./pid"
import {routh, signChanges} from "./poles"

export const MODE_DAMPING = 0.02        // damping ratio of the elastic suspension of the height sensor
export const NOTCH_DAMPING = 0.3        // damping ratio of the poles of the notch filter
export const STEP = 0.002               // integration step of the simulation in seconds

// (1 + s/corner)^power, or (1 + 2 damping s/corner + (s/corner)^2)^power
export interface Factor {
    corner: number          // rad/s
    power: 1 | -1           // 1 for zeros, -1 for poles
    damping?: number
}

// Compensator from the height error to the thrust, and the plant it acts on.
export interface Design {
    gain: number            // C(0) without the lag compensator, in N/m
    lead: [number, number]  // zero and pole in rad/s, zero < pole
    lag: [number, number]   // zero and pole in rad/s, equal corners cancel
    notch: number | null    // rad/s
    mode: number | null     // rad/s, natural frequency of the sensor suspension
    delay: number           // seconds
}

// Everything in L except the gain, the two integrators and the delay.
export const factors = (d: Design): Factor[] => [
    {corner: 1 / LAG, power: -1},
    ...[d.lead, d.lag].flatMap(([zero, pole]): Factor[] => [{corner: zero, power: 1}, {corner: pole, power: -1}]),
    ...(d.notch === null ? [] : [{corner: d.notch, power: 1, damping: MODE_DAMPING}, {corner: d.notch, power: -1, damping: NOTCH_DAMPING}] as Factor[]),
    ...(d.mode === null ? [] : [{corner: d.mode, power: -1, damping: MODE_DAMPING}] as Factor[]),
]

// C(0): the lag compensator (s + zero) / (s + pole) multiplies the gain by zero / pole.
export const staticGain = (d: Design): number => d.gain * d.lag[0] / d.lag[1]

// Magnitude and phase of the bracket of a factor at s = jw.
const term = ({corner, damping}: Factor, w: number): [number, number] => {
    const x = w / corner
    const [re, im] = damping === undefined ? [1, x] : [1 - x * x, 2 * damping * x]
    return [Math.hypot(re, im), Math.atan2(im, re)]
}

// |L(jw)|
export const size = (d: Design, w: number): number => (
    factors(d).reduce((out, f) => out * term(f, w)[0] ** f.power, staticGain(d) / (MASS * w * w)))

// Continuous phase of L(jw) in radians without the delay.
export const phase = (d: Design, w: number): number => factors(d).reduce((out, f) => out + f.power * term(f, w)[1], -Math.PI)

// Asymptotes of |L| and of the phase without the delay.
export const straight = (d: Design, w: number): [number, number] => factors(d).reduce(([r, a], f): [number, number] => {
    const x = w / f.corner
    const order = f.damping === undefined ? 1 : 2
    // A real root turns the phase over two decades, a lightly damped pair at its corner.
    const rise = f.damping === undefined ? Math.min(Math.max((Math.log10(x) + 1) / 2, 0), 1) : Number(x > 1)
    return [r * Math.max(1, x) ** (order * f.power), a + f.power * order * Math.PI / 2 * rise]
}, [staticGain(d) / (MASS * w * w), -Math.PI])

const product = (a: Vector, b: Vector): Vector => {
    const out = new Array<number>(a.length + b.length - 1).fill(0)
    a.forEach((v, i) => b.forEach((u, j) => {
        out[i + j] += v * u
    }))
    return out
}

// Numerator plus denominator of L without the delay, highest power first.
export const characteristic = (d: Design): Vector => {
    const side = (power: 1 | -1, start: Vector) => factors(d).filter((f) => f.power === power).reduce((out, {corner, damping}) => (
        product(out, damping === undefined ? [1 / corner, 1] : [1 / corner ** 2, 2 * damping / corner, 1])), start)
    const [top, bottom] = [side(1, [staticGain(d)]), side(-1, [MASS, 0, 0])]
    return bottom.map((v, i) => v + (top[i - (bottom.length - top.length)] ?? 0))
}

// Margins, and whether the closed loop is stable with its delay.
export const analyse = (d: Design): {spare: Margins; stable: boolean} => {
    const spare = marginsOf((w) => size(d, w), (w) => phase(d, w), d.delay)
    return {spare, stable: signChanges(routh(characteristic(d))) === 0 && spare.delay > 0}
}

// The same corners with the gain for which |L| = 1 at the given frequency.
export const tuned = (d: Design, crossover: number): Design => ({...d, gain: d.gain / size(d, crossover)})

// Bode's gain-phase relation: the phase at w computed from |L| alone.
export const phaseFromGain = (d: Design, w: number, span = 12, cells = 4000): number => {
    const h = 2 * span / cells
    const slope = (u: number) => Math.log(size(d, w * Math.exp(u + h / 2)) / size(d, w * Math.exp(u - h / 2))) / h
    // The weight is singular at u = 0. The slope there is integrated in closed form.
    const centre = slope(0)
    let total = 0
    for (let i = 0; i < cells; i++) {
        const u = -span + (i + 0.5) * h
        total += (slope(u) - centre) * -Math.log(Math.tanh(Math.abs(u) / 2)) * h
    }
    return total / Math.PI + centre * Math.PI / 2
}

interface Block {
    a: Matrix
    b: Vector
    c: Vector
    feed: number
}

// State space of two blocks in series.
const join = (one: Block, two: Block): Block => ({
    a: [...one.a.map((row) => [...row, ...two.b.map(() => 0)]), ...two.a.map((row, i) => [...scaled(one.c, two.b[i]), ...row])],
    b: [...one.b, ...scaled(two.b, one.feed)],
    c: [...scaled(one.c, two.feed), ...two.c],
    feed: one.feed * two.feed,
})

// From the height error to the measured height. The state is described in respond.
export const openLoop = (d: Design): Block => {
    const pair = (corner: number, damping: number) => ({a: [[0, corner], [-corner, -2 * damping * corner]], b: [0, corner]})
    const blocks: Block[] = [d.lead, d.lag].map(([z, p]) => ({a: [[-p]], b: [p], c: [1 - p / z], feed: p / z}))
    if (d.notch !== null) blocks.push({...pair(d.notch, NOTCH_DAMPING), c: [0, 2 * (MODE_DAMPING - NOTCH_DAMPING)], feed: 1})
    blocks.push({a: [[-1 / LAG]], b: [1 / LAG], c: [1], feed: 0}, {a: [[0, 1], [0, 0]], b: [0, 1 / MASS], c: [1, 0], feed: 0})
    if (d.mode !== null) blocks.push({...pair(d.mode, MODE_DAMPING), c: [1, 0], feed: 0})
    const all = blocks.reduce(join)
    return {...all, b: scaled(all.b, staticGain(d))}
}

// Heights of the vehicle every STEP seconds after steps of target (m) and load force (N), up to +-10 m.
export const respond = (d: Design, target: number, load: number, seconds: number): Vector => {
    const {a, b, c} = openLoop(d)
    const n = a.length
    // The state ends with z and v of the vehicle, followed by two states of the suspension.
    const body = n - (d.mode === null ? 2 : 4)
    // The error is held over a step. The load is a second input.
    const [step, inputs] = discretise(a, b.map((v, i) => [v, i === body + 1 ? load / MASS : 0]), STEP)
    const [push, weight] = [0, 1].map((k) => inputs.map((row) => row[k]))
    const queue = new Array<number>(Math.round(d.delay / STEP)).fill(0)
    let x = zeros(1, n)[0]
    const out = [0]
    for (let k = 0; k < Math.round(seconds / STEP); k++) {
        queue.push(target - dot(c, x))
        x = plus(plus(apply(step, x), push, queue.shift() ?? 0), weight)
        out.push(x[body])
        if (Math.abs(x[body]) > 10) break
    }
    return out
}
