import {pyramid} from "./forces"
import {apply, dot, eye, Matrix, multiply, norm, plus, solveMany, times, transpose, Vector, zeros} from "./linalg"
import {solve} from "./qp"

// Rigid-body dynamics of the Unitree Go2 with a floating base: 13 bodies, 18 velocities.
// M(q) dv + h(q, v) = S' torque + J(q)' force,   v = (trunk velocity, trunk angular velocity, joints)
// Both trunk velocities are expressed in the world frame. Masses and inertias are those of
// go2_mjx.xml in MuJoCo Menagerie (third_party/unitree_go2/LICENSE).

export const GRAVITY = 9.81
export const HIP: Vector = [0.1934, 0.0465, 0]          // front left leg, in meters
export const [THIGH, SHANK] = [0.0955, 0.213]
const SOLE: Vector = [-0.002, 0, -0.213]         // center of the spherical foot in the frame of the calf
export const RADIUS = 0.0175                            // of the foot
export const TORQUE: Vector = [0, 1, 2, 3].flatMap(() => [24, 24, 45.43])   // limits of hip, thigh and calf in N m
export const HOME: Matrix = [0, 1, 2, 3].map(() => [0, 0.9, -1.8])
export const SIDES: Matrix = [[1, 1], [1, -1], [-1, 1], [-1, -1]]           // front/rear and left/right of FL FR RL RR
const NEAR = 0.02       // feet below this height may touch the ground within one step

interface Link {
    mass: number
    com: Vector         // in the frame of the link
    inertia: Matrix     // about the center of mass
}

export interface State {
    p: Vector           // origin of the trunk
    R: Matrix           // rotation of the trunk
    q: Matrix           // joint angles, one row per leg
    v: Vector           // 18 velocities
}

export interface Terms {
    M: Matrix           // mass matrix
    h: Vector           // Coriolis, centrifugal and gravity terms
    com: Vector
    feet: Matrix        // positions of the feet, one row per leg
    J: Matrix           // Jacobian of the feet, 12 x 18
    drift: Vector       // dJ/dt v
}

// Link of the front left leg, mirrored for the other legs.
const link = (mass: number, com: Vector, [xx, yy, zz, xy, xz, yz]: Vector, front = 1, left = 1): Link => {
    const mirror = [front, left, 1]
    const full = [[xx, xy, xz], [xy, yy, yz], [xz, yz, zz]]
    return {mass, com: com.map((c, i) => c * mirror[i]), inertia: full.map((row, i) => row.map((v, j) => v * mirror[i] * mirror[j]))}
}

const TRUNK = link(6.921, [0.021112, 0, -0.005366], [0.02448, 0.098077, 0.1070002, 0.0001217, 0.0014848, -0.0000312])
const LEGS = SIDES.map(([front, left]) => [
    link(0.678, [-0.0054, 0.00194, -0.000105], [0.00048, 0.000884, 0.000596, -0.000003, 0.0000011, -0.0000014], front, left),
    link(1.152, [-0.00374, -0.0223, -0.0327], [0.00584, 0.0058, 0.00103, 0.0000872, -0.000289, 0.000808], 1, left),
    link(0.241352, [0.006296, -0.000622, -0.141417], [0.0014635, 0.00149, 0.0000533, 0.0000002, 0.000006, 0.0000122], 1, left),
])
export const MASS = TRUNK.mass + LEGS.flat().reduce((sum, part) => sum + part.mass, 0)

export const crossed = ([a, b, c]: Vector, [x, y, z]: Vector): Vector => [b * z - c * y, c * x - a * z, a * y - b * x]

// Rotation by the angle |w| about the axis w (Rodrigues' formula).
export const rotation = (w: Vector): Matrix => {
    const angle = norm(w)
    const [s, c] = angle > 1e-9 ? [Math.sin(angle) / angle, (1 - Math.cos(angle)) / angle ** 2] : [1, 0.5]
    const [x, y, z] = w
    return [
        [1 - c * (y * y + z * z), c * x * y - s * z, c * x * z + s * y],
        [c * x * y + s * z, 1 - c * (x * x + z * z), c * y * z - s * x],
        [c * x * z - s * y, c * y * z + s * x, 1 - c * (x * x + y * y)],
    ]
}

// One velocity's share in the motion of a body: column of the Jacobian.
interface Column {
    index: number
    linear: Vector
    angular: Vector
}

