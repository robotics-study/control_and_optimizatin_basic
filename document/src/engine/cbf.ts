import {norm, plus, times, Vector} from "./linalg"
import {Solution, solve} from "./qp"

export const AHEAD = 0.15       // the controlled point lies this far in front of the axle, in metres
export const ROBOT = 0.25       // radius of the robot in metres
export const SPEED = 1          // limit on each velocity component of the point, in m/s

export interface Obstacle {
    x: number
    y: number
    radius: number
    vx: number
    vy: number
}

// The controlled point of the state (x, y, heading).
export const point = ([x, y, heading]: Vector): Vector => [x + AHEAD * Math.cos(heading), y + AHEAD * Math.sin(heading)]

// h(p) = |p - o|^2 - R^2. While h >= 0 the robot does not touch the obstacle.
export const barrier = (p: Vector, o: Obstacle): number =>
    (p[0] - o.x) ** 2 + (p[1] - o.y) ** 2 - (o.radius + ROBOT + AHEAD) ** 2

// Proportional controller towards the goal, which ignores the obstacles.
export const nominal = (p: Vector, goal: Vector): Vector => {
    const u = times(plus(goal, p, -1), 1.2)
    return times(u, Math.min(1, SPEED / Math.max(norm(u), 1e-9)))
}

// The velocity closest to the wanted one with dh/dt >= -alpha h for every obstacle.
export const safe = (p: Vector, wanted: Vector, obstacles: Obstacle[], alpha: number): Solution => {
    const away = obstacles.map((o) => [2 * (p[0] - o.x), 2 * (p[1] - o.y)])
    return solve({
        P: [[1, 0], [0, 1]], q: times(wanted, -1),
        G: [...away.map((a) => times(a, -1)), [1, 0], [0, 1], [-1, 0], [0, -1]],
        h: [...obstacles.map((o, i) => alpha * barrier(p, o) - away[i][0] * o.vx - away[i][1] * o.vy), SPEED, SPEED, SPEED, SPEED],
    })
}

// Forward speed and turn rate that give the controlled point the velocity u.
export const wheels = ([, , heading]: Vector, u: Vector): [number, number] => {
    const [c, s] = [Math.cos(heading), Math.sin(heading)]
    return [c * u[0] + s * u[1], (-s * u[0] + c * u[1]) / AHEAD]
}

export interface Tick {
    state: Vector
    wanted: Vector
    applied: Vector
    margins: number[]       // h for each obstacle
    obstacles: Obstacle[]
}

// Closed loop until the goal is reached. alpha = null switches the filter off.
export const simulate = (start: Vector, goal: Vector, around: Obstacle[], alpha: number | null, seconds: number, dt = 0.02): Tick[] => {
    const out: Tick[] = []
    let state = start
    let obstacles = around
    for (let n = 0; n < Math.round(seconds / dt); n++) {
        const p = point(state)
        const wanted = nominal(p, goal)
        let u = wanted
        if (alpha !== null) {
            const found = safe(p, wanted, obstacles, alpha)
            u = found.solved ? found.x : [0, 0]
        }
        out.push({state, wanted, applied: u, margins: obstacles.map((o) => barrier(p, o)), obstacles})
        if (norm(plus(goal, p, -1)) < 0.05) break
        const [v, w] = wheels(state, u)
        // Midpoint integration keeps the arc accurate at high turn rates.
        const middle = state[2] + w * dt / 2
        state = plus(state, [v * Math.cos(middle), v * Math.sin(middle), w], dt)
        obstacles = obstacles.map((o) => ({...o, x: o.x + dt * o.vx, y: o.y + dt * o.vy}))
    }
    return out
}
