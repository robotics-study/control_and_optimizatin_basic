import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import AdaptiveLab from "../views/AdaptiveLab"
import python from "../../../python/copt/control/adaptive.py?raw"
import typescript from "../engine/adaptive.ts?raw"

const AdaptiveControl = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A robot that picks up an object of unknown mass has new equations of motion from that moment on. An adaptive controller changes its own parameters during operation, using the tracking error. This page derives the update laws from a <Link to={to("/algo/stability")}>Lyapunov function</Link>, first for a scalar plant and then for a manipulator.
                It shows that the tracking error can vanish although the parameter estimates remain wrong, and it analyzes what disturbances do to the estimates.
            </p>} ko={<p>
                로봇이 질량을 모르는 물체를 들면 그 순간 운동방정식이 달라진다. Adaptive controller는 작동 중에 tracking error를 이용하여 제어기의 parameter를 바꾼다. 이 페이지에서는 <Link to={to("/algo/stability")}>Lyapunov function</Link>으로 update law를 유도한다. 먼저 scalar plant를 다루고 이어서 manipulator를 다룬다. Parameter의 추정값이 틀린
                채로도 tracking error가 0으로 수렴할 수 있음을 보이고, disturbance가 추정값에 주는 영향을 분석한다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <T en={<p>
                In model reference adaptive control (MRAC) the desired behavior is given by a reference model. Given are the measured state of the plant, the bounded reference r, the reference model and the sign of b. The constants a and b are unknown.
            </p>} ko={<p>
                Model reference adaptive control(MRAC)에서는 원하는 거동을 reference model로 나타낸다. Plant의 상태 측정값, 유계인 reference r, reference model, b의 부호가 주어진다. 상수 a와 b는 모른다.
            </p>}/>
            <Equation x="\dot x = a x + b u, \qquad \dot x_m = -a_m x_m + a_m r, \qquad e = x - x_m" terms={[
                ["x, u", t("state and input of the plant", "plant의 상태와 입력")], ["a, b", t("unknown constants, b ≠ 0", "모르는 상수. b ≠ 0")], ["x_m", t("new term: state of the reference model", "새로 추가된 항. reference model의 상태")],
                ["a_m", t("new term: chosen rate of the reference model, positive", "새로 추가된 항. 설계자가 정하는 reference model의 속도. 양수이다")], ["r", t("reference", "reference")], ["e", t("new term: tracking error", "새로 추가된 항. tracking error")],
            ]}/>
            <T en={<p>
                Sought is an input for which all signals remain bounded and e → 0. A fixed gain can be designed only for a known range of a and b, and it leaves an error that depends on them. A <Link to={to("/algo/system-identification")}>preceding identification</Link> gives the parameters of the time of the experiment. Here the parameters are adjusted while the
                controller runs.
            </p>} ko={<p>
                모든 신호가 유계이고 e → 0이 되게 하는 입력을 구한다. 고정된 gain은 a와 b의 범위를 알아야 설계할 수 있고, a와 b에 따라 달라지는 오차를 남긴다. <Link to={to("/algo/system-identification")}>System identification</Link>을 먼저 하면 실험할 때의 parameter를 얻는다. 여기서는 제어기가 작동하는 동안 parameter를 조정한다.
            </p>}/>

            <h2>{t("Model Reference Adaptive Control", "Model reference adaptive control")}</h2>
            <T en={<p>
                If a and b were known, the input <M x="u = k_x^* x + k_r^* r"/> with <M x="k_x^* = -(a_m + a)/b"/> and <M x="k_r^* = a_m/b"/> would turn the plant into the reference model. The adaptive controller uses estimates of these gains. Substituting <M x="ax = -a_mx - bk_x^*x"/> and <M x="a_mr = bk_r^*r"/> gives the error equation.
            </p>} ko={<p>
                a와 b를 안다면 <M x="k_x^* = -(a_m + a)/b"/>, <M x="k_r^* = a_m/b"/>인 입력 <M x="u = k_x^* x + k_r^* r"/>로 plant를 reference model과 같게 만들 수 있다. Adaptive controller는 이 gain의 추정값을 쓴다. <M x="ax = -a_mx - bk_x^*x"/>와 <M x="a_mr = bk_r^*r"/>를 대입하면 오차의 식을 얻는다.
            </p>}/>
            <Equation x="u = \hat k^\top \varphi, \qquad \dot e = -a_m e + b\, \tilde k^\top \varphi, \qquad \dot{\hat k} = -\gamma \operatorname{sign}(b)\, e\, \varphi" terms={[
                ["\\varphi", t("new term: regressor (x, r)", "새로 추가된 항. regressor (x, r)")], ["\\hat k", t("new term: adjusted gains", "새로 추가된 항. 조정하는 gain")], ["\\tilde k", t("new term: parameter error, adjusted gains minus exact gains", "새로 추가된 항. parameter error. 조정하는 gain에서 정확한 gain을 뺀 값이다")],
                ["\\gamma", t("new term: adaptation gain, positive", "새로 추가된 항. adaptation gain. 양수이다")], ["e, a_m, b", t("tracking error, rate of the reference model, input coefficient", "tracking error, reference model의 속도, 입력 계수")],
            ]}/>
            <T en={<p>The update law on the right follows from the requirement that the parameter error cancels in the derivative of a Lyapunov function that contains both errors:</p>}
                ko={<p>오른쪽의 update law는 두 오차를 모두 포함하는 Lyapunov function의 미분에서 parameter error가 상쇄되도록 정한 것이다.</p>}/>
            <Equation x="\begin{gathered} V = \tfrac12 e^2 + \frac{|b|}{2\gamma}\, \tilde k^\top \tilde k, \\ \dot V = -a_m e^2 + b\,e\,\tilde k^\top\varphi + \frac{|b|}{\gamma}\,\tilde k^\top \dot{\hat k} = -a_m e^2 \end{gathered}" terms={[
                ["V", t("Lyapunov function", "Lyapunov function")], ["e, \\tilde k", t("tracking error and parameter error", "tracking error와 parameter error")], ["\\varphi, \\dot{\\hat k}", t("regressor and update law", "regressor와 update law")], ["a_m, b, \\gamma", t("rate of the reference model, input coefficient, adaptation gain", "reference model의 속도, 입력 계수, adaptation gain")],
            ]}/>
            <T en={<p>
                V does not increase, so e and <M x="\tilde k"/> are bounded. <M x="\dot V"/> is zero for every <M x="\tilde k"/> when e = 0, so <M x="\dot V"/> is not negative definite and asymptotic stability does not follow. LaSalle's theorem is stated for systems without explicit time dependence, whereas r(t) is an input here. The next lemma closes the gap.
            </p>} ko={<p>
                V는 증가하지 않으므로 e와 <M x="\tilde k"/>는 유계이다. e = 0이면 <M x="\tilde k"/>와 관계없이 <M x="\dot V = 0"/>이므로 <M x="\dot V"/>은 negative definite가 아니고, asymptotic stability를 바로 얻을 수 없다. LaSalle의 정리는 시간이 직접 나타나지 않는 시스템에 대한 것인데 여기에는 입력 r(t)가 있다. 다음 lemma가 이 부분을 해결한다.
            </p>}/>

            <h2>Barbalat's lemma</h2>
            <Theorem title="Barbalat's lemma">
                <T en={<p>
                    Let f : [0, ∞) → ℝ be uniformly continuous and let <M x="\int_0^t f(\tau)\,d\tau"/> have a finite limit for t → ∞. Then f(t) → 0. In particular, if V ≥ 0, <M x="\dot V = -W(t) \le 0"/> and <M x="\dot W"/> is bounded, then W(t) → 0.
                </p>} ko={<p>
                    f : [0, ∞) → ℝ가 uniformly continuous이고 t → ∞일 때 <M x="\int_0^t f(\tau)\,d\tau"/>의 유한한 극한이 존재하면 f(t) → 0이다. 특히 V ≥ 0, <M x="\dot V = -W(t) \le 0"/>이고 <M x="\dot W"/>가 유계이면 W(t) → 0이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        Suppose f does not tend to zero. Then there are ε &gt; 0 and times <M x="t_k \to \infty"/> with <M x="|f(t_k)| \ge \varepsilon"/>. By uniform continuity there is one δ &gt; 0 for all k such that <M x="|f(t) - f(t_k)| \le \varepsilon/2"/> on <M x="[t_k, t_k + \delta]"/>. On this interval f keeps its sign and has at least the magnitude
                        ε/2, so the integral over it is at least εδ/2 in magnitude. If the integral had a finite limit, its change over <M x="[t_k, t_k + \delta]"/> would tend to zero. This is a contradiction.
                    </p>
                    <p>For the second statement, W has a bounded derivative and is therefore uniformly continuous. Its integral V(0) − V(t) is nondecreasing and at most V(0), so it has a finite limit. ∎</p>
                </>} ko={<>
                    <p>
                        f가 0으로 수렴하지 않는다고 하자. 그러면 어떤 ε &gt; 0과 <M x="|f(t_k)| \ge \varepsilon"/>인 시각 <M x="t_k \to \infty"/>가 있다. Uniform continuity에 따라, 모든 k에 대해 <M x="[t_k, t_k + \delta]"/>에서 <M x="|f(t) - f(t_k)| \le \varepsilon/2"/>가 성립하는 공통의 δ &gt; 0가 있다. 이 구간에서 f는 부호가 바뀌지 않고 크기가 ε/2
                        이상이므로, 구간 위의 적분은 크기가 εδ/2 이상이다. 적분의 유한한 극한이 있다면 <M x="[t_k, t_k + \delta]"/>에서의 변화는 0으로 수렴해야 하므로 모순이다.
                    </p>
                    <p>둘째 명제에서 W는 미분이 유계이므로 uniformly continuous이다. W의 적분 V(0) − V(t)는 감소하지 않고 V(0) 이하이므로 유한한 극한이 있다. ∎</p>
                </>}/>
            </Proof>
            <T en={<p>
                Uniform continuity cannot be omitted. Let f consist of triangles of height 1 and width 1/n² at t = 1, 2, 3, … Its integral is finite, but f(n) = 1 for every n. The slopes of the triangles grow without bound.
            </p>} ko={<p>
                Uniform continuity는 생략할 수 없다. f가 t = 1, 2, 3, …에 있는 높이 1, 너비 1/n²의 삼각형으로 이루어져 있다고 하자. 적분은 유한하지만 모든 n에서 f(n) = 1이다. 삼각형의 기울기가 한없이 커지기 때문이다.
            </p>}/>
            <Theorem title={t("convergence of the tracking error", "tracking error의 수렴")}>
                <T en={<p>For every bounded reference and every initial state, all signals of the MRAC loop are bounded and e(t) → 0.</p>} ko={<p>Reference가 유계이면 어떤 초기 상태에서도 MRAC loop의 모든 신호는 유계이고 e(t) → 0이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    e and <M x="\tilde k"/> are bounded because V does not increase. <M x="x_m"/> is bounded because the reference model is stable, hence so are x = e + <M x="x_m"/>, φ, u and <M x="\dot e"/>. The function <M x="W = a_me^2"/> has the bounded derivative <M x="2a_me\dot e"/>, and Barbalat's lemma gives W → 0. ∎
                </p>} ko={<p>
                    V가 증가하지 않으므로 e와 <M x="\tilde k"/>는 유계이다. Reference model이 안정하므로 <M x="x_m"/>이 유계이고, 따라서 x = e + <M x="x_m"/>, φ, u, <M x="\dot e"/>도 유계이다. <M x="W = a_me^2"/>의 미분 <M x="2a_me\dot e"/>가 유계이므로 Barbalat's lemma에 따라 W → 0이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("an unstable plant", "불안정한 plant")}>
                <T en={<ol>
                    <li>Let a = 1, b = 3, <M x="a_m = 2"/> and γ = 5. The exact gains are <M x="k_x^* = -1"/> and <M x="k_r^* = 2/3"/>. All states and gains start at zero, and r = 1.</li>
                    <li>At t = 0 the input is zero and <M x="\dot e = -\dot x_m = -2"/>. The error becomes negative, and <M x="\dot{\hat k}_r = -5er"/> increases the gain of the reference.</li>
                    <li>V(0) = (3/10)(1 + 4/9) = 0.433. Since <M x="e^2/2 \le V(0)"/>, |e| never exceeds 0.931. The simulation reaches 0.506.</li>
                    <li>In the end x = 1 and <M x="\dot x = 1 + 3(\hat k_x + \hat k_r) = 0"/>. This fixes only the sum <M x="\hat k_x + \hat k_r = -1/3"/>. The simulation ends at (−0.808, 0.474), which satisfies this equation but differs from the exact gains.</li>
                </ol>} ko={<ol>
                    <li>a = 1, b = 3, <M x="a_m = 2"/>, γ = 5라고 하자. 정확한 gain은 <M x="k_x^* = -1"/>, <M x="k_r^* = 2/3"/>이다. 모든 상태와 gain은 0에서 시작하고 r = 1이다.</li>
                    <li>t = 0에서 입력은 0이고 <M x="\dot e = -\dot x_m = -2"/>이다. 오차가 음수가 되고 <M x="\dot{\hat k}_r = -5er"/>에 따라 reference의 gain이 커진다.</li>
                    <li>V(0) = (3/10)(1 + 4/9) = 0.433이다. <M x="e^2/2 \le V(0)"/>이므로 |e|는 0.931을 넘지 않는다. Simulation에서의 최댓값은 0.506이다.</li>
                    <li>마지막에는 x = 1이고 <M x="\dot x = 1 + 3(\hat k_x + \hat k_r) = 0"/>이다. 이 식은 합 <M x="\hat k_x + \hat k_r = -1/3"/>만 정한다. Simulation의 마지막 값 (−0.808, 0.474)는 이 식을 만족하지만 정확한 gain과 다르다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Persistent Excitation and Parameter Convergence", "Persistent excitation과 parameter의 수렴")}</h2>
            <Definition title={t("persistent excitation in continuous time", "연속 시간의 persistent excitation")}>
                <T en={<p>A bounded signal φ(t) is persistently exciting if there are T &gt; 0 and α &gt; 0 with <M x="\int_t^{t+T} \varphi\varphi^\top d\tau \succeq \alpha I"/> for all t ≥ 0.</p>} ko={<p>어떤 T &gt; 0과 α &gt; 0가 있어 모든 t ≥ 0에서 <M x="\int_t^{t+T} \varphi\varphi^\top d\tau \succeq \alpha I"/>이면 유계인 신호 φ(t)는 persistently exciting이라고 한다.</p>}/>
            </Definition>
            <T en={<p>
                Every window of length T must contain all directions of the parameter space. This corresponds to the <Link to={to("/algo/system-identification")}>rank condition for sampled data</Link>, with the addition that the bound α holds uniformly in time.
            </p>} ko={<p>
                길이 T인 모든 구간에서 φ가 parameter 공간의 모든 방향을 포함해야 한다는 뜻이다. <Link to={to("/algo/system-identification")}>Sampling한 자료의 rank 조건</Link>에 대응하며, 하한 α가 시간과 관계없이 성립해야 한다는 조건이 더해진다.
            </p>}/>
            <Theorem title={t("convergence of the parameters", "parameter의 수렴")}>
                <T en={<p>If in addition <M x="\dot r"/> is bounded and <M x="\varphi_m = (x_m, r)"/> is persistently exciting, then <M x="\tilde k(t) \to 0"/>.</p>} ko={<p>추가로 <M x="\dot r"/>가 유계이고 <M x="\varphi_m = (x_m, r)"/>이 persistently exciting이면 <M x="\tilde k(t) \to 0"/>이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>The right side of the error equation has a bounded derivative, so <M x="\dot e"/> is uniformly continuous. Its integral e(t) − e(0) converges, and Barbalat's lemma gives <M x="\dot e \to 0"/>. With e → 0 the error equation yields <M x="\tilde k^\top\varphi \to 0"/>, and because φ − <M x="\varphi_m"/> = (e, 0), also <M x="\tilde k^\top\varphi_m \to 0"/>.</li>
                    <li>The update law gives <M x="\dot{\tilde k} \to 0"/>, so <M x="\tilde k(\tau) - \tilde k(t) \to 0"/> uniformly for τ in [t, t + T]. Hence <M x="\int_t^{t+T} (\tilde k(t)^\top\varphi_m(\tau))^2 d\tau \to 0"/>.</li>
                    <li>By persistent excitation this integral is at least <M x="\alpha\,\lVert\tilde k(t)\rVert^2"/>. Therefore <M x="\tilde k(t) \to 0"/>. ∎</li>
                </ol>} ko={<ol>
                    <li>오차 식의 우변은 미분이 유계이므로 <M x="\dot e"/>는 uniformly continuous이다. 그 적분 e(t) − e(0)이 수렴하므로 Barbalat's lemma에 따라 <M x="\dot e \to 0"/>이다. e → 0이므로 오차의 식에서 <M x="\tilde k^\top\varphi \to 0"/>이고, φ − <M x="\varphi_m"/> = (e, 0)이므로 <M x="\tilde k^\top\varphi_m \to 0"/>이다.</li>
                    <li>Update law에서 <M x="\dot{\tilde k} \to 0"/>이므로 [t, t + T]의 τ에 대해 균등하게 <M x="\tilde k(\tau) - \tilde k(t) \to 0"/>이다. 따라서 <M x="\int_t^{t+T} (\tilde k(t)^\top\varphi_m(\tau))^2 d\tau \to 0"/>이다.</li>
                    <li>Persistent excitation에 따라 이 적분은 <M x="\alpha\,\lVert\tilde k(t)\rVert^2"/> 이상이다. 따라서 <M x="\tilde k(t) \to 0"/>이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                For a constant r the vector <M x="\varphi_m"/> tends to (r, r), and the integral has rank 1. For r = sin t the reference model shifts the phase of <M x="x_m"/>, so the two components are not proportional and the condition holds. The convergence is exponential under persistent excitation of the regressor (Anderson, 1977).
            </p>} ko={<p>
                r이 상수이면 <M x="\varphi_m"/>은 (r, r)로 수렴하고 적분의 rank는 1이다. r = sin t이면 reference model이 <M x="x_m"/>의 phase를 늦추므로 두 성분이 비례하지 않고 조건이 성립한다. Regressor가 persistently exciting이면 수렴은 exponential이다(Anderson, 1977).
            </p>}/>
            <table>
                <caption>{t("Table 1. MRAC with a = 1, b = 3, γ = 5, simulated for 60 s from zero states and gains. Exact gains (−1, 0.667).", "표 1. a = 1, b = 3, γ = 5인 MRAC. 상태와 gain을 0에서 시작하여 60 s 동안 계산하였다. 정확한 gain은 (−1, 0.667)이다.")}</caption>
                <thead><tr><th>{t("reference", "reference")}</th><th>{t("largest |e|", "최대 |e|")}</th><th>{t("largest |e| in the last 10 s", "마지막 10 s의 최대 |e|")}</th><th>{t("gains at 60 s", "60 s에서의 gain")}</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>0.506</td><td>&lt; 10⁻¹⁵</td><td>(−0.808, 0.474)</td></tr>
                    <tr><th>sin t</th><td>0.428</td><td>6.2 · 10⁻⁶</td><td>(−1.000, 0.667)</td></tr>
                    <tr><th>sin t + sin 3t</th><td>0.544</td><td>2.7 · 10⁻¹⁴</td><td>(−1.000, 0.667)</td></tr>
                </tbody>
            </table>

            <h2>{t("Adaptive Control of Manipulators", "Manipulator의 adaptive control")}</h2>
            <T en={<p>
                The equations of motion of a manipulator are nonlinear, but they are linear in the masses and friction coefficients. Slotine and Li (1987) use this property together with a Lyapunov function that contains the kinetic energy of the error.
            </p>} ko={<p>
                Manipulator의 운동방정식은 비선형이지만 질량과 마찰 계수에 대해서는 선형이다. Slotine과 Li(1987)는 이 성질과, 오차의 kinetic energy를 포함하는 Lyapunov function을 이용한다.
            </p>}/>
            <Equation x="M(q)\,\ddot q + C(q, \dot q)\,\dot q + g(q) + D\dot q = \tau" terms={[
                ["q", t("joint angles", "관절 각도")], ["M", t("inertia matrix, symmetric and positive definite", "inertia matrix. 대칭이고 positive definite이다")], ["C", t("new term: matrix of Coriolis and centrifugal terms", "새로 추가된 항. Coriolis 항과 centrifugal 항의 행렬")], ["g", t("torque of gravity", "중력에 의한 torque")], ["D", t("new term: diagonal matrix of the viscous friction coefficients", "새로 추가된 항. viscous friction 계수의 대각행렬")], ["\\tau", t("joint torques", "관절 torque")],
            ]}/>
            <T en={<p>
                With the usual choice of C the matrix <M x="\dot M - 2C"/> is skew-symmetric. For the two-link arm of the demo let <M x="h = m\ell_1\ell_2\sin q_2"/>, with the mass m at the hand. Then <M x="\dot M_{11} = 2C_{11} = -2h\dot q_2"/> and <M x="\dot M_{22} = C_{22} = 0"/>. The remaining elements are{" "}
                <M x="\dot M_{12} - 2C_{12} = -h\dot q_2 + 2h(\dot q_1 + \dot q_2) = h(2\dot q_1 + \dot q_2)"/> and <M x="\dot M_{21} - 2C_{21} = -h\dot q_2 - 2h\dot q_1"/>, which is the negative of the former.
            </p>} ko={<p>
                C를 일반적인 방법으로 정하면 <M x="\dot M - 2C"/>는 skew-symmetric이다. 데모의 두 링크 팔에서 손의 질량을 m이라 하고 <M x="h = m\ell_1\ell_2\sin q_2"/>라고 하자. <M x="\dot M_{11} = 2C_{11} = -2h\dot q_2"/>이고 <M x="\dot M_{22} = C_{22} = 0"/>이다. 나머지 성분은{" "}
                <M x="\dot M_{12} - 2C_{12} = -h\dot q_2 + 2h(\dot q_1 + \dot q_2) = h(2\dot q_1 + \dot q_2)"/>와 <M x="\dot M_{21} - 2C_{21} = -h\dot q_2 - 2h\dot q_1"/>이고 서로 부호가 반대이다.
            </p>}/>
            <T en={<p>The controller replaces the desired velocity by a reference velocity v that also contains the position error:</p>} ko={<p>제어기는 목표 속도 대신 위치 오차를 더한 reference velocity v를 쓴다.</p>}/>
            <Equation x="\begin{gathered} v = \dot q_d - \Lambda\,(q - q_d), \qquad s = \dot q - v, \\ \tau = \tau_0 + Y(q, \dot q, v, \dot v)\,\hat\pi - K s, \qquad \dot{\hat\pi} = -\Gamma\, Y^\top s \end{gathered}" terms={[
                ["q_d", t("desired trajectory, twice differentiable", "목표 trajectory. 두 번 미분 가능하다")], ["v", t("new term: reference velocity", "새로 추가된 항. reference velocity")], ["s", t("new term: velocity error with respect to v", "새로 추가된 항. v에 대한 속도 오차")], ["\\Lambda, K, \\Gamma", t("new term: positive definite gains, Λ diagonal", "새로 추가된 항. positive definite인 gain. Λ는 대각행렬이다")],
                ["Y\\pi", t("new term: torque of the unknown masses and friction for the velocity v and its derivative, linear in the unknown parameters π", "새로 추가된 항. 속도 v와 그 미분에 대해, 모르는 질량과 마찰에 필요한 torque. 모르는 parameter π에 대해 선형이다")], ["\\tau_0", t("new term: the same torque for the known masses", "새로 추가된 항. 아는 질량에 대한 같은 torque")], ["\\hat\\pi", t("new term: estimate of π", "새로 추가된 항. π의 추정값")],
            ]}/>
            <Theorem title={t("tracking of the Slotine–Li controller", "Slotine–Li 제어기의 tracking")}>
                <T en={<p>Let <M x="q_d, \dot q_d, \ddot q_d"/> be bounded, let π be constant, and let the joints be revolute. Then all signals are bounded, and <M x="q - q_d \to 0"/> and <M x="\dot q - \dot q_d \to 0"/>.</p>} ko={<p><M x="q_d, \dot q_d, \ddot q_d"/>가 유계이고 π가 상수이며 관절이 모두 revolute라고 하자. 그러면 모든 신호가 유계이고 <M x="q - q_d \to 0"/>, <M x="\dot q - \dot q_d \to 0"/>이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Insert τ in the equation of motion and use <M x="\dot q = v + s"/>. With <M x="\tilde\pi = \hat\pi - \pi"/> the closed loop is <M x="M\dot s + Cs + (K + D)s = Y\tilde\pi"/>. Take
                </p>} ko={<p>
                    τ를 운동방정식에 넣고 <M x="\dot q = v + s"/>를 쓴다. <M x="\tilde\pi = \hat\pi - \pi"/>라고 하면 closed loop는 <M x="M\dot s + Cs + (K + D)s = Y\tilde\pi"/>이다. 다음 함수를 생각한다.
                </p>}/>
                <Equation x="\begin{gathered} V = \tfrac12 s^\top M(q)\,s + \tfrac12 \tilde\pi^\top \Gamma^{-1}\tilde\pi, \\ \dot V = s^\top\big(Y\tilde\pi - Cs - (K + D)s\big) + \tfrac12 s^\top \dot M s - \tilde\pi^\top Y^\top s = -s^\top (K + D)\,s \end{gathered}" terms={[
                    ["V", t("Lyapunov function", "Lyapunov function")], ["s, \\tilde\\pi", t("velocity error and parameter error", "속도 오차와 parameter error")], ["M, C, D", t("matrices of the equation of motion", "운동방정식의 행렬")], ["Y", t("regressor matrix", "regressor matrix")], ["K, \\Gamma", t("gains", "gain")],
                ]}/>
                <T en={<p>
                    The skew symmetry was used in <M x="\tfrac12s^\top(\dot M - 2C)s = 0"/>. V does not increase, so s and <M x="\tilde\pi"/> are bounded. The position error satisfies <M x="\dot{\tilde q} + \Lambda\tilde q = s"/>, a stable filter with a bounded input, so <M x="\tilde q"/> and <M x="\dot{\tilde q}"/> are bounded. Then Y and, from the closed loop, <M x="\dot s"/> are
                    bounded. Barbalat's lemma applied to <M x="W = s^\top(K + D)s"/> gives s → 0. A stable filter with an input that tends to zero has an output that tends to zero, hence <M x="\tilde q \to 0"/> and <M x="\dot{\tilde q} = s - \Lambda\tilde q \to 0"/>. ∎
                </p>} ko={<p>
                    Skew symmetry는 <M x="\tfrac12s^\top(\dot M - 2C)s = 0"/>에서 쓰였다. V가 증가하지 않으므로 s와 <M x="\tilde\pi"/>는 유계이다. 위치 오차는 <M x="\dot{\tilde q} + \Lambda\tilde q = s"/>를 만족한다. 이는 입력이 유계인 안정한 filter이므로 <M x="\tilde q"/>와 <M x="\dot{\tilde q}"/>도 유계이다. 따라서 Y가 유계이고 closed loop의 식에서{" "}
                    <M x="\dot s"/>도 유계이다. <M x="W = s^\top(K + D)s"/>에 Barbalat's lemma를 적용하면 s → 0이다. 안정한 filter의 입력이 0으로 수렴하면 출력도 0으로 수렴하므로 <M x="\tilde q \to 0"/>, <M x="\dot{\tilde q} = s - \Lambda\tilde q \to 0"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The controller needs neither the joint accelerations nor the inverse of an estimated inertia matrix. The nonlinear terms are not canceled exactly, as in <Link to={to("/algo/feedback-linearization")}>feedback linearization</Link>. The proof is an energy argument: the map from <M x="Y\tilde\pi"/> to s is{" "}
                <Link to={to("/algo/iss-passivity")}>passive</Link>, and the update law is a passive system in feedback with it.
            </p>} ko={<p>
                이 제어기에는 관절 가속도가 필요 없고, 추정한 inertia matrix의 역행렬도 필요 없다. <Link to={to("/algo/feedback-linearization")}>Feedback linearization</Link>처럼 비선형 항을 정확히 상쇄하지도 않는다. 증명은 energy에 근거한다. <M x="Y\tilde\pi"/>에서 s로의 관계는 <Link to={to("/algo/iss-passivity")}>passive</Link>이고, update law도 여기에
                feedback으로 연결된 passive system이다.
            </p>}/>
            <Example title={t("an arm at rest", "정지한 팔")}>
                <T en={<ol>
                    <li>The arm of the demo has links of 0.5 m and 0.4 m and holds the pose q = (0.6, 0.9) rad. A payload of 2 kg adds the gravity torque 2g(0.5 cos 0.6 + 0.4 cos 1.5, 0.4 cos 1.5) = (8.65, 0.56) N m.</li>
                    <li>Without adaptation, at rest, <M x="s = \Lambda\tilde q"/>, and the torque −KΛ<M x="\tilde q"/> has to carry the payload. With KΛ = diag(32, 16) N m/rad the arm sinks until both are equal. This happens at q = (0.089, 0.489), where both sides are (16.3, 6.57) N m. The error is 0.655 rad.</li>
                    <li>With adaptation the arm returns to the target. There v = 0, and the friction columns of Y are zero. Only the payload can be determined. The simulation gives 2.00 kg for the payload, but 0.02 and 0.01 for the friction coefficients of 1.5 and 0.8 N m s/rad.</li>
                </ol>} ko={<ol>
                    <li>데모의 팔은 링크가 0.5 m, 0.4 m이고 자세 q = (0.6, 0.9) rad를 유지한다. 2 kg의 payload가 더하는 중력 torque는 2g(0.5 cos 0.6 + 0.4 cos 1.5, 0.4 cos 1.5) = (8.65, 0.56) N m이다.</li>
                    <li>Adaptation이 없으면 정지 상태에서 <M x="s = \Lambda\tilde q"/>이고, torque −KΛ<M x="\tilde q"/>가 payload를 지탱해야 한다. KΛ = diag(32, 16) N m/rad이므로 팔은 두 torque가 같아질 때까지 내려간다. 이 자세는 q = (0.089, 0.489)이고 양쪽 torque는 모두 (16.3, 6.57) N m이다. 오차는 0.655 rad이다.</li>
                    <li>Adaptation이 있으면 팔이 목표로 돌아온다. 이때 v = 0이므로 Y에서 마찰에 해당하는 열이 0이고, payload만 알 수 있다. Simulation에서 payload의 추정값은 2.00 kg이지만, 마찰 계수 1.5와 0.8 N m s/rad의 추정값은 0.02와 0.01이다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Parameter Drift and σ-Modification", "Parameter drift와 σ-modification")}</h2>
            <T en={<p>
                The theorems assume that there is no disturbance. Consider the regulation of <M x="\dot x = ax + u + d"/> to zero with <M x="u = -\hat kx"/> and <M x="\dot{\hat k} = \gamma x^2"/>, and let d ≠ 0 be constant. The gain never decreases. If it were bounded, x² would be integrable. Every interval of length 1 then contains a time at which x² is at most
                this integral, and with bounded coefficients x can grow only by a bounded amount until the next such time. So x and <M x="\dot x"/> would be bounded, and Barbalat's lemma for x² would give x → 0. But then <M x="\dot x \to d \ne 0"/>, which contradicts x → 0. Therefore the gain grows without bound, although x remains small. For large gains <M x="x \approx d/(\hat k - a)"/>, and integrating <M x="\dot{\hat k} = \gamma d^2/(\hat k - a)^2"/> gives
            </p>} ko={<p>
                앞의 정리는 disturbance가 없다고 가정한다. <M x="\dot x = ax + u + d"/>를 <M x="u = -\hat kx"/>, <M x="\dot{\hat k} = \gamma x^2"/>으로 0에 유지하는 문제에서 d ≠ 0이 상수라고 하자. Gain은 감소하지 않는다. Gain이 유계라고 가정하면 x²의 적분이 유한하다. 그러면 길이 1인 모든 구간에 x²이 이 적분값 이하인 시각이 있고, 계수가
                유계이므로 다음 시각까지 x가 커지는 양도 유계이다. 따라서 x와 <M x="\dot x"/>가 유계이고, x²에 Barbalat's lemma를 적용하면 x → 0이다. 그런데 이 경우 <M x="\dot x \to d \ne 0"/>이므로 x → 0과 모순이다. 따라서 x는 작게 유지되지만 gain은 한없이 커진다. Gain이 크면 <M x="x \approx d/(\hat k - a)"/>이고, <M x="\dot{\hat k} = \gamma d^2/(\hat k - a)^2"/>을 적분하면 다음과 같다.
            </p>}/>
            <Equation x="\hat k(t) \approx a + (3\gamma d^2 t)^{1/3}" terms={[
                ["\\hat k", t("adjusted feedback gain", "조정하는 feedback gain")], ["a", t("coefficient of the plant", "plant의 계수")], ["\\gamma", t("adaptation gain", "adaptation gain")], ["d", t("new term: constant disturbance", "새로 추가된 항. 일정한 disturbance")], ["t", t("time", "시간")],
            ]}/>
            <T en={<p>
                This parameter drift is harmful because no real loop tolerates an arbitrary gain. Let the input pass two lags 1/(0.05s + 1) that the design ignores, and let a = 1. By the <Link to={to("/algo/poles")}>Routh–Hurwitz criterion</Link>, a constant gain stabilizes this loop only for <M x="1 < k < 1 + 1.95 \cdot 0.9/0.05 = 36.1"/>. In the simulation of
                Table 2 the gain passes this value at 88 s. The state remains small for more than another minute and then diverges. Rohrs et al. (1985) showed with numerical examples that unmodeled dynamics together with disturbances or sinusoidal references destabilize the adaptive laws of that time.
            </p>} ko={<p>
                Gain을 한없이 키울 수 있는 실제 loop는 없으므로 이런 parameter drift는 위험하다. a = 1이고, 설계에서 무시한 lag 1/(0.05s + 1) 두 개를 입력이 지난다고 하자. <Link to={to("/algo/poles")}>Routh–Hurwitz criterion</Link>에 따르면 일정한 gain은 <M x="1 < k < 1 + 1.95 \cdot 0.9/0.05 = 36.1"/>일 때만 이 loop를 안정화한다. 표 2의 simulation에서 gain은 88 s에 이 값을
                넘는다. 상태는 그 뒤로도 1분 넘게 작게 유지되다가 발산한다. Rohrs et al.(1985)은 unmodeled dynamics가 disturbance나 sinusoid reference와 함께 있을 때 당시의 adaptive law가 불안정해지는 것을 수치 예로 보였다.
            </p>}/>
            <T en={<p>The σ-modification adds a leakage term to the update law (Ioannou and Kokotović, 1984):</p>} ko={<p>σ-modification은 update law에 leakage 항을 더한다(Ioannou, Kokotović, 1984).</p>}/>
            <Equation x="\dot{\hat k} = \gamma\,(x^2 - \sigma \hat k), \qquad \sigma > 0" terms={[
                ["\\sigma", t("new term: leakage coefficient. It pulls the estimate to zero", "새로 추가된 항. leakage 계수. 추정값을 0으로 당긴다")], ["\\hat k, x", t("adjusted gain and state", "조정하는 gain과 상태")], ["\\gamma", t("adaptation gain", "adaptation gain")],
            ]}/>
            <Theorem title={t("boundedness with σ-modification", "σ-modification의 boundedness")}>
                <T en={<p>Let |d(t)| ≤ δ. For any c &gt; 0 let <M x="k_\circ = a + c"/>. Then x and <M x="\hat k"/> are bounded, and <M x="V = \tfrac12x^2 + \tfrac1{2\gamma}(\hat k - k_\circ)^2"/> satisfies <M x="\limsup V \le \mu/\rho"/> with <M x="\rho = \min(c, \gamma\sigma)"/> and <M x="\mu = \delta^2/(2c) + \sigma k_\circ^2/2"/>.</p>}
                    ko={<p>|d(t)| ≤ δ이고, c &gt; 0에 대해 <M x="k_\circ = a + c"/>라고 하자. 그러면 x와 <M x="\hat k"/>는 유계이고, <M x="V = \tfrac12x^2 + \tfrac1{2\gamma}(\hat k - k_\circ)^2"/>는 <M x="\rho = \min(c, \gamma\sigma)"/>, <M x="\mu = \delta^2/(2c) + \sigma k_\circ^2/2"/>에 대해 <M x="\limsup V \le \mu/\rho"/>를 만족한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    With <M x="\tilde k = \hat k - k_\circ"/> the derivative is <M x="\dot V = -cx^2 + xd - \sigma\tilde k(\tilde k + k_\circ)"/>, since the terms <M x="\pm\tilde kx^2"/> cancel. Use <M x="xd \le \tfrac c2x^2 + \tfrac{\delta^2}{2c}"/> and <M x="-\tilde kk_\circ \le \tfrac12\tilde k^2 + \tfrac12k_\circ^2"/>. This gives{" "}
                    <M x="\dot V \le -\tfrac c2x^2 - \tfrac\sigma2\tilde k^2 + \mu \le -\rho V + \mu"/>, and V(t) is at most <M x="e^{-\rho t}V(0) + \mu/\rho"/>. ∎
                </p>} ko={<p>
                    <M x="\tilde k = \hat k - k_\circ"/>라고 하면 <M x="\pm\tilde kx^2"/>가 상쇄되어 <M x="\dot V = -cx^2 + xd - \sigma\tilde k(\tilde k + k_\circ)"/>이다. <M x="xd \le \tfrac c2x^2 + \tfrac{\delta^2}{2c}"/>와 <M x="-\tilde kk_\circ \le \tfrac12\tilde k^2 + \tfrac12k_\circ^2"/>를 쓰면{" "}
                    <M x="\dot V \le -\tfrac c2x^2 - \tfrac\sigma2\tilde k^2 + \mu \le -\rho V + \mu"/>이고, V(t)는 <M x="e^{-\rho t}V(0) + \mu/\rho"/> 이하이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The price is an error without disturbance. For d = 0 and a &gt; 0 a rest state with x ≠ 0 requires <M x="\hat k = a"/> and <M x="x^2 = \sigma a"/>. The point x = 0 is no longer attractive, because the gain would decay to zero there and the plant is unstable. For a = 1 and σ = 0.05 the state settles at |x| = 0.224.
            </p>} ko={<p>
                대신 disturbance가 없을 때에도 오차가 남는다. d = 0, a &gt; 0일 때 x ≠ 0인 정지 상태는 <M x="\hat k = a"/>, <M x="x^2 = \sigma a"/>를 만족한다. x = 0에서는 gain이 0으로 줄어들고 plant가 불안정하므로, 상태는 더 이상 x = 0으로 수렴하지 않는다. a = 1, σ = 0.05이면 |x| = 0.224에 머문다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Scalar regulation with a = 1, γ = 10, from x = 1 and zero gain, simulated for 180 s. Lag: two filters with the time constant 0.05 s at the input.", "표 2. a = 1, γ = 10인 scalar regulation. x = 1과 gain 0에서 시작하여 180 s 동안 계산하였다. Lag는 입력에 있는 time constant 0.05 s인 filter 두 개이다.")}</caption>
                <thead><tr><th>d</th><th>σ</th><th>lag</th><th>{t("x at 180 s", "180 s에서의 x")}</th><th>{t("gain at 180 s", "180 s에서의 gain")}</th></tr></thead>
                <tbody>
                    <tr><th>0</th><td>0</td><td>{t("no", "없음")}</td><td>0.000</td><td>4.3</td></tr>
                    <tr><th>4</th><td>0</td><td>{t("no", "없음")}</td><td>0.090</td><td>{t("45.3, growing", "45.3, 계속 증가")}</td></tr>
                    <tr><th>4</th><td>0</td><td>{t("yes", "있음")}</td><td colSpan={2}>{t("diverges at 169 s", "169 s에 발산")}</td></tr>
                    <tr><th>4</th><td>0.05</td><td>{t("yes", "있음")}</td><td>0.613</td><td>7.5</td></tr>
                    <tr><th>0</th><td>0.05</td><td>{t("no", "없음")}</td><td>0.224</td><td>1.0</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Without lag the gain at 150 s is 42.67, and the formula gives 42.60. The leakage keeps the loop stable and increases the resting error from 0.090 to 0.613. Other modifications are a dead zone, which stops the adaptation for small errors, and projection, which keeps the estimates in a known set. Annaswamy and Fradkov (2021) review these methods.
            </p>} ko={<p>
                Lag가 없을 때 150 s에서의 gain은 42.67이고 식의 값은 42.60이다. Leakage를 쓰면 loop는 안정하지만 정지 오차가 0.090에서 0.613으로 커진다. 다른 방법으로는 오차가 작을 때 adaptation을 멈추는 dead zone과 추정값을 알려진 집합 안에 유지하는 projection이 있다. Annaswamy와 Fradkov(2021)는 이런 방법들을 정리한다.
            </p>}/>

            <h2>{t("L₁ Adaptive Control", "L₁ adaptive control")}</h2>
            <T en={<p>
                A large γ reduces the tracking error of MRAC but makes the input react quickly to every error. The L₁ adaptive controller (Cao and Hovakimyan, 2008) places a low-pass filter in the input channel. It is described here for <M x="\dot x = -a_mx + u + \theta x"/> with an unknown constant θ and zero initial states.
            </p>} ko={<p>
                γ를 키우면 MRAC의 tracking error는 줄지만 입력이 모든 오차에 빠르게 반응한다. L₁ adaptive controller(Cao, Hovakimyan, 2008)는 입력에 low-pass filter를 둔다. 여기서는 모르는 상수 θ가 있는 <M x="\dot x = -a_mx + u + \theta x"/>에 대해, 초기 상태가 모두 0인 경우를 설명한다.
            </p>}/>
            <Equation x="\begin{gathered} \dot{\hat x} = -a_m\hat x + u + \hat\theta x, \qquad \dot{\hat\theta} = -\gamma\,(\hat x - x)\,x, \\ \dot u = -\omega\,(u + \hat\theta x - a_m r) \end{gathered}" terms={[
                ["\\hat x", t("new term: state of the predictor", "새로 추가된 항. predictor의 상태")], ["\\hat\\theta", t("new term: estimate of θ", "새로 추가된 항. θ의 추정값")], ["\\omega", t("new term: bandwidth of the filter ω/(s + ω)", "새로 추가된 항. filter ω/(s + ω)의 bandwidth")], ["\\gamma", t("adaptation gain", "adaptation gain")], ["x, u, r, a_m", t("state, input, reference, desired rate", "상태, 입력, reference, 원하는 속도")],
            ]}/>
            <T en={<p>
                Let <M x="\tilde x = \hat x - x"/> and <M x="\tilde\theta = \hat\theta - \theta"/>. Then <M x="\dot{\tilde x} = -a_m\tilde x + \tilde\theta x"/>, and <M x="V = \tfrac12\tilde x^2 + \tfrac1{2\gamma}\tilde\theta^2"/> has the derivative <M x="-a_m\tilde x^2"/>. Hence <M x="|\tilde x(t)| \le |\tilde\theta(0)|/\sqrt\gamma"/> for every input. Now
                compare x with the state <M x="x_\circ"/> of the loop in which the filter receives the exact value θx. Since <M x="\tilde\theta x = \dot{\tilde x} + a_m\tilde x"/>, the difference obeys, in transfer functions,
            </p>} ko={<p>
                <M x="\tilde x = \hat x - x"/>, <M x="\tilde\theta = \hat\theta - \theta"/>라고 하면 <M x="\dot{\tilde x} = -a_m\tilde x + \tilde\theta x"/>이고, <M x="V = \tfrac12\tilde x^2 + \tfrac1{2\gamma}\tilde\theta^2"/>의 미분은 <M x="-a_m\tilde x^2"/>이다. 따라서 입력과 관계없이 <M x="|\tilde x(t)| \le |\tilde\theta(0)|/\sqrt\gamma"/>이다. 이제 filter에 정확한 값 θx를
                넣은 loop의 상태를 <M x="x_\circ"/>라 하고 x와 비교한다. <M x="\tilde\theta x = \dot{\tilde x} + a_m\tilde x"/>이므로 두 상태의 차이는 transfer function으로 다음을 만족한다.
            </p>}/>
            <Equation x="\begin{gathered} x - x_\circ = G(s)\,\theta\,(x - x_\circ) - \frac{\omega}{s + \omega}\,\tilde x, \qquad G(s) = \frac{s}{(s + a_m)(s + \omega)}, \\ \lVert G \rVert_{\mathcal L_1} |\theta| < 1 \;\Rightarrow\; \sup_t |x - x_\circ| \le \frac{|\tilde\theta(0)|/\sqrt\gamma}{1 - \lVert G \rVert_{\mathcal L_1}|\theta|} \end{gathered}" terms={[
                ["x_\\circ", t("new term: state of the loop with exact θ in the filter", "새로 추가된 항. filter에 정확한 θ를 쓴 loop의 상태")], ["G", t("new term: transfer function by which the filtered compensation error returns to x", "새로 추가된 항. filter가 보상하지 못한 부분이 x로 돌아오는 transfer function")], ["\\lVert G \\rVert_{\\mathcal L_1}", t("new term: L₁ norm, the integral of the absolute impulse response. It bounds the ratio of the largest output to the largest input", "새로 추가된 항. L₁ norm. impulse response의 절댓값을 적분한 값이며, 입력의 최댓값에 대한 출력의 최댓값의 비를 제한한다")],
                ["\\tilde x, \\tilde\\theta", t("prediction error and parameter error", "예측 오차와 parameter error")], ["\\omega, a_m, \\gamma", t("bandwidth, desired rate, adaptation gain", "bandwidth, 원하는 속도, adaptation gain")],
            ]}/>
            <T en={<p>
                The step response of G is <M x="(e^{-a_mt} - e^{-\omega t})/(\omega - a_m)"/>. It rises to one maximum and returns to zero, so the norm is twice the maximum. For <M x="a_m = 2"/> and ω = 20 the norm is 0.0774, and the condition is |θ| &lt; 12.9. The adaptation gain can thus be increased without changing this condition, which contains only the filter.
            </p>} ko={<p>
                G의 step response는 <M x="(e^{-a_mt} - e^{-\omega t})/(\omega - a_m)"/>이다. 최댓값까지 한 번 커졌다가 0으로 돌아오므로 norm은 최댓값의 두 배이다. <M x="a_m = 2"/>, ω = 20이면 norm은 0.0774이고 조건은 |θ| &lt; 12.9이다. 이 조건에는 filter만 나타나므로, adaptation gain은 조건을 바꾸지 않고 키울 수 있다.
            </p>}/>
            <T en={<p>
                The limit γ → ∞ has a simple form. With exact θ the filter obeys <M x="\dot u = -\omega(u + \theta x - a_mr)"/>, and the plant gives <M x="u + \theta x = \dot x + a_mx"/>. Integration yields <M x="u = -\omega\big(x + a_m\int(x - r)\,dt\big)"/>. This is a PI controller that contains no unknown parameter. For this plant the L₁ controller with fast
                adaptation therefore approximates a linear controller with constant gains. Van Heusden et al. (2015) and Ortega and Panteley (2016) analyze this relation for state feedback. For a constant θ the benefit of the adaptation has to be judged against this PI controller.
            </p>} ko={<p>
                γ → ∞의 극한은 간단하다. 정확한 θ를 쓰면 filter의 식은 <M x="\dot u = -\omega(u + \theta x - a_mr)"/>이고 plant의 식에서 <M x="u + \theta x = \dot x + a_mx"/>이다. 적분하면 <M x="u = -\omega\big(x + a_m\int(x - r)\,dt\big)"/>이고, 이는 모르는 parameter가 들어 있지 않은 PI 제어기이다. 즉 이 plant에서 adaptation이 빠른 L₁ 제어기는 gain이 일정한 선형
                제어기를 근사한다. Van Heusden et al.(2015)과 Ortega, Panteley(2016)는 state feedback에서 이 관계를 분석한다. θ가 상수일 때 adaptation의 이점은 이 PI 제어기와 비교하여 판단해야 한다.
            </p>}/>
            <table>
                <caption><T en={<>Table 3. L₁ controller for θ = 4, <M x="a_m = 2"/>, ω = 20 and r = 1, simulated for 5 s with <M x="\hat\theta(0) = 0"/>.</>} ko={<>표 3. θ = 4, <M x="a_m = 2"/>, ω = 20, r = 1인 L₁ 제어기. <M x="\hat\theta(0) = 0"/>에서 5 s 동안 계산하였다.</>}/></caption>
                <thead><tr><th>γ</th><th><M x="\max|\tilde x|"/></th><th>{t("bound", "상한")}</th><th>{t("largest difference from the PI controller", "PI 제어기와의 최대 차이")}</th><th>{t("bound", "상한")}</th></tr></thead>
                <tbody>
                    <tr><th>10²</th><td>0.328</td><td>0.400</td><td>0.355</td><td>0.580</td></tr>
                    <tr><th>10³</th><td>0.112</td><td>0.126</td><td>0.111</td><td>0.183</td></tr>
                    <tr><th>10⁴</th><td>0.037</td><td>0.040</td><td>0.031</td><td>0.058</td></tr>
                    <tr><th>10⁵</th><td>0.0120</td><td>0.0126</td><td>0.0080</td><td>0.0183</td></tr>
                </tbody>
            </table>

            <Algorithm code={`def slotine_li_step(q, dq, t, p):          # p: estimate of π
    q_d, dq_d, ddq_d ← desired trajectory at t
    v ← dq_d − Λ (q − q_d)
    dv ← ddq_d − Λ (dq − dq_d)                   # 1
    s ← dq − v
    Y ← regressor(q, dq, v, dv)                  # 2
    τ ← τ_0(q, dq, v, dv) + Y p − K s
    p ← p − h Γ (Yᵀ s + σ p)                      # 3
    return τ, p`} steps={[
                {en: "The derivative of v contains only the measured velocity. No joint acceleration is needed.", ko: "v의 미분에는 측정한 속도만 나타난다. 관절 가속도는 필요 없다."},
                {en: "Y has one row per joint and one column per unknown parameter. In the scalar case only this row changes: φ = (x, r).", ko: "Y의 행은 관절마다, 열은 모르는 parameter마다 하나씩 있다. Scalar plant에서는 이 자리에 φ = (x, r)이 들어간다."},
                {en: "σ = 0 gives the law of the theorem. The step h has to resolve the adaptation, which becomes faster with Γ. The demo integrates all states by RK4 with 0.01 s. For the L₁ controller the prediction error oscillates with a frequency proportional to √γ, and the step is at most 0.5/√γ.", ko: "σ = 0이면 정리의 update law이다. Γ가 클수록 adaptation이 빨라지므로 시간 간격 h도 작아야 한다. 데모에서는 모든 상태를 0.01 s 간격의 RK4로 적분한다. L₁ 제어기에서는 예측 오차가 √γ에 비례하는 주파수로 진동하므로 간격을 0.5/√γ 이하로 한다."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><AdaptiveLab/></DemoBoundary>
            <T en={<p>
                For the constant target the adaptive arm returns to the target after the pick-up, while the estimates of the friction coefficients remain near zero. For the moving target, a sum of two sinusoids per joint, all three estimates approach the exact values. A positive σ leaves an error in both cases.
            </p>} ko={<p>
                목표가 일정하면 adaptive 팔은 payload가 붙은 뒤 목표로 돌아오지만 마찰 계수의 추정값은 0 근처에 머문다. 관절마다 sinusoid 두 개를 더한 움직이는 목표에서는 세 추정값이 모두 정확한 값에 가까워진다. σ가 양수이면 두 경우 모두 오차가 남는다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Arm of the demo with a payload of 2 kg attached at 4 s, simulated for 30 s. Γ = γI, Λ = 4/s, K = diag(8, 4) N m s/rad. Disturbance: sinusoidal torques with 3 N m amplitude and 7 and 11 rad/s. Exact parameters (2, 1.5, 0.8).", "표 4. 데모의 팔에 4 s에서 2 kg의 payload를 붙이고 30 s 동안 계산한 결과. Γ = γI, Λ = 4/s, K = diag(8, 4) N m s/rad이다. Disturbance는 진폭이 3 N m이고 주파수가 7, 11 rad/s인 sinusoid torque이다. 정확한 parameter는 (2, 1.5, 0.8)이다.")}</caption>
                <thead><tr><th>{t("target", "목표")}</th><th>γ</th><th>σ</th><th>{t("disturbance", "disturbance")}</th><th>{t("largest error, last 5 s (rad)", "마지막 5 s의 최대 오차(rad)")}</th><th>{t("estimates at 30 s", "30 s에서의 추정값")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("constant", "일정")}</th><td>0</td><td>0</td><td>{t("no", "없음")}</td><td>0.655</td><td>–</td></tr>
                    <tr><th/><td>20</td><td>0</td><td>{t("no", "없음")}</td><td>&lt; 10⁻⁵</td><td>(2.00, 0.02, 0.01)</td></tr>
                    <tr><th/><td>20</td><td>0.05</td><td>{t("no", "없음")}</td><td>0.0056</td><td>(1.96, 0.01, 0.00)</td></tr>
                    <tr><th/><td>20</td><td>0</td><td>3 N m</td><td>0.039</td><td>(0.96, 1.57, 5.73)</td></tr>
                    <tr><th/><td>20</td><td>0.05</td><td>3 N m</td><td>0.040</td><td>(1.16, 0.02, 0.18)</td></tr>
                    <tr><th>{t("moving", "이동")}</th><td>0</td><td>0</td><td>{t("no", "없음")}</td><td>0.794</td><td>–</td></tr>
                    <tr><th/><td>20</td><td>0</td><td>{t("no", "없음")}</td><td>0.0007</td><td>(2.00, 1.47, 0.80)</td></tr>
                    <tr><th/><td>20</td><td>0.05</td><td>{t("no", "없음")}</td><td>0.031</td><td>(2.04, 0.13, 0.61)</td></tr>
                    <tr><th/><td>20</td><td>0</td><td>3 N m</td><td>0.079</td><td>(1.68, 2.43, 0.62)</td></tr>
                    <tr><th/><td>20</td><td>0.05</td><td>3 N m</td><td>0.077</td><td>(1.81, 0.21, 0.50)</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For the constant target with a disturbance the estimate of the second friction coefficient grows to 5.73 N m s/rad, although the exact value is 0.8. Leakage prevents this but does not reduce the tracking error. Within 30 s the growth does not harm the tracking, so the simulation gives no reason for leakage other than the bound. The advantage in Table 2 appears only
                after a long time and with unmodeled lag.
            </p>} ko={<p>
                목표가 일정하고 disturbance가 있으면 둘째 마찰 계수의 추정값은 5.73 N m s/rad까지 커진다. 정확한 값은 0.8이다. Leakage를 쓰면 이를 막을 수 있지만 tracking error가 줄지는 않는다. 30 s 안에서는 추정값이 커져도 tracking이 나빠지지 않으므로, 이 simulation에서 leakage의 효과는 추정값을 제한하는 것뿐이다. 표 2에 나타난 이점은 시간이 오래
                지나고 unmodeled lag가 있을 때 나타난다.
            </p>}/>

            <h2>{t("Practical Choices", "실제 선택")}</h2>
            <T en={<ul>
                <li><b>Parameters.</b> Only parameters that are really uncertain should be adapted. Each additional parameter requires additional excitation. Known masses are placed in <M x="\tau_0"/>.</li>
                <li><b>Adaptation gain.</b> A larger Γ shortens the transient after a change, but the loop then amplifies measurement noise and excites unmodeled dynamics. The columns of Y have different units, so Γ is usually diagonal with different elements.</li>
                <li><b>Safeguards.</b> Leakage, projection or a dead zone should be used whenever disturbances are present. Projection is preferable if physical bounds are known, for example a mass between zero and the rated payload, because it leaves no error when the exact value lies within the bounds.</li>
                <li><b>Actuator limits.</b> While the torque is saturated, the tracking error does not result from a parameter error. The adaptation should be stopped, in the same way as the integrator in <Link to={to("/algo/pid")}>anti-windup</Link>.</li>
            </ul>} ko={<ul>
                <li><b>Parameter.</b> 실제로 불확실한 parameter만 추정한다. Parameter가 늘면 필요한 excitation도 늘어난다. 아는 질량은 <M x="\tau_0"/>에 넣는다.</li>
                <li><b>Adaptation gain.</b> Γ를 키우면 변화가 생긴 뒤의 transient가 짧아지지만, measurement noise가 증폭되고 unmodeled dynamics가 나타난다. Y의 열마다 단위가 다르므로 Γ는 보통 성분이 서로 다른 대각행렬로 둔다.</li>
                <li><b>추정값의 제한.</b> Disturbance가 있으면 leakage, projection, dead zone 중 하나를 써야 한다. 질량이 0과 정격 payload 사이에 있다는 것처럼 물리적인 범위를 알면 projection이 낫다. 정확한 값이 범위 안에 있을 때 오차를 남기지 않기 때문이다.</li>
                <li><b>Actuator의 한계.</b> Torque가 saturation된 동안의 tracking error는 parameter error 때문이 아니다. 이때는 <Link to={to("/algo/pid")}>anti-windup</Link>에서 적분을 멈추듯이 adaptation을 멈춰야 한다.</li>
            </ul>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The proofs require a known structure in which the unknown parameters appear linearly and constant or slowly varying parameters. The payload in the demo changes once, and the theorem applies again from that moment with a new V. They give no bound on the transient other than the one from V(0), and no{" "}
                <Link to={to("/algo/margins")}>gain or phase margin</Link>, because the loop is nonlinear. If only a bound of the uncertainty is known and its structure is not, <Link to={to("/algo/sliding-mode")}>sliding mode control</Link> or another robust design is more suitable. If the parameters themselves are of interest, for example the mass of
                the payload, the desired trajectory has to be chosen so that the regressor is persistently exciting.
            </p>} ko={<p>
                증명에서는 모르는 parameter가 선형으로 나타나는 구조를 알고 있어야 하고, parameter가 일정하거나 천천히 변해야 한다. 데모의 payload는 한 번만 변하며, 그 순간 이후에는 새로운 V로 정리를 다시 적용할 수 있다. Transient에 대해서는 V(0)에서 얻는 상한 외에 다른 보장이 없다. Loop가 비선형이므로 <Link to={to("/algo/margins")}>gain margin이나 phase margin</Link>도
                보장하지 않는다. 불확실성의 크기만 알고 구조를 모르면 <Link to={to("/algo/sliding-mode")}>sliding mode control</Link> 같은 robust 설계가 더 적합하다. Payload의 질량처럼 parameter 자체를 알아야 한다면 regressor가 persistently exciting이 되도록 목표 trajectory를 정해야 한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/adaptive.py", code: python}, {path: "document/src/engine/adaptive.ts", code: typescript}]}/>
            <References works={["slotineLi", "andersonExcitation", "ioannou", "rohrs", "caoHovakimyan", "vanHeusden", "ortegaPanteley", "annaswamy"]}/>
        </>
    )
}

export default AdaptiveControl
