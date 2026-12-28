import {add, apply, diag, dot, largest, Matrix, multiply, solve, transpose, Vector, zeros} from "./linalg"
import {discretise} from "./linear"
import {lqr} from "./lqr"
import {Dynamics, GRAVITY, rk4} from "./plants"

export const PERIOD = 0.02

type Pair = [number, number]

// [B, AB, ..., A^(n-1) B]
export const controllability = (a: Matrix, b: Matrix): Matrix => {
    const blocks = [b]
    while (blocks.length < a.length) blocks.push(multiply(a, blocks[blocks.length - 1]))
    return a.map((_, i) => blocks.flatMap((block) => block[i]))
}

// Number of independent rows, by elimination with full pivoting.
export const rank = (a: Matrix, tol = 1e-9): number => {
    let rows = a
    const scale = largest(a.flat())
    for (let found = 0; ; found++) {
        const pivot = rows.reduce((best, row) => (largest(row) > largest(best) ? row : best), rows[0] ?? [])
        if (largest(pivot) <= tol * scale) return found
        const c = pivot.findIndex((v) => Math.abs(v) === largest(pivot))
        rows = rows.filter((row) => row !== pivot).map((row) => row.map((v, j) => v - row[c] / pivot[c] * pivot[j]))
    }
}

// Linearised angles (theta1, omega1, theta2, omega2). The input is the cart acceleration.
export const twoPoles = ([l1, l2]: Pair): [Matrix, Matrix] => [
    [[0, 1, 0, 0], [GRAVITY / l1, 0, 0, 0], [0, 0, 0, 1], [0, 0, GRAVITY / l2, 0]], [[0], [-1 / l1], [0], [-1 / l2]],
]

// Smallest integral of u^2 that brings x to zero, from the finite-horizon Gramian.
export const leastEnergy = (a: Matrix, b: Matrix, x: Vector, seconds: number): number => {
    const [ad, bd] = discretise(a, b, PERIOD)
    const push = multiply(bd, transpose(bd))
    let gramian = zeros(a.length, a.length)
    let free = x
    for (let n = 0; n < Math.round(seconds / PERIOD); n++) {
        gramian = add(multiply(multiply(ad, gramian), transpose(ad)), push)
        free = apply(ad, free)
    }
    return dot(free, solve(gramian, free)) * PERIOD
}

// LQR gain on (theta1, omega1, theta2, omega2, p, v).
// Poles of equal length move alike, so only their mean angle can be regulated.
export const gain = (lengths: Pair): Matrix => {
    const [a4, b4] = twoPoles(lengths)
    const cart = (a: Matrix, b: Matrix): [Matrix, Matrix] => {
        const n = a.length
        return [
            [...a.map((row) => [...row, 0, 0]), [...new Array<number>(n + 1).fill(0), 1], new Array<number>(n + 2).fill(0)],
            [...b, [0], [1]],
        ]
    }
    const same = lengths[0] === lengths[1]
    const [a, b] = same ? cart(a4.slice(0, 2).map((row) => row.slice(0, 2)), b4.slice(0, 2)) : cart(a4, b4)
    const cost = diag([...new Array<number>(a.length - 2).fill(1), 0.1, 0.1])
    const [k] = lqr(...discretise(a, b, PERIOD), cost, [[0.01]]).K
    return [same ? [k[0] / 2, k[1] / 2, k[0] / 2, k[1] / 2, k[2], k[3]] : k]
}

// Nonlinear closed loop. It ends when a pole lies flat.
export const simulate = (lengths: Pair, angles: Pair, seconds: number): {xs: Vector[]; us: Vector} => {
    const turn = (theta: number, u: number, length: number) => (GRAVITY * Math.sin(theta) - Math.cos(theta) * u) / length
    const motion: Dynamics = ([t1, w1, t2, w2, , v], [u]) => [w1, turn(t1, u, lengths[0]), w2, turn(t2, u, lengths[1]), v, u]
    const [k] = gain(lengths)
    const xs = [[angles[0], 0, angles[1], 0, 0, 0]]
    const us: Vector = []
    for (let n = 0; n < Math.round(seconds / PERIOD); n++) {
        const u = -dot(k, xs[n])
        us.push(u)
        xs.push(rk4(motion, xs[n], [u], PERIOD))
        if (Math.max(Math.abs(xs[n + 1][0]), Math.abs(xs[n + 1][2])) > Math.PI / 2) break
    }
    return {xs, us}
}
