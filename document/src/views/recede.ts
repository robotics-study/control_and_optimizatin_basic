import {Moment} from "../engine/nonlinearMpc"

// worker와 화면이 함께 쓴다. 화면이 worker 파일을 import하면 그 onmessage가 페이지의 창에도 설치된다.

export const CAPPED = 20                    // SQP를 수렴할 때까지 풀 때 한 sample의 QP 수의 상한
export const SAMPLES = 160

export interface Timed extends Moment {
    ms: number                              // 이 sample을 계산한 시간
}

export interface Request {
    horizon: number
    track: number
    solved: boolean                         // 첫 계획을 미리 수렴시켜 두는지
    pushes: Record<number, number>          // sample 번호와 막대 끝의 impulse(N s)
    past: Timed[][]                         // 다시 계산하지 않을 앞부분, RTI와 수렴시킨 SQP
}

export interface Reply {
    runs: Timed[][]
    costs: number[]
    complete: boolean
}
