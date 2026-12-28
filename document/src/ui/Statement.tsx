import {ReactNode} from "react"
import {useTr} from "../i18n"

interface BlockProps {
    title?: ReactNode
    children: ReactNode
}

const Statement = ({label, title, children}: BlockProps & {label: string}) => (
    <section className="statement">
        <p className="statement-title"><strong>{label}</strong>{title ? <> ({title})</> : null}</p>
        {children}
    </section>
)

export const Definition = (props: BlockProps) => <Statement label="Definition" {...props}/>
export const Theorem = (props: BlockProps) => <Statement label="Theorem" {...props}/>

export const Example = (props: BlockProps) => {
    const t = useTr()
    return <Statement label={t("Example", "예제")} {...props}/>
}

// 증명은 접어 두어, 결과만 필요한 독자가 본문을 이어서 읽을 수 있게 한다.
export const Proof = ({title, children}: BlockProps) => {
    const t = useTr()
    return (
        <details className="proof">
            <summary>{t("Proof", "증명")}{title ? <> ({title})</> : null}</summary>
            {children}
        </details>
    )
}
