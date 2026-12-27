import {Fn} from "./functions"
import {dot, largest, plus, solve, times, Vector} from "./linalg"

export type Method = "gradient" | "newton"

export interface Step {
    x: Vector
    value: number
    slope: number       // -grad f . dx
    t: number           // step size that leads away from x
}

export const direction = (f: Fn, x: Vector, method: Method): Vector => {
    const g = f.gradient(x)
    const down = times(g, -1)
    if (method === "gradient") return down
    const dx = times(solve(f.hessian(x), g), -1)
    // Where f is not convex the Newton step can point uphill.
    return dot(g, dx) < 0 ? dx : down
}

export const backtrack = (f: Fn, x: Vector, dx: Vector, alpha: number, beta: number): number => {
    const value = f.value(x)
    const slope = dot(f.gradient(x), dx)
    let t = 1
    while (f.value(plus(x, dx, t)) > value + alpha * t * slope && t > 1e-12) t *= beta
    return t
}

export interface Options {
    alpha?: number
    beta?: number
    tol?: number
    limit?: number
    lineSearch?: boolean
}

export const minimise = (f: Fn, start: Vector, method: Method, options: Options = {}): Step[] => {
    const {alpha = 0.1, beta = 0.5, tol = 1e-10, limit = 500, lineSearch = true} = options
    const steps: Step[] = []
    let x = start
    for (let n = 0; n < limit; n++) {
        const dx = direction(f, x, method)
        const slope = -dot(f.gradient(x), dx)
        if (slope / 2 <= tol || !Number.isFinite(slope)) break
        const t = lineSearch ? backtrack(f, x, dx, alpha, beta) : 1
        steps.push({x, value: f.value(x), slope, t})
        x = plus(x, dx, t)
        if (largest(x) > 1e8) break
    }
    return [...steps, {x, value: f.value(x), slope: 0, t: 0}]
}
