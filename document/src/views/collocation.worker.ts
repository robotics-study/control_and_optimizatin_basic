import {swingProgram} from "../engine/scenarios"
import {adapt, Method, optimize, Plan, read, Solved} from "../engine/transcription"

export interface Request {
    method: Method
    intervals: number
    track: number
    adapted: boolean
}

export interface Reply extends Request, Omit<Solved, "plan"> {
    mesh: number[]
    plans: Plan[]           // SQP 반복마다 하나
}

const TOLERANCE = 1e-3

// QP를 수십 번 풀어 1 s가 넘게 걸리기도 하므로 화면이 멈추지 않게 따로 계산한다.
onmessage = ({data}: MessageEvent<Request>) => {
    const start = swingProgram(data.intervals, data.method, data.track)
    const rounds = data.adapted ? adapt(start, TOLERANCE, 5) : [{t: start, solved: optimize(start)}]
    const {t, solved: {plan: _, ...solved}} = rounds[rounds.length - 1]
    const reply: Reply = {...data, ...solved, mesh: t.mesh, plans: solved.steps.map((s) => read(t, s.x))}
    postMessage(reply)
}
