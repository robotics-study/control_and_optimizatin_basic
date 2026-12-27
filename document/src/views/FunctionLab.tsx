import {useMemo, useState} from "react"
import * as THREE from "three"
import {doubleWell, Fn, jensenGap, logSumExp, quadratic, smoothNorm, tangent} from "../engine/functions"
import {plus, times, Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import {Chips, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {dot, floor, INK, plate, refill, rod, surface} from "../ui/solid"

export type Name = "quadratic" | "logSumExp" | "smoothNorm" | "doubleWell"

export const FUNCTIONS: Record<Name, Fn> = {quadratic: quadratic(2), logSumExp, smoothNorm, doubleWell}
const HALF = 2.4
const TALL = 0.55           // 그림에서 함숫값 1의 높이
const TOP = 5

// 2x2 대칭 행렬의 작은 eigenvalue
const smallest = ([[a, b], [, d]]: number[][]) => (a + d) / 2 - Math.sqrt(((a - d) / 2) ** 2 + b * b)

interface State {
    name: Name
    x: Vector
    y: Vector
    theta: number
}

const build = (world: THREE.Group) => {
    const [graph, marks] = [new THREE.Group(), new THREE.Group()]
    world.add(floor(HALF, 0.6, -0.4), graph, marks)
    let drawn = ""
    return {
        show: ({name, x, y, theta}: State) => {
            const f = FUNCTIONS[name]
            if (drawn !== name) refill(graph, surface((a, b) => f.value([a, b]) * TALL, [HALF, HALF], TOP * TALL, 56, 0.55))
            drawn = name
            const on = (p: Vector, height = f.value(p)) => [...p, height * TALL]
            const g = f.gradient(x)
            const middle = plus(times(x, theta), y, 1 - theta)
            const chord = theta * f.value(x) + (1 - theta) * f.value(y)
            refill(marks,
                plate(on(x), [-g[0] * TALL, -g[1] * TALL, 1], 2.6, INK.violet, 0.35),
                dot(on(x), 0.07, INK.orange), dot(on(y), 0.07, INK.aqua), rod(on(x), on(y), 0.018, INK.aqua),
                rod(on(y), on(y, tangent(f, x, y)), 0.014, INK.violet), dot(on(y, tangent(f, x, y)), 0.045, INK.violet),
                rod(on(middle), on(middle, chord), 0.014, INK.red), dot(on(middle), 0.045, INK.red))
        },
    }
}

const FunctionLab = () => {
    const t = useTr()
    const [state, setState] = useState<State>({name: "logSumExp", x: [0.8, 0.6], y: [-1.2, -0.9], theta: 0.5})
    const {name, x, y, theta} = state
    const f = FUNCTIONS[name]
    const read = useMemo(() => ({
        below: f.value(y) - tangent(f, x, y), gap: jensenGap(f, x, y, theta), eigenvalue: smallest(f.hessian(x)),
    }), [f, x, y, theta])
    const change = (key: "x" | "y", i: number) => (v: number) => setState({...state, [key]: state[key].map((e, j) => (i === j ? v : e))})
    return (
        <div className="lab">
            <Chips value={name} onChange={(k) => setState({...state, name: k})} options={[
                ["logSumExp", "log-sum-exp"], ["quadratic", "quadratic"], ["smoothNorm", "√(1+‖x‖²)"], ["doubleWell", t("double well (not convex)", "double well(convex 아님)")]]}/>
            <Figure view={{from: [3.4, -5.6, 5.4], target: [0, 0, 0.8]}} build={build} state={state}
                    label={t("Graph of the function with a tangent plane and a chord", "함수의 그래프와 tangent plane, chord")}/>
            <div className="sliders">
                <Slider name="x₁" value={x[0]} range={[-2, 2, 0.05]} onChange={change("x", 0)}/>
                <Slider name="x₂" value={x[1]} range={[-2, 2, 0.05]} onChange={change("x", 1)}/>
                <Slider name="y₁" value={y[0]} range={[-2, 2, 0.05]} onChange={change("y", 0)}/>
                <Slider name="y₂" value={y[1]} range={[-2, 2, 0.05]} onChange={change("y", 1)}/>
                <Slider name="θ" value={theta} range={[0, 1, 0.05]} onChange={(v) => setState({...state, theta: v})}/>
            </div>
            <Readout items={[
                [t("f(y) − tangent plane", "f(y) − tangent plane"), read.below.toFixed(3)],
                [t("chord − f", "chord − f"), read.gap.toFixed(3)],
                [t("smallest eigenvalue of ∇²f(x)", "∇²f(x)의 최소 eigenvalue"), read.eigenvalue.toFixed(3)],
            ]}/>
            <p className="hint">{t(
                "Figure 1. Orange: x. Green: y and the chord. Violet: the tangent plane at x and its value at y. Red: the vertical gap between chord and graph. For a convex function all three numbers are nonnegative everywhere.",
                "그림 1. 주황: x. 초록: y와 chord. 보라: x에서의 tangent plane과 y에서의 그 값. 빨강: chord와 그래프의 수직 간격. Convex function에서는 세 값이 어디서나 0 이상이다.")}</p>
        </div>
    )
}

export default FunctionLab
