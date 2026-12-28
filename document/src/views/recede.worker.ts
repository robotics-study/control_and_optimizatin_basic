import {advance, Controller, cost, LIMIT, Loop, Moment, sample, shift, still} from "../engine/nonlinearMpc"
import {rk4} from "../engine/plants"
import {HANGING, swingMpc} from "../engine/scenarios"

export const CAPPED = 20                    // SQP를 수렴할 때까지 풀 때 한 sample의 QP 수의 상한
export const SAMPLES = 160
const EVERY = 100                           // 중간 결과를 보내는 간격(ms). 수렴하지 않는 sample은 오래 걸리므로 개수가 아니라 시간으로 정한다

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

// 앞부분의 마지막 sample에서 이어 간다.
const resume = (c: Controller, {x, u, plan}: Moment): Loop => ({x: rk4(c.t.task.dynamics, x, [u], c.t.mesh[1]), plan: shift(c, plan)})

onmessage = ({data: {horizon, track, solved, pushes, past}}: MessageEvent<Request>) => {
    const c = swingMpc(horizon, track)
    const rest = still(c, HANGING)
    const first = solved && !past[0].length ? sample(c, rest, HANGING, LIMIT).plan : rest
    const runs = past.map((moments) => [...moments])
    const loops = runs.map((moments): Loop => (moments.length ? resume(c, moments[moments.length - 1]) : {x: HANGING, plan: first}))
    const report = (complete: boolean) => {
        const reply: Reply = {runs, costs: runs.map((moments) => cost(c, moments)), complete}
        postMessage(reply)
    }
    const step = (i: number) => {
        const k = runs[i].length
        const start = performance.now()
        const {moment, next} = advance(c, loops[i], [1, CAPPED][i], pushes[k])
        runs[i].push({...moment, ms: performance.now() - start})
        loops[i] = next
    }
    runs.forEach((moments, i) => moments.length || step(i))
    // 밀기 전의 부분을 먼저 보내야 이전 답의 뒷부분이 화면에 남지 않는다.
    report(false)
    let sent = performance.now()
    // 수렴시킨 SQP는 훨씬 오래 걸릴 수 있으므로 real-time iteration을 끝까지 먼저 계산한다.
    runs.forEach((moments, i) => {
        while (moments.length < SAMPLES) {
            step(i)
            if (performance.now() - sent > EVERY) {
                report(false)
                sent = performance.now()
            }
        }
    })
    report(true)
}
