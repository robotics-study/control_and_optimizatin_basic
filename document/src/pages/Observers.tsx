import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ObserverLab from "../views/ObserverLab"
import python from "../../../python/copt/control/observer.py?raw"
import typescript from "../engine/observer.ts?raw"

const Observers = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                State feedback u = −Kx requires every component of the state. A cart-pole usually has encoders for the cart position and the pole angle, but no sensor for the two velocities. An observer computes the missing states from the model, the known input and
                the measured output (Luenberger, 1971). This page derives the full-order and the reduced-order observer, shows when observer and feedback gain can be designed separately, and examines what the separation does not cover: noise, unknown forces and model errors.
            </p>} ko={<p>
                State feedback u = −Kx에는 상태의 모든 성분이 필요하다. Cart-pole에는 보통 카트의 위치와 막대의 각도를 재는 encoder가 있지만 두 속도를 재는 sensor는 없다. Observer는 모델, 알고 있는 입력, 측정한 출력으로 나머지 상태를
                계산한다(Luenberger, 1971). 이 페이지에서는 full-order observer와 reduced-order observer를 유도하고, observer와 feedback gain을 따로 설계할 수 있는 조건을 보인다. 이어서 이 결과가 다루지 않는 noise, 모델에 없는 힘, 모델 오차의 영향을 살펴본다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <T en={<p>
                Given are the plant <M x="\dot x = Ax + Bu"/>, <M x="y = Cx"/> with n states and q outputs, and the signals u and y up to the present time. The initial state is unknown. Sought is an estimate <M x="\hat x(t)"/> whose error tends to zero for every initial state.
                By <Link to={to("/algo/controllability")}>observability</Link> the state is determined by y and its derivatives, but differentiation is not usable with noise. For a noise component of amplitude ε and frequency ω the derivative has the amplitude εω, which is unbounded in ω.
            </p>} ko={<p>
                상태가 n개, 출력이 q개인 plant <M x="\dot x = Ax + Bu"/>, <M x="y = Cx"/>와 현재까지의 u, y가 주어진다. 초기 상태는 모른다. 모든 초기 상태에서 오차가 0으로 수렴하는 추정값 <M x="\hat x(t)"/>를 구한다.{" "}
                <Link to={to("/algo/controllability")}>Observable</Link>한 시스템의 상태는 y와 그 도함수로 결정되지만, noise가 있으면 미분을 쓸 수 없다. 진폭이 ε이고 주파수가 ω인 noise를 미분하면 진폭이 εω가 되어 ω에 따라 한없이 커진다.
            </p>}/>
            <T en={<p>
                Running a copy of the model without using y is not sufficient either. The error then obeys <M x="\dot{\tilde x} = A\tilde x"/> and grows whenever A is unstable, as it is for an inverted pendulum. The measurement has to enter as a correction.
            </p>} ko={<p>
                y를 쓰지 않고 모델만 계산해서도 안 된다. 이때 오차는 <M x="\dot{\tilde x} = A\tilde x"/>를 따르므로, inverted pendulum처럼 A가 불안정하면 오차가 커진다. 따라서 측정값으로 추정값을 보정해야 한다.
            </p>}/>

            <h2>Full-order observer</h2>
            <Definition title="Luenberger observer">
                <T en={<p>The observer is a copy of the model that is corrected in proportion to the difference between the measured and the predicted output:</p>}
                   ko={<p>Observer는 모델의 사본에, 측정한 출력과 예측한 출력의 차이에 비례하는 보정을 더한 것이다.</p>}/>
                <Equation x="\dot{\hat x} = A\hat x + Bu + L\,(y - C\hat x)" terms={[
                    ["\\hat x", t("new term: estimated state", "새로 추가된 항. 추정한 상태")], ["L", t("new term: observer gain, an n × q matrix. It is not the loop transfer function", "새로 추가된 항. observer gain. n × q 행렬이며 loop transfer function이 아니다")],
                    ["y", t("measured output", "측정한 출력")], ["u", t("input", "입력")], ["A, B, C", t("matrices of the plant", "plant의 행렬")],
                ]}/>
            </Definition>
            <T en={<p>
                Let <M x="\tilde x = x - \hat x"/>. Subtracting the observer from the plant cancels Bu, because both receive the same input, and <M x="y - C\hat x = C\tilde x"/>. The error therefore obeys an equation without input:
            </p>} ko={<p>
                <M x="\tilde x = x - \hat x"/>라고 하자. Plant의 식에서 observer의 식을 빼면, 입력이 같으므로 Bu가 없어지고 <M x="y - C\hat x = C\tilde x"/>이다. 따라서 오차는 입력이 없는 식을 따른다.
            </p>}/>
            <Equation x="\dot{\tilde x} = (A - LC)\,\tilde x, \qquad \tilde x(t) = e^{(A - LC)t}\,\tilde x(0)" terms={[
                ["\\tilde x", t("new term: estimation error, the true state minus the estimate", "새로 추가된 항. 추정 오차. 실제 상태에서 추정값을 뺀 것이다")], ["A - LC", t("matrix of the error dynamics", "오차 dynamics의 행렬")], ["L, C", t("observer gain and output matrix", "observer gain과 output matrix")], ["A", t("system matrix", "system matrix")],
            ]}/>
            <Theorem title={t("choice of the observer poles", "observer pole의 선택")}>
                <T en={<p>
                    The eigenvalues of A − LC can be placed at any n values, complex ones in conjugate pairs, by the choice of L if and only if (A, C) is observable. An L for which the error tends to zero from every initial value exists if and only if (A, C) is detectable.
                </p>} ko={<p>
                    A − LC의 eigenvalue를 원하는 n개의 값(복소수는 켤레 쌍)에 놓는 L이 항상 존재할 필요충분조건은 (A, C)가 observable한 것이다. 모든 초기 오차가 0으로 수렴하게 하는 L이 존재할 필요충분조건은 (A, C)가 detectable한 것이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    A matrix and its transpose have the same eigenvalues, and <M x="(A - LC)^\top = A^\top - C^\top L^\top"/>. This is the closed-loop matrix of the pair <M x="(A^\top, C^\top)"/> with the feedback gain <M x="L^\top"/>. By the result on pole placement its eigenvalues can be chosen freely if and only if{" "}
                    <M x="(A^\top, C^\top)"/> is controllable, which is equivalent to observability of (A, C). If (A, C) is not observable, some mode v with Av = λv and Cv = 0 satisfies (A − LC)v = λv for every L. The error along v decays if and only if Re λ &lt; 0, which is the definition of detectability. ∎
                </p>} ko={<p>
                    행렬과 그 전치 행렬의 eigenvalue는 같고 <M x="(A - LC)^\top = A^\top - C^\top L^\top"/>이다. 이는 <M x="(A^\top, C^\top)"/>에 feedback gain <M x="L^\top"/>를 쓴 closed-loop 행렬이다. Pole placement의 결과에 따르면 이 eigenvalue를 자유롭게 정할 수 있을 필요충분조건은{" "}
                    <M x="(A^\top, C^\top)"/>가 controllable한 것이고, 이는 (A, C)가 observable한 것과 같다. (A, C)가 observable하지 않으면 Av = λv, Cv = 0인 mode v가 있고, 모든 L에서 (A − LC)v = λv이다. v 방향의 오차가 감쇠할 필요충분조건은 Re λ &lt; 0이며, 이것이 detectable의 정의이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("the pendulum with a measured angle", "각도만 측정하는 pendulum")}>
                <T en={<ol>
                    <li>For unit mass and length <M x="\ddot\theta = 9.81\,\theta + u"/>, so A = [0 1; 9.81 0], B = (0, 1)<sup>⊤</sup> and C = (1, 0). The matrix with the rows C and CA is the identity, and the system is observable.</li>
                    <li>With L = (l₁, l₂)<sup>⊤</sup>, A − LC = [−l₁ 1; 9.81 − l₂ 0] has the characteristic polynomial s² + l₁s + l₂ − 9.81.</li>
                    <li>Two poles at −8 require s² + 16s + 64, hence L = (16, 73.81).</li>
                    <li>From <M x="\tilde\theta(0) = 0.1"/> rad and an exact rate, the error of the rate starts with the slope 9.81 · 0.1 − 73.81 · 0.1 = −6.4 rad/s². An error of the angle thus first creates an error of the rate, which decays afterwards.</li>
                </ol>} ko={<ol>
                    <li>질량과 길이가 1이면 <M x="\ddot\theta = 9.81\,\theta + u"/>이므로 A = [0 1; 9.81 0], B = (0, 1)<sup>⊤</sup>, C = (1, 0)이다. C와 CA를 행으로 하는 행렬이 단위행렬이므로 observable하다.</li>
                    <li>L = (l₁, l₂)<sup>⊤</sup>이면 A − LC = [−l₁ 1; 9.81 − l₂ 0]의 characteristic polynomial은 s² + l₁s + l₂ − 9.81이다.</li>
                    <li>두 pole을 −8에 놓으려면 s² + 16s + 64이어야 하므로 L = (16, 73.81)이다.</li>
                    <li><M x="\tilde\theta(0) = 0.1"/> rad이고 각속도의 오차가 0이면, 각속도 오차의 처음 기울기는 9.81 · 0.1 − 73.81 · 0.1 = −6.4 rad/s²이다. 각도의 오차가 먼저 각속도의 오차를 만들고, 그 뒤에 함께 감쇠한다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Output Feedback and the Separation Principle", "Output feedback과 separation principle")}</h2>
            <T en={<p>
                The feedback uses the estimate in place of the state, <M x="u = -K\hat x"/>. With <M x="\hat x = x - \tilde x"/> the plant becomes <M x="\dot x = (A - BK)x + BK\tilde x"/>. Together with the error equation the closed loop has 2n states:
            </p>} ko={<p>
                Feedback에는 상태 대신 추정값을 써서 <M x="u = -K\hat x"/>로 둔다. <M x="\hat x = x - \tilde x"/>이므로 plant의 식은 <M x="\dot x = (A - BK)x + BK\tilde x"/>가 된다. 오차의 식과 합치면 closed loop의 상태는 2n개이다.
            </p>}/>
            <Equation x="\frac{d}{dt}\begin{bmatrix} x \\ \tilde x \end{bmatrix} = \begin{bmatrix} A - BK & BK \\ 0 & A - LC \end{bmatrix} \begin{bmatrix} x \\ \tilde x \end{bmatrix}" terms={[
                ["x, \\tilde x", t("state and estimation error", "상태와 추정 오차")], ["A - BK", t("closed loop with the full state", "전체 상태를 쓰는 closed loop")], ["A - LC", t("error dynamics of the observer", "observer의 오차 dynamics")], ["K, L", t("feedback gain and observer gain", "feedback gain과 observer gain")],
            ]}/>
            <T en={<p>
                The matrix is block triangular, so its characteristic polynomial is the product det(sI − A + BK) · det(sI − A + LC). The closed-loop poles are those of the state feedback together with those of the observer. This is the <b>separation principle</b>: K and L can be designed
                independently, and a stabilizing pair exists if (A, B) is stabilizable and (A, C) is detectable. The estimation error acts on the state through BK, but the state does not act on the estimation error.
            </p>} ko={<p>
                이 행렬은 block triangular이므로 characteristic polynomial은 det(sI − A + BK) · det(sI − A + LC)이다. 즉 closed-loop pole은 state feedback의 pole과 observer의 pole을 합친 것이다. 이를 <b>separation principle</b>이라고 한다. K와 L을 따로
                설계할 수 있으며, (A, B)가 stabilizable하고 (A, C)가 detectable하면 전체를 안정화하는 K와 L이 존재한다. 추정 오차는 BK를 통해 상태에 영향을 주지만, 상태는 추정 오차에 영향을 주지 않는다.
            </p>}/>
            <T en={<p>
                Eliminating <M x="\hat x"/> shows that observer and gain together are an ordinary dynamic compensator from y to u:
            </p>} ko={<p>
                <M x="\hat x"/>을 소거하면 observer와 gain을 합친 것이 y에서 u로 가는 보통의 dynamic compensator임을 알 수 있다.
            </p>}/>
            <Equation x="u(s) = -C_K(s)\, y(s), \qquad C_K(s) = K\,(sI - A + BK + LC)^{-1} L" terms={[
                ["C_K", t("new term: transfer function of the compensator, of order n and strictly proper", "새로 추가된 항. compensator의 transfer function. 차수는 n이고 strictly proper이다")], ["K, L", t("feedback gain and observer gain", "feedback gain과 observer gain")], ["A, B, C", t("matrices of the plant", "plant의 행렬")], ["s", t("Laplace variable", "Laplace 변수")], ["u, y", t("input and measured output", "입력과 측정한 출력")],
            ]}/>
            <Example title={t("compensator of the pendulum", "pendulum의 compensator")}>
                <T en={<ol>
                    <li>K = (14.81, 4) places the poles of the state feedback at −2 ± j. With L = (16, 73.81), A − BK − LC = [−16 1; −78.81 −4], and det(sI − A + BK + LC) = s² + 20s + 142.81.</li>
                    <li>Multiplying out gives <M x="C_K(s) = \dfrac{532.2\,s + 1721.0}{s^2 + 20s + 142.81}"/>, with a zero at −3.23 and poles at −10 ± 6.54j. The zero is slower than the poles, so the compensator adds phase lead, as the derivative term of a PD controller does, and it attenuates high frequencies.</li>
                    <li>The closed-loop polynomial is (s² − 9.81)(s² + 20s + 142.81) + 532.2s + 1721.0 = s⁴ + 20s³ + 133s² + 336s + 320. This equals (s² + 4s + 5)(s² + 16s + 64), as the separation principle states.</li>
                </ol>} ko={<ol>
                    <li>K = (14.81, 4)이면 state feedback의 pole은 −2 ± j이다. L = (16, 73.81)이면 A − BK − LC = [−16 1; −78.81 −4]이고 det(sI − A + BK + LC) = s² + 20s + 142.81이다.</li>
                    <li>전개하면 <M x="C_K(s) = \dfrac{532.2\,s + 1721.0}{s^2 + 20s + 142.81}"/>이다. Zero는 −3.23, pole은 −10 ± 6.54j이다. Zero가 pole보다 느리므로 PD 제어기의 derivative 항처럼 phase lead를 만들고, 높은 주파수는 감쇠시킨다.</li>
                    <li>Closed-loop polynomial은 (s² − 9.81)(s² + 20s + 142.81) + 532.2s + 1721.0 = s⁴ + 20s³ + 133s² + 336s + 320이다. 이는 (s² + 4s + 5)(s² + 16s + 64)와 같으며 separation principle과 일치한다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Discrete-Time Observer of the Cart-Pole", "Cart-pole의 discrete-time observer")}</h2>
            <T en={<p>
                A digital controller receives a measurement every 0.02 s. With the exact discretisation of the plant the observer becomes <M x="\hat x_{k+1} = A\hat x_k + Bu_k + L(y_k - C\hat x_k)"/>, and the error obeys <M x="\tilde x_{k+1} = (A - LC)\tilde x_k"/>. It decays if all eigenvalues lie inside the unit circle. A continuous pole at −α corresponds to{" "}
                <M x="\rho = e^{-0.02\alpha}"/>.
            </p>} ko={<p>
                디지털 제어기는 0.02 s마다 측정값을 받는다. Plant를 정확히 이산화하면 observer는 <M x="\hat x_{k+1} = A\hat x_k + Bu_k + L(y_k - C\hat x_k)"/>이고 오차는 <M x="\tilde x_{k+1} = (A - LC)\tilde x_k"/>를 따른다. 모든 eigenvalue가 단위원 안에 있으면 오차가 감쇠한다. Continuous-time의 pole −α는{" "}
                <M x="\rho = e^{-0.02\alpha}"/>에 해당한다.
            </p>}/>
            <T en={<p>
                Ackermann&apos;s formula covers one output only, while the cart-pole has two. Here the measured states are the positions and the remaining ones their velocities, and this structure gives L directly. Split A into 2 × 2 blocks so that <M x="C = [\,I \;\; 0\,]"/>. If <M x="A_{12}"/> is invertible, all four error poles are placed at ρ by
            </p>} ko={<p>
                Ackermann&apos;s formula는 출력이 하나일 때만 쓸 수 있는데 cart-pole의 출력은 두 개이다. 여기서는 측정하는 상태가 위치이고 나머지가 그 속도이므로, 이 구조에서 L을 직접 구할 수 있다. <M x="C = [\,I \;\; 0\,]"/>가 되도록 A를 2 × 2 블록으로 나눈다. <M x="A_{12}"/>의 역행렬이 있으면 다음 L이 네 개의 오차 pole을 모두 ρ에 놓는다.
            </p>}/>
            <Equation x="L = \begin{bmatrix} A_{11} + F - 2\rho I \\ A_{21} + A_{12}^{-1}(F - \rho I)^2 \end{bmatrix}, \qquad F = A_{12} A_{22} A_{12}^{-1}" terms={[
                ["A_{ij}", t("new term: blocks of the discrete system matrix, index 1 for the measured and 2 for the unmeasured states", "새로 추가된 항. 이산화한 system matrix의 블록. 1은 측정하는 상태, 2는 측정하지 않는 상태이다")], ["\\rho", t("new term: wanted eigenvalue of A − LC", "새로 추가된 항. A − LC의 원하는 eigenvalue")],
                ["F", t("new term: abbreviation, similar to A₂₂", "새로 추가된 항. A₂₂와 similar인 행렬을 줄여 적은 것")], ["L", t("observer gain", "observer gain")], ["I", t("identity matrix", "단위행렬")],
            ]}/>
            <Proof>
                <T en={<p>
                    Write the error as (e, d) with the measured part e, and let L₁, L₂ be the blocks of L. Then <M x="e_{k+1} = (A_{11} - L_1)e_k + A_{12}d_k"/> and <M x="d_{k+1} = (A_{21} - L_2)e_k + A_{22}d_k"/>. Solving the first equation for <M x="d_k"/> and inserting it into the second eliminates d:
                </p>} ko={<p>
                    오차를 (e, d)로 나누고 e를 측정하는 부분이라고 하자. L의 두 블록을 L₁, L₂라고 하면 <M x="e_{k+1} = (A_{11} - L_1)e_k + A_{12}d_k"/>, <M x="d_{k+1} = (A_{21} - L_2)e_k + A_{22}d_k"/>이다. 첫째 식에서 <M x="d_k"/>를 구해 둘째 식에 넣으면 d가 소거된다.
                </p>}/>
                <Equation x="\begin{aligned} e_{k+2} = {}& (A_{11} - L_1 + F)\, e_{k+1} \\ & + \big[ A_{12}(A_{21} - L_2) - F(A_{11} - L_1) \big]\, e_k \end{aligned}" terms={[
                    ["e_k", t("error of the measured states at step k", "step k에서 측정하는 상태의 오차")], ["L_1, L_2", t("upper and lower block of L", "L의 위와 아래 블록")], ["F, A_{ij}", t("matrices as above", "위에서 정의한 행렬")],
                ]}/>
                <T en={<p>
                    The formula for L₁ gives <M x="A_{11} - L_1 = 2\rho I - F"/>, so the first coefficient is 2ρI. With L₂ the bracket is <M x="-(F - \rho I)^2 - F(2\rho I - F) = -\rho^2 I"/>. Each component of e then satisfies <M x="e_{k+2} = 2\rho e_{k+1} - \rho^2 e_k"/>, whose characteristic polynomial is <M x="(z - \rho)^2"/>. ∎
                </p>} ko={<p>
                    L₁의 식에서 <M x="A_{11} - L_1 = 2\rho I - F"/>이므로 첫째 계수는 2ρI이다. L₂를 넣으면 대괄호는 <M x="-(F - \rho I)^2 - F(2\rho I - F) = -\rho^2 I"/>이다. 따라서 e의 각 성분은 <M x="e_{k+2} = 2\rho e_{k+1} - \rho^2 e_k"/>를 따르고, 그 characteristic polynomial은 <M x="(z - \rho)^2"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                <M x="\hat x_{k+1}"/> uses the measurement <M x="y_k"/>, so the force at step k + 1 is computed before <M x="y_{k+1}"/> is available. This leaves a whole period for the computation. The input in the observer has to be the applied one. If the force is limited, the limited value is inserted, since otherwise Bu does not cancel.
            </p>} ko={<p>
                <M x="\hat x_{k+1}"/>은 측정값 <M x="y_k"/>까지 쓰므로, step k + 1의 힘은 <M x="y_{k+1}"/>을 받기 전에 계산할 수 있다. 그래서 계산에 한 주기를 모두 쓸 수 있다. Observer에 넣는 입력은 실제로 적용한 값이어야 한다. 힘에 제한이 있으면 제한한 뒤의 값을 넣는다. 그러지 않으면 Bu가 상쇄되지 않는다.
            </p>}/>

            <h2>Reduced-order observer</h2>
            <T en={<p>
                The full-order observer also estimates the states that are measured. Without noise this is redundant. A reduced-order observer (Luenberger, 1971) estimates only the n − q unmeasured states <M x="x_2"/> and takes <M x="x_1 = y"/> directly. The row of the dynamics for <M x="x_1"/> can be read as a measurement of <M x="x_2"/>, because{" "}
                <M x="y_{k+1} - A_{11}y_k - B_1u_k = A_{12}x_{2,k}"/> contains only known quantities on the left. An observer for <M x="x_2"/> with this measurement is
            </p>} ko={<p>
                Full-order observer는 측정하는 상태까지 추정하며, noise가 없으면 이는 불필요하다. Reduced-order observer(Luenberger, 1971)는 측정하지 않는 n − q개의 상태 <M x="x_2"/>만 추정하고 <M x="x_1 = y"/>는 측정값을 그대로 쓴다. Dynamics에서 <M x="x_1"/>에 해당하는 행은 <M x="x_2"/>의 측정으로 볼 수 있다.{" "}
                <M x="y_{k+1} - A_{11}y_k - B_1u_k = A_{12}x_{2,k}"/>의 좌변이 모두 아는 값이기 때문이다. 이 측정을 쓰는 <M x="x_2"/>의 observer는 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} \hat x_{2,k+1} = {}& A_{21}y_k + A_{22}\hat x_{2,k} + B_2u_k \\ & + N\big(y_{k+1} - A_{11}y_k - B_1u_k - A_{12}\hat x_{2,k}\big) \end{aligned}" terms={[
                ["\\hat x_2", t("new term: estimate of the unmeasured states", "새로 추가된 항. 측정하지 않는 상태의 추정값")], ["N", t("new term: gain of the reduced-order observer", "새로 추가된 항. reduced-order observer의 gain")], ["y_k", t("measured states x₁ at step k", "step k에서 측정한 상태 x₁")],
                ["A_{ij}, B_i", t("blocks of the discrete A and B", "이산화한 A와 B의 블록")], ["u_k", t("input", "입력")],
            ]}/>
            <T en={<p>
                Subtracting it from the true dynamics gives <M x="\tilde x_{2,k+1} = (A_{22} - NA_{12})\tilde x_{2,k}"/>. For an invertible <M x="A_{12}"/> the gain <M x="N = (A_{22} - \rho I)A_{12}^{-1}"/> makes this matrix equal to ρI. The implementation stores <M x="z_k = \hat x_{2,k} - Ny_k"/>, which can be computed from quantities of the previous step, and forms{" "}
                <M x="\hat x_{2,k} = z_k + Ny_k"/> when the measurement arrives.
            </p>} ko={<p>
                실제 dynamics에서 이 식을 빼면 <M x="\tilde x_{2,k+1} = (A_{22} - NA_{12})\tilde x_{2,k}"/>이다. <M x="A_{12}"/>의 역행렬이 있으면 <M x="N = (A_{22} - \rho I)A_{12}^{-1}"/>로 이 행렬을 ρI로 만들 수 있다. 구현에서는 이전 step의 값만으로 계산되는 <M x="z_k = \hat x_{2,k} - Ny_k"/>를 저장하고, 측정값이 들어오면{" "}
                <M x="\hat x_{2,k} = z_k + Ny_k"/>를 구한다.
            </p>}/>
            <Example title={t("reduced-order observer of the pendulum, pole −8", "pendulum의 reduced-order observer, pole −8")}>
                <T en={<p>
                    In continuous time <M x="\dot{\hat\omega} = 9.81\,\theta + u + N(\dot\theta - \hat\omega)"/> with the error pole −N, so N = 8. With <M x="z = \hat\omega - 8\theta"/> the derivative of the measurement disappears: <M x="\dot z = -8z - 54.19\,\theta + u"/>. The feedback u = −14.81θ − 4(z + 8θ) gives{" "}
                    <M x="C_K(s) = (46.81\,s + 157.72)/(s + 12)"/>, a lead compensator of first order. The closed-loop polynomial is (s² − 9.81)(s + 12) + 46.81s + 157.72 = s³ + 12s² + 37s + 40 = (s² + 4s + 5)(s + 8).
                </p>} ko={<p>
                    Continuous time에서 <M x="\dot{\hat\omega} = 9.81\,\theta + u + N(\dot\theta - \hat\omega)"/>의 오차 pole은 −N이므로 N = 8이다. <M x="z = \hat\omega - 8\theta"/>로 두면 측정값의 미분이 없어져 <M x="\dot z = -8z - 54.19\,\theta + u"/>가 된다. Feedback u = −14.81θ − 4(z + 8θ)를 쓰면{" "}
                    <M x="C_K(s) = (46.81\,s + 157.72)/(s + 12)"/>이며, 이는 1차 lead compensator이다. Closed-loop polynomial은 (s² − 9.81)(s + 12) + 46.81s + 157.72 = s³ + 12s² + 37s + 40 = (s² + 4s + 5)(s + 8)이다.
                </p>}/>
            </Example>
            <T en={<p>
                For s → ∞ this compensator tends to the constant 46.81, whereas the full-order one tends to zero. Measurement noise of high frequency thus reaches the input without attenuation. The reduced-order observer has fewer states and less lag, and the full-order observer filters all outputs.
            </p>} ko={<p>
                s → ∞에서 이 compensator는 상수 46.81로, full-order observer의 compensator는 0으로 수렴한다. 따라서 reduced-order observer에서는 높은 주파수의 measurement noise가 감쇠하지 않고 입력에 전달된다. Reduced-order observer는 상태가 적고 lag가 작으며, full-order observer는 모든 출력을 filtering한다.
            </p>}/>

            <h2>{t("Noise and the Speed of the Observer", "Noise와 observer의 속도")}</h2>
            <T en={<p>
                Without noise a faster observer is always better. With a disturbance w and measurement noise v, <M x="\dot x = Ax + Bu + w"/> and y = Cx + v, the error equation becomes <M x="\dot{\tilde x} = (A - LC)\tilde x + w - Lv"/>. A larger L shortens the memory of the error but multiplies v. For a scalar state <M x="\dot x = ax + w"/>, y = x + v with independent white noise of intensities W and V
                the stationary variance P satisfies 0 = 2(a − L)P + W + L²V, so
            </p>} ko={<p>
                Noise가 없으면 observer가 빠를수록 좋다. Disturbance w와 measurement noise v가 있어 <M x="\dot x = Ax + Bu + w"/>, y = Cx + v이면 오차의 식은 <M x="\dot{\tilde x} = (A - LC)\tilde x + w - Lv"/>가 된다. L이 크면 오차는 빨리 사라지지만 v에 L이 곱해진다. Scalar 상태 <M x="\dot x = ax + w"/>, y = x + v에서 intensity가 W와 V인
                서로 독립인 white noise를 생각하면, stationary variance P는 0 = 2(a − L)P + W + L²V를 만족하므로 다음과 같다.
            </p>}/>
            <Equation x="P(L) = \frac{W + L^2 V}{2(L - a)}, \qquad L^\star = a + \sqrt{a^2 + W/V}, \qquad P(L^\star) = L^\star V" terms={[
                ["P", t("new term: stationary variance of the estimation error", "새로 추가된 항. 추정 오차의 stationary variance")], ["W, V", t("new term: intensities of the disturbance and of the measurement noise", "새로 추가된 항. disturbance와 measurement noise의 intensity")],
                ["a", t("pole of the plant", "plant의 pole")], ["L^\\star", t("new term: gain with the smallest variance", "새로 추가된 항. variance가 최소가 되는 gain")], ["L", t("observer gain, larger than a", "observer gain. a보다 크다")],
            ]}/>
            <T en={<p>
                The minimum follows from dP/dL = 0, that is 2LV(L − a) = W + L²V, or L²V − 2aLV − W = 0. For a = 1, W = 3 and V = 1 the best gain is L = 3 with P = 3. The slower choice L = 2 gives 3.5 and the faster choice L = 6 gives 3.9. The best speed depends only on the ratio W/V. The{" "}
                <Link to={to("/algo/kalman-filter")}>Kalman filter</Link> carries out this minimisation for any number of states.
            </p>} ko={<p>
                최솟값은 dP/dL = 0, 즉 2LV(L − a) = W + L²V에서 L²V − 2aLV − W = 0을 풀어 얻는다. a = 1, W = 3, V = 1이면 L = 3에서 P = 3으로 최소이다. 더 느린 L = 2에서는 3.5, 더 빠른 L = 6에서는 3.9이다. 가장 좋은 속도는 W/V의 비율에만 의존한다.{" "}
                <Link to={to("/algo/kalman-filter")}>Kalman filter</Link>는 상태의 수와 관계없이 이 최소화 문제를 푼다.
            </p>}/>
            <T en={<p>
                Table 1 shows both effects for the cart-pole. A slow observer starts from a wrong estimate for a longer time, so the pole falls from smaller angles. A fast one transmits more noise to the force.
            </p>} ko={<p>
                표 1에서 cart-pole에 나타나는 두 영향을 볼 수 있다. 느린 observer는 처음의 잘못된 추정값을 오래 유지하므로 더 작은 각도에서도 막대가 넘어진다. 빠른 observer는 noise를 힘에 더 많이 전달한다.
            </p>}/>
            <table>
                <caption><T en={<>Table 1. Nonlinear cart-pole, period 0.02 s, |u| ≤ 20 N, <M x="\hat x_0 = 0"/>, LQR gain with the weights of the LQR page. Standard deviations over 100 s near the upright state, noise of 2 mm and 0.005 rad. The largest start angle at rest is searched without noise in steps of 0.01 rad over 10 s.</>}
                    ko={<>표 1. 비선형 cart-pole. 주기 0.02 s, |u| ≤ 20 N, <M x="\hat x_0 = 0"/>, LQR 페이지의 가중치로 구한 gain. 표준편차는 upright position 근처에서 100 s 동안 구했고 noise는 2 mm와 0.005 rad이다. 정지 상태에서 시작할 수 있는 최대 각도는 noise 없이 0.01 rad 간격으로 10 s 동안 확인했다.</>}/></caption>
                <thead><tr><th>{t("state used by the feedback", "feedback에 쓰는 상태")}</th><th>α (1/s)</th><th><T en={<>σ of the error of <M x="\dot\theta"/> (rad/s)</>} ko={<><M x="\dot\theta"/> 오차의 σ (rad/s)</>}/></th><th>{t("σ of the force (N)", "힘의 σ (N)")}</th><th>{t("largest start angle (rad)", "최대 시작 각도 (rad)")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("true state", "실제 상태")}</th><td>–</td><td>0</td><td>0</td><td>0.86</td></tr>
                    <tr><th>full-order</th><td>3</td><td>0.010</td><td>0.15</td><td>0.66</td></tr>
                    <tr><th>full-order</th><td>10</td><td>0.014</td><td>0.29</td><td>0.76</td></tr>
                    <tr><th>full-order</th><td>20</td><td>0.033</td><td>0.57</td><td>0.79</td></tr>
                    <tr><th>full-order</th><td>80</td><td>0.192</td><td>2.72</td><td>0.80</td></tr>
                    <tr><th>reduced-order</th><td>3</td><td>0.016</td><td>0.43</td><td>0.85</td></tr>
                    <tr><th>reduced-order</th><td>10</td><td>0.047</td><td>0.82</td><td>0.85</td></tr>
                    <tr><th>reduced-order</th><td>40</td><td>0.161</td><td>2.17</td><td>0.85</td></tr>
                </tbody>
            </table>
            <T en={<p>
                A common rule places the observer poles a few times farther left than the poles of the state feedback, so that the estimate converges before the feedback acts on it. The upper limit is set by the noise and by the sampling period. At α = 80 the error factor per step is already 0.20, and further acceleration leaves no filtering at all.
            </p>} ko={<p>
                흔히 observer pole을 state feedback의 pole보다 몇 배 왼쪽에 놓는다. 그러면 feedback이 크게 작용하기 전에 추정값이 수렴한다. 속도의 상한은 noise와 sampling period로 정해진다. α = 80에서는 오차가 step마다 0.20배가 되므로, 더 빠르게 하면 filtering이 거의 없어진다.
            </p>}/>

            <Algorithm code={`def output_feedback(A, B, K, L):
    x_hat ← initial guess
    every sampling period:
        u ← −K x_hat, limited to the admissible range     # 1
        apply u;   y ← measurement of the current state   # 2
        x_hat ← A x_hat + B u + L (y − C x_hat)           # 3`} steps={[
                {en: "The force depends on the measurements up to the previous period only.", ko: "힘은 이전 주기까지의 측정값에만 의존한다."},
                {en: "The measurement is taken at the start of the period, when u is applied.", ko: "측정은 u를 적용하는 주기의 시작에서 이루어진다."},
                {en: "The limited force enters the prediction. The bracket is the prediction error of the output.", ko: "예측에는 제한한 뒤의 힘을 넣는다. 괄호 안은 출력의 예측 오차이다."},
            ]}/>
            <T en={<p>
                One step costs two matrix-vector products with n² and a few with nq and nm entries. The design needs the solution of small linear systems only once. For larger systems a numerically reliable pole-placement routine or the Riccati equation is used instead of a closed formula.
            </p>} ko={<p>
                한 step에는 크기가 n², nq, nm인 행렬과 벡터의 곱이 몇 번 필요하다. 설계에서는 작은 linear system을 한 번만 풀면 된다. 시스템이 크면 closed form 대신 수치적으로 안정한 pole placement 알고리즘이나 Riccati equation을 쓴다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><ObserverLab/></DemoBoundary>

            <h2>{t("Unknown Forces and Integral Action", "모델에 없는 힘과 integral action")}</h2>
            <T en={<p>
                Suppose a constant force d acts on the cart, for example because the track is inclined. It is missing in the observer, so it does not cancel in the error equation: <M x="\dot{\tilde x} = (A - LC)\tilde x + Bd"/>. The error converges to <M x="\tilde x_\infty = -(A - LC)^{-1}Bd"/> instead of zero, and the controller regulates a wrong state.
            </p>} ko={<p>
                트랙이 기울어진 경우처럼 카트에 상수 힘 d가 작용한다고 하자. Observer에는 이 힘이 없으므로 오차의 식에서 상쇄되지 않고 <M x="\dot{\tilde x} = (A - LC)\tilde x + Bd"/>가 된다. 오차는 0이 아니라 <M x="\tilde x_\infty = -(A - LC)^{-1}Bd"/>로 수렴하고, 제어기는 잘못된 상태를 기준으로 동작한다.
            </p>}/>
            <T en={<p>
                Integral action removes the effect on the regulated output. A state η accumulates the measured position, and the feedback acts on the pair <M x="(\hat x, \eta)"/>:
            </p>} ko={<p>
                Integral action을 쓰면 제어하려는 출력에서 이 영향을 없앨 수 있다. 상태 η에 측정한 위치를 누적하고, feedback은 <M x="(\hat x, \eta)"/>에 작용한다.
            </p>}/>
            <Equation x="\dot\eta = C_p\, y - r, \qquad u = -K_x \hat x - K_\eta \eta" terms={[
                ["\\eta", t("new term: integral of the measured tracking error", "새로 추가된 항. 측정한 tracking error의 적분")], ["C_p", t("new term: row that selects the regulated output from y", "새로 추가된 항. y에서 제어할 출력을 고르는 행")], ["r", t("constant reference", "상수 reference")],
                ["K_x, K_\\eta", t("two parts of the gain of the augmented system", "확장한 시스템에서 구한 gain의 두 부분")], ["y, \\hat x, u", t("measured output, estimate and input", "측정한 출력, 추정값, 입력")],
            ]}/>
            <T en={<p>
                The separation principle still holds, because η is known exactly and only <M x="\hat x"/> carries an error. The poles are those of the augmented state feedback, whose design is given on the page on <Link to={to("/algo/lqr")}>LQR</Link>, and those of A − LC. In a stable closed loop with constant d all signals converge. Then <M x="\dot\eta = 0"/>, and <M x="C_p y = r"/> holds
                whatever the bias of <M x="\hat x"/> is. It is important that η integrates the measurement and not the estimate, because an integral of <M x="\hat x"/> would only bring the biased estimate to r.
            </p>} ko={<p>
                η는 정확히 아는 값이고 오차는 <M x="\hat x"/>에만 있으므로 separation principle은 그대로 성립한다. Pole은 확장한 시스템의 state feedback과 A − LC의 pole을 합친 것이다. 확장한 시스템의 설계는 <Link to={to("/algo/lqr")}>LQR</Link> 페이지에 있다. d가 상수이고 closed loop가 안정하면 모든 신호가 수렴한다. 그러면 <M x="\dot\eta = 0"/>이므로 <M x="\hat x"/>의
                bias와 관계없이 <M x="C_p y = r"/>이 된다. 이때 η에는 추정값이 아니라 측정값을 적분해야 한다. <M x="\hat x"/>을 적분하면 bias가 있는 추정값이 r로 수렴할 뿐이다.
            </p>}/>
            <table>
                <caption>{t("Table 2. State after 30 s with an unknown force of 1 N on the cart, full-order observer with α = 10, no noise", "표 2. 모델에 없는 힘 1 N이 카트에 작용할 때 30 s 뒤의 상태. Full-order observer, α = 10, noise 없음")}</caption>
                <thead><tr><th>{t("integral action", "integral action")}</th><th>p (m)</th><th><M x="\hat p"/> (m)</th><th>θ (rad)</th><th><M x="\hat\theta"/> (rad)</th></tr></thead>
                <tbody>
                    <tr><th>{t("no", "없음")}</th><td>−1.127</td><td>−1.139</td><td>0.000</td><td>0.020</td></tr>
                    <tr><th>{t("yes", "있음")}</th><td>0.000</td><td>−0.012</td><td>0.000</td><td>0.020</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In both rows the pole is upright and the observer reports a tilt of 0.020 rad. The bias of the estimate is the same, and only the position is corrected. To remove the bias itself, d has to be estimated as an additional state.
            </p>} ko={<p>
                두 경우 모두 막대는 똑바로 서 있지만 observer는 0.020 rad만큼 기울었다고 추정한다. 추정값의 bias는 그대로이고 위치만 보정된 것이다. Bias까지 없애려면 d를 상태로 추가하여 함께 추정해야 한다.
            </p>}/>

            <h2>{t("Robustness", "Robustness")}</h2>
            <T en={<p>
                The separation principle concerns the nominal poles and not the robustness. Table 3 lists the maximum sensitivity M<sub>S</sub>, defined on the page on <Link to={to("/algo/margins")}>stability margins</Link>, for the pendulum loop opened at the plant input. The state feedback is the same in every row.
            </p>} ko={<p>
                Separation principle은 모델이 정확할 때의 pole에 대한 것이며 robustness에는 적용되지 않는다. 표 3은 pendulum에서 plant의 입력에서 loop를 끊고 구한 maximum sensitivity M<sub>S</sub>이다. 정의는 <Link to={to("/algo/margins")}>stability margin</Link> 페이지에 있다. State feedback은 모든 행에서 같다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Pendulum with K = (14.81, 4), continuous time. Both poles of a full-order observer at the same position", "표 3. K = (14.81, 4)인 pendulum, continuous time. Full-order observer의 두 pole은 같은 위치에 놓았다")}</caption>
                <thead><tr><th>{t("state used by the feedback", "feedback에 쓰는 상태")}</th><th>{t("observer gain", "observer gain")}</th><th>M<sub>S</sub></th></tr></thead>
                <tbody>
                    <tr><th>{t("measured", "측정한 전체 상태")}</th><td>–</td><td>1.96</td></tr>
                    <tr><th>{t("full-order, poles at −8", "full-order, pole −8")}</th><td>(16, 73.8)</td><td>4.38</td></tr>
                    <tr><th>{t("full-order, poles at −20", "full-order, pole −20")}</th><td>(40, 409.8)</td><td>2.82</td></tr>
                    <tr><th>{t("full-order, poles at −50", "full-order, pole −50")}</th><td>(100, 2509.8)</td><td>2.29</td></tr>
                    <tr><th>{t("reduced-order, pole at −8", "reduced-order, pole −8")}</th><td>8</td><td>2.94</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The observer reduces the distance of the Nyquist plot from the critical point although all poles are where they were placed. In this example a faster observer approaches the value of the full state, but its gain on the measured angle grows from 74 to 2510. Doyle (1978) shows by an example that LQR combined with a Kalman filter has no guaranteed
                margins. They have to be checked after the design. The example and a method that restores the margins are treated on the page on <Link to={to("/algo/lqg")}>LQG control</Link>.
            </p>} ko={<p>
                모든 pole이 지정한 자리에 있는데도 observer를 쓰면 Nyquist plot에서 critical point까지의 거리가 줄어든다. 이 예제에서는 observer가 빠를수록 전체 상태를 측정할 때의 값에 가까워지지만, 측정한 각도에 곱하는 gain이 74에서 2510으로 커진다. Doyle(1978)은 LQR과 Kalman filter를 함께 쓰면 보장되는 margin이 없음을 예로
                보였다. 따라서 설계한 뒤에 margin을 확인해야 한다. 이 예와 margin을 회복하는 방법은 <Link to={to("/algo/lqg")}>LQG control</Link> 페이지에서 다룬다.
            </p>}/>
            <T en={<p>
                A model error shows the same loss in the time domain. If the true system matrix is A + ΔA, the error equation contains the term ΔAx, the matrix above is no longer block triangular, and the poles mix.
            </p>} ko={<p>
                모델 오차가 있을 때도 같은 손실이 나타난다. 실제 system matrix가 A + ΔA이면 오차의 식에 ΔAx가 더해진다. 그러면 위의 행렬이 더 이상 block triangular가 아니고, 두 묶음의 pole이 서로 영향을 준다.
            </p>}/>
            <Example title={t("a pendulum shorter than its model", "모델보다 짧은 pendulum")}>
                <T en={<p>
                    Let the true plant be <M x="\ddot\theta = (9.81 + \delta)\theta + u"/> while controller and observer use 9.81. With the full state <M x="\ddot\theta = -(5 - \delta)\theta - 4\dot\theta"/>, which is stable for δ &lt; 5. With the observer the closed-loop polynomial is (s² − 9.81 − δ)(s² + 20s + 142.81) + 532.2s + 1721.0, whose constant term is 320 − 142.81δ. The loop becomes unstable at δ = 2.24. If only
                    the term 9.81/ℓ of the model is wrong, stability is lost at ℓ = 0.81 m instead of 0.66 m.
                </p>} ko={<p>
                    실제 plant는 <M x="\ddot\theta = (9.81 + \delta)\theta + u"/>인데 제어기와 observer에서는 9.81을 쓴다고 하자. 전체 상태를 쓰면 <M x="\ddot\theta = -(5 - \delta)\theta - 4\dot\theta"/>이므로 δ &lt; 5에서 안정하다. Observer를 쓰면 closed-loop polynomial이 (s² − 9.81 − δ)(s² + 20s + 142.81) + 532.2s + 1721.0이고 상수항은 320 − 142.81δ이다. 따라서 δ = 2.24에서
                    불안정해진다. 모델에서 9.81/ℓ 항만 틀렸다고 하면, 안정성을 잃는 길이는 0.66 m가 아니라 0.81 m이다.
                </p>}/>
            </Example>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The derivation assumes a linear plant. The nonlinear cart-pole follows it only near the upright state, which is one reason why the angles in the last column of Table 1 are bounded. For a nonlinear plant the separation is not exact, and a stable observer combined with a stable state feedback can fail for large initial errors. The last column
                illustrates this: with the same K and the same force limit, the pole falls from 0.80 rad when the state is estimated with α = 10, but not when it is measured.
            </p>} ko={<p>
                이 유도는 선형 plant를 가정한다. 비선형 cart-pole은 upright position 근처에서만 이 결과를 따르며, 표 1의 마지막 열에 각도의 한계가 있는 것도 이 때문이다. 비선형 plant에서는 separation이 정확히 성립하지 않는다. 안정한 observer와 안정한 state feedback을 결합해도 초기 오차가 크면 실패할 수 있다. 표 1의 마지막 열이 그 예이다.
                K와 힘의 제한이 같아도, 0.80 rad에서 시작하면 α = 10인 observer로 상태를 추정할 때는 막대가 넘어지고 상태를 측정할 때는 넘어지지 않는다.
            </p>}/>
            <T en={<p>
                Choosing poles also gives no rule for several outputs of different quality. The formula above treats the position and the angle alike, although their noise differs. The next page derives the gain from the statistics of the disturbance and of the sensors.
            </p>} ko={<p>
                Pole을 고르는 방법으로는 품질이 서로 다른 여러 출력을 어떻게 결합할지 정할 수 없다. 위의 식은 위치와 각도의 noise가 다른데도 둘을 똑같이 취급한다. 다음 페이지에서는 disturbance와 sensor의 통계적 성질에서 gain을 구한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/observer.py", code: python}, {path: "document/src/engine/observer.ts", code: typescript}]}/>
            <References works={["luenberger", "doyle", "murray"]}/>
        </>
    )
}

export default Observers
