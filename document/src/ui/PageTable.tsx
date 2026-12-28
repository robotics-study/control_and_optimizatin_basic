import {Link} from "react-router-dom"
import {Localized, useLang, useTr} from "../i18n"
import {PAGES, SectionId} from "../registry"
import {useTo} from "./Shell"

// 묶음에 속한 페이지와 각 페이지가 답하는 질문.
const PageTable = ({section, questions}: {section: SectionId; questions: Partial<Record<string, Localized>>}) => {
    const t = useTr()
    const lang = useLang()
    const to = useTo()
    return (
        <>
            <h2>{t("Pages in This Section", "이 대분류의 페이지")}</h2>
            <table>
                <thead><tr><th>{t("Page", "페이지")}</th><th>{t("Question", "질문")}</th></tr></thead>
                <tbody>
                    {PAGES.filter((p) => p.section === section).map((p) => (
                        <tr key={p.slug}><th><Link to={to(`/algo/${p.slug}`)}>{p.title[lang]}</Link></th><td>{(questions[p.slug] ?? p.blurb)[lang]}</td></tr>
                    ))}
                </tbody>
            </table>
        </>
    )
}

export default PageTable
