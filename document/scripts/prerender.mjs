// 빌드한 index.html을 페이지마다 복사해 제목과 설명을 바꾼다. 주소를 바로 열어도 200으로 응답하고,
// JS를 실행하지 않는 크롤러도 페이지별 제목을 본다.
import {mkdirSync, readFileSync, writeFileSync} from "node:fs"
import {dirname, join} from "node:path"
import {fileURLToPath} from "node:url"
import {build} from "esbuild"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const {outputFiles} = await build({
    entryPoints: [join(root, "src/registry.ts")], bundle: true, format: "esm", write: false, platform: "node",
    plugins: [{
        name: "only-the-index",
        setup: (b) => {
            // 목차만 필요하다. 본문과 react는 빈 모듈로 바꾼다.
            b.onResolve({filter: /^(react|\.\/pages\/.*)$/}, ({path}) => ({path, namespace: "empty"}))
            b.onLoad({filter: /.*/, namespace: "empty"}, () => ({contents: "export const lazy = () => null; export default null"}))
        },
    }],
})
const {PAGES, SECTIONS} = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`)
const template = readFileSync(join(root, "dist/index.html"), "utf8")
const URL = "https://robotics-study.github.io/control_and_optimizatin_basic/"
const swap = (html, pattern, value) => {
    if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found`)
    return html.replace(pattern, (_, a, b) => a + value + b)
}
const routes = [
    ...SECTIONS.map(({id, title, desc}) => ({path: `section/${id}`, title, text: desc})),
    ...PAGES.map(({slug, title, blurb}) => ({path: `algo/${slug}`, title, text: blurb})),
]
for (const {path, title, text} of routes) {
    let html = swap(template, /(<title>)[^<]*(<\/title>)/, `${title.en} · Control · Study`)
    html = swap(html, /(<meta name="description" content=")[^"]*(")/, text.en)
    html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, `${URL}${path}/`)
    mkdirSync(join(root, "dist", path), {recursive: true})
    writeFileSync(join(root, "dist", path, "index.html"), html)
}
writeFileSync(join(root, "dist/404.html"), template)

const entry = (page) => {
    const versions = {en: page, ko: `${page}?lang=ko`}
    const links = Object.entries({...versions, "x-default": page}).map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>\n`).join("")
    return Object.values(versions).map((loc) => `  <url>\n    <loc>${loc}</loc>\n${links}  </url>\n`).join("")
}
writeFileSync(join(root, "dist/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${["", ...routes.map(({path}) => `${path}/`)].map((path) => entry(URL + path)).join("")}</urlset>
`)
console.log(`prerender: ${routes.length} pages, 404.html and sitemap.xml`)
