import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {balance, BALANCE_DT, Moment, Q, R, run} from "../engine/scenarios"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

interface State {
    path: Moment[]
    now: number
}

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const marks = new THREE.Group()
    world.add(floor(1.8, 0.3), rail(1.7), cart.group, marks)
    return {
        show: ({path, now}: State) => {
            cart.pose(path[now].x, path[now].u)
            refill(marks, trail(path.slice(0, now + 1).map((m) => cart.tip(m.x)), 0.008, INK.orange, 0.7))
        },
    }
}

const LqrLab = () => {
    const t = useTr()
    const [weights, setWeights] = useState<Vector>(Q)
    const [effort, setEffort] = useState(Math.log10(R))
    const [start, setStart] = useState<Vector>([0, 0.25, 0, 0])
    const mpc = useMemo(() => balance(1, 100, 1, weights, 10 ** effort), [weights, effort])
    const path = useMemo(() => run(mpc, start, 120), [mpc, start])
    const play = usePlayback(path, BALANCE_DT)
    const state = useMemo(() => ({path, now: play.frame}), [path, play.frame])
    const set = (v: Vector, use: (v: Vector) => void, i: number) => (e: number) => use(v.map((old, j) => (i === j ? e : old)))
    const time = path.map((_, i) => i * BALANCE_DT)
    return (
        <div className="lab">
            <Figure view={{from: [1.5, -3.8, 1.7], target: [0, 0, 0.42]}} build={build} state={state}
                    label={t("Cart-pole balanced by LQR", "LQR로 균형을 잡는 cart-pole")}/>
            <Player play={play} unit={`${(play.frame * BALANCE_DT).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("q for p", "p의 가중치 q₁")} value={weights[0]} range={[0.1, 20, 0.1]} onChange={set(weights, setWeights, 0)}/>
                <Slider name={t("q for θ", "θ의 가중치 q₂")} value={weights[1]} range={[0.5, 100, 0.5]} onChange={set(weights, setWeights, 1)}/>
                <Slider name="log₁₀ R" value={effort} range={[-3, 1, 0.1]} onChange={setEffort}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={start[1]} range={[-0.8, 0.8, 0.05]} onChange={set(start, setStart, 1)}/>
            </div>
            <Readout items={[
                ["K", `[${mpc.terminal.K[0].map((v) => v.toFixed(1)).join(", ")}]`],
                [t("Riccati iterations", "Riccati 반복 수"), mpc.terminal.iterations],
                [t("largest force", "최대 힘"), `${Math.max(...path.map((m) => Math.abs(m.u))).toFixed(1)} N`],
                [t("largest |p|", "최대 |p|"), `${Math.max(...path.map((m) => Math.abs(m.x[0]))).toFixed(2)} m`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="p (m), θ (rad)" cursor={play.frame} series={[
                    {name: "p", slot: 1, values: path.map((m) => m.x[0])}, {name: "θ", slot: 2, values: path.map((m) => m.x[1])}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("force (N)", "힘(N)")} cursor={play.frame}
                       series={[{name: "u", slot: 3, values: path.map((m) => m.u)}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. The regulator is computed for the linearised plant and applied to the nonlinear one every 0.05 s. The red arrow is the force. No limit on force or position is active here.",
                "그림 1. 선형화한 plant에 대해 regulator를 계산하고 비선형 plant에 0.05초마다 적용한다. 빨간 화살표는 힘이다. 여기서는 힘과 위치를 제한하지 않는다.")}</p>
        </div>
    )
}

export default LqrLab
