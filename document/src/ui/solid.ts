import * as THREE from "three"
import {dispose, Stage, useScene, View} from "./useScene"

// 3D 그림이 함께 쓰는 부품. 좌표는 모두 z가 위쪽인 오른손 좌표계다.

export type Point = number[]

export const INK = {
    blue: "#338ced", orange: "#e76624", aqua: "#00a888", violet: "#9887ef", red: "#eb6263", gray: "#94a3b8", steel: "#5b6b82",
}

export const at = ([x, y, z = 0]: Point) => new THREE.Vector3(x, y, z)

// three.js는 y가 위쪽이다. build에는 z가 위쪽이 되도록 돌린 group을 준다.
export const useWorld = <H,>(view: {from: Point; target?: Point; fov?: number}, build: (world: THREE.Group, stage: Stage) => H) => {
    const turn = ([x, y, z]: Point): [number, number, number] => [x, z, -y]
    const seen: View = {from: turn(view.from), target: turn(view.target ?? [0, 0, 0]), fov: view.fov}
    return useScene(seen, (stage) => {
        const world = new THREE.Group()
        world.rotation.x = -Math.PI / 2
        stage.scene.add(world)
        return build(world, stage)
    })
}

export const paint = (color: string, opacity = 1) => new THREE.MeshLambertMaterial({
    color, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: opacity < 1 ? THREE.DoubleSide : THREE.FrontSide,
})

export const dot = (p: Point, radius: number, color: string, opacity = 1) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), paint(color, opacity))
    mesh.position.copy(at(p))
    return mesh
}

export const block = (size: Point, color: string, p: Point = [0, 0, 0], opacity = 1) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), paint(color, opacity))
    mesh.position.copy(at(p))
    return mesh
}

const UP = new THREE.Vector3(0, 1, 0)

export const rod = (a: Point, b: Point, radius: number, color: string, opacity = 1) => {
    const way = at(b).sub(at(a))
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, Math.max(way.length(), 1e-6), radius > 0.1 ? 64 : 12), paint(color, opacity))
    mesh.position.copy(at(a)).add(at(b)).multiplyScalar(0.5)
    mesh.quaternion.setFromUnitVectors(UP, way.normalize())
    return mesh
}

// 축이 z인 원기둥
export const pillar = (p: Point, radius: number, height: number, color: string, opacity = 1) =>
    rod(p, [p[0], p[1], (p[2] ?? 0) + height], radius, color, opacity)

// 길이가 바뀌는 화살표. 너무 짧으면 숨긴다.
export class Arrow {
    readonly group = new THREE.Group()
    private readonly shaft: THREE.Mesh
    private readonly tip: THREE.Mesh

    constructor(private readonly width: number, color: string) {
        this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(width, width, 1, 12), paint(color))
        this.tip = new THREE.Mesh(new THREE.ConeGeometry(2.6 * width, 6 * width, 16), paint(color))
        this.group.add(this.shaft, this.tip)
    }

    set(from: Point, way: Point) {
        const length = at(way).length()
        this.group.visible = length > 2 * this.width
        if (!this.group.visible) return
        const head = Math.min(6 * this.width, 0.6 * length)
        this.group.position.copy(at(from))
        this.group.quaternion.setFromUnitVectors(UP, at(way).normalize())
        this.shaft.scale.y = length - head
        this.shaft.position.y = (length - head) / 2
        this.tip.scale.y = head / (6 * this.width)
        this.tip.position.y = length - head / 2
    }
}

export const arrow = (from: Point, way: Point, width: number, color: string) => {
    const a = new Arrow(width, color)
    a.set(from, way)
    return a.group
}

// 점들을 잇는 굵은 선. 점이 하나뿐이면 빈 group이다.
export const trail = (points: Point[], radius: number, color: string, opacity = 1): THREE.Object3D => {
    const distinct = points.filter((p, i) => i === 0 || at(p).distanceTo(at(points[i - 1])) > 1e-6)
    if (distinct.length < 2) return new THREE.Group()
    const path = new THREE.CurvePath<THREE.Vector3>()
    distinct.slice(1).forEach((p, i) => path.add(new THREE.LineCurve3(at(distinct[i]), at(p))))
    return new THREE.Mesh(new THREE.TubeGeometry(path, Math.min(4 * distinct.length, 800), radius, 8), paint(color, opacity))
}

export const lines = (points: Point[], color: string, opacity = 1) => new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points.map(at)), new THREE.LineBasicMaterial({color, transparent: opacity < 1, opacity}))

// 바닥 격자
export const floor = (half: number, step: number, z = 0) => {
    const points: Point[] = []
    for (let v = -half; v <= half + 1e-9; v += step) points.push([v, -half, z], [v, half, z], [-half, v, z], [half, v, z])
    return lines(points, INK.gray, 0.35)
}

const RAMP = ["#0e3d7e", "#2370cd", "#6aabf1", "#cce3fd"].map((c) => new THREE.Color(c))

// 높이를 색으로도 나타낸 곡면 z = height(x, y)
export const surface = (height: (x: number, y: number) => number, half: Point, top: number, cells = 56, opacity = 0.88) => {
    const geometry = new THREE.PlaneGeometry(2 * half[0], 2 * half[1], cells, cells)
    const position = geometry.getAttribute("position")
    const values = Array.from({length: position.count}, (_, i) => Math.min(height(position.getX(i), position.getY(i)), top))
    const low = Math.min(...values)
    const colors = new Float32Array(3 * values.length)
    values.forEach((v, i) => {
        position.setZ(i, v)
        const x = Math.min((v - low) / Math.max(top - low, 1e-9), 1) * (RAMP.length - 1)
        const k = Math.min(Math.floor(x), RAMP.length - 2)
        RAMP[k].clone().lerp(RAMP[k + 1], x - k).toArray(colors, 3 * i)
    })
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity, depthWrite: opacity > 0.8}))
}

// 점 p를 지나고 법선이 normal인 정사각형
export const plate = (p: Point, normal: Point, side: number, color: string, opacity = 0.3) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(side, side), paint(color, opacity))
    mesh.position.copy(at(p))
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), at(normal).normalize())
    return mesh
}

export const label = (text: string, p: Point, height: number): THREE.Sprite => {
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    const font = "600 44px ui-monospace, Menlo, monospace"
    if (ctx) {
        ctx.font = font
        canvas.width = Math.ceil(ctx.measureText(text).width) + 12
        canvas.height = 60
        ctx.font = font
        ctx.fillStyle = "#8b9bb4"
        ctx.textBaseline = "middle"
        ctx.fillText(text, 6, 31)
    }
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map, depthWrite: false}))
    sprite.scale.set(height * canvas.width / canvas.height, height, 1)
    sprite.position.copy(at(p))
    return sprite
}

// 값이 바뀔 때마다 통째로 다시 만드는 부분을 담는다.
export const refill = (group: THREE.Group, ...objects: THREE.Object3D[]) => {
    const old = new THREE.Group()
    if (group.children.length) old.add(...group.children)
    if (objects.length) group.add(...objects)
    // 새 물체를 그린 뒤에 지운다. 먼저 지우면 함께 쓰던 shader까지 사라져 화면마다 다시 compile한다.
    requestAnimationFrame(() => requestAnimationFrame(() => dispose(old)))
}
