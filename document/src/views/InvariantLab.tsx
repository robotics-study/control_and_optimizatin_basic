import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, dot, INK, label, paint, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {useWorker} from "../ui/useWorker"
import type {Reply, Request} from "./invariant.worker"

const [HALF, TALL] = [1.6, 1.9]          // 상태 평면의 반폭과 X_N이 놓이는 높이
const FRONT = -2.3                       // 로봇이 놓이는 y 자리
type System = Request["system"]

// 그림 좌표로 옮길 때 쓰는 상태의 범위와 슬라이더의 범위
const SYSTEMS: Record<System, {low: Vector; high: Vector; dt: number; limits: [number, number, number]; first: Request}> = {
    cart: {low: [-2, -1.5], high: [0.05, 1.5], dt: 0.2, limits: [0.4, 2, 0.1], first: {system: "cart", steps: 9, limit: 1, held: true, start: [-1.5, 0]}},
    pendulum: {low: [-0.6, -2], high: [0.6, 2], dt: 0.1, limits: [1, 5, 0.5], first: {system: "pendulum", steps: 5, limit: 3, held: true, start: [0.4, -0.6]}},
}

const spawn = () => new Worker(new URL("./invariant.worker.ts", import.meta.url), {type: "module"})

interface State {
    reply: Reply | null
    now: number
}

const flat = (points: Vector[], color: string, opacity: number) => {
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))), paint(color, opacity))
    mesh.position.z = points[0][2]
    return mesh
}

const robot = (system: System, x: Vector, place: (x: Vector, z: number) => Vector, color: string): THREE.Object3D[] => {
    if (system === "cart") {
        const [p] = place(x, 0)
        const [end] = place([0.05, 0], 0)
        const [goal] = place([0, 0], 0)
        return [
            block([2 * HALF + 0.3, 0.1, 0.05], INK.steel, [0, FRONT, 0.02]), block([0.06, 0.4, 0.42], INK.red, [end + 0.19, FRONT, 0.2]),
            block([0.3, 0.26, 0.18], color, [p, FRONT, 0.15]), rod([goal, FRONT - 0.2, 0.01], [goal, FRONT + 0.2, 0.01], 0.012, INK.aqua),
        ]
    }
    const tip = [Math.sin(x[0]), FRONT, 0.25 + Math.cos(x[0])]
    return [block([0.4, 0.3, 0.25], INK.steel, [0, FRONT, 0.1]), rod([0, FRONT, 0.25], tip, 0.025, INK.gray), dot(tip, 0.1, color)]
}

const build = (world: THREE.Group) => {
    const [layers, marks, names] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    world.add(layers, marks, names)
    let drawn: Reply | null = null
    return {
        show: ({reply, now}: State) => {
            if (!reply) return
            const {request: {system, steps}, sets, xs, plans, target} = reply
            const {low, high} = SYSTEMS[system]
            const place = (x: Vector, z: number) => [...x.map((v, i) => HALF * (2 * (v - low[i]) / (high[i] - low[i]) - 1)), z]
            const height = (j: number) => TALL * j / steps
            const ring = (points: Vector[], z: number, radius: number, color: string) => {
                const placed = points.map((v) => place(v, z))
                return trail([...placed, placed[0]], radius, color)
            }
            if (drawn !== reply) {
                refill(layers, ...sets.flatMap((set, j) => [
                    flat(set.map((v) => place(v, height(j))), INK.blue, j === steps ? 0.22 : 0.07), ring(set, height(j), j === steps ? 0.016 : 0.007, INK.blue),
                ]), ring(target, 0, 0.018, INK.aqua), ring([low, [high[0], low[1]], high, [low[0], high[1]]], 0, 0.008, INK.gray))
                refill(names, label(system === "cart" ? "p" : "θ", [HALF + 0.25, -HALF, 0], 0.26), label(system === "cart" ? "v" : "ω", [-HALF - 0.2, HALF + 0.15, 0], 0.26),
                    label("j = 0", [HALF + 0.4, HALF, 0], 0.24), label(`j = ${steps}`, [HALF + 0.4, HALF, TALL], 0.24))
                drawn = reply
            }
            const x = xs[now]
            const plan = plans[now]
            const color = plan ? INK.orange : INK.red
            const inside = x.every((v, i) => v >= low[i] - 0.05 && v <= high[i] + 0.05)
            refill(marks, trail(xs.slice(0, now + 1).map((v) => place(v, TALL)), 0.016, INK.orange), ...(inside ? [dot(place(x, TALL), 0.06, color)] : []),
                ...(plan ? [trail(plan.states.map((v, k) => place(v, height(steps - k))), 0.012, INK.violet), ...plan.states.slice(1).map((v, k) => dot(place(v, height(steps - k - 1)), 0.032, INK.violet))] : []),
                ...robot(system, x, place, color))
        },
    }
}

