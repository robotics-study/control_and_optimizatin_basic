import {T, useTr} from "../i18n"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import StabilityLab from "../views/StabilityLab"
import python from "../../../python/copt/control/stability.py?raw"
import plants from "../../../python/copt/control/plants.py?raw"
import typescript from "../engine/stability.ts?raw"

const Stability = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A controller must first of all keep the system near the desired state. This page introduces state-space models, linearisation and
                Lyapunov functions, and applies them to a pendulum held upright by a motor with limited torque.
            </p>} ko={<p>
                제어기는 무엇보다 시스템을 원하는 상태 근처에 유지해야 한다. 이 페이지에서는 state-space model, 선형화, Lyapunov function을 다루고,
                torque가 제한된 모터로 세운 진자에 적용한다.
            </p>}/>

            <h2>{t("State-Space Model", "State-space model")}</h2>
            <Equation x="\dot x = f(x, u), \qquad u = \pi(x)" terms={[
                ["x", t("state, here the angle θ and the rate ω", "상태. 여기서는 각도 θ와 각속도 ω")], ["u", t("input, here the motor torque", "입력. 여기서는 모터 torque")],
                ["f", t("dynamics", "dynamics")], ["\\pi", t("feedback law", "feedback 제어 법칙")],
            ]}/>
            <T en={<p>For a pendulum of unit mass and length with θ measured from the upright position, and a saturated linear feedback,</p>}
               ko={<p>질량과 길이가 1이고 θ를 수직으로 선 자세에서 재는 진자에, 포화가 있는 선형 feedback을 적용하면 다음과 같다.</p>}/>
            <Equation x="\ddot\theta = g \sin\theta + u, \qquad u = \operatorname{sat}_{u_{\max}}\!\big(-k_p \theta - k_d \dot\theta\big)" terms={[
                ["\\theta", t("angle from the upright position", "수직으로 선 자세에서 잰 각도")], ["g", t("gravitational acceleration, 9.81 m/s²", "중력 가속도. 9.81 m/s²")],
                ["k_p, k_d", t("feedback gains", "feedback gain")], ["\\operatorname{sat}", t("clipping to the torque limit ±u_max", "torque 제한 ±u_max로 자르는 함수")],
            ]}/>

            <h2>{t("Linearisation", "선형화")}</h2>
            <T en={<p>
                Near the equilibrium the closed loop behaves like <M x="\dot x = A x"/> with the Jacobian A. If all eigenvalues of A have negative
                real parts, the equilibrium is locally asymptotically stable. Here
            </p>} ko={<p>
                평형점 근처에서 폐루프는 Jacobian A를 쓴 <M x="\dot x = A x"/>처럼 행동한다. A의 모든 eigenvalue의 실수부가 음수이면 평형점은
                국소적으로 asymptotically stable이다. 여기서는 다음과 같다.
            </p>}/>
            <Equation x="A = \begin{bmatrix} 0 & 1 \\ g - k_p & -k_d \end{bmatrix}, \qquad \text{stable} \iff k_p > g, \; k_d > 0" terms={[
                ["A", t("Jacobian of the closed loop at x = 0", "x = 0에서 폐루프의 Jacobian")], ["g", t("gravitational acceleration", "중력 가속도")], ["k_p, k_d", t("feedback gains", "feedback gain")],
            ]}/>
            <T en={<p>The result is local. It does not state how far from upright the pendulum may start.</p>}
               ko={<p>이 결과는 국소적이다. 진자가 얼마나 기운 상태에서 시작해도 되는지는 알려 주지 않는다.</p>}/>

            <h2>Lyapunov function</h2>
            <T en={<p>
                A function V that is positive away from the equilibrium and decreases along every trajectory acts as an energy. For the linear system a
                quadratic V always exists when A is stable, and it is found from a linear equation:
            </p>} ko={<p>
                평형점 밖에서 양수이고 모든 궤적을 따라 감소하는 함수 V는 에너지와 같은 역할을 한다. 선형 시스템에서 A가 안정하면 2차 함수 V가 항상
                존재하며, 선형 방정식으로 구한다.
            </p>}/>
            <Equation x="V(x) = x^\top P x, \qquad A^\top P + P A = -Q \quad\Longrightarrow\quad \dot V = -x^\top Q x < 0" terms={[
                ["V", t("new term: Lyapunov function", "새로 추가된 항. Lyapunov function")], ["P", t("positive definite solution of the Lyapunov equation", "Lyapunov equation의 positive definite 해")],
                ["Q", t("chosen positive definite matrix, here the identity", "직접 정하는 positive definite 행렬. 여기서는 단위행렬")], ["A", t("matrix of the closed loop", "폐루프의 행렬")],
            ]}/>
            <T en={<p>
                For the nonlinear system the same V is a candidate. If <M x="\dot V < 0"/> on the whole set{" "}
                <M x="\Omega_c = \{x : V(x) \le c\}"/> except at the origin, no trajectory can leave Ω_c and all of them converge. Ω_c is then
                an inner estimate of the region of attraction (Khalil, 2002). The page finds the largest such c by evaluating{" "}
                <M x="\dot V"/> on 180 directions and level sets spaced by 0.05 in <M x="\sqrt{c}"/>.
            </p>} ko={<p>
                비선형 시스템에서는 같은 V를 후보로 쓴다. 원점을 제외한 집합 <M x="\Omega_c = \{x : V(x) \le c\}"/> 전체에서{" "}
                <M x="\dot V < 0"/>이면 어떤 궤적도 Ω_c를 벗어나지 못하고 모두 수렴한다. 이때 Ω_c는 region of attraction의 안쪽 추정이다(Khalil,
                2002). 이 페이지에서는 180개 방향과 <M x="\sqrt{c}"/> 간격 0.05의 level set에서 <M x="\dot V"/>을 계산하여 가장 큰 c를 찾는다.
            </p>}/>

            <h2>Demo</h2>
            <StabilityLab/>

            <h2>{t("Effect of the Torque Limit", "Torque 제한의 영향")}</h2>
            <T en={<p>
                At rest the motor must overcome gravity, so recovery from rest is impossible beyond <M x="\sin\theta = u_{\max}/g"/>. Table 1 compares
                this necessary bound with the angle certified by V.
            </p>} ko={<p>
                정지 상태에서 모터는 중력을 이겨야 하므로 <M x="\sin\theta = u_{\max}/g"/>를 넘는 각도에서는 다시 세울 수 없다. 표 1은 이 필요조건과
                V로 보장한 각도를 비교한다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest starting angle at rest (kₚ = 20, k_d = 5, Q = I)", "표 1. 정지 상태에서 시작할 수 있는 최대 각도(kₚ = 20, k_d = 5, Q = I)")}</caption>
                <thead><tr><th>{t("torque limit (N·m)", "torque 제한(N·m)")}</th><th>c</th><th>{t("certified by V", "V로 보장")}</th><th>{t("necessary bound", "필요조건")}</th></tr></thead>
                <tbody>
                    <tr><th>4</th><td>0.063</td><td>12.3°</td><td>24.1°</td></tr><tr><th>8</th><td>0.250</td><td>24.5°</td><td>54.6°</td></tr>
                    <tr><th>15</th><td>1.103</td><td>51.5°</td><td>{t("none", "없음")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The certificate is sufficient but not necessary. Starts between the two angles may converge, which the demo confirms for θ₀ = 0.6 rad
                at 8 N·m.
            </p>} ko={<p>
                이 보장은 충분조건이지 필요조건이 아니다. 두 각도 사이에서 시작해도 수렴할 수 있으며, demo에서 8 N·m, θ₀ = 0.6 rad로 확인할 수
                있다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The size of the certified region depends on the choice of Q, and a quadratic V is a poor fit far from the equilibrium. The check on
                samples is numerical evidence and not a proof between the samples. Sum-of-squares programming replaces sampling by a convex
                problem for polynomial dynamics.
            </p>} ko={<p>
                보장되는 영역의 크기는 Q의 선택에 달려 있으며, 평형점에서 멀어지면 2차 함수 V는 잘 맞지 않는다. 표본에서의 검사는 수치적 근거일 뿐
                표본 사이에 대한 증명은 아니다. Dynamics가 polynomial이면 sum-of-squares programming으로 표본 검사를 convex problem으로 바꿀 수 있다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/control/stability.py", code: python}, {path: "python/copt/control/plants.py", code: plants},
                {path: "document/src/engine/stability.ts", code: typescript},
            ]}/>
            <References works={["khalil", "murray"]}/>
        </>
    )
}

export default Stability
