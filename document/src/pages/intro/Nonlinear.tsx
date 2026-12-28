import {Link} from "react-router-dom"
import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {useTo} from "../../ui/Shell"
import {Example} from "../../ui/Statement"

const Nonlinear = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Most controllers of the preceding sections are designed for a linearised plant and are valid near one equilibrium point. This section works with the nonlinear equations themselves. The pages ask how far a disturbance can move the state, how a nonlinearity can be cancelled by feedback, and how a controller
                can be designed when the model is known only within bounds.
            </p>} ko={<p>
                앞 대분류의 제어기는 대부분 linearization한 plant에 대해 설계하므로 equilibrium point 하나의 근처에서만 유효하다. 이 대분류에서는 비선형 방정식을 그대로 다룬다. Disturbance가 상태를 얼마나 움직일 수 있는지, 비선형 항을 feedback으로 어떻게 상쇄하는지, 모델의 오차 범위만 알 때 제어기를
                어떻게 설계하는지를 설명한다.
            </p>}/>

            <h2>{t("Control-Affine Systems", "Control-affine system")}</h2>
            <Equation x="\dot x = f(x) + g(x)\, u, \qquad y = h(x)" terms={[
                ["x, u, y", t("state, input and output", "상태, 입력, 출력")],
                ["f", t("new term: drift, the dynamics without input", "새로 추가된 항. drift. 입력이 없을 때의 dynamics")],
                ["g", t("new term: input vector field, the direction in which the input acts at the state x. It is not the gravitational acceleration", "새로 추가된 항. input vector field. 상태 x에서 입력이 작용하는 방향이며 중력 가속도가 아니다")],
                ["h", t("output function", "output function")],
            ]}/>
            <T en={<p>
                Robots driven by forces or torques have this form, because the input enters the equations of motion linearly. Three facts about linear systems do not carry over. A linear system without input has either one isolated equilibrium point or a whole subspace of them, whereas a pendulum has several isolated ones. The solution of a linear system exists for
                all time, whereas <M x="\dot x = x^2"/> with <M x="x(0) = 1"/> has the solution 1/(1 − t), which tends to infinity at t = 1. If a linear system is asymptotically stable, a bounded disturbance produces a bounded state. A nonlinear system need not have this property.
            </p>} ko={<p>
                힘이나 torque로 움직이는 로봇에서는 입력이 운동 방정식에 선형으로 들어가므로 dynamics가 이 형태가 된다. 선형 시스템의 성질 중 세 가지는 더 이상 성립하지 않는다. 입력이 없는 선형 시스템의 equilibrium point는 고립된 하나이거나 부분공간 전체이지만, pendulum에는 고립된 equilibrium point가 여러 개 있다. 선형 시스템의 해는 모든 시간에서 존재하지만,{" "}
                <M x="x(0) = 1"/>에서 시작한 <M x="\dot x = x^2"/>의 해 1/(1 − t)는 t = 1에서 무한대로 발산한다. 선형 시스템이 asymptotically stable이면 유계인 disturbance에 대해 상태도 유계이지만, 비선형 시스템에서는 그렇지 않을 수 있다.
            </p>}/>

            <h2>{t("Cancelling or Dominating a Nonlinearity", "비선형 항의 상쇄와 domination")}</h2>
            <Example title={t("three controllers for a quadratic term", "2차 항을 다루는 세 제어기")}>
                <T en={<>
                    <p>The plant is <M x="\dot x = (1 + \delta)x^2 + u"/>. The controller assumes δ = 0, and the actual value is δ = 0.1.</p>
                    <ul>
                        <li><b>Linear feedback.</b> u = −x gives <M x="\dot x = 1.1x^2 - x"/>, which is positive for x &gt; 0.91. Every start above this value diverges.</li>
                        <li><b>Cancellation.</b> <M x="u = -x^2 - x"/> gives <M x="\dot x = 0.1x^2 - x"/>. For δ = 0 the closed loop would be linear and stable from every start. The model error limits the region of attraction to x &lt; 10.</li>
                        <li><b>Domination.</b> <M x="u = -x - x^3"/> gives <M x="\dot x = -x\,(1 - 1.1x + x^2)"/>. The bracket has the discriminant 1.1² − 4 &lt; 0 and is positive for every x, so every start converges. This remains true for −3 &lt; δ &lt; 1. At x = 10 the input is −1010, compared with −110 for the cancellation.</li>
                    </ul>
                </>} ko={<>
                    <p>Plant가 <M x="\dot x = (1 + \delta)x^2 + u"/>라고 하자. 제어기는 δ = 0으로 가정하지만 실제 값은 δ = 0.1이다.</p>
                    <ul>
                        <li><b>선형 feedback.</b> u = −x이면 <M x="\dot x = 1.1x^2 - x"/>이고 x &gt; 0.91에서 양수이다. 이보다 큰 값에서 시작하면 발산한다.</li>
                        <li><b>상쇄.</b> <M x="u = -x^2 - x"/>이면 <M x="\dot x = 0.1x^2 - x"/>이다. δ = 0이었다면 closed loop가 선형이고 어디서 시작해도 안정하다. 모델 오차 때문에 region of attraction은 x &lt; 10으로 제한된다.</li>
                        <li><b>Domination.</b> <M x="u = -x - x^3"/>이면 <M x="\dot x = -x\,(1 - 1.1x + x^2)"/>이다. 괄호 안의 판별식이 1.1² − 4 &lt; 0이므로 괄호는 모든 x에서 양수이고, 어디서 시작해도 수렴한다. 이 결론은 −3 &lt; δ &lt; 1이면 성립한다. x = 10에서 입력은 −1010이며, 상쇄하는 제어기의 −110보다 훨씬 크다.</li>
                    </ul>
                </>}/>
            </Example>
            <T en={<p>
                The example contains the main choices of this section. Cancellation leads to a closed loop that can be designed with linear methods, but it depends on the model. Domination uses only a bound on the unknown part and pays with a larger input. In both cases a <Link to={to("/algo/stability")}>Lyapunov function</Link> shows
                which disturbances and model errors are tolerated, so the section begins with the extension of Lyapunov functions to systems with inputs.
            </p>} ko={<p>
                이 예제에는 이 대분류의 주요 선택이 모두 들어 있다. 비선형 항을 상쇄하면 closed loop를 선형 방법으로 설계할 수 있지만 모델에 의존한다. Domination은 모르는 부분의 크기에 대한 bound만 쓰는 대신 입력이 커진다. 두 경우 모두 어떤 disturbance와 모델 오차까지 허용되는지는{" "}
                <Link to={to("/algo/stability")}>Lyapunov function</Link>으로 보인다. 그래서 이 대분류는 Lyapunov function을 입력이 있는 시스템으로 확장하는 내용으로 시작한다.
            </p>}/>

            <PageTable section="nonlinear" questions={{
                "iss-passivity": {en: "How far can a disturbance move the state, and when is an interconnection of stable systems stable?", ko: "Disturbance는 상태를 얼마나 움직일 수 있는가, 안정한 시스템을 연결하면 언제 안정한가?"},
                "feedback-linearization": {en: "When can feedback turn a nonlinear system into a linear one, and what remains outside the output?", ko: "Feedback으로 비선형 시스템을 언제 선형으로 만들 수 있는가, 출력에 나타나지 않는 dynamics는 어떻게 되는가?"},
                "sliding-mode": {en: "How can a disturbance be rejected when only a bound on it is known?", ko: "크기의 bound만 아는 disturbance를 어떻게 제거하는가?"},
                "adaptive-control": {en: "How can a controller adjust unknown parameters during operation, and when do its estimates converge?", ko: "작동 중에 모르는 parameter를 어떻게 조정하는가, 추정값은 언제 수렴하는가?"},
            }}/>
            <References works={["khalil", "murray"]}/>
        </>
    )
}

export default Nonlinear
