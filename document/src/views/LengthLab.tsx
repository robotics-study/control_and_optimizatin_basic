import {useMemo, useState} from "react"
import * as THREE from "three"
import {common, corners, level, MARGIN, matrix, Setting, simulate} from "../engine/commonLyapunov"
import {Matrix, Vector} from "../engine/linalg"
import {contour, eigenvalues, energy} from "../engine/stability"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {M} from "../ui/math"
import {block, dot, floor, INK, label, refill, rod, surface, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {scientific} from "../ui/numbers"

const [DT, STEPS, EVERY] = [0.01, 1000, 2]
const [ANGLE, SPIN] = [1.6, 6]          // 그래프가 덮는 각도(rad)와 angular momentum(kg m²/s)
const HALF = 1.6
const PENDULUM = 3.1

type Mode = "switching" | "short" | "long"

interface State {
    p: Matrix
    bound: number           // common Lyapunov function이 없으면 0
    path: Vector[]
    now: number
    length: number
}

const build = (world: THREE.Group) => {
    const [graph, marks, swing] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    swing.position.set(PENDULUM, 0, 0.5)
    world.add(floor(HALF, 0.4, -0.02), graph, marks, swing, block([0.5, 0.3, 0.5], INK.steel, [PENDULUM, 0, 0.23]),
        label("θ", [HALF + 0.2, -HALF, 0], 0.22), label("l²ω", [-HALF - 0.35, 0, 0], 0.22))
    let drawn: Matrix | null = null
    return {
        show: ({p, bound, path, now, length}: State) => {
            const top = Math.max(energy(p, [ANGLE, 0]), energy(p, [0, SPIN]))
            const tall = 1.7 / top
            const on = ([a, w]: Vector) => [a / ANGLE * HALF, w / SPIN * HALF, Math.min(energy(p, [a, w]) * tall, 1.7) + 0.02]
            const inside = (x: Vector) => Math.abs(x[0]) <= ANGLE && Math.abs(x[1]) <= SPIN
            if (drawn !== p) refill(graph, surface((x, y) => energy(p, [x / HALF * ANGLE, y / HALF * SPIN]) * tall, [HALF, HALF], 1.7, 56, 0.7))
            drawn = p
            const ring = contour(p, 72).map((e) => e.map((v) => v * Math.sqrt(bound))).filter(inside)
            const seen = path.slice(0, now + 1).filter(inside)
            refill(marks, ...(bound > 0 ? [trail([...ring, ring[0]].map(on), 0.014, INK.aqua)] : []),
                trail(seen.map(on), 0.018, INK.orange), ...(inside(path[now]) ? [dot(on(path[now]), 0.06, INK.orange)] : []))
            refill(swing, rod([0, 0, 0], [0, 0, 1.6], 0.012, INK.gray, 0.5), rod([0, 0, 0], [0, 0, length], 0.03, INK.gray), dot([0, 0, length], 0.11, INK.orange))
            swing.rotation.y = path[now][0]
        },
    }
}

const LengthLab = () => {
    const t = useTr()
    const [s, setS] = useState<Setting>({kp: 20, kd: 6, shortest: 0.7, longest: 1.1, angle: 0.6})
    const [start, setStart] = useState(0.4)
    const [mode, setMode] = useState<Mode>("switching")
    const analysis = useMemo(() => {
        const {p, rate} = common(corners(s).map(([lever, inverse]) => matrix(s, lever, inverse)))
        const poles = Array.from({length: 41}, (_, i) => s.shortest + (s.longest - s.shortest) * i / 40)
            .flatMap((l) => eigenvalues(matrix(s, l, l ** -2)).map(([re]) => re))
        return {p, rate, bound: rate < -MARGIN ? level(p, s.angle) : 0, slowest: Math.max(...poles)}
    }, [s])
    const {p, rate, bound, slowest} = analysis
    const run = useMemo(() => {
        const {xs, lengths} = simulate(s, p, [start, 0], DT, STEPS, mode === "switching" ? undefined : mode === "short" ? s.shortest : s.longest)
        const thin = <T,>(list: T[]) => list.filter((_, i) => i % EVERY === 0)
        return {path: thin(xs), lengths: thin([...lengths, lengths[lengths.length - 1]])}
    }, [s, p, start, mode])
    const play = usePlayback(run.path, DT * EVERY)
    const state = useMemo(() => ({p, bound, path: run.path, now: play.frame, length: run.lengths[play.frame]}), [p, bound, run, play.frame])
    const time = run.path.map((_, i) => i * DT * EVERY)
    const fell = Math.abs(run.path[run.path.length - 1][0]) > Math.PI / 2
    return (
        <div className="lab">
            <Chips value={mode} onChange={setMode} options={[
                ["switching", t("length that increases V fastest", "V가 가장 빨리 커지는 길이")], ["short", t("shortest length", "가장 짧은 길이")], ["long", t("longest length", "가장 긴 길이")]]}/>
            <Figure view={{from: [3, -6.8, 4], target: [0.8, 0, 0.6]}} build={build} state={state}
                    label={t("Common Lyapunov function over the phase plane and a pendulum of varying length", "phase plane 위의 common Lyapunov function과 길이가 변하는 pendulum")}/>
            <Player play={play} unit={`${(play.frame * DT * EVERY).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={<>k<sub>p</sub></>} value={s.kp} range={[0, 40, 1]} onChange={(kp) => setS({...s, kp})}/>
                <Slider name={<>k<sub>d</sub></>} value={s.kd} range={[0, 12, 0.5]} onChange={(kd) => setS({...s, kd})}/>
                <Slider name={t("shortest length", "가장 짧은 길이")} unit="m" value={s.shortest} range={[0.4, 1, 0.05]} onChange={(shortest) => setS({...s, shortest})}/>
                <Slider name={t("longest length", "가장 긴 길이")} unit="m" value={s.longest} range={[1, 1.6, 0.05]} onChange={(longest) => setS({...s, longest})}/>
                <Slider name={t("start angle", "시작 각도")} unit="rad" value={start} range={[-0.6, 0.6, 0.05]} onChange={setStart}/>
            </div>
            <Readout items={[
                [<M x="t^\star"/>, rate.toFixed(3)],
                [t("common Lyapunov function", "common Lyapunov function"), bound ? t("exists", "있음") : t("does not exist", "없음")],
                [t("slowest pole at a constant length", "길이가 일정할 때 가장 느린 pole"), slowest.toFixed(2)],
                [t("P (trace 1)", "P (trace 1)"), `[${p[0][0].toFixed(3)}, ${p[0][1].toFixed(3)}, ${p[1][1].toFixed(3)}]`],
                [t("result", "결과"), fell ? t("beyond 90°", "90°를 넘음") : `|θ| = ${scientific(Math.abs(run.path[run.path.length - 1][0]))} rad`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="V(x(t))" cursor={play.frame} limits={bound ? [{y: bound, name: "c"}] : []}
                       series={[{name: "V", slot: 2, values: run.path.map((x) => energy(p, x))}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("length (m)", "길이(m)")} cursor={play.frame} range={[0, 1.7]}
                       series={[{name: t("length", "길이"), slot: 1, values: run.lengths}]}/>
            </div>
            <p className="hint">{t(
                "Figure 2. The surface is V(x) = xᵀPx for the matrix P from the semidefinite program, and the orange curve is the trajectory of the nonlinear pendulum on it. The green ring is the largest ellipse of V within |θ| ≤ 0.6 rad. It is drawn only if a common Lyapunov function exists. The bob slides along the rod between the shortest and the longest length.",
                "그림 2. 곡면은 semidefinite program으로 구한 matrix P의 V(x) = xᵀPx이고, 주황 곡선은 그 위에 그린 비선형 pendulum의 trajectory이다. 초록 고리는 |θ| ≤ 0.6 rad 안에 들어가는 V의 가장 큰 타원이며 common Lyapunov function이 있을 때에만 그린다. 추는 막대를 따라 가장 짧은 길이와 가장 긴 길이 사이를 움직인다.")}</p>
        </div>
    )
}

export default LengthLab
