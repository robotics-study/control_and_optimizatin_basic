import {useCallback, useEffect, useState} from "react"

export interface Playback {
    frame: number
    last: number
    playing: boolean
    toggle: () => void
    seek: (frame: number) => void
}

// 미리 계산한 궤적을 실제 시간에 맞춰 넘긴다. 궤적이 바뀌면 처음으로 돌아간다.
export const usePlayback = (trace: unknown[], dt: number): Playback => {
    const last = trace.length - 1
    const [state, setState] = useState({frame: 0, playing: false})
    useEffect(() => setState({frame: 0, playing: false}), [trace])
    const {playing} = state
    useEffect(() => {
        if (!playing) return
        let id = 0
        let before = performance.now()
        let left = 0
        const tick = (now: number) => {
            left += (now - before) / 1000
            before = now
            const passed = Math.floor(left / dt)
            left -= passed * dt
            if (passed) setState((s) => (s.frame + passed >= last ? {frame: last, playing: false} : {...s, frame: s.frame + passed}))
            id = requestAnimationFrame(tick)
        }
        id = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(id)
    }, [playing, dt, last])
    const toggle = useCallback(() => setState((s) => (
        s.playing ? {...s, playing: false} : {frame: s.frame >= last ? 0 : s.frame, playing: true})), [last])
    const seek = useCallback((frame: number) => setState({frame, playing: false}), [])
    return {frame: Math.min(state.frame, last), last, playing, toggle, seek}
}
