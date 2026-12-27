import {Component, ReactNode} from "react"
import {useTr} from "../i18n"

const Notice = ({message}: {message: string}) => {
    const t = useTr()
    return <p className="notice" role="alert">{t("The demo stopped because of an error. Reload the page to run it again", "오류로 데모가 멈췄습니다. 페이지를 새로 고치면 다시 실행됩니다")}: <code>{message}</code></p>
}

// 데모에서 난 오류가 본문까지 지우지 않게 막는다. React는 이 기능을 class로만 제공한다.
class DemoBoundary extends Component<{children: ReactNode}, {message: string | null}> {
    state = {message: null}

    static getDerivedStateFromError(e: unknown) {
        return {message: e instanceof Error ? e.message : String(e)}
    }

    render() {
        return this.state.message === null ? this.props.children : <Notice message={this.state.message}/>
    }
}

export default DemoBoundary
