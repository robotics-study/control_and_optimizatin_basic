import {useDeferredValue, useMemo, useState} from "react"
import * as THREE from "three"
import {allStable, complementary, Design, FASTEST, Family, loop, NOMINAL, Plant, radius, respond, sensitivity, stable, STEP, tracking} from "../engine/uncertainty"
import {useTr} from "../i18n"
import {FRAME, hover, seconds, thin} from "../ui/altitude"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {BAND, height, squeeze} from "../ui/nyquist"
import {floor, INK, label, lines, Point, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const SPAN = 8                                              // 초
const RINGS = BAND.filter((w, i) => w >= 0.8 && w <= 30 && i % 3 === 0)
const TURN = Array.from({length: 49}, (_, i) => 2 * Math.PI * i / 48)

interface Scene {
    d: Design
    f: Family
    p: Plant
    z: number
}

const build = (world: THREE.Group) => {
    const curves = new THREE.Group()
    const drone = hover(2.9)
    const top = height(100)
    world.add(floor(2, 0.5), rod([-1, 0, 0], [-1, 0, top], 0.022, INK.red), label("−1", [-1, 0, top + 0.18], 0.24), label("Re", [1.6, 0, 0], 0.2), label("Im", [0, 2.2, 0], 0.2), curves, drone.group)
    let drawn: Array<Design | Family | Plant> = []
    return {
        show: ({d, f, p, z}: Scene) => {
            drone.pose(z)
            if (drawn[0] === d && drawn[1] === f && drawn[2] === p) return
            drawn = [d, f, p]
            const rings = RINGS.map((w) => {
                const [re, im] = loop(d, NOMINAL, w)
                const size = radius(f, w) * Math.hypot(re, im)
                // Disc가 −1을 포함하면 그 주파수에서 norm 조건이 깨진다.
                const covers = Math.hypot(1 + re, im) <= size
                const points = TURN.map((a) => squeeze([re + size * Math.cos(a), im + size * Math.sin(a)], height(w)))
                const pairs: Point[] = points.slice(1).flatMap((point, i) => [points[i], point])
                return lines(pairs, covers ? INK.red : INK.aqua, covers ? 0.95 : 0.6)
            })
            const curve = (q: Plant) => BAND.map((w) => squeeze(loop(d, q, w), height(w)))
            refill(curves, trail(curve(NOMINAL), 0.02, INK.blue), trail(curve(p), 0.02, INK.orange), ...rings)
        },
    }
}

const UncertaintyLab = () => {
    const t = useTr()
    const [d, setD] = useState<Design>({kp: 6, kd: 4, delay: 0.15})
    const [f, setF] = useState<Family>({spread: 0.3, slowest: 0.1})
    const [mass, setMass] = useState(0.8)
    const [lag, setLag] = useState(0.1)
    const [band, setBand] = useState(0.8)
    const p = useMemo((): Plant => ({gain: 1 / mass, lag}), [mass, lag])
    // 곡선 계산이 slider의 움직임을 막지 않게 한다.
    const [slowD, slowF] = [useDeferredValue(d), useDeferredValue(f)]
    const curves = useMemo(() => {
        const track = BAND.map((w) => radius(slowF, w) * complementary(slowD, w))
        return {track, both: BAND.map((w, i) => tracking(band, w) * sensitivity(slowD, NOMINAL, w) + track[i])}
    }, [slowD, slowF, band])
    const all = useMemo(() => allStable(slowD, slowF), [slowD, slowF])
    const paths = useMemo(() => {
        const [nominal, actual] = [NOMINAL, p].map((q) => thin(respond(slowD, q, SPAN)))
        const pad = (values: number[]) => Array.from({length: Math.round(SPAN / (FRAME * STEP)) + 1}, (_, i) => values[Math.min(i, values.length - 1)])
        return {nominal: pad(nominal), actual: pad(actual)}
    }, [slowD, p])
    const play = usePlayback(paths.actual, seconds(1))
    const state = useMemo(() => ({d: slowD, f: slowF, p, z: paths.actual[play.frame]}), [slowD, slowF, p, paths, play.frame])
    const [bound, performance] = [Math.max(...curves.track), Math.max(...curves.both)]
    const member = Math.abs(p.gain - 1) <= f.spread && lag >= FASTEST && lag <= f.slowest
    const yes = (v: boolean) => (v ? t("stable", "안정") : t("unstable", "불안정"))
    const axis = BAND.map((w) => Math.log10(w / BAND[0]))
    return (
        <div className="lab">
            <Figure view={{from: [1.3, -5.6, 3.6], target: [0.85, 0, 1]}} build={build} state={state}
                    label={t("Nyquist curve with the disc of the uncertain plant at each frequency", "주파수마다 plant의 불확실성을 disc로 나타낸 Nyquist 곡선")}/>
            <Player play={play} unit={`${seconds(play.frame).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name="Kₚ" unit="N/m" value={d.kp} range={[0.5, 20, 0.5]} onChange={(kp) => setD({...d, kp})}/>
                <Slider name={<>K<sub>d</sub></>} unit="N s/m" value={d.kd} range={[0.5, 12, 0.25]} onChange={(kd) => setD({...d, kd})}/>
                <Slider name="time delay T" unit="s" value={d.delay} range={[0, 0.3, 0.005]} onChange={(delay) => setD({...d, delay})}/>
                <Slider name={t("spread of 1/m", "1/m의 변동 폭")} value={f.spread} range={[0, 0.8, 0.05]} onChange={(spread) => setF({...f, spread})}/>
                <Slider name={t("largest motor lag", "가장 큰 motor lag")} unit="s" value={f.slowest} range={[0.05, 0.4, 0.01]} onChange={(slowest) => setF({...f, slowest})}/>
                <Slider name={t("performance bandwidth", "성능 가중치의 bandwidth")} unit="rad/s" value={band} range={[0.1, 3, 0.1]} onChange={setBand}/>
                <Slider name={t("actual mass", "실제 질량")} unit="kg" value={mass} range={[0.5, 5, 0.05]} onChange={setMass}/>
                <Slider name={t("actual motor lag", "실제 motor lag")} unit="s" value={lag} range={[0.02, 0.4, 0.01]} onChange={setLag}/>
            </div>
            <Readout items={[
                ["max |W T|", bound.toFixed(2)],
                [t("small-gain condition", "small-gain 조건"), bound < 1 ? t("satisfied", "만족") : t("violated", "불만족")],
                [t("exact test, whole family", "정확한 판정, family 전체"), all ? yes(true) : t("not all stable", "일부 불안정")],
                [t("robust performance value", "robust performance 값"), performance.toFixed(2)],
                [t("actual plant", "실제 plant"), `${yes(stable(slowD, p))}${member ? "" : t(", outside the family", ", family 밖")}`],
            ]}/>
            <div className="charts">
                <Chart compact x={axis} xLabel={`log₁₀(ω / ${BAND[0].toFixed(1)} rad/s)`} yLabel={t("weighted size", "가중한 크기")} log range={[-2, 2]} limits={[{y: 1, name: "1"}]} series={[
                    {name: "|W T|", slot: 2, values: curves.track}, {name: "|Wₚ S| + |W T|", slot: 3, values: curves.both}]}/>
                <Chart compact x={paths.actual.map((_, i) => seconds(i))} xLabel={t("time (s)", "시간(s)")} yLabel={t("height (m)", "높이(m)")} cursor={play.frame} range={[-1, 3]} limits={[{y: 1, name: t("target", "목표")}]} series={[
                    {name: "nominal plant", slot: 1, values: paths.nominal}, {name: t("actual plant", "실제 plant"), slot: 2, values: paths.actual}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Blue: nominal loop L₀(jω) with log ω as height. Orange: loop with the actual mass and motor lag, which the multirotor flies. Each ring bounds the disc that contains L(jω) for every plant of the family at that frequency. Magnitudes above one are compressed logarithmically, so large discs appear deformed. A ring is red if its disc contains the critical point −1, the red rod.",
                "그림 1. 파랑: log ω를 높이로 하여 그린 nominal loop L₀(jω). 주황: 실제 질량과 motor lag를 쓴 loop이며, multirotor가 이 loop로 비행한다. 고리는 disc의 경계이고, family에 속한 모든 plant의 L(jω)가 그 주파수에서 disc 안에 있다. 1보다 큰 크기는 log로 압축했으므로 큰 disc는 모양이 변형되어 보인다. Disc가 critical point −1(빨간 막대)을 포함하면 고리를 빨간색으로 그린다.")}</p>
        </div>
    )
}

export default UncertaintyLab
