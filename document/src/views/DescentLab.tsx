import {useMemo, useState} from "react"
import * as THREE from "three"
import {minimise, Step} from "../engine/descent"
import {Fn, logSumExp, quadratic, smoothNorm} from "../engine/functions"
import {Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {dot, floor, INK, refill, surface, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

type Name = "quadratic" | "logSumExp" | "smoothNorm"

const HALF = 2.4
const SHOWN = 60            // 그래프에 그리는 반복 수

interface State {
    f: Fn
    tall: number
    gradient: Step[]
    newton: Step[]
    now: number
}

const build = (world: THREE.Group) => {
    const [graph, marks] = [new THREE.Group(), new THREE.Group()]
    world.add(floor(HALF, 0.6, -0.3), graph, marks)
    let drawn: Fn | null = null
    return {
        show: ({f, tall, gradient, newton, now}: State) => {
            if (drawn !== f) refill(graph, surface((x, y) => f.value([x, y]) * tall, [HALF, HALF], 2.6))
            drawn = f
            // 그림 밖으로 나간 반복은 그리지 않는다.
            const on = (s: Step) => [...s.x, Math.min(f.value(s.x) * tall, 2.6) + 0.03]
            const seen = (steps: Step[]) => steps.slice(0, now + 1).filter((s) => Math.max(...s.x.map(Math.abs)) <= HALF)
            const draw = (steps: Step[], color: string) => [trail(seen(steps).map(on), 0.018, color), ...seen(steps).map((s) => dot(on(s), 0.05, color))]
            refill(marks, ...draw(gradient, INK.orange), ...draw(newton, INK.red))
        },
    }
}

const DescentLab = () => {
    const t = useTr()
    const [name, setName] = useState<Name>("quadratic")
    const [gamma, setGamma] = useState(10)
    const [start, setStart] = useState<Vector>([2, 1])
    const [lineSearch, setLineSearch] = useState(true)
    const state = useMemo(() => {
        const f = name === "quadratic" ? quadratic(gamma) : name === "logSumExp" ? logSumExp : smoothNorm
        const tall = 2.4 / Math.max(...[[-1, -1], [1, 1], [-1, 1], [1, -1]].map(([a, b]) => f.value([a * HALF, b * HALF])))
        const run = (method: "gradient" | "newton") => minimise(f, start, method, {lineSearch, limit: 2000})
        const reference = minimise(f, [0.1, 0.1], "newton", {tol: 1e-16})
        return {f, tall, gradient: run("gradient"), newton: run("newton"), best: reference[reference.length - 1].value}
    }, [name, gamma, start, lineSearch])
    const {gradient, newton, best} = state
    const frames = useMemo(() => Array.from({length: Math.min(SHOWN, Math.max(gradient.length, newton.length)) + 1}, (_, i) => i), [gradient, newton])
    const play = usePlayback(frames, 0.25)
    const shown = useMemo(() => ({...state, now: play.frame}), [state, play.frame])
    const errors = (steps: Step[]) => frames.map((i) => (steps[i] ? Math.max(steps[i].value - best, 1e-13) : NaN))
    const count = (steps: Step[]) => {
        const end = steps[steps.length - 1]
        return end.value - best < 1e-6 ? String(steps.length - 1) : t("diverges or stalls", "발산하거나 수렴하지 않음")
    }
    return (
        <div className="lab">
            <Chips value={name} onChange={setName} options={[["quadratic", "quadratic"], ["logSumExp", "log-sum-exp"], ["smoothNorm", "√(1+‖x‖²)"]]}/>
            <Figure view={{from: [3.4, -6.4, 5], target: [0, 0, 0.6]}} build={build} state={shown}
                    label={t("Iterates on the graph of the function", "함수의 그래프 위에 표시한 iterate")}/>
            <Player play={play} unit={`${t("iteration", "반복")} ${play.frame}`}/>
            <div className="sliders">
                {name === "quadratic" && <Slider name="γ" value={gamma} range={[1, 100, 1]} onChange={setGamma}/>}
                <Slider name={t("start x₁", "시작점 x₁")} value={start[0]} range={[-2.2, 2.2, 0.1]} onChange={(v) => setStart([v, start[1]])}/>
                <Slider name={t("start x₂", "시작점 x₂")} value={start[1]} range={[-2.2, 2.2, 0.1]} onChange={(v) => setStart([start[0], v])}/>
            </div>
            <Toggle name="backtracking line search" value={lineSearch} onChange={setLineSearch}/>
            <Readout items={[[t("gradient descent iterations", "gradient descent 반복 수"), count(gradient)], [t("Newton iterations", "Newton 반복 수"), count(newton)]]}/>
            <Chart x={frames} log range={[-13, 2]} xLabel={t("iteration", "반복")} yLabel="f(x) − p*" cursor={play.frame} series={[
                {name: "gradient descent", slot: 2, values: errors(gradient)}, {name: "Newton", slot: 1, values: errors(newton)}]}/>
            <p className="hint">{t(
                `Figure 1. Orange: gradient descent. Red: Newton's method. Both use α = 0.1 and β = 0.5 and stop when the predicted decrease falls below 1e-10. The figure and the chart show at most ${SHOWN} iterations.`,
                `그림 1. 주황: gradient descent. 빨강: Newton's method. 둘 다 α = 0.1, β = 0.5를 쓰고, 예측한 감소량이 1e-10보다 작아지면 멈춘다. 그림과 그래프는 최대 ${SHOWN}회 반복까지 나타낸다.`)}</p>
        </div>
    )
}

export default DescentLab
