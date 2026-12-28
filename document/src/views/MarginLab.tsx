import {useMemo, useState} from "react"
import {margins, response, size} from "../engine/margins"
import {characteristic, Loop, respond, routh, signChanges, STEP} from "../engine/poles"
import {useTr} from "../i18n"
import {seconds, thin} from "../ui/altitude"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {BAND, nyquist} from "../ui/nyquist"
import {usePlayback} from "../ui/usePlayback"

const MarginLab = () => {
    const t = useTr()
    const [k, setK] = useState<Loop>({kp: 6, ki: 4, kd: 4})
    const [delay, setDelay] = useState(0.1)
    const [factor, setFactor] = useState(1)
    const loop = useMemo(() => ({kp: k.kp * factor, ki: k.ki * factor, kd: k.kd * factor}), [k, factor])
    const spare = useMemo(() => margins(loop, delay), [loop, delay])
    // 지연이 없을 때 안정하고, 지연이 그때의 delay margin보다 작아야 한다.
    const stable = signChanges(routh(characteristic(loop))) === 0 && spare.delay > 0
    const path = useMemo(() => thin(respond(loop, STEP, delay, 10)), [loop, delay])
    const play = usePlayback(path, seconds(1))
    const state = useMemo(() => ({at: (w: number) => response(loop, delay, w), spare, stable, z: path[play.frame]}), [loop, delay, spare, stable, path, play.frame])
    const when = (text: string) => (stable ? text : "–")
    return (
        <div className="lab">
            <Figure view={{from: [2.6, -7.4, 4.6], target: [1.1, 0, 0.9]}} build={nyquist} state={state}
                    label={t("Nyquist curve with frequency as height", "주파수를 높이로 나타낸 Nyquist 곡선")}/>
            <Player play={play} unit={`${seconds(play.frame).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="Kₚ" value={k.kp} range={[0.5, 20, 0.5]} onChange={(kp) => setK({...k, kp})}/>
                <Slider name="Kᵢ" value={k.ki} range={[0, 30, 1]} onChange={(ki) => setK({...k, ki})}/>
                <Slider name={<>K<sub>d</sub></>} value={k.kd} range={[0.5, 12, 0.25]} onChange={(kd) => setK({...k, kd})}/>
                <Slider name={t("time delay T", "time delay T")} unit="s" value={delay} range={[0, 0.4, 0.005]} onChange={setDelay}/>
                <Slider name={t("loop gain factor", "loop gain에 곱하는 배수")} value={factor} range={[0.1, 4, 0.05]} onChange={setFactor}/>
            </div>
            <Readout items={[
                [t("closed loop", "closed loop"), stable ? t("stable", "안정") : t("unstable", "불안정")],
                ["phase margin", when(`${(spare.phase * 180 / Math.PI).toFixed(1)}°`)],
                [t("delay margin", "delay margin"), when(`${spare.delay.toFixed(3)} s`)],
                [t("stable gain range", "안정한 gain 범위"), when(`${spare.lower.toFixed(2)} – ${Number.isFinite(spare.upper) ? spare.upper.toFixed(2) : "∞"}`)],
                [<>M<sub>S</sub></>, when(spare.peak.toFixed(2))],
            ]}/>
            <div className="charts">
                <Chart compact x={path.map((_, i) => seconds(i))} xLabel={t("time (s)", "시간(s)")} yLabel={t("height (m)", "높이(m)")} cursor={play.frame} range={[-1, 3]}
                       limits={[{y: 1, name: t("target", "목표")}]} series={[{name: "z", slot: 1, values: path}]}/>
                <Chart compact x={BAND.map((w) => Math.log10(w / BAND[0]))} xLabel={`log₁₀(ω / ${BAND[0].toFixed(1)} rad/s)`} yLabel={t("|L| and |S|", "|L|와 |S|")} log range={[-3, 3]}
                       limits={[{y: 1, name: "1"}]} series={[
                    {name: "|L|", slot: 2, values: BAND.map((w) => size(loop, w))},
                    {name: "|S|", slot: 3, values: BAND.map((w) => {
                        const [re, im] = response(loop, delay, w)
                        return 1 / Math.hypot(1 + re, im)
                    })}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Blue: L(jω) with log ω as height, for ω from 0.3 to 100 rad/s. Orange: its projection, the Nyquist plot. Magnitudes above one are compressed logarithmically. Red rod: the critical point −1. The cylinder has radius one, and the arc on it at the crossover frequency is the phase margin. The multirotor follows a step of 1 m with the same delay.",
                "그림 1. 파란 곡선은 log ω를 높이로 하여 그린 L(jω)이며 ω의 범위는 0.3..100 rad/s이다. 주황 곡선은 그 projection인 Nyquist plot이다. 1보다 큰 크기는 log로 압축했다. 빨간 막대는 critical point −1이다. 원기둥의 반지름은 1이고, crossover frequency에서 그 위에 그린 호가 phase margin이다. multirotor는 같은 time delay로 1 m step을 따라간다.")}</p>
        </div>
    )
}

export default MarginLab
