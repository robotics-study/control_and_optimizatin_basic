import {ReactNode} from "react"
import {useSearchParams} from "react-router-dom"

export type Lang = "en" | "ko"

export interface Localized {
    en: string
    ko: string
}

// 언어는 ?lang=ko로만 나타낸다. 주소를 그대로 공유하면 같은 언어로 열린다.
export const useLang = (): Lang => (useSearchParams()[0].get("lang") === "ko" ? "ko" : "en")

export const useTr = () => {
    const lang = useLang()
    return (en: string, ko: string) => (lang === "ko" ? ko : en)
}

export const T = ({en, ko}: {en: ReactNode; ko: ReactNode}) => <>{useLang() === "ko" ? ko : en}</>
