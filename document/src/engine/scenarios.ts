import {Design} from "./bode"
import {Obstacle} from "./cbf"
import {Detour} from "./detour"
import {Problem} from "./hjb"
import {Task} from "./ilqr"
import {Predictive, regulator} from "./invariant"
import {apply, diag, Matrix, Vector} from "./linalg"
import {linearise, lqr} from "./lqr"
import {Mpc, Planner} from "./mpc"
import {Controller, controller} from "./nonlinearMpc"
import {Noise} from "./noise"
import {cartpole, doubleIntegrator, pendulum, rk4} from "./plants"
import {box} from "./polytope"
import {Method, Transcription} from "./transcription"

// Settings shared with python/copt/control/scenarios.py.
export const BALANCE_DT = 0.05
export const Q = [1, 10, 0.1, 0.1]
export const R = 0.05
export const START: Vector = [0, 0, 0]
export const GOAL: Vector = [5.5, 0]
export const OBSTACLES: Obstacle[] = [
    {x: 1.7, y: 0.2, radius: 0.5, vx: 0, vy: 0}, {x: 3.3, y: -1.05, radius: 0.45, vx: 0, vy: 0},
    {x: 4.4, y: 2.6, radius: 0.35, vx: 0, vy: -0.45},
]
export const HANGING: Vector = [0, Math.PI, 0, 0]
export const SWING_STEPS = 75
export const SWING_FORCE = 20                           // N
export const FRICTION: Vector = [0.4, 0.25]             // Coulomb friction (N m) and viscous friction (N m s/rad)
export const [SAMPLES, TORQUE_NOISE, SPIKE] = [24, 0.05, 1.5]       // measurements, N m, N m
// Altitude loop with a crossover near 3 rad/s: lead, lag, notch on the suspension of the sensor.
export const SHAPED: Design = {gain: 2.15, lead: [0.75, 12], lag: [0.3, 0.3 / 16], notch: 12, mode: 12, delay: 0}
export const BOX = 0.2          // half-width of the target set of the minimum-time problem, in m and m/s

export const balance = (horizon: number, force = 6, track = 0.6, weights: Vector = Q, r = R): Mpc => {
    const [a, b] = linearise(cartpole, [0, 0, 0, 0], [0], BALANCE_DT)
    return {a, b, q: diag(weights), r, terminal: lqr(a, b, diag(weights), [[r]]), horizon, force, track}
}

// A robot of radius 0.2 m, a corridor and two obstacles.
export const detour = (wall: number): Detour => ({
    start: [0, 0], goal: [4.2, 0], discs: [[1.4, 0.25, 0.6], [2.9, -0.35, 0.55]], wall, points: 13,
})

export const swingUp = (): Task => ({
    dynamics: cartpole, dt: 0.04, goal: [0, 0, 0, 0], q: diag([0.1, 0.1, 0.02, 0.02]), r: [[0.02]], final: diag([200, 400, 50, 50]),
})

// The cost of swingUp() as an integral over the time, with limits of force and track.
export const swingProgram = (intervals: number, method: Method, track: number, seconds = 3): Transcription => {
    const {q, r: [[r]], final, goal, dt} = swingUp()
    return {
        task: {
            dynamics: cartpole, q: q.map((row) => row.map((v) => v / dt)), r: r / dt, final, goal, start: HANGING, force: SWING_FORCE, track, soft: 200,
        },
        mesh: Array.from({length: intervals + 1}, (_, k) => seconds * k / intervals), method, exact: true,
    }
}

// Nonlinear MPC that swings the pole up and keeps it upright.
export const swingMpc = (horizon: number, track = 0.8, scale = 1): Controller => controller({
    dynamics: cartpole, q: diag([5, 10, 0.5, 0.5]), r: 0.05, goal: [0, 0, 0, 0], start: HANGING, force: SWING_FORCE, track, soft: 200,
}, BALANCE_DT, horizon, scale)

