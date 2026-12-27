import {useEffect, useMemo, useState} from "react"
import * as THREE from "three"
import {AHEAD, Obstacle, point, ROBOT, simulate, Tick} from "../engine/cbf"
import {GOAL, OBSTACLES, START} from "../engine/scenarios"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {loadRobot} from "../ui/robotModel"
import {arrow, INK, lines, pillar, Point, refill, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const [DT, SECONDS] = [0.02, 20]
const HUSKY = 0.99              // 원래 모델의 길이(m)
const AHEAD_ON: Obstacle[] = [{x: 2.6, y: 0, radius: 0.5, vx: 0, vy: 0}]

interface State {
    path: Tick[]
    now: number
    robot: THREE.Group[] | null
}

const ground = () => {
    const points: Point[] = []
    for (let x = -0.5; x <= 6; x += 0.5) points.push([x, -2.5, 0], [x, 2.5, 0])
    for (let y = -2.5; y <= 2.5; y += 0.5) points.push([-0.5, y, 0], [6, y, 0])
    return lines(points, INK.gray, 0.35)
}

const build = (world: THREE.Group) => {
    const [body, marks] = [new THREE.Group(), new THREE.Group()]
    body.scale.setScalar(2 * ROBOT / HUSKY)
    world.add(ground(), body, marks, pillar([...GOAL, 0], 0.12, 0.02, INK.aqua))
    return {
        show: ({path, now, robot}: State) => {
            if (robot && !body.children.length) body.add(...robot)
            const {state, wanted, applied, obstacles} = path[now]
            body.position.set(state[0], state[1], 0)
            body.rotation.z = state[2]
            const from = [...point(state), 0.35]
            refill(marks,
                ...obstacles.flatMap((o) => [
                    pillar([o.x, o.y, 0], o.radius, 0.6, INK.steel), pillar([o.x, o.y, 0], o.radius + ROBOT + AHEAD, 0.012, INK.red, 0.25)]),
                trail(path.slice(0, now + 1).filter((_, i) => i % 5 === 0).map((s) => [...point(s.state), 0.02]), 0.018, INK.orange),
                arrow(from, [wanted[0] * 0.7, wanted[1] * 0.7, 0], 0.02, INK.gray), arrow(from, [applied[0] * 0.7, applied[1] * 0.7, 0], 0.024, INK.blue))
        },
    }
}

const CbfLab = () => {
    const t = useTr()
    const [layout, setLayout] = useState<"field" | "ahead">("field")
    const [alpha, setAlpha] = useState(1)
    const [filter, setFilter] = useState(true)
    const [robot, setRobot] = useState<THREE.Group[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        let gone = false
        loadRobot("husky").then((r) => !gone && setRobot(r), (e: unknown) => !gone && setError(String(e)))
        return () => {
            gone = true
        }
    }, [])
    const path = useMemo(() => simulate(START, GOAL, layout === "field" ? OBSTACLES : AHEAD_ON, filter ? alpha : null, SECONDS, DT), [layout, alpha, filter])
    const play = usePlayback(path, DT)
    const state = useMemo(() => ({path, now: play.frame, robot}), [path, play.frame, robot])
    const thin = useMemo(() => path.filter((_, i) => i % 5 === 0), [path])
    const least = Math.min(...path.flatMap((s) => s.margins))
    return (
        <div className="lab">
            <Chips value={layout} onChange={setLayout} options={[["field", t("three obstacles, one moving", "장애물 셋, 하나는 이동")], ["ahead", t("obstacle straight ahead", "정면의 장애물")]]}/>
            <Figure view={{from: [2.7, -6.6, 5.6], target: [2.7, 0, 0]}} build={build} state={state}
                    label={t("Husky among round obstacles", "둥근 장애물 사이의 Husky")}/>
            {error && <p className="hint">{t("The robot model could not be loaded", "로봇 모델을 불러오지 못했습니다")}: {error}</p>}
            <Player play={play} unit={`${(play.frame * DT).toFixed(2)} s`}/>
            <div className="sliders"><Slider name="α" unit="s⁻¹" value={alpha} range={[0.2, 10, 0.1]} onChange={setAlpha}/></div>
            <Toggle name="safety filter" value={filter} onChange={setFilter}/>
            <Readout items={[
                ["min h", `${least.toFixed(4)} m²`],
                [t("result", "결과"), least < -0.01 ? t("collision", "충돌") : path.length < SECONDS / DT ? t(`goal reached in ${(path.length * DT).toFixed(1)} s`, `${(path.length * DT).toFixed(1)}초에 목표 도달`) : t("stalls before the goal", "목표에 닿지 못하고 멈춤")],
            ]}/>
            <Chart x={thin.map((_, i) => i * 5 * DT)} xLabel={t("time (s)", "시간(s)")} yLabel="h (m²)" cursor={Math.floor(play.frame / 5)} limits={[{y: 0, name: "h = 0"}]}
                   range={[-1, 4]} series={thin[0].margins.map((_, i) => ({name: `${t("obstacle", "장애물")} ${i + 1}`, slot: ([1, 2, 3] as const)[i], values: thin.map((s) => s.margins[i])}))}/>
            <p className="hint">{t(
                "Figure 1. Gray arrow: the velocity wanted by the goal controller. Blue arrow: the velocity after the filter. The red discs are the sets h < 0 that the controlled point must not enter. The chart is cut at h = 4.",
                "그림 1. 회색 화살표: nominal controller의 속도. 파란 화살표: filter를 지난 속도. 빨간 원판은 look-ahead point가 들어가면 안 되는 집합 h < 0이다. 그래프는 h = 4에서 잘랐다.")}</p>
        </div>
    )
}

export default CbfLab
