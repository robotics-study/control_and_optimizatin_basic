import {add, apply, applyTransposed, diag, dot, Matrix, multiply, plus, times, transpose, Vector, zeros} from "./linalg"
import {Problem} from "./sqp"

// Path of a disc-shaped robot past circular obstacles in a corridor, as a nonlinear program:
// minimize (N/2) sum |p_k+1 - p_k|^2 subject to |p_k - o_i| >= r_i, |y_k| <= wall.
export interface Detour {
    start: Vector
    goal: Vector
    discs: Vector[]         // rows (x, y, radius), the radius includes the robot
    wall: number            // largest |y| of the center of the robot, in m
    points: number          // free points between start and goal
}

// Points on the segment to the goal, moved in y by bend times half a sine wave.
export const bent = ({start, goal, points}: Detour, bend: number): Vector => Array.from({length: points}, (_, k) => {
    const along = (k + 1) / (points + 1)
    return [start[0] + along * (goal[0] - start[0]), start[1] + along * (goal[1] - start[1]) + bend * Math.sin(Math.PI * along)]
}).flat()

export const pairs = (x: Vector): Vector[] => Array.from({length: x.length / 2}, (_, k) => [x[2 * k], x[2 * k + 1]])

export const program = ({start, goal, discs, wall, points: n}: Detour): Problem => {
    const scale = n + 1
    // The differences between neighbors are D x + e, where e holds the two fixed ends.
    const d = zeros(2 * n + 2, 2 * n).map((row, i) => row.map((_, j) => (i === j ? 1 : i === j + 2 ? -1 : 0)))
    const e = [...times(start, -1), ...new Array<number>(2 * n - 2).fill(0), ...goal]
    const height: Matrix = zeros(n, 2 * n).map((row, k) => row.map((_, j) => (j === 2 * k + 1 ? 1 : 0)))
    const stiff = multiply(transpose(d), d).map((row) => times(row, scale))
    const gaps = (x: Vector) => plus(apply(d, x), e)
    return {
        cost: (x) => scale * dot(gaps(x), gaps(x)) / 2,
        gradient: (x) => times(applyTransposed(d, gaps(x), 2 * n), scale),
        // Every obstacle constraint contributes -2 z I to the block of its point.
        hessian: (_, z) => add(stiff, diag(stiff.map((_, i) => {
            const k = Math.floor(i / 2) * discs.length
            return -2 * z.slice(k, k + discs.length).reduce((sum, v) => sum + v, 0)
        }))),
        inequality: {
            value: (x) => {
                const ys = pairs(x).map((p) => p[1])
                return [
                    ...pairs(x).flatMap((p) => discs.map(([u, v, r]) => r ** 2 - (p[0] - u) ** 2 - (p[1] - v) ** 2)),
                    ...ys.map((y) => y - wall), ...ys.map((y) => -y - wall),
                ]
            },
            jacobian: (x) => [
                ...pairs(x).flatMap((p, k) => discs.map(([u, v]) => stiff.map((_, j) => (
                    j === 2 * k ? -2 * (p[0] - u) : j === 2 * k + 1 ? -2 * (p[1] - v) : 0
                )))),
                ...height, ...height.map((row) => times(row, -1)),
            ],
        },
    }
}

// Smallest distance of the straight segments from the obstacles, negative inside one.
export const clearance = ({start, goal, discs}: Detour, x: Vector): number => {
    const ends = [start, ...pairs(x), goal]
    return Math.min(...ends.slice(1).flatMap((b, k) => discs.map(([u, v, radius]) => {
        const [a, step] = [ends[k], plus(b, ends[k], -1)]
        const along = Math.min(1, Math.max(0, dot([u - a[0], v - a[1]], step) / Math.max(dot(step, step), 1e-300)))
        return Math.hypot(u - a[0] - along * step[0], v - a[1] - along * step[1]) - radius
    })))
}
