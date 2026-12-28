import {Vector} from "./linalg"
import {Dynamics, rk4} from "./plants"

export interface Axis {
    low: number
    high: number
    nodes: number
    periodic?: boolean      // the node at high is then the one at low and is not stored
}

// Nodes in any dimension. The last axis varies fastest.
export type Grid = Axis[]

export const spacing = ({low, high, nodes, periodic}: Axis): number => (high - low) / (periodic ? nodes : nodes - 1)
export const count = (grid: Grid): number => grid.reduce((product, a) => product * a.nodes, 1)

export const node = (grid: Grid, index: number): Vector => {
    const x = new Array<number>(grid.length)
    for (let k = grid.length - 1, rest = index; k >= 0; k--) {
        x[k] = grid[k].low + spacing(grid[k]) * (rest % grid[k].nodes)
        rest = Math.floor(rest / grid[k].nodes)
    }
    return x
}

// Corners of the cell around x with their interpolation weights, written from place at on.
// A state outside the grid is moved to the nearest point of its boundary.
const locate = (grid: Grid, x: Vector, index: Int32Array, weight: Float64Array, at: number) => {
    const corners = 1 << grid.length
    index.fill(0, at, at + corners)
    weight.fill(1, at, at + corners)
    grid.forEach((a, k) => {
        const raw = (x[k] - a.low) / spacing(a)
        const s = a.periodic ? ((raw % a.nodes) + a.nodes) % a.nodes : Math.min(Math.max(raw, 0), a.nodes - 1)
        const cell = Math.min(Math.floor(s), a.nodes - (a.periodic ? 1 : 2))
        const share = s - cell
        for (let c = 0; c < corners; c++) {
            const side = (c >> (grid.length - 1 - k)) & 1
            index[at + c] = index[at + c] * a.nodes + (cell + side) % a.nodes
            weight[at + c] *= side ? share : 1 - share
        }
    })
}

const blend = (values: Float64Array, index: Int32Array, weight: Float64Array, at: number, corners: number): number => {
    let sum = 0
    for (let c = at; c < at + corners; c++) sum += weight[c] * values[index[c]]
    return sum
}

export const interpolate = (grid: Grid, values: Float64Array, x: Vector): number => {
    const corners = 1 << grid.length
    const [index, weight] = [new Int32Array(corners), new Float64Array(corners)]
    locate(grid, x, index, weight, 0)
    return blend(values, index, weight, 0, corners)
}

export interface Problem {
    dynamics: Dynamics
    cost: (x: Vector, u: Vector) => number      // running cost
    inputs: Vector[]                            // the finite set over which the minimum is taken
    dt: number
    grid: Grid
    target?: (x: Vector) => boolean             // states at which the motion ends
}

export interface Progress {
    values: Float64Array    // one per node
    changes: number[]       // largest change of a value in every sweep
    done: boolean
}

// Value iteration from V = 0. The states reached from the nodes are computed only once.
// It pauses after each input of that table and after each sweep, so that a page can spread the work over frames.
export function* solving(p: Problem, tol = 1e-6, limit = 5000): Generator<Progress, Progress> {
    const [n, corners] = [count(p.grid), 1 << p.grid.length]
    const states = Array.from({length: n}, (_, i) => node(p.grid, i))
    const ends = states.map((x) => p.target?.(x) ?? false)
    let progress: Progress = {values: new Float64Array(n), changes: [], done: false}
    const moves: Array<{stage: Float64Array; index: Int32Array; weight: Float64Array}> = []
    for (const u of p.inputs) {
        const [index, weight] = [new Int32Array(n * corners), new Float64Array(n * corners)]
        states.forEach((x, i) => locate(p.grid, rk4(p.dynamics, x, u, p.dt), index, weight, i * corners))
        moves.push({stage: Float64Array.from(states, (x) => p.cost(x, u) * p.dt), index, weight})
        yield progress
    }
    while (!progress.done) {
        const values = new Float64Array(n).fill(Infinity)
        for (const {stage, index, weight} of moves) {
            for (let i = 0; i < n; i++) values[i] = Math.min(values[i], stage[i] + blend(progress.values, index, weight, i * corners, corners))
        }
        let change = 0
        for (let i = 0; i < n; i++) {
            if (ends[i]) values[i] = 0
            change = Math.max(change, Math.abs(values[i] - progress.values[i]))
        }
        const changes = [...progress.changes, change]
        progress = {values, changes, done: change <= tol || changes.length >= limit}
        yield progress
    }
    return progress
}

export const solve = (p: Problem, tol?: number, limit?: number): Progress => {
    const run = solving(p, tol, limit)
    let step = run.next()
    while (!step.done) step = run.next()
    return step.value
}

// The input that attains the minimum of the Bellman equation at any state.
export const control = (p: Problem, values: Float64Array, x: Vector): Vector => {
    const costs = p.inputs.map((u) => p.cost(x, u) * p.dt + interpolate(p.grid, values, rk4(p.dynamics, x, u, p.dt)))
    return p.inputs[costs.reduce((best, c, i) => (c < costs[best] ? i : best), 0)]
}

// Closed loop with the input recomputed every dt.
export const rollout = (p: Problem, values: Float64Array, x: Vector, steps: number): {xs: Vector[]; us: Vector[]} => {
    const [xs, us]: [Vector[], Vector[]] = [[x], []]
    for (let k = 0; k < steps; k++) {
        us.push(control(p, values, xs[k]))
        xs.push(rk4(p.dynamics, xs[k], us[k], p.dt))
    }
    return {xs, us}
}

// Cost along a trajectory, with the same sum as in the Bellman equation.
export const achieved = (p: Problem, xs: Vector[], us: Vector[]): number => us.reduce((sum, u, k) => sum + p.cost(xs[k], u) * p.dt, 0)
