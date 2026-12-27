import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import StabilityLab from "../views/StabilityLab"
import python from "../../../python/copt/control/stability.py?raw"
import plants from "../../../python/copt/control/plants.py?raw"
import typescript from "../engine/stability.ts?raw"

const Stability = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A controller must first of all keep the system near the desired state. This page introduces state-space models, linearisation and
                Lyapunov functions, and applies them to a pendulum held upright by a motor with limited torque.
            </p>} ko={<p>
                제어기는 무엇보다 시스템을 원하는 상태 근처에 유지해야 한다. 이 페이지에서는 state-space model, linearization, Lyapunov function을 다루고,
                torque가 제한된 모터로 세운 pendulum에 적용한다.
            </p>}/>

            <h2>{t("State-Space Model", "State-space model")}</h2>
            <Equation x="\dot x = f(x, u), \qquad u = \pi(x)" terms={[
                ["x", t("state, here the angle θ and the rate ω", "상태. 여기서는 각도 θ와 각속도 ω")], ["u", t("input, here the motor torque", "입력. 여기서는 모터 torque")],
                ["f", t("dynamics", "dynamics")], ["\\pi", t("feedback law", "feedback 제어 법칙")],
            ]}/>
            <T en={<p>For a pendulum of unit mass and length with θ measured from the upright position, and a saturated linear feedback,</p>}
               ko={<p>질량과 길이가 1이고 θ를 upright position에서 재는 pendulum에, saturation이 있는 선형 feedback을 적용하면 다음과 같다.</p>}/>
            <Equation x="\ddot\theta = g \sin\theta + u, \qquad u = \operatorname{sat}_{u_{\max}}\!\big(-k_p \theta - k_d \dot\theta\big)" terms={[
                ["\\theta", t("angle from the upright position", "upright position에서 잰 각도")], ["g", t("gravitational acceleration, 9.81 m/s²", "중력 가속도. 9.81 m/s²")],
                ["k_p, k_d", t("feedback gains", "feedback gain")], ["\\operatorname{sat}", t("clipping to the torque limit ±u_max", "torque 제한 ±u_max로 자르는 함수")],
            ]}/>

            <h2>{t("Definitions of Stability", "안정성의 정의")}</h2>
            <T en={<p>Let x = 0 be an equilibrium point of ẋ = f(x), that is f(0) = 0. Khalil (2002) distinguishes the following properties.</p>}
               ko={<p>x = 0이 ẋ = f(x)의 equilibrium point, 즉 f(0) = 0이라고 하자. Khalil(2002)은 다음 성질을 구분한다.</p>}/>
            <Equation x="\forall \varepsilon > 0 \;\; \exists \delta > 0 : \quad \lVert x(0) \rVert < \delta \;\Rightarrow\; \lVert x(t) \rVert < \varepsilon \;\; \forall t \ge 0" terms={[
                ["\\varepsilon", t("allowed distance from the equilibrium point", "equilibrium point에서 허용하는 거리")], ["\\delta", t("bound on the initial state", "초기 상태의 범위")], ["x(t)", t("solution that starts at x(0)", "x(0)에서 시작하는 해")],
            ]}/>
            <T en={<ul>
                <li><b>Stable</b>: the condition above holds. The state stays close but need not converge. An undamped pendulum hanging down is an example.</li>
                <li><b>Asymptotically stable</b>: stable, and x(t) → 0 for all x(0) in a neighbourhood. The set of all such x(0) is the <b>region of attraction</b>. If it is the whole state space, the equilibrium point is <b>globally asymptotically stable</b>.</li>
                <li><b>Exponentially stable</b>: ‖x(t)‖ ≤ k‖x(0)‖e<sup>−λt</sup> in a neighbourhood for some k, λ &gt; 0. For linear systems asymptotic and exponential stability coincide.</li>
            </ul>} ko={<ul>
                <li><b>Stable</b>: 위 조건이 성립한다. 상태가 가까이 머물지만 수렴할 필요는 없다. 마찰 없이 아래로 매달린 pendulum이 그 예이다.</li>
                <li><b>Asymptotically stable</b>: stable이고, 근방의 모든 x(0)에서 x(t) → 0이다. 이러한 x(0)의 집합이 <b>region of attraction</b>이다. 이 집합이 전체 상태 공간이면 <b>globally asymptotically stable</b>이다.</li>
                <li><b>Exponentially stable</b>: 근방에서 어떤 k, λ &gt; 0에 대해 ‖x(t)‖ ≤ k‖x(0)‖e<sup>−λt</sup>이다. 선형 시스템에서는 asymptotic stability와 exponential stability가 같다.</li>
            </ul>}/>

            <h2>{t("Linearisation (Lyapunov's Indirect Method)", "Linearization (Lyapunov's indirect method)")}</h2>
            <T en={<p>
                Near the equilibrium the closed loop behaves like <M x="\dot x = A x"/> with the Jacobian A. If all eigenvalues of A have negative
                real parts, the equilibrium is locally asymptotically stable. Here
            </p>} ko={<p>
                Equilibrium point 근처에서 closed loop는 Jacobian A를 쓴 <M x="\dot x = A x"/>로 근사된다. A의 모든 eigenvalue의 실수부가 음수이면 equilibrium point는
                국소적으로 asymptotically stable이다. 여기서는 다음과 같다.
            </p>}/>
            <Equation x="A = \begin{bmatrix} 0 & 1 \\ g - k_p & -k_d \end{bmatrix}, \qquad \text{stable} \iff k_p > g, \; k_d > 0" terms={[
                ["A", t("Jacobian of the closed loop at x = 0", "x = 0에서 closed loop의 Jacobian")], ["g", t("gravitational acceleration", "중력 가속도")], ["k_p, k_d", t("feedback gains", "feedback gain")],
            ]}/>
            <T en={<p>The result is local. It does not state how far from upright the pendulum may start.</p>}
               ko={<p>이 결과는 local stability에 대한 것이다. Pendulum이 얼마나 기운 상태에서 시작해도 되는지는 알려 주지 않는다.</p>}/>

            <T en={<p>
                If an eigenvalue has a positive real part, the equilibrium point is unstable. If the largest real part is zero, the linearisation
                is inconclusive: x = 0 is unstable for ẋ = x³ and asymptotically stable for ẋ = −x³, and both have the linearisation ẋ = 0.
            </p>} ko={<p>
                실수부가 양수인 eigenvalue가 있으면 equilibrium point는 unstable이다. 실수부의 최댓값이 0이면 linearization으로 판별할 수 없다.
                ẋ = x³에서 x = 0은 unstable이고 ẋ = −x³에서는 asymptotically stable이지만, 둘의 linearization은 모두 ẋ = 0이다.
            </p>}/>

            <h2>{t("Lyapunov's Direct Method", "Lyapunov's direct method")}</h2>
            <T en={<p>
                A function V that is positive away from the equilibrium and decreases along every trajectory acts as an energy. For the linear system a
                quadratic V always exists when A is stable, and it is found from a linear equation:
            </p>} ko={<p>
                Equilibrium point 밖에서 양수이고 모든 trajectory를 따라 감소하는 함수 V는 에너지와 같은 성질을 갖는다. 선형 시스템에서 A가 안정하면 2차 함수 V가 항상
                존재하며, 선형 방정식으로 구한다.
            </p>}/>
            <Equation x="V(x) = x^\top P x, \qquad A^\top P + P A = -Q \quad\Longrightarrow\quad \dot V = -x^\top Q x < 0" terms={[
                ["V", t("new term: Lyapunov function", "새로 추가된 항. Lyapunov function")], ["P", t("positive definite solution of the Lyapunov equation", "Lyapunov equation의 positive definite 해")],
                ["Q", t("chosen positive definite matrix, here the identity", "직접 정하는 positive definite 행렬. 여기서는 identity matrix")], ["A", t("matrix of the closed loop", "closed loop의 행렬")],
            ]}/>
            <T en={<p>
                For the nonlinear system the same V is a candidate. If <M x="\dot V < 0"/> on the whole set{" "}
                <M x="\Omega_c = \{x : V(x) \le c\}"/> except at the origin, no trajectory can leave Ω_c and all of them converge. Ω_c is then
                an inner approximation of the region of attraction (Khalil, 2002). The page finds the largest such c by evaluating{" "}
                <M x="\dot V"/> on 180 directions and level sets spaced by 0.05 in <M x="\sqrt{c}"/>.
            </p>} ko={<p>
                비선형 시스템에서는 같은 V를 후보로 쓴다. 원점을 제외한 집합 <M x="\Omega_c = \{x : V(x) \le c\}"/> 전체에서{" "}
                <M x="\dot V < 0"/>이면 어떤 trajectory도 Ω_c를 벗어나지 못하고 모두 수렴한다. 이때 Ω_c는 region of attraction의 inner approximation이다(Khalil,
                2002). 이 페이지에서는 180개 방향과 <M x="\sqrt{c}"/> 간격 0.05의 level set에서 <M x="\dot V"/>을 계산하여 가장 큰 c를 찾는다.
            </p>}/>

            <h2>{"LaSalle's invariance principle"}</h2>
            <T en={<p>
                The mechanical energy of a damped pendulum decreases only while it moves, so its derivative is negative semidefinite and the theorem
                above gives stability but not convergence. LaSalle's invariance principle (LaSalle, 1960) closes this gap. For the
                pendulum hanging down, with φ measured from that position,
            </p>} ko={<p>
                Damping이 있는 pendulum의 mechanical energy는 움직이는 동안에만 감소한다. 따라서 그 미분은 negative semidefinite이고, 위의
                정리로는 stable이라는 결론만 얻고 수렴은 보일 수 없다. 이 경우에는 LaSalle's invariance principle(LaSalle, 1960)을 쓴다. 아래로
                매달린 자세에서 잰 각도를 φ라고 하면 다음과 같다.
            </p>}/>
            <Equation x="V = \tfrac12 \dot\varphi^2 + g(1 - \cos\varphi), \qquad \dot V = -d \dot\varphi^2 \le 0, \qquad \{\dot V = 0\} = \{\dot\varphi = 0\}" terms={[
                ["\\varphi", t("angle from the hanging position", "아래로 매달린 자세에서 잰 각도")], ["d", t("damping coefficient", "damping coefficient")], ["V", t("energy per unit mass and length", "질량과 길이가 1일 때의 energy")], ["g", t("gravitational acceleration", "중력 가속도")],
            ]}/>
            <T en={<p>
                Every bounded solution converges to the largest invariant set in which V̇ = 0. A solution that remains in φ̇ = 0 also has φ̈ = −g sin φ = 0,
                so near the hanging position the only such solution is the equilibrium point itself. The equilibrium point is therefore asymptotically stable.
            </p>} ko={<p>
                Bounded solution은 V̇ = 0인 집합 안의 largest invariant set으로 수렴한다. φ̇ = 0에 계속 머무는 해는 φ̈ = −g sin φ = 0도 만족해야
                하므로, 매달린 자세 근처에서는 equilibrium point뿐이다. 따라서 이 equilibrium point는 asymptotically stable이다.
            </p>}/>

            <Algorithm code={`def region_of_attraction(f, π, Q):
    A ← Jacobian of f(x, π(x)) at the equilibrium      # 1
    P ← solution of AᵀP + PA = −Q                      # 2
    for c in increasing levels:                        # 3
        for x in samples of {xᵀPx = c}:
            if 2 xᵀP f(x, π(x)) ≥ 0:                   # 4
                return the previous level`} steps={[
                {
                    en: "The closed loop is linearised at the upright equilibrium, where the torque limit is not active.",
                    ko: "Torque 제한에 걸리지 않는 upright equilibrium point에서 closed loop를 linearization한다.",
                },
                {
                    en: "The Lyapunov equation is linear in the entries of P. P is positive definite if all eigenvalues of A have negative real parts.",
                    ko: "Lyapunov equation은 P의 원소에 대해 선형이다. A의 모든 eigenvalue의 실수부가 음수이면 P는 positive definite이다.",
                },
                {
                    en: "The sublevel sets of V are examined from the inside outwards.",
                    ko: "V의 sublevel set을 안쪽에서 바깥쪽으로 조사한다.",
                },
                {
                    en: "The derivative of V is evaluated along the nonlinear closed loop. The level is found by sampling, so it is an estimate and not a proof.",
                    ko: "비선형 closed loop를 따라 V의 미분을 계산한다. Level은 sampling으로 구하므로 증명이 아니라 추정값이다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><StabilityLab/></DemoBoundary>

            <h2>{t("Effect of the Torque Limit", "Torque 제한의 영향")}</h2>
            <T en={<p>
                At rest the motor must overcome gravity, so recovery from rest is impossible beyond <M x="\sin\theta = u_{\max}/g"/>. Table 1 compares
                this necessary bound with the angle certified by V.
            </p>} ko={<p>
                정지 상태에서 모터는 중력을 이겨야 하므로 <M x="\sin\theta = u_{\max}/g"/>를 넘는 각도에서는 다시 세울 수 없다. 표 1은 이 필요조건과
                V로 구한 각도를 비교한다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest starting angle at rest", "표 1. 정지 상태에서 시작할 수 있는 최대 각도")} (<M x="k_p = 20, k_d = 5, Q = I"/>)</caption>
                <thead><tr><th>{t("torque limit (N·m)", "torque 제한(N·m)")}</th><th>c</th><th>{t("certified by V", "V로 계산")}</th><th>{t("necessary bound", "필요조건")}</th></tr></thead>
                <tbody>
                    <tr><th>4</th><td>0.063</td><td>12.3°</td><td>24.1°</td></tr><tr><th>8</th><td>0.250</td><td>24.5°</td><td>54.6°</td></tr>
                    <tr><th>15</th><td>1.103</td><td>51.5°</td><td>{t("none", "없음")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The certificate is sufficient but not necessary. Starts between the two angles may converge, which the demo confirms for θ₀ = 0.6 rad
                at 8 N·m.
            </p>} ko={<p>
                이 조건은 충분조건이지 필요조건이 아니다. 두 각도 사이에서 시작해도 수렴할 수 있으며, demo에서 8 N·m, θ₀ = 0.6 rad로 확인할 수
                있다.
            </p>}/>

            <h2>{t("Methods of Stability Analysis", "안정성 분석 방법")}</h2>
            <table>
                <caption>{t("Table 2. Methods used on this site", "표 2. 이 사이트에서 쓰는 방법")}</caption>
                <thead><tr><th>{t("system", "시스템")}</th><th>{t("method", "방법")}</th><th>{t("condition", "조건")}</th><th>{t("page", "페이지")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("linear, continuous-time", "선형, continuous-time")}</th><td>{t("eigenvalues, Routh–Hurwitz criterion", "eigenvalue, Routh–Hurwitz criterion")}</td><td>Re λ &lt; 0</td><td><Link to={to("/algo/poles")}>Poles</Link></td></tr>
                    <tr><th>{t("linear, discrete-time", "선형, discrete-time")}</th><td>spectral radius</td><td>ρ(A) &lt; 1</td><td><Link to={to("/algo/poles")}>Poles</Link></td></tr>
                    <tr><th>{t("linear with time delay, or measured response", "time delay가 있는 선형 시스템, 측정한 frequency response")}</th><td>Nyquist criterion</td><td>Z = N + P = 0</td><td><Link to={to("/algo/margins")}>Stability Margins</Link></td></tr>
                    <tr><th>{t("nonlinear, local", "비선형, 국소")}</th><td>{t("Lyapunov's indirect method", "Lyapunov's indirect method")}</td><td>{t("Re λ < 0 for the Jacobian", "Jacobian의 Re λ < 0")}</td><td>{t("this page", "이 페이지")}</td></tr>
                    <tr><th>{t("nonlinear, region of attraction", "비선형, region of attraction")}</th><td>{t("Lyapunov's direct method, LaSalle", "Lyapunov's direct method, LaSalle")}</td><td>V &gt; 0, V̇ &lt; 0</td><td>{t("this page", "이 페이지")}</td></tr>
                    <tr><th>{t("existence of a stabilising gain", "안정화하는 gain의 존재")}</th><td>PBH test</td><td>stabilizable</td><td><Link to={to("/algo/controllability")}>Controllability</Link></td></tr>
                    <tr><th>MPC</th><td>{t("terminal cost and terminal set", "terminal cost, terminal set")}</td><td>{t("optimal cost decreases", "optimal cost가 감소")}</td><td><Link to={to("/algo/mpc")}>MPC</Link></td></tr>
                    <tr><th>{t("safety instead of convergence", "수렴이 아닌 safety")}</th><td>control barrier function</td><td>ḣ ≥ −αh</td><td><Link to={to("/algo/cbf")}>CBF</Link></td></tr>
                </tbody>
            </table>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The size of the certified region depends on the choice of Q, and a quadratic V is a poor fit far from the equilibrium. The check on
                samples is numerical evidence and not a proof between the samples. Sum-of-squares programming replaces sampling by a convex
                problem for polynomial dynamics.
            </p>} ko={<p>
                이렇게 구한 region of attraction의 크기는 Q의 선택에 달려 있으며, equilibrium point에서 멀어지면 2차 함수 V는 잘 맞지 않는다. Sample에서의 검사는 수치적 근거일 뿐
                sample 사이에 대한 증명은 아니다. Dynamics가 polynomial이면 sum-of-squares programming으로 sample 검사를 convex problem으로 바꿀 수 있다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/control/stability.py", code: python}, {path: "python/copt/control/plants.py", code: plants},
                {path: "document/src/engine/stability.ts", code: typescript},
            ]}/>
            <References works={["khalil", "lasalle", "murray"]}/>
        </>
    )
}

export default Stability
