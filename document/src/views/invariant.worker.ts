import {feasibleSets, Plan, simulate} from "../engine/invariant"
import {apply, dot, Vector} from "../engine/linalg"
import {Polytope, vertices} from "../engine/polytope"
import {cart, leaning} from "../engine/scenarios"

export interface Request {
    system: "cart" | "pendulum"
    steps: number               // prediction horizon N
    limit: number               // input limit
    held: boolean               // terminal set을 쓰는지
    start: Vector
}

export interface Reply {
    request: Request
    sets: Vector[][]            // X_0 ... X_N의 꼭짓점
    target: Vector[]            // LQR의 maximal admissible set
    xs: Vector[]
    plans: Plan[]
    stages: number[]            // 닫힌 루프의 stage cost
}

const LENGTH = 40

// N = 12이면 QP 40개를 푸는 데 0.2 s 정도 걸리므로 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data: request}: MessageEvent<Request>) => {
    const {system, steps, limit, held, start} = request
    const full = system === "cart" ? cart(steps, 0.05, limit) : leaning(steps, limit)
    const mpc = held ? full : {...full, terminal: full.plant.states}
    const {xs, plans} = simulate(mpc, start, LENGTH)
    const corners = (p: Polytope) => vertices(p)
    const reply: Reply = {
        request, xs, plans, sets: feasibleSets(mpc.plant, mpc.terminal, steps).map(corners), target: corners(full.terminal),
        stages: plans.map(({inputs}, k) => (dot(xs[k], apply(mpc.q, xs[k])) + dot(inputs[0], apply(mpc.r, inputs[0]))) / 2),
    }
    postMessage(reply)
}
