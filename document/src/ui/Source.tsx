import {useState} from "react"
import CodeHighlight from "./CodeHighlight"

const REPO = "https://github.com/robotics-study/control_and_optimizatin_basic/blob/main"

export interface SourceFile {
    path: string
    code: string
}

// 저장소에 있는 실제 파일을 보여 준다.
const Source = ({files}: {files: SourceFile[]}) => {
    const [open, setOpen] = useState(0)
    const file = files[open]
    return (
        <div className="source">
            <div className="row" role="tablist">
                {files.map((f, i) => (
                    <button key={f.path} role="tab" aria-selected={i === open} className={i === open ? "chip on" : "chip"}
                            onClick={() => setOpen(i)}>{f.path.split("/").pop()}</button>
                ))}
                <a href={`${REPO}/${file.path}`} target="_blank" rel="noopener noreferrer">{file.path}</a>
            </div>
            <pre tabIndex={0}><code><CodeHighlight code={file.code} lang={file.path.endsWith(".py") ? "python" : "typescript"}/></code></pre>
        </div>
    )
}

export default Source
