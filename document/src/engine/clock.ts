// 화면이 바뀔 때마다 지난 시각을 받아, 그동안 넘겨야 할 장면 수를 돌려준다.
// 첫 화면의 시각은 단추를 누른 시각보다 앞설 수 있으므로 첫 호출을 시작 시각으로 삼는다.
export const clock = (dt: number) => {
    let before: number | null = null
    let left = 0
    return (now: number): number => {
        left += (now - (before ?? now)) / 1000
        before = now
        const passed = Math.floor(left / dt)
        left -= passed * dt
        return passed
    }
}
