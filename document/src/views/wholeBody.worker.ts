import {norm, plus} from "../engine/linalg"
import {Moment, Setting, simulate} from "../engine/wholeBody"

export type Request = Setting

export interface Reply {
    setting: Setting
    moments: Moment[]           // 0.01 s 간격
    failed: number
    fell: number | null         // 넘어진 시각(s)
    peak: {error: number; torque: number}
}

const SECONDS = 2.4
const [DT, EVERY] = [0.0025, 4]

// 0.01 s마다 QP를 풀어 1 s 넘게 걸리므로 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data}: MessageEvent<Request>) => {
    const {moments, failed, fell} = simulate(data, SECONDS)
    const reply: Reply = {
        setting: data, moments: moments.filter((_, i) => i % EVERY === 0), failed, fell: fell ? moments.length * DT : null,
        peak: {
            error: Math.max(...moments.map((m) => norm(plus(m.com, m.wanted, -1)))),
            torque: Math.max(...moments.flatMap((m) => m.torque.map(Math.abs))),
        },
    }
    postMessage(reply)
}
