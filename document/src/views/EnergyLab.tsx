import {useMemo, useState} from "react"
import * as THREE from "three"
import {angleBound, bound, DT, Kind, simulate, size, stored} from "../engine/dissipativity"
import {Vector} from "../engine/linalg"
import {Feedback} from "../engine/stability"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, block, dot, floor, INK, Point, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const STEPS = 1000
const LIMIT = 15            // N m
const THIN = 4              // 그래프에는 네 step마다 한 점이면 충분하다

interface State {
    theta: number
    most: number            // 그 시각의 |θ|에 대한 bound
    w: number
}

const PIVOT = 1.25
const on = (angle: number, radius: number): Point => [radius * Math.sin(angle), 0, PIVOT + radius * Math.cos(angle)]

const build = (world: THREE.Group) => {
    const [pendulum, range] = [new THREE.Group(), new THREE.Group()]
    pendulum.position.set(0, 0, PIVOT)
    pendulum.add(rod([0, 0, 0], [0, 0, 1], 0.025, INK.gray), dot([0, 0, 1], 0.1, INK.orange))
    const push = new Arrow(0.022, INK.red)
    world.add(floor(1.6, 0.4), pendulum, range, push.group, block([0.3, 0.3, PIVOT], INK.steel, [0, 0.24, PIVOT / 2]), rod([0, 0.1, PIVOT], [0, -0.05, PIVOT], 0.05, INK.steel))
    return {
        show: ({theta, most, w}: State) => {
            pendulum.rotation.y = theta
            const half = Math.min(most, Math.PI)
            const arc = Array.from({length: 49}, (_, i) => on(half * (i / 24 - 1), 1.18))
            refill(range, trail(arc, 0.012, INK.aqua), ...(most < Math.PI ? [-half, half].map((a) => rod(on(a, 0.2), on(a, 1.18), 0.008, INK.aqua)) : []))
            push.set(on(theta, 1), [0.07 * w * Math.cos(theta), 0, -0.07 * w * Math.sin(theta)])
        },
    }
}

const EnergyLab = () => {
    const t = useTr()
    const [kind, setKind] = useState<Kind>("along")
    const [gains, setGains] = useState({kp: 20, kd: 5})
    const [level, setLevel] = useState(5)
    const [start, setStart] = useState(0)
    const [limited, setLimited] = useState(false)
    const k: Feedback = useMemo(() => ({...gains, limit: limited ? LIMIT : Infinity}), [gains, limited])
    const {rows, ws} = useMemo(() => simulate(k, kind, level, [start, 0], STEPS), [k, kind, level, start])
    const most = useMemo(() => {
        const found = bound(k)
        const first = size(found, k, [start, 0])
        return rows.map((_, n) => angleBound(found, first, level, n * DT))
    }, [k, rows, level, start])
    const play = usePlayback(rows, DT)
    const now = play.frame
    const state = useMemo(() => ({theta: rows[now][0], most: most[now], w: ws[Math.min(now, STEPS - 1)]}), [rows, most, ws, now])
    const thin = <V,>(values: V[]) => values.filter((_, i) => i % THIN === 0)
    const time = thin(rows).map((_, i) => i * THIN * DT)
    const largest = Math.max(...rows.map(([theta]) => Math.abs(theta)))
    const broken = rows.some(([theta], n) => Math.abs(theta) > most[n] + 1e-9)
    const energy = (x: Vector) => stored(k, x)
    const cursor = Math.floor(now / THIN)
    return (
        <div className="lab">
            <Chips value={kind} onChange={setKind} options={[
                ["constant", t("constant", "상수")], ["sine", t("sine, 3.2 rad/s", "sine, 3.2 rad/s")], ["noise", t("random", "random")], ["along", t("along the velocity", "속도와 같은 방향")]]}/>
            <Figure view={{from: [1.6, -6, 2.4], target: [0, 0, 1.2]}} build={build} state={state}
                    label={t("Pendulum with a disturbance torque and the bound on its angle", "Disturbance torque를 받는 pendulum과 각도의 bound")}/>
            <Player play={play} unit={`${(now * DT).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("bound on |w|", "|w|의 bound")} unit="N·m" value={level} range={[0, 12, 0.5]} onChange={setLevel}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={start} range={[-1.5, 1.5, 0.1]} onChange={setStart}/>
                <Slider name="kₚ" value={gains.kp} range={[12, 40, 1]} onChange={(kp) => setGains({...gains, kp})}/>
                <Slider name={<>k<sub>d</sub></>} value={gains.kd} range={[0.5, 12, 0.5]} onChange={(kd) => setGains({...gains, kd})}/>
            </div>
            <Toggle name={t(`torque limited to ${LIMIT} N·m`, `torque를 ${LIMIT} N·m로 제한`)} value={limited} onChange={setLimited}/>
            <Readout items={[
                [t("largest |θ|", "|θ|의 최댓값"), `${largest.toFixed(3)} rad`],
                [t("bound at 10 s", "10 s의 bound"), `${most[STEPS].toFixed(3)} rad`],
                [t("bound", "bound"), broken ? t("violated, torque saturated", "위반. torque saturation") : t("holds", "성립")],
                [t("stored − initial − supplied + dissipated", "저장 − 초기 − 공급 + 소산"), `${(energy(rows[now]) - energy(rows[0]) - rows[now][2] + rows[now][3]).toFixed(5)} J`],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={cursor} series={[
                    {name: "|θ|", slot: 1, values: thin(rows).map(([theta]) => Math.abs(theta))}, {name: "bound", slot: 2, values: thin(most)}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("energy (J)", "energy(J)")} cursor={cursor} series={[
                    {name: t("stored", "저장"), slot: 1, values: thin(rows).map(energy)}, {name: t("supplied by w", "w가 공급"), slot: 2, values: thin(rows).map((x) => x[2])},
                    {name: t("dissipated", "소산"), slot: 3, values: thin(rows).map((x) => x[3])}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. A PD controller holds the pendulum upright while the disturbance w (red arrow) acts on it. The green sector is the bound on the angle at the current time. The stored energy equals its initial value plus the supplied and minus the dissipated energy. With limited torque the bound is no longer guaranteed.",
                "그림 1. PD 제어기가 pendulum을 세우는 동안 disturbance w(빨간 화살표)가 작용한다. 초록 부채꼴은 현재 시각의 각도에 대한 bound이다. 저장된 energy는 초기값에 공급된 energy를 더하고 소산된 energy를 뺀 값과 같다. Torque가 제한되면 bound가 보장되지 않는다.")}</p>
        </div>
    )
}

export default EnergyLab
