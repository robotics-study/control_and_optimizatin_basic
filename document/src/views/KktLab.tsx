import {useMemo, useState} from "react"
import * as THREE from "three"
import {fill, horizon, matrix, Order, orders, Solution, solveOrdered, work} from "../engine/kkt"
import {diag, Matrix, Vector} from "../engine/linalg"
import {balance, Q, R} from "../engine/scenarios"
import {useTr} from "../i18n"
import {CartPole, rail, shadow} from "../ui/cartpole"
import Chart from "../ui/Chart"
import {Chips, Player, Readout, Slider} from "../ui/controls"
import Figure from "../ui/Figure"
import {block, INK, refill} from "../ui/solid"
import {usePlayback} from "../ui/usePlayback"

const HALF = 1.5                    // 행렬을 그리는 정사각형의 반폭
const START: Vector = [0.3, 0.2, 0, 0]
const LONGEST = 8
const HORIZONS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]
const NAMES: Order[] = ["blocks", "stages", "condensed"]
const {a, b, terminal} = balance(1)

interface State {
    born: Matrix
    done: number            // 소거한 열의 수
    plan: Solution | null
}

const program = (steps: number) => horizon(a, b, diag(Q), [[R]], terminal.P, START, steps)
const patterns = (steps: number) => orders(4, 1, steps)
const products = (steps: number, name: Order) => work(fill(matrix(program(steps)), patterns(steps)[name])).products

const build = (world: THREE.Group) => {
    const cells = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), (9 * LONGEST) ** 2)
    const plans = new THREE.Group()
    const cart = new CartPole(INK.blue)
    const stand = new THREE.Group()
    stand.position.set(0, 1.95, 0)
    stand.add(rail(1.5), cart.group, plans)
    cells.frustumCulled = false
    cart.pose(START, 0)
    world.add(block([2 * HALF, 2 * HALF, 0.02], INK.steel, [0, 0, -0.02], 0.1), cells, stand)
    const [place, color] = [new THREE.Matrix4(), new THREE.Color()]
    return {
        show: ({born, done, plan}: State) => {
            const side = 2 * HALF / born.length
            let used = 0
            born.forEach((row, i) => row.forEach((_, j) => {
                const step = i >= j ? born[i][j] : born[j][i]
                if (step < 0 || step > done) return
                const passed = Math.min(i, j) < done
                const tall = passed ? 0.02 : 0.1
                place.makeScale(side * 0.86, side * 0.86, tall).setPosition((j + 0.5) * side - HALF, HALF - (i + 0.5) * side, tall / 2)
                cells.setMatrixAt(used, place)
                cells.setColorAt(used++, color.set(step ? INK.orange : passed ? INK.gray : INK.blue))
            }))
            cells.count = used
            cells.instanceMatrix.needsUpdate = true
            if (cells.instanceColor) cells.instanceColor.needsUpdate = true
            const states = plan ? Array.from({length: plan.x.length / 5}, (_, k) => plan.x.slice(5 * k + 1, 5 * k + 5)) : []
            cart.pose(START, plan ? plan.x[0] : 0)
            refill(plans, ...states.map((x) => shadow(x, INK.aqua)))
        },
    }
}

const KktLab = () => {
    const t = useTr()
    const [name, setName] = useState<Order>("blocks")
    const [steps, setSteps] = useState(4)
    const problem = useMemo(() => program(steps), [steps])
    const order = useMemo(() => patterns(steps)[name], [steps, name])
    const born = useMemo(() => fill(matrix(problem), order), [problem, order])
    const found = useMemo(() => solveOrdered(problem, order), [problem, order])
    const frames = useMemo(() => Array.from({length: born.length + 1}, (_, i) => i), [born])
    const play = usePlayback(frames, 0.12)
    const plan = play.frame === play.last ? found : null
    const state = useMemo(() => ({born, done: play.frame, plan}), [born, play.frame, plan])
    const counts = work(born)
    const growth = useMemo(() => NAMES.map((n) => HORIZONS.map((h) => products(h, n))), [])
    const titles: Record<Order, string> = {
        blocks: t("variables, then multipliers", "변수 다음에 multiplier"), stages: t("stage by stage, last first", "마지막 stage의 변수부터"),
        condensed: t("states first, inputs last", "상태 먼저, 입력 나중"),
    }
    return (
        <div className="lab">
            <Chips<Order> value={name} options={NAMES.map((n) => [n, titles[n]])} onChange={setName}/>
            <Figure view={{from: [0, -3.6, 6], target: [0, 0.45, 0]}} build={build} state={state}
                    label={t("Nonzero entries of the KKT matrix during the elimination, and the planned motion", "소거 중인 KKT matrix의 nonzero와 계획한 움직임")}/>
            <Player play={play} unit={t(`${play.frame} of ${play.last} columns`, `${play.last}열 중 ${play.frame}열`)}/>
            <div className="sliders"><Slider name="horizon N" value={steps} range={[1, LONGEST, 1]} onChange={setSteps}/></div>
            <Readout items={[
                [t("size of K", "K의 크기"), `${born.length} × ${born.length}`],
                [t("nonzeros below the diagonal: K, L", "대각선 아래의 nonzero: K, L"), `${counts.before}, ${counts.after}`],
                [t("multiplications", "곱셈 횟수"), counts.products],
                [t("positive, negative pivots", "양수 pivot, 음수 pivot"), `${found.d.filter((v) => v > 0).length}, ${found.d.filter((v) => v < 0).length}`],
                [t("first input u₀", "첫 입력 u₀"), plan ? `${plan.x[0].toFixed(3)} N` : t("after the last column", "마지막 열을 소거한 뒤")],
            ]}/>
            <Chart x={HORIZONS} start={2} log xLabel="horizon N" yLabel={t("multiplications of the factorisation", "분해에 필요한 곱셈 횟수")}
                   series={NAMES.map((n, i) => ({name: titles[n], slot: ([1, 3, 2] as const)[i], values: growth[i]}))}/>
            <p className="hint">{t(
                "Figure 1. KKT matrix of linear quadratic control of the cart-pole over N steps of 0.05 s, permuted into the selected order. Blue: entries of K. Orange: fill-in created so far. Flat: eliminated rows and columns. After the last column the solution is known: the red arrow is the first input and the transparent carts are the planned states, which do not depend on the order.",
                "그림 1. 0.05초 간격 N단계에 대한 cart-pole의 linear quadratic control 문제에서 KKT matrix를 선택한 순서로 재배열한 것이다. 파랑은 K의 원소, 주황은 지금까지 생긴 fill-in이다. 소거가 끝난 행과 열은 납작하게 그린다. 마지막 열을 소거하면 해를 얻는다. 빨간 화살표는 첫 입력, 반투명한 카트는 계획한 상태이며 소거 순서와 관계없이 같다.")}</p>
        </div>
    )
}

export default KktLab
