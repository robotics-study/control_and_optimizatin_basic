import {useMemo, useState} from "react"
import * as THREE from "three"
import {controllability, gain, leastEnergy, PERIOD, rank, simulate, twoPoles} from "../engine/controllability"
import {Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import {PIVOT, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, block, dot, floor, INK, refill, rod} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const SECONDS = 6
const SIDE = [-0.14, 0.14]              // 두 막대의 y 자리
const TRACK = 3                         // 그림에 그리는 레일의 반길이(m)

type Pair = [number, number]
interface State {
    lengths: Pair
    x: Vector
    u: number
}

const build = (world: THREE.Group) => {
    const cart = new THREE.Group()
    const hinges = SIDE.map((y) => {
        const hinge = new THREE.Group()
        hinge.position.set(0, y, PIVOT)
        cart.add(hinge, dot([0, y, PIVOT], 0.03, INK.steel))
        return hinge
    })
    const push = new Arrow(0.014, INK.red)
    cart.add(block([0.32, 0.2, 0.12], INK.steel, [0, 0, PIVOT - 0.08]))
    world.add(floor(TRACK, 0.5), rail(TRACK), cart, push.group)
    let drawn: Pair | null = null
    return {
        show: ({lengths, x, u}: State) => {
            if (drawn !== lengths) hinges.forEach((h, i) => refill(h, rod([0, 0, 0], [0, 0, lengths[i]], 0.014, INK.gray), dot([0, 0, lengths[i]], 0.055, [INK.blue, INK.orange][i])))
            drawn = lengths
            hinges.forEach((h, i) => {
                h.rotation.y = x[2 * i]
            })
            const p = Math.min(Math.max(x[4], -TRACK), TRACK)
            cart.position.x = p
            const way = Math.sign(u) * Math.min(Math.abs(u) * 0.05, 0.8)
            push.set([p + Math.sign(u) * 0.17, 0, PIVOT - 0.08], [way, 0, 0])
        },
    }
}

const TwoPolesLab = () => {
    const t = useTr()
    const [lengths, setLengths] = useState<Pair>([1, 0.5])
    const [start, setStart] = useState<Pair>([0.1, 0])
    const [a, b] = useMemo(() => twoPoles(lengths), [lengths])
    const rows = useMemo(() => rank(controllability(a, b)), [a, b])
    const energy = useMemo(() => (rows === 4 ? leastEnergy(a, b, [0.05, 0, 0, 0], 2) : Infinity), [a, b, rows])
    const k = useMemo(() => gain(lengths)[0], [lengths])
    const {xs, us} = useMemo(() => simulate(lengths, start, SECONDS), [lengths, start])
    const play = usePlayback(xs, PERIOD)
    const state = useMemo(() => ({lengths, x: xs[play.frame], u: us[Math.min(play.frame, us.length - 1)]}), [lengths, xs, us, play.frame])
    const time = xs.map((_, i) => i * PERIOD)
    const fell = us.length < Math.round(SECONDS / PERIOD)
    return (
        <div className="lab">
            <Figure view={{from: [1.9, -5.8, 2.3], target: [0, 0, 0.6]}} build={build} state={state}
                    label={t("Two inverted pendulums on one cart", "카트 하나에 세운 inverted pendulum 두 개")}/>
            <Player play={play} unit={`${(play.frame * PERIOD).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("length ℓ₁", "길이 ℓ₁")} unit="m" value={lengths[0]} range={[0.3, 1.2, 0.05]} onChange={(v) => setLengths([v, lengths[1]])}/>
                <Slider name={t("length ℓ₂", "길이 ℓ₂")} unit="m" value={lengths[1]} range={[0.3, 1.2, 0.05]} onChange={(v) => setLengths([lengths[0], v])}/>
                <Slider name={t("start θ₁", "시작 θ₁")} unit="rad" value={start[0]} range={[-0.3, 0.3, 0.01]} onChange={(v) => setStart([v, start[1]])}/>
                <Slider name={t("start θ₂", "시작 θ₂")} unit="rad" value={start[1]} range={[-0.3, 0.3, 0.01]} onChange={(v) => setStart([start[0], v])}/>
            </div>
            <Readout items={[
                [t("rank of the controllability matrix", "controllability matrix의 rank"), `${rows} / 4`],
                [t("minimum energy (θ₁ = 0.05 rad, T = 2 s)", "minimum energy (θ₁ = 0.05 rad, T = 2 s)"), Number.isFinite(energy) ? energy.toFixed(1) : "∞"],
                [t("largest gain in K", "K의 최대 gain"), Math.max(...k.map(Math.abs)).toFixed(0)],
                [t("result", "결과"), fell ? t(`fallen after ${(us.length * PERIOD).toFixed(2)} s`, `${(us.length * PERIOD).toFixed(2)}초에 넘어짐`) : t("both upright", "둘 다 upright")],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={play.frame}
                       series={[{name: "θ₁", slot: 1, values: xs.map((x) => x[0])}, {name: "θ₂", slot: 2, values: xs.map((x) => x[2])}]}/>
                <Chart compact x={time.slice(0, -1)} xLabel={t("time (s)", "시간(s)")} yLabel={t("cart acceleration (m/s²)", "카트 가속도(m/s²)")} cursor={play.frame}
                       series={[{name: "u", slot: 3, values: us}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Both pendulums are driven by the same cart acceleration, drawn in red and shortened when large. An LQR controller is computed for the chosen lengths. For equal lengths it can act only on the mean angle. The rail is drawn 6 m long, and a cart that leaves it is shown at its end.",
                "그림 1. 두 pendulum은 같은 카트 가속도로 움직인다. 빨간 화살표가 가속도이며, 크면 줄여서 그린다. LQR 제어기는 선택한 길이에 맞춰 계산한다. 길이가 같으면 평균 각도만 제어할 수 있다. 레일은 6 m로 그렸으며, 이를 벗어난 카트는 끝에 표시한다.")}</p>
        </div>
    )
}

export default TwoPolesLab
