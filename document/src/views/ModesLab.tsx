import {useMemo, useState} from "react"
import * as THREE from "three"
import {apply, Matrix, times, Vector} from "../engine/linalg"
import {cart, discretise, truncated} from "../engine/linear"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {floor, INK, label} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const [FRAME, SECONDS] = [0.02, 3]
const FRAMES = Math.round(SECONDS / FRAME) + 1
const LANES = [0.75, 0, -0.75]
const COLORS = [INK.blue, INK.aqua, INK.orange]
const FAR = 1.9                             // 레일 끝(m)

interface Lane {
    states: Vector[]            // frame마다의 상태
    left: number                // 표시 범위를 벗어난 frame. 벗어나지 않으면 FRAMES
}

interface State {
    lanes: Lane[]
    base: number                // 평형점의 각도
    now: number
}

const PLANTS = {up: cart(true), down: cart(false)}
type Place = keyof typeof PLANTS

type Start = "falling" | "returning" | "swing" | "drift" | "impulse"
const STARTS: Record<Place, Start[]> = {up: ["falling", "returning", "drift", "impulse"], down: ["swing", "drift", "impulse"]}

const initial = (place: Place, start: Start): Vector => {
    const [a, b] = PLANTS[place]
    const rate = Math.sqrt(Math.abs(a[3][1]))
    const along = a[2][1] / a[3][1]           // 이 mode에서 카트의 변위를 각도로 나눈 값
    switch (start) {
        case "falling": return times([along, 1, along * rate, rate], 0.02)
        case "returning": return times([along, 1, -along * rate, -rate], 0.5)
        case "swing": return times([along, 1, 0, 0], 0.3)
        case "drift": return [-0.9, 0, 0.6, 0]
        case "impulse": return apply(b, [place === "up" ? 0.05 : 0.6])
    }
}

const eigenvalue = (place: Place, start: Start): Vector => {
    if (start === "drift") return [0, 0]
    const rate = Math.sqrt(Math.abs(PLANTS[place][0][3][1]))
    return place === "down" ? [0, rate] : [start === "returning" ? -rate : rate, 0]
}

// 1 + z + ... + z^order / order!
const powers = ([re, im]: Vector, order: number): Vector => {
    let [term, total] = [[1, 0], [1, 0]]
    for (let k = 1; k <= order; k++) {
        term = [(term[0] * re - term[1] * im) / k, (term[0] * im + term[1] * re) / k]
        total = [total[0] + term[0], total[1] + term[1]]
    }
    return total
}

const visible = ([p, theta]: Vector) => Math.abs(p) <= FAR && Math.abs(theta) <= 1.3

// h마다 갱신하는 근사는 그 사이에 마지막 값을 유지한다.
const march = (ad: Matrix, h: number, x0: Vector): Lane => {
    const states: Vector[] = []
    let [x, taken, left] = [x0, 0, FRAMES]
    for (let i = 0; i < FRAMES; i++) {
        for (; left === FRAMES && (taken + 1) * h <= i * FRAME + 1e-9; taken++) x = apply(ad, x)
        if (left === FRAMES && !visible(x)) left = i
        states.push(x)
    }
    return {states, left}
}

const build = (world: THREE.Group) => {
    const carts = LANES.map((y, i) => new CartPole(COLORS[i], y))
    world.add(floor(2, 0.4), ...LANES.map((y) => rail(FAR, y)), ...carts.map((c) => c.group),
        ...["exact", "RK4", "Euler"].map((name, i) => label(name, [-FAR - 0.35, LANES[i], 0.2], 0.17)))
    return {
        show: ({lanes, base, now}: State) => lanes.forEach(({states}, i) => {
            const [p, theta] = states[now]
            carts[i].pose([Math.min(Math.max(p, -FAR), FAR), base + Math.min(Math.max(theta, -1.5), 1.5)], 0)
        }),
    }
}

