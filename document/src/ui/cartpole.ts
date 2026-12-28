import * as THREE from "three"
import {LENGTH} from "../engine/plants"
import {Arrow, block, dot, INK, lines, pillar, Point, rod} from "./solid"

const RAIL = 0.12           // 레일 윗면의 높이
export const PIVOT = RAIL + 0.16

// 레일 위의 카트와 막대. 막대 끝에 추가 있다.
export class CartPole {
    readonly group = new THREE.Group()
    private readonly cart = new THREE.Group()
    private readonly pole = new THREE.Group()
    private readonly force: Arrow

    constructor(color: string, private readonly y = 0) {
        this.force = new Arrow(0.014, INK.red)
        this.cart.add(block([0.32, 0.2, 0.12], color, [0, 0, RAIL + 0.08]), dot([0, -0.12, PIVOT], 0.03, INK.steel))
        for (const x of [-0.1, 0.1]) for (const side of [-0.08, 0.08]) this.cart.add(rod([x, side - 0.015, RAIL], [x, side + 0.015, RAIL], 0.035, INK.steel))
        this.pole.add(rod([0, 0, 0], [0, 0, LENGTH], 0.014, INK.gray), dot([0, 0, LENGTH], 0.05, INK.orange))
        this.pole.position.set(0, -0.12, PIVOT)
        this.cart.add(this.pole)
        this.group.add(this.cart, this.force.group)
        this.group.position.y = y
    }

    // u는 카트에 가한 힘(N)
    pose([p, theta]: Point, u: number) {
        this.cart.position.x = p
        this.pole.rotation.y = theta
        this.force.set([p + Math.sign(u) * 0.17, 0, RAIL + 0.08], [u * 0.05, 0, 0])
    }

    // 막대 끝의 자리
    tip([p, theta]: Point): Point {
        return [p + LENGTH * Math.sin(theta), this.y - 0.12, PIVOT + LENGTH * Math.cos(theta)]
    }
}

// 추정한 상태나 계획한 상태를 겹쳐 그리는 반투명한 cart-pole
export const shadow = ([p, theta]: Point, color: string, length = LENGTH): THREE.Group => {
    const group = new THREE.Group()
    const tip = [p + length * Math.sin(theta), -0.12, PIVOT + length * Math.cos(theta)]
    group.add(block([0.34, 0.22, 0.14], color, [p, 0, RAIL + 0.08], 0.25), rod([p, -0.12, PIVOT], tip, 0.018, color, 0.55), dot(tip, 0.056, color, 0.45))
    return group
}

export const rail = (half: number, y = 0): THREE.Group => {
    const group = new THREE.Group()
    group.add(block([2 * half, 0.05, 0.03], INK.steel, [0, y, RAIL - 0.05]))
    for (const x of [-half, half]) group.add(pillar([x, y, 0], 0.03, RAIL + 0.05, INK.steel))
    const marks: Point[] = []
    for (let x = -Math.floor(half * 5) / 5; x <= half; x += 0.2) marks.push([x, y - 0.12, 0.005], [x, y + 0.12, 0.005])
    group.add(lines(marks, INK.gray, 0.4))
    return group
}
