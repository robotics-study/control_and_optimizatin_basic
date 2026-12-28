import {useMemo, useState} from "react"
import * as THREE from "three"
import {dot as inner, plus, times, Vector} from "../engine/linalg"
import {frame, fromCoordinates, section, Solution, solve, Status, toCoordinates} from "../engine/sdp"
import {eigen} from "../engine/symmetric"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {arrow, dot, INK, label, paint, plate, refill, trail} from "../ui/solid"
import {M} from "../ui/math"

const TOP = 2.6             // cone을 자르는 높이
const DEGREE = Math.PI / 180

interface State {
    tilt: number
    angle: number
    found: Solution
}

const visible = (p: Vector) => p[2] <= TOP + 1e-9 && Math.hypot(p[0], p[1]) <= TOP + 1e-9

// cone의 표면과 평면이 만나는 곡선에서 높이가 TOP 이하인 부분
const curve = (tilt: number): Vector[][] => {
    const pieces: Vector[][] = [[]]
    for (let i = 0; i <= 360; i++) {
        const a = i * DEGREE
        const scale = Math.sin(tilt) * Math.cos(a) + Math.cos(tilt)
        const p = [Math.cos(a), Math.sin(a), 1].map((v) => v / scale)
        if (scale > 1e-6 && visible(p)) pieces[pieces.length - 1].push(p)
        else if (pieces[pieces.length - 1].length) pieces.push([])
    }
    return pieces
}

const build = (world: THREE.Group) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(TOP, TOP, 72, 1, true), paint(INK.blue, 0.2))
    cone.rotation.x = -Math.PI / 2
    cone.position.z = TOP / 2
    const rim = Array.from({length: 73}, (_, i) => [TOP * Math.cos(i * 5 * DEGREE), TOP * Math.sin(i * 5 * DEGREE), TOP])
    const group = new THREE.Group()
    world.add(cone, trail(rim, 0.012, INK.blue), group,
        arrow([0, 0, 0], [0, 0, TOP + 0.5], 0.012, INK.gray), label("(a + c)/√2", [0.9, 0, TOP + 0.55], 0.24),
        arrow([0, 0, 0], [TOP + 0.3, 0, 0], 0.012, INK.gray), label("(a − c)/√2", [TOP + 0.1, 0, -0.25], 0.24),
        arrow([0, 0, 0], [0, TOP + 0.3, 0], 0.012, INK.gray), label("√2 b", [0.45, TOP + 0.3, 0], 0.24))
    return {
        show: ({tilt, angle, found}: State) => {
            const {normal, along, cost} = frame(tilt, angle)
            const at = (x: Vector) => along.reduce((sum, b, i) => plus(sum, b, x[i]), normal)
            const down = along.reduce((sum, b) => plus(sum, b, -inner(b, cost)), [0, 0, 0])
            const path = found.path.map(at).filter(visible)
            const best = at(found.x)
            const dual = toCoordinates(found.z[0])
            refill(group,
                plate(normal, normal, 4.6, INK.aqua, 0.16), ...curve(tilt).map((piece) => trail(piece, 0.025, INK.aqua)),
                arrow(normal, times(down, 0.9), 0.022, INK.gray), trail(path, 0.013, INK.orange), ...path.map((p) => dot(p, 0.035, INK.orange)),
                ...(found.status === "solved" ? [
                    ...(visible(best) ? [dot(best, 0.075, INK.red)] : []),
                    arrow([0, 0, 0], times(dual, 1.2 / Math.hypot(...dual)), 0.026, INK.violet)] : []))
        },
    }
}

const show = (v: number) => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3)

const ConeLab = () => {
    const t = useTr()
    const [tilt, setTilt] = useState(20)
    const [angle, setAngle] = useState(120)
    const state = useMemo<State>(() => ({tilt: tilt * DEGREE, angle: angle * DEGREE, found: solve(section(tilt * DEGREE, angle * DEGREE))}), [tilt, angle])
    const {found} = state
    const {normal, along, cost} = frame(state.tilt, state.angle)
    const x = along.reduce((sum, b, i) => plus(sum, b, found.x[i]), normal)
    const dual = toCoordinates(found.z[0])
    const solved = found.status === "solved"
    const words: Record<Status, string> = {
        solved: t("solved", "해를 구함"), infeasible: t("infeasible", "infeasible"), unbounded: t("no lower bound", "아래로 유계가 아님"),
        stalled: t("no lower bound, no certificate found", "아래로 유계가 아니며 certificate를 찾지 못함"),
    }
    const values = (m: Vector) => eigen(fromCoordinates(m)).values.map(show).join(", ")
    return (
        <div className="lab">
            <Figure view={{from: [2.6, -7.6, 4.2], target: [0.2, 0, 1.05]}} build={build} state={state}
                    label={t("Cone of positive semidefinite 2 by 2 matrices cut by a plane", "평면으로 자른 positive semidefinite 2×2 matrix의 cone")}/>
            <div className="sliders">
                <Slider name={t("tilt of the plane", "평면의 기울기")} unit="°" value={tilt} range={[0, 75, 5]} onChange={setTilt}/>
                <Slider name={t("direction of the objective", "objective의 방향")} unit="°" value={angle} range={[0, 360, 10]} onChange={setAngle}/>
            </div>
            <Readout items={[
                [t("status", "상태"), words[found.status]],
                [t("section", "단면"), tilt < 45 ? t("ellipse", "타원") : tilt === 45 ? t("parabola", "포물선") : t("hyperbola", "쌍곡선")],
                [<M x="\operatorname{tr}(CX^\star)"/>, solved ? show(inner(cost, x)) : "−∞"],
                [<M x="y^\star"/>, solved ? show(inner(cost, normal) - inner(dual, normal)) : "–"],
                [t("eigenvalues of X", "X의 eigenvalue"), solved ? values(x) : "–"], [t("eigenvalues of Z", "Z의 eigenvalue"), solved ? values(dual) : "–"],
                [t("iterations", "반복 수"), found.gaps.length - 1],
            ]}/>
            <Chart x={found.gaps.map((_, i) => i)} log xLabel={t("iteration", "반복")} yLabel="tr(SZ)" series={[{name: "tr(SZ)", slot: 3, values: found.gaps}]}/>
            <p className="hint">{t(
                "Figure 1. The blue cone contains the positive semidefinite matrices with entries a, b, c. The green curve is the boundary of the feasible set, the section with the plane tr(AX) = 1. The gray arrow in the plane points in the direction in which tr(CX) decreases. Orange: iterates of the interior-point method. Red: the optimum X. Violet: direction of the dual solution Z, which is perpendicular to X.",
                "그림 1. 파란 cone은 성분이 a, b, c인 positive semidefinite matrix의 집합이다. 초록 곡선은 평면 tr(AX) = 1로 자른 단면, 곧 feasible set의 경계이다. 평면 위의 회색 화살표는 tr(CX)가 줄어드는 방향을 가리킨다. 주황: interior-point method의 iterate. 빨강: optimum X. 보라: X와 수직인 dual solution Z의 방향.")}</p>
        </div>
    )
}

export default ConeLab
