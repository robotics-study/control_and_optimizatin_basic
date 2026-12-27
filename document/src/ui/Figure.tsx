import {useEffect} from "react"
import * as THREE from "three"
import {Point, useWorld} from "./solid"
import StageBox from "./StageBox"
import {Stage} from "./useScene"

export interface Handle<S> {
    show: (state: S) => void
}

interface FigureProps<S> {
    view: {from: Point; target?: Point; fov?: number}
    build: (world: THREE.Group, stage: Stage) => Handle<S>
    state: S
    label: string
}

// 상태가 바뀔 때마다 show를 불러 다시 그리는 3D 그림
const Figure = <S,>({view, build, state, label}: FigureProps<S>) => {
    const {box, handle, error, move} = useWorld(view, (world, stage) => {
        const {show} = build(world, stage)
        return {
            show: (s: S) => {
                show(s)
                stage.redraw()
            },
        }
    })
    useEffect(() => handle?.show(state), [handle, state])
    return <StageBox box={box} error={error} move={move} label={label}/>
}

export default Figure
