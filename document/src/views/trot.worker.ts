import {Moment, Setting, simulate} from "../engine/trot"

export type Request = Setting

export interface Reply {
    setting: Setting
    moments: Moment[]           // 0.01 s 간격
    failed: number
    fell: number | null         // 넘어진 시각(s)
}

const SECONDS = 3
const [DT, EVERY] = [0.0025, 4]

// 0.04 s마다 QP를 풀고 접촉을 0.0025 s마다 계산하여 1 s 넘게 걸리므로 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data}: MessageEvent<Request>) => {
    const {moments, failed, fell} = simulate(data, SECONDS)
    const reply: Reply = {setting: data, moments: moments.filter((_, i) => i % EVERY === 0), failed, fell: fell ? moments.length * DT : null}
    postMessage(reply)
}
