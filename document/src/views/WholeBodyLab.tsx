import {ReactNode, useMemo, useState} from "react"
import * as THREE from "three"
import {dot as inner, plus} from "../engine/linalg"
import {Moment, Setting} from "../engine/wholeBody"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {foot, frictionCone, NEWTON, pose, quaternion} from "../ui/go2"
import {arrow, dot, floor, INK, refill, rod} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {useRobot} from "../ui/useRobot"
import {useWorker} from "../ui/useWorker"
import {Reply, Request} from "./wholeBody.worker"

const DT = 0.01
const SOLE = 0.0175             // 발의 반지름(m). 발의 중심이 z = 0에 있을 때 바닥에 닿는다.
const LIFT = 0.8                // 앞왼발을 들기 시작하는 시각(s)
const AWAY = [-0.8192, -0.5735, 0]      // 앞왼발에서 뒤오른발을 향하는 방향
const spawn = () => new Worker(new URL("./wholeBody.worker.ts", import.meta.url), {type: "module"})

interface State {
    now: Moment
    feet: number[][]
    mu: number
    stance: number[]
    robot: THREE.Group[] | null
}

const build = (world: THREE.Group) => {
    const [marks, body] = [new THREE.Group(), new THREE.Group()]
    world.add(floor(0.6, 0.1, -SOLE), marks, body)
    return {
        show: ({now: {state, forces, com, wanted}, feet, mu, stance, robot}: State) => {
            if (robot) {
                if (!body.children.length) body.add(...robot)
                pose(robot, state.p, quaternion(state.R), state.q)
            }
            const ground = (p: number[], up = 0.003) => [p[0], p[1], up - SOLE]
            const border = [0, 1, 3, 2].filter((i) => stance.includes(i))
            refill(marks,
                ...stance.map((i) => frictionCone(ground(feet[i], 0), mu)),
                ...border.map((i, n) => rod(ground(feet[i]), ground(feet[border[(n + 1) % border.length]]), 0.003, INK.gray)),
                dot(ground(wanted), 0.014, INK.violet, 0.6), dot(ground(com), 0.01, INK.aqua), rod(ground(com), com, 0.0015, INK.gray),
                ...forces.map((f, i) => arrow(ground(feet[i]), f.map((v) => v * NEWTON), 0.007, INK.orange)))
        },
    }
}

const tilt = ({state}: Moment) => Math.acos(Math.min(state.R[2][2], 1)) * 180 / Math.PI

// 발의 위치는 관절각에서 구한다. 바닥에 닿은 발은 z가 0에 가깝다.
const footholds = ({state: {p, R, q}}: Moment): number[][] => {
    const bodies = Array.from({length: 13}, () => new THREE.Group())
    pose(bodies, p, quaternion(R), q)
    return [0, 1, 2, 3].map((leg) => foot(bodies, leg))
}

// 조작부(children)를 그림과 결과 사이에 놓는다.
const Run = ({run, busy, robot, children}: {run: Reply; busy: boolean; robot: THREE.Group[] | null; children: ReactNode}) => {
    const t = useTr()
    const {moments, setting, failed, fell, peak} = run
    const play = usePlayback(moments, DT)
    const now = moments[play.frame]
    const lifted = setting.motion === "lift"
    const time = play.frame * DT
    const feet = useMemo(() => moments.map(footholds), [moments])
    const state = useMemo(() => ({
        now, feet: feet[play.frame], mu: setting.mu, stance: lifted && time >= LIFT ? [1, 2, 3] : [0, 1, 2, 3], robot,
    }), [now, feet, play.frame, setting, lifted, time, robot])
    const x = moments.map((_, i) => i * DT)
    const way = lifted ? AWAY : [0, 1, 0]
    const moved = (pick: (m: Moment) => number[]) => moments.map((m) => 100 * inner(plus(pick(m), moments[0].com, -1), way))
    return (
        <>
            <Figure view={{from: [0.75, -1.2, 0.5], target: [0, 0, 0.15]}} build={build} state={state}
                    label={t("Go2 under whole-body control with contact forces and friction cones", "Whole-body control로 움직이는 Go2와 contact force, friction cone")}/>
            <Player play={play} unit={`${time.toFixed(2)} s`}/>
            {children}
            {busy && <p className="notice">{t("Computing the motion for the new settings. The figure still shows the previous one.", "새 설정의 움직임을 계산하는 중이다. 그림은 아직 이전 설정의 결과이다.")}</p>}
            <Readout items={[
                [t("result", "결과"), fell === null ? t("stands", "넘어지지 않음") : t(`falls at ${fell.toFixed(2)} s`, `${fell.toFixed(2)} s에 넘어짐`)],
                [t("largest error of the center of mass", "Center of mass의 최대 오차"), `${(1000 * peak.error).toFixed(1)} mm`],
                [t("largest tilt of the trunk", "몸통 기울기의 최댓값"), `${Math.max(...moments.map(tilt)).toFixed(2)}°`],
                [t("largest joint torque", "관절 torque의 최댓값"), `${peak.torque.toFixed(1)} N m`],
                [t("programs without a solution", "해를 구하지 못한 QP"), `${failed}`],
                ...(lifted ? [[t("final height of the front left foot", "앞왼발의 마지막 높이"), `${(1000 * feet[feet.length - 1][0][2]).toFixed(0)} mm`] as [string, string]] : []),
            ]}/>
            <div className="charts">
                <Chart compact x={x} xLabel={t("time (s)", "시간(s)")} cursor={play.frame}
                       yLabel={lifted ? t("center of mass, away from FL (cm)", "center of mass, FL의 반대쪽(cm)") : t("center of mass, sideways (cm)", "center of mass, 옆 방향(cm)")}
                       series={[{name: t("simulation", "simulation"), slot: 1, values: moved((m) => m.com)}, {name: t("reference", "reference"), slot: 2, values: moved((m) => m.wanted)}]}/>
                <Chart compact x={x} xLabel={t("time (s)", "시간(s)")} yLabel={t("tilt of the trunk (deg)", "몸통의 기울기(°)")} cursor={play.frame}
                       series={[{name: t("tilt", "기울기"), slot: 1, values: moments.map(tilt)}]}/>
            </div>
            <Chart x={x} xLabel={t("time (s)", "시간(s)")} yLabel={t("normal force (N)", "normal force(N)")} cursor={play.frame}
                   series={[{name: "FL", slot: 1, values: moments.map((m) => m.forces[0][2])}, {name: "FR", slot: 2, values: moments.map((m) => m.forces[1][2])}, {name: "RR", slot: 3, values: moments.map((m) => m.forces[3][2])}]}/>
        </>
    )
}

