import {PointerEvent, useState} from "react"
import {useTr} from "../i18n"
import {scientific} from "./numbers"

export interface Series {
    name: string
    slot: 1 | 2 | 3             // 색은 순위가 아니라 대상에 붙는다. 같은 대상은 모든 그림에서 같은 번호를 쓴다.
    values: number[]
}

interface ChartProps {
    x: number[]
    series: Series[]
    xLabel: string
    yLabel: string
    limits?: Array<{y: number; name: string}>       // 가로 점선
    cursor?: number             // 재생 위치
    log?: boolean
    range?: [number, number]
    start?: number              // 가로축의 왼쪽 끝
    compact?: boolean           // 두 그래프를 나란히 놓을 때
}

const [H, L, R, T, B] = [220, 52, 14, 12, 38]

const nice = (span: number): number => {
    const power = 10 ** Math.floor(Math.log10(span))
    return power * ([1, 2, 5, 10].find((m) => m * power >= span) ?? 10)
}

const show = (v: number): string => (v === 0 ? "0" : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e4 ? scientific(v).replace(/^1\.0·/, "") : String(Number(v.toPrecision(3))))

// 여러 값을 같은 축에 그린 꺾은선. 포인터를 올리면 그 위치의 값을 읽는다.
const Chart = ({x, series, xLabel, yLabel, limits = [], cursor, log = false, range, start = 0, compact = false}: ChartProps) => {
    const W = compact ? 420 : 620
    const t = useTr()
    const [hover, setHover] = useState<number | null>(null)
    const scale = (v: number) => (log ? Math.log10(Math.max(v, 1e-14)) : v)
    const all = [...series.flatMap((s) => s.values), ...limits.map((l) => l.y)].map(scale).filter(Number.isFinite)
    const [low, high] = range ?? [Math.min(...all), Math.max(...all)]
    const step = log ? Math.max(1, Math.ceil((high - low) / 5)) : nice(Math.max(high - low, 1e-9) / 4)
    const [bottom, top] = [Math.floor(low / step) * step, Math.max(Math.ceil(high / step) * step, Math.floor(low / step) * step + step)]
    const ticks = Array.from({length: Math.round((top - bottom) / step) + 1}, (_, i) => bottom + i * step)
    const last = x[x.length - 1]
    const end = last > start ? last : start + 1        // 점이 하나뿐이면 축의 길이가 0이 된다
    const px = (v: number) => L + (v - start) / (end - start) * (W - L - R)
    const py = (v: number) => T + (1 - (Math.min(Math.max(scale(v), bottom), top) - bottom) / (top - bottom)) * (H - T - B)
    const xStep = nice((end - start) / (compact ? 4 : 5))
    const first = Math.ceil(start / xStep - 1e-9)
    const xTicks = Array.from({length: Math.floor(end / xStep + 1e-9) - first + 1}, (_, i) => (first + i) * xStep)
    const nearest = (v: number) => x.reduce((best, e, i) => (Math.abs(e - v) < Math.abs(x[best] - v) ? i : best), 0)
    const read = (e: PointerEvent<SVGSVGElement>) => {
        const box = e.currentTarget.getBoundingClientRect()
        setHover(nearest(((e.clientX - box.left) / box.width * W - L) / (W - L - R) * (end - start) + start))
    }
    const spot = hover ?? (cursor === undefined ? null : Math.min(cursor, x.length - 1))
    const rows = Array.from({length: Math.min(9, x.length)}, (_, i) => Math.round(i * (x.length - 1) / Math.max(Math.min(9, x.length) - 1, 1)))
    return (
        <figure className={compact ? "chart" : "chart alone"}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${yLabel}, ${xLabel}`} onPointerMove={read} onPointerLeave={() => setHover(null)}>
                {ticks.map((v) => (
                    <g key={v}>
                        <line x1={L} x2={W - R} y1={py(log ? 10 ** v : v)} y2={py(log ? 10 ** v : v)} className="grid"/>
                        <text x={L - 8} y={py(log ? 10 ** v : v) + 4} textAnchor="end">{log ? `1e${v}` : show(v)}</text>
                    </g>
                ))}
                {xTicks.map((v) => <text key={v} x={px(v)} y={H - 20} textAnchor="middle">{show(v)}</text>)}
                <text x={(W + L) / 2} y={H - 4} textAnchor="middle">{xLabel}</text>
                {limits.map((l) => (
                    <g key={l.name + l.y}>
                        <line x1={L} x2={W - R} y1={py(l.y)} y2={py(l.y)} className="limit"/>
                        <text x={W - R} y={py(l.y) - 5} textAnchor="end">{l.name}</text>
                    </g>
                ))}
                {series.map((s) => (
                    <polyline key={s.name} fill="none" className={`slot${s.slot}`} strokeWidth="2" strokeLinejoin="round"
                              points={s.values.map((v, i) => (Number.isFinite(v) ? `${px(x[i])},${py(v)}` : "")).join(" ")}/>
                ))}
                {spot !== null && <line x1={px(x[spot])} x2={px(x[spot])} y1={T} y2={H - B} className="cross"/>}
                {spot !== null && series.filter((s) => Number.isFinite(s.values[spot])).map((s) => (
                    <circle key={s.name} cx={px(x[spot])} cy={py(s.values[spot])} r="4" className={`slot${s.slot} mark`}/>
                ))}
            </svg>
            <figcaption>
                <span>{yLabel}{spot !== null && ` · ${show(x[spot])}`}</span>
                {series.map((s) => (
                    <span key={s.name}><i className={`slot${s.slot}`}/>{s.name}{spot !== null && Number.isFinite(s.values[spot]) && <b> {show(s.values[spot])}</b>}</span>
                ))}
            </figcaption>
            <details>
                <summary>{t("Values as a table", "표로 보기")}</summary>
                <table>
                    <thead><tr><th>{xLabel}</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
                    <tbody>{[...new Set(rows)].map((i) => (
                        <tr key={i}><td>{show(x[i])}</td>{series.map((s) => <td key={s.name}>{Number.isFinite(s.values[i]) ? show(s.values[i]) : "–"}</td>)}</tr>
                    ))}</tbody>
                </table>
            </details>
        </figure>
    )
}

export default Chart
