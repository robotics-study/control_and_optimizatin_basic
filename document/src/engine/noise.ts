import {Vector} from "./linalg"

const word = (v: bigint): bigint => BigInt.asUintN(64, v)

// Seeded noise with the same sequence in Python and in the browser: a splitmix64 stream. The uniform
// values agree bit for bit. The Gaussian values pass through log and cos, which may round differently.
// Every Gaussian value uses two uniform draws, so streams stay aligned.
export class Noise {
    private state: bigint

    constructor(seed: number) {
        this.state = word(BigInt(seed))
    }

    // Next 64-bit integer.
    bits(): bigint {
        this.state = word(this.state + 0x9E3779B97F4A7C15n)
        let z = this.state
        z = word((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n)
        z = word((z ^ (z >> 27n)) * 0x94D049BB133111EBn)
        return z ^ (z >> 31n)
    }

    // Uniform on [0, 1), from the upper 53 bits.
    uniform(): number {
        return Number(this.bits() >> 11n) * 2 ** -53
    }

    // Standard normal value by the Box-Muller transform. 1 - u keeps the logarithm finite.
    gaussian(): number {
        const radius = Math.sqrt(-2 * Math.log(1 - this.uniform()))
        return radius * Math.cos(2 * Math.PI * this.uniform())
    }

    // Independent normal values with zero mean and the given standard deviations.
    gaussians(scale: Vector): Vector {
        return scale.map((s) => s * this.gaussian())
    }
}
