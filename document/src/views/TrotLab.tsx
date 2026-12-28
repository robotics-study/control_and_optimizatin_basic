import {ReactNode, useMemo, useState} from "react"
import * as THREE from "three"
import {heading, Moment} from "../engine/trot"
import {applyTransposed} from "../engine/linalg"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {foot, NEWTON, pose, quaternion} from "../ui/go2"
import {arrow, dot, floor, INK, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {useRobot} from "../ui/useRobot"
import {useWorker} from "../ui/useWorker"
import {Reply, Request} from "./trot.worker"

const DT = 0.01
const SOLE = 0.0175             // 발의 반지름(m)
const CELL = 0.2                // 바닥 격자의 간격(m)
const SHOWN = 0.3               // 미는 힘의 화살표를 보여 주는 시간(s). 실제로는 0.05 s 동안만 민다.
const ASIDE = 0.025            // 계획한 힘을 simulation의 힘과 겹치지 않게 옮겨 그리는 거리(m)
const IMPULSE = 0.02            // 1 N s의 길이(m)
const spawn = () => new Worker(new URL("./trot.worker.ts", import.meta.url), {type: "module"})

interface State {
    now: Moment
    path: number[][]
    push: number[] | null       // 월드 좌표계의 impulse
    robot: THREE.Group[] | null
}

const build = (world: THREE.Group) => {
    const [marks, body, track, ground] = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()]
    ground.add(floor(1.2, CELL, -SOLE))
    track.add(ground, marks, body)
    world.add(track)
    return {
        show: ({now: {state, forces, planned, com}, path, push, robot}: State) => {
            // 로봇이 화면 가운데에 머물도록 세계를 옮긴다. 격자는 칸 단위로만 따라가므로 바닥이 지나가는 것으로 보인다.
            track.position.set(-com[0], -com[1], 0)
            ground.position.set(CELL * Math.round(com[0] / CELL), CELL * Math.round(com[1] / CELL), 0)
            const arrows: THREE.Object3D[] = []
            if (robot) {
                if (!body.children.length) body.add(...robot)
                pose(robot, state.p, quaternion(state.R), state.q)
                forces.forEach((f, i) => {
                    const [x, y, z] = foot(robot, i)
                    arrows.push(arrow([x, y, z - SOLE], f.map((v) => v * NEWTON), 0.007, INK.orange),
                        arrow([x - ASIDE, y, z - SOLE], planned[i].map((v) => v * NEWTON), 0.004, INK.violet))
                })
            }
            if (push) arrows.push(arrow([com[0], com[1], com[2] + 0.12], push.map((v) => v * IMPULSE), 0.01, INK.red))
            refill(marks, ...arrows, dot([com[0], com[1], 0.003 - SOLE], 0.01, INK.aqua), trail(path.map(([x, y]) => [x, y, 0.002 - SOLE]), 0.003, INK.aqua, 0.7))
        },
    }
}

const degrees = (v: number) => v * 180 / Math.PI
const tilt = ({state}: Moment) => degrees(Math.acos(Math.min(state.R[2][2], 1)))
const yaw = ({state: {R}}: Moment) => Math.atan2(R[1][0], R[0][0])

// 조작부(children)를 그림과 결과 사이에 놓는다.
const Run = ({run, busy, robot, children}: {run: Reply; busy: boolean; robot: THREE.Group[] | null; children: ReactNode}) => {
    const t = useTr()
    const {moments, setting, failed, fell} = run
    const play = usePlayback(moments, DT)
    const now = moments[play.frame]
    const time = play.frame * DT
    const state = useMemo(() => {
        const pushed = Math.hypot(...setting.push) > 0 && time >= setting.when && time < setting.when + SHOWN
        const [c, s] = [Math.cos(yaw(now)), Math.sin(yaw(now))]
        const [ahead, left] = setting.push
        return {
            now, robot, path: moments.slice(0, play.frame + 1).filter((_, i) => i % 5 === 0).map((m) => m.com),
            push: pushed ? [c * ahead - s * left, s * ahead + c * left, 0] : null,
        }
    }, [now, robot, moments, play.frame, setting, time])
    const x = moments.map((_, i) => i * DT)
    const local = useMemo(() => moments.map((m) => applyTransposed(heading(yaw(m)), m.velocity, 3)), [moments])
    const late = local.slice(Math.floor(local.length / 2))
    return (
        <>
            <Figure view={{from: [0.95, -1.35, 0.6], target: [0, 0, 0.13]}} build={build} state={state}
                    label={t("Trotting Go2 with planned and simulated contact forces", "Trot으로 걷는 Go2와 계획한 contact force, simulation의 contact force")}/>
            <Player play={play} unit={`${time.toFixed(2)} s`}/>
            {children}
            {busy && <p className="notice">{t("Computing the motion for the new settings. The figure still shows the previous one.", "새 설정의 움직임을 계산하는 중이다. 그림은 아직 이전 설정의 결과이다.")}</p>}
            <Readout items={[
                [t("result", "결과"), fell === null ? t("walks for 3 s", "3 s 동안 걸음") : t(`falls at ${fell.toFixed(2)} s`, `${fell.toFixed(2)} s에 넘어짐`)],
                [t("mean forward velocity, second half", "후반부의 평균 전진 속도"), fell === null ? `${(late.reduce((sum, v) => sum + v[0], 0) / late.length).toFixed(2)} m/s` : "–"],
                [t("largest tilt of the trunk", "몸통 기울기의 최댓값"), `${Math.max(...moments.map(tilt)).toFixed(1)}°`],
                [t("change of velocity by the push", "미는 힘에 의한 속도 변화"), `${(Math.hypot(...setting.push) / 15.206).toFixed(2)} m/s`],
                [t("variables of one QP", "QP 하나의 변수"), `${6 * setting.horizon}`],
                [t("programs without a solution", "해를 구하지 못한 QP"), `${failed}`],
            ]}/>
            <div className="charts">
                <Chart compact x={x} xLabel={t("time (s)", "시간(s)")} yLabel={t("velocity of the center of mass (m/s)", "center of mass의 속도(m/s)")} cursor={play.frame}
                       series={[{name: t("forward", "앞"), slot: 1, values: local.map((v) => v[0])}, {name: t("left", "왼쪽"), slot: 2, values: local.map((v) => v[1])}]}/>
                <Chart compact x={x} xLabel={t("time (s)", "시간(s)")} yLabel={t("roll and pitch (deg)", "roll과 pitch(°)")} cursor={play.frame}
                       series={[{name: "roll", slot: 1, values: moments.map(({state: {R}}) => degrees(Math.atan2(R[2][1], R[2][2])))}, {name: "pitch", slot: 2, values: moments.map(({state: {R}}) => -degrees(Math.asin(Math.min(Math.max(R[2][0], -1), 1))))}]}/>
            </div>
            <Chart x={x} xLabel={t("time (s)", "시간(s)")} yLabel={t("normal force of the front left foot (N)", "앞왼발의 normal force(N)")} cursor={play.frame}
                   series={[{name: t("simulation", "simulation"), slot: 1, values: moments.map((m) => m.forces[0][2])}, {name: t("planned", "계획"), slot: 2, values: moments.map((m) => m.planned[0][2])}]}/>
        </>
    )
}

