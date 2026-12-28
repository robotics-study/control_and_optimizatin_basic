import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import CascadeLab from "../views/CascadeLab"
import python from "../../../python/copt/control/cascade.py?raw"
import plants from "../../../python/copt/control/plants.py?raw"
import typescript from "../engine/cascade.ts?raw"

const Cascade = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A controller that acts only on the error r − y reacts after an error has appeared. If the reference is known in advance and a model of the plant exists, most of the input can be computed from the reference, and feedback has to correct only what the model misses. This page treats controllers with
                these two paths. It then asks which signals a loop can follow or reject without steady-state error, and how a plant with a fast and a slow part is controlled by one loop inside another. The example is a planar multirotor, which can move sideways only by first tilting its body.
            </p>} ko={<p>
                오차 r − y에만 반응하는 제어기는 오차가 생긴 뒤에야 작동한다. Reference를 미리 알고 plant의 모델이 있으면 입력의 대부분을 reference로 계산할 수 있고, feedback은 모델이 놓친 부분만 보정하면 된다. 이 페이지에서는 먼저 이 두 경로를 함께 쓰는 제어기를 다룬다. 이어서 loop가 어떤 신호를
                steady-state error 없이 추종하거나 제거할 수 있는지, 빠른 부분과 느린 부분이 있는 plant를 이중 loop로 어떻게 제어하는지 설명한다. 예제는 planar multirotor이다. 이 기체는 몸체를 먼저 기울여야만 옆으로 움직일 수 있다.
            </p>}/>

            <h2>{t("Four Transfer Functions", "네 개의 transfer function")}</h2>
            <T en={<p>
                The pages on <Link to={to("/algo/margins")}>margins</Link> and <Link to={to("/algo/loop-shaping")}>loop shaping</Link> work with L = PC and the two functions S and <M x="\mathcal{T}"/>. They do not describe the loop completely, because a disturbance and the input signal enter at other places than the reference. With a disturbance d at the plant input and measurement noise n,
            </p>} ko={<p>
                <Link to={to("/algo/margins")}>Margin</Link>과 <Link to={to("/algo/loop-shaping")}>loop shaping</Link> 페이지에서는 L = PC와 두 함수 S, <M x="\mathcal{T}"/>를 사용했다. 그러나 disturbance와 plant 입력은 reference와 다른 위치에 있으므로 이 둘만으로는 loop를 완전히 나타낼 수 없다. Plant 입력에 작용하는 disturbance를 d, measurement noise를 n이라고 하면 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} u &= C\,(r - y - n), \qquad y = P\,(u + d) \\ e = r - y &= S\,r - PS\,d + \mathcal{T}\,n \\ u &= CS\,r - \mathcal{T}\,d - CS\,n \end{aligned} \qquad S = \frac{1}{1 + PC}, \;\; \mathcal{T} = \frac{PC}{1 + PC}" terms={[
                ["r, y, u", t("reference, output and controller output", "reference, 출력, 제어기의 출력")], ["d, n", t("new term: disturbance at the plant input and measurement noise", "새로 추가된 항. Plant 입력에 작용하는 disturbance와 measurement noise")], ["P, C", t("transfer functions of plant and controller", "plant와 제어기의 transfer function")],
                ["S, \\mathcal{T}", t("sensitivity and complementary sensitivity", "sensitivity와 complementary sensitivity")], ["PS", t("new term: load sensitivity, the error per unit of the input disturbance", "새로 추가된 항. Load sensitivity. 입력 disturbance 1에 대한 오차")], ["CS", t("new term: noise sensitivity, the input per unit of noise or reference", "새로 추가된 항. Noise sensitivity. Noise나 reference 1에 대한 입력")],
            ]}/>
            <Definition title="internal stability">
                <T en={<p>The feedback loop is internally stable if S, <M x="\mathcal{T}"/>, PS and CS are all stable. Then every bounded r, d and n produces bounded signals everywhere in the loop.</p>}
                   ko={<p>S, <M x="\mathcal{T}"/>, PS, CS가 모두 안정하면 feedback loop가 internally stable하다고 한다. 이때 유계인 r, d, n에 대해 loop 안의 모든 신호가 유계이다.</p>}/>
            </Definition>
            <Theorem title={t("one polynomial decides", "하나의 다항식으로 판정한다")}>
                <T en={<p>Let P = N<sub>P</sub>/D<sub>P</sub> and C = N<sub>C</sub>/D<sub>C</sub> be fractions of polynomials without common zeros. The loop is internally stable if and only if all zeros of χ = D<sub>P</sub>D<sub>C</sub> + N<sub>P</sub>N<sub>C</sub> have negative real part.</p>}
                   ko={<p>P = N<sub>P</sub>/D<sub>P</sub>, C = N<sub>C</sub>/D<sub>C</sub>의 분자와 분모가 각각 공통 zero가 없는 다항식이라고 하자. Loop가 internally stable할 필요충분조건은 χ = D<sub>P</sub>D<sub>C</sub> + N<sub>P</sub>N<sub>C</sub>의 모든 zero의 실수부가 음수인 것이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The four functions S, <M x="\mathcal{T}"/>, PS, CS have the numerators D<sub>P</sub>D<sub>C</sub>, N<sub>P</sub>N<sub>C</sub>, N<sub>P</sub>D<sub>C</sub>, D<sub>P</sub>N<sub>C</sub> over the common denominator χ, so all their poles are zeros of χ. Conversely, let χ(s₀) = 0 and suppose that none of the four has a pole at s₀. Then all four numerators vanish at s₀. From D<sub>P</sub>D<sub>C</sub> = N<sub>P</sub>D<sub>C</sub> = 0 and because N<sub>P</sub>, D<sub>P</sub> have no
                    common zero, D<sub>C</sub>(s₀) = 0. From D<sub>P</sub>N<sub>C</sub> = N<sub>P</sub>N<sub>C</sub> = 0 in the same way N<sub>C</sub>(s₀) = 0. This contradicts the assumption on C. Every zero of χ is therefore a pole of at least one of the four functions. ∎
                </p>} ko={<p>
                    네 함수 S, <M x="\mathcal{T}"/>, PS, CS는 분모가 모두 χ이고 분자가 차례로 D<sub>P</sub>D<sub>C</sub>, N<sub>P</sub>N<sub>C</sub>, N<sub>P</sub>D<sub>C</sub>, D<sub>P</sub>N<sub>C</sub>이다. 따라서 이들의 pole은 모두 χ의 zero이다. 역으로 χ(s₀) = 0인데 네 함수 중 어느 것도 s₀에 pole이 없다고 하자. 그러면 네 분자가 모두 s₀에서 0이다. D<sub>P</sub>D<sub>C</sub> = N<sub>P</sub>D<sub>C</sub> = 0이고
                    N<sub>P</sub>와 D<sub>P</sub>에는 공통 zero가 없으므로 D<sub>C</sub>(s₀) = 0이다. 마찬가지로 D<sub>P</sub>N<sub>C</sub> = N<sub>P</sub>N<sub>C</sub> = 0에서 N<sub>C</sub>(s₀) = 0이다. 이는 C에 대한 가정과 모순이다. 그러므로 χ의 모든 zero는 네 함수 중 적어도 하나의 pole이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("cancellation of an unstable pole", "불안정한 pole의 상쇄")}>
                <T en={<p>
                    P = 1/(s − 1) and C = (s − 1)/(s + 1) give L = 1/(s + 1), S = (s + 1)/(s + 2) and <M x="\mathcal{T}"/> = 1/(s + 2), all stable. But χ = (s − 1)(s + 1) + (s − 1) = (s − 1)(s + 2), and PS = (s + 1)/((s − 1)(s + 2)) is unstable. The reference is followed correctly, while an arbitrarily small force at the plant input makes y grow like e<sup>t</sup>. An unstable pole of the plant must therefore not be canceled by the controller. The same
                    holds for a zero in the right half-plane.
                </p>} ko={<p>
                    P = 1/(s − 1), C = (s − 1)/(s + 1)이면 L = 1/(s + 1), S = (s + 1)/(s + 2), <M x="\mathcal{T}"/> = 1/(s + 2)로 모두 안정하다. 그러나 χ = (s − 1)(s + 1) + (s − 1) = (s − 1)(s + 2)이고 PS = (s + 1)/((s − 1)(s + 2))는 불안정하다. Reference는 정상적으로 추종하지만, plant 입력에 아주 작은 힘만 작용해도 y가 e<sup>t</sup>으로 커진다. 따라서 plant의 불안정한 pole을
                    제어기의 zero로 상쇄해서는 안 된다. Right half-plane에 있는 zero도 마찬가지이다.
                </p>}/>
            </Example>

            <h2>{t("Two Degrees of Freedom", "Two degrees of freedom")}</h2>
            <T en={<p>
                With u = C(r − y) the response to the reference and the response to disturbances are both fixed by C. A controller with two degrees of freedom processes r and y separately. A common form consists of a reference model, a feedforward path and feedback on the difference to the model:
            </p>} ko={<p>
                u = C(r − y)에서는 reference에 대한 응답과 disturbance에 대한 응답이 모두 C 하나로 정해진다. Two-degree-of-freedom 제어기는 r과 y를 따로 처리한다. 흔히 쓰는 구조는 reference model, feedforward 경로, 그리고 reference model의 출력과 y의 차이에 대한 feedback으로 이루어진다.
            </p>}/>
            <Equation x="u = \hat P^{-1} M\, r + C\,(M r - y) \quad\Rightarrow\quad y - M r = S\,\frac{P - \hat P}{\hat P}\, M r + PS\, d" terms={[
                ["M", t("new term: reference model, the wanted response from r to y", "새로 추가된 항. Reference model. r에서 y로 가는 원하는 응답")], ["\\hat P", t("new term: model of the plant used by the controller", "새로 추가된 항. 제어기가 사용하는 plant의 모델")], ["P, C, S", t("actual plant, feedback controller, sensitivity", "실제 plant, feedback 제어기, sensitivity")], ["r, y, u, d", t("reference, output, input, input disturbance", "reference, 출력, 입력, 입력 disturbance")],
            ]}/>
            <Proof title={t("tracking error", "추종 오차")}>
                <T en={<p>
                    Insert u into y = P(u + d): <M x="(1 + PC)\,y = P\hat P^{-1} M r + PC\, M r + P d"/>. Subtract <M x="(1 + PC)\, M r"/> on both sides, which leaves <M x="(P\hat P^{-1} - 1) M r + P d"/> on the right, and multiply by S. ∎
                </p>} ko={<p>
                    u를 y = P(u + d)에 대입하면 <M x="(1 + PC)\,y = P\hat P^{-1} M r + PC\, M r + P d"/>이다. 양변에서 <M x="(1 + PC)\, M r"/>을 빼면 우변에 <M x="(P\hat P^{-1} - 1) M r + P d"/>가 남는다. 여기에 S를 곱한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Without feedforward, u = C(Mr − y), the first term is −S·Mr. Feedforward thus multiplies the tracking error at each frequency by the relative model error, and it helps wherever that error is below 100%. If the actual mass of a vehicle is 1.2 kg and the model says 1 kg, the factor is 1/1.2 − 1 = −0.17. Feedforward does not change S,{" "}
                <M x="\mathcal{T}"/>, PS or CS. It cannot make a stable loop unstable, and it cannot reject a disturbance.
            </p>} ko={<p>
                Feedforward가 없는 u = C(Mr − y)에서는 첫째 항이 −S·Mr이다. 즉 feedforward는 각 주파수에서 추종 오차에 상대적인 모델 오차를 곱한 만큼만 남긴다. 모델 오차가 100%보다 작은 주파수에서는 도움이 된다. 기체의 실제 질량이 1.2 kg인데 모델이 1 kg이면 이 배수는 1/1.2 − 1 = −0.17이다. Feedforward는 S, <M x="\mathcal{T}"/>,
                PS, CS를 바꾸지 않는다. 그래서 안정한 loop를 불안정하게 만들지 않지만, disturbance를 제거하지도 못한다.
            </p>}/>

            <h2>{t("Limits of Model Inversion", "Model inversion의 한계")}</h2>
            <T en={<p>
                The feedforward path <M x="\hat P^{-1}M"/> has to be stable and proper, that is, computable without derivatives of r. Three properties of the plant restrict M:
            </p>} ko={<p>
                Feedforward 경로 <M x="\hat P^{-1}M"/>은 안정하고 proper해야 한다. Proper하다는 것은 r을 미분하지 않고 계산할 수 있다는 뜻이다. Plant의 세 가지 성질이 M을 제한한다.
            </p>}/>
            <T en={<ul>
                <li><b>Relative degree.</b> The number of poles of M must exceed the number of its zeros at least by as much as in P. For P = 1/(ms²(τs + 1)) at least third order is required, for example M = 1/(s/a + 1)³. Then <M x="P^{-1}M = m a^3 s^2(\tau s + 1)/(s + a)^3"/>, whose value for s → ∞ is mτa³. This is the thrust demanded at the instant of a 1 m step: 6.25 N for a = 5 rad/s and 50 N for a = 10 rad/s with m = 1 kg and τ = 0.05 s. The limits of the actuator bound a.</li>
                <li><b>Delay.</b> The inverse of e<sup>−sT</sup> needs the reference T seconds ahead. If r(t + T) is known, as on a planned trajectory, it can be used. Otherwise M must contain e<sup>−sT</sup>.</li>
                <li><b>Zeros in the right half-plane.</b> If P(z) = 0 with z &gt; 0, then P<sup>−1</sup> has an unstable pole at z. It must be canceled in M, which requires M(z) = 0.</li>
            </ul>} ko={<ul>
                <li><b>Relative degree.</b> M의 pole 수와 zero 수의 차이는 P의 그것보다 작을 수 없다. P = 1/(ms²(τs + 1))이면 3차 이상이어야 하며, 예를 들어 M = 1/(s/a + 1)³로 둔다. 이때 <M x="P^{-1}M = m a^3 s^2(\tau s + 1)/(s + a)^3"/>이고 s → ∞에서의 값은 mτa³이다. 이 값은 1 m step이 들어오는 순간 요구되는 thrust로, m = 1 kg, τ = 0.05 s일 때 a = 5 rad/s이면 6.25 N, a = 10 rad/s이면 50 N이다. 따라서 actuator의 한계가 a의 상한을 정한다.</li>
                <li><b>Delay.</b> e<sup>−sT</sup>의 역을 계산하려면 T초 뒤의 reference가 필요하다. 계획된 trajectory처럼 r(t + T)를 알면 사용할 수 있고, 모르면 M에 e<sup>−sT</sup>이 들어 있어야 한다.</li>
                <li><b>Right half-plane의 zero.</b> z &gt; 0에서 P(z) = 0이면 P<sup>−1</sup>에는 z에 불안정한 pole이 있다. 이를 M에서 상쇄해야 하므로 M(z) = 0이어야 한다.</li>
            </ul>}/>
            <T en={<p>
                The last restriction does not depend on the structure of the controller, and its cost can be computed. The <Link to={to("/algo/poles")}>page on poles</Link> shows that such a zero causes an undershoot. The following bound applies to the error itself.
            </p>} ko={<p>
                마지막 제한은 제어기의 구조와 관계없이 성립하며, 그로 인한 손실도 계산할 수 있다. 이런 zero가 undershoot를 일으킨다는 것은 <Link to={to("/algo/poles")}>pole 페이지</Link>에서 보였다. 다음은 오차 자체에 대한 하한이다.
            </p>}/>
            <Theorem title="Qiu, Davison, 1993">
                <T en={<p>Let the plant have a zero z &gt; 0 and let the closed loop be internally stable, start at rest and follow a unit step without steady-state error. Then every controller, also with feedforward, satisfies</p>}
                   ko={<p>Plant에 zero z &gt; 0이 있고, closed loop는 internally stable하며 정지 상태에서 시작하여 단위 step을 steady-state error 없이 따라간다고 하자. 그러면 feedforward를 포함한 모든 제어기에서 다음이 성립한다.</p>}/>
                <Equation x="\int_0^\infty e(t)\, e^{-zt}\, dt = \frac{1}{z}, \qquad \int_0^\infty e(t)^2\, dt \;\ge\; \frac{2}{z}" terms={[
                    ["e", t("tracking error 1 − y for the unit step", "단위 step에 대한 추종 오차 1 − y")], ["z", t("real zero of the plant in the right half-plane in rad/s", "right half-plane에 있는 plant의 실수 zero(rad/s)")], ["t", t("time", "시간")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>Internal stability makes the Laplace transform of u finite at s = z, because z is to the right of all poles of the loop. Hence Y(z) = P(z)U(z) = 0.</li>
                    <li>E(z) = 1/z − Y(z) = 1/z. By the definition of the Laplace transform this is the first equation.</li>
                    <li>The Cauchy–Schwarz inequality gives <M x="\frac{1}{z^2} = \Big(\int e\, e^{-zt} dt\Big)^2 \le \int e^2 dt \int e^{-2zt} dt = \frac{1}{2z}\int e^2 dt"/>, which is the second. Equality holds for e proportional to e<sup>−zt</sup>. The first equation then requires e = 2e<sup>−zt</sup>, which belongs to M = (z − s)/(z + s). ∎</li>
                </ol>} ko={<ol>
                    <li>Loop가 internally stable하고 z는 loop의 모든 pole보다 오른쪽에 있으므로 u의 Laplace transform은 s = z에서 유한하다. 따라서 Y(z) = P(z)U(z) = 0이다.</li>
                    <li>E(z) = 1/z − Y(z) = 1/z이다. Laplace transform의 정의에 의해 이것이 첫째 식이다.</li>
                    <li>Cauchy–Schwarz 부등식에서 <M x="\frac{1}{z^2} = \Big(\int e\, e^{-zt} dt\Big)^2 \le \int e^2 dt \int e^{-2zt} dt = \frac{1}{2z}\int e^2 dt"/>이므로 둘째 식을 얻는다. 등호는 e가 e<sup>−zt</sup>에 비례할 때 성립하고, 첫째 식을 만족하려면 e = 2e<sup>−zt</sup>여야 한다. 이는 M = (z − s)/(z + s)에 해당한다. ∎</li>
                </ol>}/>
            </Proof>
            <Example title={t("a tool below the center of mass", "무게중심 아래에 달린 tool")}>
                <T en={<p>
                    Near hover a multirotor accelerates sideways by <M x="\ddot x = g\theta"/>, and the motors set the angular acceleration <M x="\ddot\theta = \alpha"/>. A tool mounted h = 0.3 m below the center of mass has the position x − hθ, so its transfer function from α is (g/s² − h)/s² = (g − hs²)/s⁴, with the zeros <M x="\pm\sqrt{g/h} = \pm 5.72"/> rad/s. The tool first moves backwards because the vehicle rotates about its center of mass.
                    For a step of 1 m the integral of the squared error is at least 2/5.72 = 0.35 m²s, however strong the motors are. For the center of mass, h = 0, the zero and the bound disappear.
                </p>} ko={<p>
                    Hover 근처에서 multirotor의 수평 가속도는 <M x="\ddot x = g\theta"/>이고, 모터는 각가속도 <M x="\ddot\theta = \alpha"/>를 만든다. 무게중심에서 h = 0.3 m 아래에 달린 tool의 위치는 x − hθ이므로 α에서 이 위치로 가는 transfer function은 (g/s² − h)/s² = (g − hs²)/s⁴이고, zero는 <M x="\pm\sqrt{g/h} = \pm 5.72"/> rad/s이다. 기체가 무게중심을 중심으로 회전하므로 tool은 처음에
                    반대 방향으로 움직인다. 1 m step에서 오차 제곱의 적분은 모터가 아무리 강해도 2/5.72 = 0.35 m²s보다 작을 수 없다. 무게중심 자체를 제어하면, 즉 h = 0이면 zero도 하한도 없다.
                </p>}/>
            </Example>

            <h2>{t("Internal Model Principle", "Internal model principle")}</h2>
            <T en={<p>
                Feedforward leaves an error if the model is wrong or a disturbance acts. The <Link to={to("/algo/pid")}>integral term</Link> removes the error for constant signals. The following theorem contains this fact and extends it to sinusoids, such as the reference of a periodic path or the force of an unbalanced rotor.
            </p>} ko={<p>
                모델이 틀리거나 disturbance가 있으면 feedforward만으로는 오차가 남는다. 일정한 신호에 대해서는 <Link to={to("/algo/pid")}>integral 항</Link>이 오차를 없앤다. 다음 정리는 이 사실을 포함하며, 주기적인 경로의 reference나 불균형한 rotor가 만드는 힘과 같은 sinusoid로 확장한다.
            </p>}/>
            <Theorem title={t("internal model, single input and output", "internal model, 입력과 출력이 하나인 경우")}>
                <T en={<p>
                    Let the loop be internally stable and let the signal be constant, s₀ = 0, or a sinusoid of frequency ω₀ with any amplitude and phase, s₀ = ±jω₀. The error tends to zero for the reference r if and only if P or C has a pole at s₀. If P(s₀) ≠ 0, it tends to zero for the input disturbance d if and only if C has a pole at s₀. In the second case the
                    error also tends to zero for every other plant with P(s₀) ≠ 0 for which the loop stays internally stable.
                </p>} ko={<p>
                    Loop가 internally stable하고, 신호는 상수(s₀ = 0)이거나 주파수가 ω₀이고 진폭과 phase가 임의인 sinusoid(s₀ = ±jω₀)라고 하자. Reference r에 대한 오차가 0으로 수렴할 필요충분조건은 P나 C가 s₀에 pole을 갖는 것이다. P(s₀) ≠ 0일 때 입력 disturbance d에 대한 오차가 0으로 수렴할 필요충분조건은 C가 s₀에 pole을 갖는 것이다. 뒤의 경우에는
                    P(s₀) ≠ 0이고 loop가 internally stable하게 유지되는 다른 모든 plant에서도 오차가 0으로 수렴한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>The error is E = G·R with G = S, or E = −G·D with G = PS, and G is stable. The transform of the signal is a/s for a constant and (as + b)/(s² + ω₀²) for a sinusoid.</li>
                    <li><b>Constant.</b> In the partial fraction expansion of G(s)a/s the pole at zero has the residue G(0)a. All other terms belong to poles of G and decay, so e(t) → G(0)a. This is zero for every a if and only if G(0) = 0.</li>
                    <li><b>Sinusoid.</b> The poles ±jω₀ have the residues G(±jω₀)(±jω₀a + b)/(±2jω₀). As on the <Link to={to("/algo/loop-shaping")}>loop shaping page</Link> the remaining oscillation has the amplitude of the signal times |G(jω₀)|. It vanishes for every amplitude and phase if and only if G(jω₀) = 0.</li>
                    <li>With the polynomials of the first theorem, S = D<sub>P</sub>D<sub>C</sub>/χ and PS = N<sub>P</sub>D<sub>C</sub>/χ, where χ(s₀) ≠ 0. S(s₀) = 0 is equivalent to D<sub>P</sub>(s₀) = 0 or D<sub>C</sub>(s₀) = 0. Since N<sub>P</sub>(s₀) ≠ 0, PS(s₀) = 0 is equivalent to D<sub>C</sub>(s₀) = 0.</li>
                    <li>Another plant changes N<sub>P</sub> and χ, but not D<sub>C</sub>. The zero of PS at s₀ remains. ∎</li>
                </ol>} ko={<ol>
                    <li>오차는 G = S일 때 E = G·R, G = PS일 때 E = −G·D이고 G는 안정하다. 신호의 transform은 상수이면 a/s, sinusoid이면 (as + b)/(s² + ω₀²)이다.</li>
                    <li><b>상수.</b> G(s)a/s를 부분분수로 전개하면 0에 있는 pole의 residue는 G(0)a이다. 나머지 항은 G의 pole에 해당하므로 감쇠하고, e(t) → G(0)a이다. 이 값이 모든 a에서 0일 필요충분조건은 G(0) = 0이다.</li>
                    <li><b>Sinusoid.</b> ±jω₀에 있는 pole의 residue는 G(±jω₀)(±jω₀a + b)/(±2jω₀)이다. <Link to={to("/algo/loop-shaping")}>Loop shaping 페이지</Link>에서와 같이 남는 진동의 진폭은 신호의 진폭에 |G(jω₀)|를 곱한 값이다. 모든 진폭과 phase에서 0일 필요충분조건은 G(jω₀) = 0이다.</li>
                    <li>첫 정리의 다항식으로 쓰면 S = D<sub>P</sub>D<sub>C</sub>/χ, PS = N<sub>P</sub>D<sub>C</sub>/χ이고 χ(s₀) ≠ 0이다. S(s₀) = 0은 D<sub>P</sub>(s₀) = 0 또는 D<sub>C</sub>(s₀) = 0과 같다. N<sub>P</sub>(s₀) ≠ 0이므로 PS(s₀) = 0은 D<sub>C</sub>(s₀) = 0과 같다.</li>
                    <li>Plant가 바뀌면 N<sub>P</sub>와 χ는 바뀌지만 D<sub>C</sub>는 바뀌지 않는다. 따라서 s₀에 있는 PS의 zero도 그대로 남는다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                Francis and Wonham (1976) proved the general statement for several inputs and outputs: regulation that persists under small changes of the plant requires a copy of the dynamics that generate the signal in the feedback path. An integrator is the copy for constants, and the factor 1/(s² + ω₀²) is the copy for sinusoids of frequency ω₀.
            </p>} ko={<p>
                Francis와 Wonham(1976)은 입력과 출력이 여러 개인 일반적인 경우를 증명했다. Plant가 조금 변해도 유지되는 regulation을 얻으려면, 신호를 생성하는 dynamics의 사본이 feedback 경로 안에 있어야 한다. 상수에 대한 사본은 integrator이고, 주파수가 ω₀인 sinusoid에 대한 사본은 인수 1/(s² + ω₀²)이다.
            </p>}/>
            <Example title={t("a periodic force of known frequency", "주파수를 아는 주기적인 힘")}>
                <T en={<p>
                    The altitude plant is P = 1/(ms²(0.05s + 1)) with m = 1 kg, and the disturbance is a force of amplitude 1 N at 2 rad/s. The PD controller C = 4s + 6 leaves an oscillation of |PS(2j)| = 12.8 cm. Adding (s − 8)/(s² + 4) to C moves the closed-loop poles to −0.31 ± 2.06j, −2.06 ± 0.77j and −15.3, and the oscillation vanishes. For m = 1.3 kg the PD controller leaves 13.4 cm and the extended one still nothing. The knowledge of ω₀ is
                    essential: a force at 2.2 rad/s leaves 8.3 cm instead of 12.1 cm. The additional term has the value −2 N/m at s = 0. It lowers the static stiffness from 6 to 4 N/m, so a constant force of 1 N displaces the vehicle by 25 cm instead of 17 cm.
                </p>} ko={<p>
                    고도 제어 plant P = 1/(ms²(0.05s + 1)), m = 1 kg에 2 rad/s로 변하는 진폭 1 N의 힘이 작용한다. PD 제어기 C = 4s + 6을 쓰면 진폭이 |PS(2j)| = 12.8 cm인 진동이 남는다. C에 (s − 8)/(s² + 4)를 더하면 closed-loop pole은 −0.31 ± 2.06j, −2.06 ± 0.77j, −15.3이 되고 진동은 사라진다. m = 1.3 kg이면 PD 제어기에서는 13.4 cm가 남지만, 항을 더한 제어기에서는 여전히 남지 않는다. ω₀을
                    정확히 알아야 한다는 점이 중요하다. 힘의 주파수가 2.2 rad/s이면 12.1 cm가 8.3 cm로 줄어들 뿐이다. 추가한 항은 s = 0에서 −2 N/m이다. 그래서 static stiffness가 6 N/m에서 4 N/m로 낮아지고, 1 N의 일정한 힘에 의한 변위는 17 cm에서 25 cm로 커진다.
                </p>}/>
            </Example>

            <h2>{t("Planar Multirotor", "Planar multirotor")}</h2>
            <Equation x="\begin{aligned} m\,\ddot x &= (f_1 + f_2)\sin\theta + w \\ m\,\ddot z &= (f_1 + f_2)\cos\theta - mg \\ J\,\ddot\theta &= \ell\,(f_1 - f_2) \end{aligned}" terms={[
                ["x, z, \\theta", t("horizontal position, height and pitch. A positive pitch tilts the thrust towards positive x", "수평 위치, 높이, pitch. Pitch가 양수이면 thrust가 +x 방향으로 기운다")], ["f_1, f_2", t("thrusts of the rear and the front rotor pair, between 0 and 10 N", "뒤쪽과 앞쪽 rotor 쌍의 thrust. 0 N 이상 10 N 이하")],
                ["m, J, \\ell", t("mass 1 kg, moment of inertia 0.01 kg m², arm 0.2 m", "질량 1 kg, moment of inertia 0.01 kg m², 팔 길이 0.2 m")], ["w", t("wind force in N", "바람의 힘(N)")], ["g", t("gravitational acceleration", "중력 가속도")],
            ]}/>
            <T en={<p>
                There are two inputs for three coordinates. Near hover, <M x="\ddot x = g\theta"/>: four integrators separate the difference of the thrusts from the horizontal position. In addition each thrust follows its command with the lag τ = 0.05 s. A single controller from x to f₁ − f₂ would have to supply more than 180° of phase lead. The pitch, however, is measured as well, and a loop around it comes first.
            </p>} ko={<p>
                좌표는 세 개인데 입력은 두 개이다. Hover 근처에서 <M x="\ddot x = g\theta"/>이므로 thrust의 차이와 수평 위치 사이에는 integrator가 네 개 있다. 또한 각 thrust는 명령을 τ = 0.05 s의 lag로 따라간다. x에서 f₁ − f₂로 가는 제어기 하나만 쓴다면 180°가 넘는 phase lead가 필요하다. 그러나 pitch도 측정할 수 있으므로 먼저 pitch의 loop를 닫는다.
            </p>}/>

            <h2>{t("Cascade Control", "Cascade control")}</h2>
            <Equation x="\begin{gathered} 1 + P_2C_2 + P_1P_2C_1C_2 = (1 + P_2C_2)\,(1 + P_1C_1\,\mathcal{T}_i) \\ \mathcal{T}_i = \frac{P_2C_2}{1 + P_2C_2} = \frac{\omega_i^2}{s^2 + 2\zeta_i\omega_i s + \omega_i^2} \end{gathered}" terms={[
                ["P_2, C_2", t("new term: fast part of the plant from torque to pitch, and the inner controller", "새로 추가된 항. Torque에서 pitch로 가는 plant의 빠른 부분과 inner controller")], ["P_1, C_1", t("new term: slow part from pitch to position, and the outer controller, whose output is the pitch command", "새로 추가된 항. Pitch에서 위치로 가는 느린 부분과 outer controller. 출력은 pitch 명령이다")],
                ["\\mathcal{T}_i", t("new term: closed inner loop from the pitch command to the pitch", "새로 추가된 항. Pitch 명령에서 pitch로 가는 inner closed loop")], ["\\omega_i, \\zeta_i", t("natural frequency and damping ratio of the inner loop", "inner loop의 natural frequency와 damping ratio")],
            ]}/>
            <T en={<p>
                The factorization shows how to design the two loops one after the other. The inner loop is closed first. The outer controller then sees the plant <M x="P_1\mathcal{T}_i"/>, and for frequencies far below ω<sub>i</sub> this is P₁ alone. A disturbance torque enters inside the inner loop and is reduced by its sensitivity before it reaches the position. The price is a phase lag. At ω ≪ ω<sub>i</sub> the phase of{" "}
                <M x="\mathcal{T}_i"/> is about −2ζ<sub>i</sub>ω/ω<sub>i</sub>, the same as that of a delay of 2ζ<sub>i</sub>/ω<sub>i</sub>. The page on margins gives the permitted delay, and for this plant the limit can even be written in closed form.
            </p>} ko={<p>
                이 인수분해에서 두 loop를 차례로 설계할 수 있음을 알 수 있다. 먼저 inner loop를 닫는다. 그러면 outer controller가 보는 plant는 <M x="P_1\mathcal{T}_i"/>이고, ω<sub>i</sub>보다 훨씬 낮은 주파수에서는 P₁과 같다. Disturbance torque는 inner loop 안으로 들어오므로 위치에 영향을 주기 전에 inner loop의 sensitivity만큼 줄어든다. 그 대신 phase lag가 생긴다. ω ≪ ω<sub>i</sub>에서{" "}
                <M x="\mathcal{T}_i"/>의 phase는 약 −2ζ<sub>i</sub>ω/ω<sub>i</sub>로, 크기가 2ζ<sub>i</sub>/ω<sub>i</sub>인 delay와 같다. 허용되는 delay는 margin 페이지의 방법으로 구할 수 있으며, 이 plant에서는 한계를 closed form으로도 쓸 수 있다.
            </p>}/>
            <Theorem title={t("separation of the two loops", "두 loop의 bandwidth 비")}>
                <T en={<p>
                    Let the inner loop be <M x="\mathcal{T}_i"/> as above and let the outer loop on <M x="\ddot x = g\theta"/> be designed for <M x="s^2 + 2\zeta_o\omega_o s + \omega_o^2"/> as if the pitch followed its command at once. Without motor lag the cascade is asymptotically stable if and only if
                </p>} ko={<p>
                    Inner loop가 위의 <M x="\mathcal{T}_i"/>이고, <M x="\ddot x = g\theta"/>에 대한 outer loop는 pitch가 명령을 즉시 따른다고 가정하여 <M x="s^2 + 2\zeta_o\omega_o s + \omega_o^2"/>이 되도록 설계했다고 하자. Motor lag가 없을 때 cascade가 asymptotically stable할 필요충분조건은 다음과 같다.
                </p>}/>
                <Equation x="\frac{\omega_i}{\omega_o} \;>\; \frac{\zeta_i}{\zeta_o} + \frac{\zeta_o}{\zeta_i} \;\ge\; 2" terms={[
                    ["\\omega_o, \\zeta_o", t("new term: natural frequency and damping ratio intended for the outer loop", "새로 추가된 항. Outer loop에 의도한 natural frequency와 damping ratio")], ["\\omega_i, \\zeta_i", t("natural frequency and damping ratio of the inner loop", "inner loop의 natural frequency와 damping ratio")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The characteristic polynomial is <M x="s^2(s^2 + 2\zeta_i\omega_i s + \omega_i^2) + \omega_i^2(2\zeta_o\omega_o s + \omega_o^2)"/>. All coefficients are positive. For s⁴ + a₃s³ + a₂s² + a₁s + a₀ the <Link to={to("/algo/poles")}>Routh–Hurwitz criterion</Link> requires a₃a₂a₁ &gt; a₁² + a₃²a₀. Inserting the coefficients gives{" "}
                    <M x="4\zeta_i\zeta_o\omega_i^5\omega_o > 4\zeta_o^2\omega_o^2\omega_i^4 + 4\zeta_i^2\omega_i^4\omega_o^2"/>. Division by <M x="4\zeta_i\zeta_o\omega_i^4\omega_o^2"/> gives the condition. A sum c + 1/c with c &gt; 0 is at least 2. ∎
                </p>} ko={<p>
                    Characteristic polynomial은 <M x="s^2(s^2 + 2\zeta_i\omega_i s + \omega_i^2) + \omega_i^2(2\zeta_o\omega_o s + \omega_o^2)"/>이고 계수는 모두 양수이다. s⁴ + a₃s³ + a₂s² + a₁s + a₀에 대한 <Link to={to("/algo/poles")}>Routh–Hurwitz criterion</Link>은 a₃a₂a₁ &gt; a₁² + a₃²a₀이다. 계수를 대입하면{" "}
                    <M x="4\zeta_i\zeta_o\omega_i^5\omega_o > 4\zeta_o^2\omega_o^2\omega_i^4 + 4\zeta_i^2\omega_i^4\omega_o^2"/>이고, <M x="4\zeta_i\zeta_o\omega_i^4\omega_o^2"/>으로 나누면 정리의 조건이 된다. c &gt; 0일 때 c + 1/c는 2 이상이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                A ratio of 2 is only the limit of stability. Ratios of 5 to 10 keep the response close to the design. The ratio cannot be increased arbitrarily, because the motor lag bounds the inner loop. With the lag τ its characteristic polynomial is τs³ + s² + 2ζ<sub>i</sub>ω<sub>i</sub>s + ω<sub>i</sub>², which is stable only for ω<sub>i</sub> &lt; 2ζ<sub>i</sub>/τ. For ζ<sub>i</sub> = 0.7 and τ = 0.05 s this is 28 rad/s. The
                actuator bounds the inner loop, and the inner loop bounds the outer one.
            </p>} ko={<p>
                비 2는 안정성의 한계일 뿐이다. 응답이 설계한 것과 가까우려면 5~10 정도가 필요하다. 이 비를 마음대로 키울 수는 없다. Motor lag가 inner loop를 제한하기 때문이다. Lag τ가 있으면 inner loop의 characteristic polynomial은 τs³ + s² + 2ζ<sub>i</sub>ω<sub>i</sub>s + ω<sub>i</sub>²이고, ω<sub>i</sub> &lt; 2ζ<sub>i</sub>/τ일 때만 안정하다. ζ<sub>i</sub> = 0.7, τ = 0.05 s이면 28 rad/s이다. 즉
                actuator가 inner loop의 bandwidth를 제한하고, inner loop가 outer loop의 bandwidth를 제한한다.
            </p>}/>
            <Example title={t("phase margin with ωₒ = 2 and ωᵢ = 10 rad/s", "ωₒ = 2, ωᵢ = 10 rad/s일 때의 phase margin")}>
                <T en={<p>
                    The outer loop without the inner one is (2.8s + 4)/s². Its magnitude is 1 at about 3.1 rad/s, where the phase margin is arctan(2.8 · 3.1/4) = 65°. The inner loop acts like a delay of 2 · 0.7/10 = 0.14 s and takes 0.14 · 3.1 = 0.43 rad = 25°. The estimate of 40° agrees with the exact value of 40.4°, which includes the motor lag.
                </p>} ko={<p>
                    Inner loop를 무시한 outer loop는 (2.8s + 4)/s²이다. 크기는 약 3.1 rad/s에서 1이고, phase margin은 arctan(2.8 · 3.1/4) = 65°이다. Inner loop는 2 · 0.7/10 = 0.14 s의 delay처럼 작용하여 0.14 · 3.1 = 0.43 rad = 25°를 낮춘다. 추정값 40°는 motor lag까지 포함한 정확한 값 40.4°와 일치한다.
                </p>}/>
            </Example>

            <h3>{t("General Form: Two Time Scales", "일반적인 형태: 두 개의 time scale")}</h3>
            <T en={<p>
                The argument that the fast part can be treated as instantaneous holds for every linear system in which some states move faster by a factor 1/ε:
            </p>} ko={<p>
                빠른 부분이 즉시 따라온다고 보아도 된다는 논리는 일부 상태가 1/ε배 빠르게 움직이는 모든 선형 시스템에서 성립한다.
            </p>}/>
            <Equation x="\dot x = A_{11}x + A_{12}\eta, \qquad \varepsilon\,\dot\eta = A_{21}x + A_{22}\eta, \qquad A_0 = A_{11} - A_{12}A_{22}^{-1}A_{21}" terms={[
                ["x, \\eta", t("slow and fast states, here position and velocity, and pitch and scaled angular rate", "느린 상태와 빠른 상태. 여기서는 위치와 속도, 그리고 pitch와 scaling한 각속도")], ["\\varepsilon", t("new term: ratio of the time scales, here proportional to 1/ωᵢ", "새로 추가된 항. 두 time scale의 비. 여기서는 1/ωᵢ에 비례한다")], ["A_{11}, \\ldots, A_{22}", t("constant matrices, with A₂₂ invertible", "상수 행렬. A₂₂는 가역이다")],
                ["A_0", t("new term: reduced system, obtained by setting ε = 0 and eliminating η", "새로 추가된 항. ε = 0으로 두고 η를 소거하여 얻은 reduced system")],
            ]}/>
            <Theorem title={t("eigenvalues for ε → 0", "ε → 0일 때의 eigenvalue")}>
                <T en={<p>As ε → 0, as many eigenvalues as x has components tend to those of A₀, and the others, multiplied by ε, tend to those of A₂₂. If A₀ and A₂₂ are both Hurwitz, the complete system is asymptotically stable for all sufficiently small ε &gt; 0.</p>}
                   ko={<p>ε → 0일 때 x의 차원만큼의 eigenvalue는 A₀의 eigenvalue로 수렴하고, 나머지에 ε을 곱한 값은 A₂₂의 eigenvalue로 수렴한다. A₀과 A₂₂가 모두 Hurwitz이면, 충분히 작은 모든 ε &gt; 0에서 전체 시스템이 asymptotically stable하다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>Multiply the rows of η by ε. The eigenvalues are the zeros of <M x="\det(\varepsilon sI - A_{22}) \, \det\!\big(sI - A_{11} - A_{12}(\varepsilon sI - A_{22})^{-1}A_{21}\big)"/>, by the determinant of a block matrix.</li>
                    <li>For bounded s and ε → 0 this polynomial tends to det(−A₂₂) det(sI − A₀), coefficient by coefficient. Its bounded zeros therefore tend to the eigenvalues of A₀.</li>
                    <li>Let p = εs and multiply the rows of x by ε as well. The equation becomes the vanishing of the determinant of <M x="\begin{pmatrix} pI - \varepsilon A_{11} & -\varepsilon A_{12} \\ -A_{21} & pI - A_{22}\end{pmatrix}"/>, which tends to pⁿ det(pI − A₂₂), with n the dimension of x. The n zeros near 0 are those of step 2, and the others tend to the eigenvalues of A₂₂. ∎</li>
                </ol>} ko={<ol>
                    <li>η의 행에 ε을 곱한다. Block matrix의 determinant 공식에 의해 eigenvalue는 <M x="\det(\varepsilon sI - A_{22}) \, \det\!\big(sI - A_{11} - A_{12}(\varepsilon sI - A_{22})^{-1}A_{21}\big)"/>의 zero이다.</li>
                    <li>s가 유계이고 ε → 0이면 이 다항식의 계수는 각각 det(−A₂₂) det(sI − A₀)의 계수로 수렴한다. 따라서 유계인 zero는 A₀의 eigenvalue로 수렴한다.</li>
                    <li>p = εs로 두고 x의 행에도 ε을 곱한다. 그러면 <M x="\begin{pmatrix} pI - \varepsilon A_{11} & -\varepsilon A_{12} \\ -A_{21} & pI - A_{22}\end{pmatrix}"/>의 determinant가 0이라는 식이 되고, 이 determinant는 pⁿ det(pI − A₂₂)로 수렴한다. n은 x의 차원이다. 0 근처의 zero n개는 2에서 구한 것이고, 나머지는 A₂₂의 eigenvalue로 수렴한다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                Kokotović, Khalil and O&apos;Reilly (1999) extend the result to nonlinear systems. The theorem does not say how small ε has to be. For the multirotor the preceding theorem answers this question.
            </p>} ko={<p>
                Kokotović, Khalil, O&apos;Reilly(1999)는 이 결과를 비선형 시스템으로 확장한다. 이 정리만으로는 ε이 얼마나 작아야 하는지 알 수 없다. Multirotor에 대해서는 앞의 정리가 그 답을 준다.
            </p>}/>

            <h2>{t("Controller of the Demo", "데모의 제어기")}</h2>
            <Equation x="\begin{aligned} a &= \ddot r + K_p(r - p) + K_i\!\int\!(r - p)\,dt + K_d(\dot r - \dot p) + (0, g) \\ \theta_d &= \operatorname{atan2}(a_x, a_z), \qquad f = m\,(a_x\sin\theta + a_z\cos\theta) \\ \tau_\theta &= J\,\big(\omega_i^2(\theta_d - \theta) - 2\zeta_i\omega_i\dot\theta\big), \qquad f_{1,2} = \tfrac{f}{2} \pm \tfrac{\tau_\theta}{2\ell} \end{aligned}" terms={[
                ["p, r", t("position (x, z) and its reference", "위치 (x, z)와 reference")], ["a", t("new term: wanted acceleration, including the compensation of gravity", "새로 추가된 항. 원하는 가속도. 중력 보상을 포함한다")], ["K_p, K_i, K_d", t("gains ωₒ², 0.3ωₒ³ or 0, and 2 · 0.7 · ωₒ", "gain. 차례로 ωₒ², 0.3ωₒ³ 또는 0, 2 · 0.7 · ωₒ")],
                ["\\theta_d", t("new term: commanded pitch, limited to ±0.8 rad", "새로 추가된 항. Pitch 명령. ±0.8 rad로 제한한다")], ["f, \\tau_\\theta", t("total thrust and torque. They are distributed to the two rotor pairs", "thrust의 합과 torque. 두 rotor 쌍에 나눈다")], ["\\omega_i, \\zeta_i", t("natural frequency of the inner loop and its damping ratio 0.7", "inner loop의 natural frequency와 damping ratio 0.7")],
            ]}/>
            <T en={<p>
                The first line has two degrees of freedom: the second derivative of r is the feedforward <M x="\hat P^{-1}M r"/> of a double integrator. It assumes that the acceleration follows at once, whereas the horizontal acceleration passes through the inner loop. The relative model error is <M x="\mathcal{T}_i - 1"/>, about 2ζ<sub>i</sub>ω/ω<sub>i</sub> in size. For ω = 1.5 and ω<sub>i</sub> = 10 rad/s it is 0.21, so feedforward
                should reduce the error to about one fifth.
            </p>} ko={<p>
                첫 줄은 two-degree-of-freedom 구조이다. r의 2차 미분이 double integrator에 대한 feedforward <M x="\hat P^{-1}M r"/>에 해당한다. 이 feedforward는 가속도가 명령을 즉시 따른다고 가정하지만, 수평 가속도는 inner loop를 거쳐서 나온다. 따라서 상대적인 모델 오차는 <M x="\mathcal{T}_i - 1"/>이고 크기는 약 2ζ<sub>i</sub>ω/ω<sub>i</sub>이다. ω = 1.5, ω<sub>i</sub> = 10 rad/s이면 0.21이므로 오차가 약 1/5로 줄어들 것으로 예상된다.
            </p>}/>
            <Algorithm code={`every sample (0.005 s):
    r, r', r'' ← reference(t)
    a ← r'' + K_p (r − p) + I + K_d (r' − p') + (0, g)   # 1
    θ_d ← clip(atan2(a_x, a_z), ±θ_max)                  # 2
    if θ_d was not clipped: I ← I + K_i (r − p) h        # 3
    f ← m (a · body axis)                                # 4
    τ ← J (ω_i² (θ_d − θ) − 2 ζ_i ω_i θ')                # 5
    f_1, f_2 ← clip(f/2 ± τ/(2ℓ), 0, f_max)`} steps={[
                {en: "Outer loop: feedforward, feedback and compensation of gravity, for both coordinates.", ko: "Outer loop. 두 좌표에 대해 feedforward, feedback, 중력 보상을 더한다."},
                {en: "The limit on the pitch command protects the vehicle and is easy to state because the pitch is an explicit signal of the cascade.", ko: "Pitch 명령을 제한하여 기체를 보호한다. Cascade에서는 pitch 명령이 신호로 따로 있으므로 제한하기 쉽다."},
                {en: "The integrator stops while the command is limited. Otherwise it would wind up, as on the PID page.", ko: "명령이 제한되는 동안에는 적분을 멈춘다. 그러지 않으면 PID 페이지에서와 같이 integral windup이 생긴다."},
                {en: "The thrust is projected on the current body axis, so that the vertical acceleration is correct as long as the pitch error is small.", ko: "Thrust는 현재 몸체 축에 projection한다. 그래서 pitch 오차가 작으면 수직 가속도가 정확하다."},
                {en: "Inner loop. On a real vehicle it runs at a higher rate than the outer loop, from the gyroscope, whereas the position arrives more slowly.", ko: "Inner loop. 실제 기체에서는 gyroscope를 써서 outer loop보다 빠른 주기로 실행한다. 위치 측정값은 더 느리게 들어온다."},
            ]}/>
            <T en={<p>
                The cost per sample is a few dozen operations. The order of design matters more than the computation: inner loop first, then the outer loop, each checked with the other one closed.
            </p>} ko={<p>
                Sample마다 필요한 연산은 수십 번이다. 계산보다 설계 순서가 중요하다. Inner loop를 먼저, outer loop를 나중에 설계하고, 각각은 다른 loop를 닫은 상태에서 확인한다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><CascadeLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en="Table 1. Amplitude of the horizontal error on the periodic path (amplitude 1.5 m at 1.5 rad/s) for ωₒ = 2 rad/s, last 5 of 20 s of the nonlinear simulation. In parentheses: prediction of the linear model." ko="표 1. 주기적인 경로(진폭 1.5 m, 1.5 rad/s)에서 수평 오차의 진폭. ωₒ = 2 rad/s이고, 20 s 동안의 비선형 시뮬레이션에서 마지막 5 s의 값이다. 괄호 안은 선형 모델의 예측값이다."/></caption>
                <thead><tr><th>ω<sub>i</sub> (rad/s)</th><th>phase margin</th><th>M<sub>S</sub></th><th>{t("without feedforward (m)", "feedforward 없음 (m)")}</th><th>{t("with feedforward (m)", "feedforward 있음 (m)")}</th></tr></thead>
                <tbody>
                    <tr><th>4</th><td colSpan={4}>{t("unstable", "불안정")}</td></tr>
                    <tr><th>5</th><td>13.2°</td><td>5.21</td><td>0.911 (0.886)</td><td>0.430 (0.375)</td></tr>
                    <tr><th>6</th><td>22.5°</td><td>3.06</td><td>0.865 (0.862)</td><td>0.299 (0.303)</td></tr>
                    <tr><th>10</th><td>40.4°</td><td>1.65</td><td>0.773 (0.814)</td><td>0.184 (0.171)</td></tr>
                    <tr><th>16</th><td>49.8°</td><td>1.41</td><td>0.767 (0.787)</td><td>0.107 (0.103)</td></tr>
                    <tr><th>20</th><td>52.9°</td><td>1.58</td><td>0.767 (0.778)</td><td>0.082 (0.081)</td></tr>
                    <tr><th>26</th><td colSpan={4}>{t("unstable", "불안정")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Without feedforward a faster inner loop hardly changes the tracking error, which is determined by the outer loop. With feedforward the error is proportional to 1/ω<sub>i</sub>, as derived. At ω<sub>i</sub> = 20 rad/s M<sub>S</sub> increases again because the inner loop approaches its own limit of 28 rad/s. In steps of 0.05 rad/s the linear cascade is stable for ω<sub>i</sub> between 2.05 and 26.95 rad/s if ω<sub>o</sub> = 1, between
                4.05 and 25.95 if ω<sub>o</sub> = 2, between 8.15 and 23.85 if ω<sub>o</sub> = 4, and between 12.85 and 21.15 if ω<sub>o</sub> = 6 rad/s. The lower limit is close to 2ω<sub>o</sub>, and the interval shrinks as the outer loop becomes faster.
            </p>} ko={<p>
                Feedforward가 없으면 inner loop를 빠르게 해도 추종 오차가 거의 변하지 않는다. 이 오차는 outer loop로 정해지기 때문이다. Feedforward가 있으면 앞에서 유도한 대로 오차가 1/ω<sub>i</sub>에 비례한다. ω<sub>i</sub> = 20 rad/s에서는 inner loop가 자신의 한계 28 rad/s에 가까워지므로 M<sub>S</sub>가 다시 커진다. 0.05 rad/s 간격으로 조사하면 선형 cascade가 안정한 ω<sub>i</sub>의 범위는
                ω<sub>o</sub> = 1 rad/s일 때 2.05~26.95, ω<sub>o</sub> = 2일 때 4.05~25.95, ω<sub>o</sub> = 4일 때 8.15~23.85, ω<sub>o</sub> = 6일 때 12.85~21.15 rad/s이다. 하한은 2ω<sub>o</sub>에 가깝고, outer loop가 빠를수록 범위가 좁아진다.
            </p>}/>
            <table>
                <caption><T en="Table 2. Error 20 s after the start with the reference model M = 1/(s/3 + 1)³ and a step of 2 m, ωₒ = 2 and ωᵢ = 10 rad/s, with feedforward." ko="표 2. Reference model M = 1/(s/3 + 1)³과 2 m step을 쓰고 20 s가 지난 뒤의 오차. ωₒ = 2, ωᵢ = 10 rad/s이고 feedforward를 사용했다."/></caption>
                <thead><tr><th>{t("condition", "조건")}</th><th>{t("integral action", "integral action")}</th><th>{t("error in x (cm)", "x의 오차 (cm)")}</th><th>{t("error in z (cm)", "z의 오차 (cm)")}</th></tr></thead>
                <tbody>
                    <tr><th rowSpan={2}>{t("wind force 1 N", "바람의 힘 1 N")}</th><td>{t("no", "없음")}</td><td>−25.0</td><td>0.0</td></tr>
                    <tr><td>{t("yes", "있음")}</td><td>0.0</td><td>0.0</td></tr>
                    <tr><th rowSpan={2}>{t("actual mass 1.2 kg", "실제 질량 1.2 kg")}</th><td>{t("no", "없음")}</td><td>0.0</td><td>49.1</td></tr>
                    <tr><td>{t("yes", "있음")}</td><td>0.0</td><td>0.0</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Both errors are constant disturbances at the plant input, and the internal model principle explains the table. The two integrators of the plant do not help. Without the integral term the offsets are w/(mω<sub>o</sub>²) = 25 cm and (m − 1)g/ω<sub>o</sub>² = 0.2 · 9.81/4 = 49.1 cm.
            </p>} ko={<p>
                두 경우 모두 plant 입력에 일정한 disturbance가 작용하는 것과 같으므로, 표의 결과는 internal model principle로 설명된다. Plant에 있는 integrator 두 개는 도움이 되지 않는다. Integral 항이 없을 때의 오차는 각각 w/(mω<sub>o</sub>²) = 25 cm, (m − 1)g/ω<sub>o</sub>² = 0.2 · 9.81/4 = 49.1 cm이다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                A cascade needs a measured intermediate variable and a clear separation of the speeds. If both parts of the plant are equally fast, the ratio of the theorem cannot be reached without giving up bandwidth. When all states are measured, the cascade is a particular state feedback: the torque is a linear function of x, <M x="\dot x"/>, θ and <M x="\dot\theta"/>. <Link to={to("/algo/lqr")}>LQR</Link> chooses the four gains together and does not need the separation. In
                return the cascade has intermediate commands that can be limited, and its loops can be tuned and run at different rates. The linear analysis holds for small pitch and as long as no rotor saturates. With ω<sub>o</sub> = 4 and ω<sub>i</sub> = 16 rad/s the linear cascade has a phase margin of 34.9°, but a step of 2 m overturns the vehicle after 0.26 s. The demanded thrust saturates the rotors, and too little difference between them remains for the torque that would stop the rotation. The reference model avoids this step. The internal model principle requires the frequency of the signal to be known.
                Finally, feedforward needs derivatives of the reference, which a planner has to supply. <Link to={to("/algo/tvlqr")}>Trajectory tracking</Link> with a time-varying feedback uses the same division into a nominal input and a correction.
            </p>} ko={<p>
                Cascade를 쓰려면 중간 변수를 측정할 수 있어야 하고 두 부분의 속도가 분명히 달라야 한다. 두 부분이 비슷하게 빠르면 bandwidth를 낮추지 않고는 정리가 요구하는 비를 얻을 수 없다. 모든 상태를 측정할 수 있다면 cascade는 state feedback의 한 형태이다. Torque가 x, <M x="\dot x"/>, θ, <M x="\dot\theta"/>의 선형 함수이기 때문이다. <Link to={to("/algo/lqr")}>LQR</Link>은 네 gain을 한꺼번에 정하므로 속도의 차이가
                필요 없다. 대신 cascade에는 제한을 걸 수 있는 중간 명령이 있고, loop마다 따로 tuning하고 다른 주기로 실행할 수 있다. 선형 분석은 pitch가 작고 rotor가 saturation에 이르지 않을 때 유효하다. ω<sub>o</sub> = 4, ω<sub>i</sub> = 16 rad/s이면 선형 cascade의 phase margin은 34.9°이지만, 2 m step이 들어오면 기체는 0.26 s 만에 뒤집힌다. 요구되는 thrust가 커서 rotor가 saturation에 이르고, 회전을 멈출 torque를 만들 만큼 앞뒤 thrust에 차이를 둘 수 없기 때문이다. Reference model을 쓰면 이런 step을 피할 수 있다. Internal model principle은 신호의 주파수를 안다고
                가정한다. 마지막으로 feedforward에는 reference의 미분이 필요하므로 planner가 이를 제공해야 한다. Time-varying feedback을 쓰는 <Link to={to("/algo/tvlqr")}>trajectory tracking</Link>에서도 입력을 nominal 입력과 보정값으로 나눈다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/cascade.py", code: python}, {path: "python/copt/control/plants.py", code: plants}, {path: "document/src/engine/cascade.ts", code: typescript}]}/>
            <References works={["internalmodel", "servo", "mahony", "perturbation", "skogestad", "murray"]}/>
        </>
    )
}

export default Cascade
