import {useMemo, useState} from "react"
import * as THREE from "three"
import {angleError, Belief, PERIOD, swing} from "../engine/kalman"
import {Vector} from "../engine/linalg"
import {LENGTH} from "../engine/plants"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK, Point, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const STEPS = 300
const LATE = 100                        // 마지막 2 s

interface State {
    x: Vector
    belief: Belief
}

// 막대 끝의 위치에 대한 2σ 타원. (p, θ)의 covariance를 끝점의 Jacobian으로 옮긴다.
const ellipse = (cart: CartPole, {x, P}: Belief): Point[] => {
    const [tx, ty, tz] = cart.tip(x)
    const [c, s] = [LENGTH * Math.cos(x[1]), -LENGTH * Math.sin(x[1])]
    const xx = P[0][0] + 2 * c * P[0][1] + c * c * P[1][1]
    const xz = s * (P[0][1] + c * P[1][1])
    const zz = s * s * P[1][1]
    const a = Math.sqrt(Math.max(xx, 1e-12))
    const b = xz / a
    const d = Math.sqrt(Math.max(zz - b * b, 0))
    return Array.from({length: 49}, (_, i) => {
        const [u, v] = [2 * Math.cos(i * Math.PI / 24), 2 * Math.sin(i * Math.PI / 24)]
        return [tx + a * u, ty, tz + b * u + d * v]
    })
}

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const estimate = new THREE.Group()
    const lifted = new THREE.Group()
    // 막대가 바닥 아래로 돌지 않도록 레일을 들어 올린다.
    lifted.position.z = 0.6
    lifted.add(rail(1.2), cart.group, estimate)
    world.add(floor(1.2, 0.3), lifted)
    return {
        show: ({x, belief}: State) => {
            cart.pose(x, 0)
            refill(estimate, shadow(belief.x, INK.violet), trail(ellipse(cart, belief), 0.007, INK.red))
        },
    }
}

const KalmanLab = () => {
    const t = useTr()
    const [error, setError] = useState(0.4)
    const [doubt, setDoubt] = useState(0.1)
    const [inflation, setInflation] = useState(1)
    const [start, setStart] = useState(1.5)
    const [seed, setSeed] = useState(1)
    const {xs, beliefs, ratios} = useMemo(() => swing({start, error, doubt, inflation}, STEPS, seed), [start, error, doubt, inflation, seed])
    const play = usePlayback(xs, PERIOD)
    const now = play.frame
    const state = useMemo(() => ({x: xs[now], belief: beliefs[now]}), [xs, beliefs, now])
    const time = xs.map((_, i) => i * PERIOD)
    const gaps = angleError(xs, beliefs)
    const sigma = beliefs.map(({P}) => Math.sqrt(P[1][1]))
    const rms = Math.sqrt(gaps.slice(-LATE).reduce((sum, v) => sum + v * v, 0) / LATE)
    const ratio = ratios.slice(-LATE).reduce((sum, v) => sum + v, 0) / LATE
    return (
        <div className="lab">
            <Figure view={{from: [1, -3.6, 1.7], target: [0, 0, 0.85]}} build={build} state={state}
                    label={t("Swinging cart-pole and its estimate from the cart position", "흔들리는 cart-pole과 카트의 위치로 추정한 상태")}/>
            <Player play={play} unit={`${(now * PERIOD).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("error of the first estimate of θ", "θ의 첫 추정값의 오차")} unit="rad" value={error} range={[-2, 2, 0.1]} onChange={setError}/>
                <Slider name={t("assumed σ of that error", "filter가 가정한 σ")} unit="rad" value={doubt} range={[0.05, 1.5, 0.05]} onChange={setDoubt}/>
                <Slider name={t("factor on the process noise σ", "process noise σ의 배수")} value={inflation} range={[0.5, 10, 0.5]} onChange={setInflation}/>
                <Slider name={t("true start angle θ₀", "실제 시작 각도 θ₀")} unit="rad" value={start} range={[0.5, 3.1, 0.1]} onChange={setStart}/>
            </div>
            <div className="row"><button className="chip" onClick={() => setSeed(seed + 1)}>{t(`New noise (seed ${seed})`, `Noise 바꾸기 (seed ${seed})`)}</button></div>
            <Readout items={[
                [t("rms error of the estimate of θ, last 2 s", "마지막 2 s의 θ 추정 오차 rms"), `${rms.toFixed(3)} rad`],
                [t("σ of the estimate of θ reported by the filter", "filter가 계산한 θ 추정값의 σ"), `${sigma[STEPS].toFixed(3)} rad`],
                [t("mean ν²/S, last 2 s (1 if consistent)", "마지막 2 s의 평균 ν²/S (일치하면 1)"), ratio.toFixed(2)],
                [t("result", "결과"), rms > 0.3 ? t("diverged", "발산") : t("converged", "수렴")],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={now} series={[
                    {name: "θ", slot: 1, values: xs.map((x) => x[1])}, {name: t("estimate of θ", "θ의 추정값"), slot: 2, values: beliefs.map((b) => b.x[1])}]}/>
                <Chart compact log x={time} range={[-4, 1]} xLabel={t("time (s)", "시간(s)")} yLabel={t("error of the estimate of θ (rad)", "θ 추정 오차(rad)")} cursor={now} series={[
                    {name: t("absolute error", "오차의 절댓값"), slot: 2, values: gaps.map(Math.abs)}, {name: "2σ", slot: 3, values: sigma.map((s) => 2 * s)}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. The pole falls from θ₀ while the cart rolls freely. The filter measures only the cart position, with a standard deviation of 5 mm. The violet cart-pole is the estimate, and the red ellipse contains the pole tip within two standard deviations according to the filter. An error of 1.2 rad makes it diverge while the ellipse stays small.",
                "그림 1. 카트가 자유롭게 구르는 동안 막대가 θ₀에서 떨어진다. Filter는 카트의 위치만 측정하며 표준편차는 5 mm이다. 보라색 cart-pole이 추정한 상태이고, 빨간 타원은 filter가 계산한 막대 끝 위치의 2σ 영역이다. 첫 오차가 1.2 rad이면 타원은 작은 채로 추정이 발산한다.")}</p>
        </div>
    )
}

export default KalmanLab
