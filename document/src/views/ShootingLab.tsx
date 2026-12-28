import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {arcs, continuation, costate, extremal, feedback, minimumTime, shoot, side, smooth, STAGES, STEPS} from "../engine/pmp"
import {doubleIntegrator, rk4} from "../engine/plants"
import {useTr} from "../i18n"
import {rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Player, Readout, Slider, Toggle} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, dot, floor, INK, label, Point, refill, rod, surface, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {scientific} from "../ui/numbers"

const DT = 0.02
const [SPAN, RATE] = [3, 2.4]           // 그래프가 덮는 위치(m)와 속도(m/s)
const [LONG, WIDE] = [2.1, 1.7]
const TALL = 1.6
const TOP = minimumTime([SPAN, RATE])
const TRACK = -2.7                      // rail을 놓는 y 자리

const inside = ([p, v]: Vector) => Math.abs(p) <= SPAN && Math.abs(v) <= RATE
const on = ([p, v]: Vector, lift: number): Point => [p / SPAN * LONG, v / RATE * WIDE, minimumTime([p, v]) / TOP * TALL + lift]

interface State {
    path: Vector[]
    shot: Vector[]
    now: number
}

const build = (world: THREE.Group) => {
    const [marks, cart] = [new THREE.Group(), new THREE.Group()]
    const track = rail(LONG + 0.5)
    track.position.y = TRACK
    cart.add(block([0.32, 0.22, 0.14], INK.blue, [0, 0, 0.22]))
    for (const x of [-0.1, 0.1]) cart.add(rod([x, -0.12, 0.14], [x, 0.12, 0.14], 0.035, INK.steel))
    const curve = Array.from({length: 81}, (_, i) => -RATE + 2 * RATE * i / 80).map((v): Vector => [-v * Math.abs(v) / 2, v])
    world.add(floor(LONG, LONG / 6, -0.02), track, cart, marks, rod([0, TRACK - 0.3, 0.01], [0, TRACK + 0.3, 0.01], 0.02, INK.aqua),
        surface((x, y) => minimumTime([x / LONG * SPAN, y / WIDE * RATE]) / TOP * TALL, [LONG, WIDE], TALL, 80, 0.8),
        trail(curve.map((x) => on(x, 0.02)), 0.022, INK.aqua),
        label("p", [LONG + 0.2, -WIDE, 0], 0.22), label("v", [-LONG, WIDE + 0.25, 0], 0.22), label("T*", [-LONG, -WIDE, TALL + 0.1], 0.22))
    return {
        show: ({path, shot, now}: State) => {
            refill(marks, trail(path.map((x) => on(x, 0.025)), 0.012, INK.orange, 0.5), trail(path.slice(0, now + 1).map((x) => on(x, 0.03)), 0.022, INK.orange),
                dot(on(path[now], 0.03), 0.06, INK.orange), trail(shot.slice(0, Math.max(shot.findIndex((x) => !inside(x)), 0) || shot.length).filter(inside).map((x) => on(x, 0.03)), 0.018, INK.violet))
            cart.position.set(path[now][0] / SPAN * LONG, TRACK, 0)
        },
    }
}

