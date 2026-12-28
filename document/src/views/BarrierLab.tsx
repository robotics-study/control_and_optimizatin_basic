import {useMemo, useState} from "react"
import * as THREE from "three"
import {ConvexGeometry} from "three/examples/jsm/geometries/ConvexGeometry.js"
import {barrier, Centre, POLYTOPE} from "../engine/barrier"
import {apply, dot as inner, solve as solveLinear, Vector, zeros} from "../engine/linalg"
import {solve} from "../engine/qp"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout} from "../ui/controls"
import Figure from "../ui/Figure"
import {arrow, at, dot, INK, label, paint, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {scientific} from "../ui/numbers"

const {c, G, h} = POLYTOPE

// 제약 세 개가 동시에 등호가 되는 점 가운데 나머지 제약도 만족하는 점
const corners = (): Vector[] => {
    const out: Vector[] = []
    G.forEach((a, i) => G.slice(i + 1).forEach((b, j) => G.slice(i + j + 2).forEach((d, k) => {
        const p = solveLinear([a, b, d], [h[i], h[i + j + 1], h[i + j + 2 + k]])
        if (p.every(Number.isFinite) && apply(G, p).every((v, n) => v <= h[n] + 1e-9)) out.push(p)
    })))
    return out
}

interface State {
    central: Centre[]
    direct: Vector[]
    now: number
}

const build = (world: THREE.Group) => {
    const shape = new ConvexGeometry(corners().map(at))
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(shape, 5), new THREE.LineBasicMaterial({color: INK.blue}))
    const group = new THREE.Group()
    world.add(new THREE.Mesh(shape, paint(INK.blue, 0.16)), edges, group, arrow([-1.3, -1.3, -1], c.map((v) => -0.6 * v), 0.025, INK.gray), label("−c", [-0.6, -0.95, -0.35], 0.16))
    return {
        show: ({central, direct, now}: State) => {
            const seen = central.slice(0, now + 1)
            refill(group,
                trail([[0, 0, 0], ...seen.map((p) => p.x)], 0.014, INK.orange), ...seen.map((p) => dot(p.x, 0.04, INK.orange)),
                trail(direct, 0.01, INK.aqua, 0.8), ...direct.map((p) => dot(p, 0.026, INK.aqua)), dot(direct[direct.length - 1], 0.05, INK.red))
        },
    }
}

const BarrierLab = () => {
    const t = useTr()
    const [mu, setMu] = useState<"2" | "5" | "20" | "100">("5")
    const central = useMemo(() => barrier(c, G, h, [0, 0, 0], Number(mu)), [mu])
    const exact = useMemo(() => solve({P: zeros(3, 3), q: c, G, h}), [])
    const play = usePlayback(central, 0.6)
    const state = useMemo(() => ({central, direct: exact.path, now: play.frame}), [central, exact, play.frame])
    const now = central[play.frame]
    const best = inner(c, exact.x)
    // Newton step마다 그때까지 보장된 gap. 한 centering이 끝나야 gap이 줄어든다.
    const stairs = central.flatMap((p, i) => new Array<number>(p.newton).fill(i ? central[i - 1].gap : NaN))
    const steps = Math.max(stairs.length, exact.gaps.length) + 1
    return (
        <div className="lab">
            <Chips value={mu} onChange={setMu} options={[["2", "μ = 2"], ["5", "μ = 5"], ["20", "μ = 20"], ["100", "μ = 100"]]}/>
            <Figure view={{from: [4, -4.6, 3.4], target: [0, 0, 0]}} build={build} state={state}
                    label={t("Polytope with the central path", "polytope와 central path")}/>
            <Player play={play} unit={`t = ${now.t.toPrecision(3)}`}/>
            <Readout items={[
                [t("Newton steps at this t", "이 t에서의 Newton step"), now.newton],
                [t("bound m/t", "상한 m/t"), scientific(now.gap)],
                [t("actual cᵀx − p*", "실제 cᵀx − p*"), scientific(Math.max(inner(c, now.x) - best, 0))],
                [t("total Newton steps", "Newton step 합계"), central.reduce((s, p) => s + p.newton, 0)],
                [t("primal-dual iterations", "primal-dual 반복 수"), exact.gaps.length - 1],
            ]}/>
            <Chart x={Array.from({length: steps}, (_, i) => i)} log range={[-9, 1]} xLabel="Newton step" yLabel="duality gap" series={[
                {name: "barrier, m/t", slot: 2, values: Array.from({length: steps}, (_, i) => (i < stairs.length ? stairs[i] : i === stairs.length ? central[central.length - 1].gap : NaN))},
                {name: "primal-dual, sᵀz", slot: 3, values: Array.from({length: steps}, (_, i) => exact.gaps[i] ?? NaN)}]}/>
            <p className="hint">{t(
                "Figure 1. Orange: points of the central path for increasing t. Green: iterates of the primal-dual method, which may start outside the feasible set. Red: the optimum. The arrow is the descent direction −c.",
                "그림 1. 주황: t를 키우며 구한 central path의 점. 초록: primal-dual method의 iterate. 이 방법은 feasible set 밖에서도 시작할 수 있다. 빨강: optimum. 화살표는 objective function이 줄어드는 방향 −c이다.")}</p>
        </div>
    )
}

export default BarrierLab
