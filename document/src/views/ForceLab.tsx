import {useEffect, useMemo, useState} from "react"
import * as THREE from "three"
import {FEET, GRAVITY, MASS, stance} from "../engine/forces"
import {Vector} from "../engine/linalg"
import {solve} from "../engine/qp"
import {useTr} from "../i18n"
import {Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {loadRobot} from "../ui/robotModel"
import {arrow, dot, floor, INK, paint, refill, rod} from "../ui/solid"

const NAMES = ["FL", "FR", "RL", "RR"]
const NEWTON = 0.0045           // 1 N의 길이(m)
const LINK = 0.213              // Go2의 thigh와 calf 길이(m)
const SOLE = 0.022              // 발의 반지름(m)

interface State {
    com: Vector
    push: Vector
    mu: number
    feet: number[]
    forces: Vector[] | null     // 풀 수 없으면 null
    robot: THREE.Group[] | null
}

// 몸통이 com에 있을 때 발이 제자리에 닿도록 다리마다 관절각을 구한다.
const stand = (bodies: THREE.Group[], com: Vector, feet: number[]) => {
    bodies[0].position.set(com[0], com[1], com[2])
    FEET.forEach((foot, leg) => {
        const front = leg < 2 ? 1 : -1
        const left = leg % 2 === 0 ? 1 : -1
        const hip = new THREE.Vector3(com[0] + front * 0.1934, com[1] + left * 0.0465, com[2])
        const lift = feet.includes(leg) ? 0 : 0.07
        const [x, y, z] = [foot[0] - hip.x, foot[1] - hip.y, SOLE + lift - hip.z]
        const side = left * 0.0955
        const down = Math.sqrt(Math.max(y * y + z * z - side * side, 1e-6))
        const roll = Math.atan2(z, y) - Math.atan2(-down, side)
        const reach = Math.min(Math.hypot(x, down), 2 * LINK - 1e-4)
        const knee = -2 * Math.acos(reach / (2 * LINK))
        const thigh = Math.atan2(-x, down) - knee / 2
        const [h, u, c] = [1, 2, 3].map((k) => bodies[3 * leg + k])
        h.position.copy(hip)
        h.rotation.set(roll, 0, 0)
        u.position.copy(new THREE.Vector3(0, side, 0).applyQuaternion(h.quaternion).add(hip))
        u.quaternion.copy(h.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), thigh))
        c.position.copy(new THREE.Vector3(0, 0, -LINK).applyQuaternion(u.quaternion).add(u.position))
        c.quaternion.copy(u.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), knee))
    })
}

const build = (world: THREE.Group) => {
    const [marks, body] = [new THREE.Group(), new THREE.Group()]
    world.add(floor(0.6, 0.1), marks, body)
    return {
        show: ({com, push, mu, feet, forces, robot}: State) => {
            if (robot) {
                if (!body.children.length) body.add(...robot)
                stand(robot, com, feet)
            }
            const cones = feet.map((i) => {
                const cone = new THREE.Mesh(new THREE.ConeGeometry(mu * 0.12, 0.12, 32, 1, true), paint(INK.blue, 0.35))
                cone.rotation.x = -Math.PI / 2
                cone.position.set(FEET[i][0], FEET[i][1], 0.06)
                return cone
            })
            const border = [0, 1, 3, 2].filter((i) => feet.includes(i))
            refill(marks,
                ...cones, ...border.map((i, n) => rod([...FEET[i].slice(0, 2), 0.002], [...FEET[border[(n + 1) % border.length]].slice(0, 2), 0.002], 0.003, INK.gray)),
                dot([com[0], com[1], 0.003], 0.012, forces ? INK.aqua : INK.red), rod([com[0], com[1], 0], com, 0.0015, INK.gray),
                arrow([com[0], com[1], com[2] + 0.12], push.map((v) => v * NEWTON), 0.007, INK.violet),
                ...(forces ?? []).map((f, n) => arrow([...FEET[feet[n]].slice(0, 2), 0.004], f.map((v) => v * NEWTON), 0.007, INK.orange)))
        },
    }
}

