import {add, apply, dot, eye, Matrix, multiply, plus, solve, solveMany, times, transpose, Vector, zeros} from "./linalg"
import {Dynamics, jacobians, rk4} from "./plants"

export interface Task {
    dynamics: Dynamics
    dt: number
    goal: Vector
    q: Matrix           // running cost of the state error
    r: Matrix           // running cost of the input
    final: Matrix       // cost of the last state error
}

export interface Plan {
    xs: Vector[]
    us: Vector[]
    gains: Matrix[]     // feedback u = u_k - K_k (x - x_k) around the plan
    cost: number
}

const stepOf = (task: Task): Dynamics => (x, u) => rk4(task.dynamics, x, u, task.dt)

const costOf = (task: Task, xs: Vector[], us: Vector[]): number => {
    const error = (x: Vector) => plus(x, task.goal, -1)
    const running = us.reduce((sum, u, k) => sum + dot(error(xs[k]), apply(task.q, error(xs[k]))) + dot(u, apply(task.r, u)), 0)
    const last = error(xs[xs.length - 1])
    return (running + dot(last, apply(task.final, last))) / 2
}

// Feedforward and feedback terms from a Riccati recursion along the trajectory.
const backward = (task: Task, {xs, us}: Plan, damping: number) => {
    let vx = apply(task.final, plus(xs[us.length], task.goal, -1))
    let vxx = task.final
    const ks: Vector[] = []
    const gains: Matrix[] = []
    for (let n = us.length - 1; n >= 0; n--) {
        const [a, b] = jacobians(stepOf(task), xs[n], us[n])
        const [at, bt] = [transpose(a), transpose(b)]
        const qx = plus(apply(task.q, plus(xs[n], task.goal, -1)), apply(at, vx))
        const qu = plus(apply(task.r, us[n]), apply(bt, vx))
        const bv = multiply(bt, vxx)
        const quu = add(add(task.r, multiply(bv, b)), eye(us[n].length, damping))
        const qux = multiply(bv, a)
        const k = solve(quu, qu)
        const gain = solveMany(quu, qux)
        vx = plus(qx, apply(transpose(qux), k), -1)
        const next = add(add(task.q, multiply(multiply(at, vxx), a)), multiply(transpose(qux), gain), -1)
        vxx = add(next, transpose(next)).map((row) => row.map((v) => v / 2))
        ks[n] = k
        gains[n] = gain
    }
    return {ks, gains}
}

// Roll the real dynamics out with a fraction of the feedforward step.
const forward = (task: Task, plan: Plan, ks: Vector[], gains: Matrix[], size: number): Plan => {
    const xs = [plan.xs[0]]
    const us = plan.us.map((u, n) => {
        const applied = plus(plus(u, ks[n], -size), apply(gains[n], plus(xs[n], plan.xs[n], -1)), -1)
        xs.push(stepOf(task)(xs[n], applied))
        return applied
    })
    return {xs, us, gains, cost: costOf(task, xs, us)}
}

// Every accepted trajectory, starting with the rollout of the initial inputs.
export const ilqr = (task: Task, x: Vector, us: Vector[], limit = 150): Plan[] => {
    const xs = [x]
    us.forEach((u, n) => xs.push(stepOf(task)(xs[n], u)))
    const plans: Plan[] = [{xs, us, gains: us.map((u) => zeros(u.length, x.length)), cost: costOf(task, xs, us)}]
    let damping = 1
    for (let round = 0; round < limit; round++) {
        const last = plans[plans.length - 1]
        const {ks, gains} = backward(task, last, damping)
        const better = [1, 0.5, 0.25, 0.1, 0.03].reduce<Plan | null>((found, size) => {
            if (found) return found
            const next = forward(task, last, ks, gains, size)
            return next.cost < last.cost ? next : null
        }, null)
        if (!better) {
            damping *= 10
            if (damping > 1e8) break
            continue
        }
        plans.push(better)
        damping = Math.max(damping / 5, 1e-6)
        if (last.cost - better.cost < 1e-5 * better.cost) break
    }
    return plans
}

// Follow a plan from another start with its own feedback gains, or open loop.
export const follow = (task: Task, plan: Plan, x: Vector, feedback: boolean): Vector[] => {
    const xs = [x]
    plan.us.forEach((u, n) => {
        const error = plus(xs[n], plan.xs[n], -1)
        xs.push(stepOf(task)(xs[n], feedback ? plus(u, times(apply(plan.gains[n], error), -1)) : u))
    })
    return xs
}
