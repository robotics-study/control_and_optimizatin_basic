import {useMemo, useState} from "react"
import * as THREE from "three"
import {Vector} from "../engine/linalg"
import {GRAVITY} from "../engine/plants"
import {disturbance, Law, Setting, SETTING, simulate, summary, surface} from "../engine/sliding"
import {useTr} from "../i18n"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, dot, floor, INK, label, Point, refill, rod, trail} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"
import {scientific} from "../ui/numbers"

const [SECONDS, LATE, FRAME] = [6, 3, 0.02]
const [ANGLE, RATE, HALF] = [1.2, 3.6, 1.6]         // phase plane이 덮는 각도, 각속도와 그림에서의 반폭
const PENDULUM = 2.9
const POINTS = 700

interface State {
    c: Setting
    path: Vector[]
    now: number
}

const flat = ([theta, omega]: Vector, lift = 0.02): Point => [theta / ANGLE * HALF, omega / RATE * HALF, lift]
const inside = ([theta, omega]: Vector) => Math.abs(theta) <= ANGLE && Math.abs(omega) <= RATE

// 직선 ω + slope θ = level에서 그림 안에 들어오는 부분
const line = (slope: number, level: number, lift: number): Point[] =>
    Array.from({length: 97}, (_, i) => ANGLE * (i / 48 - 1)).map((theta) => [theta, level - slope * theta]).filter(inside).map((x) => flat(x, lift))

const build = (world: THREE.Group) => {
    const [marks, pendulum] = [new THREE.Group(), new THREE.Group()]
    pendulum.position.set(PENDULUM, 0, 0.7)
    pendulum.add(rod([0, 0, 0], [0, 0, 1], 0.025, INK.gray), dot([0, 0, 1], 0.1, INK.orange))
    world.add(floor(HALF, 0.4), marks, pendulum, block([0.5, 0.3, 0.7], INK.steel, [PENDULUM, 0, 0.33]), label("θ", [1.8, 0, 0], 0.22), label("ω", [0, 1.85, 0], 0.22))
    return {
        show: ({c, path, now}: State) => {
            const seen = path.slice(0, now + 1).filter(inside)
            refill(marks, trail(line(c.slope, 0, 0.01), 0.014, INK.aqua),
                ...(c.law === "layer" ? [-c.layer, c.layer].map((v) => trail(line(c.slope, v, 0.005), 0.006, INK.aqua, 0.6)) : []),
                trail(seen.map((x) => flat(x)), 0.016, INK.orange), ...(inside(path[now]) ? [dot(flat(path[now]), 0.055, INK.orange)] : []))
            pendulum.rotation.y = path[now][0]
        },
    }
}