const ForceLab = () => {
    const t = useTr()
    const [com, setCom] = useState<Vector>([0.03, 0, 0.3])
    const [push, setPush] = useState<Vector>([20, 0, 0])
    const [mu, setMu] = useState(0.6)
    const [feet, setFeet] = useState([0, 1, 2, 3])
    const [robot, setRobot] = useState<THREE.Group[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        let gone = false
        loadRobot("go2").then((r) => !gone && setRobot(r), (e: unknown) => !gone && setError(String(e)))
        return () => {
            gone = true
        }
    }, [])
    const found = useMemo(() => solve(stance(com, push, mu, feet)), [com, push, mu, feet])
    const forces = useMemo(() => (found.solved ? feet.map((_, i) => found.x.slice(3 * i, 3 * i + 3)) : null), [found, feet])
    const state = useMemo(() => ({com, push, mu, feet, forces, robot}), [com, push, mu, feet, forces, robot])
    const set = (v: Vector, use: (v: Vector) => void, i: number) => (e: number) => use(v.map((old, j) => (i === j ? e : old)))
    return (
        <div className="lab">
            <Figure view={{from: [0.62, -1.15, 0.5], target: [0, 0, 0.17]}} build={build} state={state}
                    label={t("Go2 standing with the contact force of each foot", "발마다 contact force를 표시한 Go2")}/>
            {error && <p className="hint">{t("The robot model could not be loaded", "로봇 모델을 불러오지 못했습니다")}: {error}</p>}
            <div className="sliders">
                <Slider name={t("body x", "몸통 x")} unit="m" value={com[0]} range={[-0.24, 0.24, 0.01]} onChange={set(com, setCom, 0)}/>
                <Slider name={t("body y", "몸통 y")} unit="m" value={com[1]} range={[-0.18, 0.18, 0.01]} onChange={set(com, setCom, 1)}/>
                <Slider name={t("push x", "미는 힘 x")} unit="N" value={push[0]} range={[-80, 80, 5]} onChange={set(push, setPush, 0)}/>
                <Slider name={t("push y", "미는 힘 y")} unit="N" value={push[1]} range={[-80, 80, 5]} onChange={set(push, setPush, 1)}/>
                <Slider name="μ" value={mu} range={[0.1, 1, 0.05]} onChange={setMu}/>
            </div>
            <div className="row">
                {NAMES.map((name, i) => (
                    <Toggle key={name} name={name} value={feet.includes(i)} onChange={(on) => {
                        const next = on ? [...feet, i].sort() : feet.filter((k) => k !== i)
                        if (next.length > 1) setFeet(next)
                    }}/>
                ))}
            </div>
            <Readout items={[
                [t("solution", "풀이"), forces ? t(`found in ${found.gaps.length - 1} iterations`, `${found.gaps.length - 1}회 반복으로 찾음`) : t("infeasible", "infeasible")],
                ...(forces ?? []).map((f, n): [string, string] => [NAMES[feet[n]], `${f[2].toFixed(1)} N`]),
                [t("weight", "무게"), `${(MASS * GRAVITY).toFixed(1)} N`],
            ]}/>
            <p className="hint">{t(
                "Figure 1. Orange: the contact forces that solve the QP. Violet: the external push. Blue: friction cones. The dot on the floor is the projection of the centre of mass and turns red when no admissible forces exist. The numbers are normal forces.",
                "그림 1. 주황: QP를 푼 contact force. 보라: 외부에서 미는 힘. 파랑: friction cone. 바닥의 점은 center of mass의 projection이며, 조건을 만족하는 힘이 없으면 빨갛게 바뀐다. 숫자는 normal force이다.")}</p>
        </div>
    )
}

export default ForceLab
