import {regulate} from "../engine/limits"
import {balance} from "../engine/scenarios"

export interface Request {
    angle: number
    tolerance: number
}

export interface Reply extends Request {
    cold: number[]
    warm: number[]
}

// QP를 80번 풀기 때문에 슬라이더를 움직이는 동안 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data: {angle, tolerance}}: MessageEvent<Request>) => {
    const [cold, warm] = [false, true].map((w) => regulate(balance(15), [0.3, angle, 0, 0], 40, {tolerance, limit: 1000}, w).iterations)
    const reply: Reply = {angle, tolerance, cold, warm}
    postMessage(reply)
}