const TrotLab = () => {
    const t = useTr()
    const [speed, setSpeed] = useState(0.5)
    const [turn, setTurn] = useState(0)
    const [ahead, setAhead] = useState(0)
    const [left, setLeft] = useState(10)
    const [when, setWhen] = useState(1)
    const [mu, setMu] = useState(0.6)
    const [assumed, setAssumed] = useState(0.6)
    const [horizon, setHorizon] = useState(10)
    const [inertia, setInertia] = useState<"held" | "locked">("held")
    const {robot, error} = useRobot("go2")
    const request = useMemo<Request>(() => ({
        speed, turn, horizon, mu, assumed, push: [ahead, left], when, held: inertia === "held",
    }), [speed, turn, horizon, mu, assumed, ahead, left, when, inertia])
    const {reply: run, error: failure} = useWorker<Request, Reply>(spawn, request)
    const busy = !failure && run !== null && JSON.stringify(run.setting) !== JSON.stringify(request)
    return (
        <div className="lab">
            <Chips<"held" | "locked"> value={inertia} onChange={setInertia}
                                      options={[["held", t("inertia with the feet in place", "발을 고정한 inertia")], ["locked", t("inertia with locked joints", "관절을 고정한 inertia")]]}/>
            {run ? <Run run={run} busy={busy} robot={robot}>
                <div className="sliders">
                    <Slider name={t("commanded speed", "목표 속도")} unit="m/s" value={speed} range={[-1, 2, 0.1]} onChange={setSpeed}/>
                    <Slider name={t("commanded yaw rate", "목표 yaw rate")} unit="rad/s" value={turn} range={[-1.5, 1.5, 0.1]} onChange={setTurn}/>
                    <Slider name={t("push forward", "앞으로 미는 impulse")} unit="N s" value={ahead} range={[-40, 40, 2]} onChange={setAhead}/>
                    <Slider name={t("push to the left", "왼쪽으로 미는 impulse")} unit="N s" value={left} range={[-30, 30, 2]} onChange={setLeft}/>
                    <Slider name={t("time of the push", "미는 시각")} unit="s" value={when} range={[0.6, 1.4, 0.05]} onChange={setWhen}/>
                    <Slider name={t("friction of the ground", "바닥의 μ")} value={mu} range={[0.1, 1, 0.05]} onChange={setMu}/>
                    <Slider name={t("friction in the QP", "QP의 μ")} value={assumed} range={[0.1, 1, 0.05]} onChange={setAssumed}/>
                    <Slider name={t("horizon N", "horizon N")} value={horizon} range={[1, 15, 1]} onChange={setHorizon}/>
                </div>
            </Run> : !failure && <p className="notice">{t("Computing the motion…", "움직임을 계산하는 중…")}</p>}
            {failure && <p className="notice">{t("The motion could not be computed", "움직임을 계산하지 못했습니다")}: <code>{failure}</code></p>}
            {error && <p className="hint">{t("The robot model could not be loaded", "로봇 모델을 불러오지 못했습니다")}: {error}</p>}
            <p className="hint">{t(
                "Figure 1. Orange: contact forces of the simulation. Violet: forces planned by the QP, drawn 2.5 cm beside the foot. Red: direction and size of the push, which acts for 0.05 s and is drawn for 0.3 s. Green: path of the center of mass, projected onto the ground. The view follows the robot, and the grid has a spacing of 0.2 m. A run ends after 3 s or when the trunk is lower than 0.15 m or tilted by more than 60°.",
                "그림 1. 주황: simulation의 contact force. 보라: QP가 계획한 힘. 겹치지 않도록 발에서 2.5 cm 옆에 그린다. 빨강: 미는 방향과 크기. 실제로는 0.05 s 동안 밀며 화살표는 0.3 s 동안 그린다. 초록: center of mass가 지나온 경로를 바닥에 projection한 것. 화면은 로봇을 따라가며, 격자의 간격은 0.2 m이다. 3 s가 지나거나, 몸통이 0.15 m보다 낮아지거나 60°보다 크게 기울면 끝난다.")}</p>
        </div>
    )
}

export default TrotLab
