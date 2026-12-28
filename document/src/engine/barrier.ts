import {apply, applyTransposed, dot, Matrix, multiply, plus, solve, times, transpose, Vector} from "./linalg"

export interface Centre {
    t: number
    x: Vector           // minimizer of t c.x - sum log(h - Gx)
    newton: number      // Newton steps used
    gap: number         // m / t, a bound on c.x - p*
}

// The linear program of the interior-point page: a cube with one corner cut off.
export const POLYTOPE = {
    c: [-1, -0.6, -0.8],
    G: [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1], [1, 1, 1].map((v) => v / Math.sqrt(3))],
    h: [1, 1, 1, 1, 1, 1, 1],
}

// Newton's method with backtracking, started from a strictly feasible x.
export const centre = (c: Vector, G: Matrix, h: Vector, t: number, start: Vector): {x: Vector; steps: number} => {
    const value = (z: Vector) => {
        const slack = plus(h, apply(G, z), -1)
        return slack.every((s) => s > 0) ? t * dot(c, z) - slack.reduce((sum, s) => sum + Math.log(s), 0) : Infinity
    }
    let x = start
    for (let step = 0; step < 100; step++) {
        const d = plus(h, apply(G, x), -1).map((s) => 1 / s)
        const gradient = plus(times(c, t), applyTransposed(G, d, c.length))
        const dx = times(solve(multiply(transpose(G), G.map((row, i) => times(row, d[i] * d[i]))), gradient), -1)
        const slope = dot(gradient, dx)
        if (-slope / 2 < 1e-9) return {x, steps: step}
        const now = value(x)
        let size = 1
        while (value(plus(x, dx, size)) > now + 0.1 * size * slope && size > 1e-12) size *= 0.5
        x = plus(x, dx, size)
    }
    return {x, steps: 100}
}

export const barrier = (c: Vector, G: Matrix, h: Vector, start: Vector, mu = 5, tol = 1e-6): Centre[] => {
    const path: Centre[] = []
    let x = start
    for (let t = 1; ; t *= mu) {
        const found = centre(c, G, h, t, x)
        x = found.x
        path.push({t, x, newton: found.steps, gap: h.length / t})
        if (h.length / t < tol) return path
    }
}