const SlidingLab = () => {
    const t = useTr()
    const [c, setC] = useState<Setting>(SETTING)
    const set = (part: Partial<Setting>) => setC({...c, ...part})
    const {xs, us} = useMemo(() => simulate(c, [0.8, 0], SECONDS), [c])
    const found = useMemo(() => summary(c, xs, us, LATE), [c, xs, us])
    const path = useMemo(() => Array.from({length: Math.round(SECONDS / FRAME) + 1}, (_, i) => xs[Math.min(Math.round(i * FRAME / c.period), xs.length - 1)]), [xs, c.period])
    const play = usePlayback(path, FRAME)
    const now = play.frame
    const state = useMemo(() => ({c, path, now}), [c, path, now])
    const curves = useMemo(() => {
        // 홀수 간격으로 뽑아야 매 step 부호가 바뀌는 torque의 두 값이 모두 남는다.
        const stride = 2 * Math.floor(us.length / POINTS / 2) + 1
        const picked = us.map((_, k) => k).filter((k) => k % stride === 0)
        return {
            stride, time: picked.map((k) => k * c.period), s: picked.map((k) => surface(c.slope, xs[k])),
            added: picked.map((k) => us[k] + GRAVITY * Math.sin(xs[k][0]) + c.slope * xs[k][1]), needed: picked.map((k) => -disturbance(c, k * c.period)),
        }
    }, [c, xs, us])
    const cursor = Math.min(Math.round(now * FRAME / c.period / curves.stride), curves.time.length - 1)
    return (
        <div className="lab">
            <Chips<Law> value={c.law} onChange={(law) => set({law})} options={[["sign", t("sign function", "sign function")], ["layer", "boundary layer"], ["twisting", "super-twisting"]]}/>
            <Figure view={{from: [2.8, -6.4, 4.6], target: [0.7, 0, 0.3]}} build={build} state={state}
                    label={t("Trajectory in the phase plane, sliding surface and pendulum", "Phase plane의 trajectory, sliding surface, pendulum")}/>
            <Player play={play} unit={`${(now * FRAME).toFixed(2)} s`}/>
            <div className="sliders">
                <Slider name={t("sampling period T", "sampling period T")} unit="ms" value={Math.round(c.period * 1000)} range={[1, 20, 1]} onChange={(v) => set({period: v / 1000})}/>
                <Slider name={t("gain K", "gain K")} unit="N·m" value={c.gain} range={[1, 12, 0.5]} onChange={(gain) => set({gain})}/>
                <Slider name={t("boundary layer Φ", "boundary layer Φ")} unit="rad/s" value={c.layer} range={[0.01, 1, 0.01]} onChange={(layer) => set({layer})}/>
                <Slider name={t("disturbance D", "disturbance D")} unit="N·m" value={c.load} range={[0, 8, 0.5]} onChange={(load) => set({load})}/>
                <Slider name={t("unknown motor lag", "모델에 없는 motor lag")} unit="ms" value={Math.round(c.lag * 1000)} range={[0, 50, 5]} onChange={(v) => set({lag: v / 1000})}/>
            </div>
            <Readout items={[
                [t("largest |θ|, last 3 s", "마지막 3 s의 최대 |θ|"), `${scientific(found.angle)} rad`], [t("largest |s|, last 3 s", "마지막 3 s의 최대 |s|"), `${scientific(found.surface)} rad/s`],
                [t("change of u per second", "1초 동안 u의 변화량"), `${found.switching.toFixed(0)} N·m`],
                ["KT/Φ", c.law === "layer" ? `${(c.gain * c.period / c.layer).toFixed(2)}${c.gain * c.period > 2 * c.layer ? t(" > 2, chattering", " > 2, chattering") : ""}` : "–"],
            ]}/>
            <div className="charts">
                <Chart compact x={curves.time} xLabel={t("time (s)", "시간(s)")} yLabel="s (rad/s)" cursor={cursor} series={[{name: "s", slot: 1, values: curves.s}]}/>
                <Chart compact x={curves.time} xLabel={t("time (s)", "시간(s)")} yLabel={t("torque beyond the model terms (N·m)", "모델 항을 뺀 torque(N·m)")} cursor={cursor} series={[
                    {name: "u + g sin θ + λω", slot: 2, values: curves.added}, {name: "−d", slot: 3, values: curves.needed}]}/>
            </div>
            <p className="hint">{t(
                "Figure 1. The green line is the sliding surface s = ω + 3θ = 0, drawn with the edges of the boundary layer when it is used. The orange curve is the trajectory from 0.8 rad. The disturbance D sin(πt) is unknown to the controller. Super-twisting uses gains for a disturbance of amplitude K.",
                "그림 1. 초록 선은 sliding surface s = ω + 3θ = 0이고, boundary layer를 쓸 때는 그 경계도 그린다. 주황 곡선은 0.8 rad에서 시작한 trajectory이다. 제어기는 disturbance D sin(πt)를 모른다. Super-twisting의 gain은 진폭이 K인 disturbance에 맞춘다.")}</p>
        </div>
    )
}

export default SlidingLab
