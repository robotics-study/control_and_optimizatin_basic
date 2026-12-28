import {useMemo, useState} from "react"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Readout, Slider} from "../ui/controls"

type Kind = "convex" | "nonconvex"

interface Case {
    from: number                        // f₁이 갖는 값의 범위
    to: number
    curve: (u: number) => number        // f₁(x) = u인 x에서의 f₀(x)
    primal: number
    best: number                        // dual optimal value
    range: [number, number]
}

const CASES: Record<Kind, Case> = {
    convex: {from: -1, to: 1, curve: (u) => (1 - u) ** 2, primal: 1, best: 1, range: [-1, 4]},
    nonconvex: {from: -0.5, to: 0.5, curve: (u) => -((u + 0.5) ** 2), primal: -0.25, best: -0.5, range: [-1.5, 0.5]},
}
const SAMPLES = 80

// 집합 {(f₁(x), f₀(x))}와, 기울기가 −λ인 supporting line. 선이 세로축과 만나는 높이가 g(λ)이다.
const DualGeometry = () => {
    const t = useTr()
    const [kind, setKind] = useState<Kind>("convex")
    const [lambda, setLambda] = useState(1)
    const {from, to, curve, primal, best, range} = CASES[kind]
    const u = useMemo(() => Array.from({length: SAMPLES + 1}, (_, i) => from + (to - from) * i / SAMPLES), [from, to])
    const values = u.map(curve)
    const dual = Math.min(...u.map((v, i) => lambda * v + values[i]))
    return (
        <div className="lab">
            <Chips value={kind} onChange={setKind} options={[["convex", "f₀ = x², f₁ = 1 − x"], ["nonconvex", "f₀ = −x², f₁ = x − ½"]]}/>
            <Slider name="λ" value={lambda} range={[0, 4, 0.1]} onChange={setLambda}/>
            <Chart x={u} start={from} range={range} xLabel="u = f₁(x)" yLabel="f₀(x)" limits={[{y: primal, name: "p*"}]} series={[
                {name: "(f₁(x), f₀(x))", slot: 1, values},
                {name: "g(λ) − λu", slot: 2, values: u.map((v) => dual - lambda * v).map((v) => (v >= range[0] && v <= range[1] ? v : NaN))}]}/>
            <Readout items={[["g(λ)", dual.toFixed(3)], ["d*", best.toFixed(3)], ["p*", primal.toFixed(3)], ["p* − g(λ)", (primal - dual).toFixed(3)]]}/>
            <p className="hint">{t(
                "Figure 1. The curve shows the pairs of constraint and objective for all x of the domain. Points with u ≤ 0 are feasible, and p* is the smallest height among them. The second line has the slope −λ and supports the set from below. Its height at u = 0 is g(λ).",
                "그림 1. 정의역의 모든 x에 대해 제약과 objective function의 값을 짝지은 점. u ≤ 0인 점이 feasible이고, 그 가운데 가장 낮은 높이가 p*이다. 두 번째 선은 기울기가 −λ이고 집합을 아래에서 받치며, u = 0에서의 높이가 g(λ)이다.")}</p>
        </div>
    )
}

export default DualGeometry
