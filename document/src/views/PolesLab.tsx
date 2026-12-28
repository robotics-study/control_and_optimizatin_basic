import {useMemo, useState} from "react"
import * as THREE from "three"
import {characteristic, Complex, evaluate, Loop, over, radius, respond, roots, routh, sampled, signChanges} from "../engine/poles"
import {useTr} from "../i18n"
import {hover, seconds, thin} from "../ui/altitude"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {dot, floor, INK, label, refill, rod, surface, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const HALF = 1.8                        // 그림에서 s 평면의 반폭
const [CENTRE, SPAN] = [-3, 6]          // 실수축은 -9..3, 허수축은 -6..6
const [LOW, HIGH] = [-1.2, 1.2]         // 곡면에 그리는 log10 |T|의 범위
const TALL = 0.65

interface State {
    k: Loop
    poles: Complex[]
    z: number
}

const place = ([re, im]: Complex, z = 0) => [(re - CENTRE) / SPAN * HALF, im / SPAN * HALF, z]
const visible = ([re, im]: Complex) => Math.abs(re - CENTRE) <= SPAN && Math.abs(im) <= SPAN

// 기준 높이에서 실제 높이로 가는 closed loop 전달 함수의 크기
const gain = (k: Loop, s: Complex): number => {
    const top: Complex = k.ki ? [k.kp * s[0] + k.ki, k.kp * s[1]] : [k.kp, 0]
    const [re, im] = over(top, evaluate(characteristic(k), s))
    return Math.log10(Math.max(Math.hypot(re, im), 1e-9))
}
const lift = (k: Loop, s: Complex) => (Math.min(Math.max(gain(k, s), LOW), HIGH) - LOW) * TALL

const build = (world: THREE.Group) => {
    const [graph, marks] = [new THREE.Group(), new THREE.Group()]
    const drone = hover(3.6)
    world.add(floor(HALF, HALF / 6), graph, marks, drone.group,
        label("Re s", [HALF + 0.35, -HALF, 0], 0.2), label("Im s", [place([0, 0])[0], HALF + 0.25, 0], 0.2))
    let drawn: Loop | null = null
    return {
        show: ({k, poles, z}: State) => {
            drone.pose(z)
            if (drawn === k) return
            drawn = k
            const axis = Array.from({length: 121}, (_, i): Complex => [0, -SPAN + i * SPAN / 60])
            const x = place([0, 0])[0]
            refill(graph,
                surface((u, v) => lift(k, [u / HALF * SPAN + CENTRE, v / HALF * SPAN]), [HALF, HALF], (HIGH - LOW) * TALL, 96, 0.6),
                rod([x, -HALF, 0], [x, HALF, 0], 0.012, INK.red),
                trail(axis.map((s) => place(s, lift(k, s) + 0.015)), 0.02, INK.orange))
            // 세 gain에 함께 곱한 배수를 0에서 4로 키울 때 pole이 지나는 자리
            const locus = Array.from({length: 161}, (_, i) => roots(characteristic(k, (i + 1) / 40))).flat().filter(visible)
            refill(marks, ...locus.map((s) => dot(place(s, 0.01), 0.013, INK.violet)),
                ...poles.filter(visible).flatMap((s) => [
                    dot(place(s, 0.02), 0.05, s[0] < 0 ? INK.aqua : INK.red),
                    rod(place(s), place(s, (HIGH - LOW) * TALL), 0.008, s[0] < 0 ? INK.aqua : INK.red),
                ]))
        },
    }
}

type Preset = "P" | "PD" | "PID" | "PID, Kᵢ = 24"
const PRESETS: Record<Preset, Loop> = {P: {kp: 6, ki: 0, kd: 0}, PD: {kp: 6, ki: 0, kd: 4}, PID: {kp: 6, ki: 4, kd: 4}, "PID, Kᵢ = 24": {kp: 6, ki: 24, kd: 4}}
const NAMES = Object.keys(PRESETS) as Preset[]

const show = ([re, im]: Complex) => (Math.abs(im) < 1e-6 ? re.toFixed(2) : `${re.toFixed(2)} ± ${Math.abs(im).toFixed(2)}i`)

const PolesLab = () => {
    const t = useTr()
    const [k, setK] = useState<Loop>(PRESETS.PID)
    const [period, setPeriod] = useState(0.02)
    const poles = useMemo(() => roots(characteristic(k)), [k])
    const column = useMemo(() => routh(characteristic(k)), [k])
    const discrete = useMemo(() => radius(sampled(k, period)), [k, period])
    const path = useMemo(() => thin(respond(k, period, 0, 10)), [k, period])
    const play = usePlayback(path, seconds(1))
    const state = useMemo(() => ({k, poles, z: path[play.frame]}), [k, poles, path, play.frame])
    const right = signChanges(column)
    const preset = NAMES.find((n) => (["kp", "ki", "kd"] as const).every((g) => PRESETS[n][g] === k[g]))
    return (
        <div className="lab">
            <Chips<string> value={preset ?? ""} options={NAMES.map((n) => [n, n])} onChange={(n) => setK(PRESETS[n as Preset])}/>
            <Figure view={{from: [3.6, -7.2, 4.4], target: [1.1, 0, 0.5]}} build={build} state={state}
                    label={t("Magnitude of the closed loop over the complex plane, with its poles", "복소평면 위에 그린 closed loop의 크기와 pole")}/>
            <Player play={play} unit={`${seconds(play.frame).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="Kₚ" value={k.kp} range={[0.5, 20, 0.5]} onChange={(kp) => setK({...k, kp})}/>
                <Slider name="Kᵢ" value={k.ki} range={[0, 30, 1]} onChange={(ki) => setK({...k, ki})}/>
                <Slider name={<>K<sub>d</sub></>} value={k.kd} range={[0, 12, 0.25]} onChange={(kd) => setK({...k, kd})}/>
                <Slider name={t("sampling period", "sampling period")} unit="s" value={period} range={[0.005, 0.8, 0.005]} onChange={setPeriod}/>
            </div>
            <Readout items={[
                ["pole", poles.filter(([, im]) => im > -1e-6).map(show).join(", ")],
                [t("first column of the Routh array", "Routh array 첫 번째 열"), column.map((v) => v.toFixed(2)).join(", ")],
                [t("sign changes", "부호가 바뀌는 횟수"), `${right} → ${right ? t("unstable", "불안정") : t("stable", "안정")}`],
                [t("spectral radius ρ (sampled-data)", "spectral radius ρ (sampled-data)"), `${discrete.toFixed(3)} → ${discrete < 1 ? t("stable", "안정") : t("unstable", "불안정")}`],
            ]}/>
            <Chart x={path.map((_, i) => seconds(i))} xLabel={t("time (s)", "시간(s)")} yLabel={t("height (m)", "높이(m)")} cursor={play.frame} range={[-1, 3]}
                   limits={[{y: 1, name: t("target", "목표")}]} series={[{name: "z", slot: 1, values: path}]}/>
            <p className="hint">{t(
                "Figure 1. The surface is log |T(s)| of the continuous closed loop, clipped above and below, for Re s from −9 to 3. Its peaks are the poles. Red line: the imaginary axis. Orange: the surface above it, which is the frequency response. Violet: poles when all gains are multiplied by a factor up to 4. The multirotor follows a step of 1 m with the chosen sampling period.",
                "그림 1. 곡면은 continuous-time closed loop의 log |T(s)|를 위아래로 자른 것이며 Re s의 범위는 −9..3이다. 뾰족한 곳이 pole이다. 빨간 선은 허수축, 주황 곡선은 그 위의 곡면이며 frequency response와 같다. 보라색은 모든 gain에 4 이하의 배수를 곱할 때 pole이 지나는 자리이다. multirotor는 선택한 sampling period의 디지털 제어로 1 m step을 따라간다.")}</p>
        </div>
    )
}

export default PolesLab
