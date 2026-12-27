import {useTr} from "../i18n"

const Highlights = () => {
    const t = useTr()
    const cards = [
        {
            kicker: t("demo", "데모"), title: t("Problems solved in the browser", "브라우저에서 푸는 문제"),
            text: t("The solver runs again after every parameter change, and the result moves a 3D robot. The view can be rotated, panned and zoomed.",
                "매개변수를 바꾸면 solver를 다시 실행하고, 그 결과로 3D 로봇을 움직인다. 화면은 회전, 이동, 확대할 수 있다."),
        },
        {
            kicker: t("order", "순서"), title: t("Arranged by prerequisite", "선수 지식 순서로 배열"),
            text: t("Optimality conditions and solvers come before the controllers that use them. The previous and next links follow this order.",
                "Optimality condition과 solver를 먼저 다루고, 이를 쓰는 제어기를 뒤에 둔다. 이전, 다음 링크도 이 순서를 따른다."),
        },
        {
            kicker: t("equations", "수식"), title: t("Symbols defined under each equation", "수식 바로 아래에 기호 설명"),
            text: t("A list under every equation gives the meaning of its symbols and marks the terms that the method introduces.",
                "수식마다 기호의 뜻을 바로 아래에 적고, 그 방법에서 새로 추가된 항을 표시한다."),
        },
        {
            kicker: t("source", "소스"), title: t("Python and TypeScript, no solver library", "Solver 라이브러리 없는 Python, TypeScript 구현"),
            text: t("The QP solver, the Riccati recursion and all controllers are implemented in both languages. A script checks that both versions produce the same numbers.",
                "QP solver, Riccati recursion, 모든 제어기를 두 언어로 구현했다. 두 구현이 같은 값을 내는지 스크립트로 확인한다."),
        },
    ]
    return (
        <div className="highlights">
            {cards.map(({kicker, title, text}) => <div key={title}><small>{kicker}</small><b>{title}</b><p>{text}</p></div>)}
        </div>
    )
}

export default Highlights
