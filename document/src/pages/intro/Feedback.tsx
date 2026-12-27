import {T, useTr} from "../../i18n"
import {Equation} from "../../ui/math"
import PageTable from "../../ui/PageTable"

const Feedback = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A controller computes the input of a system from measurements so that the state follows a reference in spite of disturbances and model
                errors. Feedback makes this possible, but it can also make a stable system unstable. The analysis of stability is therefore a central
                part of this section.
            </p>} ko={<p>
                제어기는 측정값으로 시스템의 입력을 계산하여, disturbance와 model error가 있어도 상태가 reference를 따르게 한다. Feedback이 이를 가능하게
                하지만, 안정한 시스템을 불안정하게 만들 수도 있다. 따라서 이 대분류에서는 안정성 분석이 중심이 된다.
            </p>}/>

            <h2>Closed Loop</h2>
            <Equation x="\dot x = f(x, u), \qquad y = g(x), \qquad u = \pi(y, r)" terms={[
                ["x", t("state, for example position and velocity", "상태. 예를 들어 위치와 속도")],
                ["u", t("input, for example a force or torque", "입력. 예를 들어 힘이나 torque")],
                ["y", t("measured output", "측정한 출력")],
                ["r", "reference"],
                ["f, g", t("dynamics of the plant and output function", "plant의 dynamics와 출력 함수")],
                ["\\pi", t("controller", "제어기")],
            ]}/>
            <T en={<p>
                Lyapunov functions apply to nonlinear systems. For linear systems the poles decide stability, and the frequency response shows how much
                model error and time delay the loop tolerates. Controllability and observability are properties of the plant and hold before any
                controller is designed.
            </p>} ko={<p>
                Lyapunov function은 비선형 시스템에도 적용된다. 선형 시스템의 안정성은 pole로 판정하며, frequency response로는 loop가 견디는 model error와 time
                delay의 크기를 구한다. Controllability와 observability는 plant의 성질이며 제어기를 설계하기 전에 정해진다.
            </p>}/>

            <PageTable section="feedback" questions={{
                "stability": {en: "Does the state return to the equilibrium, and from which initial states?", ko: "상태가 equilibrium point로 돌아오는가, 어떤 initial state에서 돌아오는가?"},
                "pid": {en: "What do the proportional, integral and derivative terms contribute?", ko: "Proportional, integral, derivative 항은 각각 어떤 역할을 하는가?"},
                "poles": {en: "For which gains and sampling periods is a linear loop stable?", ko: "어떤 gain과 sampling period에서 선형 loop가 안정한가?"},
                "margins": {en: "How much gain change and time delay does the loop tolerate?", ko: "Loop는 gain의 변화와 time delay를 얼마나 견디는가?"},
                "controllability": {en: "Can the input reach every state, and can the state be determined from the output?", ko: "입력으로 모든 상태에 도달할 수 있는가, 출력으로 상태를 결정할 수 있는가?"},
            }}/>
        </>
    )
}

export default Feedback
