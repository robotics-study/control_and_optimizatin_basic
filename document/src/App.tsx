import {lazy, Suspense, useEffect, useState} from "react"
import {Link, Route, Routes, useParams} from "react-router-dom"
import {useLang, useTr} from "./i18n"
import {PageInfo, PAGES, REPO, SECTIONS} from "./registry"
import Logo from "./ui/Logo"
import {Footer, PageToc, SideNav, TopBar, useTo} from "./ui/Shell"

const SITE = "Control · Study"
const Hero = lazy(() => import("./views/Hero"))

const useTitle = (title: string, description: string) => {
    const lang = useLang()
    useEffect(() => {
        document.title = title
        document.documentElement.lang = lang
        document.querySelector('meta[name="description"]')?.setAttribute("content", description)
    }, [title, description, lang])
}

const Home = () => {
    const t = useTr()
    const lang = useLang()
    const to = useTo()
    const intro = t(
        "Study notes on convex optimisation and control. Each page gives the formulation and analysis of one method, together with a 3D robot demo whose solver runs in the browser.",
        "Convex optimization과 제어에 대한 학습 노트. 각 페이지는 방법 하나의 정식화와 분석을 다루며, 브라우저에서 solver를 직접 실행하는 3D 로봇 데모를 포함한다.")
    useTitle(SITE, intro)
    return (
        <>
            <TopBar/>
            <main className="home">
                <div className="hero">
                    <Logo size={46} id="logo-hero"/>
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
                {SECTIONS.map(({id, title}) => (
                    <section key={id}>
                        <h2>{title[lang]}</h2>
                        <div className="cards">
                            {PAGES.filter((p) => p.section === id).map((p) => (
                                <Link key={p.slug} to={to(`/algo/${p.slug}`)}><h3>{p.title[lang]}</h3><p>{p.blurb[lang]}</p></Link>
                            ))}
                        </div>
                    </section>
                ))}
            </main>
            <Footer/>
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

const Article = ({page}: {page: PageInfo}) => {
    const lang = useLang()
    const t = useTr()
    const to = useTo()
    const [menu, setMenu] = useState(false)
    const at = PAGES.indexOf(page)
    useTitle(`${page.title[lang]} · ${SITE}`, page.blurb[lang])
    // 최신 브라우저의 scrollTo는 Promise를 돌려준다. effect가 그 값을 정리 함수로 착각하지 않게 버린다.
    useEffect(() => {
        window.scrollTo(0, 0)
    }, [page])
    const Body = page.body
    return (
        <>
            <TopBar onMenu={() => setMenu(!menu)}/>
            <div className="layout">
                <SideNav page={page} open={menu} onLeave={() => setMenu(false)}/>
                <main>
                    <article>
                        <p className="eyebrow">{SECTIONS.find((s) => s.id === page.section)?.title[lang]}</p>
                        <h1>{page.title[lang]}</h1>
                        <div className="code-links">
                            <small>{t("Source code", "소스 코드")}</small>
                            {Object.entries(page.source).map(([name, path]) => (
                                <a key={name} href={`${REPO}/blob/main/${path}`} target="_blank" rel="noopener noreferrer">&lt;&gt; {name}</a>
                            ))}
                        </div>
                        <Suspense fallback={<p className="notice">…</p>}><Body key={page.slug}/></Suspense>
                        <nav className="around">
                            {PAGES[at - 1] && <Link to={to(`/algo/${PAGES[at - 1].slug}`)}>← {PAGES[at - 1].title[lang]}</Link>}
                            {PAGES[at + 1] && <Link className="next" to={to(`/algo/${PAGES[at + 1].slug}`)}>{PAGES[at + 1].title[lang]} →</Link>}
                        </nav>
                    </article>
                </main>
                <PageToc page={page}/>
            </div>
            {menu && <div className="backdrop" onClick={() => setMenu(false)}/>}
            <Footer/>
        </>
    )
}

const Chosen = () => {
    const {slug} = useParams()
    const page = PAGES.find((p) => p.slug === slug)
    return page ? <Article page={page}/> : <Missing/>
}

const App = () => (
    <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/algo/:slug" element={<Chosen/>}/>
        <Route path="*" element={<Missing/>}/>
    </Routes>
)

export default App
