import {Lang} from "./i18n"
import {HOME, PageInfo, SectionInfo} from "./registry"

const SITE = "Control · Study"
const TOPICS = [
    "Convex Optimization", "Duality", "Gradient Descent", "Newton's Method", "Interior-Point Method",
    "Lyapunov Stability", "PID", "Root Locus", "Gain Margin", "Phase Margin", "Controllability", "LQR", "MPC",
    "Control Barrier Function", "CBF", "iLQR", "Robotics",
]
const HOME_TEXT = {
    en: "Study notes on convex optimization and control: PID, LQR, Kalman filter, MPC, Lyapunov stability and CBF, with 3D robot demos solved in the browser.",
    ko: "Convex optimization과 제어에 대한 학습 노트. PID, LQR, Kalman filter, MPC, Lyapunov stability, CBF를 브라우저에서 solver를 실행하는 3D 로봇 데모와 함께 다룬다.",
}

type Attributes = Record<string, string>

export interface PageMeta {
    title: string
    description: string
    lang: Lang
    path: string        // 사이트 주소와 언어 뒤에 붙는 경로. 홈은 빈 문자열이다.
}

// 문서 머리글. 화면은 이 값으로 태그를 고치고, scripts/prerender.mjs는 같은 값을 HTML에 적는다.
export interface Head {
    title: string
    lang: Lang
    url: string
    tags: Array<[tag: "meta" | "link", key: Attributes, value: Attributes]>
    data: object
}

const LONGEST = 160         // 검색 결과가 보통 보여 주는 설명의 길이

// 앞에서부터 정한 길이에 들어가는 문장까지만 둔다. 문장은 중간에서 자르지 않는다.
const opening = (text: string) => {
    const sentences = text.split(/(?<=\.)\s+(?=[A-Z가-힣])/)
    let n = sentences.length
    while (n > 1 && sentences.slice(0, n).join(" ").length > LONGEST) n--
    return sentences.slice(0, n).join(" ")
}

export const homeMeta = (lang: Lang): PageMeta => ({title: SITE, description: HOME_TEXT[lang], lang, path: ""})

export const pageMeta = (lang: Lang, {slug, title, blurb}: PageInfo): PageMeta => (
    {title: `${title[lang]} · ${SITE}`, description: opening(blurb[lang]), lang, path: `algo/${slug}/`})

export const sectionMeta = (lang: Lang, {id, title, desc}: SectionInfo): PageMeta => (
    {title: `${title[lang]} · ${SITE}`, description: opening(desc[lang]), lang, path: `section/${id}/`})

export const headOf = ({title, description, lang, path}: PageMeta): Head => {
    const [en, ko] = [HOME + path, `${HOME}ko/${path}`]
    const url = lang === "ko" ? ko : en
    const [locale, other] = lang === "ko" ? ["ko_KR", "en_US"] : ["en_US", "ko_KR"]
    const image = `${HOME}og-image.png`
    return {
        title, lang, url,
        tags: [
            ["meta", {name: "description"}, {content: description}],
            ["meta", {property: "og:type"}, {content: path ? "article" : "website"}],
            ["meta", {property: "og:locale"}, {content: locale}],
            ["meta", {property: "og:locale:alternate"}, {content: other}],
            ["meta", {property: "og:title"}, {content: title}],
            ["meta", {property: "og:description"}, {content: description}],
            ["meta", {property: "og:url"}, {content: url}],
            ["meta", {name: "twitter:title"}, {content: title}],
            ["meta", {name: "twitter:description"}, {content: description}],
            ["link", {rel: "canonical"}, {href: url}],
            ["link", {rel: "alternate", hreflang: "en"}, {href: en}],
            ["link", {rel: "alternate", hreflang: "ko"}, {href: ko}],
            ["link", {rel: "alternate", hreflang: "x-default"}, {href: en}],
        ],
        data: path ? {
            "@context": "https://schema.org", "@type": "TechArticle", headline: title, description, url, image, inLanguage: lang,
            isPartOf: {"@type": "WebSite", name: SITE, url: lang === "ko" ? `${HOME}ko/` : HOME},
        } : {
            "@context": "https://schema.org", "@type": "LearningResource", name: SITE, description, url, image, inLanguage: ["en", "ko"],
            learningResourceType: "Study notes", about: TOPICS,
        },
    }
}
