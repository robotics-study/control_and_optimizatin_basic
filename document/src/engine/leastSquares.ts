import {apply, applyTransposed, dot, Matrix, norm, times, transpose, Vector} from "./linalg"
import {leastSquares, ridge, svd} from "./regression"

// Nonlinear least squares: minimize f(x) = (1/2) |r(x)|^2.
export interface Problem {
    residual: (x: Vector) => Vector         // returns nan outside the domain
    jacobian: (x: Vector) => Matrix
}

export type Method = "gauss-newton" | "marquardt" | "trust-region"
// stalled: the step is lost in the rounding of x or f before the gradient vanishes
export type Status = "converged" | "stalled" | "limit" | "singular" | "diverged"

const [SHRINK, GROW] = [0.25, 0.75]         // ratios of actual to predicted decrease that change the radius

export interface Step {
    x: Vector
    cost: number
    slope: number                           // norm of the gradient in the scaled variables
    damping: number                         // multiplier of the last step that was tried, 0 at the start
    radius: number                          // trust-region radius after that step
    accepted: boolean
}

export interface Fit {
    steps: Step[]                           // one entry per trial, a rejected one repeats x
    status: Status
}

// The p that minimizes |Jp + r| subject to |p| <= radius, and its multiplier.
export const trustStep = (j: Matrix, r: Vector, radius: number): {p: Vector; damping: number} => {
    const {u, sizes, v} = svd(j)
    const kept = sizes.map((_, i) => i).filter((i) => sizes[i] > 1e-12 * sizes[0])
    const squares = kept.map((i) => sizes[i] ** 2)
    // the gradient J'r in the basis v
    const slope = kept.map((i) => sizes[i] * u.reduce((sum, row, k) => sum + row[i] * r[k], 0))
    let damping = 0
    let parts = slope.map((g, i) => g / squares[i])
    for (let round = 0; round < 50; round++) {
        const length = norm(parts)
        if (length <= radius * (1 + 1e-10)) break
        // Newton's method for 1/radius - 1/|p| = 0. This function is convex, so no step overshoots.
        const rate = slope.reduce((sum, g, i) => sum + g ** 2 / (squares[i] + damping) ** 3, 0) / length
        damping += length * (length - radius) / (radius * rate)
        parts = slope.map((g, i) => g / (squares[i] + damping))
    }
    return {p: v.map((row) => -dot(kept.map((i) => row[i]), parts)), damping}
}

const columns = (j: Matrix): Vector => transpose(j).map(norm)

// factor times the scaled length of x is the first radius, 1e-3 the first damping. The iteration ends when the
// scaled gradient is below the tolerance relative to |r|, or below the tolerance itself when |r| < 1.
export const solve = (
    {residual, jacobian}: Problem, start: Vector, method: Method = "trust-region", factor = 1, tolerance = 1e-7, limit = 100,
): Fit => {
    let [x, r, j] = [start, residual(start), jacobian(start)]
    let cost = dot(r, r) / 2
    // Scaling every variable by the largest norm of its column makes the iterates independent of the units.
    // A column of zeros keeps the scale 1.
    let unit = columns(j).map((v) => v || 1)
    const measure = (v: Vector) => norm(v.map((e, i) => e * unit[i]))
    const steepness = () => norm(applyTransposed(j, r, x.length).map((g, i) => g / unit[i]))
    const trusted = method === "trust-region"
    let radius = trusted ? factor * (measure(x) || 1) : Infinity
    let damping = method === "marquardt" ? 1e-3 : 0
    const steps: Step[] = [{x, cost, slope: steepness(), damping: 0, radius, accepted: true}]
    for (let round = 0; round < limit; round++) {
        if (steps[steps.length - 1].slope <= tolerance * Math.max(1, Math.sqrt(2 * cost))) return {steps, status: "converged"}
        const scaled = j.map((row) => row.map((v, i) => v / unit[i]))
        let used = damping
        let p: Vector
        if (method === "gauss-newton") {
            try {
                p = leastSquares(scaled, times(r, -1))
            } catch {
                return {steps, status: "singular"}
            }
        } else if (method === "marquardt") p = ridge(scaled, times(r, -1), damping)
        else ({p, damping: used} = trustStep(scaled, r, radius))
        const length = norm(p)
        if (length <= 1e-14 * measure(x)) return {steps, status: "stalled"}
        const next = x.map((v, i) => v + p[i] / unit[i])
        const tried = residual(next)
        const value = dot(tried, tried) / 2
        if (method === "gauss-newton" && !Number.isFinite(value)) return {steps, status: "diverged"}
        // The model decreases by this amount, which is positive unless the gradient vanishes.
        const moved = apply(scaled, p)
        const ratio = (cost - value) / (dot(p, p) * used + dot(moved, moved) / 2)
        // A comparison with nan is false, so a point outside the domain is rejected.
        const accepted = method === "gauss-newton" || ratio > 1e-4
        if (method === "marquardt") damping = accepted ? damping / 10 : damping * 10
        else if (trusted && !(ratio >= SHRINK)) radius = length / 4
        else if (trusted && ratio > GROW && length > 0.99 * radius) radius *= 2
        if (accepted) {
            [x, r, cost, j] = [next, tried, value, jacobian(next)]
            unit = columns(j).map((v, i) => Math.max(v, unit[i]))
        }
        steps.push({x, cost, slope: steepness(), damping: used, radius, accepted})
    }
    return {steps, status: "limit"}
}
