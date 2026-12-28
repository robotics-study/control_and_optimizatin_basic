import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import Chart from "../ui/Chart"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {Example, Proof, Theorem} from "../ui/Statement"
import Source from "../ui/Source"
import PolesLab from "../views/PolesLab"
import python from "../../../python/copt/control/poles.py?raw"
import typescript from "../engine/poles.ts?raw"

const TIMES = Array.from({length: 121}, (_, i) => i / 10)

// 단위 step 응답. 가로축은 ωₙt이다.
const stepResponse = (zeta: number) => TIMES.map((x) => {
    const damped = Math.sqrt(1 - zeta ** 2)
    return 1 - Math.exp(-zeta * x) * (Math.cos(damped * x) + zeta / damped * Math.sin(damped * x))
})

const Poles = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The Lyapunov equation decides whether a linear closed loop is stable, but it does not show how the response looks or which gain limits it. The poles do both. This
                page takes a linear time-invariant closed loop as given and asks for which gains it is stable, how fast and how well damped it responds, and how long the sampling
                period of a digital implementation may be. It derives the response of first- and second-order systems, the effect of zeros, the Routh–Hurwitz criterion, which decides
                stability without computing the poles, and the corresponding condition in discrete time. The example is the altitude loop of the PID page.
            </p>} ko={<p>
                Lyapunov equation으로 선형 closed loop가 안정한지는 알 수 있지만, 응답이 어떤 모양인지, 어느 gain이 안정성을 제한하는지는 드러나지 않는다. Pole을 보면 둘 다 알 수
                있다. 이 페이지에서는 linear time-invariant closed loop가 주어졌을 때 어떤 gain에서 안정한지, 응답이 얼마나 빠르고 damping이 충분한지, 디지털로 구현할 때 sampling
                period를 얼마나 늘릴 수 있는지를 다룬다. 1차와 2차 시스템의 응답, zero의 영향, pole을 계산하지 않고 안정성을 판별하는 Routh–Hurwitz criterion, discrete-time에서의
                조건을 차례로 유도한다. 예제는 PID 페이지의 고도 제어 loop이다.
            </p>}/>

            <h2>Transfer function</h2>
            <T en={<p>
                For the system ẋ = Ax + Bu, y = Cx the Laplace transform with x(0) = 0 turns the derivative into a multiplication by s. From sX = AX + BU follows
                X = (sI − A)<sup>−1</sup>BU, and therefore
            </p>} ko={<p>
                시스템 ẋ = Ax + Bu, y = Cx를 x(0) = 0에서 Laplace transform하면 미분이 s를 곱하는 연산으로 바뀐다. sX = AX + BU에서 X = (sI − A)<sup>−1</sup>BU이므로 다음 식을
                얻는다.
            </p>}/>
            <Equation x="G(s) = \frac{Y(s)}{U(s)} = C (sI - A)^{-1} B = \frac{C \operatorname{adj}(sI - A) B}{\det(sI - A)}" terms={[
                ["G", t("new term: transfer function from u to y", "새로 추가된 항. u에서 y까지의 transfer function")], ["A, B, C", t("matrices of the state-space model", "state-space model의 행렬")], ["s", t("Laplace variable", "Laplace 변수")],
                ["U, Y", t("Laplace transforms of input and output", "입력과 출력의 Laplace transform")], ["\\operatorname{adj}", t("adjugate matrix, whose entries are polynomials in s", "adjugate matrix. 원소는 s의 다항식이다")],
            ]}/>
            <T en={<p>
                After common factors are cancelled, the roots of the denominator are the <b>poles</b> of G and the roots of the numerator are its <b>zeros</b>. Every pole is an eigenvalue
                of A. The converse fails if a factor cancels. For the system with states x₁, x₂, <M x="\dot x_1 = x_1"/>, <M x="\dot x_2 = -2x_2 + u"/> and y = x₂, the
                transfer function is 1/(s + 2), and the eigenvalue +1 does not appear in it. The state x₁ grows although the response from u to y looks harmless. Stability is therefore decided
                by the eigenvalues of A, and the poles of a transfer function may replace them only if nothing unstable cancels. The page on controllability explains when this happens.
            </p>} ko={<p>
                공통 인수를 약분한 뒤 분모의 근을 G의 <b>pole</b>, 분자의 근을 <b>zero</b>라고 한다. 모든 pole은 A의 eigenvalue이다. 약분되는 인수가 있으면 그 역은 성립하지 않는다.
                예를 들어 상태가 x₁, x₂이고 <M x="\dot x_1 = x_1"/>, <M x="\dot x_2 = -2x_2 + u"/>, y = x₂인 시스템의 transfer function은 1/(s + 2)이며 eigenvalue +1은 나타나지
                않는다. u에서 y까지의 응답에는 문제가 없어 보여도 x₁은 계속 커진다. 따라서 안정성은 A의 eigenvalue로 판별하며, 약분된 불안정한 인수가 없을 때만 transfer function의 pole로
                대신할 수 있다. 어떤 경우에 약분이 일어나는지는 controllability 페이지에서 설명한다.
            </p>}/>

            <h2>{t("Poles and Stability", "Pole과 안정성")}</h2>
            <Equation x="\dot x = A x \;\Rightarrow\; x(t) = \sum_i c_i e^{\lambda_i t} v_i, \qquad x(t) \to 0 \;\; \forall x(0) \iff \operatorname{Re} \lambda_i < 0 \;\; \forall i" terms={[
                ["x", t("state", "상태")], ["A", t("matrix of the closed loop, diagonalisable in the sum", "closed loop의 행렬. 합의 식에서는 diagonalizable이라고 가정한다")],
                ["\\lambda_i, v_i", t("eigenvalues and eigenvectors of A", "A의 eigenvalue와 eigenvector")], ["c_i", t("coefficients given by x(0)", "x(0)로 정해지는 계수")],
            ]}/>
            <Proof>
                <T en={<p>
                    Each term satisfies the differential equation, since <M x="\frac{d}{dt} e^{\lambda_i t} v_i = \lambda_i e^{\lambda_i t} v_i = A e^{\lambda_i t} v_i"/>, and the eigenvectors form a
                    basis, so any x(0) is matched. The magnitude of a term is <M x="|c_i| e^{\operatorname{Re}\lambda_i t} \lVert v_i \rVert"/>, which gives both directions. If A is not
                    diagonalisable, the Jordan form adds factors t<sup>k</sup> with k smaller than the size of the block. Since t<sup>k</sup>e<sup>−σt</sup> → 0 for every σ &gt; 0, the condition
                    remains the same. For Re λ = 0 such a factor makes the solution grow, as in <M x="\ddot z = 0"/>.
                </p>} ko={<p>
                    <M x="\frac{d}{dt} e^{\lambda_i t} v_i = \lambda_i e^{\lambda_i t} v_i = A e^{\lambda_i t} v_i"/>이므로 각 항은 미분 방정식을 만족한다. Eigenvector가 basis를 이루므로 모든 x(0)를
                    나타낼 수 있다. 각 항의 크기는 <M x="|c_i| e^{\operatorname{Re}\lambda_i t} \lVert v_i \rVert"/>이고, 여기에서 양방향이 모두 나온다. A가 diagonalizable이 아니면 Jordan form에서
                    t<sup>k</sup>가 곱해지며 k는 block의 크기보다 작다. 모든 σ &gt; 0에서 t<sup>k</sup>e<sup>−σt</sup> → 0이므로 조건은 달라지지 않는다. Re λ = 0이면 이 인수
                    때문에 해가 커질 수 있으며 <M x="\ddot z = 0"/>이 그 예이다.
                </p>}/>
            </Proof>
            <T en={<p>
                Each term is called a mode. The real part of the pole sets its rate of decay and the imaginary part its frequency of oscillation. A complex pole always occurs with its
                conjugate, and the two terms together are a real oscillation.
            </p>} ko={<p>
                각 항을 mode라고 한다. Pole의 실수부는 mode가 줄어드는 속도를, 허수부는 진동의 주파수를 정한다. Complex pole은 항상 conjugate와 함께 나타나며, 두 항을 더하면 실수인 진동이
                된다.
            </p>}/>

            <h2>{t("Response of First- and Second-Order Systems", "1차와 2차 시스템의 응답")}</h2>
            <T en={<p>
                A first-order system <M x="\tau\dot y + y = u"/> has the single pole −1/τ. Its response to a unit step is <M x="y = 1 - e^{-t/\tau}"/>. It reaches 63% at t = τ and stays within
                2% of the final value after τ ln 50 = 3.9τ. For a complex pair the standard form is
            </p>} ko={<p>
                1차 시스템 <M x="\tau\dot y + y = u"/>의 pole은 −1/τ 하나이다. 단위 step에 대한 응답은 <M x="y = 1 - e^{-t/\tau}"/>이다. t = τ에서 63%에 이르고, τ ln 50 = 3.9τ가 지나면
                최종값과의 차이가 2% 이내에 머문다. Complex pole 쌍이 있는 2차 시스템의 standard form은 다음과 같다.
            </p>}/>
            <Equation x="G(s) = \frac{\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}, \qquad s_{1,2} = -\sigma \pm j\omega_d, \quad \sigma = \zeta\omega_n, \;\; \omega_d = \omega_n\sqrt{1 - \zeta^2}" terms={[
                ["\\omega_n", t("natural frequency, the distance of the poles from the origin", "natural frequency. 원점에서 pole까지의 거리")], ["\\zeta", t("damping ratio, 0 < ζ < 1. The angle between pole and negative real axis is arccos ζ", "damping ratio. 0 < ζ < 1. Pole과 음의 실수축 사이의 각도는 arccos ζ이다")],
                ["\\sigma", t("new term: decay rate", "새로 추가된 항. 진폭이 줄어드는 속도")], ["\\omega_d", t("new term: damped frequency", "새로 추가된 항. damped frequency")], ["s_{1,2}", t("poles", "pole")],
            ]}/>
            <T en={<p>
                For the step, G(s)/s is split into partial fractions, <M x="\frac1s - \frac{(s + \sigma) + \sigma}{(s + \sigma)^2 + \omega_d^2}"/>, whose inverse transforms are known:
            </p>} ko={<p>
                Step 응답은 G(s)/s를 partial fraction <M x="\frac1s - \frac{(s + \sigma) + \sigma}{(s + \sigma)^2 + \omega_d^2}"/>로 나누어 역변환하면 얻는다.
            </p>}/>
            <Equation x="y(t) = 1 - e^{-\sigma t}\Big( \cos\omega_d t + \frac{\sigma}{\omega_d}\sin\omega_d t \Big), \qquad \dot y(t) = \frac{\omega_n^2}{\omega_d} e^{-\sigma t} \sin\omega_d t" terms={[
                ["y", t("response to a unit step", "단위 step 응답")], ["\\sigma, \\omega_d", t("decay rate and damped frequency", "진폭이 줄어드는 속도와 damped frequency")], ["\\omega_n", t("natural frequency", "natural frequency")],
            ]}/>
            <T en={<p>
                The derivative vanishes first at <M x="\omega_d t = \pi"/>. There the cosine is −1 and the sine 0, which gives the overshoot. The deviation from 1 never exceeds the envelope{" "}
                <M x="e^{-\sigma t}/\sqrt{1 - \zeta^2}"/>, which gives an estimate of the settling time:
            </p>} ko={<p>
                미분은 <M x="\omega_d t = \pi"/>에서 처음 0이 된다. 이때 cosine은 −1, sine은 0이므로 overshoot를 얻는다. 1과의 차이는 envelope{" "}
                <M x="e^{-\sigma t}/\sqrt{1 - \zeta^2}"/>를 넘지 않으며, 이로부터 settling time을 추정한다.
            </p>}/>
            <Equation x="t_p = \frac{\pi}{\omega_d}, \qquad M_p = e^{-\pi\zeta/\sqrt{1-\zeta^2}}, \qquad t_s \approx \frac{4}{\zeta\omega_n}" terms={[
                ["t_p", t("new term: peak time", "새로 추가된 항. peak time")], ["M_p", t("new term: overshoot relative to the step", "새로 추가된 항. step의 크기에 대한 overshoot의 비율")], ["t_s", t("new term: settling time to 2%, with ln 50 = 3.9 rounded to 4", "새로 추가된 항. 2% settling time. ln 50 = 3.9를 4로 반올림했다")],
                ["\\zeta, \\omega_n, \\omega_d", t("damping ratio, natural and damped frequency", "damping ratio, natural frequency, damped frequency")],
            ]}/>
            <table>
                <caption>{t("Table 1. Second-order step response. The settling time is evaluated on the exact response", "표 1. 2차 시스템의 step 응답. Settling time은 정확한 응답에서 구했다")}</caption>
                <thead><tr><th>ζ</th><th>0.2</th><th>0.4</th><th>0.6</th><th>0.7</th><th>0.8</th></tr></thead>
                <tbody>
                    <tr><th><M x="M_p"/></th><td>52.7%</td><td>25.4%</td><td>9.5%</td><td>4.6%</td><td>1.5%</td></tr>
                    <tr><th><M x="\omega_n t_s"/></th><td>19.6</td><td>8.4</td><td>5.9</td><td>6.0</td><td>3.8</td></tr>
                    <tr><th><M x="4/\zeta"/></th><td>20.0</td><td>10.0</td><td>6.7</td><td>5.7</td><td>5.0</td></tr>
                </tbody>
            </table>
            <Chart x={TIMES} xLabel="ωₙ t" yLabel={t("step response y", "step 응답 y")} limits={[{y: 1, name: t("target", "목표")}]} series={[
                {name: "ζ = 0.2", slot: 1, values: stepResponse(0.2)}, {name: "ζ = 0.5", slot: 2, values: stepResponse(0.5)}, {name: "ζ = 0.8", slot: 3, values: stepResponse(0.8)}]}/>
            <p className="hint">{t("Unit step responses of the second-order system, computed from the expression for y(t) above.", "2차 시스템의 단위 step 응답. 위에서 구한 y(t)의 식으로 계산했다.")}</p>
            <T en={<p>
                Overshoot depends on ζ alone, that is on the angle of the poles. The natural frequency only scales the time axis. A specification thus becomes a region of the s-plane: a
                bound on the overshoot is a sector about the negative real axis, and a bound on the settling time is a half-plane Re s &lt; −4/t<sub>s</sub>.
            </p>} ko={<p>
                Overshoot는 ζ, 즉 pole의 각도로만 정해지고 natural frequency는 시간축의 배율만 바꾼다. 따라서 설계 사양은 s-plane의 영역으로 바뀐다. Overshoot의 상한은 음의 실수축을
                중심으로 한 부채꼴이 되고, settling time의 상한은 half-plane Re s &lt; −4/t<sub>s</sub>가 된다.
            </p>}/>
            <Example title={t("overshoot at most 10%, settling time at most 2 s", "overshoot 10% 이하, settling time 2 s 이하")}>
                <T en={<ol>
                    <li>Solving <M x="M_p = 0.1"/> gives <M x="\zeta = \ln 10/\sqrt{\pi^2 + \ln^2 10} = 0.591"/>. Take ζ = 0.6.</li>
                    <li>σ = 4/2 = 2 s⁻¹, so ωₙ = 2/0.6 = 3.33 rad/s and the poles are −2 ± 2.67j.</li>
                    <li>For PD control of a mass of 1 kg, Kₚ = ωₙ² = 11.1 and K<sub>d</sub> = 2σ = 4. The ideal response overshoots by 9.5% and settles in 1.78 s.</li>
                    <li>With the motor lag of 0.05 s the poles are −2.08 ± 3.11j and −15.8, and the overshoot is 11.8%. The specification is missed by a small amount, so a design on a simplified model needs a reserve.</li>
                </ol>} ko={<ol>
                    <li><M x="M_p = 0.1"/>을 풀면 <M x="\zeta = \ln 10/\sqrt{\pi^2 + \ln^2 10} = 0.591"/>이다. ζ = 0.6으로 정한다.</li>
                    <li>σ = 4/2 = 2 s⁻¹이므로 ωₙ = 2/0.6 = 3.33 rad/s이고 pole은 −2 ± 2.67j이다.</li>
                    <li>질량 1 kg을 PD로 제어하면 Kₚ = ωₙ² = 11.1, K<sub>d</sub> = 2σ = 4이다. 이상적인 응답의 overshoot는 9.5%, settling time은 1.78 s이다.</li>
                    <li>0.05 s의 motor lag를 넣으면 pole은 −2.08 ± 3.11j와 −15.8이고 overshoot는 11.8%이다. 사양을 조금 벗어나므로, 단순한 모델로 설계할 때는 여유를 두어야 한다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Dominant Poles and Zeros", "Dominant pole과 zero")}</h2>
            <T en={<p>
                In a system of higher order the modes with the largest real part decay last. If the remaining poles lie several times further to the left, the response is close to that of these
                <b> dominant poles</b>, as in the example with the pole at −15.8. The approximation concerns only the denominator. A zero changes the coefficients of the modes. If G₀ has the
                step response y₀, then G₀(s)(s/c + 1), with a zero at −c, has the step response
            </p>} ko={<p>
                고차 시스템에서는 실수부가 가장 큰 mode가 마지막까지 남는다. 나머지 pole이 몇 배 더 왼쪽에 있으면 응답은 이 <b>dominant pole</b>만 있는 시스템과 비슷하다. 위 예제에서 −15.8의
                pole이 이런 경우이다. 이 근사는 분모만 고려한 것이다. Zero는 각 mode의 계수를 바꾼다. G₀의 step 응답을 y₀이라고 하면 −c에 zero를 더한 G₀(s)(s/c + 1)의 step 응답은 다음과
                같다.
            </p>}/>
            <Equation x="y(t) = y_0(t) + \frac{1}{c}\, \dot y_0(t)" terms={[
                ["y_0, \\dot y_0", t("step response without the zero and its derivative", "zero가 없을 때의 step 응답과 그 미분")], ["c", t("new term: the zero lies at s = −c", "새로 추가된 항. zero의 위치는 s = −c이다")], ["y", t("step response with the zero", "zero가 있을 때의 step 응답")],
            ]}/>
            <T en={<p>
                For c &gt; 0 the added derivative speeds up the rise and increases the overshoot, the more so the closer the zero is to the origin. The PID loop with gains (6, 4, 4) shows the
                effect. Its dominant poles −1.04 ± 0.94j have ζ = 0.74, for which the table suggests an overshoot of about 3%. The step response with the constant numerator Kᵢ overshoots by
                2.4%, and the actual one, with the numerator 6s + 4 and its zero at −0.67, by 33.4%.
            </p>} ko={<p>
                c &gt; 0이면 더해진 미분 때문에 응답이 빨라지고 overshoot가 커지며, zero가 원점에 가까울수록 그 영향이 크다. Gain (6, 4, 4)의 PID loop에서 이를 볼 수 있다. Dominant pole
                −1.04 ± 0.94j의 ζ는 0.74이므로 pole만 보면 overshoot가 약 3%일 것으로 예상된다. 분자를 상수 Kᵢ로 바꾼 시스템의 overshoot는 실제로 2.4%이지만, 분자가 6s + 4여서 zero가 −0.67에
                있는 실제 loop의 overshoot는 33.4%이다.
            </p>}/>
            <Theorem title={t("zero in the right half-plane", "right half-plane의 zero")}>
                <T en={<p>
                    Let G be stable with G(0) = 1 and a real zero at c &gt; 0, and let y be its response to a unit step. Then y(t) is negative at some time. If y ≥ 1 − δ for
                    all t ≥ t<sub>s</sub>, the undershoot satisfies the bound below.
                </p>} ko={<p>
                    G가 안정하고 G(0) = 1이며 c &gt; 0에 실수 zero가 있다고 하자. 단위 step 응답 y(t)는 음수가 되는 순간이 있다. 또한 t ≥ t<sub>s</sub>에서 y ≥ 1 − δ이면 undershoot는 아래의
                    부등식을 만족한다.
                </p>}/>
                <Equation x="\int_0^\infty y(t)\, e^{-ct} dt = \frac{G(c)}{c} = 0, \qquad M_u = -\min_t y(t) \;\ge\; \frac{1 - \delta}{e^{c t_s} - 1}" terms={[
                    ["c", t("position of the zero in the right half-plane", "right half-plane에 있는 zero의 위치")], ["M_u", t("new term: undershoot", "새로 추가된 항. undershoot")], ["t_s, \\delta", t("settling time and tolerance, δ = 0.02 for 2%", "settling time과 허용 오차. 2%이면 δ = 0.02")], ["y", t("step response", "step 응답")], ["G", t("transfer function", "transfer function")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The integral is the Laplace transform G(s)/s of y, evaluated at s = c, where it converges because y is bounded. It is zero, and y → 1, so y cannot be nonnegative throughout.
                    For the bound, split the integral at t<sub>s</sub>. The part after t<sub>s</sub> is at least <M x="(1-\delta)e^{-ct_s}/c"/>. The part before it is at least{" "}
                    <M x="-M_u(1 - e^{-ct_s})/c"/>. Their sum is zero, so <M x="M_u(1 - e^{-ct_s}) \ge (1-\delta)e^{-ct_s}"/>. Multiplying by <M x="e^{ct_s}"/> gives the bound.
                </p>} ko={<p>
                    이 적분은 y의 Laplace transform G(s)/s를 s = c에서 계산한 값이며, y가 유계이므로 수렴한다. 적분은 0인데 y → 1이므로 y가 계속 0 이상일 수는 없다. 부등식을 얻으려면 적분을
                    t<sub>s</sub>에서 나눈다. t<sub>s</sub> 이후의 적분은 <M x="(1-\delta)e^{-ct_s}/c"/> 이상이고, 이전의 적분은 <M x="-M_u(1 - e^{-ct_s})/c"/> 이상이다. 합이 0이므로{" "}
                    <M x="M_u(1 - e^{-ct_s}) \ge (1-\delta)e^{-ct_s}"/>이고, 양변에 <M x="e^{ct_s}"/>를 곱하면 된다.
                </p>}/>
            </Proof>
            <T en={<p>
                A system with such a zero is called nonminimum phase. For G(s) = (1 − s)/(s + 1)² the step response is <M x="y = 1 - e^{-t} - 2te^{-t}"/>, with the minimum −0.21 at
                t = 0.5. An inverted pendulum on a cart behaves in the same way. With the cart acceleration as input, the numerator from a position command to the cart position is
                proportional to s² − g/ℓ, and state feedback does not change it. For ℓ = 1 m the zero is at 3.13 rad/s. If the cart is to settle within 0.5 s, it must
                first move at least 26% of the step in the wrong direction. For 1 s the bound is 4.5%. A zero in the right half-plane thus limits the speed of any controller.
            </p>} ko={<p>
                이런 zero가 있는 시스템을 nonminimum phase라고 한다. G(s) = (1 − s)/(s + 1)²의 step 응답은 <M x="y = 1 - e^{-t} - 2te^{-t}"/>이고 t = 0.5에서 최솟값 −0.21을 갖는다. 카트 위의
                inverted pendulum도 마찬가지이다. 카트의 가속도를 입력으로 하면 위치 명령에서 카트 위치까지의 분자는 s² − g/ℓ에 비례하며, state feedback을 써도 바뀌지 않는다. ℓ =
                1 m이면 zero는 3.13 rad/s에 있다. 카트가 0.5 s 안에 새 위치에 정착하려면 먼저 step의 26% 이상을 반대 방향으로 움직여야 한다. 1 s이면 이 하한은 4.5%이다. 이처럼 right
                half-plane의 zero는 어떤 제어기를 쓰더라도 응답 속도를 제한한다.
            </p>}/>

            <h2>Routh–Hurwitz criterion</h2>
            <T en={<p>Without saturation and derivative filter, the altitude loop has the characteristic polynomial</p>}
               ko={<p>Saturation과 derivative filter가 없을 때 고도 제어 loop의 characteristic polynomial은 다음과 같다.</p>}/>
            <Equation x="p(s) = m \tau_m s^4 + m s^3 + K_d s^2 + K_p s + K_i" terms={[
                ["m", t("mass, 1 kg", "질량. 1 kg")], ["\\tau_m", t("time constant of the motors, 0.05 s", "모터의 time constant. 0.05 s")],
                ["K_p, K_i, K_d", t("proportional, integral and derivative gains", "proportional, integral, derivative gain")], ["s", t("Laplace variable", "Laplace 변수")],
            ]}/>
            <T en={<p>
                Its roots have no convenient formula in the gains. The question is only whether they all lie in the left half-plane, and that can be answered with rational operations on the
                coefficients. A necessary condition is immediate: a real polynomial with all roots in the left half-plane is a product of factors s + a and s² + bs + c with positive coefficients,
                so all its coefficients have the same sign. For degree three and higher this is not sufficient. The Routh array writes the coefficients in two rows and continues with
                2×2 determinants:
            </p>} ko={<p>
                이 다항식의 근을 gain으로 나타내는 간단한 식은 없다. 그러나 필요한 것은 근이 모두 left half-plane에 있는지 여부뿐이며, 이는 계수의 사칙연산으로 판별할 수 있다. 필요조건은 바로
                나온다. 모든 근이 left half-plane에 있는 실계수 다항식은 계수가 양수인 s + a와 s² + bs + c의 곱이므로 모든 계수의 부호가 같다. 3차 이상에서는 이 조건만으로 충분하지 않다. Routh
                array는 계수를 두 행에 번갈아 적고, 그다음 행을 2×2 determinant로 계산하여 만든다.
            </p>}/>
            <Equation x="\begin{array}{c|ccc} s^4 & m\tau_m & K_d & K_i \\ s^3 & m & K_p & 0 \\ s^2 & b_1 & K_i & \\ s^1 & c_1 & & \\ s^0 & K_i & & \end{array} \qquad b_1 = K_d - \tau_m K_p, \quad c_1 = K_p - \frac{m K_i}{b_1}" terms={[
                ["b_1, c_1", t("new term: entries of the first column computed from the two rows above", "새로 추가된 항. 위의 두 행에서 계산하는 첫 번째 열의 원소")],
                ["m, \\tau_m", t("mass and motor time constant", "질량과 모터의 time constant")], ["K_p, K_i, K_d", t("gains", "gain")],
            ]}/>
            <Theorem title="Routh–Hurwitz">
                <T en={<p>
                    If no entry of the first column is zero, the number of its sign changes equals the number of roots with positive real part, and no root lies on the imaginary axis. All
                    roots lie in the open left half-plane if and only if all entries of the first column have the same sign.
                </p>} ko={<p>
                    첫 번째 열에 0이 없으면 부호가 바뀌는 횟수는 실수부가 양수인 근의 수와 같고, 허수축 위에는 근이 없다. 모든 근이 open left half-plane에 있을 필요충분조건은 첫 번째 열의
                    부호가 모두 같은 것이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>The proof follows the idea of Meinsma (1995). It shows that one step of the array removes one root and that the signs of two entries tell on which side it was.</p>
                    <ol>
                        <li>Write p = p₀ + p₁, where p₀ = a₀sⁿ + a₂sⁿ⁻² + … and p₁ = a₁sⁿ⁻¹ + a₃sⁿ⁻³ + … contain the first two rows. On the imaginary axis one of p₀, p₁ is real and the other imaginary, and s p₁ is of the same kind as p₀.</li>
                        <li>Consider <M x="q_\eta = p - \eta\, s\, p_1"/> while η moves from 0 to a₀/a₁. If <M x="q_\eta(j\omega) = 0"/>, the real and the imaginary part vanish separately, so p₁(jω) = 0 and then p₀(jω) = 0. Hence q<sub>η</sub> has the same roots on the imaginary axis as p.</li>
                        <li>A root of p on the axis would thus be a root of every further polynomial, down to the last row, which is a nonzero constant. So there is none, and no root crosses the axis while η moves.</li>
                        <li>At η = a₀/a₁ the leading coefficient a₀ − ηa₁ vanishes. Just before, one root is very large. There the two leading terms dominate, so this root is close to −a₁/(a₀ − ηa₁). The denominator has the sign of a₀. The root leaves to the left if a₀ and a₁ have the same sign, and to the right otherwise. The other n − 1 roots converge to the roots of the remaining polynomial.</li>
                        <li>This polynomial is p₁ + (p₀ − (a₀/a₁) s p₁). Its coefficients are the second row and a₂ − a₀a₃/a₁, …, which is the third row of the array. It has degree n − 1, and the argument is repeated. Each sign change in the first column therefore accounts for exactly one root in the right half-plane.</li>
                    </ol>
                </>} ko={<>
                    <p>Meinsma(1995)의 방법을 따른다. Array를 한 행 계산할 때마다 근이 하나씩 없어지며, 두 원소의 부호로 그 근이 어느 쪽에 있었는지 알 수 있음을 보인다.</p>
                    <ol>
                        <li>p = p₀ + p₁로 나눈다. p₀ = a₀sⁿ + a₂sⁿ⁻² + …와 p₁ = a₁sⁿ⁻¹ + a₃sⁿ⁻³ + …는 각각 첫째 행과 둘째 행의 계수를 갖는다. 허수축 위에서 p₀과 p₁ 가운데 하나는 실수, 다른 하나는 허수이며, s p₁은 p₀과 같은 종류이다.</li>
                        <li>η를 0에서 a₀/a₁로 옮기면서 <M x="q_\eta = p - \eta\, s\, p_1"/>을 살펴본다. <M x="q_\eta(j\omega) = 0"/>이면 실수부와 허수부가 각각 0이므로 p₁(jω) = 0이고, 따라서 p₀(jω) = 0이다. 즉 허수축 위에 있는 q<sub>η</sub>의 근은 p의 근과 같다.</li>
                        <li>p의 근이 허수축 위에 있다면 그 근은 이후의 모든 다항식의 근이어야 한다. 그런데 마지막 행은 0이 아닌 상수이므로 그런 근은 없다. 따라서 η가 변하는 동안 허수축을 넘는 근도 없다.</li>
                        <li>η = a₀/a₁에서 최고차 계수 a₀ − ηa₁이 0이 된다. 그 직전에는 근 하나가 매우 크다. 이때는 최고차 두 항이 지배적이므로 그 근은 −a₁/(a₀ − ηa₁)에 가깝다. 분모의 부호는 a₀과 같다. 따라서 a₀과 a₁의 부호가 같으면 근이 왼쪽으로, 다르면 오른쪽으로 사라진다. 나머지 n − 1개의 근은 남은 다항식의 근으로 수렴한다.</li>
                        <li>남은 다항식은 p₁ + (p₀ − (a₀/a₁) s p₁)이다. 계수는 둘째 행과 a₂ − a₀a₃/a₁, …이며, 후자가 array의 셋째 행이다. 차수가 n − 1이므로 같은 논리를 반복한다. 따라서 첫 번째 열에서 부호가 한 번 바뀔 때마다 right half-plane의 근이 정확히 하나씩 있다.</li>
                    </ol>
                </>}/>
            </Proof>
            <T en={<p>
                For the altitude loop all entries are positive if and only if <M x="K_i > 0"/>, <M x="K_d > \tau_m K_p"/> and{" "}
                <M x="(K_d - \tau_m K_p) K_p > m K_i"/>. For the gains (6, 4, 4) the first column is 0.05, 1, b₁ = 4 − 0.3 = 3.7, c₁ = 6 − 4/3.7 = 4.92 and 4, so the loop is stable. With{" "}
                <M x="K_p = 6"/> and <M x="K_d = 4"/> the last condition gives Kᵢ &lt; 3.7 · 6 = 22.2. Table 2 agrees: the
                loop is stable for Kᵢ = 20 and has two poles in the right half-plane for Kᵢ = 24. For lower degrees the criterion reduces to simple rules. A polynomial of degree two needs
                positive coefficients, and <M x="a_0s^3 + a_1s^2 + a_2s + a_3"/> needs positive coefficients and a₁a₂ &gt; a₀a₃.
            </p>} ko={<p>
                고도 제어 loop에서 모든 원소가 양수일 필요충분조건은 <M x="K_i > 0"/>, <M x="K_d > \tau_m K_p"/>,{" "}
                <M x="(K_d - \tau_m K_p) K_p > m K_i"/>이다. Gain (6, 4, 4)에서 첫 번째 열은 0.05, 1, b₁ = 4 − 0.3 = 3.7, c₁ = 6 − 4/3.7 = 4.92, 4이므로 loop는 안정하다.{" "}
                <M x="K_p = 6, K_d = 4"/>이면 마지막 조건에서 Kᵢ &lt; 3.7 · 6 = 22.2를 얻는다. 표 2에서도 Kᵢ = 20이면
                안정하고, Kᵢ = 24이면 right half-plane에 pole이 두 개 있다. 차수가 낮으면 조건이 간단해진다. 2차 다항식은 계수가 모두 양수이면 되고,{" "}
                <M x="a_0s^3 + a_1s^2 + a_2s + a_3"/>은 계수가 모두 양수이고 a₁a₂ &gt; a₀a₃이면 된다.
            </p>}/>
            <T en={<p>
                At the limit Kᵢ = 22.2 the entry c₁ is zero together with its whole row. This happens when the polynomial has roots symmetric about the origin. The row above then gives
                them: 3.7s² + 22.2 = 0, so s = ±2.45j. The loop oscillates at 2.45 rad/s on the boundary of stability.
            </p>} ko={<p>
                한계인 Kᵢ = 22.2에서는 c₁이 있는 행 전체가 0이 된다. 이는 원점에 대해 대칭인 근이 있을 때 생기는 현상이며, 바로 위 행이 그 근을 알려 준다. 3.7s² + 22.2 = 0에서 s =
                ±2.45j이므로, 안정성의 경계에서 loop는 2.45 rad/s로 진동한다.
            </p>}/>

            <h2>Root locus</h2>
            <T en={<p>
                The root locus (Evans, 1950) is the set of closed-loop poles as one parameter k varies from 0 to ∞, here a factor on all three gains. With the loop written as{" "}
                <M x="a(s) + k\,b(s) = 0"/>, its main features follow without computing roots:
            </p>} ko={<p>
                Root locus(Evans, 1950)는 parameter k를 0에서 ∞로 키울 때 closed-loop pole이 지나는 자리이다. 여기서는 세 gain에 같은 배수 k를 곱한다. Characteristic equation을{" "}
                <M x="a(s) + k\,b(s) = 0"/>으로 쓰면 근을 계산하지 않고도 주요 성질을 알 수 있다.
            </p>}/>
            <T en={<ol>
                <li><b>Ends.</b> For k → 0 the roots tend to the roots of a, the poles of the loop transfer function. For k → ∞, a/k + b = 0 shows that m of them tend to the roots of b, its zeros. The other n − m go to infinity.</li>
                <li><b>Real axis.</b> A real s belongs to the locus if −a(s)/b(s) &gt; 0. Each real pole or zero to the right of s contributes a negative factor and each conjugate pair a positive one. So s belongs to the locus if the number of real poles and zeros to its right is odd.</li>
                <li><b>Asymptotes.</b> For large s, <M x="a/b \approx (s - \sigma_a)^{n-m}"/>, where the two leading coefficients agree if σ<sub>a</sub> = (sum of poles − sum of zeros)/(n − m). From <M x="(s - \sigma_a)^{n-m} = -k"/> the branches leave σ<sub>a</sub> at the angles (2q + 1)π/(n − m).</li>
                <li><b>Imaginary axis.</b> The crossings are the values of k at which the Routh array has a zero row.</li>
            </ol>} ko={<ol>
                <li><b>양 끝.</b> k → 0이면 근은 a의 근, 즉 loop transfer function의 pole로 간다. k → ∞이면 a/k + b = 0이므로 m개는 b의 근, 즉 zero로 가고 나머지 n − m개는 무한대로 간다.</li>
                <li><b>실수축.</b> 실수 s가 locus에 속할 조건은 −a(s)/b(s) &gt; 0이다. s의 오른쪽에 있는 실수 pole과 zero는 음의 인수를 하나씩 만들고, conjugate pair는 양의 인수를 만든다. 따라서 오른쪽에 있는 실수 pole과 zero의 수가 홀수이면 s는 locus에 속한다.</li>
                <li><b>Asymptote.</b> s가 크면 <M x="a/b \approx (s - \sigma_a)^{n-m}"/>이다. σ<sub>a</sub> = (pole의 합 − zero의 합)/(n − m)으로 두면 최고차 두 계수가 일치한다. <M x="(s - \sigma_a)^{n-m} = -k"/>이므로 각 가지는 σ<sub>a</sub>에서 (2q + 1)π/(n − m)의 각도로 뻗어 나간다.</li>
                <li><b>허수축.</b> 허수축을 지나는 k는 Routh array에 0인 행이 생기는 값이다.</li>
            </ol>}/>
            <Example title={t("altitude loop with gains k · (6, 4, 4)", "gain이 k · (6, 4, 4)인 고도 제어 loop")}>
                <T en={<ol>
                    <li>a = s³(0.05s + 1) has a triple root at 0 and a root at −20. b = 4s² + 6s + 4 has the roots −0.75 ± 0.66j.</li>
                    <li>On the real axis the interval from −20 to 0 has three poles to its right and belongs to the locus.</li>
                    <li>n − m = 2, so the asymptotes are vertical, at σ<sub>a</sub> = (−20 + 1.5)/2 = −9.25. A large k therefore does not make the loop unstable, but the damping ratio tends to zero.</li>
                    <li>With the gains multiplied by k the last Routh condition is 3.7k · 6k &gt; 4k, so k &gt; 0.180. At this value ω² = 4/3.7, and the poles cross at ±1.04j.</li>
                </ol>} ko={<ol>
                    <li>a = s³(0.05s + 1)의 근은 0에 세 개, −20에 한 개 있다. b = 4s² + 6s + 4의 근은 −0.75 ± 0.66j이다.</li>
                    <li>실수축에서 −20과 0 사이의 구간은 오른쪽에 pole이 세 개 있으므로 locus에 속한다.</li>
                    <li>n − m = 2이므로 asymptote는 σ<sub>a</sub> = (−20 + 1.5)/2 = −9.25를 지나는 수직선이다. 따라서 k를 키워도 불안정해지지는 않지만 damping ratio는 0에 가까워진다.</li>
                    <li>Gain에 k를 곱하면 마지막 Routh 조건은 3.7k · 6k &gt; 4k이므로 k &gt; 0.180이다. 이 값에서 ω² = 4/3.7이고 pole은 ±1.04j에서 허수축을 지난다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                For small k two of the three poles that start at the origin move into the right half-plane. A reduction of the loop gain can therefore destabilise this loop, for
                example when saturation lowers the effective gain. This property is called conditional stability.
            </p>} ko={<p>
                k가 작으면 원점에서 출발한 pole 세 개 가운데 두 개가 right half-plane으로 들어간다. 따라서 이 loop는 loop gain이 줄어도 불안정해질 수 있으며, saturation으로 실질적인
                gain이 작아지는 경우가 그 예이다. 이 성질을 conditional stability라고 한다.
            </p>}/>

            <h2>{t("Discrete-Time Systems", "Discrete-time system")}</h2>
            <T en={<p>
                A digital controller reads the state every <M x="T_s"/> seconds and holds its output in between (zero-order hold). With a constant input the solution over one period is known exactly,
                which gives a difference equation. The powers of a matrix replace the exponential, so the unit circle replaces the imaginary axis:
            </p>} ko={<p>
                디지털 제어기는 <M x="T_s"/>초마다 상태를 읽고 그 사이에는 출력을 유지한다(zero-order hold). 입력이 일정하면 한 주기 동안의 해를 정확히 알 수 있으므로 difference equation을
                얻는다. 지수 함수 대신 행렬의 거듭제곱이 나타나므로 허수축의 역할을 unit circle이 한다.
            </p>}/>
            <Equation x="\begin{gathered} x_{k+1} = (A_d - B_d K) x_k, \quad A_d = e^{A T_s}, \quad B_d = \int_0^{T_s} e^{A\tau} d\tau \, B, \\[6pt] x_k \to 0 \iff \rho(A_d - B_d K) < 1 \end{gathered}" terms={[
                ["T_s", t("new term: sampling period", "새로 추가된 항. sampling period")], ["A_d, B_d", t("discretised plant", "이산화한 plant")], ["K", t("feedback gain", "feedback gain")],
                ["\\rho", t("spectral radius, the largest eigenvalue magnitude", "spectral radius. eigenvalue 절댓값의 최댓값")], ["A, B", t("continuous-time plant", "continuous-time plant")],
            ]}/>
            <T en={<p>
                An eigenvalue s of A becomes the eigenvalue <M x="z = e^{sT_s}"/> of A<sub>d</sub>. The pole <M x="s = -\sigma \pm j\omega_d"/> is mapped to magnitude{" "}
                <M x="e^{-\sigma T_s}"/> and angle <M x="\omega_d T_s"/>, so the left half-plane is mapped into the unit disk. Frequencies that differ by 2π/T<sub>s</sub> are mapped to the same z, and
                an oscillation faster than π/T<sub>s</sub> cannot be recognised from the samples. The mapping holds exactly for the plant. For the closed loop it holds only as <M x="T_s"/> tends to
                zero, because the input is held between samples. For the gains (6, 4, 4) and T<sub>s</sub> = 0.1 s the dominant continuous-time poles predict <M x="e^{-1.04 \cdot 0.1} = 0.901"/>, and
                the actual spectral radius is 0.891.
            </p>} ko={<p>
                A의 eigenvalue s는 A<sub>d</sub>의 eigenvalue <M x="z = e^{sT_s}"/>가 된다. Pole <M x="s = -\sigma \pm j\omega_d"/>는 크기가 <M x="e^{-\sigma T_s}"/>이고 각도가{" "}
                <M x="\omega_d T_s"/>인 점으로 옮겨지므로, left half-plane은 unit disk 안으로 옮겨진다. 2π/T<sub>s</sub>만큼 차이 나는 주파수들은 같은 z가 되며, π/T<sub>s</sub>보다 빠른 진동은 sample로
                구별할 수 없다. 이 관계는 plant에 대해서는 정확히 성립한다. Closed loop에서는 sample 사이에 입력을 유지하므로 <M x="T_s"/>가 0에 가까워질 때만 성립한다. Gain (6, 4, 4), T<sub>s</sub> =
                0.1 s에서 continuous-time의 dominant pole로 예상한 값은 <M x="e^{-1.04 \cdot 0.1} = 0.901"/>이고 실제 spectral radius는 0.891이다.
            </p>}/>
            <Example title={t("an integrator with proportional control", "proportional 제어를 쓴 integrator")}>
                <T en={<p>
                    For ẋ = u and u = −kx the continuous-time pole is −k, stable for every k &gt; 0. With sampling, <M x="x_{j+1} = (1 - kT_s)x_j"/>. The loop is stable only for
                    0 &lt; kT<sub>s</sub> &lt; 2. For kT<sub>s</sub> = 1 the state is zero after one step, and between 1 and 2 it changes sign at every step. The Routh–Hurwitz criterion also applies in discrete time
                    after the substitution z = (1 + w)/(1 − w), which maps |z| &lt; 1 to Re w &lt; 0. Here z − 1 + kT<sub>s</sub> = 0 becomes (2 − kT<sub>s</sub>)w + kT<sub>s</sub> = 0, and equal signs give the same interval.
                </p>} ko={<p>
                    ẋ = u, u = −kx이면 continuous-time pole은 −k이고 모든 k &gt; 0에서 안정하다. Sampling을 하면 <M x="x_{j+1} = (1 - kT_s)x_j"/>이므로 0 &lt; kT<sub>s</sub> &lt; 2에서만
                    안정하다. kT<sub>s</sub> = 1이면 한 step 만에 상태가 0이 되고, 1과 2 사이에서는 step마다 부호가 바뀐다. Discrete-time에서도 z = (1 + w)/(1 − w)로 치환하면 |z| &lt; 1이 Re w
                    &lt; 0으로 옮겨지므로 Routh–Hurwitz criterion을 쓸 수 있다. 여기서는 z − 1 + kT<sub>s</sub> = 0이 (2 − kT<sub>s</sub>)w + kT<sub>s</sub> = 0이 되고, 두 계수의 부호가 같다는 조건에서 같은 구간을
                    얻는다.
                </p>}/>
            </Example>

            <Algorithm code={`def routh_hurwitz(a₀, …, aₙ):
    row₀ ← (a₀, a₂, a₄, …)                              # 1
    row₁ ← (a₁, a₃, a₅, …)
    for i in 2, …, n:
        p ← first entry of rowᵢ₋₁, or a small ε if zero  # 2
        for each column j:
            rowᵢ[j] ← (p · rowᵢ₋₂[j+1] − rowᵢ₋₂[0] · rowᵢ₋₁[j+1]) / p
    return number of sign changes in the first column    # 3`} steps={[
                {
                    en: "The coefficients of the characteristic polynomial, highest power first, fill the first two rows alternately.",
                    ko: "Characteristic polynomial의 계수를 최고차항부터 처음 두 행에 번갈아 적는다.",
                },
                {
                    en: "Every further entry is a 2 × 2 determinant divided by the first entry of the row above. A zero first entry is replaced by a small positive number.",
                    ko: "나머지 원소는 2 × 2 determinant를 바로 위 행의 첫 원소로 나눈 값이다. 첫 원소가 0이면 작은 양수로 바꾼다.",
                },
                {
                    en: "The number of sign changes equals the number of roots with positive real part. The system is stable if there is no sign change and no zero in the first column.",
                    ko: "부호 변화의 수는 실수부가 양수인 근의 수와 같다. 첫 열에 부호 변화와 0이 없으면 시스템은 안정하다.",
                },
            ]}/>

            <T en={<p>
                The array costs O(n²) operations. For numerical coefficients the roots can also be computed directly, as the eigenvalues of a companion matrix in O(n³). The strength of the
                criterion is that it works with symbols and returns inequalities in the gains. Roots of a polynomial can be very sensitive to its coefficients when they lie close together, so for
                large systems the eigenvalues of A are computed without forming the characteristic polynomial.
            </p>} ko={<p>
                Array를 만드는 연산량은 O(n²)이다. 계수가 숫자로 주어지면 companion matrix의 eigenvalue로 근을 O(n³)에 직접 구해도 된다. 이 criterion의 장점은 기호로 계산할 수 있어 gain에
                대한 부등식을 얻는다는 점이다. 근이 서로 가까이 있으면 다항식의 근은 계수의 오차에 매우 민감할 수 있다. 그래서 큰 시스템에서는 characteristic polynomial을 만들지 않고 A의
                eigenvalue를 바로 계산한다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><PolesLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption>{t("Table 2. Kₚ = 6. Sampling period searched in steps of 0.005 s up to 1 s", "표 2. Kₚ = 6. Sampling period는 1 s까지 0.005 s 간격으로 탐색")}</caption>
                <thead><tr><th>{t("controller", "제어기")}</th><th>{t("sign changes", "부호가 바뀌는 횟수")}</th><th>{t("dominant poles", "dominant pole")}</th><th>{t("largest stable", "안정한 최대")} <M x="T_s"/> (s)</th></tr></thead>
                <tbody>
                    <tr><th>P</th><td>2</td><td>0.15 ± 2.43j</td><td>–</td></tr>
                    <tr><th>PD, <M x="K_d = 4"/></th><td>0</td><td>−2.36 ± 1.51j</td><td>0.640</td></tr>
                    <tr><th>PID, <M x="K_i = 4, K_d = 4"/></th><td>0</td><td>−1.04 ± 0.94j</td><td>0.650</td></tr>
                    <tr><th>PID, <M x="K_i = 20, K_d = 4"/></th><td>0</td><td>−0.07 ± 2.36j</td><td>0.375</td></tr>
                    <tr><th>PID, <M x="K_i = 24, K_d = 4"/></th><td>2</td><td>0.05 ± 2.52j</td><td>–</td></tr>
                </tbody>
            </table>

            <T en={<p>
                The largest stable period is a limit and not a design value. Table 3 shows how the response degrades before the limit is reached. Up to 0.2 s the sampled loop behaves like
                the continuous one. At 0.4 s the overshoot has grown to 51%, although the spectral radius is at its smallest among the tested periods.
            </p>} ko={<p>
                안정한 최대 주기는 한계값이며 설계값이 아니다. 표 3은 한계에 이르기 전에 응답이 나빠지는 과정을 보인다. 0.2 s까지는 sampling한 loop가 continuous-time loop와 거의 같다. 0.4 s에서는
                spectral radius가 표에서 가장 작은데도 overshoot가 51%로 커진다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Unit step of the sampled loop with gains (6, 4, 4), simulated for 30 s", "표 3. Gain (6, 4, 4)인 sampled loop의 단위 step 응답. 30 s 동안 시뮬레이션")}</caption>
                <thead><tr><th><M x="T_s"/> (s)</th><th>0.005</th><th>0.1</th><th>0.2</th><th>0.3</th><th>0.4</th><th>0.6</th></tr></thead>
                <tbody>
                    <tr><th>spectral radius</th><td>0.995</td><td>0.891</td><td>0.788</td><td>0.698</td><td>0.694</td><td>0.882</td></tr>
                    <tr><th>overshoot</th><td>33.3%</td><td>32.5%</td><td>31.9%</td><td>37.7%</td><td>51.0%</td><td>117.8%</td></tr>
                    <tr><th>{t("2% settling time (s)", "2% settling time (s)")}</th><td>4.04</td><td>4.06</td><td>4.15</td><td>4.26</td><td>4.44</td><td>18.00</td></tr>
                </tbody>
            </table>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Poles describe linear time-invariant systems only. For a nonlinear system they decide local stability of an equilibrium point, as the
                page on Lyapunov stability states, and they give no region of attraction. If A changes with time, eigenvalues in the left half-plane at every instant do not even guarantee
                stability. A pole in the left half-plane also does not say how much model error the loop tolerates. The stability margins on the next page measure this. A time delay makes the
                characteristic equation transcendental, so the Routh–Hurwitz criterion no longer applies.
            </p>} ko={<p>
                Pole은 linear time-invariant system에만 적용된다. 비선형 시스템에서는 equilibrium point의 국소적인 안정성만 판별하며, region of
                attraction은 알 수 없다. A가 시간에 따라 변하면 매 순간의 eigenvalue가 모두 left half-plane에 있어도 안정성이 보장되지 않는다. Pole이 left half-plane에 있다는 사실만으로는
                loop가 모델 오차를 얼마나 견디는지도 알 수 없다. 이는 다음 페이지의 stability margin으로 측정한다. Time delay가 있으면 characteristic equation이 다항식이 아니므로
                Routh–Hurwitz criterion을 쓸 수 없다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/poles.py", code: python}, {path: "document/src/engine/poles.ts", code: typescript}]}/>
            <References works={["murray", "franklin", "hurwitz", "meinsma", "evans", "khalil"]}/>
        </>
    )
}

export default Poles
