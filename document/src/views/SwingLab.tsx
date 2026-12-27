import {useMemo, useState} from "react"
import * as THREE from "three"
import {follow, ilqr, Plan} from "../engine/ilqr"
import {plus, Vector} from "../engine/linalg"
import {HANGING, SWING_STEPS, swingUp} from "../engine/scenarios"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

interface State {
    plan: Plan
    xs: Vector[]
    now: number
}

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    // 막대가 바닥 아래로 돌지 않도록 레일을 들어 올린다.
    cart.group.position.z = 0.6
    const track = rail(1.9)
    track.position.z = 0.6
    const marks = new THREE.Group()
    marks.position.z = 0.6
    world.add(floor(1.8, 0.3), track, cart.group, marks)
    return {
        show: ({plan, xs, now}: State) => {
            cart.pose(xs[now], plan.us[now]?.[0] ?? 0)
            refill(marks, trail(xs.map((x) => cart.tip(x)), 0.006, INK.gray, 0.5), trail(xs.slice(0, now + 1).map((x) => cart.tip(x)), 0.011, INK.orange))
        },
    }
}

const SwingLab = () => {
    const t = useTr()
    const task = useMemo(swingUp, [])
    const plans = useMemo(() => ilqr(task, HANGING, Array.from({length: SWING_STEPS}, () => [0])), [task])
    const [chosen, setChosen] = useState(plans.length - 1)
    const [shift, setShift] = useState(0)
    const [feedback, setFeedback] = useState(true)
    const plan = plans[chosen]
    const xs = useMemo(() => follow(task, plan, plus(HANGING, [0, shift, 0, 0]), feedback), [task, plan, shift, feedback])
    const play = usePlayback(xs, task.dt)
    const state = useMemo(() => ({plan, xs, now: play.frame}), [plan, xs, play.frame])
    const end = xs[xs.length - 1]
    return (
        <div className="lab">
            <Figure view={{from: [1.7, -5, 2], target: [0, 0, 0.8]}} build={build} state={state}
                    label={t("Cart-pole swing-up", "cart-pole swing-up")}/>
            <Player play={play} unit={`${(play.frame * task.dt).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("iLQR iteration", "iLQR 반복")} value={chosen} range={[0, plans.length - 1, 1]} onChange={setChosen}/>
                <Slider name={t("start error in θ", "시작 θ의 오차")} unit="rad" value={shift} range={[-0.3, 0.3, 0.02]} onChange={setShift}/>
            </div>
            <Toggle name={t("feedback gains Kₖ", "feedback gain Kₖ 사용")} value={feedback} onChange={setFeedback}/>
            <Readout items={[
                [t("cost of the plan", "계획의 비용"), plan.cost.toFixed(1)], [t("last θ", "마지막 θ"), `${end[1].toFixed(3)} rad`],
                [t("last p", "마지막 p"), `${end[0].toFixed(3)} m`], [t("largest planned force", "계획한 최대 힘"), `${Math.max(...plan.us.map(([u]) => Math.abs(u))).toFixed(1)} N`],
            ]}/>
            <div className="charts">
                <Chart compact x={xs.map((_, i) => i * task.dt)} xLabel={t("time (s)", "시간(s)")} yLabel="p (m), θ (rad)" cursor={play.frame} series={[
                    {name: "p", slot: 1, values: xs.map((x) => x[0])}, {name: "θ", slot: 2, values: xs.map((x) => x[1])}]}/>
                <Chart compact x={plans.map((_, i) => i)} log xLabel={t("iteration", "반복")} yLabel={t("cost", "비용")} cursor={chosen}
                       series={[{name: "J", slot: 3, values: plans.map((p) => p.cost)}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. The optimisation runs in the browser from an input of zero. Select an iteration to replay its trajectory. The gray curve is the whole path of the pole tip.",
                "그림 1. 입력 0에서 시작하는 최적화를 브라우저에서 실행한다. 반복을 고르면 그 trajectory를 재생한다. 회색 곡선은 막대 끝의 전체 경로이다.")}</p>
        </div>
    )
}

export default SwingLab
