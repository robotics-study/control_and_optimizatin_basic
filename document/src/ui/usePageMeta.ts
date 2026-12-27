import {useEffect} from "react"
import {useLang} from "../i18n"
import {HOME} from "../registry"

const set = (selector: string, attribute: string, value: string) => document.head.querySelector(selector)?.setAttribute(attribute, value)

// 페이지를 옮기거나 언어를 바꿀 때 제목과 공유 정보를 맞춘다. 태그는 index.html에 모두 있다.
// path는 사이트 주소 뒤에 붙는 경로다. 홈은 빈 문자열이다.
export const usePageMeta = (title: string, description: string, path: string) => {
    const lang = useLang()
    useEffect(() => {
        const [en, ko] = [HOME + path, `${HOME}${path}?lang=ko`]
        const url = lang === "ko" ? ko : en
        document.title = title
        document.documentElement.lang = lang
        for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) set(`meta[${name}]`, "content", description)
        for (const name of ['property="og:title"', 'name="twitter:title"']) set(`meta[${name}]`, "content", title)
        set('meta[property="og:url"]', "content", url)
        set('meta[property="og:locale"]', "content", lang === "ko" ? "ko_KR" : "en_US")
        set('meta[property="og:locale:alternate"]', "content", lang === "ko" ? "en_US" : "ko_KR")
        set('link[rel="canonical"]', "href", url)
        for (const [code, href] of [["en", en], ["ko", ko], ["x-default", en]]) set(`link[hreflang="${code}"]`, "href", href)
    }, [title, description, path, lang])
}
