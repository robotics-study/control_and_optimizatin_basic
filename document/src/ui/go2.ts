import * as THREE from "three"
import {INK, paint, Point} from "./solid"

// Go2를 그리는 여러 그림이 함께 쓰는 부품. 다리의 순서는 FL, FR, RL, RR이다.

export const LEG_NAMES = ["FL", "FR", "RL", "RR"]
export const NEWTON = 0.0045                    // 1 N의 길이(m)
export const LINK = 0.213                       // thigh와 calf 길이(m)
export const HIP = [0.1934, 0.0465]             // 몸통 원점에서 hip까지(m)
export const THIGH = 0.0955                     // hip에서 thigh까지(m)

const [X, Y] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)]

// 몸통의 위치와 자세, 다리마다 세 관절각으로 mesh 13개를 놓는다.
export const pose = (bodies: THREE.Group[], p: Point, turn: THREE.Quaternion, q: number[][]) => {
    bodies[0].position.set(p[0], p[1], p[2])
    bodies[0].quaternion.copy(turn)
    q.forEach(([roll, thigh, knee], leg) => {
        const front = leg < 2 ? 1 : -1
        const left = leg % 2 === 0 ? 1 : -1
        const [h, u, c] = [1, 2, 3].map((k) => bodies[3 * leg + k])
        h.position.set(front * HIP[0], left * HIP[1], 0).applyQuaternion(turn).add(bodies[0].position)
        h.quaternion.copy(turn).multiply(new THREE.Quaternion().setFromAxisAngle(X, roll))
        u.position.set(0, left * THIGH, 0).applyQuaternion(h.quaternion).add(h.position)
        u.quaternion.copy(h.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(Y, thigh))
        c.position.set(0, 0, -LINK).applyQuaternion(u.quaternion).add(u.position)
        c.quaternion.copy(u.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(Y, knee))
    })
}

// pose로 놓은 다리의 발 중심
export const foot = (bodies: THREE.Group[], leg: number): number[] => {
    const calf = bodies[3 * leg + 3]
    return new THREE.Vector3(-0.002, 0, -LINK).applyQuaternion(calf.quaternion).add(calf.position).toArray()
}

// 회전 행렬을 quaternion으로 바꾼다.
export const quaternion = (R: number[][]) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(
    R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1))

// 꼭짓점이 발에 있는 friction cone
export const frictionCone = ([x, y, z = 0]: Point, mu: number) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(mu * 0.12, 0.12, 32, 1, true), paint(INK.blue, 0.35))
    cone.rotation.x = -Math.PI / 2
    cone.position.set(x, y, z + 0.06)
    return cone
}
