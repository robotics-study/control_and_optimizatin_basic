import {Obstacle} from "./cbf"
import {Task} from "./ilqr"
import {apply, diag, Vector} from "./linalg"
import {linearise, lqr} from "./lqr"
import {Mpc, Planner} from "./mpc"
import {cartpole, rk4} from "./plants"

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

export const balance = (horizon: number, force = 6, track = 0.6, weights: Vector = Q, r = R): Mpc => {
    const [a, b] = linearise(cartpole, [0, 0, 0, 0], [0], BALANCE_DT)
    return {a, b, q: diag(weights), r, terminal: lqr(a, b, diag(weights), [[r]]), horizon, force, track}
}

export const swingUp = (): Task => ({
    dynamics: cartpole, dt: 0.04, goal: [0, 0, 0, 0], q: diag([0.1, 0.1, 0.02, 0.02]), r: [[0.02]], final: diag([200, 400, 50, 50]),
})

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
