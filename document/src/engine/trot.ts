import {cross, LIMIT, pyramid} from "./forces"
import {add, apply, applyTransposed, eye, Matrix, multiply, plus, solve as solveLinear, solveMany, times, transpose, Vector, zeros} from "./linalg"
import {Problem, solve} from "./qp"
import {fallen, GRAVITY, HIP, MASS, SIDES, standing, State, step, Terms, terms, THIGH, TORQUE} from "./quadruped"
import {DT, ramp} from "./wholeBody"

// Convex model predictive control of a trotting Go2 with the single rigid body model.

export const [PERIOD, STANCE] = [0.4, 0.2]      // of the gait, and time of one foot on the ground, in seconds
const OFFSET: Vector = [0, 0.5, 0.5, 0]         // phase of FL FR RL RR
export const [STEP, EVERY] = [0.04, 16]         // step of the prediction in seconds, integration steps between solutions
const [CLEARANCE, REACH] = [0.07, 0.2]          // height of a swing foot, largest step from below the hip, meters
const [STIFF, DAMPED] = [900, 60]               // feedback of a swing foot, in 1/s^2 and 1/s
export const KICK = 0.05                        // duration of a push in seconds
// Weights of roll, pitch, yaw, position, angular velocity and velocity, and of the forces.
const Q: Vector = [60, 60, 10, 0, 0, 60, 0.3, 0.3, 0.3, 2, 2, 0.5]
const R = 2e-5

// Single rigid body that stands for the robot.
export interface Body {
    mass: number
    inertia: Matrix
    height: number      // of the center of mass
}

export interface Setting {
    speed: number       // commanded forward velocity in m/s
    turn: number        // commanded yaw rate in rad/s
    horizon: number
    mu: number          // friction coefficient of the ground
    assumed: number     // friction coefficient in the program
    push: Vector        // impulse on the trunk in N s, forwards and to the left
    when: number        // time of the push in seconds
    held: boolean       // inertia with the feet in place, otherwise with locked joints
}

export interface Moment {
    state: State
    forces: Matrix      // contact forces, one row per foot
    planned: Matrix     // forces of the program
    velocity: Vector    // of the center of mass
    com: Vector
}

export interface Run {
    moments: Moment[]
    failed: number      // programs without a solution
    fell: boolean
}

// Mass, and inertia about the center of mass for a rotation of the trunk in the standing pose.
// With held the feet stay in place while the trunk turns, otherwise the joints are locked.
export const body = (held: boolean): Body => {
    const s = standing()
    const t = terms(s)
    const follow = held
        ? solveMany(t.J.map((row) => row.slice(6)), t.J.map((row) => row.slice(0, 6))).map((row) => times(row, -1))
        : zeros(12, 6)
    const turn = [...cross(plus(t.com, s.p, -1)), ...eye(3)]        // acceleration of the trunk for a fixed center of mass
    const top = t.M.slice(0, 6)
    const joined = add(top.map((row) => row.slice(0, 6)), multiply(top.map((row) => row.slice(6)), follow))
    const moment = multiply(multiply(transpose(turn), joined), turn)
    return {mass: MASS, inertia: moment.map((row, i) => row.map((v, j) => (v + moment[j][i]) / 2)), height: t.com[2]}
}

// Part of the gait period that has passed for every foot. A foot carries load at first.
const phases = (time: number): Vector => OFFSET.map((offset) => (time / PERIOD + offset + 1e-9) % 1)

export const loaded = (time: number): number[] => phases(time).flatMap((phase, i) => (phase < STANCE / PERIOD ? [i] : []))

export const heading = (yaw: number): Matrix => [[Math.cos(yaw), -Math.sin(yaw), 0], [Math.sin(yaw), Math.cos(yaw), 0], [0, 0, 1]]

// Roll, pitch and yaw with R = Rz(yaw) Ry(pitch) Rx(roll).
export const euler = (R: Matrix): Vector => [
    Math.atan2(R[2][1], R[2][2]), -Math.asin(Math.min(Math.max(R[2][0], -1), 1)), Math.atan2(R[1][0], R[0][0]),
]

