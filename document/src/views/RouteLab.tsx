import {ReactNode, useEffect, useMemo, useState} from "react"
import * as THREE from "three"
import {clearance, Detour, pairs} from "../engine/detour"
import {Vector} from "../engine/linalg"
import type {Step} from "../engine/sqp"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {loadRobot} from "../ui/robotModel"
import {block, dot, INK, lines, pillar, Point, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {useWorker} from "../ui/useWorker"
import type {Reply, Request} from "./route.worker"
import {scientific} from "../ui/numbers"

const [BODY, HUSKY] = [0.2, 0.99]       // 로봇의 반지름과 원래 모델의 길이(m)

interface State {
    task: Detour
    steps: Step[]
    now: number
    robot: THREE.Group[] | null
}

const ground = () => {
    const points: Point[] = []
    for (let x = 0; x <= 4.21; x += 0.3) points.push([x, -1.5, 0], [x, 1.5, 0])
    for (let y = -1.5; y <= 1.51; y += 0.3) points.push([0, y, 0], [4.2, y, 0])
    return lines(points, INK.gray, 0.35)
}

// 점 p에서 선형화한 제약의 경계선. 다음 iterate의 점은 이 선에서 장애물 반대쪽에 있어야 한다.
const boundary = ([x, y]: Vector, [u, v, radius]: Vector): THREE.Object3D[] => {
    const far = Math.hypot(x - u, y - v)
    if (far < 1e-6) return []
    const normal = [(x - u) / far, (y - v) / far]
    const reach = (radius ** 2 + far ** 2) / (2 * far)      // 장애물 중심에서 경계선까지의 거리
    const foot = [u + reach * normal[0], v + reach * normal[1]]
    if (Math.abs(foot[1]) > 2.5) return []
    const ends = [-0.28, 0.28].map((s) => [foot[0] - s * normal[1], foot[1] + s * normal[0], 0.05])
    return [rod(ends[0], ends[1], 0.012, INK.violet), rod([x, y, 0.05], [...foot, 0.05], 0.004, INK.violet, 0.6)]
}

const build = (world: THREE.Group) => {
    const [body, marks] = [new THREE.Group(), new THREE.Group()]
    body.scale.setScalar(2 * BODY / HUSKY)
    world.add(ground(), body, marks)
    return {
        show: ({task, steps, now, robot}: State) => {
            if (robot && !body.children.length) body.add(...robot)
            const [points, next] = [pairs(steps[now].x), steps[Math.min(now + 1, steps.length - 1)]]
            const first = points[0]
            body.rotation.z = Math.atan2(first[1] - task.start[1], first[0] - task.start[0])
            const side = task.wall + BODY
            const count = task.discs.length
            refill(marks,
                ...task.discs.flatMap(([u, v, radius]) => [pillar([u, v, 0], radius - BODY, 0.5, INK.steel), pillar([u, v, 0], radius, 0.012, INK.red, 0.25)]),
                ...[-1, 1].map((s) => block([4.6, 0.04, 0.3], INK.steel, [2.1, s * (side + 0.02), 0.15], 0.45)),
                pillar([...task.goal, 0], 0.1, 0.02, INK.aqua),
                ...(now ? [trail([task.start, ...pairs(steps[0].x), task.goal].map(([x, y]) => [x, y, 0.02]), 0.006, INK.gray, 0.7)] : []),
                trail([task.start, ...points, task.goal].map(([x, y]) => [x, y, 0.04]), 0.014, INK.orange),
                ...points.map(([x, y]) => dot([x, y, 0.05], 0.035, INK.orange)),
                // 다음 step의 QP에서 multiplier가 양수인 장애물 제약만 그린다.
                ...points.flatMap((p, k) => task.discs.flatMap((disc, i) => (next.z[k * count + i] > 1e-3 ? boundary(p, disc) : []))))
        },
    }
}

const spawn = () => new Worker(new URL("./route.worker.ts", import.meta.url), {type: "module"})

// 조작부(children)를 그림과 결과 사이에 놓는다.
const Run = ({run: {task, steps, status}, robot, children}: {run: Reply; robot: THREE.Group[] | null; children: ReactNode}) => {
    const t = useTr()
    const play = usePlayback(steps, 0.8)
    const state = useMemo(() => ({task, steps, now: play.frame, robot}), [task, steps, play.frame, robot])
    const now = steps[play.frame]
    const following = steps[Math.min(play.frame + 1, steps.length - 1)]
    const x = steps.map((_, i) => i)
    const endings: Record<typeof status, string> = {
        converged: t(`converged after ${steps.length - 1} iterations`, `${steps.length - 1}번 만에 수렴`),
        infeasible: t("stops at a point that violates the constraints", "제약을 어긴 점에서 멈춤"),
        stalled: t("line search fails", "line search 실패"), limit: t("not converged", "수렴하지 않음"),
    }
    return (
        <>
            <Figure view={{from: [2.1, -3.6, 4.4], target: [2.1, 0, 0]}} build={build} state={state}
                    label={t("Path of a Husky past two obstacles in a corridor", "복도의 두 장애물을 지나는 Husky의 경로")}/>
            <Player play={play} unit={`${t("iteration", "반복")} ${play.frame}`}/>
            {children}
            <Readout items={[
                [t("result", "결과"), endings[status]],
                [t("cost of the path", "경로의 비용"), `${now.cost.toFixed(3)} m²`],
                [t("sum of the violations", "제약 위반량의 합"), scientific(now.violation)],
                [t("QP of the next step", "다음 step의 QP"), play.frame === steps.length - 1 ? "–" : following.elastic ? t("infeasible, relaxed", "infeasible, 완화해서 풂") : "feasible"],
                [t("step size t", "step size t"), play.frame ? `${now.length.toFixed(3)}${now.corrected ? t(", corrected", ", correction 적용") : ""}` : "–"],
                [t("clearance of the segments", "선분과 장애물의 간격"), `${(100 * clearance(task, now.x)).toFixed(1)} cm`],
            ]}/>
            <div className="charts">
                <Chart compact log x={x} xLabel={t("iteration", "반복")} yLabel={t("KKT residual and violation", "KKT residual과 제약 위반량")} cursor={play.frame}
                       series={[{name: "KKT residual", slot: 1, values: steps.map((s) => s.residual)}, {name: t("violation", "위반량"), slot: 2, values: steps.map((s) => (s.violation > 1e-12 ? s.violation : NaN))}]}/>
                <Chart compact x={x} xLabel={t("iteration", "반복")} yLabel={t("cost (m²)", "비용(m²)")} cursor={play.frame}
                       series={[{name: t("cost", "비용"), slot: 1, values: steps.map((s) => s.cost)}]}/>
            </div>
        </>
    )
}

const RouteLab = () => {
    const t = useTr()
    const [bend, setBend] = useState(0.3)
    const [wall, setWall] = useState(1.2)
    const [correction, setCorrection] = useState(true)
    const [robot, setRobot] = useState<THREE.Group[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        let gone = false
        loadRobot("husky").then((r) => !gone && setRobot(r), (e: unknown) => !gone && setError(String(e)))
        return () => {
            gone = true
        }
    }, [])
    const request = useMemo<Request>(() => ({wall, bend, correction}), [wall, bend, correction])
    const {reply: run, error: failure} = useWorker<Request, Reply>(spawn, request)
    return (
        <div className="lab">
            {run ? <Run run={run} robot={robot}>
                <div className="sliders">
                    <Slider name={t("bend of the initial path", "초기 경로의 휨")} unit="m" value={bend} range={[-1.2, 1.2, 0.05]} onChange={setBend}/>
                    <Slider name={t("largest |y| of the robot", "로봇 |y|의 최댓값")} unit="m" value={wall} range={[0.2, 1.3, 0.05]} onChange={setWall}/>
                </div>
                <Toggle name="second-order correction" value={correction} onChange={setCorrection}/>
            </Run> : !failure && <p className="notice">{t("Solving the problem…", "문제를 푸는 중…")}</p>}
            {failure && <p className="notice">{t("The problem could not be solved", "문제를 풀지 못했습니다")}: <code>{failure}</code></p>}
            {error && <p className="hint">{t("The robot model could not be loaded", "로봇 모델을 불러오지 못했습니다")}: {error}</p>}
            <p className="hint">{t(
                "Figure 1. Orange: the points of the current iterate. Gray line: the initial path. The transparent red discs are the obstacles enlarged by the radius 0.2 m of the robot, which the points must not enter. Violet: boundaries of the linearized obstacle constraints with a positive multiplier in the next QP, each joined to its point. The next point has to lie beyond its boundary, on the side away from the obstacle. Boundaries farther than 2.5 m from the axis are omitted.",
                "그림 1. 주황: 현재 iterate의 점. 회색 선: 초기 경로. 반투명한 빨간 원판은 장애물을 로봇의 반지름 0.2 m만큼 키운 것으로, 점이 들어가면 안 되는 영역이다. 보라: 다음 QP에서 multiplier가 양수인 장애물 제약을 선형화한 경계. 해당하는 점과 가는 선으로 이었다. 다음 점은 이 경계를 기준으로 장애물의 반대쪽에 있어야 한다. 축에서 2.5 m 넘게 떨어진 경계는 그리지 않는다.")}</p>
        </div>
    )
}

export default RouteLab
