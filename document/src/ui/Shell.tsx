import {useEffect, useRef, useState} from "react"
import {Link, useLocation, useNavigate} from "react-router-dom"
import {useLang, useTr, withLang} from "../i18n"
import {PAGES, REPO, SectionId, SECTIONS} from "../registry"
import Logo from "./Logo"

const HUB = "https://robotics-study.github.io/"

// 언어를 유지한 채 사이트 안의 주소로 가는 링크.
export const useTo = () => {
    const lang = useLang()
    // 정적 HTML이 놓인 주소와 같도록 /로 끝낸다.
    return (path: string) => withLang(lang, path.endsWith("/") ? path : `${path}/`)
}

const Search = () => {
    const [query, setQuery] = useState("")
    const input = useRef<HTMLInputElement>(null)
    const lang = useLang()
    const t = useTr()
    const to = useTo()
    const navigate = useNavigate()
    useEffect(() => {
        const focus = (e: KeyboardEvent) => {
            const typing = e.target instanceof HTMLElement && e.target.matches("input, textarea")
            if (e.code !== "Slash" || typing) return
            e.preventDefault()
            input.current?.focus()
        }
        window.addEventListener("keydown", focus)
        return () => window.removeEventListener("keydown", focus)
    }, [])
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const found = PAGES.filter(({title, blurb}) => {
        const text = [title.en, title.ko, blurb.en, blurb.ko].join(" ").toLowerCase()
        return words.every((w) => text.includes(w))
    })
    return (
        <form className="search" role="search" onSubmit={(e) => {
            e.preventDefault()
            if (!words.length || !found[0]) return
            navigate(to(`/algo/${found[0].slug}`))
            setQuery("")
        }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>
            </svg>
            <input ref={input} value={query} onChange={(e) => setQuery(e.target.value)}
                   placeholder={t("Search  /", "검색 / Search…")} aria-label={t("Search pages", "페이지 검색")}/>
            {words.length > 0 && (
                <div className="results">
                    {found.map((p) => (
                        <Link key={p.slug} to={to(`/algo/${p.slug}`)} onClick={() => setQuery("")}>
                            <strong>{p.title[lang]}</strong><small>{p.blurb[lang]}</small>
                        </Link>
                    ))}
                    {!found.length && <p>{t("No results", "결과 없음")}</p>}
                </div>
            )}
        </form>
    )
}

const LangToggle = () => {
    const lang = useLang()
    const {pathname, search, hash} = useLocation()          // App이 언어를 뗀 경로
    return (
        <div className="langs" role="group" aria-label="language">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="3.9" ry="9"/>
            </svg>
            <Link to={{pathname: withLang("ko", pathname), search, hash}} aria-current={lang === "ko" ? "true" : undefined}>KO</Link>
            <span aria-hidden="true">/</span>
            <Link to={{pathname, search, hash}} aria-current={lang === "en" ? "true" : undefined}>EN</Link>
        </div>
    )
}

export const TopBar = ({onMenu}: {onMenu?: () => void}) => {
    const t = useTr()
    const to = useTo()
    return (
        <header className="topbar">
            {onMenu && (
                <button className="menu" onClick={onMenu} aria-label={t("Menu", "메뉴")}>
                    <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M4 7h16M4 12h16M4 17h16"/>
                    </svg>
                </button>
            )}
            <div className="crumbs">
                <a className="hub" href={HUB} aria-label="robotics-study home"><Logo id="logo-bar"/><b>robotics<span> study</span></b></a>
                <i aria-hidden="true">/</i>
                <Link to={to("/")}><b>control</b></Link>
            </div>
            <nav>
                <Link to={to("/")}>{t("Overview", "개요")}</Link>
                <a href={REPO} target="_blank" rel="noopener noreferrer">GitHub
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
                </a>
            </nav>
            <Search/>
            <LangToggle/>
        </header>
    )
}

export const SideNav = ({section, slug, open, onLeave}: {section: SectionId; slug?: string; open: boolean; onLeave: () => void}) => {
    const lang = useLang()
    const t = useTr()
    const to = useTo()
    return (
        <aside className={open ? "sidebar open" : "sidebar"}>
            <h4>{t("Overview", "개요")}</h4>
            <Link to={to("/")}>{t("Home", "홈")}</Link>
            {SECTIONS.map(({id, title}) => {
                const pages = PAGES.filter((p) => p.section === id)
                return (
                    // 다른 묶음의 페이지로 옮기면 그 묶음을 펼친 채로 새로 만든다.
                    <details key={`${id} ${section === id}`} open={section === id}>
                        <summary>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
                            {title[lang]}<small>{pages.length}/{pages.length}</small>
                        </summary>
                        <div>
                            <Link to={to(`/section/${id}`)} aria-current={section === id && !slug ? "page" : undefined} onClick={onLeave}>Introduction</Link>
                            {pages.map((p) => (
                                <Link key={p.slug} to={to(`/algo/${p.slug}`)} aria-current={p.slug === slug ? "page" : undefined}
                                      onClick={onLeave}>{p.title[lang]}</Link>
                            ))}
                        </div>
                    </details>
                )
            })}
        </aside>
    )
}

export const PageToc = ({of}: {of: string}) => {
    const lang = useLang()
    const t = useTr()
    const [heads, setHeads] = useState<string[]>([])
    const [active, setActive] = useState(-1)
    // 본문은 나중에 도착하므로 렌더된 제목을 지켜보다가 읽는다.
    useEffect(() => {
        const article = document.querySelector("article")
        if (!article) return
        const titles = () => [...article.querySelectorAll("h2")]
        const follow = () => setActive(titles().filter((h) => h.getBoundingClientRect().top <= 120).length - 1)
        const read = () => {
            titles().forEach((h, i) => {
                h.id = `s${i + 1}`
            })
            const names = titles().map((h) => h.textContent ?? "")
            setHeads((old) => (old.join("\n") === names.join("\n") ? old : names))
            follow()
        }
        const watch = new MutationObserver(read)
        watch.observe(article, {childList: true, subtree: true})
        read()
        window.addEventListener("scroll", follow, {passive: true})
        return () => {
            watch.disconnect()
            window.removeEventListener("scroll", follow)
        }
    }, [of, lang])
    return (
        <aside className="toc">
            {heads.length > 0 && <h4>{t("On this page", "목차")}</h4>}
            {heads.map((h, i) => <a key={h} href={`#s${i + 1}`} aria-current={i === active ? "true" : undefined}>{h}</a>)}
        </aside>
    )
}

export const Footer = () => {
    const t = useTr()
    return (
        <footer>
            © 2026 robotics-study · <a href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">MIT License</a>
            {" "}· {t("Unofficial study notes", "비공식 학습 노트")}
        </footer>
    )
}
