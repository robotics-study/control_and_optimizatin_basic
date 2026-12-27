import * as THREE from "three"
import {STEP} from "../engine/poles"
import {multirotor, ruler} from "./multirotor"
import {INK} from "./solid"

// 선형 고도 제어 데모가 함께 쓰는 멀티로터. 단위 step의 응답을 보여 준다.
export const hover = (x: number): {group: THREE.Group; pose: (z: number) => void} => {
    const group = new THREE.Group()
    group.position.x = x
    const drone = multirotor()
    const target = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.018, 12, 64), new THREE.MeshBasicMaterial({color: INK.aqua}))
    target.position.z = 1
    group.add(drone, target, ruler(-1.1, 0, 2))
    return {group, pose: (z) => drone.position.setZ(Math.min(Math.max(z, -0.4), 2.6))}
}

// 화면은 STEP보다 성기게 넘겨도 된다.
export const FRAME = 4
export const thin = (heights: number[]) => heights.filter((_, i) => i % FRAME === 0)
export const seconds = (frames: number) => frames * FRAME * STEP