// x' = A x + B f + d for x = (roll, pitch, yaw, position, angular velocity, velocity).
// The system matrix of the continuous-time model has the square zero, so this is exact.
export const model = (b: Body, yaw: number, arms: Matrix, dt: number): {A: Matrix; B: Matrix; d: Vector} => {
    const turn = heading(yaw)
    const back = transpose(turn)
    const inverse = multiply(multiply(turn, solveMany(b.inertia, eye(3))), back)
    const moments = arms.map((r) => multiply(inverse, cross(r)))
    const spin = [0, 1, 2].map((i) => moments.flatMap((m) => m[i]))
    const slide = eye(3, 1 / b.mass).map((row) => arms.flatMap(() => row))
    const A = eye(12)
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) A[i][6 + j] = dt * back[i][j]
        A[3 + i][9 + i] = dt
    }
    const once = (row: Vector) => times(row, dt)
    const twice = (row: Vector) => times(row, dt * dt / 2)
    const B = [...multiply(back, spin).map(twice), ...slide.map(twice), ...spin.map(once), ...slide.map(once)]
    const d = new Array<number>(12).fill(0)
    ;[d[5], d[11]] = [-GRAVITY * dt * dt / 2, -GRAVITY * dt]
    return {A, B, d}
}

// free and forced with (x_1, ..., x_N) = free + forced f. feet[k] holds the loaded feet.
export const predict = (b: Body, x: Vector, wanted: Matrix, feet: Matrix[]): {free: Vector; forced: Matrix} => {
    const total = feet.reduce((sum, points) => sum + 3 * points.length, 0)
    let [state, row, start] = [x, zeros(12, total), 0]
    const free: Vector = []
    const forced: Matrix = []
    feet.forEach((points, k) => {
        const {A, B, d} = model(b, wanted[k][2], points.map((r) => plus(r, wanted[k].slice(3, 6), -1)), STEP)
        state = plus(apply(A, state), d)
        row = multiply(A, row)
        for (let i = 0; i < 12; i++) for (let j = 0; j < 3 * points.length; j++) row[i][start + j] = B[i][j]
        start += 3 * points.length
        free.push(...state)
        forced.push(...row)
    })
    return {free, forced}
}

// Condensed program over the forces of the loaded feet. Row k of wanted belongs to x_k.
export const program = (b: Body, x: Vector, wanted: Matrix, feet: Matrix[], mu: number): Problem => {
    const {free, forced} = predict(b, x, wanted, feet)
    const n = forced[0].length
    const weighted = forced.map((row, i) => times(row, Q[i % 12]))
    const gap = plus(free, wanted.slice(1).flat(), -1)
    const limits = [...pyramid(mu), [0, 0, 1]]
    const count = n / 3
    const G = Array.from({length: count}, (_, i) => limits.map((row) => {
        const wide = new Array<number>(n).fill(0)
        row.forEach((v, j) => (wide[3 * i + j] = v))
        return wide
    })).flat()
    return {P: add(multiply(transpose(forced), weighted), eye(n, R)), q: applyTransposed(weighted, gap, n), G, h: G.map((_, i) => (i % 5 === 4 ? LIMIT : 0))}
}

// Points of touchdown, one row per foot, for the center of mass at p (Raibert, 1986).
export const footholds = (p: Vector, yaw: number, velocity: Vector, command: Vector): Matrix => {
    const turn = heading(yaw)
    const pendulum = Math.sqrt(p[2] / GRAVITY)
    const reach = [0, 1].map((i) => Math.min(Math.max(STANCE / 2 * velocity[i] + pendulum * (velocity[i] - command[i]), -REACH), REACH))
    return SIDES.map(([front, left]) => {
        const hip = apply(turn, [front * HIP[0], left * (HIP[1] + THIGH), 0])
        return [p[0] + hip[0] + reach[0], p[1] + hip[1] + reach[1], 0]
    })
}

