import {useMemo, useState} from "react"
import * as THREE from "three"
import {ilqr, Plan as Reference} from "../engine/ilqr"
import {Vector} from "../engine/linalg"
import {HANGING, SWING_STEPS, swingProgram, swingUp} from "../engine/scenarios"
import {between, errors, interpolate, Method, simulate} from "../engine/transcription"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {dot, floor, INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {useWorker} from "../ui/useWorker"
import {Reply, Request} from "./collocation.worker"
import {scientific} from "../ui/numbers"

const DT = 0.02                     // 재생 간격(s)
const TIMES = Array.from({length: 151}, (_, i) => i * DT)
const FAR = 1.9                     // 화면에 그리는 위치의 한계(m)

const spawn = () => new Worker(new URL("./collocation.worker.ts", import.meta.url), {type: "module"})

interface State {
    path: Vector[]                  // 시각마다 하나인 보간한 상태
    pieces: Vector[][]              // 구간마다 이은 막대 끝의 경로에 쓰는 상태
    nodes: Vector[]
    us: number[]
    reference: Vector[] | null
    track: number
    now: number
}

// 수렴하기 전의 iterate는 화면을 크게 벗어날 수 있다.
const near = ([p, ...rest]: Vector): Vector => [Math.min(Math.max(p, -FAR), FAR), ...rest]

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const [marks, rails, lifted] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    // 막대가 바닥 아래로 돌지 않도록 레일을 들어 올린다.
    lifted.position.z = 0.6
    lifted.add(rails, cart.group, marks)
    world.add(floor(1.8, 0.3), lifted)
    let drawn = 0
    const tip = (x: Vector) => cart.tip(near(x))
    return {
        show: ({path, pieces, nodes, us, reference, track, now}: State) => {
            if (track !== drawn) refill(rails, rail(track + 0.16))
            drawn = track
            cart.pose(near(path[now]), us[now])
            refill(marks, ...pieces.map((p) => trail(p.map(tip), 0.009, INK.orange)), ...nodes.map((x) => dot(tip(x), 0.02, INK.blue)),
                ...(reference ? [trail(reference.map(tip), 0.006, INK.violet, 0.5), shadow(near(reference[Math.min(Math.round(now * DT / 0.04), SWING_STEPS)]), INK.violet)] : []))
        },
    }
}

const seconds = (v: number) => `${v.toFixed(2)} s`

const Solution = ({run, reference, compare}: {run: Reply; reference: Reference; compare: boolean}) => {
    const t = useTr()
    const last = run.plans.length - 1
    const [chosen, setChosen] = useState<{run: Reply; at: number}>({run, at: last})
    // 새 해가 오면 마지막 반복을 보인다.
    const at = chosen.run === run ? chosen.at : last
    const program = useMemo(() => ({...swingProgram(run.intervals, run.method, run.track), mesh: run.mesh}), [run])
    const plan = run.plans[at]
    const drawn = useMemo(() => {
        const {mesh} = program
        const points = TIMES.map((time) => interpolate(program, plan, time))
        const rest = between(program, plan)
        const lost = simulate(program, plan).findIndex((x, k) => Math.abs(x[1] - plan.xs[k][1]) > 0.1)
        return {
            path: points.map((p) => p.x), us: points.map((p) => p.u),
            // 구간의 끝은 다음 node가 아니라 이 구간의 해가 닿은 자리이므로 defect가 틈으로 보인다.
            pieces: mesh.slice(1).map((end, k) => Array.from({length: 7}, (_, i) => interpolate(program, plan, mesh[k] + (end - mesh[k]) * Math.min(i / 6, 1 - 1e-9)).x)),
            rest, left: lost < 0 ? null : mesh[lost], worst: Math.max(...errors(program, plan)),
        }
    }, [program, plan])
    const play = usePlayback(TIMES, DT)
    const now = play.frame
    const state = useMemo<State>(() => ({
        path: drawn.path, pieces: drawn.pieces, nodes: plan.xs, us: drawn.us, reference: compare ? reference.xs : null, track: run.track, now,
    }), [drawn, plan, compare, reference, run, now])
    const step = run.steps[at]
    const jump = Math.max(...run.before.map((v, k) => Math.abs(v[0] - run.after[k][0])))
    const status = {
        converged: t("converged", "수렴"), limit: t("not converged in 80 steps", "80회 안에 수렴하지 않음"),
        stalled: t("stopped, QP not solved", "QP를 풀지 못해 중단"), infeasible: t("infeasible", "infeasible"),
    }[run.status]
    const h = run.mesh.slice(1).map((end, k) => end - run.mesh[k])
    return (
        <>
            <Figure view={{from: [1.6, -5, 1.9], target: [0, 0, 0.8]}} build={build} state={state}
                    label={t("Cart-pole swing-up found by direct transcription", "direct transcription으로 구한 cart-pole swing-up")}/>
            <Player play={play} unit={seconds(now * DT)}/>
            <div className="sliders">
                <Slider name={t("SQP iteration", "SQP 반복")} value={at} range={[0, last, 1]} onChange={(v) => setChosen({run, at: v})}/>
            </div>
            <Readout items={[
                ["SQP", `${status}, ${last}`],
                [t("cost of the iterate", "이 반복의 비용"), step.cost < 1e5 ? step.cost.toFixed(3) : scientific(step.cost)],
                [t("cost of iLQR, no track limit", "track 제한이 없는 iLQR의 비용"), reference.cost.toFixed(3)],
                [t("sum of |defects|", "|defect|의 합"), scientific(step.violation)],
                [t("largest relative error of an interval", "구간의 상대 오차의 최댓값"), scientific(drawn.worst)],
                [t("intervals", "구간의 수"), `${h.length}, ${Math.min(...h).toFixed(3)}–${Math.max(...h).toFixed(3)} s`],
                [t("pole leaves the plan without feedback", "feedback이 없을 때 막대가 계획을 벗어나는 시각"), drawn.left === null ? t("not within 3 s", "3 s 안에 없음") : seconds(drawn.left)],
                [t("largest jump of the costate of p", "p의 costate의 최대 불연속"), jump.toFixed(2)],
            ]}/>
            <div className="charts">
                <Chart compact x={TIMES} xLabel={t("time (s)", "시간(s)")} yLabel="p (m), θ (rad)" cursor={now} limits={[{y: run.track, name: t("track limit", "track 제한")}, {y: -run.track, name: ""}]} series={[
                    {name: "p", slot: 1, values: drawn.path.map((x) => x[0])}, {name: "θ", slot: 2, values: drawn.path.map((x) => x[1])}]}/>
                <Chart compact log x={drawn.rest.map((r) => r.time)} xLabel={t("time (s)", "시간(s)")} yLabel={t("largest |x′ − f(x, u)|", "|x′ − f(x, u)|의 최댓값")}
                       series={[{name: t("residual between the nodes", "node 사이의 잔차"), slot: 3, values: drawn.rest.map((r) => Math.max(...r.rest.map(Math.abs), 1e-12))}]}/>
            </div>
        </>
    )
}

