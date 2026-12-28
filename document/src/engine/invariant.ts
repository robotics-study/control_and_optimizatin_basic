import {horizon} from "./kkt"
import {add, apply, Matrix, multiply, plus, Vector, zeros} from "./linalg"
import {Regulator} from "./lqr"
import {contains, eliminate, intersection, Polytope, preimage, reduced, subset} from "./polytope"
import {Problem, solve} from "./qp"

// x+ = Ax + Bu with x in states and u in inputs.
export interface Constrained {
    a: Matrix
    b: Matrix
    states: Polytope
    inputs: Polytope
}

// The admissible states from which some admissible input leads into the target.
export const predecessor = ({a, b, states, inputs}: Constrained, target: Polytope): Polytope => {
    const [moved, pushed] = [multiply(target.G, a), multiply(target.G, b)]
    const none = a.map(() => 0)
    // Rows on (x, u): first Ax + Bu in target, then u in inputs.
    let joint: Polytope = {
        G: [...moved.map((row, i) => [...row, ...pushed[i]]), ...inputs.G.map((row) => [...none, ...row])], h: [...target.h, ...inputs.h],
    }
    for (let k = 0; k < b[0].length; k++) joint = eliminate(joint)
    return reduced(intersection(states, joint))
}

// The admissible states in which the input -Kx is admissible.
export const closed = ({states, inputs}: Constrained, k: Matrix): Polytope => (
    reduced(intersection(states, preimage(inputs, k.map((row) => row.map((v) => -v)))))
)

// The states from which x+ = Ax stays in the allowed set, and the last step that matters.
export const maximalAdmissible = (a: Matrix, allowed: Polytope, limit = 200): {set: Polytope; step: number} => {
    let set = reduced(allowed)
    let later = allowed
    for (let step = 0; step < limit; step++) {
        later = preimage(later, a)
        if (subset(set, later)) return {set, step}
        set = reduced(intersection(set, later))
    }
    throw new Error("no finite termination: A may not be Schur, or 0 is not an interior point")
}

// X_0 ... X_N: the states that reach the terminal set within j admissible steps.
export const feasibleSets = (c: Constrained, terminal: Polytope, steps: number): Polytope[] => {
    const sets = [reduced(intersection(c.states, terminal))]
    for (let j = 0; j < steps; j++) sets.push(predecessor(c, sets[j]))
    return sets
}

// MPC with hard constraints and the terminal constraint x_N in terminal.
export interface Predictive {
    plant: Constrained
    q: Matrix
    r: Matrix
    end: Matrix             // terminal cost x'Px / 2
    terminal: Polytope
    steps: number
}

export interface Plan {
    states: Vector[]        // x_0 ... x_N
    inputs: Vector[]        // u_0 ... u_{N-1}
    cost: number
}

// The QP in the variables (u_0, x_1, u_1, ..., x_N).
export const problem = ({plant, q, r, end, terminal, steps}: Predictive, x: Vector): Problem => {
    const [n, m] = [plant.b.length, plant.b[0].length]
    const program = horizon(plant.a, plant.b, q, r, end, x, steps)
    const G: Matrix = []
    const h: Vector = []
    for (let k = 0; k < steps; k++) {
        for (const [part, start] of [[plant.inputs, k * (n + m)], [k < steps - 1 ? plant.states : terminal, k * (n + m) + m]] as const) {
            const rows = zeros(part.h.length, program.q.length)
            part.G.forEach((g, i) => g.forEach((v, j) => {
                rows[i][start + j] = v
            }))
            G.push(...rows)
            h.push(...part.h)
        }
    }
    return {...program, G, h}
}

const form = (m: Matrix, x: Vector): number => apply(m, x).reduce((sum, v, i) => sum + v * x[i], 0)

// The optimal plan, or null if the constraints cannot be satisfied.
export const plan = (mpc: Predictive, x: Vector): Plan | null => {
    if (!contains(mpc.plant.states, x)) return null
    const [n, m] = [mpc.plant.b.length, mpc.plant.b[0].length]
    const task = problem(mpc, x)
    const found = solve(task)
    if (!found.solved) return null
    const stages = Array.from({length: mpc.steps}, (_, k) => found.x.slice(k * (n + m), (k + 1) * (n + m)))
    return {states: [x, ...stages.map((s) => s.slice(m))], inputs: stages.map((s) => s.slice(0, m)), cost: (form(mpc.q, x) + form(task.P, found.x)) / 2}
}

// MPC with the cost and the maximal admissible set of the LQR as terminal ingredients.
export const regulator = (plant: Constrained, q: Matrix, r: Matrix, lqr: Regulator, steps: number): Predictive => {
    const {set} = maximalAdmissible(add(plant.a, multiply(plant.b, lqr.K), -1), closed(plant, lqr.K))
    return {plant, q, r, end: lqr.P, terminal: set, steps}
}

// Closed loop of the linear model until a problem has no solution.
export const simulate = (mpc: Predictive, start: Vector, steps: number): {xs: Vector[]; plans: Plan[]} => {
    const xs = [start]
    const plans: Plan[] = []
    for (let k = 0; k < steps; k++) {
        const next = plan(mpc, xs[k])
        if (!next) break
        plans.push(next)
        xs.push(plus(apply(mpc.plant.a, xs[k]), apply(mpc.plant.b, next.inputs[0])))
    }
    return {xs, plans}
}
