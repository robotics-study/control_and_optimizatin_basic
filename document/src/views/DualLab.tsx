import {useMemo, useState} from "react"
import * as THREE from "three"
import {ascend, Ascent, OFFSETS, primal, stored, WALLS} from "../engine/duality"
import {plus, times, Vector} from "../engine/linalg"
import {solve} from "../engine/qp"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {arrow, dot, floor, INK, plate, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const STIFFNESS = 200           // N/m
const STEPS = 40
const NEWTON = 0.0035
const COLORS = [INK.gray, INK.blue, INK.violet]

interface State {
    path: Ascent[]
    now: number
    target: Vector
    best: Vector
}

const build = (world: THREE.Group) => {
    const group = new THREE.Group()
    world.add(floor(0.9, 0.3), ...WALLS.map((n, i) => plate(times(n, OFFSETS[i]), n, 1.6, COLORS[i], 0.28)), group)
    return {
        show: ({path, now, target, best}: State) => {
            const {x, multipliers} = path[now]
            refill(group,
                dot(target, 0.045, INK.orange), dot(x, 0.075, INK.aqua), rod(x, target, 0.01, INK.orange),
                trail(path.slice(0, now + 1).map((p) => p.x), 0.008, INK.aqua, 0.6), dot(best, 0.03, INK.red),
                ...WALLS.map((n, i) => arrow(x, times(n, -multipliers[i] * NEWTON), 0.014, COLORS[i])))
        },
    }
}

const DualLab = () => {
    const t = useTr()
    const [target, setTarget] = useState<Vector>([1.1, 0.9, -0.3])
    const [rate, setRate] = useState(60)
    const path = useMemo(() => ascend(STIFFNESS, target, rate, STEPS), [target, rate])
    const exact = useMemo(() => solve(primal(STIFFNESS, target)), [target])
    const play = usePlayback(path, 0.12)
    const best = stored(STIFFNESS, target, exact.x)
    const state = useMemo(() => ({path, now: play.frame, target, best: exact.x}), [path, play.frame, target, exact])
    const now = path[play.frame]
    return (
        <div className="lab">
            <Figure view={{from: [-1.9, -2.5, 1.5], target: [0.35, 0.25, 0.2]}} build={build} state={state}
                    label={t("Fingertip pulled against three walls", "세 벽에 눌리는 손끝")}/>
            <Player play={play} unit={`${t("iteration", "반복")} ${play.frame}`}/>
            <div className="sliders">
                {["c₁", "c₂", "c₃"].map((name, i) => (
                    <Slider key={name} name={name} unit="m" value={target[i]} range={[-0.6, 1.3, 0.05]} onChange={(v) => setTarget(target.map((e, j) => (i === j ? v : e)))}/>
                ))}
                <Slider name={t("step size η", "step size η")} value={rate} range={[10, 200, 10]} onChange={setRate}/>
            </div>
            <Readout items={[
                ...["λ₁", "λ₂", "λ₃"].map((name, i): [string, string] => [name, `${now.multipliers[i].toFixed(1)} N`]),
                [t("largest penetration depth", "최대 penetration depth"), `${(1000 * Math.max(0, ...plus(WALLS.map((n) => n.reduce((s, v, i) => s + v * now.x[i], 0)), OFFSETS, -1))).toFixed(1)} mm`],
                [t("duality gap", "duality gap"), `${(best - now.dual).toFixed(3)} J`],
            ]}/>
            <Chart x={path.map((_, i) => i)} xLabel={t("iteration", "반복")} yLabel={t("energy (J)", "에너지(J)")} cursor={play.frame}
                   limits={[{y: best, name: "p*"}]} series={[{name: "g(λ)", slot: 1, values: path.map((p) => p.dual)}]}/>
            <p className="hint">{t(
                "Figure 2. Orange: the target c behind the walls and the spring. Green: the minimiser x(λ) of the Lagrangian. Red: the primal optimum. The arrows are the contact forces λᵢ, coloured like the floor (gray), the ramp (blue) and the wall (violet).",
                "그림 2. 주황: 벽 너머의 목표 c와 스프링. 초록: Lagrangian을 최소화하는 x(λ). 빨강: primal optimum. 화살표는 contact force λᵢ이며 색은 바닥(회색), 경사면(파랑), 벽(보라)과 같다.")}</p>
        </div>
    )
}

export default DualLab
