import {Problem} from "./leastSquares"
import {plus, Vector} from "./linalg"
import {Noise} from "./noise"
import {CART, cartPole, jacobians, LENGTH, POLE, rk4} from "./plants"

// Masses and pole length of a cart-pole from a recorded motion, by nonlinear least squares.
export const PERIOD = 0.04                              // s
export const SENSOR = [0.005, 0.01]                     // standard deviations of position (m) and angle (rad)
const HELD = [0, Math.PI - 1.2, 0, 0]                   // start at rest, 1.2 rad from hanging
export const TRUE = [CART, POLE, LENGTH]                // kg, kg, m

export interface Recording {
    forces: Vector
    measured: Vector[]                                  // position and angle after every period
}

// States from the start HELD. drag (N s/m) resists the motion of the cart.
export const motion = ([cart, pole, length]: Vector, forces: Vector, drag = 0): Vector[] => {
    const plant = cartPole(cart, pole, length)
    const xs = [HELD]
    for (const u of forces) xs.push(rk4((x, [v]) => plant(x, [v - drag * x[2]]), xs[xs.length - 1], [u], PERIOD))
    return xs
}

// Simulated experiment with the force push sin(4t) and noise times SENSOR on the samples.
export const record = (steps: number, push: number, noise: number, drag: number, seed: number): Recording => {
    const forces = Array.from({length: steps}, (_, k) => push * Math.sin(4 * PERIOD * k))
    const stream = new Noise(seed)
    const scale = SENSOR.map((s) => noise * s)
    return {forces, measured: motion(TRUE, forces, drag).slice(1).map((x) => plus(x.slice(0, 2), stream.gaussians(scale)))}
}

// Residuals in standard deviations of the sensors. The model has no drag.
export const fitting = ({forces, measured}: Recording): Problem => {
    const residual = (parameters: Vector): Vector => {
        if (!(Math.min(...parameters) > 0)) return measured.flatMap(() => [NaN, NaN])
        return motion(parameters, forces).slice(1).flatMap((x, k) => SENSOR.map((s, i) => (x[i] - measured[k][i]) / s))
    }
    return {
        residual,
        // The step keeps the perturbed parameters positive.
        jacobian: (parameters) => jacobians(residual, parameters, [], Math.min(1e-5, Math.min(...parameters) / 2))[0],
    }
}
