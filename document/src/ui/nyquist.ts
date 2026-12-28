import * as THREE from "three"
import {GRID, Margins} from "../engine/margins"
import {Complex} from "../engine/poles"
import {hover} from "./altitude"
import {dot, floor, INK, label, pillar, refill, rod, trail} from "./solid"

export const BAND = GRID.filter((w, i) => w >= 0.3 && w <= 100 && i % 4 === 0)
const RISE = 0.9                        // log10 ω가 1 커질 때의 높이
export const height = (w: number) => (Math.log10(w) + 0.55) * RISE

export interface NyquistState {
    at: (w: number) => Complex          // L(jω)
    spare: Margins
    stable: boolean
    z: number                           // 멀티로터의 높이
}

// 크기가 1보다 큰 부분은 log로 눌러 담는다. 단위원과 -1의 자리는 바뀌지 않는다.
export const squeeze = ([re, im]: Complex, z: number) => {
    const r = Math.hypot(re, im)
    const f = r > 1 ? (1 + 0.55 * Math.log10(r)) / r : 1
    return [f * re, f * im, z]
}

// 주파수를 높이로 나타낸 Nyquist 곡선과 step 응답을 따라가는 멀티로터
export const nyquist = (world: THREE.Group) => {
    const curve = new THREE.Group()
    const drone = hover(3.7)
    const top = height(100)
    world.add(floor(2, 0.5), pillar([0, 0, 0], 1, top, INK.steel, 0.13), rod([-1, 0, 0], [-1, 0, top], 0.022, INK.red),
        label("−1", [-1, 0, top + 0.18], 0.24), label("Re", [2.2, 0, 0], 0.2), label("Im", [0, 2.2, 0], 0.2), curve, drone.group)
    let drawn: Margins | null = null
    return {
        show: ({at, spare, stable, z}: NyquistState) => {
            drone.pose(z)
            if (drawn === spare) return
            drawn = spare
            const color = stable ? INK.aqua : INK.red
            const w = spare.crossover
            refill(curve,
                trail(BAND.map((v) => squeeze(at(v), height(v))), 0.022, INK.blue),
                trail(BAND.map((v) => squeeze(at(v), 0.01)), 0.014, INK.orange),
                ...(Number.isFinite(w) ? [
                    dot(squeeze(at(w), height(w)), 0.06, color), dot(squeeze(at(w), 0.01), 0.05, color),
                    trail(Array.from({length: 25}, (_, i) => {
                        const a = -Math.PI + spare.phase * i / 24
                        return [Math.cos(a), Math.sin(a), height(w)]
                    }), 0.018, color),
                ] : []))
        },
    }
}
