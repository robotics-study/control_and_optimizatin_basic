import {useEffect, useMemo, useState} from "react"
import * as THREE from "three"
import {achieved, interpolate, Problem, Progress, rollout, solving} from "../engine/hjb"
import {Vector} from "../engine/linalg"
import {upright} from "../engine/scenarios"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, dot, floor, INK, label, refill, rod, surface, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const WIDE = 1.7                        // 그래프의 반폭
const RATE = 8                          // 격자가 덮는 각속도(rad/s)
const TALL = 1.7
const PENDULUM = 3                      // pendulum을 세우는 x 자리
const TOLERANCE = 1e-3

const wrap = (angle: number) => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI))

interface State {
    task: Problem
    values: Float64Array
    top: number
    path: Vector[]
    now: number
}

const build = (world: THREE.Group) => {
    const [graph, marks, bar] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
    bar.position.set(PENDULUM, 0, 1.2)
    bar.add(rod([0, 0, 0], [0, 0, 1], 0.025, INK.gray), dot([0, 0, 1], 0.1, INK.orange))
    world.add(floor(WIDE, WIDE / 4, -0.02), graph, marks, bar, block([0.3, 0.3, 1.2], INK.steel, [PENDULUM, 0.25, 0.58]),
        label("θ", [WIDE + 0.2, -WIDE, 0], 0.22), label("ω", [-WIDE, WIDE + 0.25, 0], 0.22), label("V", [-WIDE, -WIDE, TALL + 0.2], 0.22))
    let drawn: Float64Array | null = null
    return {
        show: ({task, values, top, path, now}: State) => {
            const tall = (x: Vector) => interpolate(task.grid, values, x) * TALL / top
            const on = ([a, w]: Vector) => [wrap(a) / Math.PI * WIDE, w / RATE * WIDE, tall([a, w]) + 0.025]
            if (drawn !== values) refill(graph, surface((x, y) => tall([x / WIDE * Math.PI, y / WIDE * RATE]), [WIDE, WIDE], TALL, 72, 0.85))
            drawn = values
            // 각도가 π를 지나면 그래프의 반대쪽 끝에서 이어진다.
            const pieces: Vector[][] = [[]]
            path.slice(0, now + 1).forEach((x, i) => {
                if (i > 0 && Math.abs(wrap(x[0]) - wrap(path[i - 1][0])) > Math.PI) pieces.push([])
                pieces[pieces.length - 1].push(x)
            })
            refill(marks, ...pieces.map((piece) => trail(piece.map(on), 0.018, INK.orange)), dot(on(path[now]), 0.06, INK.orange))
            bar.rotation.y = path[now][0]
        },
    }
}

const ValueLab = () => {
    const t = useTr()
    const [torque, setTorque] = useState(5)
    const [effort, setEffort] = useState(-1.7)
    const [start, setStart] = useState<Vector>([3.1, 0])
    const [again, setAgain] = useState(0)
    const task = useMemo(() => upright(torque, 10 ** effort), [torque, effort])
    const [found, setFound] = useState<{task: Problem; progress: Progress} | null>(null)
    useEffect(() => {
        const run = solving(task, TOLERANCE)
        let id = 0
        // Sweep 하나에 1 ms쯤 걸린다. 나누어 계산하므로 화면이 멈추지 않고, V가 커지는 과정이 보인다.
        const advance = () => {
            let progress = run.next().value
            const more = Math.floor(progress.changes.length / 40)
            for (let k = 0; k < more && !progress.done; k++) progress = run.next().value
            setFound({task, progress})
            if (!progress.done) id = requestAnimationFrame(advance)
        }
        id = requestAnimationFrame(advance)
        return () => cancelAnimationFrame(id)
    }, [task, again])
    const progress = found?.task === task ? found.progress : null
    const solved = progress?.done ? progress.values : null
    const run = useMemo(() => {
        if (!solved) return {xs: [start], us: [] as Vector[]}
        return rollout(task, solved, start, 240)
    }, [task, solved, start])
    const play = usePlayback(run.xs, task.dt)
    const blank = useMemo(() => new Float64Array(task.grid[0].nodes * task.grid[1].nodes), [task])
    const values = progress?.values ?? blank
    const top = useMemo(() => values.reduce((m, v) => Math.max(m, v), 8), [values])
    const state = useMemo(() => ({task, values, top, path: run.xs, now: play.frame}), [task, values, top, run, play.frame])
    const time = run.xs.map((_, i) => i * task.dt)
    const when = (text: string) => (solved ? text : "–")
    return (
        <div className="lab">
            <Figure view={{from: [3.2, -6.6, 5], target: [0.8, 0, 0.7]}} build={build} state={state}
                    label={t("Value function of the pendulum with a closed-loop trajectory", "Pendulum의 value function과 closed-loop trajectory")}/>
            <Player play={play} unit={`${(play.frame * task.dt).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("torque limit", "torque 한계")} unit="N·m" value={torque} range={[1, 12, 0.5]} onChange={setTorque}/>
                <Slider name={t("log₁₀ of the input weight r", "입력 가중치 r의 log₁₀")} value={effort} range={[-3, 0, 0.1]} onChange={setEffort}/>
                <Slider name={t("start θ₀", "시작 θ₀")} unit="rad" value={start[0]} range={[-3.1, 3.1, 0.1]} onChange={(v) => setStart([v, start[1]])}/>
                <Slider name={t("start ω₀", "시작 ω₀")} unit="rad/s" value={start[1]} range={[-4, 4, 0.25]} onChange={(v) => setStart([start[0], v])}/>
            </div>
            <div className="row"><button className="chip" onClick={() => setAgain(again + 1)}>{t("Solve again from V = 0", "V = 0에서 다시 풀기")}</button></div>
            <Readout items={[
                ["sweep", `${progress?.changes.length ?? 0}${solved ? "" : " …"}`],
                ["V(θ₀, ω₀)", when(interpolate(task.grid, values, start).toFixed(2))],
                [t("cost of the trajectory", "trajectory의 비용"), when(achieved(task, run.xs, run.us).toFixed(2))],
                [t("last θ", "마지막 θ"), when(`${wrap(run.xs[run.xs.length - 1][0]).toFixed(3)} rad`)],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="θ (rad), ω (rad/s)" cursor={play.frame} range={[-8, 8]} series={[
                    {name: "θ", slot: 1, values: run.xs.map((x) => x[0])}, {name: "ω", slot: 2, values: run.xs.map((x) => x[1])}]}/>
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel="torque (N·m)" cursor={play.frame} range={[-torque, torque]}
                       series={[{name: "u", slot: 3, values: run.xs.map((_, i) => run.us[i]?.[0] ?? NaN)}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. Value function of the swing-up, computed in the browser on 100 × 81 nodes. θ = 0 is upright. The surface grows from V = 0 during value iteration. Orange: the closed loop from the selected state, which descends on the surface. The curve continues at the opposite edge when θ passes π.",
                "그림 1. 브라우저에서 100 × 81개의 node로 계산한 swing-up의 value function. θ = 0이 upright position이다. Value iteration을 하는 동안 곡면이 V = 0에서 위로 자란다. 주황 곡선은 선택한 상태에서 시작한 closed loop이며 곡면을 따라 내려간다. θ가 π를 지나면 반대쪽 끝에서 이어진다.")}</p>
        </div>
    )
}

export default ValueLab