const InvariantLab = () => {
    const t = useTr()
    const [request, setRequest] = useState(SYSTEMS.cart.first)
    const {reply, error} = useWorker<Request, Reply>(spawn, request)
    const none = useMemo(() => [request.start], [request.start])
    const play = usePlayback(reply?.xs ?? none, SYSTEMS[request.system].dt)
    const now = Math.min(play.frame, reply ? reply.xs.length - 1 : 0)
    const state = useMemo(() => ({reply, now}), [reply, now])
    const {system, start} = request
    const {low, high, limits} = SYSTEMS[system]
    const set = (change: Partial<Request>) => setRequest({...request, ...change})
    const isCart = system === "cart"
    const shown = reply?.request ?? request
    const {dt} = SYSTEMS[shown.system]
    const count = reply?.plans.length ?? 0
    const time = Array.from({length: count}, (_, k) => k * dt)
    const lost = reply !== null && count < reply.xs.length && reply.xs.length <= 40
    return (
        <div className="lab">
            <Chips value={system} onChange={(k) => setRequest(SYSTEMS[k].first)} options={[["cart", t("mass on a track", "track 위의 질량")], ["pendulum", "pendulum"]]}/>
            <Figure view={{from: [3.5, -6.6, 4.3], target: [0, -0.3, 0.7]}} build={build} state={state}
                    label={t("Feasible sets stacked over the state plane, with the predicted and the closed-loop trajectory", "state plane 위에 쌓은 feasible set과 예측 trajectory, closed loop의 trajectory")}/>
            <Player play={play} unit={`${(now * dt).toFixed(1)} s`}/>
            <Toggle name={t("terminal set", "terminal set")} value={request.held} onChange={(held) => set({held})}/>
            <div className="sliders">
                <Slider name="horizon N" value={request.steps} range={[1, 12, 1]} onChange={(steps) => set({steps})}/>
                <Slider name={isCart ? t("force limit", "force 제한") : t("torque limit", "torque 제한")} unit={isCart ? "N" : "N·m"} value={request.limit} range={limits} onChange={(limit) => set({limit})}/>
                <Slider name={isCart ? t("start position", "시작 위치") : t("start angle", "시작 각도")} unit={isCart ? "m" : "rad"} value={start[0]} range={[low[0], high[0], 0.05]} onChange={(v) => set({start: [v, start[1]]})}/>
                <Slider name={isCart ? t("start velocity", "시작 속도") : t("start angular rate", "시작 각속도")} unit={isCart ? "m/s" : "rad/s"} value={start[1]} range={[low[1], high[1], 0.1]} onChange={(v) => set({start: [start[0], v]})}/>
            </div>
            {error && <p role="alert">{error}</p>}
            {reply && <Readout items={[
                [t("result", "결과"), !lost ? t("feasible at every step", "모든 step에서 feasible") : count === 0 ? t("start outside the feasible set", "시작 상태가 feasible set 밖에 있음")
                    : t(`infeasible at step ${count}`, `step ${count}에서 infeasible`)],
                [t("optimal cost", "optimal cost"), reply.plans[now]?.cost.toFixed(3) ?? "–"],
                [t("input", "입력"), reply.plans[now] ? `${reply.plans[now].inputs[0][0].toFixed(2)} ${isCart ? "N" : "N·m"}` : "–"],
                [t("state", "상태"), reply.xs[now].map((v) => v.toFixed(2)).join(", ")],
            ]}/>}
            {reply && count > 1 && <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("cost", "cost")} cursor={Math.min(now, count - 1)} series={[
                    {name: t("optimal cost", "optimal cost"), slot: 2, values: reply.plans.map((p) => p.cost)},
                    {name: t("bound of the theorem", "정리의 상한"), slot: 3, values: reply.plans.map((_, k) => (k ? reply.plans[k - 1].cost - reply.stages[k - 1] : NaN))}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={shown.system === "cart" ? t("force (N)", "force(N)") : "torque (N·m)"} cursor={Math.min(now, count - 1)}
                       limits={[{y: shown.limit, name: "max"}, {y: -shown.limit, name: "min"}]} series={[{name: t("input", "입력"), slot: 1, values: reply.plans.map((p) => p.inputs[0][0])}]}/>
            </div>}
            <p className="hint">{t(
                "Figure 1. The state plane is drawn N + 1 times, at a height proportional to j. The blue polygon at height j is the set of states from which the constraints can be satisfied for j more steps and the last state satisfies the terminal constraint. Green: the terminal set, the maximal admissible set of the LQR. Orange: the closed loop. Violet: the prediction from the present state, which passes through one set after the other. The gray rectangle bounds the admissible states. The left chart compares the optimal cost with the bound from part (b) of the theorem. With the terminal set the bound holds, and the curves coincide once the terminal constraint is inactive. Without it the bound can be violated.",
                "그림 1. state plane을 j에 비례하는 높이에 N + 1번 그렸다. 높이 j의 파란 다각형은 남은 j step 동안 constraint를 만족하고 마지막 상태가 terminal constraint를 만족할 수 있는 상태의 집합이다. 초록: terminal set, 곧 LQR의 maximal admissible set. 주황: closed loop. 보라: 현재 상태에서 예측한 trajectory이며 집합을 차례로 지난다. 회색 사각형은 허용하는 상태의 경계이다. 왼쪽 그래프는 optimal cost와 정리의 (b)에서 얻은 상한을 비교한다. Terminal set이 있으면 상한이 성립하고, terminal constraint가 inactive이면 두 곡선이 겹친다. Terminal set이 없으면 상한을 넘을 수 있다.")}</p>
        </div>
    )
}

export default InvariantLab
