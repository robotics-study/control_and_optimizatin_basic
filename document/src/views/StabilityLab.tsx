import {useMemo, useState} from "react"
import * as THREE from "three"
import {eye, Matrix, Vector} from "../engine/linalg"
import {closedLoop, contour, decrease, eigenvalues, energy, Feedback, lyapunov, region, simulate, torque} from "../engine/stability"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, dot, floor, INK, label, refill, rod, surface, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const DT = 0.02
const [ANGLE, RATE] = [1.6, 6]          // 그래프가 덮는 각도(rad)와 각속도(rad/s)
const WIDE = [1.6, 1.6]
const PENDULUM = 2.9                    // pendulum을 세우는 x 자리

interface State {
    p: Matrix
    level: number
    path: Vector[]
    now: number
}

const build = (world: THREE.Group) => {
    const [graph, marks, rodGroup] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    rodGroup.position.set(PENDULUM, 0, 0.7)
    rodGroup.add(rod([0, 0, 0], [0, 0, 1], 0.025, INK.gray), dot([0, 0, 1], 0.1, INK.orange))
    world.add(floor(1.6, 0.4, -0.02), graph, marks, rodGroup, block([0.5, 0.3, 0.7], INK.steel, [PENDULUM, 0, 0.33]), label("θ", [1.8, -1.6, 0], 0.22), label("ω", [-1.6, 1.85, 0], 0.22))
    let drawn: Matrix | null = null
    return {
        show: ({p, level, path, now}: State) => {
            const top = Math.max(energy(p, [ANGLE, 0]), energy(p, [0, RATE]))
            const tall = 1.7 / top
            const on = ([a, w]: Vector, lift = 0.02) => [a / ANGLE * WIDE[0], w / RATE * WIDE[1], Math.min(energy(p, [a, w]) * tall, 1.7) + lift]
            const inside = (x: Vector) => Math.abs(x[0]) <= ANGLE && Math.abs(x[1]) <= RATE
            if (drawn !== p) refill(graph, surface((x, y) => energy(p, [x / WIDE[0] * ANGLE, y / WIDE[1] * RATE]) * tall, WIDE, 1.7, 56, 0.7))
            drawn = p
            const ring = contour(p, 72).map((e) => e.map((v) => v * Math.sqrt(level)))
            const seen = path.slice(0, now + 1).filter(inside)
            refill(marks,
                ...(level > 0 && ring.every(inside) ? [trail([...ring, ring[0]].map((x) => on(x)), 0.014, INK.aqua)] : []),
                trail(seen.map((x) => on(x)), 0.018, INK.orange), ...(inside(path[now]) ? [dot(on(path[now]), 0.06, INK.orange)] : []))
            rodGroup.rotation.y = path[now][0]
        },
    }
}

const StabilityLab = () => {
    const t = useTr()
    const [k, setK] = useState<Feedback>({kp: 20, kd: 5, limit: 8})
    const [start, setStart] = useState<Vector>([0.35, 0])
    const analysis = useMemo(() => {
        const a = closedLoop(k)
        const values = eigenvalues(a)
        const stable = values.every(([re]) => re < 0)
        const p = stable ? lyapunov(a, eye(2)) : eye(2)
        return {values, stable, p, level: stable ? region(p, k) : 0}
    }, [k])
    const path = useMemo(() => simulate(k, start, DT, 200), [k, start])
    const play = usePlayback(path, DT)
    const {p, level, stable, values} = analysis
    const state = useMemo(() => ({p, level, path, now: play.frame}), [p, level, path, play.frame])
    const x = path[play.frame]
    return (
        <div className="lab">
            <Figure view={{from: [2.8, -6.4, 3.8], target: [0.7, 0, 0.6]}} build={build} state={state}
                    label={t("Lyapunov function over the phase plane and the pendulum", "phase plane 위의 Lyapunov function과 pendulum")}/>
            <Player play={play} unit={`${(play.frame * DT).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="kₚ" value={k.kp} range={[0, 40, 1]} onChange={(kp) => setK({...k, kp})}/>
                <Slider name={<>k<sub>d</sub></>} value={k.kd} range={[0, 12, 0.5]} onChange={(kd) => setK({...k, kd})}/>
                <Slider name={t("torque limit", "torque 제한")} unit="N·m" value={k.limit} range={[2, 30, 1]} onChange={(limit) => setK({...k, limit})}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={start[0]} range={[-1.5, 1.5, 0.05]} onChange={(v) => setStart([v, start[1]])}/>
                <Slider name={t("start ω₀", "시작 ω₀")} unit="rad/s" value={start[1]} range={[-5, 5, 0.25]} onChange={(v) => setStart([start[0], v])}/>
            </div>
            <Readout items={[
                ["eigenvalue", values.map(([re, im]) => `${re.toFixed(2)}${im ? ` ${im > 0 ? "+" : "−"} ${Math.abs(im).toFixed(2)}i` : ""}`).join(", ")],
                [t("level c", "level c"), stable ? level.toFixed(3) : t("unstable linearization", "linearization이 불안정")],
                ["V(x)", energy(p, x).toFixed(3)], ["dV/dt", decrease(p, k, x).toFixed(3)], ["u", `${torque(k, x)[0].toFixed(1)} N·m`],
            ]}/>
            <Chart x={path.map((_, i) => i * DT)} xLabel={t("time (s)", "시간(s)")} yLabel="V(x(t))" cursor={play.frame} range={[0, 1.2 * Math.max(energy(p, start), level, 0.01)]}
                   limits={level > 0 ? [{y: level, name: "c"}] : []} series={[{name: "V", slot: 2, values: path.map((s) => energy(p, s))}]}/>
            <p className="hint">{t(
                "Figure 1. The surface is V(x) = xᵀPx over the phase plane, and the orange curve is the trajectory on it. The green ring bounds the largest sublevel set in which V decreases for the torque-limited nonlinear pendulum. A start outside the ring may still converge.",
                "그림 1. 곡면은 phase plane 위의 V(x) = xᵀPx이고 주황 곡선은 그 위의 trajectory이다. 초록 고리는 torque가 제한된 비선형 pendulum에서 V가 감소하는 가장 큰 sublevel set의 경계이다. 고리 밖에서 시작해도 수렴할 수 있다.")}</p>
        </div>
    )
}

export default StabilityLab
