import {ComponentType, lazy, ReactNode, Suspense, useEffect, useState} from "react"
import {Link, Route, Routes, useLocation, useParams} from "react-router-dom"
import {homeMeta, PageMeta, pageMeta, sectionMeta} from "./head"
import {LangContext, splitLang, useLang, useTr} from "./i18n"
import {PageInfo, PAGES, REPO, SectionId, SectionInfo, SECTIONS} from "./registry"
import Highlights from "./ui/Highlights"
import Logo from "./ui/Logo"
import Settled from "./ui/Settled"
import {Footer, PageToc, SideNav, TopBar, useTo} from "./ui/Shell"
import {usePageMeta} from "./ui/usePageMeta"

const Hero = lazy(() => import("./views/Hero"))

const SourceLinks = ({page, label}: {page: PageInfo; label: (language: string) => ReactNode}) => (
    <>
        {Object.entries(page.source).map(([language, path]) => (
            <a key={language} href={`${REPO}/blob/main/${path}`} target="_blank" rel="noopener noreferrer">{label(language)}</a>
        ))}
    </>
)

const Home = () => {
    const t = useTr()
    const lang = useLang()
    const to = useTo()
    const intro = t(
        "Study notes on convex optimization and control. Each page gives the formulation and analysis of one method, together with a 3D robot demo whose solver runs in the browser.",
        "Convex optimization과 제어에 대한 학습 노트. 각 페이지는 방법 하나의 정식화와 분석을 다루며, 브라우저에서 solver를 직접 실행하는 3D 로봇 데모를 포함한다.")
    usePageMeta(homeMeta(lang))
    return (
        <>
            <TopBar/>
            <main className="home">
                <div className="hero">
                    <Logo size={54} id="logo-hero"/>
                    <h1>control &amp; optimization <b>study</b></h1>
                    <p>{intro}</p>
                    <div className="topics">
                        {PAGES.flatMap((p) => p.topics).concat("Python / TypeScript").map((x) => <span key={x}>{x}</span>)}
                    </div>
                    <div className="actions">
                        <Link className="start" to={to(`/algo/${PAGES[0].slug}`)}>{t("Start reading", "학습 시작")}</Link>
                        <a href={REPO} target="_blank" rel="noopener noreferrer">GitHub</a>
                    </div>
                </div>
                <Suspense fallback={<div className="stage"/>}><Hero/></Suspense>
                <Highlights/>
                {SECTIONS.map(({id, title, desc}, i) => (
                    <section key={id}>
                        <div className="part">
                            <h2><i>{["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][i]}</i>{title[lang]}<Link to={to(`/section/${id}`)}>Introduction →</Link></h2>
                            <p>{desc[lang]}</p>
                        </div>
                        <div className="cards">
                            {PAGES.filter((p) => p.section === id).map((p) => (
                                <div key={p.slug} className="card">
                                    <h3><Link to={to(`/algo/${p.slug}`)}>{p.title[lang]}</Link></h3>
                                    <p>{p.blurb[lang]}</p>
                                    <div className="mini"><SourceLinks page={p} label={(name) => t(`${name} code`, `${name} 코드`)}/></div>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </main>
            <Footer/>
            <Settled/>
        </>
    )
}

const Missing = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <TopBar/>
            <main className="home"><div className="hero">
                <h1>{t("Page not found", "페이지를 찾을 수 없습니다")}</h1><Link to={to("/")}>{t("Home", "홈")}</Link>
            </div></main>
            <Footer/>
        </>
    )
}

interface Turn {
    path: string
    title: string
}

const Pager = ({prev, next}: {prev?: Turn; next?: Turn}) => {
    const t = useTr()
    const to = useTo()
    return (
        <nav className="pager">
            {prev ? <Link to={to(prev.path)}><small>{t("← Prev", "← 이전")}</small><b>{prev.title}</b></Link> : <span/>}
            {next ? <Link className="next" to={to(next.path)}><small>{t("Next →", "다음 →")}</small><b>{next.title}</b></Link> : <span/>}
        </nav>
    )
}

const Reading = ({path, section, slug, eyebrow, title, meta, links, body: Body, prev, next}: {
    path: string; section: SectionId; slug?: string; eyebrow: string; title: string; meta: PageMeta; links?: ReactNode
    body: ComponentType; prev?: Turn; next?: Turn
}) => {
    const [menu, setMenu] = useState(false)
    usePageMeta(meta)
    // 최신 브라우저의 scrollTo는 Promise를 돌려준다. effect가 그 값을 정리 함수로 착각하지 않게 버린다.
    useEffect(() => {
        window.scrollTo({top: 0, behavior: "instant"})       // 부드럽게 올라가는 동안에는 새 본문의 렌더링이 밀린다
    }, [path])
    return (
        <>
            <TopBar onMenu={() => setMenu(!menu)}/>
            <div className="layout">
                <SideNav section={section} slug={slug} open={menu} onLeave={() => setMenu(false)}/>
                <main>
                    <article>
                        <p className="eyebrow">{eyebrow}</p>
                        <h1>{title}</h1>
                        {links}
                        <Suspense fallback={<p className="notice">…</p>}><Body key={path}/><Settled/></Suspense>
                        <Pager prev={prev} next={next}/>
                    </article>
                </main>
                <PageToc of={path}/>
            </div>
            {menu && <div className="backdrop" onClick={() => setMenu(false)}/>}
            <Footer/>
        </>
    )
}

const Article = ({page}: {page: PageInfo}) => {
    const lang = useLang()
    const t = useTr()
    const at = PAGES.indexOf(page)
    const turn = (p?: PageInfo) => p && {path: `/algo/${p.slug}`, title: p.title[lang]}
    return (
        <Reading path={`/algo/${page.slug}`} section={page.section} slug={page.slug} body={page.body}
                 eyebrow={SECTIONS.find((s) => s.id === page.section)?.title[lang] ?? ""} title={page.title[lang]} meta={pageMeta(lang, page)}
                 links={<div className="code-links">
                     <small>{t("Source code", "소스 코드")}</small><SourceLinks page={page} label={(name) => <>&lt;&gt; {name}</>}/>
                 </div>}
                 prev={turn(PAGES[at - 1])} next={turn(PAGES[at + 1])}/>
    )
}

const Introduction = ({section}: {section: SectionInfo}) => {
    const lang = useLang()
    const t = useTr()
    const before = SECTIONS[SECTIONS.indexOf(section) - 1]
    const first = PAGES.find((p) => p.section === section.id)
    return (
        <Reading path={`/section/${section.id}`} section={section.id} body={section.body}
                 eyebrow={t("Overview", "개요")} title={section.title[lang]} meta={sectionMeta(lang, section)}
                 prev={before ? {path: `/section/${before.id}`, title: before.title[lang]} : {path: "/", title: t("Home", "홈")}}
                 next={first && {path: `/algo/${first.slug}`, title: first.title[lang]}}/>
    )
}

const ChosenPage = () => {
    const {slug} = useParams()
    const page = PAGES.find((p) => p.slug === slug)
    return page ? <Article page={page}/> : <Missing/>
}

const ChosenSection = () => {
    const {id} = useParams()
    const section = SECTIONS.find((s) => s.id === id)
    return section ? <Introduction section={section}/> : <Missing/>
}

// 언어를 뗀 경로로 페이지를 고르므로, 언어를 바꾸어도 같은 페이지가 그대로 남는다.
const App = () => {
    const location = useLocation()
    const {lang, path} = splitLang(location.pathname)
    return (
        <LangContext.Provider value={lang}>
            <Routes location={{...location, pathname: path}}>
                <Route path="/" element={<Home/>}/>
                <Route path="/algo/:slug" element={<ChosenPage/>}/>
                <Route path="/section/:id" element={<ChosenSection/>}/>
                <Route path="*" element={<Missing/>}/>
            </Routes>
        </LangContext.Provider>
    )
}

export default App
