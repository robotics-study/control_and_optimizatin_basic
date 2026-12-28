import {Settings, solve as split} from "../engine/admm"
import {limited} from "../engine/limits"
import {apply, plus, Vector} from "../engine/linalg"
import {solve} from "../engine/qp"
import {balance} from "../engine/scenarios"

export interface Request {
    form: "u" | "v"
    x: Vector
    settings: Partial<Settings>
}

export interface Reply {
    x: Vector
    found: ReturnType<typeof split>
    inputs: Vector[]            // iteration마다의 입력 u
    exact: ReturnType<typeof solve>
}

const problems = limited(balance(15))

// 1000번 반복하면 0.1 s 가까이 걸리므로 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data: {form, x, settings}}: MessageEvent<Request>) => {
    const changed = problems.deviations(x)
    const found = split(form === "v" ? changed.problem : problems.hard(x), settings)
    const inputs = found.path.map((p) => (form === "v" ? plus(apply(changed.turn, p), changed.offset) : p))
    const reply: Reply = {x, found, inputs, exact: solve(problems.hard(x))}
    postMessage(reply)
}
