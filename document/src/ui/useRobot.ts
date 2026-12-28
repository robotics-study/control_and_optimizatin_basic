import {useEffect, useState} from "react"
import * as THREE from "three"
import {loadRobot} from "./robotModel"

// 로봇의 mesh를 한 번 읽는다. 읽는 동안에는 robot이 null이다.
export const useRobot = (name: Parameters<typeof loadRobot>[0]): {robot: THREE.Group[] | null; error: string | null} => {
    const [robot, setRobot] = useState<THREE.Group[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        let gone = false
        loadRobot(name).then((r) => !gone && setRobot(r), (e: unknown) => !gone && setError(String(e)))
        return () => {
            gone = true
        }
    }, [name])
    return {robot, error}
}
