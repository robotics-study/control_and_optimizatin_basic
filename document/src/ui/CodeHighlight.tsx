import {ReactNode, useMemo} from "react"

export type CodeLang = "python" | "typescript"

const words = (text: string) => new Set(text.split(" "))
const KEYWORDS: Record<CodeLang, Set<string>> = {
    python: words("def class return if elif else for while in not and or import from as with try except finally raise pass break continue lambda yield None True False is global nonlocal assert del async await self repeat until"),
    typescript: words("abstract as async await boolean break case catch class const constructor continue default do else enum export extends false finally for from function get if implements import in instanceof interface let new null number of private public readonly return static string super switch this throw true try type typeof undefined void while yield"),
}
// 앞의 묶음이 우선한다. docstring은 주석과 같은 색으로 읽히게 한다.
const TOKENS: Record<CodeLang, RegExp> = {
    python: /(?<comment>#[^\n]*|"""[\s\S]*?""")|(?<string>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(?<meta>@\w+)|(?<number>\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(?<word>[A-Za-z_]\w*)/g,
    typescript: /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<string>`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(?<number>\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(?<word>[A-Za-z_$][\w$]*)/g,
}

const kindOf = (groups: Record<string, string | undefined>, lang: CodeLang, next: string) => {
    const {word} = groups
    if (!word) return Object.keys(groups).find((k) => groups[k])
    if (KEYWORDS[lang].has(word)) return "keyword"
    if (next === "(") return "meta"
    return /^[A-Z][a-z]/.test(word) ? "number" : undefined
}

const highlight = (code: string, lang: CodeLang) => {
    const out: ReactNode[] = []
    let last = 0
    for (const m of code.matchAll(TOKENS[lang])) {
        const end = m.index + m[0].length
        const kind = kindOf(m.groups ?? {}, lang, code[end])
        if (!kind) continue
        out.push(code.slice(last, m.index), <span key={m.index} className={`tok-${kind}`}>{m[0]}</span>)
        last = end
    }
    return [...out, code.slice(last)]
}

const CodeHighlight = ({code, lang}: {code: string; lang: CodeLang}) => <>{useMemo(() => highlight(code, lang), [code, lang])}</>

export default CodeHighlight
