import {useMemo, useState} from "react"
import * as THREE from "three"
import {fitting, motion, PERIOD, record, Recording} from "../engine/identify"
import {Method, solve} from "../engine/leastSquares"
import {Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {scientific} from "../ui/numbers"

const STEPS = 50
const RAIL = 1.6
const NAMES = ["M", "m", "L"]
const UNITS = ["kg", "kg", "m"]

interface State {
    data: Recording
    model: Vector[]
    length: number
    now: number
}

// 레일 밖으로 나간 모형은 레일 끝에 그린다.
const onRail = ([p, theta]: Vector): Vector => [Math.max(-RAIL, Math.min(RAIL, p)), theta]

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const ghost = new THREE.Group()
    world.add(rail(RAIL), cart.group, ghost)
    return {
        show: ({data, model, length, now}: State) => {
            const seen = data.measured.slice(0, now + 1)
            cart.pose(seen[now], data.forces[now])
            refill(ghost, shadow(onRail(model[now]), INK.orange, length), trail(seen.map((x) => cart.tip(x)), 0.008, INK.blue, 0.5))
        },
    }
}

const FitLab = () => {
    const t = useTr()
    const [method, setMethod] = useState<Method>("trust-region")
    const [start, setStart] = useState<Vector>([1.5, 0.5, 1])
    const [push, setPush] = useState(4)
    const [noise, setNoise] = useState(1)
    const [drag, setDrag] = useState(0)
    const [picked, setPicked] = useState(0)
    const data = useMemo(() => record(STEPS, push, noise, drag, 1), [push, noise, drag])
    const fit = useMemo(() => solve(fitting(data), start, method), [data, start, method])
    const trial = Math.min(picked, fit.steps.length - 1)
    const at = fit.steps[trial]
    const model = useMemo(() => motion(at.x, data.forces).slice(1), [at, data])
    const play = usePlayback(data.measured, PERIOD)
    const state = useMemo(() => ({data, model, length: at.x[2], now: play.frame}), [data, model, at, play.frame])
    const times = data.measured.map((_, k) => (k + 1) * PERIOD)
    const endings: Record<typeof fit.status, string> = {
        converged: t("converged", "수렴"), stalled: t("no further decrease", "더 줄지 않음"), limit: t("100 trials without convergence", "100번 안에 수렴하지 않음"),
        singular: t("J without full column rank", "J의 column이 linearly dependent"), diverged: t("step leaves the domain", "step이 정의역을 벗어남"),
    }
    return (
        <div className="lab">
            <Chips<Method> value={method} onChange={setMethod}
                           options={[["gauss-newton", "Gauss-Newton"], ["marquardt", "Levenberg-Marquardt"], ["trust-region", "trust region"]]}/>
            <Figure view={{from: [0.2, -3.6, 1.1], target: [0, 0, 0.3]}} build={build} state={state}
                    label={t("Recorded cart-pole and the model with the current parameters", "기록한 cart-pole과 현재 parameter의 모델")}/>
            <Player play={play} unit={`${times[play.frame].toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("trial of the solver", "solver의 시도 번호")} value={trial} range={[0, fit.steps.length - 1, 1]} onChange={setPicked}/>
                {NAMES.map((name, i) => (
                    <Slider key={name} name={t(`start ${name}`, `${name}의 초깃값`)} unit={UNITS[i]} value={start[i]} range={i === 1 ? [0.05, 1, 0.05] : [0.2, 3, 0.1]}
                            onChange={(v) => setStart(start.map((e, j) => (i === j ? v : e)))}/>
                ))}
                <Slider name={t("force amplitude", "힘의 진폭")} unit="N" value={push} range={[0, 6, 1]} onChange={setPush}/>
                <Slider name={t("noise (1: 5 mm, 0.01 rad)", "noise (1: 5 mm, 0.01 rad)")} value={noise} range={[0, 5, 0.5]} onChange={setNoise}/>
                <Slider name={t("drag missing in the model", "모델에 없는 drag")} unit="N s/m" value={drag} range={[0, 1, 0.1]} onChange={setDrag}/>
            </div>
            <Readout items={[
                [t("result", "결과"), endings[fit.status]],
                ...NAMES.map((name, i): [string, string] => [name, `${at.x[i] < 100 ? at.x[i].toFixed(3) : scientific(at.x[i])} ${UNITS[i]}`]),
                [t("cost ½|r|²", "비용 ½|r|²"), at.cost < 1e4 ? at.cost.toFixed(2) : scientific(at.cost, 2)],
                ["λ", scientific(at.damping)],
            ]}/>
            <div className="charts">
                <Chart compact log x={fit.steps.map((_, i) => i)} xLabel={t("trial", "시도")} yLabel="½|r|²" cursor={trial}
                       series={[{name: t("cost", "비용"), slot: 1, values: fit.steps.map((s) => s.cost)}]}/>
                <Chart compact x={times} xLabel={t("time (s)", "시간(s)")} yLabel={t("pole angle (rad)", "막대의 각도(rad)")} cursor={play.frame}
                       series={[{name: t("recorded", "기록"), slot: 1, values: data.measured.map((x) => x[1])}, {name: t("model", "모델"), slot: 2, values: model.map((x) => x[1])}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Blue: the recorded cart-pole, whose motion is simulated with M = 1 kg, m = 0.2 kg, L = 0.6 m. Orange, transparent: the model with the parameters of the selected trial and the same force (red arrow). The upright position is θ = 0. The rail is drawn up to 1.6 m, and a model beyond it is shown at its end.",
                "그림 1. 파랑: 기록한 cart-pole. M = 1 kg, m = 0.2 kg, L = 0.6 m로 simulation한 움직임이다. 반투명한 주황: 선택한 시도의 parameter에 같은 힘(빨간 화살표)을 준 모델이다. θ = 0이 upright position이다. 레일은 1.6 m까지 그렸으며, 이를 벗어난 모델은 끝에 표시한다.")}</p>
        </div>
    )
}

export default FitLab