export interface Moment {
    x: Vector
    u: number
    plan: Vector[]      // predicted states, empty for LQR
}

// Closed loop on the nonlinear cart-pole, with MPC or, without a planner, with the clipped LQR.
export const run = (mpc: Mpc, start: Vector, steps: number, planner?: Planner): Moment[] => {
    const out: Moment[] = []
    let x = start
    for (let n = 0; n < steps && Math.abs(x[1]) <= Math.PI / 2; n++) {
        const planned = planner?.plan(x)
        const wanted = planned ? planned.found.x[0] : -apply(mpc.terminal.K, x)[0]
        const u = Math.min(Math.max(wanted, -mpc.force), mpc.force)
        out.push({x, u, plan: planned?.states ?? []})
        x = rk4(cartpole, x, [u], BALANCE_DT)
    }
    return [...out, {x, u: 0, plan: []}]
}

// Swing-up of the pendulum with limited torque as an infinite-horizon problem.
export const upright = (torque = 5, effort = 0.02, nodes = 100): Problem => ({
    dynamics: pendulum, dt: 0.05, cost: ([theta, omega], [u]) => 2 * (1 - Math.cos(theta)) + 0.1 * omega ** 2 + effort * u ** 2,
    inputs: Array.from({length: 11}, (_, i) => [torque * (i - 5) / 5]),
    grid: [{low: -Math.PI, high: Math.PI, nodes, periodic: true}, {low: -8, high: 8, nodes: Math.floor(nodes * 4 / 5) + 1}],
})

// Minimum time of the double integrator to the box |p|, |v| <= BOX.
export const fastest = (nodes = 161, dt = 0.1): Problem => ({
    dynamics: doubleIntegrator, dt, cost: () => 1, inputs: [[-1], [0], [1]],
    grid: [{low: -4, high: 4, nodes}, {low: -3, high: 3, nodes: Math.floor((nodes - 1) * 3 / 4) + 1}],
    target: (x) => Math.max(...x.map(Math.abs)) <= BOX + 1e-9,
})

export interface Measured {
    a: Matrix           // regressors [1, speed]
    y: Vector           // friction torque
    outliers: number[]  // rows with an additional torque
}

// Measured torque of a joint turned at constant positive speeds. Averaged over whole turns the gravity
// torque vanishes, so friction and noise remain. The outliers carry an additional torque, as when a cable catches.
export const friction = (slow: number, fast: number, count: number, seed: number): Measured => {
    const a = Array.from({length: SAMPLES}, (_, i) => [1, slow + (fast - slow) * i / (SAMPLES - 1)])
    const stream = new Noise(seed)
    const noise = stream.gaussians(a.map(() => TORQUE_NOISE))
    const y = apply(a, FRICTION).map((v, i) => v + noise[i])
    const left = a.map((_, i) => i)
    const outliers = Array.from({length: count}, () => left.splice(Math.floor(stream.uniform() * left.length), 1)[0])
    for (const i of outliers) y[i] += SPIKE
    return {a, y, outliers}
}

// A unit mass on a track that ends at p = track, shortly behind the goal at p = 0.
export const cart = (steps: number, track = 0.05, force = 1): Predictive => {
    const [a, b] = linearise(doubleIntegrator, [0, 0], [0], 0.2)
    const [q, r] = [diag([1, 0.01]), [[0.01]]]
    return regulator({a, b, states: box([-2, -1.5], [track, 1.5]), inputs: box([-force], [force])}, q, r, lqr(a, b, q, r), steps)
}

// The pendulum around the upright state with bounds on angle, angular rate and torque.
export const leaning = (steps: number, torque = 3): Predictive => {
    const [a, b] = linearise(pendulum, [0, 0], [0], 0.1)
    const [q, r] = [diag([10, 1]), [[0.1]]]
    return regulator({a, b, states: box([-0.6, -2], [0.6, 2]), inputs: box([-torque], [torque])}, q, r, lqr(a, b, q, r), steps)
}
