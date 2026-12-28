import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {design, Design, loop, SensorName, simulate, spare, STEP} from "../engine/lqg"
import {GRID} from "../engine/margins"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import NyquistPlot from "../ui/NyquistPlot"
import {floor, INK} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const [STEPS, THIN] = [1250, 5]         // 5 s를 계산하고 0.02 s마다 그린다
const FRAMES = Array.from({length: STEPS / THIN + 1}, (_, i) => i * THIN * STEP)
const BAND = GRID.filter((w, i) => w >= 0.1 && w <= 100 && i % 3 === 0)
const TRACK = 1.8                       // 그림에 그리는 레일의 반길이(m)
const RAILS = [0.6, 0, -0.6]

interface State {
    runs: Array<{xs: Vector[]; us: number[]}>
    now: number
}

const build = (world: THREE.Group) => {
    const carts = [INK.aqua, INK.orange, INK.blue].map((color, i) => new CartPole(color, RAILS[i]))
    world.add(floor(TRACK, 0.3), ...RAILS.map((y) => rail(TRACK, y)), ...carts.map((c) => c.group))
    return {
        show: ({runs, now}: State) => carts.forEach((cart, i) => {
            const {xs, us} = runs[i]
            const [p, ...rest] = xs[Math.min(now, xs.length - 1)]
            cart.pose([Math.min(Math.max(p, -TRACK), TRACK), ...rest], now < us.length ? us[now] : 0)
        }),
    }
}

const analyse = (d: Design) => {
    const at = loop(d)
    return {design: d, spare: spare(at), points: BAND.map(at)}
}

const LqgLab = () => {
    const t = useTr()
    const [sensor, setSensor] = useState<SensorName>("tip")
    const [recovery, setRecovery] = useState(2)
    const [factor, setFactor] = useState(1.4)
    const [noise, setNoise] = useState(0)
    const [start, setStart] = useState(0.1)
    const state = useMemo(() => analyse(design(null)), [])
    const plain = useMemo(() => analyse(design(sensor)), [sensor])
    const recovered = useMemo(() => analyse(design(sensor, 10 ** recovery)), [sensor, recovery])
    const loops = [
        {name: "LQR", slot: 3 as const, ...state}, {name: "LQG", slot: 2 as const, ...plain}, {name: t("recovered", "recovery 적용"), slot: 1 as const, ...recovered}]
    const follow = (d: Design) => {
        const {xs, us} = simulate(d, sensor, factor, noise, start, STEPS)
        const every = <V,>(values: V[]) => values.filter((_, i) => i % THIN === 0)
        return {xs: [...every(xs.slice(0, -1)), xs[xs.length - 1]], us: every(us), fell: us.length < STEPS ? us.length * STEP : null}
    }
    const first = useMemo(() => [follow(state.design), follow(plain.design)], [state, plain, sensor, factor, noise, start])
    const third = useMemo(() => follow(recovered.design), [recovered, sensor, factor, noise, start])
    const runs = useMemo(() => [...first, third], [first, third])
    const play = usePlayback(FRAMES, THIN * STEP)
    const shown = useMemo(() => ({runs, now: play.frame}), [runs, play.frame])
    const curves = loops.map(({name, slot, points}) => ({name, slot, points}))
    return (
        <div className="lab">
            <Chips value={sensor} onChange={setSensor} options={[
                ["tip", t("tip position measured", "막대 끝의 위치 측정")], ["cart", t("cart position measured", "카트의 위치 측정")], ["both", t("cart position and angle", "카트의 위치와 각도 측정")]]}/>
            <Figure view={{from: [1.9, -4.4, 2.2], target: [0, 0, 0.25]}} build={build} state={shown}
                    label={t("Three cart-poles controlled by LQR, LQG and the recovered loop", "LQR, LQG, recovery를 적용한 제어기로 균형을 잡는 cart-pole 세 대")}/>
            <Player play={play} unit={`${FRAMES[play.frame].toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("recovery, log₁₀ q", "recovery, log₁₀ q")} value={recovery} range={[-1, 3, 0.1]} onChange={setRecovery}/>
                <Slider name={t("input factor g", "입력에 곱하는 배수 g")} value={factor} range={[0.3, 3, 0.05]} onChange={setFactor}/>
                <Slider name={t("measurement noise, factor", "measurement noise의 배수")} value={noise} range={[0, 2, 0.1]} onChange={setNoise}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={start} range={[-0.5, 0.5, 0.05]} onChange={setStart}/>
            </div>
            <table>
                <thead><tr><th>loop</th><th style={{whiteSpace: "nowrap"}}>min |1 + L|</th><th>{t("stable for g", "안정한 g")}</th><th>{t("simulation", "simulation")}</th></tr></thead>
                <tbody>{loops.map(({name, spare: s}, i) => {
                    const {fell} = runs[i]
                    return (
                        <tr key={name}>
                            <th>{name}</th><td>{s.distance.toFixed(3)}</td><td style={{whiteSpace: "nowrap"}}>{s.lower.toFixed(2)}–{Number.isFinite(s.upper) ? s.upper.toFixed(2) : "∞"}</td>
                            <td>{fell === null ? t("upright", "넘어지지 않음") : t(`falls at ${fell.toFixed(2)} s`, `${fell.toFixed(2)} s에 넘어짐`)}</td>
                        </tr>
                    )
                })}</tbody>
            </table>
            <div className="charts">
                <NyquistPlot curves={curves} label={t("L(jω), ω > 0", "L(jω), ω > 0")} disk="|1 + L| = 1"/>
                <Chart compact x={BAND.map((w) => Math.log10(w))} start={-1} xLabel={t("log₁₀ ω (rad/s)", "log₁₀ ω (rad/s)")} yLabel="|1 + L|" log range={[-2, 3]}
                       limits={[{y: 1, name: "1"}]} series={curves.map(({name, slot, points}) => ({name, slot, values: points.map(([re, im]) => Math.hypot(1 + re, im))}))}/>
                <Chart compact x={FRAMES} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={play.frame} range={[-0.8, 0.8]}
                       series={curves.map(({name, slot}, i) => ({name, slot, values: runs[i].xs.map((x) => x[1])}))}/>
                <Chart compact x={FRAMES} xLabel={t("time (s)", "시간(s)")} yLabel={t("commanded force (N)", "명령한 힘(N)")} cursor={play.frame} range={[-20, 20]}
                       series={curves.map(({name, slot}, i) => ({name, slot, values: runs[i].us}))}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Rear, green: LQR with the full state. Middle, orange: LQG. Front, blue: LQG with recovery. The plant receives g times the commanded force, which is limited to 20 N. The filters start at zero. The noise corresponds to a standard deviation of 4.5 mm (positions) or 11 mrad (angle) per step of 4 ms at factor 1. The Nyquist plot is drawn near the critical point only. A cart beyond the drawn rail of 3.6 m is shown at its end.",
                "그림 1. 뒤쪽의 초록색은 전체 상태를 쓰는 LQR, 가운데의 주황색은 LQG, 앞쪽의 파란색은 recovery를 적용한 LQG이다. Plant에는 명령한 힘의 g배가 가해지고, 명령은 20 N으로 제한한다. Filter의 초깃값은 0이다. Noise는 배수가 1일 때 4 ms step마다 위치에서 4.5 mm, 각도에서 11 mrad의 표준편차에 해당한다. Nyquist plot은 critical point 근처만 그렸다. 레일은 3.6 m로 그렸으며, 이를 벗어난 카트는 끝에 표시한다.")}</p>
        </div>
    )
}

export default LqgLab
