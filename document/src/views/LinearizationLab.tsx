import {useMemo, useState} from "react"
import * as THREE from "three"
import {DT, drive, hold, internal, MODEL, Output, resting} from "../engine/feedbackLinearization"
import {Vector} from "../engine/linalg"
import {GRAVITY} from "../engine/plants"
import {T, useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, block, dot, floor, INK, Point, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const PIVOT = 1.25
const TRACK = 2             // 그림에 그리는 레일의 반길이(m)

interface Held {
    theta: number
    u: number
    mass: number
    target: number
}

const at = (angle: number, radius: number): Point => [radius * Math.sin(angle), 0, PIVOT + radius * Math.cos(angle)]

const buildPendulum = (world: THREE.Group) => {
    const marks = new THREE.Group()
    const motor = new Arrow(0.022, INK.red)
    world.add(floor(1.6, 0.4), marks, motor.group, block([0.3, 0.3, PIVOT], INK.steel, [0, 0.24, PIVOT / 2]), rod([0, 0.1, PIVOT], [0, -0.05, PIVOT], 0.05, INK.steel))
    return {
        show: ({theta, u, mass, target}: Held) => {
            refill(marks, rod(at(theta, 0), at(theta, 1), 0.025, INK.gray), dot(at(theta, 1), 0.1 * Math.cbrt(mass), INK.orange),
                rod(at(target, 0), at(target, 1), 0.012, INK.aqua, 0.6), dot(at(target, 1), 0.06, INK.aqua, 0.5))
            motor.set(at(theta, 0.55), [0.04 * u * Math.cos(theta), 0, -0.04 * u * Math.sin(theta)])
        },
    }
}

const PendulumPart = () => {
    const t = useTr()
    const [mass, setMass] = useState(1.5)
    const [target, setTarget] = useState(0.8)
    const [kp, setKp] = useState(9)
    const [cancel, setCancel] = useState(true)
    const rows = useMemo(() => hold(mass, target, kp, cancel, 0.1, 800), [mass, target, kp, cancel])
    const ideal = useMemo(() => hold(MODEL, target, kp, true, 0.1, 800), [target, kp])
    const play = usePlayback(rows, DT)
    const [theta, , u] = rows[play.frame]
    const state = useMemo(() => ({theta, u, mass, target}), [theta, u, mass, target])
    const time = ideal.map((_, i) => i * DT)
    // 도중에 끝난 trajectory는 뒤를 비워 두어 두 곡선의 길이를 맞춘다.
    const full = (i: number) => time.map((_, n) => rows[n]?.[i] ?? NaN)
    return (
        <>
            <Figure view={{from: [1.6, -6, 2.4], target: [0, 0, 1.2]}} build={buildPendulum} state={state}
                    label={t("Pendulum moved to a target angle", "목표 각도로 움직이는 pendulum")}/>
            <Player play={play} unit={`${(play.frame * DT).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("actual mass m", "실제 질량 m")} unit="kg" value={mass} range={[0.5, 3, 0.1]} onChange={setMass}/>
                <Slider name={t("target angle", "목표 각도")} unit="rad" value={target} range={[-1.5, 1.5, 0.1]} onChange={setTarget}/>
                <Slider name="kₚ" value={kp} range={[1, 30, 1]} onChange={setKp}/>
            </div>
            <Toggle name={t("cancel gravity with the model of 1 kg", "1 kg 모델로 중력을 상쇄")} value={cancel} onChange={setCancel}/>
            <Readout items={[
                [t("θ = 0 attracts for m below", "θ = 0이 안정한 m의 상한"), `${(MODEL * (kp / GRAVITY + (cancel ? 1 : 0))).toFixed(2)} kg`],
                [t("resting angle", "정지하는 각도"), rows.length > 800 ? `${resting(mass, target, kp, cancel).toFixed(3)} rad` : t("falls", "넘어짐")],
                [t("torque now", "현재 torque"), `${u.toFixed(1)} N·m`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={play.frame} limits={[{y: target, name: t("target", "목표")}]} series={[
                    {name: "θ", slot: 1, values: full(0)}, {name: t("exact model", "정확한 모델"), slot: 3, values: ideal.map((x) => x[0])}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("torque (N·m)", "torque(N·m)")} cursor={play.frame} series={[{name: "u", slot: 2, values: full(2)}]}/>
            </div>
        </>
    )
}

interface Moment {
    xs: Vector[]
    us: number[]
    now: number
}

const onTrack = ([p, ...rest]: Vector): Vector => [Math.min(Math.max(p, -TRACK), TRACK), ...rest]

const buildCart = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const path = new THREE.Group()
    world.add(floor(2, 0.4), rail(TRACK), cart.group, path)
    return {
        show: ({xs, us, now}: Moment) => {
            cart.pose(onTrack(xs[now]), us[Math.min(now, us.length - 1)])
            refill(path, trail(xs.slice(0, now + 1).filter((_, i) => i % 2 === 0).map((x) => cart.tip(onTrack(x))), 0.01, INK.orange))
        },
    }
}

const CartPart = () => {
    const t = useTr()
    const [output, setOutput] = useState<Output>("theta")
    const [tilt, setTilt] = useState(0.1)
    const [kp, setKp] = useState(9)
    const {xs, us} = useMemo(() => drive(output, [0, tilt, 0, 0], kp, 600), [output, tilt, kp])
    const play = usePlayback(xs, DT)
    const now = play.frame
    const state = useMemo(() => ({xs, us, now}), [xs, us, now])
    const last = xs[xs.length - 1]
    const time = xs.map((_, i) => i * DT)
    return (
        <>
            <Chips value={output} onChange={setOutput} options={[["p", t("output p", "출력 p")], ["theta", t("output θ", "출력 θ")], ["lqr", "LQR"]]}/>
            <Figure view={{from: [1.7, -5, 1.8], target: [0, 0, 0.45]}} build={buildCart} state={state}
                    label={t("Cart-pole with a linearized output", "출력을 선형화한 cart-pole")}/>
            <Player play={play} unit={`${(now * DT).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={tilt} range={[-0.6, 0.6, 0.05]} onChange={setTilt}/>
                <Slider name={t("kₚ of the output", "출력의 kₚ")} value={kp} range={[1, 25, 1]} onChange={setKp}/>
            </div>
            <Readout items={[
                [t("result", "결과"), xs.length <= 600 ? t(`falls at ${(us.length * DT).toFixed(2)} s`, `${(us.length * DT).toFixed(2)} s에 넘어짐`) : t("upright", "서 있음")],
                [t("p at the end", "마지막 p"), `${last[0].toFixed(3)} m`], [t("cart speed at the end", "마지막 카트 속도"), `${last[2].toFixed(3)} m/s`],
                [t("η₂ now", "현재 η₂"), `${internal(xs[now])[1].toFixed(3)} m/s`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle θ (rad)", "각도 θ(rad)")} cursor={now} series={[{name: "θ", slot: 2, values: xs.map((x) => x[1])}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("cart position (m)", "카트 위치(m)")} cursor={now} series={[{name: "p", slot: 1, values: xs.map((x) => x[0])}]}/>
            </div>
        </>
    )
}

const LinearizationLab = () => {
    const t = useTr()
    const [plant, setPlant] = useState<"pendulum" | "cart">("pendulum")
    return (
        <div className="lab">
            <Chips value={plant} onChange={setPlant} options={[["pendulum", t("pendulum, mass error", "pendulum, 질량 오차")], ["cart", t("cart-pole, internal dynamics", "cart-pole, internal dynamics")]]}/>
            {plant === "pendulum" ? <PendulumPart/> : <CartPart/>}
            <p className="hint">{plant === "pendulum" ? <T en={<>Figure 1. The controller assumes a mass of 1 kg and k<sub>d</sub> = 2√kₚ. Green marks the target and the red arrow the motor torque, drawn as a force. With the exact mass the angle follows the linear response. The pendulum starts at 0.1 rad.</>} ko={<>그림 1. 제어기는 질량을 1 kg으로 가정하고 k<sub>d</sub> = 2√kₚ를 쓴다. 초록색은 목표이고 빨간 화살표는 모터 torque를 힘으로 그린 것이다. 질량이 정확하면 각도가 선형 응답을 따른다. Pendulum은 0.1 rad에서 시작한다.</>}/> : <T en={<>Figure 1. The chosen output is linearized and regulated to zero with k<sub>d</sub> = 2√kₚ. LQR regulates the full state instead. A cart beyond the drawn rail of 4 m is shown at its end, and a run stops when |θ| exceeds 1.4 rad.</>} ko={<>그림 1. 고른 출력을 선형화하고 k<sub>d</sub> = 2√kₚ로 0에 수렴시킨다. LQR은 상태 전체를 제어한다. 레일은 4 m로 그렸으며, 이를 벗어난 카트는 끝에 표시한다. |θ|가 1.4 rad를 넘으면 시뮬레이션을 멈춘다.</>}/>}</p>
        </div>
    )
}

export default LinearizationLab
