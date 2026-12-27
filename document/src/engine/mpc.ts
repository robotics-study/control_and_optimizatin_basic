import {add, apply, eye, Matrix, multiply, plus, times, transpose, Vector, zeros} from "./linalg"
import {Regulator} from "./lqr"
import {Problem, Solution, solve} from "./qp"

const SOFT = 300        // price per metre and per squared metre of leaving the allowed range

export interface Mpc {
    a: Matrix
    b: Matrix           // one column: a single input
    q: Matrix
    r: number
    terminal: Regulator
    horizon: number
    force: number       // |u| <= force
    track: number       // |x_0| <= track
}

// Matrices with x_k = free[k] x + forced[k] (u_0, ..., u_{N-1}) for k = 1 .. N.
const rollout = ({a, b, horizon}: Mpc) => {
    const free: Matrix[] = []
    const forced: Matrix[] = []
    let power = eye(a.length)
    let row = zeros(a.length, horizon)
    for (let k = 0; k < horizon; k++) {
        row = multiply(a, row).map((r, i) => r.map((v, j) => (j === k ? b[i][0] : v)))
        power = multiply(a, power)
        free.push(power)
        forced.push(row)
    }
    return {free, forced}
}

export interface Planner {
    problem: (x: Vector) => Problem
    plan: (x: Vector) => {found: Solution; states: Vector[]}
}

// The matrices do not depend on the state, so they are computed once.
export const planner = (mpc: Mpc): Planner => {
    const {q, r, terminal, horizon, force, track} = mpc
    const {free, forced} = rollout(mpc)
    // The products H'W with W the cost of each predicted state.
    const weighted = forced.map((h, k) => multiply(transpose(h), k === horizon - 1 ? terminal.P : q))
    const hessian = weighted.reduce((sum, w, k) => add(sum, multiply(w, forced[k])), eye(horizon, r))
    const none = new Array<number>(horizon).fill(0)
    const unit = eye(horizon)
    const less = eye(horizon, -1)
    const first = forced.map((h) => h[0])
    // One slack variable per step makes the limit on the first state soft.
    const P = [...hessian.map((row) => [...row, ...none]), ...eye(horizon, SOFT).map((row) => [...none, ...row])]
    const G = [
        ...unit.map((row) => [...row, ...none]), ...less.map((row) => [...row, ...none]),
        ...first.map((row, i) => [...row, ...less[i]]), ...first.map((row, i) => [...times(row, -1), ...less[i]]),
        ...less.map((row) => [...none, ...row]),
    ]
    const problem = (x: Vector): Problem => {
        const drift = free.map((f) => apply(f, x))
        const slope = weighted.reduce((sum, w, k) => plus(sum, apply(w, drift[k])), none)
        return {
            P, G, q: [...slope, ...none.map(() => SOFT)],
            h: [...none.map(() => force), ...none.map(() => force), ...drift.map((d) => track - d[0]), ...drift.map((d) => track + d[0]), ...none],
        }
    }
    return {
        problem,
        plan: (x) => {
            const found = solve(problem(x))
            const inputs = found.x.slice(0, horizon)
            return {found, states: free.map((f, k) => plus(apply(f, x), apply(forced[k], inputs)))}
        },
    }
}
