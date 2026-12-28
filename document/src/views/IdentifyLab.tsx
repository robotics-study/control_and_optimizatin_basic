import {useDeferredValue, useMemo, useState} from "react"
import * as THREE from "three"
import {apply, norm, plus, Vector} from "../engine/linalg"
import {arx, balances, conditioning, exactModel, GUESS, modelGain, PERIOD, physicalGain, Probe, probe, regressors, run, Run} from "../engine/sysid"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const [RECORD, TRIAL] = [400, 160]          // 실험과 시험의 sample 수
const TRACK = 1.8                           // 그림에 그리는 레일의 반길이(m)
const FRAMES = Array.from({length: TRIAL + 1}, (_, k) => k * PERIOD)
const FIRST = physicalGain(GUESS)
const EXACT = exactModel()

interface State {
    experiment: Run
    trial: Run | null
    now: number
}

const build = (world: THREE.Group) => {
    const [first, second] = [new CartPole(INK.orange, 0.45), new CartPole(INK.blue, -0.45)]
    world.add(floor(TRACK, 0.3), rail(TRACK, 0.45), rail(TRACK, -0.45), first.group, second.group)
    const pose = (cart: CartPole, {xs, u}: Run, now: number) => {
        const [p, ...rest] = xs[Math.min(now, xs.length - 1)]
        cart.pose([Math.min(Math.max(p, -TRACK), TRACK), ...rest], u[now] ?? 0)
    }
    return {
        show: ({experiment, trial, now}: State) => {
            pose(first, experiment, now)
            second.group.visible = trial !== null
            if (trial) pose(second, trial, now)
        },
    }
}

const identify = (data: Run) => {
    // 열이 종속이면 해가 하나로 정해지지 않고, 추정한 모델이 stabilizable이 아니면 LQR gain이 없다.
    try {
        const model = arx(data.y, data.u, 2, 2)
        return {model, gain: modelGain(model)}
    } catch {
        return null
    }
}

// 각도에 대한 one-step prediction error의 RMS(mrad)
const misfit = (model: number[][], {y, u}: Run) => {
    const {rows, after} = regressors(y, u, 2, 2)
    return 1000 * norm(plus(apply(rows, model[1]), after.map((v) => v[1]), -1)) / Math.sqrt(rows.length)
}

