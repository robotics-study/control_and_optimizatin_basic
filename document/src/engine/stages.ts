import {apply, applyTransposed, Matrix, multiply, plus, solve as solveLinear, solveMany, sparse, transpose, Vector} from "./linalg"
import {Factorization, Problem, REGULAR, Solution, solve} from "./qp"

// Quadratic programs whose unknowns form a chain of stages, as in optimal control. The cost and the equations couple only
// neighboring stages z_k and z_{k+1}, and every inequality concerns a single stage.
export interface Chain {
    sizes: number[]         // unknowns of each stage
    links: number[]         // equations between a stage and the next one
}

const ranges = (sizes: number[]): number[][] => {
    let start = 0
    return sizes.map((size) => Array.from({length: size}, () => start++))
}

const pick = (m: Matrix, rows: number[], cols: number[]): Matrix => rows.map((i) => cols.map((j) => m[i][j]))

interface Parts {
    own: Matrix             // of the cost
    couple: Matrix          // cost and equations that contain the previous stage
    across: Matrix          // equations with the previous stage, in the unknowns of this one
    rows: Array<{r: number; at: number[]; v: Vector}>       // inequalities: number, nonzero places and values
    index: number[]         // places of (z_k, y_{k-1}) in the KKT system
}

// The blocks that do not change between the iterations of the interior-point method, last stage first.
const split = ({sizes, links}: Chain, {P, q, G, A = []}: Problem): Parts[] => {
    const [z, y] = [ranges(sizes), ranges(links)]
    const stage = z.flatMap((at, k) => at.map(() => k))
    const rows: Parts["rows"][] = z.map(() => [])
    G.forEach((row, r) => {
        const at = row.flatMap((v, j) => (v === 0 ? [] : [j]))
        if (at.length) rows[stage[at[0]]].push({r, at: at.map((j) => j - z[stage[at[0]]][0]), v: at.map((j) => row[j])})
    })
    return z.map((own, k) => {
        const [link, before] = k ? [y[k - 1], z[k - 1]] : [[], []]
        return {
            own: pick(P, own, own), couple: [...pick(P, own, before), ...pick(A, link, before)], across: pick(A, link, own), rows: rows[k],
            index: [...own, ...link.map((e) => q.length + e)],
        }
    }).reverse()
}

// Block elimination of the KKT matrix of the interior-point method, last stage first. In the order (z_N, y_{N-1}),
// (z_{N-1}, y_{N-2}), ..., z_0 the matrix is block tridiagonal, so the work grows linearly with the number of stages. What is
// left of z_k after the later stages are eliminated is the Hessian of the cost-to-go, as in the Riccati recursion.
export const factorize = (chain: Chain, problem: Problem): Factorization => {
    const n = problem.q.length
    const parts = split(chain, problem)
    const last = parts.length - 1
    const [cost, below, equality] = [problem.P, problem.G, problem.A ?? []].map((m) => sparse(m, n))
    return (_, w) => {
        const blocks: Matrix[] = []
        const factors: Matrix[] = []        // solutions of block X = coupling with the previous stage
        let carried: Matrix | null = null
        parts.forEach(({own, couple, across, rows}, k) => {
            const rest: Matrix = own.map((row, i) => (carried ? plus(row, carried[i], -1) : [...row]))
            for (const {r, at, v} of rows) at.forEach((i, a) => at.forEach((j, b) => {
                rest[i][j] += w[r] * v[a] * v[b]
            }))
            blocks.push([
                ...rest.map((row, i) => [...row, ...across.map((line) => line[i])]),
                ...across.map((line, i) => [...line, ...across.map((__, j) => (i === j ? -REGULAR : 0))]),
            ])
            if (k === last) return
            factors.push(solveMany(blocks[k], couple))
            carried = multiply(transpose(couple), factors[k])
        })
        const substitute = (right: Vector): Vector => {
            const held = [parts[0].index.map((i) => right[i])]
            factors.forEach((factor, k) => {
                const now = parts[k + 1].index.map((i) => right[i])
                applyTransposed(factor, held[k], factor[0].length).forEach((v, i) => {
                    now[i] -= v
                })
                held.push(now)
            })
            const out = right.map(() => 0)
            const put = (k: number, values: Vector) => parts[k].index.forEach((i, j) => {
                out[i] = values[j]
            })
            put(last, solveLinear(blocks[last], held[last]))
            for (let k = last - 1; k >= 0; k--) {
                const known = parts[k + 1].index.slice(0, factors[k][0].length).map((i) => out[i])
                put(k, plus(solveLinear(blocks[k], held[k]), apply(factors[k], known), -1))
            }
            return out
        }
        // Weights near 1e10 of active rows cost digits, which one correction restores.
        return (right) => {
            const s = substitute(right)
            const [x, dual] = [s.slice(0, n), s.slice(n)]
            const top = plus(plus(cost.apply(x), below.transposed(below.apply(x).map((v, i) => w[i] * v))), equality.transposed(dual))
            const product = [...top, ...plus(equality.apply(x), dual, -REGULAR)]
            return plus(s, substitute(plus(right, product, -1)))
        }
    }
}

export const solver = (chain: Chain) => (problem: Problem): Solution => solve(problem, factorize(chain, problem))
