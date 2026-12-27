import {ReactNode} from "react"
import {useTr} from "../i18n"
import {Playback} from "./usePlayback"

interface SliderProps {
    name: ReactNode
    value: number
    range: [number, number, number]     // 최소, 최대, 간격
    unit?: string
    onChange: (v: number) => void
}

export const Slider = ({name, value, range: [min, max, step], unit = "", onChange}: SliderProps) => (
    <label className="slider">
        <span>{name}</span>
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))}/>
        <output>{Number(value.toFixed(3))}{unit && ` ${unit}`}</output>
    </label>
)

interface ChipsProps<K extends string> {
    options: Array<[K, string]>
    value: K
    onChange: (k: K) => void
}

export const Chips = <K extends string>({options, value, onChange}: ChipsProps<K>) => (
    <div className="row" role="group">
        {options.map(([k, name]) => (
            <button key={k} className={k === value ? "chip on" : "chip"} aria-pressed={k === value} onClick={() => onChange(k)}>{name}</button>
        ))}
    </div>
)

export const Toggle = ({name, value, onChange}: {name: string; value: boolean; onChange: (v: boolean) => void}) => (
    <label className="toggle"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)}/>{name}</label>
)

// 재생 단추와 위치 막대
export const Player = ({play, unit}: {play: Playback; unit: string}) => {
    const t = useTr()
    return (
        <div className="row player">
            <button className="primary" onClick={play.toggle}>{play.playing ? t("Pause", "멈춤") : t("Run", "실행")}</button>
            <input type="range" min={0} max={play.last} value={play.frame} aria-label={t("Position", "재생 위치")}
                   onChange={(e) => play.seek(Number(e.target.value))}/>
            <output>{unit}</output>
        </div>
    )
}

// 이름과 값을 나란히 적은 줄
export const Readout = ({items}: {items: Array<[ReactNode, ReactNode]>}) => (
    <dl className="readout">
        {items.map(([name, value], i) => <div key={i}><dt>{name}</dt><dd>{value}</dd></div>)}
    </dl>
)
