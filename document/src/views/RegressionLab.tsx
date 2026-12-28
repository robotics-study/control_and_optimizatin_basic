import {useMemo, useState} from "react"
import * as THREE from "three"
import {apply, norm, plus, Vector} from "../engine/linalg"
import {huber, leastSquares, penalty, ridge, svd} from "../engine/regression"
import {FRICTION, friction, Measured, SAMPLES} from "../engine/scenarios"
import {useTr} from "../i18n"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {Arrow, block, dot, floor, INK, label, pillar, Point, refill, rod, surface} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

type Method = "ls" | "ridge" | "huber"

const MIDDLE = 2                                // 실험 속도의 가운데 값(rad/s)
const HALF = 1.5                                // 그림에서 parameter 평면의 반폭
const SPAN: Vector = [2, 1]                     // (c, b)가 참값에서 벗어나는 범위
const TOP = 1.3
const [DT, PER] = [0.05, 10]                    // 한 frame의 시간과 측정 하나를 보여 주는 frame 수
const COLOR: Record<Method, string> = {ls: INK.blue, ridge: INK.aqua, huber: INK.orange}

type Cost = (x: Vector) => number

interface State {
    cost: Cost
    fits: Record<Method, Vector>
    angle: number
    torque: number
}

const place = (x: Vector): Point => x.map((v, i) => Math.min(Math.max((v - FRICTION[i]) / SPAN[i], -1), 1) * HALF)

const build = (world: THREE.Group) => {
    const [bowl, marks, arm] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    const torque = new Arrow(0.025, INK.red)
    const base = [2.7, 0, 0]
    arm.add(rod([0, 0, 0], [0, 0, -0.7], 0.035, INK.gray), dot([0, 0, -0.7], 0.11, INK.orange), rod([0, -0.08, 0], [0, 0.12, 0], 0.09, INK.blue))
    arm.position.set(base[0], -0.2, 1.1)
    world.add(floor(HALF, HALF / 4), bowl, marks, arm, torque.group,
        block([0.7, 0.6, 0.06], INK.steel, [base[0], 0.15, 0.03]), pillar([base[0], 0.2, 0], 0.07, 1.25, INK.steel),
        rod([base[0], -0.05, 1.1], [base[0], 0.3, 1.1], 0.13, INK.steel),
        label("c", [HALF + 0.2, -HALF, 0], 0.22), label("b", [-HALF, HALF + 0.2, 0], 0.22))
    let drawn: Cost | null = null
    return {
        show: ({cost, fits, angle, torque: size}: State) => {
            arm.rotation.y = angle
            torque.set([base[0] + 0.45, -0.2, 0.75], [0, 0, size * 0.35])
            if (drawn === cost) return
            drawn = cost
            const height = (x: number, y: number) => Math.min(cost([FRICTION[0] + x / HALF * SPAN[0], FRICTION[1] + y / HALF * SPAN[1]]), TOP)
            refill(bowl, surface(height, [HALF, HALF], TOP, 72, 0.7))
            const stick = (x: Vector, color: string, radius: number) => {
                const [u, v] = place(x)
                return [dot([u, v, height(u, v) + 0.03], radius, color), rod([u, v, 0], [u, v, TOP], 0.01, color)]
            }
            refill(marks, ...stick(FRICTION, INK.violet, 0.07), ...(Object.keys(COLOR) as Method[]).flatMap((m) => stick(fits[m], COLOR[m], 0.05)))
        },
    }
}

const [W, H, L, R, T, B] = [620, 240, 46, 14, 12, 38]
const [FAST, LARGE] = [4, 3]

