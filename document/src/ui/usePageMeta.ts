import {useEffect} from "react"
import {headOf, PageMeta} from "../head"

// 페이지를 옮기거나 언어를 바꿀 때 제목과 공유 정보를 맞춘다. 태그는 index.html에 모두 있다.
export const usePageMeta = (meta: PageMeta) => {
    const {title, description, lang, path} = meta
    useEffect(() => {
        const {tags, data} = headOf({title, description, lang, path})
        document.title = title
        document.documentElement.lang = lang
        for (const [tag, key, value] of tags) {
            const el = document.head.querySelector(tag + Object.entries(key).map(([k, v]) => `[${k}="${v}"]`).join(""))
            for (const [k, v] of Object.entries(value)) el?.setAttribute(k, v)
        }
        const script = document.getElementById("page-jsonld")
        if (script) script.textContent = JSON.stringify(data)
    }, [title, description, lang, path])
}