// Mass matrix, bias force and foot Jacobian, summed over the bodies.
export const terms = ({p, R: base, q, v}: State): Terms => {
    const M = zeros(18, 18)
    const h = new Array<number>(18).fill(0)
    const J = zeros(12, 18)
    const drift = new Array<number>(12).fill(0)
    const feet: Matrix = []
    let moment: Vector = [0, 0, 0]
    const unit = eye(3)

    // Velocity of the point p + r and angular velocity of its body.
    const columns = (r: Vector, axes: Vector[], origins: Vector[], leg: number): Column[] => [
        ...unit.map((e, i) => ({index: i, linear: e, angular: [0, 0, 0]})),
        ...unit.map((e, i) => ({index: 3 + i, linear: crossed(e, r), angular: e})),
        ...axes.map((axis, j) => ({index: 6 + 3 * leg + j, linear: crossed(axis, plus(r, origins[j], -1)), angular: axis})),
    ]
    // Newton-Euler terms of one body, projected on the 18 velocities.
    const include = (part: Link, R: Matrix, r: Vector, cols: Column[], spin: Vector, a: Vector, turn: Vector) => {
        const inertia = multiply(multiply(R, part.inertia), transpose(R))
        const force = [part.mass * a[0], part.mass * a[1], part.mass * (a[2] + GRAVITY)]
        const torque = plus(apply(inertia, turn), crossed(spin, apply(inertia, spin)))
        const turned = cols.map((c) => apply(inertia, c.angular))
        cols.forEach((c, i) => {
            h[c.index] += dot(c.linear, force) + dot(c.angular, torque)
            for (let j = 0; j <= i; j++) {
                const m = part.mass * dot(c.linear, cols[j].linear) + dot(turned[i], cols[j].angular)
                M[c.index][cols[j].index] += m
                if (i !== j) M[cols[j].index][c.index] += m
            }
        })
        moment = plus(moment, r, part.mass)
    }
    // Acceleration of a point at the distance d from a point with the acceleration a, both on one body.
    const carried = (a: Vector, turn: Vector, spin: Vector, d: Vector) => plus(plus(a, crossed(turn, d)), crossed(spin, crossed(spin, d)))

    const still = [0, 0, 0]
    const middle = apply(base, TRUNK.com)
    include(TRUNK, base, middle, columns(middle, [], [], 0), v.slice(3, 6), carried(still, still, v.slice(3, 6), middle), still)
    LEGS.forEach((parts, leg) => {
        const [front, left] = SIDES[leg]
        const offsets = [[HIP[0] * front, HIP[1] * left, HIP[2]], [0, left * THIGH, 0], [0, 0, -SHANK]]
        let [R, origin, spin] = [base, still, v.slice(3, 6)]
        let [a, turn] = [still, still]      // accelerations of the origin and the frame for dv = 0
        const axes: Vector[] = []
        const origins: Vector[] = []
        parts.forEach((part, j) => {
            const offset = apply(R, offsets[j])
            a = carried(a, turn, spin, offset)
            origin = plus(origin, offset)
            const local = unit[Math.min(j, 1)]      // the hip turns about x, thigh and calf about y
            const [axis, rate] = [apply(R, local), v[6 + 3 * leg + j]]
            turn = plus(turn, crossed(spin, axis), rate)
            spin = plus(spin, axis, rate)
            R = multiply(R, rotation(times(local, q[leg][j])))
            axes.push(axis)
            origins.push(origin)
            const d = apply(R, part.com)
            const r = plus(origin, d)
            include(part, R, r, columns(r, axes, origins, leg), spin, carried(a, turn, spin, d), turn)
        })
        const d = apply(R, SOLE)
        const r = plus(origin, d)
        feet.push(plus(p, r))
        for (const {index, linear} of columns(r, axes, origins, leg)) linear.forEach((x, i) => {
            J[3 * leg + i][index] = x
        })
        carried(a, turn, spin, d).forEach((x, i) => {
            drift[3 * leg + i] = x
        })
    })
    return {M, h, com: plus(p, moment, 1 / MASS), feet, J, drift}
}

// At rest with the trunk level and the feet on the ground.
export const standing = (): State => {
    const s = {p: [0, 0, 0], R: eye(3), q: HOME, v: new Array<number>(18).fill(0)}
    return {...s, p: [0, 0, -Math.min(...terms(s).feet.map(([, , z]) => z))]}
}

// Advance by dt with contact at the feet. Returns the state and the forces, one row per foot.
// The forces solve the convex contact problem of Anitescu (2006): the smallest change of the free motion,
// measured by kinetic energy, for which no foot enters the ground. push is an external force on the trunk.
export const step = (s: State, t: Terms, torque: Vector, mu: number, dt: number, push: Vector = [0, 0, 0]): {state: State; forces: Matrix} => {
    const load = t.h.map((h, i) => (i < 6 ? push[i] ?? 0 : torque[i - 6]) - h)
    const near = [0, 1, 2, 3].filter((i) => t.feet[i][2] < NEAR)
    const J = near.flatMap((i) => t.J.slice(3 * i, 3 * i + 3))
    const moved = solveMany(t.M, load.map((v, i) => [v, ...J.map((row) => row[i])]))
    let free = s.v.map((v, i) => v + dt * moved[i][0])
    const forces = zeros(4, 3)
    if (near.length) {
        const answer = moved.map((row) => row.slice(1))
        // A foot above the ground may close its gap within the step. A foot below it is lifted slowly,
        // because a fast correction would add energy.
        const gaps = near.map((i) => t.feet[i][2] / dt)
        const speed = apply(J, free).map((v, i) => (i % 3 === 2 ? v + gaps[(i - 2) / 3] * (gaps[(i - 2) / 3] > 0 ? 1 : 0.1) : v))
        const cone = pyramid(mu)
        const G = near.flatMap((_, i) => cone.map((row) => near.flatMap((_, j) => (i === j ? row : [0, 0, 0]))))
        const {x} = solve({P: multiply(J, answer).map((row) => times(row, dt)), q: speed, G, h: G.map(() => 0)})
        near.forEach((i, k) => {
            forces[i] = x.slice(3 * k, 3 * k + 3)
        })
        free = plus(free, apply(answer, x), dt)
    }
    const state = {
        p: plus(s.p, free.slice(0, 3), dt), R: multiply(rotation(times(free.slice(3, 6), dt)), s.R),
        q: s.q.map((row, i) => plus(row, free.slice(6 + 3 * i, 9 + 3 * i), dt)), v: free,
    }
    return {state, forces}
}

// The trunk is lower than 0.15 m or tilted by more than 60 degrees.
export const fallen = (s: State): boolean => s.p[2] < 0.15 || s.R[2][2] < 0.5
