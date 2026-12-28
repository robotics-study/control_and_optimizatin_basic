import {Vector} from "./linalg"
import {discretise} from "./linear"
import {GRID} from "./margins"
import {LAG, MASS} from "./pid"
import {Complex, over, times} from "./poles"

export const STEP = 0.005           // s, simulation step. The delay is rounded to a multiple of it.
export const FASTEST = 0.02         // s, smallest motor lag of the family
export const SLACK = 2              // largest |S| that the performance weight admits at high frequency

export interface Design {
    kp: number          // N/m
    kd: number          // N s/m
    delay: number       // s
}

export interface Plant {
    gain: number        // nominal mass divided by the actual mass
    lag: number         // s
}

export interface Family {
    spread: number      // the gain lies between 1 - spread and 1 + spread
    slowest: number     // s, largest motor lag
}

export const NOMINAL: Plant = {gain: 1, lag: LAG}

const spaced = (low: number, high: number, count: number) => Array.from({length: count}, (_, i) => low + (high - low) * i / (count - 1))

export const members = ({spread, slowest}: Family, gains = 2, lags = 17): Plant[] =>
    spaced(1 - spread, 1 + spread, gains).flatMap((gain) => spaced(FASTEST, slowest, lags).map((lag) => ({gain, lag})))

// L(jw) of the PD controller, the delay and one plant of the family.
export const loop = ({kp, kd, delay}: Design, {gain, lag}: Plant, w: number): Complex => {
    const late: Complex = [Math.cos(w * delay), -Math.sin(w * delay)]
    const top = times([gain / MASS * kp, gain / MASS * kd * w], late)
    return over(top, [-w * w, -lag * w ** 3])
}

// Relative error P / P0 - 1 of the nominal plant.
export const deviation = ({gain, lag}: Plant, w: number): Complex => {
    const [re, im] = over([gain, gain * w * LAG], [1, w * lag])
    return [re - 1, im]
}

// Largest relative error in the family. The error is affine in the gain, so its size is largest at an end of the
// gain interval.
export const radius = (f: Family, w: number): number => Math.max(...members(f).map((p) => Math.hypot(...deviation(p, w))))

// |W| of the first-order weight that rises from level to high and is about 1 at crossing.
export const weight = (level: number, high: number, crossing: number, w: number): number =>
    Math.hypot(level, w / crossing) / Math.hypot(1, w / crossing / high)

// |Wp| for |S| <= 1 / |Wp|: |S| below about w / band and never above SLACK.
export const tracking = (band: number, w: number): number => Math.hypot(1 / SLACK, band / w)

// Largest value on the frequency grid and where it occurs.
export const peak = (f: (w: number) => number): [number, number] =>
    GRID.reduce<[number, number]>((best, w) => {
        const value = f(w)
        return value > best[0] ? [value, w] : best
    }, [-Infinity, 0])

export const sensitivity = (d: Design, p: Plant, w: number): number => {
    const [re, im] = loop(d, p, w)
    return 1 / Math.hypot(1 + re, im)
}
export const complementary = (d: Design, w: number): number => Math.hypot(...loop(d, NOMINAL, w)) * sensitivity(d, NOMINAL, w)

// max |Wm T|. A value below one proves stability of every plant with that error bound.
export const stabilityBound = (d: Design, f: Family): number => peak((w) => radius(f, w) * complementary(d, w))[0]

// max |Wp S| + |Wm T|. Below one, every plant satisfies |Wp S| < 1.
export const performanceBound = (d: Design, f: Family, band: number): number =>
    peak((w) => tracking(band, w) * sensitivity(d, NOMINAL, w) + radius(f, w) * complementary(d, w))[0]

// max |Wp S| over the members of the family themselves.
export const worstPerformance = (d: Design, f: Family, band: number): number => {
    const plants = members(f, 3, 5)
    return peak((w) => tracking(band, w) * Math.max(...plants.map((p) => sensitivity(d, p, w))))[0]
}

// Largest delay for which this plant stays stable. Negative if it is unstable without delay. |L| decreases with the
// frequency, so the crossover is unique and bisection finds it.
export const delayLimit = (d: Design, p: Plant): number => {
    let [low, high] = [1e-4, 1e4]
    for (let i = 0; i < 80; i++) {
        const w = Math.sqrt(low * high)
        if (Math.hypot(...loop(d, p, w)) > 1) low = w
        else high = w
    }
    return (Math.atan2(d.kd * low, d.kp) - Math.atan(p.lag * low)) / low
}

export const stable = (d: Design, p: Plant): boolean => delayLimit(d, p) > d.delay
export const allStable = (d: Design, f: Family): boolean => members(f, 9, 9).every((p) => stable(d, p))

// Largest gain that keeps the nominal lag stable, at most 100.
export const largestGain = (d: Design): number => {
    let [low, high] = [1e-3, 100]
    if (stable(d, {...NOMINAL, gain: high})) return high
    for (let i = 0; i < 60; i++) {
        const gain = Math.sqrt(low * high)
        if (stable(d, {...NOMINAL, gain})) low = gain
        else high = gain
    }
    return low
}

// k, a, w0 of the smallest stable error k (a - s) / (a + s) that puts a pole at +-j w0.
export const smallestDestabilizer = (d: Design): [number, number, number] => {
    const [size, w] = peak((v) => complementary(d, v))
    const [re, im] = loop(d, NOMINAL, w)
    const [x, y] = over([-1 - re, -im], [re, im])
    const wanted = (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI)
    const sign = wanted < Math.PI ? -1 : 1
    const lagging = sign > 0 ? 2 * Math.PI - wanted : Math.PI - wanted     // = 2 arctan(w / a)
    return [sign / size, w / Math.tan(lagging / 2), w]
}

// Height after a reference step of 1 m. The run is cut off at +-10 m.
export const respond = (d: Design, p: Plant, seconds: number): number[] => {
    const [free, forced] = discretise([[0, 1, 0], [0, 0, p.gain / MASS], [0, 0, -1 / p.lag]], [[0], [0], [1 / p.lag]], STEP)
    let x: Vector = [0, 0, 0]
    const waiting: number[] = new Array(Math.round(d.delay / STEP)).fill(0)
    const heights = [0]
    for (let n = 0; n < Math.round(seconds / STEP); n++) {
        waiting.push(d.kp * (1 - x[0]) - d.kd * x[1])
        const u = waiting.shift() ?? 0
        x = free.map((row, i) => row[0] * x[0] + row[1] * x[1] + row[2] * x[2] + forced[i][0] * u)
        heights.push(Math.min(Math.max(x[0], -10), 10))
        if (Math.abs(x[0]) > 10) break
    }
    return heights
}
