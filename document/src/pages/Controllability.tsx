import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import TwoPolesLab from "../views/TwoPolesLab"
import python from "../../../python/copt/control/controllability.py?raw"
import typescript from "../engine/controllability.ts?raw"

const Controllability = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Before a feedback gain is designed, it must be known whether the input can influence every unstable mode, and whether the
                measurements reveal it. Controllability and observability answer these questions (Kalman, 1963). The example is a cart
                that carries two inverted pendulums.
            </p>} ko={<p>
                Feedback gain을 설계하기 전에, 입력이 모든 unstable mode에 영향을 주는지와 측정값에 그 mode가 나타나는지를 확인해야 한다. 이를
                판별하는 개념이 controllability와 observability이다(Kalman, 1963). 예제는 inverted pendulum 두 개를 세운 카트이다.
            </p>}/>

            <h2>Controllability</h2>
            <T en={<p>
                A system is controllable if some input brings any initial state to any final state in finite time. For a linear system this is
                equivalent to a rank condition:
            </p>} ko={<p>
                임의의 초기 상태를 유한한 시간 안에 임의의 상태로 옮기는 입력이 있으면 시스템이 controllable하다고 한다. 선형 시스템에서는 다음
                rank condition과 동치이다.
            </p>}/>
            <Equation x="\mathcal{C} = \begin{bmatrix} B & AB & \cdots & A^{n-1}B \end{bmatrix}, \qquad (A, B) \text{ controllable} \iff \operatorname{rank} \mathcal{C} = n" terms={[
                ["\\mathcal{C}", t("new term: controllability matrix", "새로 추가된 항. controllability matrix")], ["A, B", t("matrices of ẋ = Ax + Bu", "ẋ = Ax + Bu의 행렬")], ["n", t("number of states", "상태의 수")],
            ]}/>
            <T en={<p>
                The Popov–Belevitch–Hautus (PBH) test examines each mode separately. The mode λ is controllable if and only if{" "}
                <M x="\operatorname{rank}[\lambda I - A \;\; B] = n"/>. If the test holds for all λ with Re λ ≥ 0, the system is stabilizable,
                and a stabilising feedback gain exists. Uncontrollable modes are then allowed as long as they are stable.
            </p>} ko={<p>
                Popov–Belevitch–Hautus(PBH) test는 mode를 하나씩 검사한다. Mode λ가 controllable할 필요충분조건은{" "}
                <M x="\operatorname{rank}[\lambda I - A \;\; B] = n"/>이다. Re λ ≥ 0인 모든 λ에서 이 조건이 성립하면 시스템이 stabilizable하며,
                안정화하는 feedback gain이 존재한다. 이때 uncontrollable mode가 있어도 그 mode가 안정하면 된다.
            </p>}/>

            <h2>{t("Two Inverted Pendulums on a Cart", "카트 위의 inverted pendulum 두 개")}</h2>
            <T en={<p>With the cart acceleration a as input, the linearised pendulums share the input but not their states:</p>}
               ko={<p>카트의 가속도 a를 입력으로 하면, 선형화한 두 pendulum은 상태를 공유하지 않고 입력만 공유한다.</p>}/>
            <Equation x="\ddot\theta_i = \frac{g}{\ell_i} \theta_i - \frac{1}{\ell_i} a, \quad i = 1, 2, \qquad |\det \mathcal{C}| = \frac{g^2 (\ell_1 - \ell_2)^2}{\ell_1^4 \, \ell_2^4}" terms={[
                ["\\theta_i", t("angle of pendulum i from the upright position", "i번째 pendulum이 upright position에서 기운 각도")], ["\\ell_i", t("length of pendulum i", "i번째 pendulum의 길이")],
                ["a", t("cart acceleration", "카트의 가속도")], ["g", t("gravitational acceleration", "중력 가속도")], ["\\mathcal{C}", t("controllability matrix of (θ₁, θ̇₁, θ₂, θ̇₂)", "(θ₁, θ̇₁, θ₂, θ̇₂)의 controllability matrix")],
            ]}/>
            <T en={<p>
                The system is controllable if and only if the lengths differ. For equal lengths the difference θ₁ − θ₂ satisfies{" "}
                <M x="\ddot\delta = (g/\ell)\delta"/>, which contains no input. This mode is unstable, so the system is not even stabilizable,
                and no controller can balance both pendulums unless they start with the same state.
            </p>} ko={<p>
                두 길이가 다를 때만 시스템이 controllable하다. 길이가 같으면 차이 δ = θ₁ − θ₂는 <M x="\ddot\delta = (g/\ell)\delta"/>를 따르며
                이 식에는 입력이 없다. 이 mode는 unstable이므로 시스템은 stabilizable하지도 않다. 두 pendulum의 초기 상태가 같지 않으면 어떤
                제어기로도 둘을 함께 세울 수 없다.
            </p>}/>

            <h2>Controllability Gramian</h2>
            <T en={<p>
                The rank gives a yes-or-no answer. The Gramian also measures how much input is needed. The minimum energy that brings x₀ to
                the origin in time T is
            </p>} ko={<p>
                Rank로는 가능 여부만 알 수 있다. Gramian을 쓰면 필요한 입력의 크기도 알 수 있다. 시간 T 안에 x₀를 원점으로 옮기는 minimum
                energy는 다음과 같다.
            </p>}/>
            <Equation x="W(T) = \int_0^T e^{A\tau} B B^\top e^{A^\top \tau} d\tau, \qquad \min_u \int_0^T \lVert u \rVert^2 dt = (e^{AT} x_0)^\top W(T)^{-1} (e^{AT} x_0)" terms={[
                ["W(T)", t("new term: controllability Gramian, invertible if and only if (A, B) is controllable", "새로 추가된 항. controllability Gramian. (A, B)가 controllable할 때만 역행렬이 있다")],
                ["x_0", t("initial state", "초기 상태")], ["T", t("final time", "최종 시간")], ["u", t("input", "입력")], ["A, B", t("system matrices", "시스템 행렬")],
            ]}/>
            <table>
                <caption>{t("Table 1. ℓ₁ = 1 m. Minimum energy for θ₁ = 0.05 rad and T = 2 s; peak input of the LQR from θ₁ = 0.01 rad; largest θ₁ recovered by the LQR on the nonlinear model within 8 s, searched in steps of 0.005 rad", "표 1. ℓ₁ = 1 m. Minimum energy는 θ₁ = 0.05 rad, T = 2 s에서 계산했다. 최대 입력은 θ₁ = 0.01 rad에서 시작한 LQR의 값이다. 마지막 열은 비선형 모델에서 LQR이 8 s 동안 넘어뜨리지 않은 최대 θ₁이며 0.005 rad 간격으로 탐색했다.")}</caption>
                <thead><tr><th>ℓ₂ (m)</th><th>{t("minimum energy (m²/s³)", "minimum energy (m²/s³)")}</th><th>{t("peak |a| (m/s²)", "최대 |a| (m/s²)")}</th><th>{t("largest θ₁ (rad)", "최대 θ₁ (rad)")}</th></tr></thead>
                <tbody>
                    <tr><th>0.50</th><td>5.5</td><td>3.5</td><td>0.245</td></tr><tr><th>0.80</th><td>55.3</td><td>10.7</td><td>0.080</td></tr>
                    <tr><th>0.90</th><td>253.0</td><td>22.5</td><td>0.035</td></tr><tr><th>0.95</th><td>1078.8</td><td>46.1</td><td>0.015</td></tr>
                </tbody>
            </table>
            <T en={<p>All four systems have full rank. As the lengths approach each other, the minimum energy grows and the set of states that can be recovered shrinks.</p>}
               ko={<p>네 시스템 모두 full rank이다. 두 길이가 가까워질수록 minimum energy가 커지고, 복구할 수 있는 초기 상태의 범위는 줄어든다.</p>}/>

            <Algorithm code={`def minimum_energy(A, B, x₀, T):
    A_d, B_d ← exact discretisation of (A, B)           # 1
    W ← 0;   x ← x₀
    for each sampling period in [0, T]:
        W ← A_d W A_dᵀ + B_d B_dᵀ                       # 2
        x ← A_d x                                       # 3
    return Δt · xᵀ W⁻¹ x                                # 4`} steps={[
                {
                    en: "The input is held constant during each sampling period.",
                    ko: "입력은 sampling period 동안 일정하게 유지한다.",
                },
                {
                    en: "The recursion accumulates the finite-horizon controllability Gramian.",
                    ko: "이 recursion으로 finite-horizon controllability Gramian을 누적한다.",
                },
                {
                    en: "Without input the state would reach x at time T. The input has to cancel this state.",
                    ko: "입력이 없으면 시각 T에 상태가 x에 이른다. 입력은 이 상태를 상쇄해야 한다.",
                },
                {
                    en: "The minimum energy grows without bound as W becomes singular, that is, as the two pendulum lengths become equal.",
                    ko: "두 pendulum의 길이가 같아져 W가 singular에 가까워지면 minimum energy는 한없이 커진다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><TwoPolesLab/></DemoBoundary>

            <h2>Observability</h2>
            <T en={<p>
                A system is observable if the initial state can be determined from the output y = Cx over a finite time. The condition is dual to
                controllability: (A, C) is observable if and only if (Aᵀ, Cᵀ) is controllable.
            </p>} ko={<p>
                유한한 시간 동안의 출력 y = Cx로 초기 상태를 결정할 수 있으면 시스템이 observable하다고 한다. 이 조건은 controllability의
                dual이다. 즉 (A, C)가 observable할 필요충분조건은 (Aᵀ, Cᵀ)가 controllable한 것이다.
            </p>}/>
            <Equation x="\mathcal{O} = \begin{bmatrix} C \\ CA \\ \vdots \\ CA^{n-1} \end{bmatrix}, \qquad (A, C) \text{ observable} \iff \operatorname{rank} \mathcal{O} = n" terms={[
                ["\\mathcal{O}", t("new term: observability matrix", "새로 추가된 항. observability matrix")], ["C", t("output matrix", "output matrix")], ["A", t("system matrix", "system matrix")], ["n", t("number of states", "상태의 수")],
            ]}/>
            <table>
                <caption>{t("Table 2. Cart-pole of the LQR page linearised at the upright position, n = 4", "표 2. LQR 페이지의 cart-pole을 upright position에서 선형화한 모델. n = 4")}</caption>
                <thead><tr><th>{t("measurement", "측정값")}</th><th>p</th><th>θ</th><th>ṗ</th><th>θ̇</th><th>θ, ṗ</th></tr></thead>
                <tbody><tr><th>rank 𝒪</th><td>4</td><td>2</td><td>3</td><td>2</td><td>3</td></tr></tbody>
            </table>
            <T en={<p>
                The cart position alone suffices to reconstruct the full state. The pole angle alone does not, because the dynamics do not depend on
                the position p, so p can only be observed if it is measured. If a system is stabilizable and detectable, the feedback gain
                and the observer can be designed independently, and the closed-loop poles are the union of both designs (separation principle).
            </p>} ko={<p>
                카트의 위치만 측정해도 전체 상태를 복원할 수 있다. 막대의 각도만으로는 복원할 수 없다. Dynamics가 위치 p에 의존하지 않으므로 p를
                직접 측정하지 않으면 알 수 없기 때문이다. 시스템이 stabilizable하고 detectable하면 feedback gain과 observer를 따로 설계할 수
                있고, closed-loop pole은 두 설계의 pole을 합친 것과 같다(separation principle).
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The rank condition concerns the linearised model without input limits. A nonlinear system can be controllable although its
                linearisation is not. A wheeled robot that cannot slip sideways is an example. Conversely, saturation can make a controllable
                system impossible to stabilise from a given state. The numerical rank of 𝒞 also depends on a tolerance, so the
                Gramian or the PBH test is preferred for large systems.
            </p>} ko={<p>
                Rank condition은 입력 제한이 없는 linearization 모델에 대한 것이다. 선형화한 모델이 uncontrollable이어도 비선형 시스템은 controllable할 수
                있으며, 옆으로 미끄러지지 않는 wheeled robot이 그 예이다. 반대로 controllable한 시스템도 saturation 때문에 어떤 상태에서는 안정화할
                수 없다. 𝒞의 rank를 수치로 계산하면 tolerance에 따라 결과가 달라지므로, 큰 시스템에서는 Gramian이나 PBH test를 쓴다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/controllability.py", code: python}, {path: "document/src/engine/controllability.ts", code: typescript}]}/>
            <References works={["linear", "murray"]}/>
        </>
    )
}

export default Controllability