// 측정값과 세 직선. 꺾은선 그래프와 달리 가로축의 값이 측정점마다 하나씩 있다.
const Scatter = ({data, fits, now}: {data: Measured; fits: Record<Method, Vector>; now: number}) => {
    const t = useTr()
    const px = (v: number) => L + v / FAST * (W - L - R)
    const py = (v: number) => T + (1 - Math.min(Math.max(v / LARGE, 0), 1)) * (H - T - B)
    const line = ([c, b]: Vector) => Array.from({length: 41}, (_, i) => i * FAST / 40)
        .filter((v) => c + b * v >= 0 && c + b * v <= LARGE).map((v) => `${px(v)},${py(c + b * v)}`).join(" ")
    const [speed, torque] = [t("speed (rad/s)", "속도(rad/s)"), t("friction torque (N·m)", "마찰 torque(N·m)")]
    const names: Array<[Method, 1 | 2 | 3, string]> = [["ls", 1, "least squares"], ["ridge", 3, "ridge"], ["huber", 2, "Huber"]]
    return (
        <figure className="chart alone">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${torque}, ${speed}`}>
                {[0, 1, 2, 3].map((v) => (
                    <g key={v}><line x1={L} x2={W - R} y1={py(v)} y2={py(v)} className="grid"/><text x={L - 8} y={py(v) + 4} textAnchor="end">{v}</text></g>
                ))}
                {[0, 1, 2, 3, 4].map((v) => <text key={v} x={px(v)} y={H - 20} textAnchor="middle">{v}</text>)}
                <text x={(W + L) / 2} y={H - 4} textAnchor="middle">{speed}</text>
                <line x1={px(0)} x2={px(FAST)} y1={py(FRICTION[0])} y2={py(FRICTION[0] + FAST * FRICTION[1])} className="limit"/>
                {names.map(([m, slot]) => <polyline key={m} fill="none" className={`slot${slot}`} strokeWidth="2" points={line(fits[m])}/>)}
                {data.y.map((y, i) => (
                    <circle key={i} cx={px(data.a[i][1])} cy={py(y)} r={i === now ? 6 : 3.5} fill={data.outliers.includes(i) ? INK.red : INK.gray}/>
                ))}
            </svg>
            <figcaption>
                <span>{torque}</span>
                {names.map(([m, slot, name]) => <span key={m}><i className={`slot${slot}`}/>{name}</span>)}
                <span>{t("dashed: true friction, red: outliers", "점선: 실제 마찰, 빨간 점: outlier")}</span>
            </figcaption>
        </figure>
    )
}

const RegressionLab = () => {
    const t = useTr()
    const [shown, setShown] = useState<Method>("ls")
    const [half, setHalf] = useState(0.6)
    const [count, setCount] = useState(3)
    const [weight, setWeight] = useState(0.02)
    const [limit, setLimit] = useState(0.067)
    const [seed, setSeed] = useState(1)
    const data = useMemo(() => friction(MIDDLE - half, MIDDLE + half, count, seed), [half, count, seed])
    const fits = useMemo(() => ({ls: leastSquares(data.a, data.y), ridge: ridge(data.a, data.y, weight), huber: huber(data.a, data.y, limit).x}), [data, weight, limit])
    const cost = useMemo((): Cost => {
        const residual = (x: Vector) => plus(apply(data.a, x), data.y, -1)
        const total: Record<Method, Cost> = {
            ls: (x) => norm(residual(x)) ** 2, ridge: (x) => norm(residual(x)) ** 2 + weight * norm(x) ** 2,
            huber: (x) => 2 * penalty(residual(x), limit),
        }
        return (x) => Math.sqrt(total[shown](x) / SAMPLES)
    }, [data, weight, limit, shown])
    const turning = useMemo(() => {
        let angle = 0
        return Array.from({length: SAMPLES * PER}, (_, i) => {
            angle += data.a[Math.floor(i / PER)][1] * DT
            return angle
        })
    }, [data])
    const play = usePlayback(turning, DT)
    const now = Math.floor(play.frame / PER)
    const state = useMemo(() => ({cost, fits, angle: turning[play.frame], torque: data.y[now]}), [cost, fits, turning, data, play.frame, now])
    const sizes = svd(data.a).sizes
    const show = (x: Vector) => `(${x.map((v) => v.toFixed(3)).join(", ")})`
    return (
        <div className="lab">
            <Chips<Method> value={shown} options={[["ls", "least squares"], ["ridge", "ridge"], ["huber", "Huber"]]} onChange={setShown}/>
            <Figure view={{from: [2.6, -5.6, 3.6], target: [0.9, 0, 0.4]}} build={build} state={state}
                    label={t("Cost over the two friction parameters, and the joint of the experiment", "두 마찰 parameter에 대한 비용과 실험에 쓴 관절")}/>
            <Player play={play} unit={`${data.a[now][1].toFixed(2)} rad/s`}/>
            <div className="sliders">
                <Slider name={t("speeds 2 ± Δ, Δ", "속도 2 ± Δ의 Δ")} unit="rad/s" value={half} range={[0.05, 1.8, 0.05]} onChange={setHalf}/>
                <Slider name={t("outliers", "outlier 수")} value={count} range={[0, 10, 1]} onChange={setCount}/>
                <Slider name={t("ridge weight λ", "ridge 가중치 λ")} value={weight} range={[0, 1, 0.01]} onChange={setWeight}/>
                <Slider name={t("Huber threshold M", "Huber threshold M")} unit="N·m" value={limit} range={[0.01, 1, 0.001]} onChange={setLimit}/>
                <Slider name={t("noise sample", "noise 표본 번호")} value={seed} range={[1, 30, 1]} onChange={setSeed}/>
            </div>
            <Readout items={[
                [t("true (c, b)", "실제 (c, b)"), show(FRICTION)], ["least squares", show(fits.ls)], ["ridge", show(fits.ridge)], ["Huber", show(fits.huber)],
                ["κ(A)", (sizes[0] / sizes[1]).toFixed(1)],
            ]}/>
            <Scatter data={data} fits={fits} now={now}/>
            <p className="hint">{t(
                "Figure 1. The surface is the root of the mean cost of the selected method over Coulomb friction c (±2 N·m around the true value) and viscous friction b (±1 N·m·s/rad), clipped at the top. Violet: true parameters. Blue, aqua and orange: least squares, ridge and Huber estimates, held at the border when they lie outside. The joint on the right repeats the 24 measurements, and the red arrow is the measured torque.",
                "그림 1. 곡면은 선택한 방법의 평균 비용에 제곱근을 취한 값이며 위쪽을 잘랐다. 가로축은 Coulomb friction c(실제 값 ±2 N·m)와 viscous friction b(실제 값 ±1 N·m·s/rad)이다. 보라색은 실제 parameter, 파랑, 청록, 주황은 각각 least squares, ridge, Huber의 추정값이며 범위를 벗어나면 가장자리에 표시한다. 오른쪽 관절은 측정 24회를 차례로 재현하고, 빨간 화살표는 측정한 torque이다.")}</p>
        </div>
    )
}

export default RegressionLab
