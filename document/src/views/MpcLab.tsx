import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {planner} from "../engine/mpc"
import {balance, BALANCE_DT, Moment, run} from "../engine/scenarios"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, floor, INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const STEPS = 120
const APART = 0.55          // 두 카트 사이 거리의 절반

interface State {
    lqr: Moment[]
    mpc: Moment[]
    now: number
    track: number
}

const build = (world: THREE.Group) => {
    const [near, far] = [new CartPole(INK.blue, -APART), new CartPole(INK.orange, APART)]
    const marks = new THREE.Group()
    world.add(floor(1.8, 0.3), rail(1.7, -APART), rail(1.7, APART), near.group, far.group, marks)
    return {
        show: ({lqr, mpc, now, track}: State) => {
            const a = mpc[Math.min(now, mpc.length - 1)]
            const b = lqr[Math.min(now, lqr.length - 1)]
            near.pose(a.x, a.u)
            far.pose(b.x, b.u)
            const walls = [-1, 1].flatMap((side) => [-APART, APART].map((y) => block([0.02, 0.5, 0.4], INK.red, [side * (track + 0.17), y, 0.2], 0.35)))
            refill(marks, ...walls, trail([a.x, ...a.plan].map((x) => near.tip(x)), 0.01, INK.aqua))
        },
    }
}

const MpcLab = () => {
    const t = useTr()
    const [horizon, setHorizon] = useState(25)
    const [force, setForce] = useState(6)
    const [track, setTrack] = useState(0.6)
    const [start, setStart] = useState<Vector>([0.3, 0.2, 0, 0])
    const {lqr, mpc} = useMemo(() => {
        const setting = balance(horizon, force, track)
        return {lqr: run(setting, start, STEPS), mpc: run(setting, start, STEPS, planner(setting))}
    }, [horizon, force, track, start])
    const frames = useMemo(() => Array.from({length: Math.max(lqr.length, mpc.length)}, (_, i) => i), [lqr, mpc])
    const play = usePlayback(frames, BALANCE_DT)
    const state = useMemo(() => ({lqr, mpc, now: play.frame, track}), [lqr, mpc, play.frame, track])
    const far = (path: Moment[]) => (path.length <= STEPS ? t("falls", "넘어짐") : `${Math.max(...path.map((m) => Math.abs(m.x[0]))).toFixed(3)} m`)
    const over = (path: Moment[], read: (m: Moment) => number) => frames.map((i) => (path[i] ? read(path[i]) : NaN))
    const time = frames.map((i) => i * BALANCE_DT)
    return (
        <div className="lab">
            <Figure view={{from: [1.7, -4.4, 2.3], target: [0, 0, 0.35]}} build={build} state={state}
                    label={t("Two cart-poles, one with MPC and one with saturated LQR", "MPC와 saturated LQR로 움직이는 두 cart-pole")}/>
            <Player play={play} unit={`${(play.frame * BALANCE_DT).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("horizon N", "horizon N")} value={horizon} range={[3, 30, 1]} onChange={setHorizon}/>
                <Slider name={t("force limit", "힘 제한")} unit="N" value={force} range={[3, 15, 0.5]} onChange={setForce}/>
                <Slider name={t("track limit", "트랙 제한")} unit="m" value={track} range={[0.4, 1.2, 0.05]} onChange={setTrack}/>
                <Slider name={t("start p₀", "시작 p₀")} unit="m" value={start[0]} range={[-0.4, 0.4, 0.05]} onChange={(v) => setStart([v, start[1], 0, 0])}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={start[1]} range={[-0.4, 0.4, 0.02]} onChange={(v) => setStart([start[0], v, 0, 0])}/>
            </div>
            <Readout items={[[t("largest |p|, MPC", "최대 |p|, MPC"), far(mpc)], [t("largest |p|, saturated LQR", "최대 |p|, saturated LQR"), far(lqr)]]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="p (m)" cursor={play.frame} range={[-1.6 * track, 1.6 * track]}
                       limits={[{y: track, name: "p_max"}, {y: -track, name: "−p_max"}]} series={[
                    {name: "MPC", slot: 1, values: over(mpc, (m) => m.x[0])}, {name: "LQR", slot: 2, values: over(lqr, (m) => m.x[0])}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("force (N)", "힘(N)")} cursor={play.frame} range={[-1.2 * force, 1.2 * force]}
                       series={[{name: "MPC", slot: 1, values: over(mpc, (m) => m.u)}, {name: "LQR", slot: 2, values: over(lqr, (m) => m.u)}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Front, blue: MPC with the predicted path of the pole tip in green. Back, orange: saturated LQR. The red walls mark the track limit, which is a constraint of the MPC only. A solver step runs in the browser for every 0.05 s of motion.",
                "그림 1. 앞쪽 파랑: MPC. 예측한 막대 끝의 경로를 초록으로 표시한다. 뒤쪽 주황: saturated LQR. 빨간 벽은 트랙 제한이며 MPC의 제약에만 들어 있다. 움직임 0.05초마다 브라우저에서 QP를 한 번 푼다.")}</p>
        </div>
    )
}

export default MpcLab
