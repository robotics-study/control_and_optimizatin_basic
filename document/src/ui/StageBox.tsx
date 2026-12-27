import {RefObject} from "react"
import {useTr} from "../i18n"
import {Camera} from "./useScene"

interface StageBoxProps {
    box: RefObject<HTMLDivElement>
    error: string | null
    label: string
    move: (use: (camera: Camera) => void) => void
}

// 3D 장면이 들어갈 상자와 시점을 옮기는 버튼.
const StageBox = ({box, error, label, move}: StageBoxProps) => {
    const t = useTr()
    if (error) {
        return <p className="notice">{t("The 3D view is not available", "3D 화면을 열 수 없습니다")}: <code>{error}</code></p>
    }
    const buttons: Array<[string, string, (camera: Camera) => void]> = [
        ["←", t("Move left", "왼쪽으로 이동"), (c) => c.pan(-0.08)],
        ["→", t("Move right", "오른쪽으로 이동"), (c) => c.pan(0.08)],
        ["−", t("Zoom out", "축소"), (c) => c.zoom(1 / 1.25)],
        ["+", t("Zoom in", "확대"), (c) => c.zoom(1.25)],
        ["⟲", t("Reset the view", "시점 초기화"), (c) => c.reset()],
    ]
    return (
        <>
            <div className="stage">
                <div ref={box} role="img" aria-label={label}/>
                <div className="view-buttons">
                    {buttons.map(([sign, name, use]) => (
                        <button key={sign} aria-label={name} title={name} onClick={() => move(use)}>{sign}</button>
                    ))}
                </div>
            </div>
            <p className="hint keys">{t(
                "Drag to rotate, Shift-drag or right-drag to move, Ctrl/⌘ + wheel or pinch to zoom.",
                "끌기: 회전. Shift+끌기 또는 오른쪽 버튼으로 끌기: 이동. Ctrl/⌘+휠 또는 두 손가락: 확대, 축소.")}</p>
        </>
    )
}

export default StageBox
