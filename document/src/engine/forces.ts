import {Matrix, Vector} from "./linalg"
import {Problem} from "./qp"

export const MASS = 15
export const GRAVITY = 9.81
export const LIMIT = 150       // largest normal force of one foot, in newtons
export const FEET: Matrix = [[0.19, 0.14, 0], [0.19, -0.14, 0], [-0.19, 0.14, 0], [-0.19, -0.14, 0]]

// Matrix with cross(r) f = r x f.
export const cross = ([x, y, z]: Vector): Matrix => [[0, -z, y], [z, 0, -x], [-y, x, 0]]

// Rows G with G f <= 0 for a pyramid inside the friction cone. They also imply f_z >= 0.
export const pyramid = (mu: number): Matrix => {
    const side = mu / Math.sqrt(2)
    return [[1, 0, -side], [-1, 0, -side], [0, 1, -side], [0, -1, -side]]
}

// Smallest forces that balance gravity and an external push acting at the centre of mass.
export const stance = (com: Vector, push: Vector, mu: number, feet: number[]): Problem => {
    const n = 3 * feet.length
    const arms = feet.map((i) => cross(FEET[i].map((v, j) => v - com[j])))
    const limits = [...pyramid(mu), [0, 0, 1]]
    const unit = (size: number) => Array.from({length: size}, (_, i) => Array.from({length: size}, (_, j) => Number(i === j)))
    return {
        P: unit(n), q: new Array<number>(n).fill(0),
        G: feet.flatMap((_, i) => limits.map((row) => feet.flatMap((_, j) => (i === j ? row : [0, 0, 0])))),
        h: feet.flatMap(() => [0, 0, 0, 0, LIMIT]),
        A: [...unit(3).map((row) => feet.flatMap(() => row)), ...[0, 1, 2].map((r) => arms.flatMap((m) => m[r]))],
        b: [-push[0], -push[1], MASS * GRAVITY - push[2], 0, 0, 0],
    }
}
