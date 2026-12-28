import {useMemo, useState} from "react"
import {analyse, Design, phase, respond, size, staticGain, STEP, straight, tuned} from "../engine/bode"
import {Complex} from "../engine/poles"
import {SHAPED} from "../engine/scenarios"
import {useTr} from "../i18n"
import BodePlot from "../ui/BodePlot"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {nyquist} from "../ui/nyquist"
import {usePlayback} from "../ui/usePlayback"

const SKIP = 10                 // 화면은 STEP보다 성기게 넘겨도 된다.
const SPAN = 12                 // 초

type Input = "step" | "load"

const round = (v: number, digits = 3) => Number(v.toPrecision(digits))

const ShapingLab = () => {
    const t = useTr()
    const [crossover, setCrossover] = useState(3)
    const [zero, setZero] = useState(SHAPED.lead[0])
    const [pole, setPole] = useState(SHAPED.lead[1])
    const [low, setLow] = useState(SHAPED.lag[0])
    const [ratio, setRatio] = useState(SHAPED.lag[0] / SHAPED.lag[1])
    const [mode, setMode] = useState(12)
    const [notch, setNotch] = useState(12)
    const [use, setUse] = useState({mode: true, notch: true})
    const [delay, setDelay] = useState(0)
    const [input, setInput] = useState<Input>("step")
    const d = useMemo((): Design => tuned({
        gain: 1, lead: [zero, pole], lag: [low, low / ratio], notch: use.notch ? notch : null, mode: use.mode ? mode : null, delay,
    }, crossover), [crossover, zero, pole, low, ratio, mode, notch, use, delay])
    const {spare, stable} = useMemo(() => analyse(d), [d])
    // Load는 목표 높이 1 m에 떠 있는 상태에서 작용한다.
    const path = useMemo(() => (
        (input === "step" ? respond(d, 1, 0, SPAN) : respond(d, 0, -1, SPAN).map((z) => 1 + z)).filter((_, i) => i % SKIP === 0)), [d, input])
    const play = usePlayback(path, SKIP * STEP)
    const state = useMemo(() => ({
        at: (w: number): Complex => {
            const [r, a] = [size(d, w), phase(d, w) - w * delay]
            return [r * Math.cos(a), r * Math.sin(a)]
        }, spare, stable, z: path[play.frame],
    }), [d, delay, spare, stable, path, play.frame])
    const when = (text: string) => (stable ? text : "–")
    // Zero는 항상 pole보다 낮은 주파수에 있다.
    const moveZero = (w: number) => setZero(round(Math.min(Math.max(w, 0.1), pole)))
    const movePole = (w: number) => setPole(round(Math.min(Math.max(w, zero), 100)))
    const moveLow = (w: number) => setLow(round(Math.min(Math.max(w, 0.02), 3)))
    return (
        <div className="lab">
            <Figure view={{from: [2.6, -7.4, 4.6], target: [1.1, 0, 0.9]}} build={nyquist} state={state}
                    label={t("Nyquist curve with frequency as height", "주파수를 높이로 나타낸 Nyquist 곡선")}/>
            <Chips value={input} onChange={setInput} options={[["step", t("reference step of 1 m", "1 m reference step")], ["load", t("load of 1 N", "1 N의 load")]]}/>
            <Player play={play} unit={`${(play.frame * SKIP * STEP).toFixed(2)} s`}/>
            <BodePlot size={(w) => size(d, w)} phase={(w) => phase(d, w) - w * delay}
                      straight={(w) => [straight(d, w)[0], straight(d, w)[1] - w * delay]} crossover={Number.isFinite(spare.crossover) ? spare.crossover : null}
                      corners={[{name: "z", at: zero, slot: 2, onMove: moveZero}, {name: "p", at: pole, slot: 2, onMove: movePole}, {name: "z₁", at: low, slot: 3, onMove: moveLow}]}
                      labels={{size: "|L|", phase: "arg L", frequency: t("frequency ω (rad/s)", "주파수 ω(rad/s)"), exact: t("exact", "정확한 값"), asymptote: t("asymptotes", "asymptote")}}/>
            <div className="sliders">
                <Slider name="crossover" unit="rad/s" value={crossover} range={[0.5, 10, 0.1]} onChange={setCrossover}/>
                <Slider name={t("lead zero z", "lead의 zero z")} unit="rad/s" value={zero} range={[0.1, 20, 0.05]} onChange={moveZero}/>
                <Slider name={t("lead pole p", "lead의 pole p")} unit="rad/s" value={pole} range={[0.5, 100, 0.5]} onChange={movePole}/>
                <Slider name={t("lag zero z₁", "lag의 zero z₁")} unit="rad/s" value={low} range={[0.02, 3, 0.02]} onChange={moveLow}/>
                <Slider name={t("lag ratio β", "lag의 비 β")} value={ratio} range={[1, 40, 1]} onChange={setRatio}/>
                <Slider name="resonance" unit="rad/s" value={mode} range={[6, 40, 0.5]} onChange={setMode}/>
                <Slider name="notch" unit="rad/s" value={notch} range={[6, 40, 0.5]} onChange={setNotch}/>
                <Slider name="time delay T" unit="s" value={delay} range={[0, 0.2, 0.01]} onChange={setDelay}/>
            </div>
            <div className="row">
                <Toggle name={t("elastic sensor suspension", "sensor의 elastic suspension")} value={use.mode} onChange={(v) => setUse({...use, mode: v})}/>
                <Toggle name="notch filter" value={use.notch} onChange={(v) => setUse({...use, notch: v})}/>
            </div>
            <Readout items={[
                ["closed loop", stable ? t("stable", "안정") : t("unstable", "불안정")],
                ["phase margin", when(`${(spare.phase * 180 / Math.PI).toFixed(1)}°`)],
                ["gain margin", when(Number.isFinite(spare.upper) ? spare.upper.toFixed(2) : "∞")],
                ["delay margin", when(`${spare.delay.toFixed(3)} s`)],
                [<>M<sub>S</sub></>, when(spare.peak.toFixed(2))],
                ["C(0)", `${staticGain(d).toFixed(1)} N/m`],
            ]}/>
            <Chart x={path.map((_, i) => i * SKIP * STEP)} xLabel={t("time (s)", "시간(s)")} yLabel={t("height (m)", "높이(m)")} cursor={play.frame} range={input === "step" ? [0, 2] : [0.5, 1.5]}
                   limits={[{y: 1, name: t("target", "목표")}]} series={[{name: "z", slot: 1, values: path}]}/>
            <p className="hint">{t(
                "Figure 1. The gain is always chosen so that |L| = 1 at the selected crossover. The corner frequencies can be dragged in the magnitude plot or set with the sliders. Solid: exact response. Dashed: asymptotes. In the 3D view the blue curve is L(jω) with log ω as height, and the orange curve is its projection, the Nyquist plot. Magnitudes above 1 are compressed logarithmically. The red rod is the critical point −1 and the arc is the phase margin. The multirotor follows the selected input.",
                "그림 1. Gain은 항상 선택한 crossover에서 |L| = 1이 되도록 정한다. Corner frequency는 magnitude plot에서 끌거나 slider로 바꾼다. 실선은 정확한 값, 점선은 asymptote이다. 3D 그림의 파란 곡선은 log ω를 높이로 하여 그린 L(jω)이고, 주황 곡선은 그 projection인 Nyquist plot이다. 1보다 큰 크기는 log로 압축했다. 빨간 막대는 critical point −1, 호는 phase margin이다. Multirotor는 선택한 입력에 대한 응답을 보여 준다.")}</p>
        </div>
    )
}

export default ShapingLab
