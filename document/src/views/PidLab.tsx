import {useMemo, useState} from "react"
import * as THREE from "three"
import {Gains, overshoot, Sample, simulate, THRUST} from "../engine/pid"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, block, dot, floor, INK, pillar, rod} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const [HEIGHT, DROP, SECONDS, DT] = [3, 5, 10, 0.01]

interface State {
    sample: Sample
    loaded: boolean
}

const build = (world: THREE.Group) => {
    const drone = new THREE.Group()
    drone.add(block([0.42, 0.28, 0.13], INK.steel), dot([0.2, 0, 0], 0.045, INK.orange))
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        drone.add(rod([0, 0, 0], [0.42 * x, 0.42 * y, 0.04], 0.025, INK.gray), pillar([0.42 * x, 0.42 * y, 0.02], 0.04, 0.09, INK.steel), pillar([0.42 * x, 0.42 * y, 0.11], 0.25, 0.012, INK.blue, 0.45))
    }
    const load = new THREE.Group()
    load.add(rod([0, 0, -0.06], [0, 0, -0.4], 0.008, INK.gray), block([0.24, 0.24, 0.2], INK.orange, [0, 0, -0.5]))
    drone.add(load)
    const thrust = new Arrow(0.03, INK.red)
    const target = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 12, 64), new THREE.MeshBasicMaterial({color: INK.aqua}))
    target.position.z = HEIGHT
    world.add(floor(2.4, 0.6, -0.65), drone, thrust.group, target, rod([-1.3, 0, -0.65], [-1.3, 0, 5], 0.015, INK.gray))
    for (let z = 0; z <= 5; z++) world.add(rod([-1.38, 0, z], [-1.22, 0, z], 0.012, INK.gray))
    return {
        show: ({sample: {z, thrust: force}, loaded}: State) => {
            drone.position.z = z
            load.visible = loaded
            thrust.set([0, 0, z + 0.15], [0, 0, force * 0.07])
        },
    }
}

type Preset = "P" | "PD" | "PID"
const PRESETS: Record<Preset, [number, number, number]> = {P: [6, 0, 0], PD: [6, 0, 4], PID: [6, 4, 4]}

const PidLab = () => {
    const t = useTr()
    const [gains, setGains] = useState<Gains>({kp: 6, ki: 4, kd: 4, antiWindup: true})
    const [payload, setPayload] = useState(0.4)
    const path = useMemo(() => simulate(gains, HEIGHT, payload, DROP, SECONDS, DT), [gains, payload])
    const play = usePlayback(path, DT)
    const now = path[play.frame]
    const state = useMemo(() => ({sample: now, loaded: now.time >= DROP && payload > 0}), [now, payload])
    // 10ms 간격은 그래프에 필요한 것보다 촘촘하다.
    const thin = useMemo(() => path.filter((_, i) => i % 4 === 0), [path])
    const preset = (Object.keys(PRESETS) as Preset[]).find((k) => PRESETS[k].every((v, i) => v === [gains.kp, gains.ki, gains.kd][i]))
    return (
        <div className="lab">
            <Chips<string> value={preset ?? ""} options={(Object.keys(PRESETS) as Preset[]).map((k) => [k, k])} onChange={(k) => {
                const [kp, ki, kd] = PRESETS[k as Preset]
                setGains({...gains, kp, ki, kd})
            }}/>
            <Figure view={{from: [4.6, -9, 4.2], target: [0, 0, 2.1]}} build={build} state={state}
                    label={t("Multirotor climbing to the target height", "목표 높이로 올라가는 멀티로터")}/>
            <Player play={play} unit={`${now.time.toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="Kₚ" value={gains.kp} range={[0, 20, 0.5]} onChange={(kp) => setGains({...gains, kp})}/>
                <Slider name="Kᵢ" value={gains.ki} range={[0, 12, 0.5]} onChange={(ki) => setGains({...gains, ki})}/>
                <Slider name="K_d" value={gains.kd} range={[0, 12, 0.5]} onChange={(kd) => setGains({...gains, kd})}/>
                <Slider name={t("payload at 5 s", "5초에 매다는 짐")} unit="kg" value={payload} range={[0, 0.8, 0.1]} onChange={setPayload}/>
            </div>
            <Toggle name="anti-windup" value={gains.antiWindup} onChange={(antiWindup) => setGains({...gains, antiWindup})}/>
            <Readout items={[
                ["overshoot", `${(100 * overshoot(path.slice(0, DROP / DT))).toFixed(1)}%`],
                [t("error at 5 s", "5초의 오차"), `${(path[DROP / DT - 1].z - HEIGHT).toFixed(3)} m`],
                [t("error at 10 s", "10초의 오차"), `${(path[path.length - 1].z - HEIGHT).toFixed(3)} m`],
            ]}/>
            <div className="charts">
                <Chart compact x={thin.map((s) => s.time)} xLabel={t("time (s)", "시간(s)")} yLabel={t("height (m)", "높이(m)")} cursor={Math.floor(play.frame / 4)}
                       limits={[{y: HEIGHT, name: t("target", "목표")}]} series={[{name: "z", slot: 1, values: thin.map((s) => s.z)}]}/>
                <Chart compact x={thin.map((s) => s.time)} xLabel={t("time (s)", "시간(s)")} yLabel={t("terms (N)", "각 항(N)")} cursor={Math.floor(play.frame / 4)} series={[
                    {name: "P", slot: 1, values: thin.map((s) => s.terms[0])}, {name: "I", slot: 2, values: thin.map((s) => s.terms[1])},
                    {name: "D", slot: 3, values: thin.map((s) => s.terms[2])}]}/>
            </div>
            <p className="hint">{t(
                `Figure 1. The green ring is the target height and the red arrow the commanded thrust, limited to 0–${THRUST} N. The payload is unknown to the controller.`,
                `그림 1. 초록 고리는 목표 높이, 빨간 화살표는 명령한 추력이며 0~${THRUST} N으로 제한된다. 제어기는 짐의 무게를 모른다.`)}</p>
        </div>
    )
}

export default PidLab
