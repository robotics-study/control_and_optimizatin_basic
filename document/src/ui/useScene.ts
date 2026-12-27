import {useCallback, useEffect, useRef, useState} from "react"
import * as THREE from "three"
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js"

export interface Stage {
    scene: THREE.Scene
    // 다음 화면에서 다시 그린다. 바뀐 것이 없으면 그리지 않는다.
    redraw: () => void
    // 장면이 보이는 동안 화면마다 부른다. 움직임을 줄여 달라고 설정한 독자에게는 부르지 않는다.
    animate: (tick: (seconds: number) => void) => void
    // 그림을 눌렀을 때 맞은 물체와 그 위의 위치를 알려 준다. 돌려준 함수를 부르면 더는 알리지 않는다.
    onPick: (targets: () => THREE.Object3D[], use: (hit: THREE.Intersection) => void) => () => void
}

export interface View {
    from: [number, number, number]
    target?: [number, number, number]
    fov?: number
}

export interface Camera {
    zoom: (factor: number) => void
    // 화면의 가로 방향으로 움직인다. 양수면 오른쪽을 본다.
    pan: (amount: number) => void
    reset: () => void
}

// 3D 장면 하나를 만들고 치운다. build가 돌려준 값은 handle로 넘어온다.
export const useScene = <H,>(view: View, build: (stage: Stage) => H) => {
    const box = useRef<HTMLDivElement>(null)
    const moves = useRef<Camera | null>(null)
    const [handle, setHandle] = useState<H | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const el = box.current
        if (!el) return
        let renderer: THREE.WebGLRenderer
        try {
            renderer = new THREE.WebGLRenderer({antialias: true, alpha: true})
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
            return
        }
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        const canvas = renderer.domElement
        el.appendChild(canvas)
        const scene = new THREE.Scene()
        const sun = new THREE.DirectionalLight(0xffffff, 1.6)
        sun.position.set(-4, 8, 12)
        scene.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.2), sun)
        const camera = new THREE.PerspectiveCamera(view.fov ?? 32, 1, 0.1, 300)
        const target = new THREE.Vector3(...(view.target ?? [0, 0, 0]))
        const offset = new THREE.Vector3(...view.from)
        const controls = new OrbitControls(camera, canvas)
        controls.minDistance = 0.25 * offset.length()
        controls.maxDistance = 4 * offset.length()
        // 세로로 미는 손가락은 페이지를 넘긴다. 두 손가락은 확대와 이동에 쓴다.
        canvas.style.touchAction = "pan-y"
        // 그냥 굴린 휠은 페이지를 넘기고, Ctrl이나 Cmd와 함께 굴리거나 트랙패드를 벌리면 확대한다.
        const wheel = (e: WheelEvent) => {
            if (!e.ctrlKey && !e.metaKey) e.stopPropagation()
        }
        el.addEventListener("wheel", wheel, {capture: true, passive: true})

        let dirty = true
        const redraw = () => {
            dirty = true
        }
        controls.addEventListener("change", redraw)

        const place = () => {
            // 좁은 화면에서는 물러나야 장면의 가로 전체가 들어온다.
            controls.target.copy(target)
            camera.position.copy(target).addScaledVector(offset, Math.max(1, 1.9 / camera.aspect))
            controls.update()
            redraw()
        }
        moves.current = {
            zoom: (factor) => {
                camera.position.sub(controls.target).divideScalar(factor).add(controls.target)
                controls.update()
            },
            pan: (amount) => {
                const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0)
                right.multiplyScalar(amount * camera.position.distanceTo(controls.target))
                camera.position.add(right)
                controls.target.add(right)
                controls.update()
            },
            reset: place,
        }

        const pickers = new Set<(ray: THREE.Raycaster) => void>()
        let down = [0, 0]
        const press = (e: PointerEvent) => {
            down = [e.clientX, e.clientY]
        }
        const click = (e: MouseEvent) => {
            // 장면을 돌리려고 끈 것은 누른 것으로 치지 않는다.
            if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
            const r = canvas.getBoundingClientRect()
            const ray = new THREE.Raycaster()
            ray.setFromCamera(new THREE.Vector2(
                (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera)
            pickers.forEach((pick) => pick(ray))
        }
        canvas.addEventListener("pointerdown", press)
        canvas.addEventListener("click", click)

        const ticks: Array<(seconds: number) => void> = []
        setHandle(build({
            scene, redraw,
            animate: (tick) => ticks.push(tick),
            onPick: (targets, use) => {
                const pick = (ray: THREE.Raycaster) => {
                    const [hit] = ray.intersectObjects(targets(), false)
                    if (hit) use(hit)
                }
                pickers.add(pick)
                return () => void pickers.delete(pick)
            },
        }))

        let placed = false
        const resize = new ResizeObserver(() => {
            const [w, h] = [el.clientWidth, el.clientHeight]
            if (!w || !h) return
            renderer.setSize(w, h)
            camera.aspect = w / h
            camera.updateProjectionMatrix()
            if (!placed) place()
            placed = true
            redraw()
        })
        resize.observe(el)
        let visible = false
        const seen = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
        })
        seen.observe(el)
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches
        let frame = 0
        const draw = (now: number) => {
            frame = requestAnimationFrame(draw)
            if (!visible) return
            if (ticks.length && !still) {
                ticks.forEach((tick) => tick(now / 1000))
                dirty = true
            }
            if (!dirty) return
            dirty = false
            renderer.render(scene, camera)
        }
        frame = requestAnimationFrame(draw)
        return () => {
            cancelAnimationFrame(frame)
            resize.disconnect()
            seen.disconnect()
            el.removeEventListener("wheel", wheel, {capture: true})
            controls.dispose()
            dispose(scene)
            renderer.dispose()
            canvas.remove()
        }
        // 장면은 한 번만 만든다. 바뀌는 값은 handle로 전한다.
    }, [])
    const move = useCallback((use: (camera: Camera) => void) => {
        if (moves.current) use(moves.current)
    }, [])
    return {box, handle, error, move}
}

// 그래픽 메모리는 자동으로 회수되지 않는다.
export const dispose = (root: THREE.Object3D) => root.traverse((o) => {
    if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Sprite) {
        o.geometry.dispose()
        for (const m of [o.material].flat()) {
            if ("map" in m && m.map instanceof THREE.Texture) m.map.dispose()
            m.dispose()
        }
    }
})
