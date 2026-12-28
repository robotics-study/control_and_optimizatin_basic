import {DEFAULTS, Point, Settings, solve} from "./admm"
import {apply, applyTransposed, dot, eye, Matrix, multiply, plus, transpose, Vector} from "./linalg"
import {Mpc, planner} from "./mpc"
import {cartpole, rk4} from "./plants"
import {Problem} from "./qp"
import {BALANCE_DT} from "./scenarios"

// The QP of the cart-pole MPC with hard limits, in two sets of variables, and its closed loop.
export interface Changed {
    problem: Problem
    turn: Matrix            // u = turn v + offset
    offset: Vector
}

export interface Limited {
    hard: (x: Vector) => Problem
    deviations: (x: Vector) => Changed
}

// The inputs u_k = v_k - K x_k along the linear prediction from x.
const inputs = ({a, b, terminal}: Mpc, x: Vector, v: Vector): Vector => {
    let state = x
    return v.map((push) => {
        const u = push - dot(terminal.K[0], state)
        state = apply(a, state).map((e, i) => e + b[i][0] * u)
        return u
    })
}

export const limited = (mpc: Mpc): Limited => {
    const big = mpc.horizon
    const {problem} = planner(mpc)
    // The QP of the planner without slack variables. It has no solution for some states.
    const hard = (x: Vector): Problem => {
        const soft = problem(x)
        const cut = (rows: Matrix) => rows.map((row) => row.slice(0, big))
        return {P: cut(soft.P.slice(0, big)), q: soft.q.slice(0, big), G: cut(soft.G.slice(0, 4 * big)), h: soft.h.slice(0, 4 * big)}
    }
    const still = mpc.a.map(() => 0)
    const turn = transpose(eye(big).map((e) => inputs(mpc, still, e)))
    const plain = hard(still)
    const [P, G] = [multiply(transpose(turn), multiply(plain.P, turn)), multiply(plain.G, turn)]
    return {
        hard,
        // The same QP in the deviations v from the LQR input.
        deviations: (x) => {
            const {q, h} = hard(x)
            const offset = inputs(mpc, x, turn.map(() => 0))
            return {
                problem: {P, G, q: applyTransposed(turn, plus(apply(plain.P, offset), q), big), h: plus(h, apply(plain.G, offset), -1)},
                turn, offset,
            }
        },
    }
}

export interface Loop {
    states: Vector[]
    forces: number[]
    iterations: number[]    // ADMM iterations per sampling instant
}

// The solution one sampling instant later: every sequence moves up and ends with zero.
const shifted = ({x, y}: Point, horizon: number): Point => ({
    x: x.map((_, i) => x[i + 1] ?? 0), y: y.map((_, i) => ((i + 1) % horizon ? y[i + 1] : 0)),
})

// MPC with hard limits on the nonlinear cart-pole, where ADMM solves the QP in v.
export const regulate = (mpc: Mpc, x: Vector, steps: number, settings: Partial<Settings>, warm: boolean): Loop => {
    const {deviations} = limited(mpc)
    const loop: Loop = {states: [x], forces: [], iterations: []}
    let start: Point | null = null
    for (let k = 0; k < steps; k++) {
        const state = loop.states[k]
        const {problem, turn, offset} = deviations(state)
        const found = solve(problem, {...DEFAULTS, ...settings}, start)
        start = warm ? shifted(found, mpc.horizon) : null
        const u = Math.min(mpc.force, Math.max(-mpc.force, dot(turn[0], found.x) + offset[0]))
        loop.forces.push(u)
        loop.iterations.push(found.primal.length)
        loop.states.push(rk4(cartpole, state, [u], BALANCE_DT))
    }
    return loop
}