const IdentifyLab = () => {
    const t = useTr()
    const [kind, setKind] = useState<Probe>("one")
    const [size, setSize] = useState(0.35)
    const [noise, setNoise] = useState(3)
    const [start, setStart] = useState(0.15)
    const [seed, setSeed] = useState(1)
    const settings = useDeferredValue(useMemo(() => ({kind, size, noise, seed}), [kind, size, noise, seed]))
    const found = useMemo(() => {
        const record = (k: Probe, rms: number, s: number) => run(FIRST, probe(k, rms, RECORD), settings.noise, 0, s)
        const experiment = record(settings.kind, settings.size, settings.seed)
        const result = identify(experiment)
        const fits: Vector = result ? [misfit(result.model, experiment), misfit(result.model, record("five", 1.4, 77))] : []
        return {experiment, result, fits, sizes: conditioning(experiment)}
    }, [settings])
    const trial = useMemo(
        () => found.result && run(found.result.gain, new Array<number>(TRIAL).fill(0), settings.noise, start, 99), [found, settings, start])
    const play = usePlayback(FRAMES, PERIOD)
    const state = useMemo(() => ({experiment: found.experiment, trial, now: play.frame}), [found, trial, play.frame])
    const {result, fits, sizes} = found
    const relative = sizes.map((s) => Math.max(s / (sizes[0] || 1), 1e-6))
    const outcome = trial === null ? t("no controller", "제어기 없음") : balances(trial, TRIAL) ? t("balanced", "균형 유지")
        : trial.u.length < TRIAL ? t(`falls at ${(trial.u.length * PERIOD).toFixed(2)} s`, `${(trial.u.length * PERIOD).toFixed(2)} s에 넘어짐`) : t("not settled", "수렴하지 않음")
    const names = ["θₖ", "θₖ₋₁", "uₖ", "uₖ₋₁"]
    const angle = (row: Vector) => [row[1], row[3], row[4], row[5]].map((v, i) => v.toFixed(i < 2 ? 3 : 5).replace("-", "−"))
    return (
        <div className="lab">
            <Chips<Probe> value={kind} onChange={setKind} options={[
                ["none", t("no probing force", "probe 없음")], ["one", t("one sinusoid", "sinusoid 1개")], ["five", t("five sinusoids", "sinusoid 5개")]]}/>
            <Figure view={{from: [1.9, -4.4, 2.2], target: [0, 0, 0.25]}} build={build} state={state}
                    label={t("Experiment with a probing force, and the controller designed from the identified model", "힘을 더해 가진하는 실험과 identification한 모델로 설계한 제어기")}/>
            <Player play={play} unit={`${FRAMES[play.frame].toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("RMS of the probing force", "가진력의 RMS")} unit="N" value={size} range={[0.05, 3, 0.05]} onChange={setSize}/>
                <Slider name={t("measurement noise, factor", "measurement noise의 배수")} value={noise} range={[0, 10, 0.5]} onChange={setNoise}/>
                <Slider name={t("start θ₀ of the test", "시험의 시작 θ₀")} unit="rad" value={start} range={[-0.4, 0.4, 0.05]} onChange={setStart}/>
                <Slider name={t("noise sample", "noise 표본 번호")} value={seed} range={[1, 30, 1]} onChange={setSeed}/>
            </div>
            <Readout items={[
                ["σ₁/σ₆", relative[5] <= 1e-6 ? "∞" : (1 / relative[5]).toFixed(0)],
                [t("prediction error, own data", "예측 오차, 추정에 쓴 자료"), result ? `${fits[0].toFixed(2)} mrad` : "–"],
                [t("prediction error, new data", "예측 오차, 새 자료"), result ? `${fits[1].toFixed(2)} mrad` : "–"],
                [t("test", "시험"), outcome],
            ]}/>
            <table>
                <thead><tr><th>{t("coefficient in θₖ₊₁", "θₖ₊₁의 계수")}</th>{names.map((n) => <th key={n}>{n}</th>)}</tr></thead>
                <tbody>
                    <tr><th>{t("exact", "정확한 값")}</th>{angle(EXACT[1]).map((v, i) => <td key={i}>{v}</td>)}</tr>
                    <tr><th>{t("identified", "추정값")}</th>{result ? angle(result.model[1]).map((v, i) => <td key={i}>{v}</td>) : <td colSpan={4}>{t("not unique", "유일하지 않음")}</td>}</tr>
                </tbody>
            </table>
            <div className="charts">
                <Chart compact x={FRAMES} xLabel={t("time (s)", "시간(s)")} yLabel={t("angle (rad)", "각도(rad)")} cursor={play.frame} range={[-0.5, 0.5]} series={[
                    {name: t("experiment", "실험"), slot: 2, values: found.experiment.xs.slice(0, TRIAL + 1).map((x) => x[1])},
                    {name: t("test", "시험"), slot: 1, values: trial ? trial.xs.map((x) => x[1]) : []}]}/>
                <Chart compact x={relative.map((_, i) => i + 1)} start={1} log range={[-6, 0]} xLabel="i" yLabel="σᵢ/σ₁" series={[
                    {name: t("regressor", "regressor"), slot: 1, values: relative}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Rear, orange: experiment of 20 s, of which the first 8 s are shown. A controller designed for wrong masses balances the pole while the probing force is added. Front, blue: test without probing force. The controller is an LQR designed only from the identified ARX model. Noise factor 1 means 0.1 mm and 0.2 mrad. New data: five sinusoids with 1.4 N RMS. σᵢ are the singular values of the regressor with columns of unit length. A cart beyond the drawn rail of 3.6 m is shown at its end.",
                "그림 1. 뒤쪽의 주황색은 20 s 길이의 실험이며 처음 8 s를 보여 준다. 틀린 질량으로 설계한 제어기가 균형을 잡는 동안 가진력을 더한다. 앞쪽의 파란색은 가진력이 없는 시험이다. 제어기는 identification한 ARX 모델만으로 설계한 LQR이다. Noise의 배수 1은 0.1 mm와 0.2 mrad를 뜻한다. 새 자료는 RMS가 1.4 N인 sinusoid 5개로 얻었다. σᵢ는 열의 길이를 1로 맞춘 regressor의 singular value이다. 레일은 3.6 m로 그렸으며, 이를 벗어난 카트는 끝에 표시한다.")}</p>
        </div>
    )
}

export default IdentifyLab
