import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {PERIOD, simulate, Source} from "../engine/observer"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK, refill} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const STEPS = 400
const TRACK = 1.8                       // 그림에 그리는 레일의 반길이(m)

interface State {
    x: Vector
    guess: Vector
    u: number
}

const onTrack = ([p, ...rest]: Vector): Vector => [Math.min(Math.max(p, -TRACK), TRACK), ...rest]

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const estimate = new THREE.Group()
    world.add(floor(TRACK, 0.3), rail(TRACK), cart.group, estimate)
    return {
        show: ({x, guess, u}: State) => {
            cart.pose(onTrack(x), u)
            refill(estimate, shadow(onTrack(guess), INK.violet))
        },
    }
}

const rms = (values: number[]) => Math.sqrt(values.reduce((sum, v) => sum + v * v, 0) / Math.max(values.length, 1))

const ObserverLab = () => {
    const t = useTr()
    const [source, setSource] = useState<Source>("full")
    const [speed, setSpeed] = useState(10)
    const [noise, setNoise] = useState(1)
    const [load, setLoad] = useState(0)
    const [angle, setAngle] = useState(0.25)
    const [integral, setIntegral] = useState(false)
    const {xs, estimates, us} = useMemo(
        () => simulate({source, speed, noise, load, integral}, [0, angle, 0, 0], STEPS), [source, speed, noise, load, integral, angle])
    const play = usePlayback(xs, PERIOD)
    const now = play.frame
    const state = useMemo(() => ({x: xs[now], guess: estimates[now], u: us[Math.min(now, us.length - 1)]}), [xs, estimates, us, now])
    const time = xs.map((_, i) => i * PERIOD)
    const fell = us.length < STEPS
    const late = xs.map((x, k) => x[3] - estimates[k][3]).slice(100)
    return (
        <div className="lab">
            <Chips value={source} onChange={setSource} options={[
                ["state", t("full state", "전체 상태")], ["full", "full-order observer"], ["reduced", "reduced-order observer"]]}/>
            <Figure view={{from: [1.5, -4.2, 1.7], target: [0, 0, 0.42]}} build={build} state={state}
                    label={t("Cart-pole balanced from measured position and angle", "위치와 각도의 측정값으로 균형을 잡는 cart-pole")}/>
            <Player play={play} unit={`${(now * PERIOD).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("observer pole at −α, α", "observer pole −α의 α")} unit="1/s" value={speed} range={[2, 80, 1]} onChange={setSpeed}/>
                <Slider name={t("measurement noise, factor", "measurement noise의 배수")} value={noise} range={[0, 4, 0.25]} onChange={setNoise}/>
                <Slider name={t("unknown force", "모델에 없는 힘")} unit="N" value={load} range={[-1.5, 1.5, 0.1]} onChange={setLoad}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={angle} range={[-0.9, 0.9, 0.05]} onChange={setAngle}/>
            </div>
            <Toggle name="integral action" value={integral} onChange={setIntegral}/>
            <Readout items={[
                [t("rms error of the estimated angular rate after 2 s", "2 s 이후 각속도 추정 오차의 rms"), fell ? "–" : `${rms(late).toFixed(3)} rad/s`],
                [t("rms force after 2 s", "2 s 이후 힘의 rms"), fell ? "–" : `${rms(us.slice(100)).toFixed(2)} N`],
                [t("last p", "마지막 p"), `${xs[xs.length - 1][0].toFixed(3)} m`],
                [t("result", "결과"), fell ? t(`fallen after ${(us.length * PERIOD).toFixed(2)} s`, `${(us.length * PERIOD).toFixed(2)} s에 넘어짐`) : t("upright", "넘어지지 않음")],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angular rate (rad/s)", "각속도(rad/s)")} cursor={now} series={[
                    {name: t("estimate", "추정값"), slot: 2, values: estimates.map((x) => x[3])}, {name: t("true value", "실제값"), slot: 1, values: xs.map((x) => x[3])}]}/>
                <Chart compact x={time.slice(0, us.length)} xLabel={t("time (s)", "시간(s)")} yLabel={t("force (N)", "힘(N)")} cursor={now}
                       series={[{name: "u", slot: 3, values: us}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. The violet cart-pole is the estimate, which starts at zero. Only position and angle are measured, with standard deviations of 2 mm and 0.005 rad times the factor. The force is limited to 20 N. A cart beyond the drawn rail of 3.6 m is shown at its end.",
                "그림 1. 보라색 cart-pole이 추정한 상태이며 0에서 시작한다. 위치와 각도만 측정하고, 표준편차는 2 mm와 0.005 rad에 배수를 곱한 값이다. 힘은 20 N으로 제한한다. 레일은 3.6 m로 그렸으며, 이를 벗어난 카트는 끝에 표시한다.")}</p>
        </div>
    )
}

export default ObserverLab