// Forces of the first step, one row per foot. yaw is the reference of the heading.
export const plan = (c: Setting, b: Body, x: Vector, yaw: number, command: Vector, feet: Matrix, time: number): {forces: Matrix; solved: boolean} => {
    const wanted = Array.from({length: c.horizon + 1}, (_, k) => {
        const ahead = k * STEP
        return [0, 0, yaw + c.turn * ahead, ...plus([x[3], x[4], b.height], command, ahead), 0, 0, c.turn, ...command]
    })
    let places = new Map(feet.map((r, i) => [i, r]))
    const points = Array.from({length: c.horizon}, (_, k) => {
        const next = footholds(wanted[k].slice(3, 6), wanted[k][2], command, command)
        // A foot that lands later than the first step stands where the reference puts it.
        places = new Map(loaded(time + k * STEP).map((i) => [i, places.get(i) ?? next[i]]))
        return [...places.values()]
    })
    const found = solve(program(b, x, wanted, points, c.assumed))
    const forces = zeros(4, 3)
    loaded(time).forEach((i, k) => (forces[i] = found.x.slice(3 * k, 3 * k + 3)))
    return {forces, solved: found.solved}
}

// Acceleration of a foot that moves from its last stance to the next foothold.
const swing = (t: Terms, v: Vector, leg: number, start: Vector, goal: Vector, passed: number): Vector => {
    const length = PERIOD - STANCE
    const [u, du, ddu] = ramp(passed, length)
    const w = Math.PI / length
    const rate = apply(t.J.slice(3 * leg, 3 * leg + 3), v)
    const lift = [CLEARANCE * Math.sin(w * passed) ** 2, CLEARANCE * w * Math.sin(2 * w * passed), 2 * CLEARANCE * w * w * Math.cos(2 * w * passed)]
    return [0, 1, 2].map((i) => {
        const way = goal[i] - start[i]
        const [place, speed, bend] = i < 2 ? [start[i] + u * way, du * way, ddu * way] : lift
        return bend + STIFF * (place - t.feet[leg][i]) + DAMPED * (speed - rate[i])
    })
}

// The controller on the full model of the robot, until it falls.
export const simulate = (c: Setting, seconds: number): Run => {
    const b = body(c.held)
    let s = standing()
    let [planned, yaw, failed] = [zeros(4, 3), 0, 0]
    const lifted = terms(s).feet
    const moments: Moment[] = []
    for (let n = 0; n < Math.round(seconds / DT) && !fallen(s); n++) {
        const time = n * DT
        const t = terms(s)
        const angles = euler(s.R)
        const velocity = apply(t.M.slice(0, 3), s.v).map((v) => v / MASS)
        const on = loaded(time)
        const turn = heading(angles[2])
        const command = apply(turn, [c.speed * Math.min(2 * time, 1), 0, 0])
        for (const i of on) lifted[i] = t.feet[i]
        if (n % EVERY === 0) {
            const off = angles[2] - yaw
            const near = yaw + off - 2 * Math.PI * Math.floor((off + Math.PI) / (2 * Math.PI))
            const found = plan(c, b, [angles[0], angles[1], near, ...t.com, ...s.v.slice(3, 6), ...velocity], yaw, command, t.feet, time)
            planned = found.forces
            if (!found.solved) failed++
        }
        const torque = phases(time).flatMap((phase, leg) => {
            const [rows, joint] = [3 * leg, 6 + 3 * leg]
            const J = t.J.slice(rows, rows + 3).map((row) => row.slice(joint, joint + 3))
            const bias = t.h.slice(joint, joint + 3)
            if (on.includes(leg)) return plus(bias, applyTransposed(J, planned[leg], 3), -1)
            const passed = phase * PERIOD - STANCE
            const ahead = PERIOD - STANCE - passed
            const goal = footholds([t.com[0] + ahead * velocity[0], t.com[1] + ahead * velocity[1], t.com[2]], angles[2], velocity, command)[leg]
            const wanted = swing(t, s.v, leg, lifted[leg], goal, passed)
            const M = t.M.slice(joint, joint + 3).map((row) => row.slice(joint, joint + 3))
            return plus(bias, apply(M, solveLinear(J, plus(wanted, t.drift.slice(rows, rows + 3), -1))))
        }).map((v, i) => Math.min(Math.max(v, -TORQUE[i]), TORQUE[i]))
        const push = time >= c.when && time < c.when + KICK ? times(apply(turn, [...c.push, 0]), 1 / KICK) : undefined
        const {state, forces} = step(s, t, torque, c.mu, DT, push)
        moments.push({state: s, forces, planned, velocity, com: t.com})
        yaw += c.turn * DT
        s = state
    }
    return {moments, failed, fell: fallen(s)}
}
