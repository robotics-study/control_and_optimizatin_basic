import {useDeferredValue, useMemo, useState} from "react"
import * as THREE from "three"
import {alias, Digital, growth, LOAD, Predictor, simulate, STEP, steps, transition} from "../engine/digital"
import {T, useTr} from "../i18n"
import {hover} from "../ui/altitude"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, block, floor, INK, label} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const SKIP = 4                  // 화면은 STEP보다 성기게 넘겨도 된다.
const SPAN = 20                 // 초
const [LOW, HIGH] = [-0.4, 2.6]
const NEAR = 1e-4               // 크기가 1인 eigenvalue로 볼 범위. 제곱을 20번 한 계산의 오차보다 크다.

const inside = (z: number) => Math.min(Math.max(z, LOW), HIGH)

interface Scene {
    z: number
    used: number
    loaded: boolean
}

const build = (world: THREE.Group) => {
    const drone = hover(0)
    // 제어기가 사용하는 높이
    const used = block([1.3, 1.3, 0.012], INK.orange, [0, 0, 0], 0.45)
    const load = new Arrow(0.03, INK.red)
    world.add(floor(2, 0.5, LOW), drone.group, used, load.group, label("1 m", [-1.45, 0, 1], 0.2), label("0 m", [-1.45, 0, 0], 0.2))
    return {
        show: ({z, used: height, loaded}: Scene) => {
            drone.pose(z)
            used.position.z = inside(height)
            load.set([0, 0, inside(z) - 0.1], [0, 0, loaded ? -0.6 : 0])
        },
    }
}

const DigitalLab = () => {
    const t = useTr()
    const [d, setD] = useState<Digital>({period: 0.02, delay: 0.2, resolution: 0, vibration: 0, predictor: "none", guess: 0.2})
    const [loaded, setLoaded] = useState(false)
    const run = useMemo(() => {
        const {heights, used} = simulate(d, 1, loaded ? LOAD : 0, SPAN)
        const every = Math.max(steps(d.period), 1)
        const shown = heights.filter((_, i) => i % SKIP === 0)
        return {heights: shown, used: shown.map((_, i) => used[Math.min(Math.floor(i * SKIP / every), used.length - 1)])}
    }, [d, loaded])
    // Predictor가 없으면 가정한 delay는 행렬의 크기만 키운다.
    const slow = useDeferredValue(d)
    const rate = useMemo(() => growth(transition(slow.predictor === "none" ? {...slow, guess: 0} : slow), 20), [slow])
    const play = usePlayback(run.heights, SKIP * STEP)
    const state = useMemo(() => ({z: run.heights[play.frame], used: run.used[play.frame], loaded}), [run, play.frame, loaded])
    const late = run.heights.slice(Math.floor(0.75 * SPAN / (SKIP * STEP)))
    const stable = rate < 1 - NEAR
    // Smith predictor에는 모델의 integrator가 그대로 남아 있어 크기가 1인 eigenvalue가 항상 있다.
    const verdict = stable ? t("stable", "안정") : rate < 1 + NEAR ? t("not asymptotically stable", "asymptotically stable하지 않음") : t("unstable", "불안정")
    const time = run.heights.map((_, i) => i * SKIP * STEP)
    const lowest = alias(2 * Math.PI * d.vibration, d.period) / (2 * Math.PI)
    return (
        <div className="lab">
            <Figure view={{from: [2.2, -5, 2.2], target: [0, 0, 0.95]}} build={build} state={state}
                    label={t("Multirotor and the height used by the controller", "Multirotor와 제어기가 사용하는 높이")}/>
            <Chips<Predictor> value={d.predictor} onChange={(predictor) => setD({...d, predictor})}
                   options={[["none", t("no prediction", "prediction 없음")], ["smith", "Smith predictor"], ["state", "state predictor"]]}/>
            <Player play={play} unit={`${time[play.frame].toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="sampling period h" unit="s" value={d.period} range={[0.005, 0.3, 0.005]} onChange={(period) => setD({...d, period})}/>
                <Slider name="time delay T" unit="s" value={d.delay} range={[0, 0.4, 0.005]} onChange={(delay) => setD({...d, delay})}/>
                <Slider name={t("delay assumed by the predictor", "predictor가 가정하는 delay")} unit="s" value={d.guess} range={[0, 0.4, 0.005]} onChange={(guess) => setD({...d, guess})}/>
                <Slider name="encoder resolution q" unit="mm" value={1000 * d.resolution} range={[0, 50, 1]} onChange={(q) => setD({...d, resolution: q / 1000})}/>
                <Slider name={t("sensor vibration, 20 mm", "sensor의 진동, 20 mm")} unit="Hz" value={d.vibration} range={[0, 100, 0.5]} onChange={(vibration) => setD({...d, vibration})}/>
            </div>
            <div className="row"><Toggle name={t(`constant load of ${LOAD} N`, `일정한 load ${LOAD} N`)} value={loaded} onChange={setLoaded}/></div>
            <Readout items={[
                [t("loop without quantization", "quantization이 없는 loop"), verdict],
                ["spectral radius", rate.toFixed(3)],
                ["Nyquist frequency", `${(0.5 / d.period).toFixed(1)} Hz`],
                [t("alias of the vibration", "진동의 alias"), d.vibration ? `${lowest.toFixed(1)} Hz` : "–"],
                [t("height range, last 5 s", "마지막 5 s의 높이 범위"), late.length ? `${(1000 * (Math.max(...late) - Math.min(...late))).toFixed(1)} mm` : t("run ended early", "도중에 종료")],
            ]}/>
            <Chart x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("height (m)", "높이(m)")} cursor={play.frame} range={[-0.5, 2.5]} limits={[{y: 1, name: t("target", "목표")}]} series={[
                {name: t("height used by the controller", "제어기가 사용하는 높이"), slot: 2, values: run.used}, {name: t("actual height", "실제 높이"), slot: 1, values: run.heights}]}/>
            <p className="hint"><T en={<>Figure 1. Altitude loop with K<sub>p</sub> = 6 N/m and K<sub>d</sub> = 4 N s/m that measures only the height. The multirotor starts at 0 m and the target is the green ring at 1 m. Orange plate: height used by the controller, which is the reading of the encoder or, with a predictor, the predicted height. Both are drawn within −0.4 to 2.6 m. The assumed delay has an effect only with a predictor.</>} ko={<>그림 1. 높이만 측정하는 고도 제어 loop. K<sub>p</sub> = 6 N/m, K<sub>d</sub> = 4 N s/m이다. Multirotor는 0 m에서 출발하고 목표는 1 m에 있는 초록 고리이다. 주황 판은 제어기가 사용하는 높이로, encoder의 측정값이거나 predictor가 예측한 높이이다. 둘 다 −0.4 m와 2.6 m 사이에서만 그린다. Predictor가 가정하는 delay는 predictor를 쓸 때만 영향을 준다.</>}/></p>
        </div>
    )
}

export default DigitalLab