const ModesLab = () => {
    const t = useTr()
    const [place, setPlace] = useState<Place>("down")
    const [start, setStart] = useState<Start>("swing")
    const [h, setH] = useState(0.1)
    const lanes = useMemo(() => {
        const [a, b] = PLANTS[place]
        const x = initial(place, start)
        return [march(discretise(a, b, FRAME)[0], FRAME, x), march(truncated(a, b, h, 4)[0], h, x), march(truncated(a, b, h, 1)[0], h, x)]
    }, [place, start, h])
    const trace = useMemo(() => lanes[0].states.map((_, i) => i), [lanes])
    const play = usePlayback(trace, FRAME)
    const state = useMemo(() => ({lanes, base: place === "up" ? 0 : Math.PI, now: play.frame}), [lanes, place, play.frame])
    const names: Record<Start, string> = {
        falling: "λ = +4.43", returning: "λ = −4.43", swing: "λ = ±4.43j", drift: "λ = 0", impulse: t("impulse on the cart", "카트에 가한 impulse"),
    }
    const z = eigenvalue(place, start).map((v) => v * h)
    const size = (order: number) => Math.hypot(...powers(z, order)).toFixed(4)
    const time = trace.map((i) => i * FRAME)
    const seen = ({states, left}: Lane, i: number) => states.map((x, k) => (k <= left ? x[i] : NaN))
    return (
        <div className="lab">
            <Chips<Place> value={place} options={[["down", "hanging"], ["up", "upright"]]} onChange={(p) => {
                setPlace(p)
                if (!STARTS[p].includes(start)) setStart(STARTS[p][0])
            }}/>
            <Chips<Start> value={start} options={STARTS[place].map((s) => [s, names[s]])} onChange={setStart}/>
            <Figure view={{from: [1.6, -4.6, 2.6], target: [-0.1, 0, 0.2]}} build={build} state={state}
                    label={t("Three cart-poles moved by the exact solution, RK4 and the explicit Euler method", "정확한 해, RK4, explicit Euler로 움직이는 cart-pole 세 대")}/>
            <Player play={play} unit={`${(play.frame * FRAME).toFixed(2)} s`}/>
            <div className="sliders"><Slider name="step h" unit="s" value={h} range={[0.01, 0.7, 0.01]} onChange={setH}/></div>
            <Readout items={[
                [t("exact |exp(λh)|", "정확한 값 |exp(λh)|"), Math.exp(z[0]).toFixed(4)], [t("RK4, |R₄(λh)|", "RK4 |R₄(λh)|"), size(4)],
                [t("explicit Euler, |1 + λh|", "explicit Euler |1 + λh|"), size(1)],
            ]}/>
            <div className="charts">
                {[1, 0].map((i) => (
                    <Chart key={i} compact x={time} xLabel={t("time (s)", "시간(s)")} yLabel={i ? t("angle from the equilibrium point (rad)", "equilibrium point에서 잰 각도(rad)") : t("cart position (m)", "카트 위치(m)")}
                           cursor={play.frame} range={i ? [-1.2, 1.2] : [-2, 2]} series={[
                               {name: "exact", slot: 1, values: seen(lanes[0], i)}, {name: "RK4", slot: 3, values: seen(lanes[1], i)}, {name: "Euler", slot: 2, values: seen(lanes[2], i)},
                           ]}/>
                ))}
            </div>
            <p className="hint">{t(
                "Figure 1. Three copies of the linearized cart-pole without input. The exact solution uses the matrix exponential. RK4 and the explicit Euler method advance once per step h and hold their state in between. A copy stops when it reaches the end of the rail or an angle of 1.3 rad. The first row selects the equilibrium point, the second the mode that the initial state excites. The impulse excites several modes, and the readout then refers to the eigenvalue ±4.43j or +4.43.",
                "그림 1. 입력이 없는 선형화한 cart-pole 세 대이다. 정확한 해는 matrix exponential로 구한다. RK4와 explicit Euler는 step h마다 한 번 계산하고 그 사이에는 상태를 유지한다. 레일 끝이나 각도 1.3 rad에 이르면 멈춘다. 첫 줄에서 equilibrium point를, 둘째 줄에서 초기 상태에 포함된 mode를 고른다. Impulse는 여러 mode를 동시에 일으키며, 이때 표시한 값은 eigenvalue ±4.43j 또는 +4.43에 대한 것이다.")}</p>
        </div>
    )
}

export default ModesLab
