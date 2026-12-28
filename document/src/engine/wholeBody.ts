import {pyramid} from "./forces"
import {apply, applyTransposed, dot, eye, Matrix, norm, plus, times, Vector} from "./linalg"
import {Problem, Solution, solve as solveProgram} from "./qp"
import {fallen, GRAVITY, HOME, MASS, standing, State, step, Terms, terms, TORQUE} from "./quadruped"

// Whole-body control of the Go2: joint torques from a quadratic program over (dv, forces).

export const [DT, HOLD] = [0.0025, 4]               // integration step in seconds, steps per solution of the program
const [STIFF, DAMPED] = [100, 20]                   // feedback of every task, in 1/s^2 and 1/s
const [SMALL, TINY] = [1e-5, 1e-9]                  // weights that make the last and the earlier programs strictly convex
const [ACCELERATION, FORCE] = [10, 30]              // typical sizes in m/s^2 or rad/s^2 and in N
export const [RAISED, LIFT] = [0.08, 0.8]           // height of the lifted foot in metres, time of the lift in seconds
const AWAY = times([-1, -0.7, 0], 1 / Math.hypot(1, 0.7))       // from the FL foot towards the RR foot

// Wanted: A dv = b.
export interface Task {
    A: Matrix
    b: Vector
    weight: number
}

export interface Setting {
    motion: "sway" | "lift"                     // moves the center of mass sideways, or raises the FL foot
    method: "weighted" | "hierarchical"
    first: "position" | "orientation"           // task that is weighted or solved first
    weight: number                              // of the first task relative to the second one
    mu: number
    size: number                                // amplitude of the sway, or shift of the center of mass before the lift, m
    rate: number                                // frequency of the sway in Hz
}

export interface Moment {
    state: State
    forces: Matrix      // contact forces, one row per foot
    torque: Vector
    com: Vector
    wanted: Vector      // reference of the center of mass
}

export interface Run {
    moments: Moment[]
    failed: number      // programs without a solution, for which the last torque is kept
    fell: boolean
}

const rows = (feet: number[]) => feet.flatMap((i) => [3 * i, 3 * i + 1, 3 * i + 2])

// G x <= h and A x = b for x = (dv, forces of the stance feet), without the torques.
export const constraints = (t: Terms, v: Vector, stance: number[], mu: number) => {
    const chosen = rows(stance)
    const J = chosen.map((i) => t.J[i])
    // The equation of motion of one velocity. The first six contain no torque, the remaining ones define it.
    const motion = t.M.map((row, i) => [...row, ...J.map((r) => -r[i])])
    const none = chosen.map(() => 0)
    const cone = pyramid(mu)
    return {
        A: [...motion.slice(0, 6), ...J.map((row) => [...row, ...none])],
        b: [...times(t.h.slice(0, 6), -1), ...chosen.map((i, k) => -t.drift[i] - DAMPED * dot(J[k], v))],
        G: [
            ...stance.flatMap((_, i) => cone.map((row) => [...new Array<number>(18).fill(0), ...stance.flatMap((_, j) => (i === j ? row : [0, 0, 0]))])),
            ...motion.slice(6), ...motion.slice(6).map((row) => times(row, -1)),
        ],
        h: [...stance.flatMap(() => cone.map(() => 0)), ...TORQUE.map((m, i) => m - t.h[6 + i]), ...TORQUE.map((m, i) => m + t.h[6 + i])],
    }
}

// Solution of the program after scaling accelerations, forces and constraints to size one.
const scaled = ({P, q, G, h, A = [], b = []}: Problem): Solution => {
    const unit = q.map((_, i) => (i < 18 ? ACCELERATION : FORCE))
    const inside = (rows: Matrix) => rows.map((row) => row.map((v, j) => v * unit[j]))
    const [sides, ties] = [inside(G), inside(A)]
    const [g, a] = [sides, ties].map((rows) => rows.map((row) => 1 / norm(row)))
    const found = solveProgram({
        P: inside(P).map((row, i) => times(row, unit[i])), q: q.map((v, i) => v * unit[i]),
        G: sides.map((row, i) => times(row, g[i])), h: h.map((v, i) => v * g[i]), A: ties.map((row, i) => times(row, a[i])), b: b.map((v, i) => v * a[i]),
    })
    return {...found, x: found.x.map((v, i) => v * unit[i]), z: found.z.map((v, i) => v * g[i]), y: found.y.map((v, i) => v * a[i])}
}

// P and q of the weighted sum of the squared task errors.
const cost = (tasks: Task[], n: number, small: number) => {
    const P = eye(n, small)
    const q = new Array<number>(n).fill(0)
    for (const {A, b, weight} of tasks) A.forEach((row, k) => row.forEach((x, i) => {
        if (x === 0) return
        for (let j = 0; j < 18; j++) P[i][j] += weight * x * row[j]
        q[i] -= weight * x * b[k]
    }))
    return {P, q}
}

