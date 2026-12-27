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
const {PAGES} = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`)
const template = readFileSync(join(root, "dist/index.html"), "utf8")
const URL = "https://robotics-study.github.io/control_and_optimizatin_basic/"
const swap = (html, pattern, value) => {
    if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found`)
    return html.replace(pattern, (_, a, b) => a + value + b)
}
for (const {slug, title, blurb} of PAGES) {
    let html = swap(template, /(<title>)[^<]*(<\/title>)/, `${title.en} · Control · Study`)
    html = swap(html, /(<meta name="description" content=")[^"]*(")/, blurb.en)
    html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, `${URL}algo/${slug}/`)
    mkdirSync(join(root, "dist/algo", slug), {recursive: true})
    writeFileSync(join(root, "dist/algo", slug, "index.html"), html)
}
writeFileSync(join(root, "dist/404.html"), template)
console.log(`prerender: ${PAGES.length} pages and 404.html`)
