import katex from "katex"
import {ReactNode} from "react"

const html = (tex: string, displayMode: boolean) => ({__html: katex.renderToString(tex, {displayMode, throwOnError: false})})

export const M = ({x}: {x: string}) => <span dangerouslySetInnerHTML={html(x, false)}/>

// 그 페이지에서 처음 나오는 항은 굵게 표시한다.
const Meaning = ({text}: {text: ReactNode}) => {
    const mark = typeof text === "string" && /^(new terms?:|새로 추가된 항\.)/.exec(text)?.[0]
    return mark ? <><b>{mark}</b>{text.slice(mark.length)}</> : <>{text}</>
}

// 수식 바로 아래에서 모든 기호를 설명한다. 다른 페이지에서 정의한 기호도 다시 적는다.
export const Equation = ({x, terms}: {x: string; terms: Array<[string, ReactNode]>}) => (
    <>
        <div className="equation" dangerouslySetInnerHTML={html(x, true)}/>
        <dl className="terms">
            {terms.map(([symbol, text]) => (
                <div key={symbol}><dt><M x={symbol}/></dt><dd><Meaning text={text}/></dd></div>
            ))}
        </dl>
    </>
)
