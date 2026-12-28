import {ilqr, Plan, Task} from "./ilqr"
import {add, apply, diag, Matrix, plus, transpose, Vector} from "./linalg"
import {linearise, lqr, riccati} from "./lqr"
import {cartpole, Dynamics, jacobians, rk4} from "./plants"
import {HANGING, SWING_STEPS, swingUp} from "./scenarios"

const Q = diag([10, 10, 1, 1])              // cost of the deviation from the plan
const R = [[0.1]]
export const LIMIT = 20                     // N
const HOLD = 50                             // periods of regulation at the goal after the end of the plan

// Gains and cost matrices along x+ = A_k x + B_k u, backwards from the final cost.
export const tvlqr = (steps: Array<[Matrix, Matrix]>, q: Matrix, r: Matrix, final: Matrix) => {
    const gains: Matrix[] = []
    const costs: Matrix[] = []
    costs[steps.length] = final
    for (let k = steps.length - 1; k >= 0; k--) {
        const [gain, p] = riccati(...steps[k], q, r, costs[k + 1])
        gains[k] = gain
        costs[k] = add(p, transpose(p)).map((row) => row.map((v) => v / 2))
    }
    return {gains, costs}
}

// A planned swing-up, extended by regulation at the upright state.
export interface Tracker {
    task: Task
    xs: Vector[]
    us: Vector[]
    varying: Matrix[]   // gains of the time-varying LQR
    costs: Matrix[]
    fixed: Matrix       // gain of the LQR at the upright state
}

// The swing-up of the iLQR page.
export const planned = (): Plan => {
    const plans = ilqr(swingUp(), HANGING, Array.from({length: SWING_STEPS}, () => [0]))
    return plans[plans.length - 1]
}

export const tracker = (plan: Plan): Tracker => {
    const task = swingUp()
    const step: Dynamics = (x, u) => rk4(task.dynamics, x, u, task.dt)
    const hold = lqr(...linearise(cartpole, task.goal, [0], task.dt), Q, R)
    const {gains, costs} = tvlqr(plan.us.map((u, k) => jacobians(step, plan.xs[k], u)), Q, R, hold.P)
    const after = <V,>(v: V): V[] => new Array<V>(HOLD).fill(v)
    return {
        task, xs: [...plan.xs.slice(0, -1), task.goal, ...after(task.goal)], us: [...plan.us, ...after([0])],
        varying: [...gains, ...after(hold.K)], costs: [...costs, ...after(hold.P)], fixed: hold.K,
    }
}

export type Mode = "open" | "fixed" | "varying"

// Nonlinear closed loop with the planned force alone, the gain of the upright state or the time-varying gain.
// push is added to the state at the step when. drag (N s/m) is friction that the plan does not contain.
export const follow = (t: Tracker, mode: Mode, push: Vector, when: number, drag = 0): {xs: Vector[]; us: number[]} => {
    const rolling: Dynamics = (x, [u]) => cartpole(x, [u - drag * x[2]])
    const xs = [t.xs[0]]
    const us = t.us.map(([planned], k) => {
        if (k === when) xs[k] = plus(xs[k], push)
        const gain = mode === "fixed" ? t.fixed : t.varying[k]
        const wanted = mode === "open" ? planned : planned - apply(gain, plus(xs[k], t.xs[k], -1))[0]
        const u = Math.min(Math.max(wanted, -LIMIT), LIMIT)
        xs.push(rk4(rolling, xs[k], [u], t.task.dt))
        return u
    })
    return {xs, us}
}
