import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import EnergyLab from "../views/EnergyLab"
import python from "../../../python/copt/control/dissipativity.py?raw"
import typescript from "../engine/dissipativity.ts?raw"

const IssPassivity = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A <Link to={to("/algo/stability")}>Lyapunov function</Link> describes a system without input. A robot is pushed, carries unknown loads and is connected to other systems, and each of these acts as an input. This page extends the Lyapunov function to such systems. The dissipation inequality of Willems (1972) compares the change of a stored
                quantity with what is supplied from outside. Passivity and input-to-state stability (Sontag, 1989) are two of its forms. The first shows when systems can be connected in a feedback loop, and the second bounds the state by the size of the disturbance.
            </p>} ko={<p>
                <Link to={to("/algo/stability")}>Lyapunov function</Link>은 입력이 없는 시스템을 다룬다. 그러나 로봇은 외부에서 밀리고, 모르는 하중을 지며, 다른 시스템과 연결된다. 이런 작용은 모두 입력이다. 이 페이지에서는 Lyapunov function을 입력이 있는 시스템으로 확장한다. Willems(1972)의 dissipation inequality는 저장된 양의 변화를
                외부에서 공급된 양과 비교한다. Passivity와 input-to-state stability(Sontag, 1989)는 이 부등식의 두 형태이다. Passivity로는 시스템을 feedback으로 연결해도 되는지 알 수 있고, input-to-state stability로는 disturbance의 크기에서 상태의 bound를 구할 수 있다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <Equation x="\dot x = f(x, w), \qquad y = h(x), \qquad f(0, 0) = 0, \quad h(0) = 0" terms={[
                ["x", t("state", "상태")], ["w", t("new term: external input, such as a disturbance or the output of another system", "새로 추가된 항. 외부 입력. disturbance나 다른 시스템의 출력이다")], ["y", t("output", "출력")],
                ["f, h", t("dynamics and output function, f locally Lipschitz", "dynamics와 output function. f는 locally Lipschitz이다")],
            ]}/>
            <T en={<p>
                For w = 0 the origin is assumed to be asymptotically stable. Two questions are asked. How large can x become if only a bound on |w| is known? If w is itself produced by another stable system, is the combination stable? The example is the pendulum of the stability page, held upright by PD control without a torque limit and disturbed by the torque w:
            </p>} ko={<p>
                w = 0일 때 원점이 asymptotically stable이라고 가정한다. 다루는 문제는 두 가지이다. |w|의 bound만 알 때 x는 얼마나 커질 수 있는가? w가 안정한 다른 시스템의 출력이면 전체도 안정한가? 예제는 stability 페이지의 pendulum이다. Torque 제한이 없는 PD 제어로 세우고 disturbance torque w를 가한다.
            </p>}/>
            <Equation x="\ddot\theta = g\sin\theta - k_p\theta - k_d\dot\theta + w, \qquad x = (\theta, \omega), \quad \omega = \dot\theta" terms={[
                ["\\theta, \\omega", t("angle from the upright position and angular velocity, for unit mass and length", "upright position에서 잰 각도와 각속도. 질량과 길이는 1이다")], ["g", t("gravitational acceleration, 9.81 m/s²", "중력 가속도. 9.81 m/s²")],
                ["k_p, k_d", t("feedback gains", "feedback gain")], ["w", t("disturbance torque", "disturbance torque")],
            ]}/>

            <h2>Dissipation inequality</h2>
            <Definition title="dissipative system">
                <T en={<p>
                    The system is dissipative with respect to the supply rate s(w, y) if there is a function S(x) ≥ 0, called storage function, such that for every input, every initial state and every t ≥ 0
                </p>} ko={<p>
                    모든 입력, 모든 초기 상태, 모든 t ≥ 0에서 다음 부등식을 만족하는 함수 S(x) ≥ 0이 있으면 시스템이 supply rate s(w, y)에 대해 dissipative라고 하고, S를 storage function이라고 한다.
                </p>}/>
                <Equation x="S(x(t)) - S(x(0)) \;\le\; \int_0^t s\big(w(\tau), y(\tau)\big)\, d\tau" terms={[
                    ["S", t("new term: storage function", "새로 추가된 항. storage function")], ["s", t("new term: supply rate, locally integrable along the solutions", "새로 추가된 항. supply rate. 해를 따라 적분할 수 있어야 한다")], ["x(t)", t("solution for the input w", "입력 w에 대한 해")],
                ]}/>
            </Definition>
            <T en={<p>
                If S is continuously differentiable, the inequality is equivalent to <M x="\dot S = \nabla S(x)^\top f(x, w) \le s(w, h(x))"/> for all x and w. This form can be checked without solving the differential equation. For s = 0 it is the condition of Lyapunov&apos;s direct method for stability, except that S need not be positive definite. Table 1 lists the supply
                rates used here.
            </p>} ko={<p>
                S가 연속 미분 가능하면 이 부등식은 모든 x와 w에서 <M x="\dot S = \nabla S(x)^\top f(x, w) \le s(w, h(x))"/>인 것과 같다. 이 형태는 미분방정식을 풀지 않고 확인할 수 있다. s = 0이면 Lyapunov&apos;s direct method의 안정성 조건이 된다. 다만 S가 positive definite일 필요는 없다. 표 1은 이 페이지에서 쓰는
                supply rate이다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Supply rates and the properties they define", "표 1. Supply rate와 그에 따른 성질")}</caption>
                <thead><tr><th>s(w, y)</th><th>{t("property", "성질")}</th></tr></thead>
                <tbody>
                    <tr><th>w<sup>⊤</sup>y</th><td>passive</td></tr>
                    <tr><th>w<sup>⊤</sup>y − δ|y|², δ &gt; 0</th><td>output strictly passive</td></tr>
                    <tr><th>γ²|w|² − |y|²</th><td>{t("the L₂ gain is at most γ", "L₂ gain이 γ 이하")}</td></tr>
                    <tr><th>σ(|w|) − α(|x|)</th><td>{t("input-to-state stable, if S is positive definite and radially unbounded. Here s depends on x", "S가 positive definite이고 radially unbounded이면 input-to-state stable. 이때 s는 x에 의존한다")}</td></tr>
                </tbody>
            </table>
            <Theorem title={t("available storage, Willems", "available storage, Willems")}>
                <T en={<p>
                    Let <M x="S_a(x) = \sup_{w,\, t \ge 0} \big(-\int_0^t s\, d\tau\big)"/> for solutions that start at x. The system is dissipative if and only if <M x="S_a(x)"/> is finite for every x. Then <M x="S_a"/> is itself a storage function, and <M x="S_a \le S"/> for every other one.
                </p>} ko={<p>
                    x에서 시작한 해에 대해 <M x="S_a(x) = \sup_{w,\, t \ge 0} \big(-\int_0^t s\, d\tau\big)"/>라고 하자. 시스템이 dissipative일 필요충분조건은 모든 x에서 <M x="S_a(x)"/>가 유한한 것이다. 이때 <M x="S_a"/>도 storage function이며, 다른 모든 storage function에 대해 <M x="S_a \le S"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>If a storage function S exists, then <M x="0 \le S(x(t)) \le S(x) + \int_0^t s\, d\tau"/>, so <M x="-\int_0^t s\, d\tau \le S(x)"/> for every input. The supremum gives <M x="S_a(x) \le S(x)"/>, which is finite.</li>
                    <li>Conversely let <M x="S_a"/> be finite. The choice t = 0 shows <M x="S_a \ge 0"/>. Apply any input that leads from x to x₁ in the time t₁, and continue with an arbitrary input. The combination is one of the candidates in the supremum at x, so <M x="S_a(x) \ge -\int_0^{t_1} s\, d\tau + S_a(x_1)"/>. This is the dissipation inequality. ∎</li>
                </ol>} ko={<ol>
                    <li>Storage function S가 있으면 <M x="0 \le S(x(t)) \le S(x) + \int_0^t s\, d\tau"/>이므로 모든 입력에서 <M x="-\int_0^t s\, d\tau \le S(x)"/>이다. Supremum을 취하면 <M x="S_a(x) \le S(x)"/>이고 이 값은 유한하다.</li>
                    <li>반대로 <M x="S_a"/>가 유한하다고 하자. t = 0을 고르면 <M x="S_a \ge 0"/>이다. x에서 시간 t₁ 뒤에 x₁에 도달하는 입력을 가하고, 이어서 임의의 입력을 가한다. 이렇게 이은 입력은 x에서의 supremum에 포함되는 후보이므로 <M x="S_a(x) \ge -\int_0^{t_1} s\, d\tau + S_a(x_1)"/>이다. 이것이 dissipation inequality이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                For an electrical or mechanical system with s equal to the supplied power, <M x="S_a(x)"/> is the largest energy that can be extracted when starting from x. Dissipativity means that this energy is finite.
            </p>} ko={<p>
                전기 시스템이나 기계 시스템에서 s가 공급되는 power이면, <M x="S_a(x)"/>는 x에서 시작하여 꺼낼 수 있는 energy의 최댓값이다. Dissipative라는 것은 이 energy가 유한하다는 뜻이다.
            </p>}/>

            <h2>Passivity</h2>
            <T en={<p>
                For the pendulum the torque w and the velocity ω form a pair whose product is power. The energy of the closed loop is a storage function:
            </p>} ko={<p>
                Pendulum에서 torque w와 각속도 ω의 곱은 power이다. Closed loop의 energy가 storage function이 된다.
            </p>}/>
            <Equation x="\begin{gathered} S(x) = \tfrac12\omega^2 + \tfrac12 k_p\theta^2 - g(1 - \cos\theta), \\ \dot S = \omega\,(g\sin\theta - k_p\theta - k_d\omega + w) + k_p\theta\omega - g\omega\sin\theta = \omega w - k_d\omega^2 \end{gathered}" terms={[
                ["S", t("kinetic energy, energy of the virtual spring kₚ and potential energy, zero at the upright position", "운동 energy, 가상 스프링 kₚ의 energy, 위치 energy의 합. upright position에서 0이다")], ["\\omega w", t("power supplied by the disturbance", "disturbance가 공급하는 power")], ["k_d\\omega^2", t("power dissipated by the derivative term", "derivative term이 소산하는 power")],
                ["\\theta, \\omega", t("angle and angular velocity", "각도와 각속도")], ["g, k_p", t("gravitational acceleration and proportional gain", "중력 가속도와 proportional gain")],
            ]}/>
            <T en={<p>
                Since <M x="1 - \cos\theta \le \theta^2/2"/>, <M x="S \ge \tfrac12\omega^2 + \tfrac12(k_p - g)\theta^2"/>. For <M x="k_p > g"/> S is positive definite, and the map from w to ω is output strictly passive with δ = <M x="k_d"/>. The equality also gives the energy balance shown in the demo: stored energy = initial energy + supplied energy − dissipated energy.
            </p>} ko={<p>
                <M x="1 - \cos\theta \le \theta^2/2"/>이므로 <M x="S \ge \tfrac12\omega^2 + \tfrac12(k_p - g)\theta^2"/>이다. 따라서 <M x="k_p > g"/>이면 S가 positive definite이고, w에서 ω로의 관계는 δ = <M x="k_d"/>인 output strictly passive이다. 위 등식을 적분하면 데모에 표시한 energy balance를 얻는다. 저장된 energy는
                초기 energy에 공급된 energy를 더하고 소산된 energy를 뺀 값이다.
            </p>}/>
            <Theorem title={t("gain of an output strictly passive system", "output strictly passive system의 gain")}>
                <T en={<p>
                    If <M x="\dot S \le w^\top y - \delta|y|^2"/> with S ≥ 0 and δ &gt; 0, then the L₂ gain from w to y is at most 1/δ:
                </p>} ko={<p>
                    S ≥ 0, δ &gt; 0이고 <M x="\dot S \le w^\top y - \delta|y|^2"/>이면 w에서 y로의 L₂ gain은 1/δ 이하이다.
                </p>}/>
                <Equation x="\int_0^t |y|^2 d\tau \;\le\; \frac{1}{\delta^2}\int_0^t |w|^2 d\tau + \frac{2}{\delta}\, S(x(0))" terms={[
                    ["\\delta", <T en={<><b>new term:</b> excess of dissipation, k<sub>d</sub> for the pendulum</>} ko={<><b>새로 추가된 항.</b> 소산의 여유. pendulum에서는 k<sub>d</sub>이다</>}/>], ["S(x(0))", t("initially stored energy", "처음에 저장된 energy")], ["w, y", t("input and output", "입력과 출력")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    From <M x="0 \le \tfrac12\big|w/\sqrt\delta - \sqrt\delta\, y\big|^2"/> it follows that <M x="w^\top y \le |w|^2/(2\delta) + \delta|y|^2/2"/>. Hence <M x="\dot S \le |w|^2/(2\delta) - \delta|y|^2/2"/>. Integration, S(x(t)) ≥ 0 and multiplication by 2/δ give the result. ∎
                </p>} ko={<p>
                    <M x="0 \le \tfrac12\big|w/\sqrt\delta - \sqrt\delta\, y\big|^2"/>에서 <M x="w^\top y \le |w|^2/(2\delta) + \delta|y|^2/2"/>이다. 따라서 <M x="\dot S \le |w|^2/(2\delta) - \delta|y|^2/2"/>이다. 적분한 뒤 S(x(t)) ≥ 0을 쓰고 2/δ를 곱하면 결과를 얻는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Passivity alone does not imply convergence. The following theorem states what has to be added. It explains why damping proportional to a velocity stabilizes many mechanical systems.
            </p>} ko={<p>
                Passive라고 해서 상태가 수렴하는 것은 아니다. 다음 정리는 무엇이 더 필요한지를 보인다. 속도에 비례하는 damping이 여러 기계 시스템을 안정화하는 이유도 이 정리로 설명된다.
            </p>}/>
            <Theorem title={t("stabilization of a passive system", "passive system의 안정화")}>
                <T en={<p>
                    Let the system with input u and output y be passive with a continuously differentiable, positive definite and radially unbounded S. Suppose that x = 0 is the only solution of <M x="\dot x = f(x, 0)"/> along which y stays zero (zero-state observability). Then u = −Ky with K ≻ 0 makes the origin globally asymptotically stable.
                </p>} ko={<p>
                    입력이 u, 출력이 y인 시스템이 passive이고 S가 연속 미분 가능하고 positive definite이며 radially unbounded라고 하자. <M x="\dot x = f(x, 0)"/>의 해 중에서 y가 계속 0인 것은 x = 0뿐이라고 하자(zero-state observability). 그러면 K ≻ 0인 u = −Ky는 원점을 globally asymptotically stable로 만든다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    <M x="\dot S \le u^\top y = -y^\top Ky \le 0"/>, so every sublevel set of S is compact and positively invariant. A solution with <M x="\dot S = 0"/> for all times has y = 0 and therefore u = 0. By assumption it is x = 0. LaSalle&apos;s invariance principle gives convergence. ∎
                </p>} ko={<p>
                    <M x="\dot S \le u^\top y = -y^\top Ky \le 0"/>이므로 S의 모든 sublevel set은 compact이고 positively invariant이다. 계속 <M x="\dot S = 0"/>인 해에서는 y = 0이고 따라서 u = 0이다. 가정에 따라 이런 해는 x = 0뿐이다. LaSalle&apos;s invariance principle에 따라 해가 수렴한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                <b>Linear systems.</b> For <M x="\dot x = Ax + Bw"/>, y = Cx and <M x="S = \tfrac12 x^\top Px"/> the derivative is <M x="\tfrac12 x^\top(A^\top P + PA)x + x^\top PBw"/>. The system is therefore passive if a P ≻ 0 with <M x="A^\top P + PA \preceq 0"/> and <M x="PB = C^\top"/> exists. In the frequency domain, let a stable single-input system be driven by a sinusoid.
                In the periodic steady state S returns to the same value after each period, so the energy supplied per period, which is proportional to Re G(jω), must not be negative. The phase of a passive system thus stays within ±90°. The map from w to ω, linearized at the upright position, satisfies this:{" "}
                <M x="G = s/(s^2 + k_ds + k_p - g)"/> has the real part <M x="k_d\omega^2/|\cdot|^2 \ge 0"/>. The map from w to θ has the phase tending to −180° and is not passive. The velocity at the point where the force acts is the output to use.
            </p>} ko={<p>
                <b>선형 시스템.</b> <M x="\dot x = Ax + Bw"/>, y = Cx에서 <M x="S = \tfrac12 x^\top Px"/>의 미분은 <M x="\tfrac12 x^\top(A^\top P + PA)x + x^\top PBw"/>이다. 따라서 <M x="A^\top P + PA \preceq 0"/>과 <M x="PB = C^\top"/>를 만족하는 P ≻ 0이 있으면 passive이다. Frequency domain에서는 입력이 하나인 안정한 시스템에
                sinusoid를 가한다고 하자. 주기적인 steady state에서는 S가 한 주기마다 같은 값으로 돌아오므로, 주기마다 공급되는 energy가 음수일 수 없다. 이 energy는 Re G(jω)에 비례한다. 따라서 passive system의 phase는 ±90° 안에 있다. Upright position에서 linearization한 w에서 ω로의 전달함수{" "}
                <M x="G = s/(s^2 + k_ds + k_p - g)"/>는 실수부가 <M x="k_d\omega^2/|\cdot|^2 \ge 0"/>이므로 이 조건을 만족한다. w에서 θ로의 전달함수는 phase가 −180°에 가까워지므로 passive가 아니다. 출력으로는 힘이 작용하는 지점의 속도를 써야 한다.
            </p>}/>

            <h2>Input-to-state stability</h2>
            <T en={<p>
                For the second question of size, comparison functions replace the constants of a linear bound. A function α: [0, ∞) → [0, ∞) is of class K if it is continuous, strictly increasing and α(0) = 0, and of class K<sub>∞</sub> if also α(r) → ∞. A function β(r, t) is of class KL if it is of class K in r and decreases to zero as t → ∞.
            </p>} ko={<p>
                상태의 크기를 다룰 때는 선형 bound의 상수 대신 comparison function을 쓴다. 함수 α: [0, ∞) → [0, ∞)가 연속이고 순증가하며 α(0) = 0이면 class K라고 하고, 여기에 더해 α(r) → ∞이면 class K<sub>∞</sub>라고 한다. 함수 β(r, t)가 r에 대해 class K이고 t → ∞일 때 감소하여 0으로 수렴하면 class KL이라고 한다.
            </p>}/>
            <Definition title="input-to-state stability (ISS)">
                <T en={<p>The system is input-to-state stable if there are β of class KL and γ of class K such that for every x(0) and every bounded input</p>}
                   ko={<p>모든 x(0)과 모든 유계 입력에 대해 다음을 만족하는 class KL 함수 β와 class K 함수 γ가 있으면 시스템이 input-to-state stable이라고 한다.</p>}/>
                <Equation x="|x(t)| \;\le\; \beta\big(|x(0)|, t\big) + \gamma\Big(\sup_{0 \le \tau \le t} |w(\tau)|\Big), \qquad t \ge 0" terms={[
                    ["\\beta", t("new term: decay of the effect of the initial state, class KL", "새로 추가된 항. 초기 상태의 영향이 감쇠하는 정도. class KL")], ["\\gamma", t("new term: gain from the input to the state, class K", "새로 추가된 항. 입력에서 상태로의 gain. class K")], ["|\\cdot|", t("Euclidean norm", "Euclidean norm")],
                ]}/>
            </Definition>
            <T en={<p>
                The definition contains three statements. For w = 0 the origin is globally asymptotically stable. A bounded input gives a bounded state. An input that tends to zero gives a state that tends to zero, because the bound can be restarted at any later time. For a linear system with <M x="\lVert e^{At} \rVert \le ke^{-\lambda t}"/> the variation-of-constants formula
                gives <M x="|x(t)| \le ke^{-\lambda t}|x(0)| + (k\lVert B \rVert/\lambda)\sup|w|"/>, so stability and ISS coincide. For nonlinear systems they do not.
            </p>} ko={<p>
                이 정의에는 세 가지 내용이 들어 있다. w = 0이면 원점은 globally asymptotically stable이다. 유계인 입력에 대해 상태도 유계이다. 입력이 0으로 수렴하면 상태도 0으로 수렴하는데, 임의의 이후 시각을 새로운 시작으로 보고 bound를 다시 적용할 수 있기 때문이다. 선형 시스템에서 <M x="\lVert e^{At} \rVert \le ke^{-\lambda t}"/>이면
                variation-of-constants formula에서 <M x="|x(t)| \le ke^{-\lambda t}|x(0)| + (k\lVert B \rVert/\lambda)\sup|w|"/>를 얻으므로, 안정하면 ISS이다. 비선형 시스템에서는 그렇지 않다.
            </p>}/>
            <Example title={t("three scalar systems", "상태가 하나인 세 시스템")}>
                <T en={<ul>
                    <li><M x="\dot x = -x + xw"/>. For w = 0 the solution decays like e<sup>−t</sup>. For the constant input w = 2, <M x="\dot x = x"/> and the state grows without bound. The system is not ISS.</li>
                    <li><M x="\dot x = -\operatorname{sat}(x) + w"/> with the saturation at ±1. The origin is globally asymptotically stable for w = 0, but for w = 1.5 and x &gt; 1 the state grows at the rate 0.5. An actuator limit removes ISS, although the system remains bounded for |w| &lt; 1.</li>
                    <li><M x="\dot x = -x^3 + w"/>. For <M x="|x|^3 \ge 2|w|"/> the function <M x="V = x^2/2"/> satisfies <M x="\dot V = -x^4 + xw \le -x^4/2"/>. The system is ISS by the next theorem with <M x="\gamma(r) = (2r)^{1/3}"/>. For w = 0.001 the resting point is x = 0.1, a hundred times larger than w, so a small input can have a large effect.</li>
                </ul>} ko={<ul>
                    <li><M x="\dot x = -x + xw"/>. w = 0이면 해가 e<sup>−t</sup>로 감쇠한다. 상수 입력 w = 2에서는 <M x="\dot x = x"/>이므로 상태가 한없이 커진다. 이 시스템은 ISS가 아니다.</li>
                    <li><M x="\dot x = -\operatorname{sat}(x) + w"/>, saturation은 ±1. w = 0이면 원점이 globally asymptotically stable이지만, w = 1.5이고 x &gt; 1이면 상태가 0.5의 속도로 커진다. |w| &lt; 1이면 상태가 유계이지만, actuator의 제한 때문에 ISS는 성립하지 않는다.</li>
                    <li><M x="\dot x = -x^3 + w"/>. <M x="|x|^3 \ge 2|w|"/>이면 <M x="V = x^2/2"/>가 <M x="\dot V = -x^4 + xw \le -x^4/2"/>를 만족한다. 다음 정리에 따라 <M x="\gamma(r) = (2r)^{1/3}"/>인 ISS이다. w = 0.001이면 x = 0.1에서 정지하며 이 값은 w의 100배이다. 작은 입력의 영향이 클 수 있다.</li>
                </ul>}/>
            </Example>
            <Theorem title={t("ISS-Lyapunov function", "ISS-Lyapunov function")}>
                <T en={<p>
                    Let V be continuously differentiable with the following bounds, where <M x="\alpha_1, \alpha_2"/> are of class K<sub>∞</sub> and <M x="\alpha_3, \rho"/> of class K. Then the system is ISS with <M x="\gamma = \alpha_1^{-1} \circ \alpha_2 \circ \rho"/>.
                </p>} ko={<p>
                    V가 연속 미분 가능하고 class K<sub>∞</sub> 함수 <M x="\alpha_1, \alpha_2"/>와 class K 함수 <M x="\alpha_3, \rho"/>로 다음을 만족한다고 하자. 그러면 시스템은 <M x="\gamma = \alpha_1^{-1} \circ \alpha_2 \circ \rho"/>인 ISS이다.
                </p>}/>
                <Equation x="\alpha_1(|x|) \le V(x) \le \alpha_2(|x|), \qquad |x| \ge \rho(|w|) \;\Rightarrow\; \dot V \le -\alpha_3(|x|)" terms={[
                    ["V", t("ISS-Lyapunov function", "ISS-Lyapunov function")], ["\\alpha_1, \\alpha_2", t("new terms: lower and upper bound of V, class K∞", "새로 추가된 항. V의 하한과 상한. class K∞")], ["\\alpha_3", t("new term: rate of decrease, class K", "새로 추가된 항. 감소 속도. class K")], ["\\rho", t("new term: size of the state above which V decreases for the input w, class K", "새로 추가된 항. 입력이 w일 때 V가 감소하기 시작하는 상태의 크기. class K")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>Let r be the supremum of |w|, <M x="c = \alpha_2(\rho(r))"/> and Ω = {"{V ≤ c}"}. If V(x) &gt; c, then <M x="\alpha_2(|x|) \ge V > \alpha_2(\rho(r))"/>, hence |x| &gt; ρ(r) and <M x="\dot V \le -\alpha_3(|x|) \le -\kappa(V)"/> with <M x="\kappa = \alpha_3 \circ \alpha_2^{-1}"/>.</li>
                    <li>A solution in Ω cannot leave it, because V decreases wherever V &gt; c. Inside Ω, <M x="|x| \le \alpha_1^{-1}(V) \le \alpha_1^{-1}(c) = \gamma(r)"/>.</li>
                    <li>Before the solution enters Ω, V(x(t)) ≤ z(t), where <M x="\dot z = -\kappa(z)"/> and z(0) = V(x(0)). The function κ may be replaced by a smaller locally Lipschitz one, so that z is unique. z decreases, and its limit is a zero of κ, hence 0. Two solutions z do not cross, so z(t) increases with z(0). Therefore z(t) = σ(z(0), t) with σ of class KL, and <M x="|x(t)| \le \alpha_1^{-1}\big(\sigma(\alpha_2(|x(0)|), t)\big) =: \beta(|x(0)|, t)"/>.</li>
                    <li>At every time one of the two bounds holds, so their sum is a bound. ∎</li>
                </ol>} ko={<ol>
                    <li>|w|의 supremum을 r, <M x="c = \alpha_2(\rho(r))"/>, Ω = {"{V ≤ c}"}라고 하자. V(x) &gt; c이면 <M x="\alpha_2(|x|) \ge V > \alpha_2(\rho(r))"/>이므로 |x| &gt; ρ(r)이다. 따라서 <M x="\kappa = \alpha_3 \circ \alpha_2^{-1}"/>라고 하면 <M x="\dot V \le -\alpha_3(|x|) \le -\kappa(V)"/>이다.</li>
                    <li>V &gt; c인 곳에서는 V가 감소하므로 Ω 안의 해는 밖으로 나가지 못한다. Ω 안에서는 <M x="|x| \le \alpha_1^{-1}(V) \le \alpha_1^{-1}(c) = \gamma(r)"/>이다.</li>
                    <li>해가 Ω에 들어가기 전에는 V(x(t)) ≤ z(t)이다. 여기서 z는 <M x="\dot z = -\kappa(z)"/>, z(0) = V(x(0))의 해이다. κ를 그보다 작은 locally Lipschitz 함수로 바꿀 수 있으므로 z는 유일하다. z는 감소하고 극한은 κ가 0인 점이므로 0이다. 서로 다른 두 해 z는 교차하지 않으므로 z(t)는 z(0)에 대해 증가한다. 따라서 z(t) = σ(z(0), t)인 class KL 함수 σ가 있고 <M x="|x(t)| \le \alpha_1^{-1}\big(\sigma(\alpha_2(|x(0)|), t)\big) =: \beta(|x(0)|, t)"/>이다.</li>
                    <li>어느 시각이든 두 bound 중 하나가 성립하므로 둘의 합도 bound이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The condition can also be written as the dissipation inequality <M x="\dot V \le -\alpha(|x|) + \sigma(|w|)"/> with α of class K<sub>∞</sub>. It implies the condition of the theorem with <M x="\rho = \alpha^{-1}(2\sigma)"/> and <M x="\alpha_3 = \alpha/2"/>, because then <M x="\sigma(|w|) \le \alpha(|x|)/2"/>. Sontag and Wang (1995) prove that both forms are equivalent
                to ISS, so every ISS system has such a function.
            </p>} ko={<p>
                이 조건은 class K<sub>∞</sub> 함수 α를 써서 dissipation inequality <M x="\dot V \le -\alpha(|x|) + \sigma(|w|)"/>로도 쓸 수 있다. <M x="\rho = \alpha^{-1}(2\sigma)"/>, <M x="\alpha_3 = \alpha/2"/>로 두면 <M x="\sigma(|w|) \le \alpha(|x|)/2"/>이므로 정리의 조건이 성립한다. Sontag와 Wang(1995)은 두 형태가 모두 ISS와
                동치임을 증명하였다. 따라서 ISS인 시스템에는 항상 이런 함수가 있다.
            </p>}/>

            <h2>{t("A Bound for the Pendulum", "Pendulum의 bound")}</h2>
            <T en={<p>
                The energy S is not an ISS-Lyapunov function, because <M x="\dot S"/> contains no term in θ. A product of angle and velocity supplies it:
            </p>} ko={<p>
                Energy S의 미분에는 θ에 대한 항이 없으므로 S는 ISS-Lyapunov function이 아니다. 각도와 각속도의 곱을 더하면 이 항이 생긴다.
            </p>}/>
            <Equation x="\begin{aligned} V &= S + \varepsilon\,\theta\omega + \tfrac12\varepsilon k_d\theta^2, \\ \dot V &= -(k_d - \varepsilon)\,\omega^2 - \varepsilon\,\theta\,(k_p\theta - g\sin\theta) + (\omega + \varepsilon\theta)\,w \\ &\le -x^\top Qx + (\omega + \varepsilon\theta)\,w, \qquad Q = \operatorname{diag}\big(\varepsilon(k_p - g),\; k_d - \varepsilon\big) \end{aligned}" terms={[
                ["\\varepsilon", <T en={<><b>new term:</b> weight of the product, 0 &lt; ε &lt; k<sub>d</sub>. The page uses ε = k<sub>d</sub>/2</>} ko={<><b>새로 추가된 항.</b> 곱의 가중치. 0 &lt; ε &lt; k<sub>d</sub>이며 이 페이지에서는 ε = k<sub>d</sub>/2를 쓴다</>}/>], ["S", t("energy of the closed loop", "closed loop의 energy")], ["Q", t("new term: matrix of the decrease, positive definite for kₚ > g", "새로 추가된 항. 감소를 나타내는 행렬. kₚ > g이면 positive definite이다")],
                ["x = (\\theta, \\omega)", t("state", "상태")], ["w", t("disturbance torque", "disturbance torque")], ["g, k_p, k_d", t("gravitational acceleration and gains", "중력 가속도와 gain")],
            ]}/>
            <T en={<p>
                The term <M x="\tfrac12\varepsilon k_d\theta^2"/> is chosen so that its derivative cancels <M x="-\varepsilon k_d\theta\omega"/>, and the inequality uses θ sin θ ≤ θ². From 0 ≤ 1 − cos θ ≤ θ²/2, 2V lies between two quadratic forms:
            </p>} ko={<p>
                <M x="\tfrac12\varepsilon k_d\theta^2"/>은 그 미분이 <M x="-\varepsilon k_d\theta\omega"/>를 상쇄하도록 넣은 항이고, 부등식에는 θ sin θ ≤ θ²을 썼다. 0 ≤ 1 − cos θ ≤ θ²/2이므로 2V는 두 quadratic form 사이에 있다.
            </p>}/>
            <Equation x="\begin{gathered} x^\top P_1 x \le 2V \le x^\top P_2 x, \\ P_1 = \begin{bmatrix} k_p - g + \varepsilon k_d & \varepsilon \\ \varepsilon & 1 \end{bmatrix}, \qquad P_2 = \begin{bmatrix} k_p + \varepsilon k_d & \varepsilon \\ \varepsilon & 1 \end{bmatrix} \end{gathered}" terms={[
                ["P_1, P_2", t("new terms: matrices of the lower and the upper bound of 2V", "새로 추가된 항. 2V의 하한과 상한을 나타내는 행렬")], ["V", t("ISS-Lyapunov function", "ISS-Lyapunov function")], ["x", t("state (θ, ω)", "상태 (θ, ω)")], ["\\varepsilon", t("weight of the product θω", "θω의 가중치")], ["g, k_p, k_d", t("gravitational acceleration and gains", "중력 가속도와 gain")],
            ]}/>
            <T en={<ol>
                <li>Let λ be the largest number with <M x="Q \succeq \lambda P_2"/>, that is the smaller root of det(Q − λP₂) = 0. Then <M x="x^\top Qx \ge 2\lambda V"/>.</li>
                <li>The vector b = (ε, 1) is the second column of P₁, so <M x="b^\top P_1^{-1}b = 1"/>. The Cauchy–Schwarz inequality gives <M x="|\omega + \varepsilon\theta| = |b^\top x| \le \sqrt{x^\top P_1x} \le \sqrt{2V}"/>.</li>
                <li>With <M x="W = \sqrt{2V}"/>, <M x="\dot V = W\dot W"/>. Steps 1 and 2 give <M x="\dot W \le -\lambda W + |w|"/> wherever W &gt; 0.</li>
                <li>Similarly <M x="|\theta| \le c_\theta W"/> with <M x="c_\theta^2 = (P_1^{-1})_{11} = 1/(k_p - g + \varepsilon k_d - \varepsilon^2)"/>. Integrating step 3 yields the bound.</li>
            </ol>} ko={<ol>
                <li><M x="Q \succeq \lambda P_2"/>인 가장 큰 수를 λ라고 하자. 이는 det(Q − λP₂) = 0의 작은 근이다. 그러면 <M x="x^\top Qx \ge 2\lambda V"/>이다.</li>
                <li>벡터 b = (ε, 1)은 P₁의 둘째 열이므로 <M x="b^\top P_1^{-1}b = 1"/>이다. Cauchy–Schwarz inequality에 따라 <M x="|\omega + \varepsilon\theta| = |b^\top x| \le \sqrt{x^\top P_1x} \le \sqrt{2V}"/>이다.</li>
                <li><M x="W = \sqrt{2V}"/>라고 하면 <M x="\dot V = W\dot W"/>이다. 1과 2에서 W &gt; 0이면 <M x="\dot W \le -\lambda W + |w|"/>이다.</li>
                <li>같은 방법으로 <M x="|\theta| \le c_\theta W"/>, <M x="c_\theta^2 = (P_1^{-1})_{11} = 1/(k_p - g + \varepsilon k_d - \varepsilon^2)"/>이다. 3을 적분하면 bound를 얻는다.</li>
            </ol>}/>
            <Equation x="|\theta(t)| \;\le\; c_\theta\Big(e^{-\lambda t}\,W(0) + \frac{1 - e^{-\lambda t}}{\lambda}\,\bar w\Big), \qquad |w(t)| \le \bar w" terms={[
                ["c_\\theta", t("new term: factor from W to the angle", "새로 추가된 항. W에서 각도로의 계수")], ["\\lambda", t("new term: guaranteed decay rate", "새로 추가된 항. 보장되는 감쇠 속도")], ["W(0)", t("initial value of √(2V)", "√(2V)의 초기값")], ["\\bar w", t("new term: known bound on the disturbance", "새로 추가된 항. 알고 있는 disturbance의 bound")],
            ]}/>
            <Example title={<T en={<>kₚ = 20, k<sub>d</sub> = 5</>} ko={<>kₚ = 20, k<sub>d</sub> = 5</>}/>}>
                <T en={<ol>
                    <li>ε = 2.5, <M x="k_p - g = 10.19"/>, Q = diag(25.475, 2.5) and P₂ = [32.5 2.5; 2.5 1].</li>
                    <li>det(Q − λP₂) = (25.475 − 32.5λ)(2.5 − λ) − 6.25λ² = 26.25λ² − 106.725λ + 63.69. The smaller root is λ = (106.725 − 68.58)/52.5 = 0.727 s⁻¹.</li>
                    <li><M x="c_\theta = 1/\sqrt{10.19 + 12.5 - 6.25} = 1/\sqrt{16.44} = 0.2466"/>.</li>
                    <li>From rest at the origin the angle stays below <M x="0.2466/0.7266 \cdot \bar w = 0.339\,\bar w"/>. For <M x="\bar w = 5"/> N·m this is 1.70 rad.</li>
                    <li>Under a constant torque of 5 N·m the pendulum comes to rest where 20θ − 9.81 sin θ = 5, at 0.474 rad. In the simulation of Table 2 it reaches 0.486 rad before that. The bound is 3.5 times this maximum.</li>
                </ol>} ko={<ol>
                    <li>ε = 2.5, <M x="k_p - g = 10.19"/>이고 Q = diag(25.475, 2.5), P₂ = [32.5 2.5; 2.5 1]이다.</li>
                    <li>det(Q − λP₂) = (25.475 − 32.5λ)(2.5 − λ) − 6.25λ² = 26.25λ² − 106.725λ + 63.69이다. 작은 근은 λ = (106.725 − 68.58)/52.5 = 0.727 s⁻¹이다.</li>
                    <li><M x="c_\theta = 1/\sqrt{10.19 + 12.5 - 6.25} = 1/\sqrt{16.44} = 0.2466"/>이다.</li>
                    <li>원점에 정지한 상태에서 시작하면 각도는 <M x="0.2466/0.7266 \cdot \bar w = 0.339\,\bar w"/>를 넘지 않는다. <M x="\bar w = 5"/> N·m이면 1.70 rad이다.</li>
                    <li>5 N·m의 상수 torque에서 pendulum은 20θ − 9.81 sin θ = 5인 0.474 rad에서 정지한다. 표 2의 시뮬레이션에서는 그 전에 0.486 rad까지 기운다. Bound는 이 최댓값의 3.5배이다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Interconnection", "시스템의 연결")}</h2>
            <Theorem title={t("feedback of passive systems", "passive system의 feedback 연결")}>
                <T en={<p>
                    Let H₁ and H₂ be passive with storage functions S₁ and S₂, connected by <M x="u_1 = r - y_2"/> and <M x="u_2 = y_1"/>. Then the closed loop from r to <M x="y_1"/> is passive with the storage function S₁ + S₂. If H₁ or H₂ satisfies its inequality with an additional −δ|y₁|², so does the closed loop.
                </p>} ko={<p>
                    H₁과 H₂가 storage function S₁, S₂를 갖는 passive system이고 <M x="u_1 = r - y_2"/>, <M x="u_2 = y_1"/>로 연결되었다고 하자. 그러면 r에서 <M x="y_1"/>로의 closed loop는 storage function이 S₁ + S₂인 passive system이다. H₁이나 H₂의 부등식에 −δ|y₁|²이 더 있으면 closed loop의 부등식에도 있다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p><M x="\dot S_1 + \dot S_2 \le (r - y_2)^\top y_1 + y_1^\top y_2 = r^\top y_1"/>. The exchanged power cancels. ∎</p>}
                   ko={<p><M x="\dot S_1 + \dot S_2 \le (r - y_2)^\top y_1 + y_1^\top y_2 = r^\top y_1"/>이다. 두 시스템이 주고받는 power가 상쇄된다. ∎</p>}/>
            </Proof>
            <T en={<p>
                The result contains no condition on the size of the gains. The PD controller is itself a passive system. With the input ω and the output <M x="k_p\theta + k_d\omega"/> its storage function is <M x="\tfrac12k_p\theta^2"/>, a spring with a damper. The pendulum without control is passive with the nonnegative energy <M x="\tfrac12\omega^2 + g(1 + \cos\theta)"/>. The loop is therefore passive
                for all gains, but the sum of the energies has its minimum at the upright position only if <M x="k_p > g"/>. Passivity guarantees that no energy is generated, and the storage function determines where the system comes to rest. The theorem is also the reason for using passive controllers in contact tasks. A robot that is passive at its end-effector
                remains passive when it touches any passive environment, whatever its stiffness.
            </p>} ko={<p>
                이 결과에는 gain의 크기에 대한 조건이 없다. PD 제어기도 passive system이다. 입력이 ω이고 출력이 <M x="k_p\theta + k_d\omega"/>일 때 storage function은 <M x="\tfrac12k_p\theta^2"/>이며, 이는 damper가 달린 스프링이다. 제어하지 않는 pendulum은 음수가 아닌 energy <M x="\tfrac12\omega^2 + g(1 + \cos\theta)"/>에 대해 passive이다.
                따라서 loop는 모든 gain에서 passive이다. 그러나 energy의 합이 upright position에서 최소가 되는 것은 <M x="k_p > g"/>일 때뿐이다. Passivity는 energy가 생겨나지 않는다는 것을 보장하고, 시스템이 어디에서 정지하는지는 storage function이 정한다. 접촉 작업에 passive한 제어기를 쓰는 이유도 이 정리에 있다. End-effector에서 passive인 로봇은
                어떤 passive 환경에 닿아도, 환경의 stiffness와 관계없이 passive를 유지한다.
            </p>}/>
            <Theorem title={t("cascade of ISS systems", "ISS system의 cascade")}>
                <T en={<p>
                    Let <M x="\dot x_1 = f_1(x_1, x_2)"/> be ISS with respect to the input <M x="x_2"/>, and let the origin of <M x="\dot x_2 = f_2(x_2)"/> be globally asymptotically stable. Then the origin of the combined system is globally asymptotically stable.
                </p>} ko={<p>
                    <M x="\dot x_1 = f_1(x_1, x_2)"/>이 입력 <M x="x_2"/>에 대해 ISS이고 <M x="\dot x_2 = f_2(x_2)"/>의 원점이 globally asymptotically stable이라고 하자. 그러면 전체 시스템의 원점은 globally asymptotically stable이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>The assumptions give <M x="|x_2(t)| \le \beta_2(|x_2(0)|, t)"/> and, starting the ISS bound at the time t/2, <M x="|x_1(t)| \le \beta_1\big(|x_1(t/2)|, t/2\big) + \gamma_1\big(\beta_2(|x_2(0)|, t/2)\big)"/>.</li>
                    <li>The ISS bound from 0 to t/2 gives <M x="|x_1(t/2)| \le \beta_1(|x_1(0)|, 0) + \gamma_1(\beta_2(|x_2(0)|, 0))"/>, a number that depends only on the initial state and is of class K in its norm.</li>
                    <li>Insert step 2 into step 1. The right side is of class K in |x(0)| for fixed t and tends to zero as t → ∞, so it is a bound of class KL. ∎</li>
                </ol>} ko={<ol>
                    <li>가정에서 <M x="|x_2(t)| \le \beta_2(|x_2(0)|, t)"/>이다. ISS의 bound를 시각 t/2에서 시작하면 <M x="|x_1(t)| \le \beta_1\big(|x_1(t/2)|, t/2\big) + \gamma_1\big(\beta_2(|x_2(0)|, t/2)\big)"/>이다.</li>
                    <li>0에서 t/2 사이에 ISS의 bound를 적용하면 <M x="|x_1(t/2)| \le \beta_1(|x_1(0)|, 0) + \gamma_1(\beta_2(|x_2(0)|, 0))"/>이다. 이 값은 초기 상태로만 정해지며 그 norm에 대해 class K이다.</li>
                    <li>2를 1에 대입한다. 우변은 고정된 t에서 |x(0)|에 대해 class K이고 t → ∞일 때 0으로 수렴하므로 class KL인 bound이다. ∎</li>
                </ol>}/>
            </Proof>
            <Example title={t("a cascade that is not stable", "안정하지 않은 cascade")}>
                <T en={<p>
                    Replace ISS by global asymptotic stability for <M x="x_2 = 0"/>, and the statement is false. Take <M x="\dot x_1 = -x_1 + x_1^2x_2"/> and <M x="\dot x_2 = -x_2"/>. With <M x="x_2 = be^{-t}"/> and z = 1/x₁ the first equation becomes linear, <M x="\dot z = z - be^{-t}"/>, with the solution <M x="z = (1/x_1(0) - b/2)\,e^{t} + (b/2)\,e^{-t}"/>.
                    If x₁(0)·b &gt; 2, the first coefficient is negative, z reaches zero, and x₁ becomes infinite in finite time although x₂ decays. For b = 2 the start x₁(0) = 0.9 converges and 1.1 diverges.
                </p>} ko={<p>
                    ISS 대신 <M x="x_2 = 0"/>일 때 globally asymptotically stable이라고만 가정하면 이 정리는 성립하지 않는다. <M x="\dot x_1 = -x_1 + x_1^2x_2"/>, <M x="\dot x_2 = -x_2"/>를 생각하자. <M x="x_2 = be^{-t}"/>이고 z = 1/x₁로 두면 첫 식은 선형 방정식 <M x="\dot z = z - be^{-t}"/>이 되고, 해는{" "}
                    <M x="z = (1/x_1(0) - b/2)\,e^{t} + (b/2)\,e^{-t}"/>이다. x₁(0)·b &gt; 2이면 첫 계수가 음수여서 z가 0에 도달하고, x₂가 감쇠하는데도 x₁은 유한한 시간에 무한대로 발산한다. b = 2일 때 x₁(0) = 0.9에서는 수렴하고 1.1에서는 발산한다.
                </p>}/>
            </Example>
            <T en={<p>
                <b>Feedback of ISS systems.</b> If two ISS systems act on each other with linear gains, <M x="\sup|x_1| \le c_1 + \gamma_1\sup|x_2|"/> and <M x="\sup|x_2| \le c_2 + \gamma_2\sup|x_1|"/> on every interval on which the solution exists. Inserting one into the other gives <M x="\sup|x_1| \le (c_1 + \gamma_1c_2)/(1 - \gamma_1\gamma_2)"/> if{" "}
                <M x="\gamma_1\gamma_2 < 1"/>. The small-gain theorem of Jiang, Teel and Praly (1994) extends this to nonlinear gains with the condition that their composition is smaller than the identity. It requires small gains but no information on the phase, whereas the passivity theorem restricts the phase and allows any gain.
            </p>} ko={<p>
                <b>ISS system의 feedback 연결.</b> 두 ISS system이 서로에게 선형 gain으로 작용하면, 해가 존재하는 모든 구간에서 <M x="\sup|x_1| \le c_1 + \gamma_1\sup|x_2|"/>, <M x="\sup|x_2| \le c_2 + \gamma_2\sup|x_1|"/>이다. 한 식을 다른 식에 대입하면 <M x="\gamma_1\gamma_2 < 1"/>일 때{" "}
                <M x="\sup|x_1| \le (c_1 + \gamma_1c_2)/(1 - \gamma_1\gamma_2)"/>이다. Jiang, Teel, Praly(1994)의 small-gain theorem은 이를 비선형 gain으로 확장하며, 두 gain의 합성이 항등함수보다 작을 것을 요구한다. Small-gain theorem은 gain이 작아야 하는 대신 phase에 대한 정보가 필요 없다. 반대로 passivity 정리는 phase를 제한하는 대신 gain의 크기를 제한하지 않는다.
            </p>}/>

            <Algorithm code={`def disturbance_bound(S, f, w_max, x0):
    V ← S + ε θ ω + ε k_d θ² / 2                 # 1
    Q ← quadratic lower bound of −dV/dt for w = 0  # 2
    P₁, P₂ ← quadratic bounds of 2V
    λ ← smallest root of det(Q − λ P₂) = 0       # 3
    c_θ ← sqrt((P₁⁻¹)₁₁)
    return t ↦ c_θ (e^(−λt) W(x0) + (1 − e^(−λt)) w_max / λ)   # 4`} steps={[
                {en: "The energy of a mechanical system is the first candidate. The product of position and velocity makes the derivative negative in both.", ko: "기계 시스템에서는 energy가 첫 후보이다. 위치와 속도의 곱을 더하면 두 변수 모두에 대해 미분이 음수가 된다."},
                {en: "The nonlinear terms are replaced by bounds that hold for all states. A bound that holds only on a set gives a local result.", ko: "비선형 항은 모든 상태에서 성립하는 bound로 바꾼다. 어떤 집합에서만 성립하는 bound를 쓰면 결과도 국소적이다."},
                {en: "For two states this is a quadratic equation. For more states it is a generalized eigenvalue problem.", ko: "상태가 두 개이면 2차 방정식이고, 더 많으면 generalized eigenvalue problem이다."},
                {en: <>The bound needs no simulation and holds for every disturbance with |w| ≤ w<sub>max</sub>.</>, ko: <>시뮬레이션이 필요 없으며, |w| ≤ w<sub>max</sub>인 모든 disturbance에 대해 성립한다.</>},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><EnergyLab/></DemoBoundary>

            <h2>{t("Conservatism of the Bound", "Bound의 보수성")}</h2>
            <T en={<p>
                Table 2 compares the bound with simulations for four disturbances. The random torque is uniform on [−5, 5] N·m and held for 0.1 s. The last disturbance has the constant size 5 N·m and always acts in the direction of the velocity, so it supplies the largest power at every instant.
            </p>} ko={<p>
                표 2는 네 가지 disturbance의 시뮬레이션을 bound와 비교한다. Random torque는 [−5, 5] N·m에서 균등하게 뽑아 0.1 s 동안 유지한다. 마지막 disturbance는 크기가 5 N·m로 일정하고 항상 속도와 같은 방향으로 작용하므로, 매 순간 공급하는 power가 가장 크다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Largest |θ| in rad within 20 s from rest at θ = 0, |w| ≤ 5 N·m, step 0.01 s, no torque limit", "표 2. θ = 0에 정지한 상태에서 20 s 동안의 최대 |θ|(rad). |w| ≤ 5 N·m, step 0.01 s, torque 제한 없음")}</caption>
                <thead><tr><th>kₚ, k<sub>d</sub></th><th>λ (1/s)</th><th>bound</th><th>{t("constant", "상수")}</th><th>sine, 3.2 rad/s</th><th>random</th><th>{t("along ω", "ω와 같은 방향")}</th></tr></thead>
                <tbody>
                    <tr><th>20, 5</th><td>0.727</td><td>1.697</td><td>0.486</td><td>0.336</td><td>0.209</td><td>0.497</td></tr>
                    <tr><th>20, 1</th><td>0.246</td><td>6.300</td><td>0.755</td><td>1.366</td><td>0.394</td><td>1.772</td></tr>
                    <tr><th>40, 5</th><td>1.278</td><td>0.648</td><td>0.199</td><td>0.196</td><td>0.123</td><td>0.249</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The bound holds in every case and is between 2.6 and 3.6 times the largest simulated value. The gap has two causes. P₁ and P₂ replace the potential energy of the pendulum by quadratic functions, and the inequality for |ω + εθ| assumes the worst direction of the state at all times. Low damping raises the bound and the actual deviation together, because energy that is supplied near the resonance
                is dissipated slowly.
            </p>} ko={<p>
                Bound는 모든 경우에 성립하며, 시뮬레이션에서 나온 최댓값의 2.6배에서 3.6배이다. 이 차이의 원인은 두 가지이다. P₁과 P₂는 pendulum의 위치 energy를 2차 함수로 바꾸고, |ω + εθ|의 부등식은 상태가 항상 가장 불리한 방향에 있다고 가정한다. Damping이 작으면 bound와 실제 편차가 함께 커진다. 공진 주파수 근처에서 공급된 energy가 천천히
                소산되기 때문이다.
            </p>}/>
            <T en={<p>
                The theorem requires the inequality for all states. A torque limit violates it, as in the second scalar example. Table 3 applies constant disturbances to the same loop.
            </p>} ko={<p>
                이 정리는 모든 상태에서 부등식이 성립할 것을 요구한다. 위의 두 번째 scalar 예제처럼 torque 제한이 있으면 이 조건이 깨진다. 표 3은 같은 loop에 상수 disturbance를 가한 결과이다.
            </p>}/>
            <table>
                <caption><T en={<>Table 3. Largest |θ| in rad within 20 s from rest at θ = 0 for a constant torque, kₚ = 20, k<sub>d</sub> = 5</>} ko={<>표 3. 상수 torque를 가할 때 θ = 0에 정지한 상태에서 20 s 동안의 최대 |θ|(rad). kₚ = 20, k<sub>d</sub> = 5</>}/></caption>
                <thead><tr><th>w (N·m)</th><th>{t("bound without limit", "제한이 없을 때의 bound")}</th><th>{t("no limit", "제한 없음")}</th><th>{t("limit 15 N·m", "제한 15 N·m")}</th></tr></thead>
                <tbody>
                    <tr><th>5</th><td>1.697</td><td>0.486</td><td>0.486</td></tr>
                    <tr><th>7</th><td>2.376</td><td>0.666</td><td>0.666</td></tr>
                    <tr><th>8</th><td>2.715</td><td>0.751</td><td>3.185</td></tr>
                    <tr><th>9</th><td>3.055</td><td>0.834</td><td>3.536</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Up to 7 N·m the motor does not reach its limit and both columns agree. At 8 N·m the unlimited motor briefly needs more than 15 N·m, and with the limit the pendulum falls past the hanging position. A saturated loop is ISS only for initial states and disturbances below certain bounds, which is called local ISS.
            </p>} ko={<p>
                7 N·m까지는 모터가 제한에 도달하지 않아 두 열이 같다. 8 N·m에서는 제한이 없는 모터가 잠시 15 N·m보다 큰 torque를 쓰며, 제한이 있으면 pendulum이 아래로 매달린 자세를 지나칠 때까지 넘어진다. Saturation이 있는 loop는 초기 상태와 disturbance가 일정한 크기보다 작을 때만 ISS의 부등식을 만족하며, 이를 local ISS라고 한다.
            </p>}/>

            <h2>{t("Loss of Passivity by Sampling", "Sampling에 의한 passivity의 상실")}</h2>
            <T en={<p>
                A digital controller holds the force of the virtual spring for one period. The held force lags behind the position, and the spring returns more energy than it received.
            </p>} ko={<p>
                디지털 제어기는 한 주기 동안 가상 스프링의 힘을 일정하게 유지한다. 힘이 위치보다 늦으므로 스프링은 받은 것보다 많은 energy를 돌려준다.
            </p>}/>
            <Example title={t("a sampled spring", "sampling한 스프링")}>
                <T en={<ol>
                    <li>A hand presses a virtual spring of stiffness k to the depth X = Nδ and returns, at the constant speed v = δ/T. The force of each period is k times the depth at the start of the period.</li>
                    <li>On the way in the hand does the work <M x="k\delta^2(0 + 1 + \dots + (N-1)) = k\delta^2N(N-1)/2"/>. On the way out the spring does the work <M x="k\delta^2(N + \dots + 1) = k\delta^2N(N+1)/2"/>.</li>
                    <li>The difference <M x="k\delta^2N = kvTX"/> is generated in each cycle. A damper b in the device dissipates 2bvX over the same path. The cycle is dissipative only if <M x="b \ge kT/2"/>.</li>
                    <li>For k = 1000 N/m and T = 1 ms the device needs b ≥ 0.5 N·s/m. At T = 10 ms it needs ten times as much.</li>
                </ol>} ko={<ol>
                    <li>손으로 stiffness가 k인 가상 스프링을 깊이 X = Nδ까지 누르고 되돌아온다. 속도는 v = δ/T로 일정하다. 각 주기의 힘은 주기가 시작될 때의 깊이에 k를 곱한 값이다.</li>
                    <li>누를 때 손이 하는 일은 <M x="k\delta^2(0 + 1 + \dots + (N-1)) = k\delta^2N(N-1)/2"/>이다. 되돌아올 때 스프링이 하는 일은 <M x="k\delta^2(N + \dots + 1) = k\delta^2N(N+1)/2"/>이다.</li>
                    <li>주기마다 두 값의 차 <M x="k\delta^2N = kvTX"/>만큼 energy가 생겨난다. 장치의 damper b는 같은 경로에서 2bvX를 소산한다. 따라서 <M x="b \ge kT/2"/>이어야 energy가 생겨나지 않는다.</li>
                    <li>k = 1000 N/m, T = 1 ms이면 b ≥ 0.5 N·s/m가 필요하다. T = 10 ms이면 10배가 필요하다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                The example considers one motion and gives a necessary condition. Colgate and Schenkel (1997) derive the necessary and sufficient condition for a virtual wall with a spring and a damper in a haptic interface, and for a spring alone it is the strict form of the condition above. Fast sampling and physical friction are therefore important for stiff contact.
            </p>} ko={<p>
                이 예제는 한 가지 운동만 다루므로 필요조건을 준다. Colgate와 Schenkel(1997)은 haptic interface에서 스프링과 damper로 만든 virtual wall이 passive일 필요충분조건을 구하였다. 스프링만 있을 때 그 조건은 위 부등식에서 등호를 뺀 것과 같다. 따라서 단단한 접촉에는 빠른 sampling과 물리적인 마찰이 중요하다.
            </p>}/>

            <h2>{t("Limitations and Related Methods", "한계와 관련 방법")}</h2>
            <T en={<p>
                Both properties depend on finding a storage function, and a bound that is too large says something about the chosen function, not about the system. Passivity also depends on the choice of input and output. It is lost if the actuator has a lag, if the sensor is not located at the actuator, or if the phase of the loop is changed by a delay. ISS uses only the size of the
                disturbance and ignores its frequency. For linear systems the <Link to={to("/algo/margins")}>frequency response</Link> gives sharper results.
            </p>} ko={<p>
                두 성질 모두 storage function을 찾아야 보일 수 있다. Bound가 지나치게 크다면 이는 시스템이 아니라 선택한 함수의 성질이다. Passivity는 입력과 출력의 선택에도 의존한다. Actuator에 lag가 있거나, sensor와 actuator의 위치가 다르거나, time delay로 loop의 phase가 바뀌면 passivity가 성립하지 않는다. ISS는 disturbance의 크기만
                쓰고 frequency는 고려하지 않는다. 선형 시스템에서는 <Link to={to("/algo/margins")}>frequency response</Link>로 더 정확한 결과를 얻는다.
            </p>}/>
            <T en={<p>
                The following pages use these results. <Link to={to("/algo/feedback-linearization")}>Feedback linearization</Link> leaves a cascade of a linear system and an internal system, and the cascade theorem decides its stability. <Link to={to("/algo/sliding-mode")}>Sliding mode control</Link> removes the effect of a bounded disturbance instead of bounding it. A{" "}
                <Link to={to("/algo/cbf")}>control barrier function</Link> applies an inequality of the same type to a safe set.
            </p>} ko={<p>
                이 결과는 다음 페이지들에서 쓰인다. <Link to={to("/algo/feedback-linearization")}>Feedback linearization</Link>을 적용하면 선형 시스템과 internal dynamics의 cascade가 되며, 그 안정성은 cascade 정리로 판별한다. <Link to={to("/algo/sliding-mode")}>Sliding mode control</Link>은 유계인 disturbance의 영향을
                제한하는 데 그치지 않고 제거한다. <Link to={to("/algo/cbf")}>Control barrier function</Link>은 같은 종류의 부등식을 safe set에 적용한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/dissipativity.py", code: python}, {path: "document/src/engine/dissipativity.ts", code: typescript}]}/>
            <References works={["willems", "sontag", "wang", "jiang", "colgate", "khalil"]}/>
        </>
    )
}

export default IssPassivity
