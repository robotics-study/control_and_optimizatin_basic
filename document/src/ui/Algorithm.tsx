import {ReactNode} from "react"
import {T, useTr} from "../i18n"
import CodeHighlight from "./CodeHighlight"

// 수도코드의 "# n" 표시와 아래 목록의 n번 설명이 짝을 이룬다.
const Algorithm = ({code, steps}: {code: string; steps: Array<{en: ReactNode; ko: ReactNode}>}) => {
    const t = useTr()
    return (
        <>
            <h2>{t("The Algorithm", "알고리즘")}</h2>
            <pre className="pseudocode" tabIndex={0}><code><CodeHighlight code={code} lang="python"/></code></pre>
            <ol>{steps.map((step, i) => <li key={i}><T {...step}/></li>)}</ol>
        </>
    )
}

export default Algorithm