const CollocationLab = () => {
    const t = useTr()
    const [method, setMethod] = useState<Method>("simpson")
    const [intervals, setIntervals] = useState(20)
    const [track, setTrack] = useState(0.8)
    const [adapted, setAdapted] = useState(false)
    const [compare, setCompare] = useState(true)
    const reference = useMemo(() => {
        const plans = ilqr(swingUp(), HANGING, Array.from({length: SWING_STEPS}, () => [0]))
        return plans[plans.length - 1]
    }, [])
    const request = useMemo<Request>(() => ({method, intervals, track, adapted}), [method, intervals, track, adapted])
    const {reply: run, error} = useWorker<Request, Reply>(spawn, request)
    return (
        <div className="lab">
            <Chips value={method} onChange={setMethod} options={[["shooting", "multiple shooting"], ["trapezoidal", "trapezoidal collocation"], ["simpson", "Hermite-Simpson collocation"]]}/>
            <div className="sliders">
                <Slider name={t("intervals N of the first mesh", "첫 mesh의 구간 수 N")} value={intervals} range={[10, 40, 5]} onChange={setIntervals}/>
                <Slider name={t("track limit", "track 제한")} unit="m" value={track} range={[0.5, 1.2, 0.1]} onChange={setTrack}/>
            </div>
            <div className="row">
                <Toggle name={t("refine the mesh to 10⁻³", "mesh를 10⁻³까지 refinement")} value={adapted} onChange={setAdapted}/>
                <Toggle name={t("show the iLQR plan", "iLQR의 계획 표시")} value={compare} onChange={setCompare}/>
            </div>
            {run ? <Solution run={run} reference={reference} compare={compare}/> : !error && <p className="notice">{t("Solving the nonlinear program…", "nonlinear program을 푸는 중…")}</p>}
            {error && <p className="notice">{t("The problem could not be solved", "문제를 풀지 못했습니다")}: <code>{error}</code></p>}
            <p className="hint">{t(
                "Figure 2. Blue points: pole tip at the nodes. Orange: the interpolant of each interval, which misses the next node by the defect as long as the iterate is infeasible. Violet: the iLQR plan with the same cost and no limits. The posts mark the track limit with half the width of the cart. The first iterate is the straight line to the goal with zero input. Nodes beyond 1.9 m are drawn at 1.9 m.",
                "그림 2. 파란 점: node에서 막대 끝의 위치. 주황: 각 구간의 보간 곡선. Iterate가 infeasible인 동안에는 defect만큼 다음 node에서 어긋난다. 보라: 비용이 같고 제한이 없는 iLQR의 계획. 기둥은 track 제한에 카트 폭의 절반을 더한 위치이다. 첫 iterate는 목표까지 이은 직선이며 입력은 0이다. 1.9 m를 벗어난 node는 1.9 m에 그린다.")}</p>
        </div>
    )
}

export default CollocationLab
