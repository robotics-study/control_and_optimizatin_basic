import {useMemo, useState} from "react"
import * as THREE from "three"
import {DISTANCE, Flight, Kind, margins, Setting, simulate, stable, STEP} from "../engine/cascade"
import {ARM, FRAME, GRAVITY} from "../engine/plants"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {multirotor} from "../ui/multirotor"
import {Arrow, dot, floor, INK, label, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const SKIP = 4                  // 화면은 STEP보다 성기게 넘겨도 된다.
const SPAN = 12                 // 초
const HEIGHT = 1.4              // 기준 높이를 화면에서 띄우는 거리(m)
const SCALE = 0.42 / ARM        // 화면의 멀티로터는 실제보다 크게 그린다.

interface Scene {
    flight: Flight
    frame: number
    wind: number
}

const build = (world: THREE.Group) => {
    const drone = multirotor()
    const paths = new THREE.Group()
    const target = dot([0, 0, 0], 0.07, INK.aqua)
    const wanted = rod([0, 0, 0], [0, 0, 0.95], 0.014, INK.violet, 0.8)
    const command = new THREE.Group()
    command.add(wanted)
    const thrusts = [new Arrow(0.022, INK.orange), new Arrow(0.022, INK.orange)]
    const push = new Arrow(0.03, INK.red)
    thrusts.forEach(({group}) => drone.add(group))
    world.add(floor(4, 0.5), label("x", [3.2, 0, 0.1], 0.24), label("z", [-2.6, 0, 2.7], 0.24), rod([-2.6, 0, 0], [-2.6, 0, 2.5], 0.012, INK.gray), paths, target, drone, command, push.group)
    let drawn: Flight | null = null
    return {
        show: ({flight, frame, wind}: Scene) => {
            const place = ([x, z]: number[]) => [x, 0, z + HEIGHT]
            if (drawn !== flight) {
                drawn = flight
                const thin = (points: number[][]) => points.filter((_, i) => i % 12 === 0).map(place)
                refill(paths, trail(thin(flight.targets), 0.014, INK.aqua, 0.6), trail(thin(flight.xs), 0.014, INK.blue, 0.7))
            }
            const x = flight.xs[frame]
            const [px, , pz] = place(x)
            drone.position.set(px, 0, pz)
            drone.rotation.y = x[2]
            command.position.copy(drone.position)
            command.rotation.y = flight.tilts[frame]
            target.position.set(...(place(flight.targets[frame]) as [number, number, number]))
            // Hover 상태의 rotor 하나가 내는 thrust를 0.45 m로 그린다.
            thrusts.forEach((a, i) => a.set([(i ? 1 : -1) * ARM * SCALE, 0, 0.12], [0, 0, 0.9 * x[6 + i] / (FRAME * GRAVITY)]))
            push.set([px - 0.75 - 0.35 * wind, 0, pz], [0.35 * wind, 0, 0])
        },
    }
}

const CascadeLab = () => {
    const t = useTr()
    const [kind, setKind] = useState<Kind>("path")
    const [k, setK] = useState<Setting>({outer: 2, inner: 10, forward: true, integral: false, wind: 0, mass: FRAME})
    const flight = useMemo((): Flight => {
        const {xs, targets, tilts} = simulate(k, kind, SPAN)
        const thin = <V,>(values: V[]) => values.filter((_, i) => i % SKIP === 0)
        return {xs: thin(xs), targets: thin(targets), tilts: thin(tilts)}
    }, [k, kind])
    const held = useMemo(() => stable(k), [k])
    const room = useMemo(() => (held ? margins(k) : null), [k, held])
    const play = usePlayback(flight.xs, SKIP * STEP)
    const state = useMemo(() => ({flight, frame: play.frame, wind: k.wind}), [flight, play.frame, k.wind])
    const errors = flight.xs.map((x, i) => Math.hypot(x[0] - flight.targets[i][0], x[1] - flight.targets[i][1]))
    const finished = flight.xs.length > SPAN / (SKIP * STEP)
    const late = errors.slice(Math.floor(errors.length / 2))
    const time = flight.xs.map((_, i) => i * SKIP * STEP)
    return (
        <div className="lab">
            <Figure view={{from: [0.6, -6.4, 2.9], target: [0.3, 0, 1.3]}} build={build} state={state}
                    label={t("Planar multirotor on its reference path", "Reference 경로를 따라가는 planar multirotor")}/>
            <Chips value={kind} onChange={setKind} options={[["path", t("figure-eight path", "8자 경로")], ["model", t("reference model", "reference model")], ["step", t(`step of ${DISTANCE} m`, `${DISTANCE} m step`)]]}/>
            <Player play={play} unit={`${time[play.frame].toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("outer loop ωₒ", "outer loop ωₒ")} unit="rad/s" value={k.outer} range={[0.5, 6, 0.1]} onChange={(outer) => setK({...k, outer})}/>
                <Slider name={t("inner loop ωᵢ", "inner loop ωᵢ")} unit="rad/s" value={k.inner} range={[2, 30, 0.5]} onChange={(inner) => setK({...k, inner})}/>
                <Slider name={t("wind force", "바람의 힘")} unit="N" value={k.wind} range={[0, 3, 0.1]} onChange={(wind) => setK({...k, wind})}/>
                <Slider name={t("actual mass", "실제 질량")} unit="kg" value={k.mass} range={[0.7, 1.5, 0.05]} onChange={(mass) => setK({...k, mass})}/>
            </div>
            <div className="row">
                <Toggle name="acceleration feedforward" value={k.forward} onChange={(forward) => setK({...k, forward})}/>
                <Toggle name="integral action" value={k.integral} onChange={(integral) => setK({...k, integral})}/>
            </div>
            <Readout items={[
                [<>ω<sub>i</sub>/ω<sub>o</sub></>, (k.inner / k.outer).toFixed(1)],
                [t("linear cascade", "선형 cascade"), held ? t("stable", "안정") : t("unstable", "불안정")],
                ["phase margin", room ? `${(room.phase * 180 / Math.PI).toFixed(1)}°` : "–"],
                [t("rms error, second half", "후반부의 rms 오차"), finished ? `${Math.sqrt(late.reduce((s, e) => s + e * e, 0) / late.length).toFixed(3)} m` : t("run ended early", "도중에 종료")],
                [t("largest pitch", "최대 pitch"), `${(Math.max(...flight.xs.map((x) => Math.abs(x[2]))) * 180 / Math.PI).toFixed(0)}°`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="x (m)" cursor={play.frame} series={[
                    {name: "reference", slot: 3, values: flight.targets.map(([x]) => x)}, {name: t("position", "위치"), slot: 1, values: flight.xs.map(([x]) => x)}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="pitch (rad)" cursor={play.frame} series={[
                    {name: t("command", "명령"), slot: 2, values: flight.tilts}, {name: "pitch", slot: 1, values: flight.xs.map((x) => x[2])}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Position-attitude cascade of the planar multirotor, simulated with the nonlinear dynamics. Green: reference. Blue: flown path. Orange arrows: thrust of the two rotor pairs. Violet rod: direction of the thrust commanded by the outer loop. Red arrow: wind force. The run ends when the pitch exceeds 90° or the vehicle leaves the scene.",
                "그림 1. Planar multirotor의 position-attitude cascade. 비선형 dynamics로 시뮬레이션했다. 초록: reference. 파랑: 비행한 경로. 주황 화살표: 앞뒤 rotor 쌍의 thrust. 보라 막대: outer loop가 명령한 thrust의 방향. 빨간 화살표: 바람의 힘. Pitch가 90°를 넘거나 기체가 화면의 범위를 벗어나면 시뮬레이션을 멈춘다.")}</p>
        </div>
    )
}

export default CascadeLab
