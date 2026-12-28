import {useId} from "react"
import {Complex} from "../engine/poles"

interface Curve {
    name: string
    slot: 1 | 2 | 3
    points: Complex[]           // ω > 0에서의 L(jω)
}

const [W, H] = [420, 300]
const [LEFT, RIGHT, TOP] = [-4.2, 1.8, 2.1]             // 그리는 범위
const SCALE = (W - 24) / (RIGHT - LEFT)
const px = (re: number) => 12 + (re - LEFT) * SCALE
const py = (im: number) => 10 + (TOP - im) * SCALE
const FAR = 50                  // 이보다 먼 점은 화면 밖에 두면 된다

// Critical point 주위를 크기의 압축 없이 그린 Nyquist plot. 원은 LQR의 loop가 들어가지 않는 원판이다.
const NyquistPlot = ({curves, label, disk}: {curves: Curve[]; label: string; disk: string}) => {
    const clip = useId()
    const near = ([re, im]: Complex): Complex => {
        const f = Math.min(1, FAR / Math.hypot(re, im))
        return [f * re, f * im]
    }
    return (
        <figure className="chart">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
                <clipPath id={clip}><rect x="0" y="0" width={W} height={H - 22}/></clipPath>
                <g clipPath={`url(#${clip})`}>
                    {[-4, -3, -2, -1, 0, 1].map((v) => <line key={v} x1={px(v)} x2={px(v)} y1="0" y2={H - 22} className="grid"/>)}
                    {[-1, 0, 1, 2].map((v) => <line key={v} x1="0" x2={W} y1={py(v)} y2={py(v)} className="grid"/>)}
                    <circle cx={px(-1)} cy={py(0)} r={SCALE} className="limit" fill="none"/>
                    {curves.map((c) => (
                        <polyline key={c.name} fill="none" className={`slot${c.slot}`} strokeWidth="2" strokeLinejoin="round"
                                  points={c.points.map(near).map(([re, im]) => `${px(re).toFixed(1)},${py(im).toFixed(1)}`).join(" ")}/>
                    ))}
                    <path d={`M${px(-1) - 5},${py(0) - 5}l10,10m0,-10l-10,10`} stroke="var(--text)" strokeWidth="2"/>
                </g>
                {[-4, -3, -2, -1, 0, 1].map((v) => <text key={v} x={px(v)} y={H - 6} textAnchor="middle">{String(v).replace("-", "−")}</text>)}
                <text x={px(-1)} y={py(1) - 5} textAnchor="middle">{disk}</text>
            </svg>
            <figcaption><span>{label}</span>{curves.map((c) => <span key={c.name}><i className={`slot${c.slot}`}/>{c.name}</span>)}</figcaption>
        </figure>
    )
}

export default NyquistPlot
