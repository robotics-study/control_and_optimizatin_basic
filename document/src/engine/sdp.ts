import {add, dot, eye, largest, Matrix, multiply, plus, solve as solveLinear, transpose, Vector, zeros} from "./linalg"
import {power, smallest} from "./symmetric"

// One linear matrix inequality F0 + x1 F1 + ... + xm Fm >= 0.
export interface Inequality {
    base: Matrix            // F0
    slopes: Matrix[]        // F1 ... Fm
}

// minimize c'x   subject to   F(x) = F0 + x1 F1 + ... + xm Fm positive semidefinite, for every block
export interface Problem {
    c: Vector
    blocks: Inequality[]    // independent slopes, so that x is determined by F(x)
}

export type Status = "solved" | "infeasible" | "unbounded" | "stalled"

export interface Solution {
    x: Vector
    z: Matrix[]             // dual variable of every block
    status: Status
    gaps: number[]          // sum of tr(S Z) before each iteration
    path: Vector[]          // x before each iteration
}

const LIMIT = 60
const TOLERANCE = 1e-8
const CERTAIN = 1e-7        // largest relative error of a certificate
const DIVERGED = 1e9        // the iterates of a problem without strictly feasible points may grow without bound
const SHRINK = 0.95         // part of the step to the boundary of the cone

// tr(A'B)
export const inner = (a: Matrix, b: Matrix): number => a.reduce((sum, row, i) => sum + dot(row, b[i]), 0)
export const move = ({base, slopes}: Inequality, x: Vector): Matrix => slopes.reduce((sum, f, i) => add(sum, f, x[i]), zeros(base.length, base.length))
export const at = (block: Inequality, x: Vector): Matrix => add(block.base, move(block, x))

const symmetric = (a: Matrix): Matrix => a.map((row, i) => row.map((v, j) => (v + a[j][i]) / 2))
// The sum of tr(Fi Z) over the blocks for i = 1 ... m, also for matrices Z that are not symmetric.
const against = (blocks: Inequality[], z: Matrix[]): Vector => {
    const turned = z.map(transpose)
    return blocks[0].slopes.map((_, i) => blocks.reduce((sum, {slopes}, k) => sum + inner(slopes[i], turned[k]), 0))
}
const top = (list: Matrix[]): number => Math.max(...list.flatMap((m) => m.map(largest)))
const total = (a: Matrix[], b: Matrix[]): number => a.reduce((sum, m, k) => sum + inner(m, b[k]), 0)

// Largest a with S + a dS >= 0 for every block, where the roots are S^(-1/2).
const longest = (roots: Matrix[], steps: Matrix[]): number => {
    const low = Math.min(...roots.map((r, k) => smallest(symmetric(multiply(multiply(r, steps[k]), r)))))
    return low < 0 ? -1 / low : Infinity
}

// Whether z proves that no feasible x exists, or x that the objective has no lower bound.
const certificate = ({c, blocks}: Problem, x: Vector, z: Matrix[]): Status | null => {
    const proof = -total(blocks.map((b) => b.base), z)
    if (proof > 0 && largest(against(blocks, z)) <= CERTAIN * proof) return "infeasible"
    const fall = -dot(c, x)
    if (fall > 0 && Math.min(...blocks.map((b) => smallest(move(b, x)))) >= -CERTAIN * fall) return "unbounded"
    return null
}

