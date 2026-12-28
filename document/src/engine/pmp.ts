import {norm, plus, solve, Vector} from "./linalg"
import {doubleIntegrator, jacobians, rk4} from "./plants"

export const LIMIT = 1              // largest force in newtons, on a mass of 1 kg
export const STEPS = 200            // integration steps of one shot
export const STAGES = [1, 0.5, 0.25, 0.12, 0.06, 0.03, 0.01]        // smoothing of the continuation

// 1 where the force is -LIMIT first, -1 where it is LIMIT first, 0 at the origin.
export const side = ([p, v]: Vector): number => Math.sign(p + v * Math.abs(v) / (2 * LIMIT)) || Math.sign(v)

export const feedback = (x: Vector): Vector => [-LIMIT * side(x)]

// Durations of the first and of the second arc.
export const arcs = (x: Vector): [number, number] => {
    const s = side(x)
    const peak = Math.sqrt(Math.max(x[1] ** 2 / 2 + LIMIT * s * x[0], 0))       // speed at the switch
    return [(s * x[1] + peak) / LIMIT, peak / LIMIT]
}

export const minimumTime = (x: Vector): number => arcs(x)[0] + arcs(x)[1]

// Gradient of the minimum time. It does not exist on the switching curve.
export const costate = (x: Vector): Vector => {
    const [s, [, last]] = [side(x), arcs(x)]
    return [s / (LIMIT * last), s / LIMIT + x[1] / (LIMIT ** 2 * last)]
}

// Minimum time from one state to another, with at most one switch.
export const transferTime = (x: Vector, y: Vector): number => Math.min(...[1, -1].map((s) => {
    const square = s * LIMIT * (y[0] - x[0]) + (x[1] ** 2 + y[1] ** 2) / 2
    const peak = Math.sqrt(Math.max(square, 0))
    return square >= 0 && peak >= Math.max(s * x[1], s * y[1]) - 1e-12 ? (2 * peak - s * (x[1] + y[1])) / LIMIT : Infinity
}))

// Minimum time until |position| and |velocity| are at most half.
export const boxTime = (x: Vector, half: number, samples = 81): number => {
    if (Math.max(...x.map(Math.abs)) <= half + 1e-9) return 0
    const line = Array.from({length: samples}, (_, i) => -half + 2 * half * i / (samples - 1))
    return Math.min(...[-half, half].flatMap((e) => line.flatMap((v) => [transferTime(x, [e, v]), transferTime(x, [v, e])])))
}

export interface Shot {
    iterates: Vector[]      // initial costate p1, p2 and final time T
    errors: number[]        // norm of the residual of every iterate
    solved: boolean
}

// Minimiser of eps u^2 / 2 + p u over |u| <= LIMIT.
export const smooth = (p: number, eps: number): number => Math.min(Math.max(-p / eps, -LIMIT), LIMIT)

// State and costate, integrated forwards from the start x.
export const extremal = (z: Vector, x: Vector, eps: number): Vector[] => {
    const flow = (y: Vector): Vector => [...doubleIntegrator(y, [smooth(y[3], eps)]), 0, -y[2]]
    const path = [[x[0], x[1], z[0], z[1]]]
    for (let k = 0; k < STEPS; k++) path.push(rk4(flow, path[k], [], z[2] / STEPS))
    return path
}

// Final state and Hamiltonian, all of which have to vanish.
export const residual = (z: Vector, x: Vector, eps: number): Vector => {
    const [end, u] = [extremal(z, x, eps)[STEPS], smooth(z[1], eps)]
    return [end[0], end[1], 1 + eps * u * u / 2 + z[0] * x[1] + z[1] * u]
}

const determinant = ([a, b, c]: Vector[]): number => (
    a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]))

// Newton's method on the residual, with step halving.
export const shoot = (start: Vector, x: Vector, eps: number, limit = 30): Shot => {
    let [z, r] = [start, residual(start, x, eps)]
    const [iterates, errors] = [[z], [norm(r)]]
    const last = () => errors[errors.length - 1]
    for (let k = 0; k < limit && last() >= 1e-9; k++) {
        const [slope] = jacobians((v) => residual(v, x, eps), z, [])
        if (Math.abs(determinant(slope)) < 1e-12) break         // the final state does not react to the guess
        const way = solve(slope, r.map((v) => -v))
        let found = false
        for (let i = 0; i < 14 && !found; i++) {
            const next = plus(z, way, 0.5 ** i)
            if (next[2] <= 1e-3) continue                       // the final time has to stay positive
            const trial = residual(next, x, eps)
            found = norm(trial) < (1 - 1e-4 * 0.5 ** i) * last()
            if (found) [z, r] = [next, trial]
        }
        if (!found) break
        iterates.push(z)
        errors.push(norm(r))
    }
    return {iterates, errors, solved: last() < 1e-9}
}

// Shooting with decreasing eps, each stage started from the solution of the one before.
export const continuation = (z: Vector, x: Vector, stages = STAGES): Shot[] => {
    const shots: Shot[] = []
    for (const eps of stages) {
        shots.push(shoot(shots[shots.length - 1]?.iterates.at(-1) ?? z, x, eps))
        if (!shots[shots.length - 1].solved) break
    }
    return shots
}