const ShootingLab = () => {
    const t = useTr()
    const [start, setStart] = useState<Vector>([2, 1])
    const [guess, setGuess] = useState<Vector>([0.5, 0.5, 4])
    const [level, setLevel] = useState(STAGES.length - 1)
    const [staged, setStaged] = useState(true)
    const [chosen, setChosen] = useState<number | null>(null)
    const eps = STAGES[level]
    const path = useMemo(() => {
        const [[first, last], s] = [arcs(start), side(start)]
        const turn = rk4(doubleIntegrator, start, feedback(start), first)
        return Array.from({length: Math.ceil((first + last) / DT) + 1}, (_, i) => {
            const at = Math.min(i * DT, first + last)
            return at <= first ? rk4(doubleIntegrator, start, [-s], at) : rk4(doubleIntegrator, turn, [s], at - first)
        })
    }, [start])
    // 반복마다 costate의 초깃값과 T, 그때의 ε을 펼쳐 놓는다.
    const run = useMemo(() => {
        const shots = staged ? continuation(guess, start, STAGES.slice(0, level + 1)) : [shoot(guess, start, eps)]
        return {
            solved: shots[shots.length - 1].solved,
            rows: shots.flatMap((s, i) => s.iterates.map((z, k) => ({z, error: s.errors[k], eps: staged ? STAGES[i] : eps}))),
        }
    }, [guess, start, staged, level, eps])
    const last = run.rows.length - 1
    const now = Math.min(chosen ?? last, last)
    const {z, eps: used, error} = run.rows[now]
    const shot = useMemo(() => extremal(z, start, used), [z, start, used])
    const play = usePlayback(path, DT)
    const state = useMemo(() => ({path, shot, now: play.frame}), [path, shot, play.frame])
    const [exact, shortest, s] = [costate(start), minimumTime(start), side(start)]
    const end = Math.max(shortest, Math.min(z[2], 10), DT)
    const time = Array.from({length: 241}, (_, i) => end * i / 240)
    const change = (v: Vector, use: (v: Vector) => void, i: number) => (e: number) => {
        setChosen(null)
        use(v.map((old, j) => (i === j ? e : old)))
    }
    const show = (v: number) => (Number.isFinite(v) ? v.toFixed(3) : "–")
    return (
        <div className="lab">
            <Figure view={{from: [2.6, -7.4, 5], target: [0, -0.5, 0.4]}} build={build} state={state}
                    label={t("Minimum time over the phase plane with the switching curve", "Phase plane 위의 최소 시간과 switching curve")}/>
            <Player play={play} unit={`${Math.min(play.frame * DT, shortest).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("start p₀", "시작 p₀")} unit="m" value={start[0]} range={[-3, 3, 0.1]} onChange={change(start, setStart, 0)}/>
                <Slider name={t("start v₀", "시작 v₀")} unit="m/s" value={start[1]} range={[-2, 2, 0.1]} onChange={change(start, setStart, 1)}/>
                <Slider name={t("guess of λ₁(0)", "λ₁(0)의 initial guess")} value={guess[0]} range={[-3, 3, 0.1]} onChange={change(guess, setGuess, 0)}/>
                <Slider name={t("guess of λ₂(0)", "λ₂(0)의 initial guess")} value={guess[1]} range={[-3, 3, 0.1]} onChange={change(guess, setGuess, 1)}/>
                <Slider name={t("guess of T", "T의 initial guess")} unit="s" value={guess[2]} range={[0.5, 8, 0.1]} onChange={change(guess, setGuess, 2)}/>
                <label className="slider">
                    <span>ε</span>
                    <input type="range" min={0} max={STAGES.length - 1} step={1} value={level} onChange={(e) => {
                        setChosen(null)
                        setLevel(Number(e.target.value))
                    }}/>
                    <output>{eps}</output>
                </label>
                <Slider name={t("Newton iterate", "Newton 반복")} value={now} range={[0, Math.max(last, 1), 1]} onChange={setChosen}/>
            </div>
            <Toggle name={t("continuation from ε = 1", "ε = 1에서 시작하는 continuation")} value={staged} onChange={(v) => {
                setChosen(null)
                setStaged(v)
            }}/>
            <Readout items={[
                ["shooting", run.solved ? t("converged", "수렴") : t("not converged", "수렴하지 않음")],
                [t("residual", "residual"), scientific(error)],
                [t("λ(0), T of the iterate", "이 반복의 λ(0), T"), z.map(show).join(", ")],
                [t("closed form", "해석해"), [...exact, shortest].map(show).join(", ")],
            ]}/>
            <div className="charts">
                <Chart compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={t("force (N)", "힘(N)")} range={[-1, 1]} series={[
                    {name: t("closed form", "해석해"), slot: 2, values: time.map((at) => (at > shortest ? NaN : at < arcs(start)[0] ? -s : s))},
                    {name: "shooting", slot: 3, values: time.map((at) => (at > z[2] ? NaN : smooth(shot[Math.min(Math.round(at / z[2] * STEPS), STEPS)][3], used)))}]}/>
                <Chart compact log x={run.rows.map((_, i) => i)} xLabel={t("iterate", "반복")} yLabel="residual" cursor={now} range={[-12, 2]} series={[{name: "‖r‖", slot: 1, values: run.rows.map((r) => r.error)}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. The surface is the minimum time to the origin over position p and velocity v. Green: the switching curve. Orange: the time-optimal trajectory, followed by the cart on the rail. Violet: the extremal of the selected Newton iterate, integrated from the same start. It ends at the origin only after convergence.",
                "그림 1. 곡면은 위치 p와 속도 v에서 원점까지 가는 최소 시간이다. 초록 곡선은 switching curve이다. 주황 곡선은 time-optimal trajectory이며 rail 위의 카트가 이를 따라 움직인다. 보라 곡선은 선택한 Newton 반복의 extremal을 같은 상태에서 적분한 것이다. 수렴한 뒤에만 원점에서 끝난다.")}</p>
        </div>
    )
}

export default ShootingLab
