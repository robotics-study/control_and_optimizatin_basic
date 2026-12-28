import {ReactNode, useMemo, useState} from "react"
import * as THREE from "three"
import {apply, largest, plus, Vector} from "../engine/linalg"
import {balance} from "../engine/scenarios"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {INK, plate, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {useWorker} from "../ui/useWorker"
import type {Reply as Loops, Request as LoopsRequest} from "./loops.worker"
import type {Reply, Request} from "./split.worker"

const [HORIZON, LIMIT, POSITION] = [15, 1000, 0.3]
const mpc = balance(HORIZON)

interface State {
    x: Vector
    inputs: Vector
    exact: Vector | null
}

// 선형 모델이 예측한 상태. QP의 등식을 이미 소거했으므로 다시 계산한다.
const predict = (x: Vector, inputs: Vector): Vector[] => {
    const states = [x]
    for (const u of inputs) states.push(apply(mpc.a, states[states.length - 1]).map((v, i) => v + mpc.b[i][0] * u))
    return states
}

const inside = ([p, theta]: Vector): Vector => [Math.max(-1.4, Math.min(1.4, p)), theta]

const build = (world: THREE.Group) => {
    const [cart, group] = [new CartPole(INK.blue), new THREE.Group()]
    world.add(rail(1.4), ...[-mpc.track, mpc.track].map((p) => plate([p, 0, 0.5], [1, 0, 0], 1, INK.red, 0.18)), cart.group, group)
    return {
        show: ({x, inputs, exact}: State) => {
            cart.pose(x, inputs[0])
            const states = predict(x, inputs).map(inside)
            refill(group,
                ...states.filter((_, k) => k && k % 3 === 0).map((s) => shadow(s, INK.aqua)), trail(states.map((s) => cart.tip(s)), 0.01, INK.aqua),
                ...(exact ? [trail(predict(x, exact).map((s) => cart.tip(inside(s))), 0.008, INK.red)] : []))
        },
    }
}

const spawnSplit = () => new Worker(new URL("./split.worker.ts", import.meta.url), {type: "module"})
const spawnLoops = () => new Worker(new URL("./loops.worker.ts", import.meta.url), {type: "module"})

const total = (v: number[]) => v.reduce((sum, e) => sum + e, 0)

// 조작부(children)를 그림과 결과 사이에 놓는다.
const Run = ({run: {x, found, inputs, exact}, children}: {run: Reply; children: ReactNode}) => {
    const t = useTr()
    const play = usePlayback(inputs, 0.03)
    const state = useMemo(() => ({x, inputs: inputs[play.frame], exact: exact.solved ? exact.x : null}), [x, inputs, play.frame, exact])
    const counts = inputs.map((_, i) => i + 1)
    const off = (path: Vector[]) => counts.map((_, i) => (exact.solved && path[i] ? largest(plus(path[i], exact.x, -1)) : NaN))
    const titles: Record<typeof found.status, string> = {
        "solved": t(`solved after ${counts.length} iterations`, `${counts.length}번 만에 종료 조건 만족`), "limit": t(`not solved after ${LIMIT} iterations`, `${LIMIT}번 안에 풀지 못함`),
        "primal infeasible": t(`primal infeasible, certificate after ${counts.length}`, `primal infeasible. ${counts.length}번째에 certificate 확인`),
        "dual infeasible": "dual infeasible",
    }
    return (
        <>
            <Figure view={{from: [0.2, -3.3, 1.2], target: [0.1, 0, 0.45]}} build={build} state={state}
                    label={t("Plan of the current ADMM iterate for the cart-pole", "현재 ADMM iterate가 나타내는 cart-pole의 계획")}/>
            <Player play={play} unit={`${t("iteration", "반복")} ${play.frame + 1}`}/>
            {children}
            <Readout items={[
                ["ADMM", titles[found.status]],
                ["interior point", exact.solved ? t(`solved after ${exact.gaps.length - 1} iterations`, `${exact.gaps.length - 1}번 만에 수렴`) : t("no solution found", "해를 찾지 못함")],
                [t("factorizations of ADMM", "ADMM의 행렬 분해 횟수"), new Set(found.rho).size],
                [t("first input u₀, ADMM and exact", "첫 입력 u₀, ADMM과 정확한 값"), `${inputs[play.frame][0].toFixed(3)} N, ${exact.solved ? `${exact.x[0].toFixed(3)} N` : "–"}`],
            ]}/>
            <div className="charts">
                <Chart compact log x={counts} start={1} xLabel={t("iteration", "반복")} yLabel={t("residuals of ADMM", "ADMM의 residual")} cursor={play.frame}
                       series={[{name: "primal", slot: 1, values: found.primal}, {name: "dual", slot: 2, values: found.dual}]}/>
                <Chart compact log x={counts} start={1} xLabel={t("iteration", "반복")} yLabel={t("largest error of u (N)", "u의 최대 오차(N)")} cursor={play.frame}
                       series={[{name: "ADMM", slot: 1, values: off(inputs)}, {name: "interior point", slot: 3, values: off(exact.path)}]}/>
            </div>
        </>
    )
}

const SplitLab = () => {
    const t = useTr()
    const [form, setForm] = useState<"v" | "u">("v")
    const [angle, setAngle] = useState(0.2)
    const [power, setPower] = useState(-1)
    const [alpha, setAlpha] = useState(1.6)
    const [digits, setDigits] = useState(4)
    const [scaled, setScaled] = useState(true)
    const [adaptive, setAdaptive] = useState(true)
    const tolerance = 10 ** -digits
    const request = useMemo<Request>(() => ({
        form, x: [POSITION, angle, 0, 0], settings: {rho: 10 ** power, relaxation: alpha, scaled, adaptive, tolerance, limit: LIMIT},
    }), [form, angle, power, alpha, scaled, adaptive, tolerance])
    const loop = useMemo<LoopsRequest>(() => ({angle, tolerance}), [angle, tolerance])
    const {reply: run, error: failure} = useWorker<Request, Reply>(spawnSplit, request)
    const {reply: loops, error} = useWorker<LoopsRequest, Loops>(spawnLoops, loop)
    return (
        <div className="lab">
            <Chips<"v" | "u"> value={form} onChange={setForm} options={[["v", t("variables v (deviation from LQR)", "변수 v (LQR 입력과의 차이)")], ["u", t("variables u (inputs)", "변수 u (입력)")]]}/>
            {run ? <Run run={run}>
                <div className="sliders">
                    <Slider name={t("initial angle", "초기 각도")} unit="rad" value={angle} range={[-0.3, 0.4, 0.02]} onChange={setAngle}/>
                    <Slider name={t("log₁₀ of the first ρ", "첫 ρ의 log₁₀")} value={power} range={[-4, 4, 0.5]} onChange={setPower}/>
                    <Slider name={t("relaxation α", "relaxation α")} value={alpha} range={[0.4, 1.9, 0.1]} onChange={setAlpha}/>
                    <Slider name={t("tolerance 10⁻ⁿ, n", "허용 오차 10⁻ⁿ의 n")} value={digits} range={[2, 6, 1]} onChange={setDigits}/>
                </div>
                <div className="row">
                    <Toggle name={t("scaling of the problem", "문제의 scaling")} value={scaled} onChange={setScaled}/>
                    <Toggle name={t("adaptive ρ", "ρ 자동 조정")} value={adaptive} onChange={setAdaptive}/>
                </div>
            </Run> : !failure && <p className="notice">{t("Solving the QP…", "QP를 푸는 중…")}</p>}
            {failure && <p className="notice">{t("The QP could not be solved", "QP를 풀지 못했습니다")}: <code>{failure}</code></p>}
            <Chart x={Array.from({length: 40}, (_, k) => k * 0.05)} xLabel={t("time in the closed loop (s)", "closed loop의 시간(s)")} yLabel={t("ADMM iterations per sample", "sampling instant마다 ADMM의 반복 횟수")}
                   series={loops ? [{name: `cold start (${total(loops.cold)})`, slot: 2, values: loops.cold}, {name: `warm start (${total(loops.warm)})`, slot: 1, values: loops.warm}] : [{name: t("computing", "계산 중"), slot: 1, values: new Array<number>(40).fill(0)}]}/>
            {error && <p className="notice">{t("The closed loop could not be computed", "closed loop을 계산하지 못했습니다")}: <code>{error}</code></p>}
            <p className="hint">{t(
                "Figure 1. Green: the predicted motion for the inputs of the selected ADMM iterate, every third state transparent. Red curve: the prediction for the exact solution. Red planes: the hard limits ±0.6 m of the cart. States beyond 1.4 m are drawn there. The lowest chart runs the MPC on the nonlinear plant for 2 s with the variables v, the settings ρ = 0.1, α = 1.6, scaling and adaptive ρ, and the selected tolerance. Its legend gives the total.",
                "그림 1. 초록: 선택한 ADMM iterate의 입력으로 예측한 움직임. 상태를 셋에 하나씩 반투명하게 그린다. 빨간 곡선: 정확한 해로 예측한 움직임. 빨간 평면: 카트 위치의 hard limit ±0.6 m. 1.4 m를 벗어난 상태는 그 자리에 그린다. 맨 아래 그래프는 변수 v, ρ = 0.1, α = 1.6, scaling, ρ 자동 조정과 선택한 허용 오차로 nonlinear plant에서 MPC를 2 s 동안 실행한 결과이며, 범례의 괄호 안은 합계이다.")}</p>
        </div>
    )
}

export default SplitLab
