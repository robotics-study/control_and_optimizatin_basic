import {bent, Detour, program} from "../engine/detour"
import {detour} from "../engine/scenarios"
import {Result, solve} from "../engine/sqp"

export interface Request {
    wall: number
    bend: number
    correction: boolean
}

export interface Reply extends Result {
    task: Detour
}

// 좁은 복도에서는 QP를 수십 번 풀어 0.3 s까지 걸리므로 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data: {wall, bend, correction}}: MessageEvent<Request>) => {
    const task = detour(wall)
    const reply: Reply = {...solve(program(task), bent(task, bend), {correction}), task}
    postMessage(reply)
}
