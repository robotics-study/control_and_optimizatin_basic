import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import Source from "../ui/Source"
import TwoPolesLab from "../views/TwoPolesLab"
import python from "../../../python/copt/control/controllability.py?raw"
import typescript from "../engine/controllability.ts?raw"

const Controllability = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The preceding pages chose gains for loops in which one input drives one output directly. For a system with several states it is not obvious that suitable gains exist at all. Given are the
                matrices of <M x="\dot x = Ax + Bu"/>, <M x="y = Cx"/>. Before a feedback gain is designed, it must be known whether the input can influence every unstable mode, and whether the
                measurements reveal it. Controllability and observability answer these questions (Kalman, 1963). They are properties of the plant and of the placement of actuators and sensors, so
                no controller can compensate for their absence. The example is a cart that carries two inverted pendulums.
            </p>} ko={<p>
                앞의 페이지에서는 입력 하나가 출력 하나를 직접 움직이는 loop에서 gain을 정했다. 상태가 여러 개이면 알맞은 gain이 존재하는지조차 분명하지 않다. 시스템{" "}
                <M x="\dot x = Ax + Bu"/>, <M x="y = Cx"/>의 행렬이 주어졌을 때, feedback gain을 설계하기 전에 입력이 모든 unstable mode에 영향을 주는지와 측정값에 그 mode가 나타나는지를
                확인해야 한다. 이를 판별하는 개념이 controllability와 observability이다(Kalman, 1963). 둘은 plant와 actuator, sensor의 배치로 정해지는 성질이므로, 갖추어지지 않으면 어떤
                제어기로도 보완할 수 없다. 예제는 inverted pendulum 두 개를 세운 카트이다.
            </p>}/>

            <h2>Controllability</h2>
            <Definition title="controllable">
                <T en={<p>
                    The pair (A, B) is controllable if for every initial state x₀, every final state x₁ and every T &gt; 0 there is an input on [0, T] that brings the system from x₀ to x₁.
                </p>} ko={<p>
                    모든 초기 상태 x₀, 모든 최종 상태 x₁, 모든 T &gt; 0에 대해 [0, T]에서 x₀을 x₁로 옮기는 입력이 있으면 (A, B)가 controllable하다고 한다.
                </p>}/>
            </Definition>
            <T en={<p>
                Multiplying <M x="\dot x - Ax = Bu"/> by <M x="e^{-At}"/> gives <M x="\frac{d}{dt}(e^{-At}x) = e^{-At}Bu"/>, and integration yields the solution
            </p>} ko={<p>
                <M x="\dot x - Ax = Bu"/>에 <M x="e^{-At}"/>를 곱하면 <M x="\frac{d}{dt}(e^{-At}x) = e^{-At}Bu"/>이고, 이를 적분하면 해를 얻는다.
            </p>}/>
            <Equation x="x(T) - e^{AT} x_0 = \int_0^T e^{A(T - t)} B \, u(t) \, dt" terms={[
                ["x_0, x(T)", t("initial state and state at time T", "초기 상태와 시각 T의 상태")], ["e^{AT} x_0", t("state that would be reached without input", "입력이 없을 때 도달하는 상태")], ["A, B", t("matrices of ẋ = Ax + Bu", "ẋ = Ax + Bu의 행렬")], ["u", t("input", "입력")],
            ]}/>
            <T en={<p>
                The question is which vectors the integral can produce. The exponential contains infinitely many powers of A, but only the first n matter:
            </p>} ko={<p>
                문제는 이 적분으로 어떤 벡터를 만들 수 있는가이다. 지수 함수에는 A의 거듭제곱이 무한히 많지만 처음 n개만 고려하면 된다.
            </p>}/>
            <Theorem title="Cayley–Hamilton">
                <T en={<p>
                    An n × n matrix satisfies its own characteristic equation: if <M x="\det(sI - A) = s^n + a_1 s^{n-1} + \dots + a_n"/>, then{" "}
                    <M x="A^n + a_1 A^{n-1} + \dots + a_n I = 0"/>. Every power of A, and hence e<sup>At</sup>, is therefore a combination of I, A, …, A<sup>n−1</sup>.
                </p>} ko={<p>
                    n × n 행렬은 자신의 characteristic equation을 만족한다. 즉 <M x="\det(sI - A) = s^n + a_1 s^{n-1} + \dots + a_n"/>이면{" "}
                    <M x="A^n + a_1 A^{n-1} + \dots + a_n I = 0"/>이다. 따라서 A의 모든 거듭제곱과 e<sup>At</sup>은 I, A, …, A<sup>n−1</sup>의 결합으로 쓸 수 있다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The adjugate satisfies (sI − A) adj(sI − A) = det(sI − A) I, and its entries are polynomials of degree at most n − 1, so{" "}
                    <M x="\operatorname{adj}(sI - A) = N_1 s^{n-1} + \dots + N_n"/> with constant matrices. Comparing the coefficients of sⁿ, sⁿ⁻¹, …, s⁰ gives N₁ = I, N₂ − AN₁ = a₁I, …, −AN<sub>n</sub> = a<sub>n</sub>I. Multiply these equations from
                    the left by Aⁿ, Aⁿ⁻¹, …, I and add them. The left side cancels in pairs, and the right side is the characteristic polynomial evaluated at A.
                </p>} ko={<p>
                    Adjugate matrix는 (sI − A) adj(sI − A) = det(sI − A) I를 만족하고 원소가 n − 1차 이하의 다항식이므로, 상수 행렬을 써서{" "}
                    <M x="\operatorname{adj}(sI - A) = N_1 s^{n-1} + \dots + N_n"/>으로 쓸 수 있다. sⁿ, sⁿ⁻¹, …, s⁰의 계수를 비교하면 N₁ = I, N₂ − AN₁ = a₁I, …, −AN<sub>n</sub> = a<sub>n</sub>I이다. 이 식들의
                    왼쪽에 차례로 Aⁿ, Aⁿ⁻¹, …, I를 곱하여 더하면 좌변은 두 항씩 상쇄되고, 우변은 characteristic polynomial에 A를 대입한 값이 된다.
                </p>}/>
            </Proof>
            <T en={<p>
                With <M x="e^{A\tau} = \sum_{k<n} \alpha_k(\tau) A^k"/> the integral becomes <M x="\sum_{k<n} A^k B \int_0^T \alpha_k(T - t)\, u(t)\, dt"/>. It always lies in the span of the columns
                of B, AB, …, A<sup>n−1</sup>B. This suggests the rank condition, and the Gramian supplies the input:
            </p>} ko={<p>
                <M x="e^{A\tau} = \sum_{k<n} \alpha_k(\tau) A^k"/>로 쓰면 적분은 <M x="\sum_{k<n} A^k B \int_0^T \alpha_k(T - t)\, u(t)\, dt"/>가 된다. 따라서 그 값은 항상 B, AB, …,
                A<sup>n−1</sup>B의 열이 span하는 공간에 속한다. 여기에서 rank condition이 나오며, 실제로 필요한 입력은 Gramian으로 구한다.
            </p>}/>
            <Equation x="\mathcal{C} = \begin{bmatrix} B & AB & \cdots & A^{n-1}B \end{bmatrix}, \qquad W(T) = \int_0^T e^{A\tau} B B^\top e^{A^\top \tau} d\tau" terms={[
                ["\\mathcal{C}", t("new term: controllability matrix", "새로 추가된 항. controllability matrix")], ["W(T)", t("new term: controllability Gramian, symmetric and positive semidefinite", "새로 추가된 항. controllability Gramian. 대칭이고 positive semidefinite이다")], ["A, B", t("matrices of ẋ = Ax + Bu", "ẋ = Ax + Bu의 행렬")], ["n", t("number of states", "상태의 수")], ["T", t("final time", "최종 시간")],
            ]}/>
            <Theorem title={t("Kalman rank condition", "Kalman rank condition")}>
                <T en={<p>The following are equivalent: (i) (A, B) is controllable; (ii) W(T) is invertible for every T &gt; 0; (iii) rank 𝒞 = n.</p>}
                   ko={<p>다음 세 조건은 동치이다. (i) (A, B)가 controllable하다. (ii) 모든 T &gt; 0에서 W(T)의 역행렬이 있다. (iii) rank 𝒞 = n이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<ul>
                    <li><b>(ii) ⇒ (i).</b> The input <M x="u(t) = B^\top e^{A^\top(T - t)} W(T)^{-1} (x_1 - e^{AT}x_0)"/> makes the integral equal to W(T)W(T)<sup>−1</sup>(x₁ − e<sup>AT</sup>x₀), so x(T) = x₁.</li>
                    <li><b>(i) ⇒ (iii).</b> By the representation above, x(T) − e<sup>AT</sup>x₀ is in the range of 𝒞 for every input. If rank 𝒞 &lt; n, some vectors cannot be reached.</li>
                    <li><b>(iii) ⇒ (ii).</b> Suppose W(T)v = 0 with v ≠ 0. Then <M x="0 = v^\top W v = \int_0^T \lVert B^\top e^{A^\top\tau} v \rVert^2 d\tau"/>, so v<sup>⊤</sup>e<sup>Aτ</sup>B = 0 on [0, T]. Differentiating k times at τ = 0 gives v<sup>⊤</sup>A<sup>k</sup>B = 0 for all k. Hence v<sup>⊤</sup>𝒞 = 0 and rank 𝒞 &lt; n.</li>
                </ul>} ko={<ul>
                    <li><b>(ii) ⇒ (i).</b> 입력 <M x="u(t) = B^\top e^{A^\top(T - t)} W(T)^{-1} (x_1 - e^{AT}x_0)"/>를 넣으면 적분이 W(T)W(T)<sup>−1</sup>(x₁ − e<sup>AT</sup>x₀)이 되므로 x(T) = x₁이다.</li>
                    <li><b>(i) ⇒ (iii).</b> 위의 표현에 따라 어떤 입력에서도 x(T) − e<sup>AT</sup>x₀은 𝒞의 range에 속한다. rank 𝒞 &lt; n이면 도달할 수 없는 벡터가 있다.</li>
                    <li><b>(iii) ⇒ (ii).</b> v ≠ 0이고 W(T)v = 0이라고 하자. <M x="0 = v^\top W v = \int_0^T \lVert B^\top e^{A^\top\tau} v \rVert^2 d\tau"/>이므로 [0, T]에서 v<sup>⊤</sup>e<sup>Aτ</sup>B = 0이다. τ = 0에서 k번 미분하면 모든 k에 대해 v<sup>⊤</sup>A<sup>k</sup>B = 0이다. 따라서 v<sup>⊤</sup>𝒞 = 0이고 rank 𝒞 &lt; n이다.</li>
                </ul>}/>
            </Proof>
            <T en={<p>
                Since (iii) does not contain T, a controllable linear system without input limits can be moved in arbitrarily short time. The price is the size of the input, which the Gramian measures.
            </p>} ko={<p>
                (iii)에는 T가 없으므로, 입력 제한이 없는 controllable한 선형 시스템은 아무리 짧은 시간에도 원하는 상태로 옮길 수 있다. 대신 입력이 커지며, 그 크기는 Gramian으로 알 수 있다.
            </p>}/>

            <h2>{t("PBH Test and Stabilizability", "PBH test와 stabilizability")}</h2>
            <T en={<p>
                The rank of 𝒞 gives one answer for the whole system. The Popov–Belevitch–Hautus (PBH) test examines each mode separately.
            </p>} ko={<p>
                𝒞의 rank는 시스템 전체에 대해 한 가지 답만 준다. Popov–Belevitch–Hautus(PBH) test는 mode를 하나씩 검사한다.
            </p>}/>
            <Theorem title="PBH test">
                <T en={<p>
                    (A, B) is controllable if and only if <M x="\operatorname{rank}[\lambda I - A \;\; B] = n"/> for every eigenvalue λ of A. Equivalently, no left eigenvector v of A satisfies{" "}
                    <M x="v^* B = 0"/>.
                </p>} ko={<p>
                    (A, B)가 controllable할 필요충분조건은 A의 모든 eigenvalue λ에서 <M x="\operatorname{rank}[\lambda I - A \;\; B] = n"/>인 것이다. 이는 A의 left eigenvector v 가운데{" "}
                    <M x="v^* B = 0"/>인 것이 없다는 조건과 같다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>The rank is below n exactly if some v ≠ 0 satisfies v*(λI − A) = 0 and v*B = 0. This is the statement about left eigenvectors.</li>
                    <li>If such a v exists, v*A<sup>k</sup>B = λ<sup>k</sup>v*B = 0 for all k, so rank 𝒞 &lt; n.</li>
                    <li>Conversely, let rank 𝒞 = r &lt; n. The range of 𝒞 is mapped into itself by A, because Aⁿ is a combination of lower powers. In a basis whose first r vectors span this range, the matrices have the form <M x="\begin{bmatrix} A_{11} & A_{12} \\ 0 & A_{22} \end{bmatrix}"/>, <M x="\begin{bmatrix} B_1 \\ 0 \end{bmatrix}"/>. A left eigenvector w of A₂₂ gives the left eigenvector (0, w) of the whole matrix, and it is orthogonal to the columns of B.</li>
                </ol>} ko={<ol>
                    <li>Rank가 n보다 작다는 것은 v*(λI − A) = 0이고 v*B = 0인 v ≠ 0이 있다는 것과 같다. 이것이 left eigenvector에 대한 조건이다.</li>
                    <li>이런 v가 있으면 모든 k에 대해 v*A<sup>k</sup>B = λ<sup>k</sup>v*B = 0이므로 rank 𝒞 &lt; n이다.</li>
                    <li>반대로 rank 𝒞 = r &lt; n이라고 하자. Aⁿ은 더 낮은 거듭제곱의 결합이므로 A는 𝒞의 range를 자기 자신 안으로 보낸다. 처음 r개의 벡터가 이 range를 span하는 basis를 쓰면 두 행렬은 <M x="\begin{bmatrix} A_{11} & A_{12} \\ 0 & A_{22} \end{bmatrix}"/>, <M x="\begin{bmatrix} B_1 \\ 0 \end{bmatrix}"/>이 된다. A₂₂의 left eigenvector w로 만든 (0, w)는 전체 행렬의 left eigenvector이고 B의 열과 직교한다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The test has a direct meaning. The coordinate q = v*x along a left eigenvector obeys <M x="\dot q = \lambda q + v^*Bu"/>. If v*B = 0, no input affects q. Step 3 also shows what feedback can change: with
                u = −Kx the block A₂₂ stays as it is, so its eigenvalues remain closed-loop poles for every K. The system is <b>stabilizable</b> if these uncontrollable modes are stable, that is, if the
                rank condition holds for all λ with Re λ ≥ 0. Only then does a stabilising gain exist.
            </p>} ko={<p>
                이 조건의 의미는 분명하다. Left eigenvector 방향의 좌표 q = v*x는 <M x="\dot q = \lambda q + v^*Bu"/>를 따르므로 v*B = 0이면 어떤 입력도 q에 영향을 주지 못한다. 증명 3에서는
                feedback으로 바꿀 수 있는 범위도 알 수 있다. u = −Kx를 써도 A₂₂는 그대로이므로, 어떤 K를 쓰더라도 A₂₂의 eigenvalue는 closed-loop pole로 남는다. 이 uncontrollable
                mode가 모두 안정하면, 즉 Re λ ≥ 0인 모든 λ에서 rank condition이 성립하면 시스템이 <b>stabilizable</b>하다고 한다. 안정화하는 gain은 이때만 존재한다.
            </p>}/>

            <h2>{t("Two Inverted Pendulums on a Cart", "카트 위의 inverted pendulum 두 개")}</h2>
            <T en={<p>With the cart acceleration a as input, the linearised pendulums share the input but not their states:</p>}
               ko={<p>카트의 가속도 a를 입력으로 하면, 선형화한 두 pendulum은 상태를 공유하지 않고 입력만 공유한다.</p>}/>
            <Equation x="\ddot\theta_i = \frac{g}{\ell_i} \theta_i - \frac{1}{\ell_i} a, \quad i = 1, 2, \qquad |\det \mathcal{C}| = \frac{g^2 (\ell_1 - \ell_2)^2}{\ell_1^4 \, \ell_2^4}" terms={[
                ["\\theta_i", t("angle of pendulum i from the upright position", "i번째 pendulum이 upright position에서 기운 각도")], ["\\ell_i", t("length of pendulum i", "i번째 pendulum의 길이")],
                ["a", t("cart acceleration", "카트의 가속도")], ["g", t("gravitational acceleration", "중력 가속도")], ["\\mathcal{C}", t("controllability matrix of (θ₁, θ̇₁, θ₂, θ̇₂)", "(θ₁, θ̇₁, θ₂, θ̇₂)의 controllability matrix")],
            ]}/>
            <Proof title={t("determinant", "determinant")}>
                <T en={<p>
                    Let α<sub>i</sub> = g/ℓ<sub>i</sub> and β<sub>i</sub> = −1/ℓ<sub>i</sub>. Repeated multiplication by A gives the row (0, β<sub>i</sub>, 0, α<sub>i</sub>β<sub>i</sub>) for θ<sub>i</sub> and (β<sub>i</sub>, 0, α<sub>i</sub>β<sub>i</sub>, 0) for θ̇<sub>i</sub>. After a permutation of rows and columns 𝒞 consists
                    of two equal blocks <M x="\begin{bmatrix} \beta_1 & \alpha_1\beta_1 \\ \beta_2 & \alpha_2\beta_2 \end{bmatrix}"/> with the determinant β₁β₂(α₂ − α₁) = g(ℓ₁ − ℓ₂)/(ℓ₁²ℓ₂²). Its square is the result.
                </p>} ko={<p>
                    α<sub>i</sub> = g/ℓ<sub>i</sub>, β<sub>i</sub> = −1/ℓ<sub>i</sub>로 둔다. A를 거듭 곱하면 θ<sub>i</sub>의 행은 (0, β<sub>i</sub>, 0, α<sub>i</sub>β<sub>i</sub>), θ̇<sub>i</sub>의 행은 (β<sub>i</sub>, 0, α<sub>i</sub>β<sub>i</sub>, 0)이다. 행과 열의 순서를 바꾸면 𝒞는 같은 block{" "}
                    <M x="\begin{bmatrix} \beta_1 & \alpha_1\beta_1 \\ \beta_2 & \alpha_2\beta_2 \end{bmatrix}"/> 두 개로 나뉘며, 그 determinant는 β₁β₂(α₂ − α₁) = g(ℓ₁ −
                    ℓ₂)/(ℓ₁²ℓ₂²)이다. 이를 제곱하면 위의 식을 얻는다.
                </p>}/>
            </Proof>
            <T en={<p>
                The system is controllable if and only if the lengths differ. For equal lengths the PBH test identifies the lost mode. With λ = √(g/ℓ) the left eigenvector v = (λ, 1, −λ, −1) satisfies
                v<sup>⊤</sup>B = −1/ℓ + 1/ℓ = 0. In physical terms, the difference δ = θ₁ − θ₂ satisfies{" "}
                <M x="\ddot\delta = (g/\ell)\delta"/>, which contains no input. This mode is unstable, so the system is not even stabilizable,
                and no controller can balance both pendulums unless they start with the same state.
            </p>} ko={<p>
                두 길이가 다를 때만 시스템이 controllable하다. 길이가 같을 때 어느 mode를 제어할 수 없는지는 PBH test로 알 수 있다. λ = √(g/ℓ)의 left eigenvector v = (λ, 1, −λ, −1)은 v<sup>⊤</sup>B =
                −1/ℓ + 1/ℓ = 0을 만족한다. 물리적으로 보면 차이 δ = θ₁ − θ₂가 <M x="\ddot\delta = (g/\ell)\delta"/>를 따르며
                이 식에는 입력이 없다. 이 mode는 unstable이므로 시스템은 stabilizable하지도 않다. 두 pendulum의 초기 상태가 같지 않으면 어떤
                제어기로도 둘을 함께 세울 수 없다.
            </p>}/>

            <h2>{t("Controllability Gramian and Minimum Energy", "Controllability Gramian과 minimum energy")}</h2>
            <T en={<p>
                The rank gives a yes-or-no answer. The Gramian also measures how much input is needed. The input used in the proof of the rank condition is the one with the smallest energy:
            </p>} ko={<p>
                Rank로는 가능 여부만 알 수 있다. Gramian을 쓰면 필요한 입력의 크기도 알 수 있다. Rank condition의 증명에서 쓴 입력이 energy가 가장 작은 입력이다.
            </p>}/>
            <Equation x="\min_u \int_0^T \lVert u \rVert^2 dt = \Delta^\top W(T)^{-1} \Delta, \qquad \Delta = x_1 - e^{AT} x_0" terms={[
                ["\\Delta", t("new term: difference between the wanted state and the state reached without input", "새로 추가된 항. 원하는 상태와 입력이 없을 때 도달하는 상태의 차이")], ["W(T)", t("controllability Gramian", "controllability Gramian")],
                ["x_0, x_1", t("initial and final state", "초기 상태와 최종 상태")], ["T", t("final time", "최종 시간")], ["u", t("input", "입력")], ["A", t("system matrix", "시스템 행렬")],
            ]}/>
            <Proof>
                <T en={<p>
                    Let <M x="u^*(t) = B^\top e^{A^\top(T-t)} W^{-1}\Delta"/>, and let u be another input that reaches x₁. Both produce the same integral, so <M x="\int_0^T e^{A(T-t)}B(u - u^*)dt = 0"/>. Multiplying by{" "}
                    <M x="(W^{-1}\Delta)^\top"/> gives <M x="\int_0^T u^{*\top}(u - u^*)dt = 0"/>. Hence <M x="\int \lVert u\rVert^2 = \int \lVert u^*\rVert^2 + \int \lVert u - u^*\rVert^2"/>, which is smallest for u = u*. Its
                    energy is <M x="\Delta^\top W^{-1} W W^{-1} \Delta"/>.
                </p>} ko={<p>
                    <M x="u^*(t) = B^\top e^{A^\top(T-t)} W^{-1}\Delta"/>라 하고, u를 x₁에 도달하는 다른 입력이라고 하자. 두 입력의 적분이 같으므로{" "}
                    <M x="\int_0^T e^{A(T-t)}B(u - u^*)dt = 0"/>이다. 여기에 <M x="(W^{-1}\Delta)^\top"/>를 곱하면 <M x="\int_0^T u^{*\top}(u - u^*)dt = 0"/>이다. 따라서{" "}
                    <M x="\int \lVert u\rVert^2 = \int \lVert u^*\rVert^2 + \int \lVert u - u^*\rVert^2"/>이고 u = u*일 때 가장 작다. 이때의 energy는{" "}
                    <M x="\Delta^\top W^{-1} W W^{-1} \Delta"/>이다.
                </p>}/>
            </Proof>
            <Example title={t("moving a mass by d in time T", "질량을 시간 T에 거리 d만큼 옮기기")}>
                <T en={<ol>
                    <li>For ẍ = u, A = [0 1; 0 0] and B = (0, 1)<sup>⊤</sup>. Then 𝒞 = [0 1; 1 0] has rank 2, and <M x="e^{A\tau}B = (\tau, 1)^\top"/>.</li>
                    <li><M x="W(T) = \int_0^T \begin{bmatrix} \tau^2 & \tau \\ \tau & 1 \end{bmatrix} d\tau = \begin{bmatrix} T^3/3 & T^2/2 \\ T^2/2 & T \end{bmatrix}"/> and <M x="W^{-1} = \begin{bmatrix} 12/T^3 & -6/T^2 \\ -6/T^2 & 4/T \end{bmatrix}"/>.</li>
                    <li>From rest to rest, Δ = (d, 0). The input is u*(t) = (T − t) · 12d/T³ − 6d/T² = (6d/T²)(1 − 2t/T), a linear change from full acceleration to full braking.</li>
                    <li>The energy is 12d²/T³. For d = 1 m and T = 2 s this is 1.5 m²/s³. Half the time costs eight times the energy.</li>
                </ol>} ko={<ol>
                    <li>ẍ = u이면 A = [0 1; 0 0], B = (0, 1)<sup>⊤</sup>이다. 𝒞 = [0 1; 1 0]의 rank는 2이고 <M x="e^{A\tau}B = (\tau, 1)^\top"/>이다.</li>
                    <li><M x="W(T) = \int_0^T \begin{bmatrix} \tau^2 & \tau \\ \tau & 1 \end{bmatrix} d\tau = \begin{bmatrix} T^3/3 & T^2/2 \\ T^2/2 & T \end{bmatrix}"/>이고 <M x="W^{-1} = \begin{bmatrix} 12/T^3 & -6/T^2 \\ -6/T^2 & 4/T \end{bmatrix}"/>이다.</li>
                    <li>정지 상태에서 정지 상태로 옮기면 Δ = (d, 0)이다. 입력은 u*(t) = (T − t) · 12d/T³ − 6d/T² = (6d/T²)(1 − 2t/T)이며, 최대 가속에서 최대 감속으로 일정하게 변한다.</li>
                    <li>Energy는 12d²/T³이다. d = 1 m, T = 2 s이면 1.5 m²/s³이다. 시간을 절반으로 줄이면 energy는 여덟 배가 된다.</li>
                </ol>}/>
            </Example>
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

            <T en={<p>
                The recursion costs one matrix product per period, O(n³) for a dense A. For an unstable A the entries of W grow exponentially with T, and the matrix becomes ill-conditioned. The solution of the linear
                system then loses accuracy, although the formula remains correct. The implementation solves the system instead of forming the inverse.
            </p>} ko={<p>
                이 recursion은 주기마다 행렬 곱을 하므로 dense A에서 O(n³)이 든다. A가 불안정하면 W의 원소가 T에 따라 지수적으로 커지고 행렬이 ill-conditioned가 된다. 그러면 식은 맞더라도 선형
                방정식의 해가 부정확해진다. 구현에서는 역행렬을 만들지 않고 선형 방정식을 푼다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><TwoPolesLab/></DemoBoundary>

            <h2>Pole placement</h2>
            <T en={<p>
                Controllability also answers the question of the introduction, whether suitable gains exist. For a single input and u = −Kx, a wanted closed-loop polynomial{" "}
                <M x="\phi(s) = s^n + \gamma_1 s^{n-1} + \dots + \gamma_n"/> determines the gain (Ackermann, 1972):
            </p>} ko={<p>
                처음에 제기한 문제, 즉 알맞은 gain이 존재하는지도 controllability로 답할 수 있다. 입력이 하나이고 u = −Kx일 때, 원하는 closed-loop polynomial{" "}
                <M x="\phi(s) = s^n + \gamma_1 s^{n-1} + \dots + \gamma_n"/>을 정하면 gain은 다음과 같다(Ackermann, 1972).
            </p>}/>
            <Equation x="K = \begin{bmatrix} 0 & \cdots & 0 & 1 \end{bmatrix} \mathcal{C}^{-1} \phi(A), \qquad \det(sI - A + BK) = \phi(s)" terms={[
                ["K", t("new term: state feedback gain, a row vector", "새로 추가된 항. state feedback gain. 행벡터이다")], ["\\phi", t("new term: wanted closed-loop characteristic polynomial", "새로 추가된 항. 원하는 closed-loop characteristic polynomial")], ["\\mathcal{C}", t("controllability matrix, square for a single input", "controllability matrix. 입력이 하나이면 정사각 행렬이다")], ["A, B", t("system matrices", "시스템 행렬")],
            ]}/>
            <Proof>
                <T en={<ol>
                    <li>Let q<sup>⊤</sup> be the last row of 𝒞<sup>−1</sup>. From q<sup>⊤</sup>𝒞 = (0, …, 0, 1) follows q<sup>⊤</sup>A<sup>k</sup>B = 0 for k &lt; n − 1 and q<sup>⊤</sup>A<sup>n−1</sup>B = 1.</li>
                    <li>Consider the scalar η = q<sup>⊤</sup>x. Its derivatives are <M x="\eta^{(k)} = q^\top A^k x"/> for k &lt; n, since the input does not appear, and <M x="\eta^{(n)} = q^\top A^n x + u"/>.</li>
                    <li>The input u = −q<sup>⊤</sup>φ(A)x gives <M x="\eta^{(n)} + \gamma_1\eta^{(n-1)} + \dots + \gamma_n\eta = 0"/>, whose characteristic polynomial is φ.</li>
                    <li>The rows q<sup>⊤</sup>, q<sup>⊤</sup>A, …, q<sup>⊤</sup>A<sup>n−1</sup> are independent, because their product with 𝒞 is triangular up to the order of the rows and has ones on that diagonal. The map from x to (η, …, η<sup>(n−1)</sup>) is therefore a change of coordinates, and the closed loop has the same characteristic polynomial.</li>
                </ol>} ko={<ol>
                    <li>q<sup>⊤</sup>를 𝒞<sup>−1</sup>의 마지막 행이라고 하자. q<sup>⊤</sup>𝒞 = (0, …, 0, 1)이므로 k &lt; n − 1에서 q<sup>⊤</sup>A<sup>k</sup>B = 0이고 q<sup>⊤</sup>A<sup>n−1</sup>B = 1이다.</li>
                    <li>Scalar η = q<sup>⊤</sup>x를 생각한다. k &lt; n에서는 입력이 나타나지 않으므로 <M x="\eta^{(k)} = q^\top A^k x"/>이고, <M x="\eta^{(n)} = q^\top A^n x + u"/>이다.</li>
                    <li>u = −q<sup>⊤</sup>φ(A)x를 넣으면 <M x="\eta^{(n)} + \gamma_1\eta^{(n-1)} + \dots + \gamma_n\eta = 0"/>이고, 그 characteristic polynomial은 φ이다.</li>
                    <li>q<sup>⊤</sup>, q<sup>⊤</sup>A, …, q<sup>⊤</sup>A<sup>n−1</sup>을 행으로 하는 행렬에 𝒞를 곱하면, 행의 순서를 바꾸었을 때 대각 원소가 1인 삼각 행렬이 되므로 이 행들은 독립이다. 따라서 x를 (η, …, η<sup>(n−1)</sup>)로 보내는 사상은 좌표 변환이고, closed loop의 characteristic polynomial도 φ이다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                Together with the fixed eigenvalues of A₂₂ in the PBH section, this shows that all poles can be placed freely if and only if the system is controllable.
            </p>} ko={<p>
                PBH test에서 본 A₂₂의 eigenvalue는 feedback으로 바뀌지 않는다. 두 결과를 합치면, 모든 pole을 자유롭게 놓을 수 있을 필요충분조건은 시스템이 controllable한 것이다.
            </p>}/>
            <Example title={t("one pendulum with a motor at the pivot, poles −2 ± j", "축에 모터가 있는 pendulum 하나, pole −2 ± j")}>
                <T en={<ol>
                    <li>For unit mass and length θ̈ = 9.81θ + u, so A = [0 1; 9.81 0] and B = (0, 1)<sup>⊤</sup>. The wanted polynomial is (s + 2)² + 1 = s² + 4s + 5.</li>
                    <li>𝒞 = [B AB] = [0 1; 1 0], so 𝒞<sup>−1</sup> = 𝒞 and its last row is (1, 0).</li>
                    <li>A² = 9.81 I, so φ(A) = 9.81 I + 4A + 5 I, and its first row is (14.81, 4).</li>
                    <li>K = (14.81, 4). Check: the closed loop is θ̈ = 9.81θ − 14.81θ − 4θ̇ = −5θ − 4θ̇.</li>
                </ol>} ko={<ol>
                    <li>질량과 길이가 1이면 θ̈ = 9.81θ + u이므로 A = [0 1; 9.81 0], B = (0, 1)<sup>⊤</sup>이다. 원하는 다항식은 (s + 2)² + 1 = s² + 4s + 5이다.</li>
                    <li>𝒞 = [B AB] = [0 1; 1 0]이므로 𝒞<sup>−1</sup> = 𝒞이고 마지막 행은 (1, 0)이다.</li>
                    <li>A² = 9.81 I이므로 φ(A) = 9.81 I + 4A + 5 I이고 첫째 행은 (14.81, 4)이다.</li>
                    <li>K = (14.81, 4)이다. Closed loop는 θ̈ = 9.81θ − 14.81θ − 4θ̇ = −5θ − 4θ̇이므로 결과가 맞다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                The inverse of 𝒞 shows what happens near the loss of controllability. Table 2 places the same poles for the two pendulums on the cart.
            </p>} ko={<p>
                식에 𝒞의 역행렬이 있으므로 uncontrollable에 가까워질 때 gain이 어떻게 되는지도 알 수 있다. 표 2는 카트 위의 두 pendulum에서 같은 위치에 pole을 놓은 결과이다.
            </p>}/>
            <table>
                <caption>{t("Table 2. ℓ₁ = 1 m, states (θ₁, θ̇₁, θ₂, θ̇₂), poles placed at −2, −2, −3, −3", "표 2. ℓ₁ = 1 m, 상태 (θ₁, θ̇₁, θ₂, θ̇₂). Pole을 −2, −2, −3, −3에 놓았다")}</caption>
                <thead><tr><th>ℓ₂ (m)</th><th>0.50</th><th>0.80</th><th>0.90</th><th>0.95</th></tr></thead>
                <tbody>
                    <tr><th>|det 𝒞|</th><td>384.9</td><td>9.40</td><td>1.47</td><td>0.30</td></tr>
                    <tr><th>‖K‖</th><td>80.0</td><td>303.4</td><td>677.7</td><td>1426.9</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The gain grows roughly like 1/(ℓ₁ − ℓ₂). Large gains amplify noise and saturate the actuator, so a controllable system may still be impractical. Pole placement gives no
                warning, because the poles are the same in all four cases. LQR weighs the size of the input against the error instead. For larger n Ackermann's formula is numerically unreliable, since the columns of 𝒞 become
                nearly parallel, and it is used for hand calculations only.
            </p>} ko={<p>
                Gain은 대략 1/(ℓ₁ − ℓ₂)에 비례하여 커진다. Gain이 크면 noise가 증폭되고 actuator saturation이 일어나므로, controllable한 시스템이라도 실제로는 제어하기 어려울 수 있다. 네 경우의
                pole이 모두 같으므로 pole placement만으로는 이를 알 수 없다. LQR은 pole 대신 입력의 크기와 오차 사이의 균형을 정한다. n이 커지면 𝒞의 열들이 거의 평행해져 Ackermann's
                formula의 수치 오차가 커지므로, 이 식은 손으로 계산할 때만 쓴다.
            </p>}/>

            <h2>Observability</h2>
            <T en={<p>
                State feedback needs all states, but usually only some are measured. A system is observable if the initial state can be determined from the output y = Cx and the known input over a
                finite time. The part of the output caused by the input can be computed and subtracted, so it is enough to consider u = 0.
            </p>} ko={<p>
                State feedback에는 모든 상태가 필요하지만 보통은 일부만 측정한다. 유한한 시간 동안의 출력 y = Cx와 입력으로 초기 상태를 결정할 수 있으면 시스템이 observable하다고 한다. 입력
                때문에 생기는 출력은 계산하여 뺄 수 있으므로 u = 0인 경우만 생각하면 된다.
            </p>}/>
            <Equation x="\mathcal{O} = \begin{bmatrix} C \\ CA \\ \vdots \\ CA^{n-1} \end{bmatrix}, \qquad (A, C) \text{ observable} \iff \operatorname{rank} \mathcal{O} = n" terms={[
                ["\\mathcal{O}", t("new term: observability matrix", "새로 추가된 항. observability matrix")], ["C", t("output matrix", "output matrix")], ["A", t("system matrix", "system matrix")], ["n", t("number of states", "상태의 수")],
            ]}/>
            <Proof>
                <T en={<p>
                    With u = 0 the derivatives of the output at t = 0 are <M x="y^{(k)}(0) = CA^k x_0"/>, so (y, ẏ, …, y<sup>(n−1)</sup>) = 𝒪x₀. If 𝒪 has rank n, x₀ follows uniquely. If 𝒪x₀ = 0 for some
                    x₀ ≠ 0, the Cayley–Hamilton theorem gives CA<sup>k</sup>x₀ = 0 for all k, so y(t) = Ce<sup>At</sup>x₀ = 0, and x₀ cannot be distinguished from the zero state.
                </p>} ko={<p>
                    u = 0이면 t = 0에서 출력의 미분은 <M x="y^{(k)}(0) = CA^k x_0"/>이므로 (y, ẏ, …, y<sup>(n−1)</sup>) = 𝒪x₀이다. 𝒪의 rank가 n이면 x₀이 유일하게 정해진다. 어떤 x₀ ≠ 0에서 𝒪x₀ =
                    0이면 Cayley–Hamilton theorem에 따라 모든 k에서 CA<sup>k</sup>x₀ = 0이다. 그러면 y(t) = Ce<sup>At</sup>x₀ = 0이므로 x₀을 상태 0과 구별할 수 없다.
                </p>}/>
            </Proof>
            <T en={<p>
                The transpose of 𝒪 is the controllability matrix of (A<sup>⊤</sup>, C<sup>⊤</sup>). Hence (A, C) is observable if and only if (A<sup>⊤</sup>, C<sup>⊤</sup>) is controllable. This
                duality carries over every result: the PBH test uses the matrix with the rows λI − A and C, and a system is <b>detectable</b> if its unobservable modes are stable.
            </p>} ko={<p>
                𝒪의 전치 행렬은 (A<sup>⊤</sup>, C<sup>⊤</sup>)의 controllability matrix이다. 따라서 (A, C)가 observable할 필요충분조건은 (A<sup>⊤</sup>, C<sup>⊤</sup>)가 controllable한 것이다. 이 duality를
                쓰면 앞의 결과를 모두 옮겨 올 수 있다. PBH test에서는 λI − A와 C를 위아래로 쌓은 행렬을 쓰며, unobservable mode가 모두 안정하면 시스템이 <b>detectable</b>하다고 한다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Cart-pole of the LQR page linearised at the upright position, n = 4", "표 3. LQR 페이지의 cart-pole을 upright position에서 선형화한 모델. n = 4")}</caption>
                <thead><tr><th>{t("measurement", "측정값")}</th><th>p</th><th>θ</th><th>ṗ</th><th>θ̇</th><th>θ, ṗ</th></tr></thead>
                <tbody><tr><th>rank 𝒪</th><td>4</td><td>2</td><td>3</td><td>2</td><td>3</td></tr></tbody>
            </table>
            <T en={<p>
                The cart position alone suffices to reconstruct the full state. In the linearised model p̈ = −1.96θ for zero force, so the derivatives of p successively reveal ṗ, θ and θ̇, and
                the four rows of 𝒪 are independent. The pole angle alone does not suffice, because the dynamics do not depend on the position p, so p can only be observed if it is measured. Whether a
                state can be reconstructed is thus a matter of the dynamics and not of the number of sensors.
            </p>} ko={<p>
                카트의 위치만 측정해도 전체 상태를 복원할 수 있다. 선형화한 모델에서 힘이 0이면 p̈ = −1.96θ이므로 p를 거듭 미분하면 ṗ, θ, θ̇이 차례로 나타나고 𝒪의 네 행이 독립이다. 막대의 각도만으로는
                복원할 수 없다. Dynamics가 위치 p에 의존하지 않으므로 p를 직접 측정하지 않으면 알 수 없기 때문이다. 이처럼 상태를 복원할 수 있는지는 sensor의 수가 아니라 dynamics에 달려 있다.
            </p>}/>

            <h2>{t("Observer and Separation Principle", "Observer와 separation principle")}</h2>
            <T en={<p>
                Differentiating the output is not practical with noise. An observer (Luenberger, 1971) runs a copy of the model and corrects it with the difference between the measured and the predicted output:
            </p>} ko={<p>
                Noise가 있으면 출력을 거듭 미분하는 방법은 쓸 수 없다. Observer(Luenberger, 1971)는 모델을 함께 계산하면서, 측정한 출력과 예측한 출력의 차이로 상태를 보정한다.
            </p>}/>
            <Equation x="\dot{\hat x} = A\hat x + Bu + L(y - C\hat x), \qquad \tilde x = x - \hat x \;\Rightarrow\; \dot{\tilde x} = (A - LC)\tilde x" terms={[
                ["\\hat x", t("new term: estimated state", "새로 추가된 항. 추정한 상태")], ["\\tilde x", t("new term: estimation error", "새로 추가된 항. 추정 오차")], ["L", t("new term: observer gain, not the loop transfer function", "새로 추가된 항. observer gain. Loop transfer function이 아니다")], ["y", t("measured output", "측정한 출력")], ["A, B, C", t("system matrices", "시스템 행렬")], ["u", t("input", "입력")],
            ]}/>
            <T en={<p>
                The error equation follows by subtraction, and the input cancels. The eigenvalues of A − LC are those of <M x="A^\top - C^\top L^\top"/>, so the choice of L is pole placement for the dual
                system, and observability permits any poles. With u = −Kx̂ and x̂ = x − x̃ the complete closed loop is
            </p>} ko={<p>
                두 식을 빼면 입력이 상쇄되어 추정 오차의 식을 얻는다. A − LC의 eigenvalue는 <M x="A^\top - C^\top L^\top"/>의 eigenvalue와 같으므로 L을 정하는 것은 dual system의 pole
                placement이며, observable하면 pole을 자유롭게 놓을 수 있다. u = −Kx̂이고 x̂ = x − x̃이므로 전체 closed loop는 다음과 같다.
            </p>}/>
            <Equation x="\frac{d}{dt}\begin{bmatrix} x \\ \tilde x \end{bmatrix} = \begin{bmatrix} A - BK & BK \\ 0 & A - LC \end{bmatrix} \begin{bmatrix} x \\ \tilde x \end{bmatrix}" terms={[
                ["x, \\tilde x", t("state and estimation error", "상태와 추정 오차")], ["A - BK", t("closed loop with the full state", "전체 상태를 쓰는 closed loop")], ["A - LC", t("error dynamics of the observer", "observer의 오차 dynamics")], ["K, L", t("feedback gain and observer gain", "feedback gain과 observer gain")],
            ]}/>
            <T en={<p>
                The matrix is block triangular, so its eigenvalues are those of A − BK together with those of A − LC. This is the <b>separation principle</b>: gain and observer can be designed
                independently, and a stabilising combination exists if the system is stabilizable and detectable.
            </p>} ko={<p>
                이 행렬은 block triangular이므로 eigenvalue는 A − BK의 eigenvalue와 A − LC의 eigenvalue를 합친 것이다. 이를 <b>separation principle</b>이라고 한다. Feedback gain과 observer를 따로
                설계할 수 있으며, 시스템이 stabilizable하고 detectable하면 전체를 안정화하는 조합이 존재한다.
            </p>}/>
            <Example title={t("the pendulum with a measured angle", "각도만 측정하는 pendulum")}>
                <T en={<p>
                    C = (1, 0) gives 𝒪 = I, so the system is observable. With L = (l₁, l₂)<sup>⊤</sup>, A − LC = [−l₁ 1; 9.81 − l₂ 0] has the polynomial s² + l₁s + l₂ − 9.81. For two poles at −8,
                    s² + 16s + 64, the gain is L = (16, 73.81). With K = (14.81, 4) from above the closed-loop poles are −2 ± j, −8 and −8.
                </p>} ko={<p>
                    C = (1, 0)이면 𝒪 = I이므로 observable하다. L = (l₁, l₂)<sup>⊤</sup>로 두면 A − LC = [−l₁ 1; 9.81 − l₂ 0]의 characteristic polynomial은 s² + l₁s + l₂ − 9.81이다. 두 pole을
                    −8에 놓으려면 s² + 16s + 64이어야 하므로 L = (16, 73.81)이다. 앞에서 구한 K = (14.81, 4)와 함께 쓰면 closed-loop pole은 −2 ± j, −8, −8이다.
                </p>}/>
            </Example>
            <T en={<p>
                The separation concerns the poles and not the robustness. Table 4 lists the maximum sensitivity M<sub>S</sub> of the page on stability margins for the loop opened at the plant input.
            </p>} ko={<p>
                따로 설계할 수 있다는 결론은 pole에 대한 것이며 robustness에는 적용되지 않는다. 표 4는 plant의 입력에서 loop를 끊고 구한 maximum sensitivity M<sub>S</sub>이다. M<sub>S</sub>의 정의는 stability margin
                페이지에 있다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Pendulum with K = (14.81, 4). Both observer poles at the same position", "표 4. K = (14.81, 4)인 pendulum. Observer의 두 pole은 같은 위치에 놓았다")}</caption>
                <thead><tr><th>{t("state used by the feedback", "feedback에 쓰는 상태")}</th><th><M x="L^\top"/></th><th>M<sub>S</sub></th></tr></thead>
                <tbody>
                    <tr><th>{t("measured", "측정한 전체 상태")}</th><td>–</td><td>1.96</td></tr>
                    <tr><th>{t("estimated, poles at −8", "추정한 상태, pole −8")}</th><td>(16, 73.8)</td><td>4.38</td></tr>
                    <tr><th>{t("estimated, poles at −20", "추정한 상태, pole −20")}</th><td>(40, 409.8)</td><td>2.82</td></tr>
                    <tr><th>{t("estimated, poles at −50", "추정한 상태, pole −50")}</th><td>(100, 2509.8)</td><td>2.29</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The observer reduces the distance from the critical point although all nominal poles are where they were placed. A faster observer approaches the margin of the full state in this example. Its
                gain on the measured angle, however, grows from 74 to 2510, and measurement noise is amplified accordingly. The Kalman filter determines L from the intensities of process and
                measurement noise. Doyle (1978) shows by an example that the combination of LQR and Kalman filter has no guaranteed margins, so they must be checked after the design.
            </p>} ko={<p>
                모든 pole이 지정한 자리에 있는데도 observer를 쓰면 critical point까지의 거리가 줄어든다. 이 예제에서는 observer가 빠를수록 전체 상태를 측정할 때의 값에 가까워진다. 그러나 측정한 각도에
                곱하는 gain이 74에서 2510으로 커지고, measurement noise도 그만큼 증폭된다. Kalman filter는 process noise와 measurement noise의 크기로부터 L을 정한다. Doyle(1978)은 LQR과 Kalman
                filter를 함께 쓰면 보장되는 margin이 없음을 예로 보였다. 따라서 설계한 뒤에 margin을 확인해야 한다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The rank condition concerns the linearised model without input limits. A nonlinear system can be controllable although its
                linearisation is not. A wheeled robot that cannot slip sideways is an example. With <M x="\dot x = v\cos\theta, \; \dot y = v\sin\theta, \; \dot\theta = \omega"/>, the linearisation at rest has A = 0, so
                𝒞 has the rank of B, which is 2 for three states. The sideways direction is missing, although the robot reaches it by a sequence of manoeuvres. A linear feedback from the linearised model
                therefore cannot correct a lateral error at standstill.
            </p>} ko={<p>
                Rank condition은 입력 제한이 없는 linearization 모델에 대한 것이다. 선형화한 모델이 uncontrollable이어도 비선형 시스템은 controllable할 수
                있으며, 옆으로 미끄러지지 않는 wheeled robot이 그 예이다. <M x="\dot x = v\cos\theta, \; \dot y = v\sin\theta, \; \dot\theta = \omega"/>를 정지 상태에서 선형화하면 A = 0이므로 𝒞의 rank는
                B의 rank와 같다. 상태는 세 개인데 rank는 2이고, 빠진 방향이 옆 방향이다. 실제 로봇은 전진과 회전을 번갈아 하면 옆으로도 이동할 수 있다. 따라서 선형화한 모델로 설계한 선형 feedback으로는 정지
                상태에서 옆 방향의 오차를 없앨 수 없다.
            </p>}/>
            <T en={<p>
                Conversely, a controllable system cannot be stabilised from every state. The reasons are saturation, treated on the page on Lyapunov stability, and the nonlinearity that appears in the last column of Table 1. The numerical rank of 𝒞 also depends on a
                tolerance. In floating-point arithmetic almost every matrix has full rank, so for large systems the singular values of the Gramian or of the PBH matrix are examined instead.
            </p>} ko={<p>
                반대로 controllable한 시스템도 어떤 상태에서는 안정화하지 못할 수 있다. Lyapunov stability 페이지에서 본 saturation과 표 1의 마지막 열에 나타난 비선형성이 그 원인이다. 𝒞의 rank를
                수치로 계산하면 tolerance에 따라 결과가 달라진다. Floating-point 연산에서는 거의 모든 행렬이 full rank로 나오므로, 큰 시스템에서는 rank 대신 Gramian이나 PBH test 행렬의
                singular value를 확인한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/controllability.py", code: python}, {path: "document/src/engine/controllability.ts", code: typescript}]}/>
            <References works={["linear", "ackermann", "luenberger", "doyle", "murray"]}/>
        </>
    )
}

export default Controllability
