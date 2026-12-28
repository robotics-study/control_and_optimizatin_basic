import {useEffect, useMemo, useState} from "react"
import * as THREE from "three"
import {Plan} from "../engine/ilqr"
import {Vector} from "../engine/linalg"
import {follow, Mode, Tracker, tracker} from "../engine/tracking"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const TRACK = 1.9                       // 그림에 그리는 레일의 반길이(m)
const END = 75                          // 계획의 마지막 step

interface State {
    plan: Tracker
    xs: Vector[]
    us: number[]
    now: number
}

const onTrack = ([p, ...rest]: Vector): Vector => [Math.min(Math.max(p, -TRACK), TRACK), ...rest]

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const marks = new THREE.Group()
    const lifted = new THREE.Group()
    // 막대가 바닥 아래로 돌지 않도록 레일을 들어 올린다.
    lifted.position.z = 0.6
    lifted.add(rail(TRACK), cart.group, marks)
    world.add(floor(1.8, 0.3), lifted)
    return {
        show: ({plan, xs, us, now}: State) => {
            cart.pose(onTrack(xs[now]), us[Math.min(now, us.length - 1)])
            refill(marks, shadow(plan.xs[now], INK.violet), trail(plan.xs.map((x) => cart.tip(x)), 0.006, INK.violet, 0.5),
                trail(xs.slice(0, now + 1).map((x) => cart.tip(onTrack(x))), 0.011, INK.orange))
        },
    }
}

const Lab = ({plan}: {plan: Tracker}) => {
    const t = useTr()
    const [mode, setMode] = useState<Mode>("varying")
    const [push, setPush] = useState(1)
    const [when, setWhen] = useState(0.6)
    const [drag, setDrag] = useState(0)
    const {dt} = plan.task
    const {xs, us} = useMemo(() => follow(plan, mode, [0, 0, push, 0], Math.round(when / dt), drag), [plan, mode, push, when, drag, dt])
    const play = usePlayback(xs, dt)
    const now = play.frame
    const state = useMemo(() => ({plan, xs, us, now}), [plan, xs, us, now])
    const time = xs.map((_, i) => i * dt)
    const last = xs[xs.length - 1]
    return (
        <>
            <Chips value={mode} onChange={setMode} options={[
                ["open", t("planned force only", "계획한 힘만")], ["fixed", t("constant gain", "상수 gain")], ["varying", "time-varying LQR"]]}/>
            <Figure view={{from: [1.7, -5, 2], target: [0, 0, 0.8]}} build={build} state={state}
                    label={t("Cart-pole that tracks a planned swing-up", "계획한 swing-up을 추종하는 cart-pole")}/>
            <Player play={play} unit={`${(now * dt).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("push, change of the cart velocity", "밀기, 카트 속도의 변화")} unit="m/s" value={push} range={[-3, 3, 0.1]} onChange={setPush}/>
                <Slider name={t("time of the push", "미는 시각")} unit="s" value={when} range={[0, 4, 0.04]} onChange={setWhen}/>
                <Slider name={t("friction missing in the plan", "계획에 없는 마찰")} unit="N s/m" value={drag} range={[0, 3, 0.1]} onChange={setDrag}/>
            </div>
            <Readout items={[
                [t("|θ| at the end of the plan, 3 s", "계획이 끝나는 3 s의 |θ|"), `${Math.abs(xs[END][1]).toFixed(3)} rad`],
                [t("|θ| at 5 s", "5 s의 |θ|"), `${Math.abs(last[1]).toFixed(3)} rad`],
                [t("|p| at 5 s", "5 s의 |p|"), `${Math.abs(last[0]).toFixed(3)} m`],
                [t("largest force", "최대 힘"), `${Math.max(...us.map(Math.abs)).toFixed(1)} N`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={now} series={[
                    {name: t("plan", "계획"), slot: 3, values: plan.xs.map((x) => x[1])}, {name: "θ", slot: 1, values: xs.map((x) => x[1])}]}/>
                <Chart compact x={time.slice(0, us.length)} xLabel={t("time (s)", "시간(s)")} yLabel={t("gain on θ (N/rad)", "θ의 gain(N/rad)")} cursor={now}
                       limits={[{y: plan.fixed[0][1], name: t("constant gain", "상수 gain")}]} series={[{name: "Kₖ", slot: 2, values: plan.varying.map(([k]) => k[1])}]}/>
            </div>
        </>
    )
}

const TrackLab = () => {
    const t = useTr()
    const [plan, setPlan] = useState<Tracker | null>(null)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        const worker = new Worker(new URL("./plan.worker.ts", import.meta.url), {type: "module"})
        worker.onmessage = ({data}: MessageEvent<Plan>) => setPlan(tracker(data))
        worker.onerror = (e) => setError(e.message || "worker")
        return () => worker.terminate()
    }, [])
    return (
        <div className="lab">
            {plan ? <Lab plan={plan}/> : <p className="notice">{error
                ? <>{t("The plan could not be computed", "계획을 계산하지 못했습니다")}: <code>{error}</code></>
                : t("Computing the plan with iLQR…", "iLQR로 계획을 계산하는 중…")}</p>}
            <p className="hint">{t(
                "Figure 1. The violet cart-pole and curve are the plan. The push changes the cart velocity at once. After 3 s the reference is the upright state at p = 0. The force is limited to 20 N. A cart beyond the drawn rail of 3.8 m is shown at its end.",
                "그림 1. 보라색 cart-pole과 곡선이 계획이다. 카트를 밀면 카트의 속도가 바로 바뀐다. 3 s 이후의 reference는 p = 0인 upright position이다. 힘은 20 N으로 제한한다. 레일은 3.8 m로 그렸으며, 이를 벗어난 카트는 끝에 표시한다.")}</p>
        </div>
    )
}

export default TrackLab
