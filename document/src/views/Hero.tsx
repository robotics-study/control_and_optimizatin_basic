import {useEffect, useMemo} from "react"
import * as THREE from "three"
import {ilqr} from "../engine/ilqr"
import {Vector} from "../engine/linalg"
import {HANGING, SWING_STEPS, swingUp} from "../engine/scenarios"
import {useTr} from "../i18n"
import {CartPole, rail} from "../ui/cartpole"
import {floor, INK, trail, useWorld} from "../ui/solid"
import StageBox from "../ui/StageBox"
import {Stage} from "../ui/useScene"

const PAUSE = 1.2           // 끝난 자세로 멈춰 있는 시간(s)

const build = (world: THREE.Group, {animate, redraw}: Stage) => {
    const cart = new CartPole(INK.blue)
    const all = new THREE.Group()
    all.position.z = 0.6
    all.add(rail(1.9), cart.group)
    world.add(floor(1.8, 0.3), all)
    let play: {xs: Vector[]; us: Vector[]; dt: number} | null = null
    let start: number | null = null
    animate((now) => {
        if (!play) return
        start ??= now
        const time = (now - start) % (play.us.length * play.dt + PAUSE)
        const k = Math.min(time / play.dt, play.us.length)
        const [a, b] = [play.xs[Math.floor(k)], play.xs[Math.ceil(k)]]
        cart.pose(a.map((v, i) => v + (b[i] - v) * (k % 1)), play.us[Math.floor(k)]?.[0] ?? 0)
    })
    return {
        show: (xs: Vector[], us: Vector[], dt: number) => {
            play = {xs, us, dt}
            all.add(trail(xs.map((x) => cart.tip(x)), 0.009, INK.orange, 0.7))
            cart.pose(xs[xs.length - 1], 0)
            redraw()
        },
    }
}

// 홈의 그림. iLQR로 구한 swing-up을 되풀이한다.
const Hero = () => {
    const t = useTr()
    const task = useMemo(swingUp, [])
    const plan = useMemo(() => ilqr(task, HANGING, Array.from({length: SWING_STEPS}, () => [0])).at(-1), [task])
    const {box, handle, error, move} = useWorld({from: [1.7, -5, 2], target: [0, 0, 0.8]}, build)
    useEffect(() => {
        if (plan) handle?.show(plan.xs, plan.us, task.dt)
    }, [handle, plan, task])
    return <StageBox box={box} error={error} move={move} label={t("Swing-up of a cart-pole found by iLQR", "iLQR로 구한 cart-pole swing-up")}/>
}

export default Hero
