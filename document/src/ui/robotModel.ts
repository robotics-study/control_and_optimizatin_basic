import * as THREE from "three"
import {toCreasedNormals} from "three/examples/jsm/utils/BufferGeometryUtils.js"

// 자매 저장소의 pack_robot.py가 공개 mesh를 묶은 파일을 읽는다. 맨 앞 4바이트가 JSON 헤더의 길이이고, 그 뒤에
// mesh마다 16비트로 양자화한 꼭짓점과 삼각형 번호가 이어진다.
interface Header {
    bodies: string[]
    rest?: Array<[number, number, number]>
    geoms: Array<{body: number; mesh: string; color: [number, number, number]; pos: number[]; quat: number[]}>
    meshes: Record<string, {offset: number; vertices: number; triangles: number; low: number[]; size: number}>
}

// body마다 Group 하나를 돌려준다.
export const loadRobot = async (name: "go2" | "husky"): Promise<THREE.Group[]> => {
    const base = window.location.pathname.startsWith("/control_and_optimizatin_basic") ? "/control_and_optimizatin_basic" : ""
    const res = await fetch(`${base}/robots/${name}.bin`)
    if (!res.ok) throw new Error(`robots/${name}.bin: HTTP ${res.status}`)
    const file = await res.arrayBuffer()
    const length = new DataView(file).getUint32(0, true)
    const header: Header = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, length)))
    const geometries: Record<string, THREE.BufferGeometry> = {}
    for (const [mesh, {offset, vertices, triangles, low, size}] of Object.entries(header.meshes)) {
        const start = 4 + length + offset
        const packed = new Uint16Array(file.slice(start, start + vertices * 6))
        const index = new Uint16Array(file.slice(start + vertices * 6, start + vertices * 6 + triangles * 6))
        const indexed = new THREE.BufferGeometry()
        indexed.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(packed, (x, i) => low[i % 3] + x / 65535 * size), 3))
        indexed.setIndex(new THREE.BufferAttribute(index, 1))
        // 곡면은 매끄럽게, 부품의 모서리는 또렷하게 보이도록 꺾인 각도에 따라 법선을 나눈다.
        geometries[mesh] = toCreasedNormals(indexed, Math.PI / 5)
        indexed.dispose()
    }
    const bodies = header.bodies.map((_, b) => {
        const body = new THREE.Group()
        body.position.fromArray(header.rest?.[b] ?? [0, 0, 0])
        return body
    })
    for (const g of header.geoms) {
        // 검은 부품도 어두운 배경에서 윤곽이 보이도록 조금 밝힌다.
        const color = new THREE.Color(...g.color).lerp(new THREE.Color("#94a3b8"), 0.18)
        const mesh = new THREE.Mesh(geometries[g.mesh], new THREE.MeshStandardMaterial({color, roughness: 0.55, metalness: 0.15}))
        mesh.position.fromArray(g.pos)
        mesh.quaternion.set(g.quat[1], g.quat[2], g.quat[3], g.quat[0])
        bodies[g.body - 1].add(mesh)
    }
    return bodies
}
