import {renderToPipeableStream} from "react-dom/server"
import {StaticRouter} from "react-router-dom"
import App from "./App"
import {headOf, homeMeta, PageMeta, pageMeta, sectionMeta} from "./head"
import {Lang} from "./i18n"
import {PAGES, SECTIONS} from "./registry"

// scripts/prerender.mjs가 Node에서 부른다. 모든 페이지의 머리글과 본문을 언어마다 준다.

const metasOf = (lang: Lang): PageMeta[] => [
    homeMeta(lang),
    ...SECTIONS.map((s) => sectionMeta(lang, s)),
    ...PAGES.map((p) => pageMeta(lang, p)),
]

type Options = Parameters<typeof renderToPipeableStream>[1]

export const pages = (["en", "ko"] as const).flatMap((lang) => metasOf(lang).map((meta) => {
    const head = headOf(meta)
    return {...head, render: (options: Options) => renderToPipeableStream(
        <StaticRouter basename="/control_and_optimizatin_basic/" location={new URL(head.url).pathname}><App/></StaticRouter>, options)}
}))
