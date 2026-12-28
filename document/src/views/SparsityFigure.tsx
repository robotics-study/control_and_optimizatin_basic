import {useMemo, useState} from "react"
import {fill, matrix, work} from "../engine/kkt"
import {swingProgram} from "../engine/scenarios"
import {guess, Method, reduce, write} from "../engine/transcription"
import {useTr} from "../i18n"
import {Chips, Readout} from "../ui/controls"

const N = 5
const SIDE = 460

type Order = "blocks" | "stages"

// Lagrangian의 Hessian과 defect의 Jacobian으로 만든 KKT matrix에서 0이 아닌 자리
const SparsityFigure = () => {
    const t = useTr()
    const [method, setMethod] = useState<Method>("simpson")
    const [order, setOrder] = useState<Order>("stages")
    const {cells, size, counts} = useMemo(() => {
        const at = swingProgram(N, method, 0.8)
        const {xs, ...rest} = guess(at)
        // 직선 위의 점에서는 우연히 0이 되는 도함수가 있어 상태를 조금씩 옮긴다.
        const w = write(at, {...rest, xs: xs.map((x, k) => x.map((v, i) => v + 0.1 * Math.sin(3 * k + i + 1))), us: rest.us.map(() => 1), mids: rest.mids.map(() => 1)})
        const y = Array.from({length: 4 * N}, (_, i) => Math.cos(i))
        const {hessian: P, jacobian: A, kept} = reduce(at, w, y)
        const program = {P: P.map((row) => row.map((v) => (Math.abs(v) > 1e-7 ? v : 0))), A: A.map((row) => row.map((v) => (Math.abs(v) > 1e-9 ? v : 0))), q: P.map(() => 0), b: A.map(() => 0)}
        const k = matrix(program)
        const every = k.map((_, i) => i)
        // 방정식 y_{k-1}은 상태 z_k의 바로 뒤에 놓고, 마지막 stage를 먼저 소거한다.
        const stage = (i: number) => (i < kept.length ? Math.floor(kept[i] / 7) : Math.floor((i - kept.length) / 4) + 1)
        const place = order === "blocks" ? every : [...every].sort((a, b) => stage(b) - stage(a) || a - b)
        const born = fill(k, place)
        return {
            size: k.length, counts: work(born),
            cells: place.flatMap((i, row) => place.flatMap((j, col) => {
                const first = born[Math.max(row, col)][Math.min(row, col)]
                return first < 0 ? [] : [{row, col, kind: first > 0 ? "fill" : i < kept.length && j < kept.length ? "cost" : "link"}]
            })),
        }
    }, [method, order])
    const side = SIDE / size
    const color = {cost: "#338ced", link: "#00a888", fill: "#e76624"}
    return (
        <div className="lab">
            <Chips value={method} onChange={setMethod} options={[["shooting", "multiple shooting"], ["trapezoidal", "trapezoidal"], ["simpson", "Hermite-Simpson"]]}/>
            <Chips value={order} onChange={setOrder} options={[["stages", t("ordered by stages", "stage 순서")], ["blocks", t("unknowns, then multipliers", "미지수 다음에 multiplier")]]}/>
            <svg viewBox={`0 0 ${SIDE} ${SIDE}`} role="img" style={{width: "100%", maxWidth: SIDE, display: "block", margin: "0 auto"}}
                 aria-label={t("Nonzero entries of the KKT matrix", "KKT matrix에서 0이 아닌 원소")}>
                <rect width={SIDE} height={SIDE} fill="none" stroke="#94a3b8"/>
                {cells.map(({row, col, kind}) => <rect key={`${row},${col}`} x={col * side} y={row * side} width={side * 0.9} height={side * 0.9} fill={color[kind as keyof typeof color]}/>)}
            </svg>
            <Readout items={[
                [t("size of the KKT matrix", "KKT matrix의 크기"), `${size} × ${size}`],
                [t("nonzero entries below the diagonal", "대각선 아래에서 0이 아닌 원소"), counts.before],
                [t("entries of the factor L", "인수 L의 원소"), counts.after],
                [t("multiplications and divisions", "곱셈과 나눗셈"), counts.products],
            ]}/>
            <p className="hint">{t(
                `Figure 1. KKT matrix of the swing-up with N = ${N} intervals, without the inequalities, whose terms only change entries inside a stage. Blue: Hessian of the Lagrangian. Green: derivatives of the defects. Orange: entries that elimination from the upper left creates.`,
                `그림 1. 구간이 N = ${N}개인 swing-up의 KKT matrix. 부등식은 넣지 않았으며, 부등식의 항은 한 stage 안의 원소만 바꾼다. 파랑: Lagrangian의 Hessian. 초록: defect의 도함수. 주황: 왼쪽 위에서 시작하는 소거가 새로 만드는 원소.`)}</p>
        </div>
    )
}

export default SparsityFigure
