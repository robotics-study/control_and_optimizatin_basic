import {useEffect, useState} from "react"

// 요청을 worker에서 계산한다. 새 요청의 답이 올 때까지 이전 답을 돌려주므로, 슬라이더를 움직이는 동안 그림이 사라지지 않는다.
// request는 값이 바뀔 때만 새 객체여야 하고, spawn은 컴포넌트 밖에서 정의한다.
export const useWorker = <Request, Reply>(spawn: () => Worker, request: Request): {reply: Reply | null; error: string | null} => {
    const [reply, setReply] = useState<Reply | null>(null)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        const worker = spawn()
        worker.onmessage = ({data}: MessageEvent<Reply>) => {
            setReply(data)
            setError(null)
        }
        worker.onerror = (e) => setError(e.message || "worker")
        worker.postMessage(request)
        return () => worker.terminate()
    }, [spawn, request])
    return {reply, error}
}
