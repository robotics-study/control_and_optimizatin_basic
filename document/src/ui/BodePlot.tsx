import {PointerEvent, useRef} from "react"

export interface Corner {
    name: string
    at: number                      // rad/s
    slot: 1 | 2 | 3
    onMove: (w: number) => void
}

interface BodePlotProps {
    size: (w: number) => number
    phase: (w: number) => number                    // radian, 연속
    straight: (w: number) => [number, number]       // 점근선
    crossover: number | null
    corners: Corner[]
    labels: {size: string; phase: string; frequency: string; exact: string; asymptote: string}
}

const [W, H, L, R, T, B] = [420, 220, 46, 12, 12, 36]
const [LOW, HIGH] = [-2, 2]                         // log10 ω의 범위
const BAND = Array.from({length: 321}, (_, i) => 10 ** (LOW + (HIGH - LOW) * i / 320))
const px = (w: number) => L + (Math.log10(w) - LOW) / (HIGH - LOW) * (W - L - R)

// 가로축이 log ω인 magnitude plot과 phase plot. Corner frequency는 끌어서 옮긴다.
const BodePlot = ({size, phase, straight, crossover, corners, labels}: BodePlotProps) => {
    const held = useRef<Corner | null>(null)
    const panel = (name: string, [bottom, top, step]: [number, number, number], unit: string, exact: (w: number) => number, line: (w: number) => number, level: number, handles: boolean) => {
        const py = (v: number) => T + (1 - (Math.min(Math.max(v, bottom), top) - bottom) / (top - bottom)) * (H - T - B)
        // 축 범위를 벗어난 구간은 그리지 않는다. 경계에 붙여 그리면 값이 일정한 것처럼 보인다.
        const curve = (f: (w: number) => number) => {
            const pieces: string[][] = [[]]
            for (const w of BAND) {
                const v = f(w)
                if (v >= bottom && v <= top) pieces[pieces.length - 1].push(`${px(w).toFixed(1)},${py(v).toFixed(1)}`)
                else if (pieces[pieces.length - 1].length) pieces.push([])
            }
            return pieces.map((piece) => piece.join(" "))
        }
        const drag = (e: PointerEvent<SVGSVGElement>) => {
            if (!held.current) return
            const box = e.currentTarget.getBoundingClientRect()
            const x = ((e.clientX - box.left) / box.width * W - L) / (W - L - R)
            // 끄는 동안 이름이 같은 손잡이의 최신 함수를 쓴다.
            corners.find((c) => c.name === held.current?.name)?.onMove(10 ** (LOW + Math.min(Math.max(x, 0), 1) * (HIGH - LOW)))
        }
        const release = () => {
            held.current = null
        }
        return (
            <figure className="chart">
                <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${name}, ${labels.frequency}`} onPointerMove={drag} onPointerUp={release} onPointerCancel={release}>
                    {Array.from({length: (top - bottom) / step + 1}, (_, i) => bottom + i * step).map((v) => (
                        <g key={v}><line x1={L} x2={W - R} y1={py(v)} y2={py(v)} className="grid"/><text x={L - 6} y={py(v) + 4} textAnchor="end">{v}</text></g>
                    ))}
                    {[-2, -1, 0, 1, 2].map((v) => <text key={v} x={px(10 ** v)} y={H - 20} textAnchor="middle">{10 ** v}</text>)}
                    <text x={(W + L) / 2} y={H - 4} textAnchor="middle">{labels.frequency}</text>
                    <line x1={L} x2={W - R} y1={py(level)} y2={py(level)} className="limit"/>
                    {crossover !== null && crossover >= 10 ** LOW && crossover <= 10 ** HIGH && <line x1={px(crossover)} x2={px(crossover)} y1={T} y2={H - B} className="cross"/>}
                    {curve(line).map((piece, i) => <polyline key={i} fill="none" className="slot2" strokeWidth="1.5" strokeDasharray="6 4" points={piece}/>)}
                    {curve(exact).map((piece, i) => <polyline key={i} fill="none" className="slot1" strokeWidth="2" strokeLinejoin="round" points={piece}/>)}
                    {handles && corners.map((c) => (
                        <g key={c.name} style={{cursor: "ew-resize", touchAction: "none"}} onPointerDown={(e) => {
                            e.preventDefault()
                            e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId)
                            held.current = c
                        }}>
                            <circle cx={px(Math.max(c.at, 10 ** LOW))} cy={py(line(c.at))} r="15" fill="transparent"/>
                            <circle cx={px(Math.max(c.at, 10 ** LOW))} cy={py(line(c.at))} r="6" className={`slot${c.slot} mark`}/>
                            <text x={px(Math.max(c.at, 10 ** LOW))} y={py(line(c.at)) - 11} textAnchor="middle">{c.name}</text>
                        </g>
                    ))}
                </svg>
                <figcaption>
                    <span>{name} ({unit})</span>
                    <span><i className="slot1"/>{labels.exact}</span>
                    <span><i className="slot2"/>{labels.asymptote}</span>
                </figcaption>
            </figure>
        )
    }
    const decibel = (v: number) => 20 * Math.log10(v)
    const degree = (v: number) => v * 180 / Math.PI
    return (
        <div className="charts">
            {panel(labels.size, [-60, 80, 20], "dB", (w) => decibel(size(w)), (w) => decibel(straight(w)[0]), 0, true)}
            {panel(labels.phase, [-450, -90, 45], "°", (w) => degree(phase(w)), (w) => degree(straight(w)[1]), -180, false)}
        </div>
    )
}

export default BodePlot
