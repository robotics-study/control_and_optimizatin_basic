import {useMemo, useState} from "react"
import * as THREE from "three"
import {TOLERANCE} from "../engine/nonlinearMpc"
import {BALANCE_DT, HANGING} from "../engine/scenarios"
import {Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, floor, INK, refill, trail} from "../ui/solid"
import {Playback, usePlayback} from "../ui/usePlayback"
import {useWorker} from "../ui/useWorker"
import {CAPPED, Reply, Request, SAMPLES, Timed} from "./recede.worker"

const FAR = 2.4                             // 화면에 그리는 위치의 한계(m)
// 밀 때 재생 위치가 처음으로 돌아가지 않도록 길이가 고정된 배열을 재생한다.
const FRAMES = Array.from({length: SAMPLES}, (_, k) => k)
const TIMES = FRAMES.map((k) => k * BALANCE_DT)

const spawn = () => new Worker(new URL("./recede.worker.ts", import.meta.url), {type: "module"})

type Choice = "0" | "1"

interface State {
    shown: Timed
    other: Timed | undefined                // 아직 계산하지 않았으면 없다
    past: Vector[]
    impulse: number                         // 최근 0.2 s 안에 가한 impulse(N s)
    track: number
}

const near = ([p, ...rest]: Vector): Vector => [Math.min(Math.max(p, -FAR), FAR), ...rest]

