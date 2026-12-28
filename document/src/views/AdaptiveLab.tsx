import {useDeferredValue, useMemo, useState} from "react"
import * as THREE from "three"
import {DT, FRICTION, LOWER, Path, PICKUP, pickUp, target, trackingError, UPPER} from "../engine/adaptive"
import {Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {at, block, dot, floor, INK, pillar, Point, rod} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const SECONDS = 24
const SKIP = 4                              // 화면의 한 frame에 들어가는 계산 step 수
const FRAME = SKIP * DT
const FRAMES = Array.from({length: SECONDS / FRAME + 1}, (_, k) => k * FRAME)
const SLOTS = [1, 2, 3] as const
const HEIGHT = 0.75                         // 어깨의 높이(m)

interface State {
    adaptive: Vector
    fixed: Vector
    path: Path
    payload: number
    time: number
}

// 관절 각도로 자세가 정해지는 두 링크 팔. y는 팔이 놓이는 평면의 위치다.
class Arm {
    readonly group = new THREE.Group()
    private readonly shoulder = new THREE.Group()
    private readonly elbow = new THREE.Group()
    private readonly load = block([1, 1, 1], INK.orange, [LOWER, 0, 0])

    constructor(color: string, y: number, opacity = 1) {
        const origin: Point = [0, 0, 0]
        const thick = opacity < 1 ? 0.018 : 0.028
        this.shoulder.position.copy(at([0, y, HEIGHT]))
        this.elbow.position.copy(at([UPPER, 0, 0]))
        this.elbow.add(rod(origin, [LOWER, 0, 0], thick, color, opacity), dot([LOWER, 0, 0], 0.045, color, opacity), this.load)
        this.shoulder.add(rod(origin, [UPPER, 0, 0], thick * 1.2, color, opacity), dot([UPPER, 0, 0], 0.06, color, opacity), this.elbow)
        this.group.add(this.shoulder)
        if (opacity === 1) this.group.add(pillar([0, y, 0], 0.05, HEIGHT, INK.steel), dot([0, y, HEIGHT], 0.075, INK.steel))
        this.load.visible = false
    }

    pose(q: Vector, payload: number) {
        // z가 위쪽인 좌표계에서 팔을 올리는 방향은 y축에 대한 음의 회전이다.
        this.shoulder.rotation.y = -q[0]
        this.elbow.rotation.y = -q[1]
        this.load.visible = payload > 0
        this.load.scale.setScalar(0.1 * Math.cbrt(Math.max(payload, 0.1)))
    }
}

const build = (world: THREE.Group) => {
    const [front, rear] = [new Arm(INK.blue, -0.4), new Arm(INK.gray, 0.4)]
    const goals = [new Arm(INK.aqua, -0.4, 0.4), new Arm(INK.aqua, 0.4, 0.4)]
    world.add(floor(1.2, 0.2), front.group, rear.group, ...goals.map((goal) => goal.group))
    return {
        show: ({adaptive, fixed, path, payload, time}: State) => {
            const load = time >= PICKUP ? payload : 0
            front.pose(adaptive, load)
            rear.pose(fixed, load)
            goals.forEach((goal) => goal.pose(target(path, time)[0], 0))
        },
    }
}

const AdaptiveLab = () => {
    const t = useTr()
    const [path, setPath] = useState<Path>("hold")
    const [payload, setPayload] = useState(2)
    const [rate, setRate] = useState(20)
    const [leak, setLeak] = useState(0)
    const [shake, setShake] = useState(0)
    const settings = useDeferredValue(useMemo(() => ({path, payload, rate, leak, shake}), [path, payload, rate, leak, shake]))
    const runs = useMemo(() => {
        const run = (gain: number) => {
            const rows = pickUp(settings.path, settings.payload, gain, settings.leak, settings.shake, SECONDS)
            const every = <V,>(values: V[]) => values.filter((_, k) => k % SKIP === 0)
            return {rows: every(rows), errors: every(trackingError(rows, settings.path))}
        }
        return {adaptive: run(settings.rate), fixed: run(0), path: settings.path, payload: settings.payload}
    }, [settings])
    const play = usePlayback(FRAMES, FRAME)
    const time = FRAMES[play.frame]
    const {adaptive, fixed} = runs
    const row = (rows: Vector[]) => rows[Math.min(play.frame, rows.length - 1)]
    const state = useMemo(() => ({
        adaptive: row(runs.adaptive.rows), fixed: row(runs.fixed.rows), path: runs.path, payload: runs.payload, time,
    }), [runs, play.frame, time])
    const late = (errors: Vector) => Math.max(...errors.slice(-Math.round(5 / FRAME)))
    const guess = row(adaptive.rows).slice(4)
    const exact = [time >= PICKUP ? runs.payload : 0, ...FRICTION]
    const show = (v: number) => v.toFixed(2).replace("-", "−")
    const limit = Math.max(1, Math.ceil(Math.max(...adaptive.errors, ...fixed.errors)))
    const names = [t("payload (kg)", "payload(kg)"), t("friction 1 (N m s/rad)", "마찰 1(N m s/rad)"), t("friction 2 (N m s/rad)", "마찰 2(N m s/rad)")]
    return (
        <div className="lab">
            <Chips<Path> value={path} onChange={setPath} options={[
                ["hold", t("constant target", "일정한 목표")], ["sweep", t("moving target", "움직이는 목표")]]}/>
            <Figure view={{from: [1.5, -3, 1.7], target: [0.35, 0, 0.8]}} build={build} state={state}
                    label={t("Two arms pick up the same payload, with and without adaptation", "같은 payload를 드는 두 팔. 하나는 adaptation이 있고 하나는 없다")}/>
            <Player play={play} unit={`${time.toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="payload" unit="kg" value={payload} range={[0, 4, 0.25]} onChange={setPayload}/>
                <Slider name={t("adaptation gain γ", "adaptation gain γ")} value={rate} range={[0, 50, 1]} onChange={setRate}/>
                <Slider name={t("σ of the σ-modification", "σ-modification의 σ")} value={leak} range={[0, 1, 0.05]} onChange={setLeak}/>
                <Slider name={t("disturbance torque", "disturbance torque")} unit="N m" value={shake} range={[0, 5, 0.5]} onChange={setShake}/>
            </div>
            <Readout items={[
                [t("largest error in the last 5 s, adaptive", "마지막 5 s의 최대 오차, adaptive"), `${late(adaptive.errors).toFixed(4)} rad`],
                [t("without adaptation", "adaptation 없음"), `${late(fixed.errors).toFixed(4)} rad`],
            ]}/>
            <table>
                <thead><tr><th>{t("parameter", "parameter")}</th>{names.map((name) => <th key={name}>{name}</th>)}</tr></thead>
                <tbody>
                    <tr><th>{t("exact", "정확한 값")}</th>{exact.map((v, i) => <td key={i}>{show(v)}</td>)}</tr>
                    <tr><th>{t("estimate", "추정값")}</th>{guess.map((v, i) => <td key={i}>{show(v)}</td>)}</tr>
                </tbody>
            </table>
            <div className="charts">
                <Chart compact x={FRAMES} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle error (rad)", "각도 오차(rad)")} cursor={play.frame} range={[0, limit]} series={[
                    {name: "adaptive", slot: 1, values: adaptive.errors},
                    {name: t("without adaptation", "adaptation 없음"), slot: 2, values: fixed.errors}]}/>
                <Chart compact x={FRAMES} xLabel={t("time (s)", "시간(s)")} yLabel={t("estimate", "추정값")} cursor={play.frame} series={names.map((name, i) => (
                    {name, slot: SLOTS[i], values: adaptive.rows.map((z) => z[4 + i])}))}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Front, blue: Slotine–Li controller. Rear, gray: the same controller with all estimates fixed at zero. The transparent arms show the target. The payload is attached at 4 s. Links of 0.5 m and 0.4 m with known masses of 2 kg and 0.5 kg. The payload and the friction coefficients of 1.5 and 0.8 N m s/rad are unknown to the controller. The angle error is the length of the vector of both joint errors.",
                "그림 1. 앞쪽의 파란색은 Slotine–Li 제어기이고 뒤쪽의 회색은 추정값을 모두 0으로 고정한 같은 제어기이다. 반투명한 팔은 목표 자세이다. Payload는 4 s에 붙는다. 링크의 길이는 0.5 m와 0.4 m이고 아는 질량은 2 kg과 0.5 kg이다. 제어기는 payload와 마찰 계수 1.5, 0.8 N m s/rad를 모른다. 각도 오차는 두 관절 오차로 이루어진 벡터의 크기이다.")}</p>
        </div>
    )
}

export default AdaptiveLab
