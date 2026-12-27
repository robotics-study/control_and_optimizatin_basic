import {apply, applyTransposed, dot, eye, Matrix, plus, times, Vector} from "./linalg"
import {Problem} from "./qp"

// A fingertip pulled by a spring towards a target behind rigid walls. The rows of G are unit normals,
// so a multiplier is a contact force in newtons.
const SLOPE = 0.5       // inclination of the ramp in radians
export const WALLS: Matrix = [[0, 0, -1], [Math.cos(SLOPE), 0, -Math.sin(SLOPE)], [0, 1, 0]]
export const OFFSETS: Vector = [0, 0.5, 0.6]

export interface Ascent {
    multipliers: Vector
    x: Vector           // minimiser of the Lagrangian
    dual: number        // g(multipliers), a lower bound on the optimal value
}

export const primal = (k: number, c: Vector): Problem => ({P: eye(3, k), q: times(c, -k), G: WALLS, h: OFFSETS})

export const stored = (k: number, c: Vector, x: Vector): number => {
    const d = plus(x, c, -1)
    return k / 2 * dot(d, d)
}

export const penetration = (x: Vector): Vector => plus(apply(WALLS, x), OFFSETS, -1)

export const evaluate = (k: number, c: Vector, multipliers: Vector): Ascent => {
    const x = plus(c, applyTransposed(WALLS, multipliers, 3), -1 / k)
    return {multipliers, x, dual: stored(k, c, x) + dot(multipliers, penetration(x))}
}

// Projected gradient ascent on the dual. The gradient of g is the penetration Gx - h.
export const ascend = (k: number, c: Vector, rate: number, steps: number): Ascent[] => {
    const path = [evaluate(k, c, [0, 0, 0])]
    for (let n = 0; n < steps; n++) {
        const now = path[path.length - 1]
        path.push(evaluate(k, c, plus(now.multipliers, penetration(now.x), rate).map((v) => Math.max(v, 0))))
    }
    return path
}