// Primal-dual interior-point method with a predictor and a corrector step.
export const solve = (problem: Problem): Solution => {
    const {c, blocks} = problem
    const order = blocks.reduce((sum, b) => sum + b.base.length, 0)
    const wide = Math.max(1, top(blocks.map((b) => b.base)))
    const high = Math.max(1, largest(c))
    let x: Vector = c.map(() => 0)
    let s = blocks.map((b) => eye(b.base.length, wide))
    let z = blocks.map((b) => eye(b.base.length, high))
    const gaps: number[] = []
    const path: Vector[] = []
    for (let round = 0; round < LIMIT; round++) {
        const primal = blocks.map((b, k) => add(at(b, x), s[k], -1))
        const dual = plus(c, against(blocks, z), -1)
        const gap = total(s, z)
        gaps.push(gap)
        path.push(x)
        if (top(primal) < TOLERANCE * wide && Math.max(Math.abs(gap), largest(dual)) < TOLERANCE * high * wide) return {x, z, status: "solved", gaps, path}
        const status = certificate(problem, x, z)
        if (status) return {x, z, status, gaps, path}
        if (Math.max(largest(x), top(z)) > DIVERGED * high * wide) break
        const inverse = s.map((v) => power(v, -1))
        const roots = [s, z].map((list) => list.map((v) => power(v, -0.5)))
        // Entry (i, j) is the sum of tr(Fi S^-1 Fj Z). The matrix is symmetric.
        const system = transpose(c.map((_, j) => against(blocks, blocks.map(({slopes}, k) => multiply(multiply(inverse[k], slopes[j]), z[k])))))
        // Step towards S Z = center I and zero residuals. extra corrects the linearization.
        const newton = (center: number, extra: Matrix[] | null) => {
            const aims = inverse.map((t, k) => {
                const product = multiply(primal[k], z[k])
                return multiply(t, add(eye(t.length, center), extra ? add(product, extra[k]) : product, -1))
            })
            const dx = solveLinear(system, plus(against(blocks, aims), c, -1))
            const moves = blocks.map((b) => move(b, dx))
            return {
                dx, ds: moves.map((m, k) => add(primal[k], m)),
                dz: aims.map((a, k) => add(symmetric(add(a, multiply(multiply(inverse[k], moves[k]), z[k]), -1)), z[k], -1)),
            }
        }
        const guess = newton(0, null)
        if (![...guess.dx, top(guess.dz)].every(Number.isFinite)) break
        const [far, across] = [Math.min(1, longest(roots[0], guess.ds)), Math.min(1, longest(roots[1], guess.dz))]
        // The predictor shows how far the gap can fall. The less it falls, the more centering.
        const left = total(s.map((v, k) => add(v, guess.ds[k], far)), z.map((v, k) => add(v, guess.dz[k], across)))
        const center = Math.max(left / gap, 0) ** 3 * gap / order
        const {dx, ds, dz} = newton(center, guess.ds.map((d, k) => multiply(d, guess.dz[k])))
        const [up, along] = [Math.min(1, SHRINK * longest(roots[0], ds)), Math.min(1, SHRINK * longest(roots[1], dz))]
        x = plus(x, dx, up)
        s = s.map((v, k) => add(v, ds[k], up))
        z = z.map((v, k) => add(v, dz[k], along))
    }
    return {x, z, status: "stalled", gaps, path}
}

// minimize t subject to tI - A >= 0
export const largestEigenvalue = (a: Matrix): Problem => ({c: [1], blocks: [{base: a.map((row) => row.map((v) => -v)), slopes: [eye(a.length)]}]})

// A symmetric 2x2 matrix from coordinates in which the inner product is the usual one and the
// positive semidefinite matrices form the circular cone w >= |(u, v)|.
export const fromCoordinates = ([u, v, w]: Vector): Matrix => [[(w + u) / Math.SQRT2, v / Math.SQRT2], [v / Math.SQRT2, (w - u) / Math.SQRT2]]
export const toCoordinates = ([[a, b], [, d]]: Matrix): Vector => [(a - d) / Math.SQRT2, Math.SQRT2 * b, (a + d) / Math.SQRT2]

// Normal A of the plane tr(AX) = 1, two directions in the plane and the objective C.
export const frame = (tilt: number, angle: number): {normal: Vector; along: [Vector, Vector]; cost: Vector} => ({
    normal: [Math.sin(tilt), 0, Math.cos(tilt)], along: [[Math.cos(tilt), 0, -Math.sin(tilt)], [0, 1, 0]], cost: [Math.cos(angle), Math.sin(angle), 0],
})

// minimize tr(CX) subject to tr(AX) = 1, X >= 0, with X = A + x1 B1 + x2 B2.
export const section = (tilt: number, angle: number): Problem => {
    const {normal, along, cost} = frame(tilt, angle)
    return {c: along.map((b) => dot(b, cost)), blocks: [{base: fromCoordinates(normal), slopes: along.map(fromCoordinates)}]}
}

// minimize x1 with the optimal value 0 and the dual value -1 for delta = 0. For delta > 0 both are -1 - delta.
export const separated = (delta: number): Problem => ({
    c: [1, 0], blocks: [{base: [[delta, 0, 0], [0, delta, 0], [0, 0, 1 + delta]], slopes: [[[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 0], [0, 1, 0], [0, 0, 0]]]}],
})
