import {useMemo, useState} from "react"
import * as THREE from "three"
import {norm, plus, times, Vector} from "../engine/linalg"
import {ball, box, chordOutside, frictionCone, Projector, separator, shell} from "../engine/sets"
import {useTr} from "../i18n"
import {Chips, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {arrow, block, dot, floor, INK, paint, plate, refill, rod} from "../ui/solid"

type Kind = "cone" | "ball" | "box" | "shell"

const HALF = [1, 0.7, 0.8]
const [INNER, OUTER] = [0.6, 1.2]
const CONE = 1.7            // 그림에서 자른 cone의 높이

const solidOf = (kind: Kind, mu: number): THREE.Object3D[] => {
    if (kind === "ball") return [dot([0, 0, 0], 1, INK.blue, 0.4)]
    if (kind === "box") return [block(times(HALF, 2), INK.blue, [0, 0, 0], 0.4)]
    if (kind === "shell") {
        // 뒤쪽 절반만 그려 속이 비었음을 보인다.
        const half = (r: number) => {
            const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24, 0, Math.PI), paint(INK.blue, 0.35))
            mesh.rotation.x = Math.PI / 2
            mesh.rotation.y = Math.PI
            return mesh
        }
        return [half(INNER), half(OUTER)]
    }
    const cone = new THREE.Mesh(new THREE.ConeGeometry(mu * CONE, CONE, 48, 1, true), paint(INK.blue, 0.4))
    cone.rotation.x = -Math.PI / 2
    cone.position.z = CONE / 2
    return [cone]
}

interface State {
    kind: Kind
    mu: number
    x: Vector
    nearest: Vector
    chord: [Vector, Vector]
}

const build = (world: THREE.Group) => {
    const group = new THREE.Group()
    world.add(floor(2, 0.5, -1.2), group)
    return {
        show: ({kind, mu, x, nearest, chord: [a, b]}: State) => {
            const parts = [...solidOf(kind, mu), dot(x, 0.06, INK.orange), dot(a, 0.045, INK.aqua), dot(b, 0.045, INK.aqua), rod(a, b, 0.014, INK.aqua)]
            const away = plus(x, nearest, -1)
            if (norm(away) > 1e-6) parts.push(rod(x, nearest, 0.012, INK.gray), dot(nearest, 0.05, INK.red), plate(nearest, away, 1.8, INK.violet), arrow(nearest, times(away, 0.5 / norm(away)), 0.02, INK.violet))
            refill(group, ...parts)
        },
    }
}

const SetLab = () => {
    const t = useTr()
    const [kind, setKind] = useState<Kind>("cone")
    const [mu, setMu] = useState(0.6)
    const [x, setX] = useState<Vector>([1.4, -0.5, 0.4])
    const state = useMemo((): State & {outside: number} => {
        const project: Projector = {
            cone: (v: Vector) => frictionCone(v, mu), ball: (v: Vector) => ball(v, 1),
            box: (v: Vector) => box(v, HALF), shell: (v: Vector) => shell(v, INNER, OUTER),
        }[kind]
        const chord = {
            cone: [[-0.5 * mu, 0, 0.6], [0.6 * mu, 0.8 * mu, 1.4]], ball: [[-0.7, 0.3, -0.3], [0.5, -0.4, 0.6]],
            box: [[-0.8, -0.5, -0.6], [0.7, 0.5, 0.6]], shell: [[-0.95, 0, 0.1], [0.95, 0, 0.1]],
        }[kind] as [Vector, Vector]
        return {kind, mu, x, nearest: project(x), chord, outside: chordOutside(project, ...chord)}
    }, [kind, mu, x])
    const distance = norm(plus(x, state.nearest, -1))
    return (
        <div className="lab">
            <Chips value={kind} onChange={setKind} options={[
                ["cone", "friction cone"], ["ball", "ball"], ["box", "box"], ["shell", t("shell (not convex)", "shell(convex 아님)")]]}/>
            <Figure view={{from: [2.6, -4.6, 2.4], target: [0, 0, 0.15]}} build={build} state={state}
                    label={t("A set, a point and the separating hyperplane", "집합과 점, 그 사이의 separating hyperplane")}/>
            <div className="sliders">
                {["x₁", "x₂", "x₃"].map((name, i) => (
                    <Slider key={name} name={name} value={x[i]} range={[-1.8, 1.8, 0.05]} onChange={(v) => setX(x.map((e, j) => (i === j ? v : e)))}/>
                ))}
                {kind === "cone" && <Slider name="μ" value={mu} range={[0.2, 1, 0.05]} onChange={setMu}/>}
            </div>
            <Readout items={[
                [t("nearest point", "가장 가까운 점"), `(${state.nearest.map((v) => v.toFixed(2)).join(", ")})`],
                [t("distance", "거리"), distance.toFixed(3)],
                ["aᵀx − b", distance > 1e-6 ? (separator(x, state.nearest).a.reduce((s, v, i) => s + v * x[i], 0) - separator(x, state.nearest).b).toFixed(3) : t("x is in the set", "x가 집합 안에 있음")],
                [t("part of the chord outside", "집합 밖에 있는 선분의 비율"), `${(100 * state.outside).toFixed(0)}%`],
            ]}/>
            <p className="hint">{t(
                "Figure 1. Orange: the point x. Red: its projection. Violet: the supporting hyperplane at the projection and its normal a. Green: a segment between two points of the set.",
                "그림 1. 주황: 점 x. 빨강: projection. 보라: projection에서의 supporting hyperplane과 normal vector a. 초록: 집합 안의 두 점을 잇는 선분.")}</p>
        </div>
    )
}

export default SetLab
