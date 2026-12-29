import {createContext, ReactNode, useContext} from "react"

export type Lang = "en" | "ko"

export interface Localized {
    en: string
    ko: string
}

// 한국어 페이지는 같은 경로 앞에 /ko를 붙인 주소에 있다. 언어마다 HTML이 따로 있어야 스크립트를 실행하지 않는
// 크롤러와 링크 미리보기도 그 언어의 제목과 본문을 읽는다. 예전 주소(?lang=ko)는 index.html의 스크립트가 옮긴다.
export const splitLang = (pathname: string): {lang: Lang; path: string} => {
    const korean = /^\/ko(\/.*)?$/.exec(pathname)
    return korean ? {lang: "ko", path: korean[1] ?? "/"} : {lang: "en", path: pathname}
}

export const withLang = (lang: Lang, path: string) => (lang === "ko" ? `/ko${path}` : path)

export const LangContext = createContext<Lang>("en")
export const useLang = () => useContext(LangContext)

export const useTr = () => {
    const lang = useLang()
    return (en: string, ko: string) => (lang === "ko" ? ko : en)
}

export const T = ({en, ko}: {en: ReactNode; ko: ReactNode}) => <>{useLang() === "ko" ? ko : en}</>
