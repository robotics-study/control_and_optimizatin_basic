import {useMemo, useState} from "react"
import * as THREE from "three"
import {factors, solve as rounds} from "../engine/augmented"
import {ascend, OFFSETS, primal, WALLS} from "../engine/duality"
import {norm, plus, times, Vector} from "../engine/linalg"
import {solve} from "../engine/qp"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {arrow, dot, floor, INK, label, plate, Point, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {scientific} from "../ui/numbers"

const STIFFNESS = 200               // N/m
const [ROUNDS, FORCE] = [16, 0.0035]  // 화살표 길이는 뉴턴당 m
const COLORS = [INK.gray, INK.blue, INK.violet]
const SPACE: Point = [1.9, -0.6, 0]  // multiplier 공간의 원점
const SCALE = 0.006

type Kind = "augmented" | "penalty" | "ascent"

interface Iterate {
    x: Vector
    z: Vector
}

interface State {
    paths: Record<Kind, Iterate[]>
    kind: Kind
    now: number
    target: Vector
    best: Iterate
}

const TONES: Record<Kind, string> = {augmented: INK.aqua, penalty: INK.orange, ascent: INK.gray}

const place = (z: Vector): Point => plus(SPACE, z.map((v) => Math.min(v, 260)), SCALE)

const build = (world: THREE.Group) => {
    const group = new THREE.Group()
    const axes = [0, 1, 2].flatMap((i) => {
        const way = [0, 1, 2].map((j) => (i === j ? 1.15 : 0))
        return [arrow(SPACE, way, 0.008, COLORS[i]), label(["λ₁", "λ₂", "λ₃"][i], plus(SPACE, way, 1.12), 0.15)]
    })
    world.add(floor(0.9, 0.3), ...WALLS.map((n, i) => plate(times(n, OFFSETS[i]), n, 1.6, COLORS[i], 0.28)), ...axes, group)
    return {
        show: ({paths, kind, now, target, best}: State) => {
            const {x, z} = paths[kind][now]
            refill(group,
                dot(target, 0.045, INK.orange), dot(x, 0.075, INK.aqua), rod(x, target, 0.01, INK.orange), dot(best.x, 0.03, INK.red),
                trail(paths[kind].slice(0, now + 1).map((p) => p.x), 0.008, INK.aqua, 0.6),
                ...WALLS.map((n, i) => arrow(x, times(n, -Math.min(z[i], 400) * FORCE), 0.014, COLORS[i])),
                ...(Object.keys(paths) as Kind[]).map((k) => trail([SPACE, ...paths[k].slice(0, now + 1).map((p) => place(p.z))], k === kind ? 0.016 : 0.007, TONES[k], k === kind ? 1 : 0.5)),
                dot(place(z), 0.04, TONES[kind]), dot(place(best.z), 0.045, INK.red, 0.6))
        },
    }
}

// 정확한 해에 도달하면 반복이 일찍 끝난다. 세 방법을 같은 가로축에 그리도록 마지막 값을 이어 붙인다.
const full = <P,>(path: P[]): P[] => Array.from({length: ROUNDS}, (_, i) => path[Math.min(i, path.length - 1)])

const MultiplierLab = () => {
    const t = useTr()
    const [kind, setKind] = useState<Kind>("augmented")
    const [target, setTarget] = useState<Vector>([1.1, 0.9, -0.3])
    const [weight, setWeight] = useState(400)
    const [growth, setGrowth] = useState(1)
    const problem = useMemo(() => primal(STIFFNESS, target), [target])
    const best = useMemo(() => solve(problem), [problem])
    const runs = useMemo(() => {
        const [augmented, penalty] = [true, false].map((updates) => full(rounds(problem, weight, growth, ROUNDS, updates, 0)))
        return {augmented, penalty, ascent: full(ascend(STIFFNESS, target, weight, ROUNDS).slice(1).map((s) => ({x: s.x, z: s.multipliers})))}
    }, [problem, target, weight, growth])
    const play = usePlayback(runs.augmented, 0.5)
    const state = useMemo(() => ({paths: runs, kind, now: play.frame, target, best}), [runs, kind, play.frame, target, best])
    const error = (path: Iterate[]) => path.map((p) => norm(plus(p.z, best.z, -1)))
    const slowest = Math.max(0, ...factors(problem, best.z.map((v) => v > 1e-6), weight))
    const now = runs[kind][play.frame]
    const names: Record<Kind, string> = {augmented: "augmented Lagrangian", penalty: "quadratic penalty", ascent: "dual ascent"}
    const kinds: Kind[] = ["augmented", "penalty", "ascent"]
    return (
        <div className="lab">
            <Chips<Kind> value={kind} onChange={setKind} options={kinds.map((k) => [k, names[k]])}/>
            <Figure view={{from: [-0.6, -4.6, 2.3], target: [1.05, 0, 0.35]}} build={build} state={state}
                    label={t("Fingertip against three walls, and the path of the multipliers", "세 벽에 눌리는 손끝과 multiplier의 경로")}/>
            <Player play={play} unit={`${t("round", "반복")} ${play.frame + 1}`}/>
            <div className="sliders">
                <Slider name={t("weight ρ of the first round", "첫 반복의 가중치 ρ")} unit="N/m" value={weight} range={[50, 5000, 50]} onChange={setWeight}/>
                <Slider name={t("growth of ρ per round", "반복마다 ρ에 곱하는 수")} value={growth} range={[1, 5, 0.5]} onChange={setGrowth}/>
                {["c₁", "c₂", "c₃"].map((name, i) => (
                    <Slider key={name} name={name} unit="m" value={target[i]} range={[-0.6, 1.3, 0.05]} onChange={(v) => setTarget(target.map((e, j) => (i === j ? v : e)))}/>
                ))}
            </div>
            <Readout items={[
                ...["λ₁", "λ₂", "λ₃"].map((name, i): [string, string] => [name, `${now.z[i].toFixed(2)} N (${best.z[i].toFixed(2)} N)`]),
                [t("largest penetration depth", "최대 penetration depth"), `${(1000 * Math.max(0, ...WALLS.map((n, i) => n.reduce((s, v, j) => s + v * now.x[j], 0) - OFFSETS[i]))).toFixed(3)} mm`],
                [t("error factor of the first ρ", "첫 ρ에서 오차의 비율"), slowest.toFixed(3)],
                [t("condition number of the Hessian", "Hessian의 condition number"), kind === "ascent" ? "1" : scientific(runs[kind][play.frame].condition)],
            ]}/>
            <Chart log x={runs.augmented.map((_, i) => i + 1)} start={1} xLabel={t("round", "반복")} yLabel={t("error of the contact forces (N)", "contact force의 오차(N)")} cursor={play.frame}
                   series={kinds.map((k, i) => ({name: names[k], slot: ([1, 2, 3] as const)[i], values: error(runs[k])}))}/>
            <p className="hint">{t(
                "Figure 1. Left: the fingertip x (green) pulled toward the target (orange) through the floor (gray), the ramp (blue) and the wall (violet). The arrows are the current multipliers, drawn as contact forces up to 400 N. Right: the same multipliers as a point in the space (λ₁, λ₂, λ₃), with the paths of the three methods: augmented Lagrangian green, penalty orange, dual ascent gray. Red: the solution. Components above 260 N are drawn at 260 N. Readings in parentheses are the exact forces.",
                "그림 1. 왼쪽: 목표(주황) 쪽으로 당겨져 바닥(회색), 경사면(파랑), 벽(보라)을 누르는 손끝 x(초록). 화살표는 현재 multiplier를 contact force로 나타낸 것이며 400 N까지만 그린다. 오른쪽: 같은 multiplier를 공간 (λ₁, λ₂, λ₃)의 점으로 나타내고 세 방법의 경로를 그렸다. 초록은 augmented Lagrangian, 주황은 penalty, 회색은 dual ascent이다. 빨강: 해. 260 N이 넘는 성분은 260 N으로 그린다. 괄호 안의 값은 정확한 힘이다.")}</p>
        </div>
    )
}

export default MultiplierLab
