import {dot, eye, largest, Matrix, multiply, norm, plus, times, Vector} from "./linalg"

// {x : Gx <= h}. Functions that need vertices work in the plane. The others work in any dimension.
export interface Polytope {
    G: Matrix
    h: Vector
}

const FAR = 1e4             // half-width of the square that is clipped
const CLOSE = 1e-9          // shorter edges and smaller violations are treated as zero

export const contains = ({G, h}: Polytope, x: Vector, tolerance = CLOSE): boolean => G.every((g, i) => dot(g, x) <= h[i] + tolerance)

// low <= x <= high
export const box = (low: Vector, high: Vector): Polytope => ({G: [...eye(low.length), ...eye(low.length, -1)], h: [...high, ...times(low, -1)]})

export const intersection = (...sets: Polytope[]): Polytope => ({G: sets.flatMap((s) => s.G), h: sets.flatMap((s) => s.h)})

// {x : Ax in target}. A need not be invertible.
export const preimage = ({G, h}: Polytope, a: Matrix): Polytope => ({G: multiply(G, a), h})

// {x : (x, u) in joint for some number u}, by Fourier-Motzkin elimination of the last variable.
// A row with a positive coefficient of u is an upper bound on u, one with a negative coefficient a
// lower bound. Some u exists if no lower bound exceeds an upper bound.
export const eliminate = ({G, h}: Polytope): Polytope => {
    const rows = G.map((g, i) => ({last: g[g.length - 1], row: [...g.slice(0, -1), h[i]]}))
    const scaled = (sign: number) => rows.filter(({last}) => sign * last > 1e-12).map(({last, row}) => times(row, 1 / Math.abs(last)))
    const [above, below] = [scaled(1), scaled(-1)]
    const kept = [...rows.filter(({last}) => Math.abs(last) <= 1e-12).map(({row}) => row), ...above.flatMap((u) => below.map((l) => plus(u, l)))]
    return {G: kept.map((row) => row.slice(0, -1)), h: kept.map((row) => row[row.length - 1])}
}

interface Edge {
    from: Vector
    row: number             // row of the polytope that forms the edge, -1 for the square
}

// Vertices in counterclockwise order, each with the edge that follows it. Without a feasible point
// there are none. A half-plane that does not cut the polygon formed by the previous rows is
// redundant and leaves no edge.
const clip = ({G, h}: Polytope): Edge[] => {
    let edges: Edge[] = [[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]].map((from) => ({from, row: -1}))
    for (let row = 0; row < G.length; row++) {
        const size = norm(G[row])
        if (size <= 1e-12) {        // the row reads 0 <= h
            if (h[row] < -CLOSE) return []
            continue
        }
        const depth = edges.map(({from}) => (dot(G[row], from) - h[row]) / size)
        if (Math.max(0, ...depth) <= CLOSE) continue
        edges = edges.flatMap((edge, i) => {
            const j = (i + 1) % edges.length
            const [inside, after] = [depth[i] <= 0, depth[j] <= 0]
            const kept = inside ? [edge] : []
            if (inside === after) return kept
            const from = plus(edge.from, plus(edges[j].from, edge.from, -1), depth[i] / (depth[i] - depth[j]))
            return [...kept, {from, row: inside ? row : edge.row}]
        })
    }
    return edges.filter(({from}, i) => largest(plus(edges[(i + 1) % edges.length].from, from, -1)) > CLOSE)
}

const bounded = (polytope: Polytope): Edge[] => {
    const edges = clip(polytope)
    if (edges.some(({row}) => row < 0)) throw new Error("the set is not bounded")
    return edges
}

export const vertices = (polytope: Polytope): Vector[] => bounded(polytope).map(({from}) => from)

// The same set without redundant rows. The remaining rows have unit normals.
export const reduced = (polytope: Polytope): Polytope => {
    const rows = bounded(polytope).map(({row}) => row)
    if (!rows.length) throw new Error("the set has no interior")
    const sizes = rows.map((i) => norm(polytope.G[i]))
    return {G: rows.map((i, k) => times(polytope.G[i], 1 / sizes[k])), h: rows.map((i, k) => polytope.h[i] / sizes[k])}
}

export const area = (polytope: Polytope): number => {
    const v = vertices(polytope)
    return v.reduce((sum, [x, y], i) => {
        const [p, q] = v[(i + 1) % v.length]
        return sum + (x * q - y * p) / 2
    }, 0)
}

// Whether inner lies in outer. A linear function is largest at a vertex.
export const subset = (inner: Polytope, outer: Polytope, tolerance = CLOSE): boolean => vertices(inner).every((v) => contains(outer, v, tolerance))