const build = (world: THREE.Group) => {
    const cart = new CartPole(INK.blue)
    const hit = new Arrow(0.02, INK.aqua)
    const [marks, rails, lifted] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    // 막대가 바닥 아래로 돌지 않도록 레일을 들어 올린다.
    lifted.position.z = 0.6
    lifted.add(rails, cart.group, marks, hit.group)
    world.add(floor(1.8, 0.3), lifted)
    let drawn = 0
    const tip = (x: Vector) => cart.tip(near(x))
    return {
        show: ({shown, other, past, impulse, track}: State) => {
            if (track !== drawn) refill(rails, rail(track + 0.16))
            drawn = track
            cart.pose(near(shown.x), shown.u)
            const [x, y, z] = tip(shown.x)
            hit.set([x - impulse - Math.sign(impulse) * 0.07, y, z], [impulse, 0, 0])
            refill(marks, trail(past.map(tip), 0.009, INK.orange), trail(shown.plan.xs.map(tip), 0.007, INK.violet, 0.7), ...(other ? [shadow(near(other.x), INK.gray)] : []))
        },
    }
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

const Loops = ({run, play, pushes, track, choice}: {run: Reply; play: Playback; pushes: Record<number, number>; track: number; choice: number}) => {
    const t = useTr()
    const done = run.runs[choice].length - 1
    const now = Math.min(play.frame, done)
    const state = useMemo<State>(() => ({
        shown: run.runs[choice][now], other: run.runs[1 - choice][now], past: run.runs[choice].slice(0, now + 1).map((m) => m.x),
        impulse: [0, 1, 2, 3].reduce((sum, back) => sum || (pushes[now - back] ?? 0), 0), track,
    }), [run, choice, now, pushes, track])
    const names = [t("one QP", "QP 1회"), t("converged SQP", "수렴시킨 SQP")]
    // 계산이 끝나지 않은 sample은 그리지 않는다.
    const series = (value: (m: Timed) => number) => run.runs.map((moments, i) => ({
        name: names[i], slot: (i + 1) as 1 | 2, values: TIMES.map((_, k) => (moments[k] ? value(moments[k]) : NaN)),
    }))
    const programs = run.runs.map((moments) => moments.reduce((sum, m) => sum + m.programs, 0))
    const both = (value: (moments: Timed[], i: number) => string) => run.runs.map(value).join(" / ")
    const [chart, time] = [{compact: true, x: TIMES, cursor: now}, t("time (s)", "시간(s)")]
    return (
        <>
            <Figure view={{from: [1.6, -5, 1.9], target: [0, 0, 0.8]}} build={build} state={state}
                    label={t("Cart-pole under nonlinear MPC", "nonlinear MPC로 제어하는 cart-pole")}/>
            <Readout items={[
                [t("computed", "계산한 시간"), `${both((m) => (m.length * BALANCE_DT).toFixed(1))} s`],
                [t("closed-loop cost, one QP / converged", "closed-loop 비용, QP 1회 / 수렴"), run.costs.map((c) => c.toFixed(2)).join(" / ")],
                [t("QPs in total", "푼 QP의 수"), programs.join(" / ")],
                [t("median time per sample", "sample당 계산 시간의 중앙값"), `${both((m) => median(m.map((v) => v.ms)).toFixed(0))} ms`],
                [t("longest time per sample", "sample당 계산 시간의 최댓값"), `${both((m) => Math.max(...m.map((v) => v.ms)).toFixed(0))} ms`],
                [t("largest |p|", "|p|의 최댓값"), `${both((m) => Math.max(...m.map((v) => Math.abs(v.x[0]))).toFixed(2))} m`],
            ]}/>
            <div className="charts">
                <Chart {...chart} xLabel={time} yLabel="θ (rad)" series={series((m) => m.x[1])}/>
                <Chart {...chart} xLabel={time} yLabel="p (m)" limits={[{y: track, name: t("track limit", "track 제한")}, {y: -track, name: ""}]} series={series((m) => m.x[0])}/>
                <Chart {...chart} xLabel={time} yLabel={t("force (N)", "힘(N)")} series={series((m) => m.u)}/>
                <Chart {...chart} log xLabel={time} yLabel={t("KKT residual after the sample", "sample을 푼 뒤의 KKT residual")} limits={[{y: TOLERANCE, name: t("tolerance", "허용 오차")}]}
                       series={series((m) => Math.max(m.residual, 1e-10))}/>
            </div>
        </>
    )
}

const RecedingLab = () => {
    const t = useTr()
    const [choice, setChoice] = useState<Choice>("0")
    const [impulse, setImpulse] = useState(0.3)
    const [request, setRequest] = useState<Request>({horizon: 30, track: 0.8, solved: false, pushes: {}, past: [[], []]})
    const {reply: run, error} = useWorker<Request, Reply>(spawn, request)
    const play = usePlayback(FRAMES, BALANCE_DT)
    // 설정을 바꾸면 처음부터 다시 계산한다.
    const change = (part: Partial<Request>) => {
        setRequest((r) => ({...r, ...part, pushes: {}, past: [[], []]}))
        play.seek(0)
    }
    // 민 시점보다 앞의 sample은 그대로 두고 그 뒤만 다시 계산한다.
    const push = (sign: number) => {
        if (!run) return
        const k = Math.min(play.frame + 1, run.runs[Number(choice)].length, SAMPLES - 1)
        const kept = Object.fromEntries(Object.entries(request.pushes).filter(([at]) => Number(at) < k))
        setRequest({...request, pushes: {...kept, [k]: sign * impulse}, past: run.runs.map((moments) => moments.slice(0, k))})
    }
    return (
        <div className="lab">
            <Chips value={choice} onChange={setChoice} options={[
                ["0", t("one QP per sample (real-time iteration)", "sample마다 QP 1회(real-time iteration)")], ["1", t(`SQP to convergence, at most ${CAPPED} QPs`, `수렴할 때까지 SQP, QP 최대 ${CAPPED}회`)]]}/>
            {run ? <Loops run={run} play={play} pushes={request.pushes} track={request.track} choice={Number(choice)}/>
                : !error && <p className="notice">{t("Computing the closed loop…", "closed loop을 계산하는 중…")}</p>}
            {error && <p className="notice">{t("The closed loop could not be computed", "closed loop을 계산하지 못했습니다")}: <code>{error}</code></p>}
            <Player play={play} unit={`${(play.frame * BALANCE_DT).toFixed(2)} s`}/>
            <div className="row">
                <button className="chip" onClick={() => push(-1)}>{t("Push the tip to the left", "막대 끝을 왼쪽으로 밀기")}</button>
                <button className="chip" onClick={() => push(1)}>{t("Push the tip to the right", "막대 끝을 오른쪽으로 밀기")}</button>
                <button className="chip" onClick={() => change({})}>{t("Remove the pushes", "민 것 지우기")}</button>
            </div>
            <div className="sliders">
                <Slider name={t("impulse of a push", "미는 impulse")} unit="N s" value={impulse} range={[0.1, 0.6, 0.1]} onChange={setImpulse}/>
                <Slider name={t("horizon N, 0.05 s each", "horizon N, 간격 0.05 s")} value={request.horizon} range={[15, 40, 5]} onChange={(horizon) => change({horizon})}/>
                <Slider name={t("track limit", "track 제한")} unit="m" value={request.track} range={[0.6, 1.2, 0.1]} onChange={(track) => change({track})}/>
            </div>
            <Toggle name={t("solve the first plan to convergence before the start", "시작하기 전에 첫 계획을 수렴시킴")} value={request.solved} onChange={(solved) => change({solved})}/>
            <p className="hint">{t(
                `Figure 1. Blue: the selected scheme. Gray: the other one at the same time. Orange: path of the pole tip. Violet: the current plan. A push acts at the sample after the current playback position and removes later pushes. The real-time iteration is computed first. Where a sample is not computed yet, the last computed one is shown and the gray cart is missing. Both loops start from the hanging state ${HANGING[1].toFixed(2)} rad. The computation times are those of this browser.`,
                `그림 1. 파랑: 선택한 방식. 회색: 같은 시각의 다른 방식. 주황: 막대 끝의 경로. 보라: 현재 계획. 민 impulse는 현재 재생 위치의 다음 sample에 작용하며, 그 뒤에 민 것은 지워진다. Real-time iteration을 먼저 계산한다. 아직 계산하지 않은 sample에서는 마지막으로 계산한 sample을 보여 주며 회색 cart는 그리지 않는다. 두 loop은 모두 ${HANGING[1].toFixed(2)} rad로 매달린 상태에서 시작한다. 계산 시간은 이 브라우저에서 잰 값이다.`)}</p>
        </div>
    )
}

export default RecedingLab