// Accelerations and contact forces for tasks in the order of their priority.
export const solve = (t: Terms, v: Vector, stance: number[], mu: number, tasks: Task[], hierarchical: boolean): Solution => {
    let {G, h, A, b} = constraints(t, v, stance, mu)
    const n = A[0].length
    if (!hierarchical) return scaled({...cost(tasks, n, SMALL), G, h, A, b})
    for (const task of tasks.slice(0, -1)) {
        const found = scaled({...cost([{...task, weight: 1}], n, TINY), G, h, A, b})
        if (!found.solved) return found
        // The minimizers of this level are the feasible points with the same value of the task at which
        // every inequality with a positive multiplier stays active.
        const held = apply(G, found.x).map((value, i) => found.z[i] > h[i] - value)
        const fixed = task.A.map((row) => [...row, ...new Array<number>(n - 18).fill(0)])
        A = [...A, ...fixed, ...G.filter((_, i) => held[i])]
        b = [...b, ...apply(fixed, found.x), ...h.filter((_, i) => held[i])]
        G = G.filter((_, i) => !held[i])
        h = h.filter((_, i) => !held[i])
    }
    return scaled({...cost(tasks.slice(-1), n, SMALL), G, h, A, b})
}

// Joint torques that belong to accelerations and forces, from the last twelve equations.
export const torques = (t: Terms, x: Vector, stance: number[]): Vector => {
    const pushed = applyTransposed(rows(stance).map((i) => t.J[i]), x.slice(18), 18)
    return t.M.slice(6).map((row, i) => dot(row, x) + t.h[6 + i] - pushed[6 + i])
}

export const rotationVector = (R: Matrix): Vector => {
    const axis = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]].map((v) => v / 2)
    const size = norm(axis)
    return size > 1e-9 ? times(axis, Math.atan2(size, (R[0][0] + R[1][1] + R[2][2] - 1) / 2) / size) : axis
}

// Smooth transition from 0 to 1 within the given time, with its first two derivatives.
export const ramp = (time: number, length: number): [number, number, number] => {
    const s = Math.min(Math.max(time / length, 0), 1)
    return [s ** 3 * (10 - 15 * s + 6 * s * s), 30 * s * s * (1 - s) ** 2 / length, 60 * s * (1 - s) * (1 - 2 * s) / length ** 2]
}

// Position, velocity and acceleration wanted for the center of mass.
const reference = (c: Setting, home: Vector, time: number): [Vector, Vector, Vector] => {
    if (c.motion === "lift") {
        const [s, ds, dds] = ramp(time, LIFT)
        return [plus(home, AWAY, c.size * s), times(AWAY, c.size * ds), times(AWAY, c.size * dds)]
    }
    const w = 2 * Math.PI * c.rate
    const [s, ds, dds] = ramp(time, 1 / c.rate)         // starts without a jump
    const [wave, slope, bend] = [Math.sin(w * time), w * Math.cos(w * time), -w * w * Math.sin(w * time)]
    const way = [0, c.size, 0]
    return [plus(home, way, s * wave), times(way, ds * wave + s * slope), times(way, dds * wave + 2 * ds * slope + s * bend)]
}

// Tasks in the order of priority and the feet that carry load.
const wishes = (c: Setting, s: State, t: Terms, start: Terms, time: number): {tasks: Task[]; stance: number[]} => {
    const [com, velocity, acceleration] = reference(c, start.com, time)
    const unit = eye(18)
    // The first three rows of M divided by the mass are the Jacobian of the center of mass.
    const A = t.M.slice(0, 3).map((row) => times(row, 1 / MASS))
    const moving = apply(A, s.v)
    const move = {A, weight: 1, b: acceleration.map((a, i) => (
        a - STIFF * (t.com[i] - com[i]) - DAMPED * (moving[i] - velocity[i]) - t.h[i] / MASS + (i === 2 ? GRAVITY : 0)))}
    const turn = {A: unit.slice(3, 6), weight: 1, b: rotationVector(s.R).map((e, i) => -STIFF * e - DAMPED * s.v[3 + i])}
    const [first, second] = c.first === "position" ? [move, turn] : [turn, move]
    const rest = {A: unit.slice(6), weight: 0.01, b: s.q.flat().map((q, i) => -STIFF * (q - HOME[0][i % 3]) - DAMPED * s.v[6 + i])}
    if (c.motion === "sway" || time < LIFT) return {tasks: [{...first, weight: c.weight}, second, rest], stance: [0, 1, 2, 3]}
    const J = t.J.slice(0, 3)
    const [u, du, ddu] = ramp(time - LIFT, 0.4)
    const rate = apply(J, s.v)
    const swing = {A: J, weight: 1, b: [0, 0, RAISED].map((up, i) => (
        ddu * up - STIFF * (t.feet[0][i] - start.feet[0][i] - u * up) - DAMPED * (rate[i] - du * up) - t.drift[i]))}
    return {tasks: [{...first, weight: c.weight}, second, swing, rest], stance: [1, 2, 3]}
}

// The controller and the contact simulation in a loop, until the robot falls.
export const simulate = (c: Setting, seconds: number): Run => {
    let s = standing()
    const start = terms(s)
    const moments: Moment[] = []
    let [torque, failed] = [new Array<number>(12).fill(0), 0]
    for (let n = 0; n < Math.round(seconds / DT) && !fallen(s); n++) {
        const t = terms(s)
        if (n % HOLD === 0) {
            const {tasks, stance} = wishes(c, s, t, start, n * DT)
            const found = solve(t, s.v, stance, c.mu, tasks, c.method === "hierarchical")
            if (found.solved) torque = torques(t, found.x, stance).map((v, i) => Math.min(Math.max(v, -TORQUE[i]), TORQUE[i]))
            else failed++
        }
        const {state, forces} = step(s, t, torque, c.mu, DT)
        moments.push({state: s, forces, torque, com: t.com, wanted: reference(c, start.com, n * DT)[0]})
        s = state
    }
    return {moments, failed, fell: fallen(s)}
}
