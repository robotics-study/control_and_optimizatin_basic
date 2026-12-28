import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import UncertaintyLab from "../views/UncertaintyLab"
import python from "../../../python/copt/control/uncertainty.py?raw"
import typescript from "../engine/uncertainty.ts?raw"

const Uncertainty = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A multirotor carries payloads of different mass, and the lag of its motors changes with the battery voltage. One controller has to work for all of these plants. The <Link to={to("/algo/margins")}>stability margins</Link> answer the question for a change of the gain alone or of the delay alone. This page describes a whole set of plants by a nominal model and a bound on the error at each frequency.
                It derives conditions under which stability and performance hold for every plant of the set, and shows by how much such conditions can be too strict.
            </p>} ko={<p>
                Multirotor는 질량이 다른 payload를 싣고, 모터의 lag는 배터리 전압에 따라 변한다. 이 모든 plant에서 하나의 제어기가 작동해야 한다. <Link to={to("/algo/margins")}>Stability margin</Link>은 gain만 변하거나 delay만 변하는 경우에 답을 준다. 이 페이지에서는 plant의 집합 전체를 nominal model과 주파수별 오차의 bound로 나타낸다.
                그리고 집합에 속한 모든 plant에서 안정성과 성능이 성립할 조건을 유도하고, 이런 조건이 필요 이상으로 엄격해지는 정도를 보인다.
            </p>}/>

            <h2>{t("Uncertainty as a Bounded Transfer Function", "크기가 제한된 transfer function으로 나타낸 불확실성")}</h2>
            <Definition title="H∞ norm">
                <T en={<p>
                    For a stable transfer function G, ‖G‖<sub>∞</sub> = sup<sub>ω</sub> |G(jω)|, the highest point of the magnitude plot. By Parseval&apos;s theorem ∫|Gu|² ≤ ‖G‖<sub>∞</sub>² ∫|u|², so it is also the largest factor by which G can amplify the energy of a signal, called its L₂ gain.
                </p>} ko={<p>
                    안정한 transfer function G에 대해 ‖G‖<sub>∞</sub> = sup<sub>ω</sub> |G(jω)|로 정의한다. Magnitude plot의 가장 높은 점이다. Parseval의 정리에 의해 ∫|Gu|² ≤ ‖G‖<sub>∞</sub>² ∫|u|²이므로, G가 신호의 energy를 키울 수 있는 최대 배율이기도 하다. 이를 L₂ gain이라고 한다.
                </p>}/>
            </Definition>
            <Equation x="\begin{aligned} \text{multiplicative:} \quad & P = P_0\,(1 + W_m\,\Delta) \\ \text{additive:} \quad & P = P_0 + W_a\,\Delta \end{aligned} \qquad \Delta \text{ stable}, \;\; \lVert\Delta\rVert_\infty \le 1" terms={[
                ["P_0, P", t("nominal plant and actual plant, with the same poles in the closed right half-plane", "nominal plant와 실제 plant. Closed right half-plane의 pole이 서로 같다")], ["\\Delta", t("new term: unknown stable transfer function of size at most one", "새로 추가된 항. 크기가 1 이하인 미지의 안정한 transfer function")],
                ["W_m", t("new term: stable weight, |Wₘ(jω)| is the largest relative error at ω", "새로 추가된 항. 안정한 가중치. |Wₘ(jω)|는 ω에서 상대 오차의 최댓값이다")], ["W_a", t("new term: weight for the absolute error", "새로 추가된 항. 절대 오차에 대한 가중치")],
            ]}/>
            <T en={<p>
                With W<sub>a</sub> = W<sub>m</sub>P₀ both forms describe the same set of frequency responses. The phase of Δ is arbitrary. At each frequency the set of values P(jω) is a disc with the center P₀(jω) and the radius |W<sub>m</sub>P₀|. The model thus states how large the error is, but not where it comes from. This suits effects that are not modeled in detail, such as flexible modes and
                actuator dynamics.
            </p>} ko={<p>
                W<sub>a</sub> = W<sub>m</sub>P₀이면 두 식은 같은 frequency response의 집합을 나타낸다. Δ의 phase는 임의이다. 각 주파수에서 P(jω)의 집합은 중심이 P₀(jω)이고 반지름이 |W<sub>m</sub>P₀|인 disc이다. 즉 이 모델은 오차의 크기만 나타내고 원인은 나타내지 않는다. Flexible mode나 actuator dynamics처럼 자세히 모델링하지 않은 효과를 나타내기에 알맞다.
            </p>}/>

            <h3>{t("Weight for the Altitude Plants", "고도 제어 plant의 가중치")}</h3>
            <T en={<p>
                Let the mass m and the motor lag τ be uncertain. The nominal values are m₀ = 1 kg and τ₀ = 0.05 s, and κ = m₀/m is the gain relative to the nominal one. Then
            </p>} ko={<p>
                질량 m과 motor lag τ가 불확실하다고 하자. Nominal 값은 m₀ = 1 kg, τ₀ = 0.05 s이고, κ = m₀/m은 nominal에 대한 상대적인 gain이다. 그러면 다음과 같다.
            </p>}/>
            <Equation x="P = \frac{1}{m s^2(\tau s + 1)}, \qquad \frac{P}{P_0} - 1 = \kappa\,\frac{\tau_0 s + 1}{\tau s + 1} - 1 \;\to\; \begin{cases} \kappa - 1 & (s \to 0) \\ \kappa\tau_0/\tau - 1 & (s \to \infty) \end{cases}" terms={[
                ["m, \\tau", t("actual mass and motor lag", "실제 질량과 motor lag")], ["\\tau_0", t("nominal motor lag 0.05 s", "nominal motor lag 0.05 s")], ["\\kappa", t("new term: gain ratio m₀/m", "새로 추가된 항. Gain의 비 m₀/m")], ["P/P_0 - 1", t("relative error of the nominal plant", "nominal plant의 상대 오차")],
            ]}/>
            <Theorem title={t("best nominal gain", "가장 좋은 nominal gain")}>
                <T en={<p>For gains between κ<sub>min</sub> and κ<sub>max</sub> the largest relative error is smallest if the nominal gain is the mean (κ<sub>min</sub> + κ<sub>max</sub>)/2. It is then (κ<sub>max</sub> − κ<sub>min</sub>)/(κ<sub>max</sub> + κ<sub>min</sub>) &lt; 1.</p>}
                   ko={<p>Gain이 κ<sub>min</sub>과 κ<sub>max</sub> 사이에 있을 때, nominal gain을 평균 (κ<sub>min</sub> + κ<sub>max</sub>)/2로 정하면 상대 오차의 최댓값이 가장 작다. 그 값은 (κ<sub>max</sub> − κ<sub>min</sub>)/(κ<sub>max</sub> + κ<sub>min</sub>) &lt; 1이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>For the nominal gain c the largest error is the larger of κ<sub>max</sub>/c − 1, which decreases with c, and 1 − κ<sub>min</sub>/c, which increases. The maximum is smallest where both are equal, at c = (κ<sub>min</sub> + κ<sub>max</sub>)/2. ∎</p>}
                   ko={<p>Nominal gain이 c이면 오차의 최댓값은 c에 대해 감소하는 κ<sub>max</sub>/c − 1과 증가하는 1 − κ<sub>min</sub>/c 중 큰 값이다. 둘이 같아지는 c = (κ<sub>min</sub> + κ<sub>max</sub>)/2에서 이 최댓값이 가장 작다. ∎</p>}/>
            </Proof>
            <Example title={t("a first-order weight", "1차 가중치")}>
                <T en={<p>
                    Let 0.7 ≤ κ ≤ 1.3, that is 0.77 kg ≤ m ≤ 1.43 kg, and 0.02 s ≤ τ ≤ 0.1 s. The nominal gain 1 is the mean. The largest error is 0.3 at low frequency and 1.3 · 0.05/0.02 − 1 = 2.25 at high frequency. In between it is computed on a grid of plants: 0.31 at 1 rad/s, 0.40 at 5, 0.53 at 10 and 0.88 at 20 rad/s. The weight W<sub>m</sub> = (s/15 + 0.3)/(s/34.5 + 1) starts at 0.3, ends at 2.3 and lies above
                    all these values. Above about 20 rad/s the relative error exceeds 100% and the model says nothing about the phase of the plant.
                </p>} ko={<p>
                    0.7 ≤ κ ≤ 1.3, 즉 0.77 kg ≤ m ≤ 1.43 kg이고 0.02 s ≤ τ ≤ 0.1 s라고 하자. Nominal gain 1은 평균이다. 오차의 최댓값은 낮은 주파수에서 0.3, 높은 주파수에서 1.3 · 0.05/0.02 − 1 = 2.25이다. 그 사이의 값은 plant의 격자에서 계산하며, 1 rad/s에서 0.31, 5에서 0.40, 10에서 0.53, 20 rad/s에서 0.88이다. 가중치 W<sub>m</sub> = (s/15 + 0.3)/(s/34.5 + 1)은 0.3에서 시작하여
                    2.3으로 끝나며 이 값들보다 항상 크다. 20 rad/s 남짓보다 높은 주파수에서는 상대 오차가 100%를 넘으므로 모델로 plant의 phase를 알 수 없다.
                </p>}/>
            </Example>

            <h2>{t("Small-Gain Theorem", "Small-gain theorem")}</h2>
            <Theorem title={t("small gain, linear time-invariant systems", "small gain, linear time-invariant system")}>
                <T en={<p>Let M be a stable, strictly proper transfer function. The feedback loop with the characteristic equation 1 + MΔ = 0 is stable for every stable Δ with ‖Δ‖<sub>∞</sub> ≤ 1 if and only if ‖M‖<sub>∞</sub> &lt; 1.</p>}
                   ko={<p>M이 안정하고 strictly proper한 transfer function이라고 하자. Characteristic equation이 1 + MΔ = 0인 feedback loop가 ‖Δ‖<sub>∞</sub> ≤ 1인 모든 안정한 Δ에 대해 안정할 필요충분조건은 ‖M‖<sub>∞</sub> &lt; 1이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li><b>Sufficiency.</b> MΔ is stable and |M(jω)Δ(jω)| ≤ ‖M‖<sub>∞</sub> &lt; 1. Its Nyquist curve stays inside the unit circle and cannot encircle −1, so 1 + MΔ has no zero in the right half-plane.</li>
                    <li><b>Necessity.</b> Let ‖M‖<sub>∞</sub> ≥ 1. Since M is continuous and tends to zero, there is a frequency ω₀ with |M(jω₀)| ≥ 1. We construct a stable Δ with ‖Δ‖<sub>∞</sub> = 1/|M(jω₀)| ≤ 1 and M(jω₀)Δ(jω₀) = −1. The loop then has a pole at jω₀.</li>
                    <li>If M(jω₀) is real, in particular for ω₀ = 0, the constant Δ = −1/M(jω₀) is sufficient.</li>
                    <li>Otherwise take <M x="\Delta(s) = \pm\frac{1}{|M(j\omega_0)|}\,\frac{a - s}{a + s}"/> with a &gt; 0. Its magnitude on the imaginary axis is constant. The phase of (a − jω₀)/(a + jω₀) is −2 arctan(ω₀/a), which takes every value between −180° and 0 as a varies. With the sign, every phase that −1/M(jω₀) can have is reached. ∎</li>
                </ol>} ko={<ol>
                    <li><b>충분성.</b> MΔ는 안정하고 |M(jω)Δ(jω)| ≤ ‖M‖<sub>∞</sub> &lt; 1이다. Nyquist 곡선이 unit circle 안에 있어 −1을 감을 수 없으므로 1 + MΔ의 zero는 right half-plane에 없다.</li>
                    <li><b>필요성.</b> ‖M‖<sub>∞</sub> ≥ 1이라고 하자. M은 연속이고 0으로 수렴하므로 |M(jω₀)| ≥ 1인 주파수 ω₀이 있다. ‖Δ‖<sub>∞</sub> = 1/|M(jω₀)| ≤ 1이고 M(jω₀)Δ(jω₀) = −1인 안정한 Δ를 만들면 loop의 pole이 jω₀에 생긴다.</li>
                    <li>M(jω₀)이 실수이면, 특히 ω₀ = 0이면 상수 Δ = −1/M(jω₀)로 충분하다.</li>
                    <li>실수가 아니면 a &gt; 0에 대해 <M x="\Delta(s) = \pm\frac{1}{|M(j\omega_0)|}\,\frac{a - s}{a + s}"/>로 둔다. 허수축에서 크기는 일정하다. (a − jω₀)/(a + jω₀)의 phase는 −2 arctan(ω₀/a)이고, a를 바꾸면 −180°와 0 사이의 모든 값을 갖는다. 부호까지 고르면 −1/M(jω₀)이 가질 수 있는 모든 phase를 얻는다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The sufficient direction holds far more generally. Zames (1966) showed for nonlinear and time-varying systems that a loop of two stable systems is stable if the product of their gains is less than one. The page on <Link to={to("/algo/iss-passivity")}>input-to-state stability</Link> derives the corresponding statement for bounds on the state. The necessary direction uses that every phase is permitted for Δ.
            </p>} ko={<p>
                충분성은 훨씬 일반적으로 성립한다. Zames(1966)는 비선형, time-varying system에 대해서도 두 안정한 system의 gain의 곱이 1보다 작으면 feedback loop가 안정함을 보였다. 상태의 bound에 대한 같은 형태의 결과는 <Link to={to("/algo/iss-passivity")}>input-to-state stability 페이지</Link>에서 유도한다. 필요성은 Δ의 phase가 임의라는 점을 이용한다.
            </p>}/>

            <h2>Robust Stability</h2>
            <T en={<p>
                For the multiplicative form with L₀ = P₀C, S₀ = 1/(1 + L₀) and <M x="\mathcal{T}_0 = L_0S_0"/>, the characteristic equation factors:
            </p>} ko={<p>
                Multiplicative form에서 L₀ = P₀C, S₀ = 1/(1 + L₀), <M x="\mathcal{T}_0 = L_0S_0"/>이라고 하면 characteristic equation은 다음과 같이 인수분해된다.
            </p>}/>
            <Equation x="1 + L_0(1 + W_m\Delta) = (1 + L_0)\,(1 + W_m\mathcal{T}_0\,\Delta)" terms={[
                ["L_0, \\mathcal{T}_0", t("nominal loop transfer function and its complementary sensitivity", "nominal loop transfer function과 complementary sensitivity")], ["W_m, \\Delta", t("weight and normalized uncertainty", "가중치와 크기가 1 이하로 정규화된 불확실성")],
            ]}/>
            <Theorem title="robust stability">
                <T en={<p>
                    Let the nominal loop be internally stable. It stays stable for every plant of the multiplicative form if and only if ‖W<sub>m</sub><M x="\mathcal{T}_0"/>‖<sub>∞</sub> &lt; 1, and for every plant of the additive form if and only if ‖W<sub>a</sub>CS₀‖<sub>∞</sub> &lt; 1.
                </p>} ko={<p>
                    Nominal loop가 internally stable하다고 하자. Multiplicative form의 모든 plant에서 loop가 안정할 필요충분조건은 ‖W<sub>m</sub><M x="\mathcal{T}_0"/>‖<sub>∞</sub> &lt; 1이고, additive form의 모든 plant에서 안정할 필요충분조건은 ‖W<sub>a</sub>CS₀‖<sub>∞</sub> &lt; 1이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Apply the small-gain theorem to M = W<sub>m</sub><M x="\mathcal{T}_0"/>. The first factor has only stable zeros. In the additive case 1 + P₀C + W<sub>a</sub>ΔC = (1 + L₀)(1 + W<sub>a</sub>CS₀Δ), so M = W<sub>a</sub>CS₀. ∎
                </p>} ko={<p>
                    M = W<sub>m</sub><M x="\mathcal{T}_0"/>에 small-gain theorem을 적용한다. 첫째 인수의 zero는 모두 안정하다. Additive form에서는 1 + P₀C + W<sub>a</sub>ΔC = (1 + L₀)(1 + W<sub>a</sub>CS₀Δ)이므로 M = W<sub>a</sub>CS₀이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Multiplying |W<sub>m</sub><M x="\mathcal{T}_0"/>| &lt; 1 by |1 + L₀| gives |W<sub>m</sub>L₀| &lt; |1 + L₀|. The left side is the radius of the disc that contains L(jω) for all plants, the right side the distance of its center from −1. The theorem states that no disc may contain the critical point. The page on margins shows the sufficient direction for a given error. Here it is also necessary, because the whole disc belongs
                to the set.
            </p>} ko={<p>
                |W<sub>m</sub><M x="\mathcal{T}_0"/>| &lt; 1의 양변에 |1 + L₀|를 곱하면 |W<sub>m</sub>L₀| &lt; |1 + L₀|이다. 좌변은 모든 plant의 L(jω)를 포함하는 disc의 반지름이고, 우변은 disc의 중심과 −1 사이의 거리이다. 즉 어떤 주파수의 disc도 critical point를 포함하지 않아야 한다. Margin 페이지에서는 주어진 오차에 대한 충분조건만 보였다. 여기서는 disc 전체가 집합에 속하므로 필요조건이기도 하다.
            </p>}/>
            <Example title={t("the smallest error that destabilizes the PD loop", "PD loop를 불안정하게 만드는 가장 작은 오차")}>
                <T en={<p>
                    For C = 4s + 6 without delay ‖<M x="\mathcal{T}_0"/>‖<sub>∞</sub> = 1.28 at 2.16 rad/s. Every relative error below 1/1.28 = 0.78 at all frequencies is tolerated. The construction of the proof gives P = P₀(1 + 0.784 (0.490 − s)/(0.490 + s)). The characteristic polynomial (0.05s³ + s²)(s + 0.490) + (4s + 6)(0.216s + 0.874) of this plant has the roots ±2.16j, −1.16 and −19.3. With an error of the same form that is 2% smaller, the loop
                    is stable.
                </p>} ko={<p>
                    C = 4s + 6이고 delay가 없으면 2.16 rad/s에서 ‖<M x="\mathcal{T}_0"/>‖<sub>∞</sub> = 1.28이다. 모든 주파수에서 상대 오차가 1/1.28 = 0.78보다 작으면 항상 안정하다. 증명의 방법으로 만든 plant는 P = P₀(1 + 0.784 (0.490 − s)/(0.490 + s))이다. 이 plant의 characteristic polynomial (0.05s³ + s²)(s + 0.490) + (4s + 6)(0.216s + 0.874)의 근은 ±2.16j, −1.16, −19.3이다. 형태가 같고 크기가 2% 작은 오차에서는 loop가 안정하다.
                </p>}/>
            </Example>

            <h2>Robust Performance</h2>
            <T en={<p>
                Stability of all plants does not imply that they all track well. As on the <Link to={to("/algo/loop-shaping")}>loop shaping page</Link>, performance is stated as |W<sub>p</sub>S| &lt; 1 with a weight that is large where the error has to be small. Here
            </p>} ko={<p>
                모든 plant에서 안정하다고 해서 모두 잘 추종하는 것은 아니다. <Link to={to("/algo/loop-shaping")}>Loop shaping 페이지</Link>에서와 같이, 오차가 작아야 하는 주파수에서 큰 가중치를 써서 성능을 |W<sub>p</sub>S| &lt; 1로 나타낸다. 여기서는 다음 가중치를 쓴다.
            </p>}/>
            <Equation x="W_p(s) = \frac{1}{2} + \frac{\omega_B}{s}, \qquad S = \frac{1}{1 + PC} = \frac{S_0}{1 + W_m\mathcal{T}_0\,\Delta}" terms={[
                ["W_p", t("new term: performance weight. It requires |S| below about ω/ω_B at low frequency and below 2 everywhere", "새로 추가된 항. 성능 가중치. 낮은 주파수에서 |S|가 약 ω/ω_B보다 작고, 모든 주파수에서 2보다 작을 것을 요구한다")], ["\\omega_B", t("new term: required bandwidth in rad/s", "새로 추가된 항. 요구하는 bandwidth(rad/s)")], ["S_0, S", t("nominal and actual sensitivity", "nominal plant와 실제 plant의 sensitivity")], ["W_m\\mathcal{T}_0\\,\\Delta", t("effect of the uncertainty, from the factorization above", "위의 인수분해에서 나온 불확실성의 영향")],
            ]}/>
            <Theorem title="robust performance">
                <T en={<p>Let the nominal loop be internally stable. The loop is stable and satisfies |W<sub>p</sub>S| &lt; 1 at all frequencies for every plant of the multiplicative form if and only if</p>}
                   ko={<p>Nominal loop가 internally stable하다고 하자. Multiplicative form의 모든 plant에서 loop가 안정하고 모든 주파수에서 |W<sub>p</sub>S| &lt; 1일 필요충분조건은 다음과 같다.</p>}/>
                <Equation x="|W_p(j\omega)\,S_0(j\omega)| + |W_m(j\omega)\,\mathcal{T}_0(j\omega)| < 1 \quad \text{for all } \omega" terms={[
                    ["W_pS_0", t("weighted nominal sensitivity", "가중한 nominal sensitivity")], ["W_m\\mathcal{T}_0", t("weighted nominal complementary sensitivity", "가중한 nominal complementary sensitivity")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li><b>Sufficiency.</b> The condition contains |W<sub>m</sub><M x="\mathcal{T}_0"/>| &lt; 1, hence robust stability. Moreover <M x="|1 + W_m\mathcal{T}_0\Delta| \ge 1 - |W_m\mathcal{T}_0|"/>, so <M x="|W_pS| \le \frac{|W_pS_0|}{1 - |W_m\mathcal{T}_0|} < 1"/>.</li>
                    <li><b>Necessity.</b> Suppose that the sum is at least 1 at ω₀. If |W<sub>m</sub><M x="\mathcal{T}_0"/>| ≥ 1 there, robust stability fails. Otherwise choose Δ as in the small-gain theorem, now with magnitude 1 and with the phase for which <M x="W_m\mathcal{T}_0\Delta = -|W_m\mathcal{T}_0|"/> at ω₀. Then equality holds in step 1 and |W<sub>p</sub>S| ≥ 1 for this plant. ∎</li>
                </ol>} ko={<ol>
                    <li><b>충분성.</b> 조건에 |W<sub>m</sub><M x="\mathcal{T}_0"/>| &lt; 1이 포함되므로 robust stability가 성립한다. 또한 <M x="|1 + W_m\mathcal{T}_0\Delta| \ge 1 - |W_m\mathcal{T}_0|"/>이므로 <M x="|W_pS| \le \frac{|W_pS_0|}{1 - |W_m\mathcal{T}_0|} < 1"/>이다.</li>
                    <li><b>필요성.</b> ω₀에서 합이 1 이상이라고 하자. 그곳에서 |W<sub>m</sub><M x="\mathcal{T}_0"/>| ≥ 1이면 robust stability가 깨진다. 그렇지 않으면 small-gain theorem에서와 같은 방법으로, 크기가 1이고 ω₀에서 <M x="W_m\mathcal{T}_0\Delta = -|W_m\mathcal{T}_0|"/>이 되는 phase를 갖는 Δ를 고른다. 이때 1의 부등식에서 등호가 성립하고 이 plant에서 |W<sub>p</sub>S| ≥ 1이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                Because S₀ + <M x="\mathcal{T}_0"/> = 1, the sum is at least min(|W<sub>p</sub>|, |W<sub>m</sub>|)(|S₀| + |<M x="\mathcal{T}_0"/>|) ≥ min(|W<sub>p</sub>|, |W<sub>m</sub>|). No controller satisfies the condition if both weights reach 1 at the same frequency. Performance can only be required where the model is known to better than 100%.
            </p>} ko={<p>
                S₀ + <M x="\mathcal{T}_0"/> = 1이므로 이 합은 min(|W<sub>p</sub>|, |W<sub>m</sub>|)(|S₀| + |<M x="\mathcal{T}_0"/>|) ≥ min(|W<sub>p</sub>|, |W<sub>m</sub>|)이다. 두 가중치가 같은 주파수에서 1 이상이면 어떤 제어기도 조건을 만족하지 못한다. 따라서 모델의 오차가 100%보다 작은 주파수에서만 성능을 요구할 수 있다.
            </p>}/>

            <h2>{t("Conservatism", "Conservatism")}</h2>
            <T en={<p>
                Both theorems are exact for the set of all Δ. The actual family is smaller. If only the mass varies, P(jω)/P₀(jω) moves on a line segment, but the model replaces the segment by the whole disc around it. The smallest destabilizing error of the example contains a phase shift that no change of mass can produce. The bound is therefore sufficient for the family, but not necessary.
            </p>} ko={<p>
                두 정리는 모든 Δ의 집합에 대해서는 정확하다. 그러나 실제 plant의 집합은 이보다 작다. 질량만 변하면 P(jω)/P₀(jω)는 선분 위에서 움직이지만, 모델은 이 선분을 둘러싼 disc 전체로 바꾸어 생각한다. 예제에서 loop를 불안정하게 만든 가장 작은 오차에는 질량의 변화로는 생길 수 없는 phase shift가 들어 있다. 따라서 이 조건은 실제 집합에 대해 충분조건이지만 필요조건은 아니다.
            </p>}/>
            <Example title={t("changes of mass alone", "질량만 변하는 경우")}>
                <T en={<p>
                    Without delay the characteristic polynomial for the mass m is 0.05ms³ + ms² + 4s + 6. By the <Link to={to("/algo/poles")}>Routh–Hurwitz criterion</Link> it is stable if m · 4 &gt; 0.05m · 6, that is K<sub>d</sub>/K<sub>p</sub> = 0.67 s &gt; τ, a condition that does not contain m. The loop is stable for every mass, whereas the norm bound allows only |κ − 1| &lt; 0.78, that is masses between 0.56 and 4.6 kg. It excludes plants with
                    m = 0.5 kg, for which the loop is in fact stable.
                </p>} ko={<p>
                    Delay가 없으면 질량 m에 대한 characteristic polynomial은 0.05ms³ + ms² + 4s + 6이다. <Link to={to("/algo/poles")}>Routh–Hurwitz criterion</Link>에 의해 m · 4 &gt; 0.05m · 6, 즉 K<sub>d</sub>/K<sub>p</sub> = 0.67 s &gt; τ이면 안정하고, 이 조건에는 m이 없다. 즉 어떤 질량에서도 안정하다. 그러나 norm으로 구한 조건은 |κ − 1| &lt; 0.78, 즉 0.56 kg보다 크고 4.6 kg보다 작은 질량만 허용한다. 그래서 실제로는 안정한
                    m = 0.5 kg의 plant도 제외된다.
                </p>}/>
            </Example>
            <table>
                <caption><T en="Table 1. Permitted change of the gain κ = m₀/m for C = 4s + 6, τ = 0.05 s and different delays. The bound is 1/‖T₀‖∞, the exact upper limit follows from the crossover. The search ends at κ = 100." ko="표 1. C = 4s + 6, τ = 0.05 s일 때 delay에 따라 허용되는 gain κ = m₀/m의 변화. Norm 조건의 값은 1/‖T₀‖∞이고, 정확한 상한은 crossover에서 구했다. 탐색은 κ = 100까지 했다."/></caption>
                <thead><tr><th>{t("delay (s)", "delay (s)")}</th><th><M x="\lVert\mathcal{T}_0\rVert_\infty"/></th><th>{t("norm bound on |κ − 1|", "|κ − 1|에 대한 norm 조건")}</th><th>{t("exact upper limit of κ", "κ의 정확한 상한")}</th></tr></thead>
                <tbody>
                    <tr><th>0</th><td>1.28</td><td>0.78</td><td>{t("none up to 100", "100까지 한계 없음")}</td></tr>
                    <tr><th>0.05</th><td>1.39</td><td>0.72</td><td>5.12</td></tr>
                    <tr><th>0.10</th><td>1.69</td><td>0.59</td><td>2.65</td></tr>
                    <tr><th>0.15</th><td>2.64</td><td>0.38</td><td>1.76</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The difference is large for a well damped loop and shrinks as the loop approaches its limit, since the worst phase of Δ then differs less from that of a pure gain change. In general several uncertain parameters and unmodeled dynamics act at different places of the loop. They are collected in a block-diagonal matrix Δ. The structured singular value μ of Doyle (1982) is the reciprocal of the size of the smallest such matrix that makes the loop singular at a given frequency, and
                μ &lt; 1 replaces the condition on the norm. The condition for robust performance above is the case of two blocks, one for the plant and one for the performance requirement. In general μ can only be bounded from above and below.
            </p>} ko={<p>
                Damping이 충분한 loop에서는 차이가 크고, loop가 안정성의 한계에 가까워질수록 차이가 줄어든다. 가장 나쁜 Δ의 phase가 순수한 gain 변화의 phase와 비슷해지기 때문이다. 일반적으로는 여러 개의 불확실한 parameter와 모델링하지 않은 dynamics가 loop의 서로 다른 위치에서 작용한다. 이들을 block-diagonal 행렬 Δ로 모은다. Doyle(1982)의 structured singular value μ는 주어진 주파수에서 loop를 singular하게 만드는 이런 행렬 중 가장 작은 것의 크기의 역수이며,
                norm 조건 대신 μ &lt; 1을 쓴다. 위의 robust performance 조건은 block이 두 개인 경우로, 하나는 plant, 하나는 성능 요구에 해당한다. 일반적으로 μ는 정확히 계산하기 어려워 상한과 하한을 구한다.
            </p>}/>

            <Algorithm code={`def robust_analysis(C, family, P_0, W_p):
    for ω on a logarithmic grid:                          # 1
        r(ω) ← max over P in family of |P / P_0 − 1|      # 2
    choose a stable W_m with |W_m| ≥ r                    # 3
    require: nominal loop stable
    a ← max_ω |W_m T_0|                                   # 4
    b ← max_ω |W_p S_0| + |W_m T_0|
    if a ≥ 1: test the members of the family directly     # 5
    return a < 1, b < 1`} steps={[
                {en: "Peaks between the grid points are missed. The grid must be fine near lightly damped modes. Here it has 200 points per decade.", ko: "격자점 사이의 peak는 놓친다. Damping이 작은 mode 근처에서는 격자가 촘촘해야 한다. 여기서는 decade마다 200개를 쓴다."},
                {en: "The error is affine in κ, so the ends of its interval suffice. For the lag 17 values are used.", ko: "오차는 κ에 대해 affine이므로 구간의 양 끝만 계산하면 된다. Lag에는 값 17개를 쓴다."},
                {en: "A rational weight is needed for synthesis. For the analysis alone, r can be used directly, as in the demo.", ko: "Rational 가중치는 제어기를 합성할 때 필요하다. 분석만 할 때는 데모에서처럼 r을 그대로 써도 된다."},
                {en: "A value below one proves stability of the infinite set. No finite number of simulations gives this result.", ko: "이 값이 1보다 작으면 무한히 많은 plant 전체의 안정성이 증명된다. 시뮬레이션을 몇 번 하더라도 이 결론은 얻을 수 없다."},
                {en: "A value above one does not prove instability of the family, because of the conservatism.", ko: "Conservatism 때문에 이 값이 1보다 크더라도 family가 불안정하다고 결론지을 수 없다."},
            ]}/>
            <T en={<p>
                The cost is the number of frequencies times the number of plants, here 1001 · 34 evaluations. The exact comparison in the demo uses that |L| of the PD loop decreases with the frequency. It has a single crossover, and a plant is stable if and only if the phase at the crossover is above −180°. This is tested for 81 plants on a grid of κ and τ.
            </p>} ko={<p>
                연산량은 주파수의 수와 plant의 수를 곱한 만큼이며, 여기서는 1001 · 34번 계산한다. 데모의 정확한 판정은 PD loop의 |L|이 주파수에 대해 감소한다는 점을 이용한다. Crossover가 하나뿐이므로, crossover에서 phase가 −180°보다 큰 것이 안정성의 필요충분조건이다. κ와 τ의 격자에 있는 plant 81개를 이 방법으로 검사한다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><UncertaintyLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en={<>Table 2. Norm conditions and direct tests for C = 4s + 6 and ω<sub>B</sub> = 0.8 rad/s. κ lies between 1 − p and 1 + p, and τ between 0.02 s and τ<sub>max</sub>. The last column is the largest |W<sub>p</sub> S| among 15 plants of the family.</>} ko={<>표 2. C = 4s + 6, ω<sub>B</sub> = 0.8 rad/s일 때 norm 조건과 직접 검사한 결과. κ는 1 − p와 1 + p 사이, τ는 0.02 s와 τ<sub>max</sub> 사이에 있다. 마지막 열은 family에 속한 plant 15개에서 구한 |W<sub>p</sub> S|의 최댓값이다.</>}/></caption>
                <thead><tr><th>{t("delay (s)", "delay (s)")}</th><th>p</th><th>τ<sub>max</sub> (s)</th><th>max |W<sub>m</sub><M x="\mathcal{T}_0"/>|</th><th>{t("all plants", "모든 plant")}</th><th>max (|W<sub>p</sub>S₀| + |W<sub>m</sub><M x="\mathcal{T}_0"/>|)</th><th>{t("worst", "최악의")} |W<sub>p</sub>S|</th></tr></thead>
                <tbody>
                    <tr><th>0</th><td>0.3</td><td>0.1</td><td>0.42</td><td>{t("stable", "안정")}</td><td>0.93</td><td>0.74</td></tr>
                    <tr><th>0.05</th><td>0.3</td><td>0.1</td><td>0.48</td><td>{t("stable", "안정")}</td><td>1.19</td><td>1.08</td></tr>
                    <tr><th>0.05</th><td>0.6</td><td>0.2</td><td>0.96</td><td>{t("stable", "안정")}</td><td>1.62</td><td>2.19</td></tr>
                    <tr><th>0.15</th><td>0.3</td><td>0.1</td><td>1.02</td><td>{t("stable", "안정")}</td><td>2.66</td><td>7.54</td></tr>
                    <tr><th>0.15</th><td>0.3</td><td>0.2</td><td>1.60</td><td>{t("not all stable", "일부 불안정")}</td><td>3.24</td><td>25.50</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In the first row stability and performance are proved for the whole family. In the second row stability is still guaranteed, but some plants miss the required performance. In the fourth row the norm condition is violated although every tested plant is stable: this is the conservatism described above. The worst |W<sub>p</sub>S| of 7.54 shows that these plants are nevertheless close to instability. When the sum in the sixth column exceeds one, it is no longer a bound on the
                last column.
            </p>} ko={<p>
                첫 행에서는 family 전체의 안정성과 성능이 증명된다. 둘째 행에서는 안정성은 여전히 보장되지만 일부 plant가 요구한 성능을 만족하지 못한다. 넷째 행에서는 검사한 모든 plant가 안정한데도 norm 조건이 깨진다. 앞에서 설명한 conservatism이다. 다만 |W<sub>p</sub>S|의 최댓값이 7.54이므로 이 plant들은 안정성의 한계에 가깝다. 여섯째 열의 합이 1보다 크면 이 값은 더 이상 마지막 열의 상한이 아니다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The set contains only linear time-invariant plants with the same unstable poles as the nominal one. The mass is constant in each of them. A mass that changes during the flight, saturation and friction are not covered by the necessary and sufficient conditions, although the small-gain theorem in the form of Zames can treat them as systems of bounded gain. The guarantee is only as good as the weight: errors outside the assumed bound are not covered, and an exaggerated bound
                leads to a slow controller. The page analyzes a given controller. Finding a controller that minimizes such a norm is a different problem. The <Link to={to("/algo/lqg")}>LQG controller</Link>, which minimizes an average cost for one plant, can have arbitrarily small margins, and this observation was a reason for the development of robust control.
            </p>} ko={<p>
                이 집합에는 nominal plant와 불안정한 pole이 같은 linear time-invariant plant만 들어 있고, 각 plant의 질량은 일정하다. 비행 중에 변하는 질량, saturation, 마찰은 위의 필요충분조건으로 다룰 수 없다. 다만 Zames의 형태로 쓴 small-gain theorem에서는 이들을 gain이 제한된 system으로 다룰 수 있다. 보장의 신뢰도는 가중치에 달려 있다. 가정한 bound를 벗어난 오차에 대해서는 아무것도 보장하지 않고, bound를 너무 크게 잡으면
                제어기가 느려진다. 이 페이지에서는 주어진 제어기를 분석했다. 이런 norm을 최소로 하는 제어기를 구하는 것은 별개의 문제이다. 하나의 plant에 대한 평균 비용을 최소로 하는 <Link to={to("/algo/lqg")}>LQG 제어기</Link>는 margin이 얼마든지 작아질 수 있으며, 이 사실이 robust control이 발전한 한 계기가 되었다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/uncertainty.py", code: python}, {path: "document/src/engine/uncertainty.ts", code: typescript}]}/>
            <References works={["feedbacktheory", "skogestad", "zames", "structured", "synthesis", "doyle"]}/>
        </>
    )
}

export default Uncertainty
