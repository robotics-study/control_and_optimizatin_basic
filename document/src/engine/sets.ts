import {dot, norm, plus, times, Vector} from "./linalg"

// Euclidean projection onto sets in R^3.
export type Projector = (x: Vector) => Vector

export const ball = (x: Vector, radius: number): Vector => (norm(x) <= radius ? x : times(x, radius / norm(x)))

export const box = (x: Vector, half: Vector): Vector => x.map((v, i) => Math.min(Math.max(v, -half[i]), half[i]))

// {f : |(f_x, f_y)| <= mu f_z}
export const frictionCone = (f: Vector, mu: number): Vector => {
    const tangent = Math.hypot(f[0], f[1])
    if (tangent <= mu * f[2]) return f
    // f lies in the polar cone, whose nearest point is the apex.
    if (mu * tangent <= -f[2]) return [0, 0, 0]
    const normal = (mu * tangent + f[2]) / (1 + mu * mu)
    return [mu * normal * f[0] / tangent, mu * normal * f[1] / tangent, normal]
}

// {x : inner <= |x| <= outer}, which is not convex.
export const shell = (x: Vector, inner: number, outer: number): Vector => {
    const length = norm(x)
    return length === 0 ? [inner, 0, 0] : times(x, Math.min(Math.max(length, inner), outer) / length)
}

// Unit normal a and offset b with a.z <= b on the set and a.x > b.
export const separator = (x: Vector, nearest: Vector): {a: Vector; b: number} => {
    const away = plus(x, nearest, -1)
    const a = times(away, 1 / norm(away))
    return {a, b: dot(a, nearest)}
}

// Fraction of the segment from a to b that leaves the set.
export const chordOutside = (project: Projector, a: Vector, b: Vector, samples = 101): number => {
    let out = 0
    for (let i = 0; i < samples; i++) {
        const theta = i / (samples - 1)
        const z = plus(times(a, theta), b, 1 - theta)
        if (norm(plus(z, project(z), -1)) > 1e-9) out++
    }
    return out / samples
}
