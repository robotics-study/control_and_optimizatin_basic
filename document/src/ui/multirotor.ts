import * as THREE from "three"
import {block, dot, INK, pillar, rod} from "./solid"

export const multirotor = (): THREE.Group => {
    const drone = new THREE.Group()
    drone.add(block([0.42, 0.28, 0.13], INK.steel), dot([0.2, 0, 0], 0.045, INK.orange))
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        drone.add(rod([0, 0, 0], [0.42 * x, 0.42 * y, 0.04], 0.025, INK.gray), pillar([0.42 * x, 0.42 * y, 0.02], 0.04, 0.09, INK.steel), pillar([0.42 * x, 0.42 * y, 0.11], 0.25, 0.012, INK.blue, 0.45))
    }
    return drone
}

// 0 m에서 시작하여 1 m마다 눈금이 있는 자
export const ruler = (x: number, low: number, high: number): THREE.Group => {
    const group = new THREE.Group()
    group.add(rod([x, 0, low], [x, 0, high], 0.015, INK.gray))
    for (let z = 0; z <= high; z++) group.add(rod([x - 0.08, 0, z], [x + 0.08, 0, z], 0.012, INK.gray))
    return group
}