const WholeBodyLab = () => {
    const t = useTr()
    const [motion, setMotion] = useState<Setting["motion"]>("sway")
    const [method, setMethod] = useState<Setting["method"]>("weighted")
    const [first, setFirst] = useState<Setting["first"]>("position")
    const [power, setPower] = useState(1)
    const [mu, setMu] = useState(0.6)
    const [sway, setSway] = useState(0.05)
    const [shift, setShift] = useState(0.03)
    const [rate, setRate] = useState(1.5)
    const {robot, error} = useRobot("go2")
    const size = motion === "sway" ? sway : shift
    const request = useMemo<Request>(() => ({motion, method, first, weight: 10 ** power, mu, size, rate}), [motion, method, first, power, mu, size, rate])
    const {reply: run, error: failure} = useWorker<Request, Reply>(spawn, request)
    const busy = !failure && run !== null && JSON.stringify(run.setting) !== JSON.stringify(request)
    return (
        <div className="lab">
            <Chips<Setting["motion"]> value={motion} onChange={setMotion} options={[["sway", t("sway sideways", "옆으로 흔들기")], ["lift", t("lift the front left foot", "앞왼발 들기")]]}/>
            {run ? <Run run={run} busy={busy} robot={robot}>
                <Chips<Setting["method"]> value={method} onChange={setMethod} options={[["weighted", t("weighted sum", "weighted sum")], ["hierarchical", t("strict hierarchy", "strict hierarchy")]]}/>
                <Chips<Setting["first"]> value={first} onChange={setFirst} options={[["position", t("center of mass first", "center of mass 우선")], ["orientation", t("orientation first", "orientation 우선")]]}/>
                <div className="sliders">
                    {method === "weighted" && <Slider name={t("log₁₀ of the weight w", "가중치 w의 log₁₀")} value={power} range={[-2, 4, 0.5]} onChange={setPower}/>}
                    <Slider name="μ" value={mu} range={[0.1, 1, 0.05]} onChange={setMu}/>
                    {motion === "sway"
                        ? <>
                            <Slider name={t("amplitude", "진폭")} unit="m" value={sway} range={[0, 0.1, 0.005]} onChange={setSway}/>
                            <Slider name={t("frequency", "주파수")} unit="Hz" value={rate} range={[0.5, 3, 0.1]} onChange={setRate}/>
                        </>
                        : <Slider name={t("shift of the center of mass", "center of mass의 이동")} unit="m" value={shift} range={[-0.05, 0.15, 0.01]} onChange={setShift}/>}
                </div>
            </Run> : !failure && <p className="notice">{t("Computing the motion…", "움직임을 계산하는 중…")}</p>}
            {failure && <p className="notice">{t("The motion could not be computed", "움직임을 계산하지 못했습니다")}: <code>{failure}</code></p>}
            {error && <p className="hint">{t("The robot model could not be loaded", "로봇 모델을 불러오지 못했습니다")}: {error}</p>}
            <p className="hint">{t(
                "Figure 1. Orange: contact forces of the simulation. Blue: friction cones of the feet that carry load in the program. Gray outline: support polygon. Green dot: projection of the center of mass. Violet dot: projection of its reference. The simulation lasts 2.4 s and solves the QP every 0.01 s. A run ends when the trunk is lower than 0.15 m or tilted by more than 60°. The rear left foot is omitted in the lowest chart.",
                "그림 1. 주황: simulation의 contact force. 파랑: QP에서 하중을 받는 발의 friction cone. 회색 윤곽: support polygon. 초록 점: center of mass의 projection. 보라 점: reference의 projection. 2.4 s 동안의 simulation에서 0.01 s마다 QP를 푼다. 몸통이 0.15 m보다 낮아지거나 60°보다 크게 기울면 끝난다. 맨 아래 그래프에서 뒤왼발은 생략했다.")}</p>
        </div>
    )
}

export default WholeBodyLab
