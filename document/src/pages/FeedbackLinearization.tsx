import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import LinearizationLab from "../views/LinearizationLab"
import python from "../../../python/copt/control/feedback_linearization.py?raw"
import typescript from "../engine/feedbackLinearization.ts?raw"

const ARMS = "https://robotics-study.github.io/modern_robotics/chapter/11"

const FeedbackLinearization = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Linearization at an equilibrium point replaces the plant by an approximation that is valid nearby. Feedback linearization (Isidori, 1995) obtains a linear closed loop without approximation. The input first cancels the nonlinear terms between itself and a chosen output, and a linear controller is then designed for what remains. This page derives
                when the cancellation is possible, which part of the state it does not control, and what an error of the model does to it.
            </p>} ko={<p>
                Equilibrium point에서의 linearization은 plant를 그 근처에서만 유효한 근사로 바꾼다. Feedback linearization(Isidori, 1995)은 근사 없이 선형인 closed loop를 만든다. 먼저 입력으로 입력과 출력 사이의 비선형 항을 상쇄하고, 남은 선형 시스템에 대해 선형 제어기를 설계한다. 이 페이지에서는 언제 상쇄할 수 있는지, 상태의
                어느 부분이 제어되지 않는지, 모델에 오차가 있으면 어떻게 되는지를 유도한다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <Equation x="\dot x = f(x) + g(x)\,u, \qquad y = h(x), \qquad x \in \mathbb{R}^n, \; u, y \in \mathbb{R}" terms={[
                ["x, u, y", t("state, input and output", "상태, 입력, 출력")], ["f, g", t("drift and input vector field, smooth. The gravitational acceleration is written g₀ on this page", "drift와 input vector field. smooth하다고 가정한다. 이 페이지에서는 중력 가속도를 g₀으로 쓴다")], ["h", t("output function, smooth", "output function. smooth하다고 가정한다")],
            ]}/>
            <T en={<p>
                Sought is a feedback <M x="u = a(x) + b(x)\,v"/> with a new input v such that the relation between v and y is linear. The state is assumed to be measured and the functions f, g and h to be known. The second assumption is dropped in the section on model error.
            </p>} ko={<p>
                새 입력 v와 y 사이의 관계가 선형이 되는 feedback <M x="u = a(x) + b(x)\,v"/>를 구한다. 상태를 모두 측정할 수 있고 함수 f, g, h를 안다고 가정한다. 두 번째 가정은 모델 오차를 다루는 절에서 제외한다.
            </p>}/>
            <Example title={t("pendulum", "pendulum")}>
                <T en={<p>
                    For a point mass m on a rod of unit length, <M x="m\ddot\theta = mg_0\sin\theta + u"/>. The feedback <M x="u = m(v - g_0\sin\theta)"/> gives <M x="\ddot\theta = v"/> for every angle, and <M x="v = -k_p(\theta - \theta_d) - k_d\dot\theta"/> places the poles at the roots of <M x="s^2 + k_ds + k_p"/>. No small-angle approximation is used.
                </p>} ko={<p>
                    길이가 1인 막대 끝에 점질량 m이 있으면 <M x="m\ddot\theta = mg_0\sin\theta + u"/>이다. Feedback <M x="u = m(v - g_0\sin\theta)"/>를 쓰면 모든 각도에서 <M x="\ddot\theta = v"/>이고, <M x="v = -k_p(\theta - \theta_d) - k_d\dot\theta"/>로 두면 pole은 <M x="s^2 + k_ds + k_p"/>의 근이 된다. 작은 각도라는
                    근사를 쓰지 않는다.
                </p>}/>
            </Example>
            <T en={<p>
                For a robot arm with one motor per joint the same idea is called computed torque. The matrix form, the error dynamics and a stability proof are in <a href={ARMS} target="_blank" rel="noopener noreferrer">Chapter 11 of the Modern Robotics site</a>. Here the general case is treated, in which the input does not act on every coordinate.
            </p>} ko={<p>
                관절마다 모터가 있는 로봇 팔에서는 같은 방법을 computed torque라고 한다. 행렬 형태와 error dynamics, 안정성 증명은 <a href={ARMS} target="_blank" rel="noopener noreferrer">Modern Robotics 사이트의 11장</a>에 있다. 여기서는 입력이 모든 좌표에 작용하지는 않는 일반적인 경우를 다룬다.
            </p>}/>

            <h2>{t("Lie Derivatives and Relative Degree", "Lie derivative와 relative degree")}</h2>
            <T en={<p>To find where the input appears, the output is differentiated along the solutions. The derivatives are written with the Lie derivative:</p>}
               ko={<p>입력이 어디에 나타나는지 알기 위해 출력을 해를 따라 미분한다. 이 미분은 Lie derivative로 쓴다.</p>}/>
            <Equation x="L_fh(x) = \frac{\partial h}{\partial x}f(x), \quad L_f^kh = L_f\big(L_f^{k-1}h\big), \quad L_gL_f^kh = \frac{\partial (L_f^kh)}{\partial x}\,g(x)" terms={[
                ["L_fh", t("new term: Lie derivative, the rate of change of h along the vector field f", "새로 추가된 항. Lie derivative. vector field f를 따라 h가 변하는 속도이다")], ["L_f^kh", t("k-fold Lie derivative, with L⁰h = h", "k번 반복한 Lie derivative. L⁰h = h이다")], ["L_gL_f^kh", <T en={<>effect of the input on the derivative of L<sub>f</sub><sup>k</sup> h</>} ko={<>L<sub>f</sub><sup>k</sup> h의 미분에 입력이 미치는 영향</>}/>],
            ]}/>
            <T en={<p>
                The first derivative is <M x="\dot y = L_fh + L_gh\,u"/>. If <M x="L_gh = 0"/> near the point of interest, the input is absent and <M x="\ddot y = L_f^2h + L_gL_fh\,u"/>. The differentiation continues until u appears.
            </p>} ko={<p>
                첫 미분은 <M x="\dot y = L_fh + L_gh\,u"/>이다. 관심 있는 점 근처에서 <M x="L_gh = 0"/>이면 입력이 나타나지 않으며, 한 번 더 미분하면 <M x="\ddot y = L_f^2h + L_gL_fh\,u"/>이다. u가 나타날 때까지 미분을 반복한다.
            </p>}/>
            <Definition title="relative degree">
                <T en={<p>
                    The system has relative degree r at x₀ if <M x="L_gL_f^kh(x) = 0"/> for all x near x₀ and all k &lt; r − 1, and <M x="L_gL_f^{r-1}h(x_0) \ne 0"/>.
                </p>} ko={<p>
                    x₀ 근처의 모든 x와 모든 k &lt; r − 1에서 <M x="L_gL_f^kh(x) = 0"/>이고 <M x="L_gL_f^{r-1}h(x_0) \ne 0"/>이면, x₀에서 시스템의 relative degree가 r이라고 한다.
                </p>}/>
            </Definition>
            <Equation x="y^{(r)} = L_f^rh(x) + L_gL_f^{r-1}h(x)\,u, \qquad u = \frac{v - L_f^rh(x)}{L_gL_f^{r-1}h(x)} \;\Rightarrow\; y^{(r)} = v" terms={[
                ["r", t("new term: relative degree, the number of differentiations until the input appears", "새로 추가된 항. relative degree. 입력이 나타날 때까지 미분한 횟수")], ["y^{(r)}", t("r-th time derivative of the output", "출력의 r차 시간 미분")], ["v", t("new term: input of the linearized system", "새로 추가된 항. 선형화한 시스템의 입력")], ["L_f^rh, \\; L_gL_f^{r-1}h", t("terms to be canceled, known functions of the state", "상쇄할 항. 상태의 알려진 함수이다")],
            ]}/>
            <T en={<p>
                This is input-output linearization. The choice <M x="v = -k_0y - k_1\dot y - \dots - k_{r-1}y^{(r-1)}"/> places the r poles of the output anywhere, and the derivatives of y are functions of the measured state. For a linear system, <M x="L_gL_f^kh = CA^kB"/>, and r is the difference between the numbers of poles and zeros of the transfer function.
            </p>} ko={<p>
                이것이 input-output linearization이다. <M x="v = -k_0y - k_1\dot y - \dots - k_{r-1}y^{(r-1)}"/>로 두면 출력의 pole r개를 원하는 곳에 둘 수 있으며, y의 미분은 측정한 상태의 함수이다. 선형 시스템에서는 <M x="L_gL_f^kh = CA^kB"/>이고, r은 transfer function의 pole의 수에서 zero의 수를 뺀 값이다.
            </p>}/>
            <Example title={t("pendulum and cart-pole", "pendulum과 cart-pole")}>
                <T en={<>
                    <p>For the pendulum with y = θ, <M x="L_gh = 0"/>, <M x="L_fh = \omega"/>, <M x="L_gL_fh = 1/m"/> and <M x="L_f^2h = g_0\sin\theta"/>. The relative degree is 2, equal to the number of states.</p>
                    <p>
                        For the cart-pole with the state <M x="(p, \theta, \dot p, \omega)"/> and the pole length L, the acceleration of the pole follows from that of the cart by <M x="L\ddot\theta = g_0\sin\theta - \ddot p\cos\theta"/>. The force changes <M x="\ddot p"/> at once. Hence y = p and y = θ both have relative degree 2, the second only for cos θ ≠ 0. Two of the four states
                        do not appear in the linear relation between v and y.
                    </p>
                </>} ko={<>
                    <p>y = θ인 pendulum에서는 <M x="L_gh = 0"/>, <M x="L_fh = \omega"/>, <M x="L_gL_fh = 1/m"/>, <M x="L_f^2h = g_0\sin\theta"/>이다. Relative degree는 2이고 상태의 수와 같다.</p>
                    <p>
                        상태가 <M x="(p, \theta, \dot p, \omega)"/>이고 막대의 길이가 L인 cart-pole에서는 카트의 가속도에서 막대의 각가속도가 <M x="L\ddot\theta = g_0\sin\theta - \ddot p\cos\theta"/>로 정해진다. 힘은 <M x="\ddot p"/>을 바로 바꾸므로 y = p와 y = θ의 relative degree는 모두 2이다. 단 y = θ에서는 cos θ ≠ 0이어야 한다. 네 상태 중 두 개는 v와 y 사이의
                        선형 관계에 나타나지 않는다.
                    </p>
                </>}/>
            </Example>

            <h2>Normal form</h2>
            <Theorem title="normal form">
                <T en={<p>
                    Let the system have relative degree r at x₀. Then r ≤ n, and the functions <M x="\xi = (h, L_fh, \dots, L_f^{r-1}h)"/> can be completed near x₀ by n − r functions η with <M x="L_g\eta = 0"/> to new coordinates. In these coordinates
                </p>} ko={<p>
                    x₀에서 시스템의 relative degree가 r이라고 하자. 그러면 r ≤ n이고, x₀ 근처에서 함수 <M x="\xi = (h, L_fh, \dots, L_f^{r-1}h)"/>에 <M x="L_g\eta = 0"/>인 함수 η를 n − r개 더하여 새 좌표를 만들 수 있다. 이 좌표에서 시스템은 다음과 같다.
                </p>}/>
                <Equation x="\begin{gathered} \dot\xi_1 = \xi_2, \;\; \dots, \;\; \dot\xi_{r-1} = \xi_r, \qquad \dot\xi_r = L_f^rh + L_gL_f^{r-1}h\,u, \\ \dot\eta = q(\xi, \eta), \qquad y = \xi_1 \end{gathered}" terms={[
                    ["\\xi", t("new term: output and its first r − 1 derivatives", "새로 추가된 항. 출력과 그 r − 1차까지의 미분")], ["\\eta", t("new term: remaining n − r coordinates, on which the input does not act directly", "새로 추가된 항. 나머지 n − r개의 좌표. 입력이 직접 작용하지 않는다")], ["q", t("new term: internal dynamics", "새로 추가된 항. internal dynamics")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>Let <M x="[f, g] = \frac{\partial g}{\partial x}f - \frac{\partial f}{\partial x}g"/> be the Lie bracket, <M x="\mathrm{ad}_f^0g = g"/> and <M x="\mathrm{ad}_f^{j+1}g = [f, \mathrm{ad}_f^jg]"/>. Expanding the second derivatives of a function λ, which are symmetric and cancel, gives <M x="L_{[f,g]}\lambda = L_fL_g\lambda - L_gL_f\lambda"/>.</li>
                    <li>Let <M x="m_{ij}"/> be the derivative of <M x="L_f^ih"/> along <M x="\mathrm{ad}_f^jg"/>. The identity gives <M x="m_{i,j+1} = L_fm_{ij} - m_{i+1,j}"/>. By induction on j, <M x="m_{ij} = 0"/> for i + j &lt; r − 1 and <M x="m_{ij} = (-1)^jL_gL_f^{r-1}h"/> for i + j = r − 1.</li>
                    <li>The r × r matrix <M x="(m_{ij})"/> with i, j = 0, …, r − 1 is thus triangular with nonzero entries on the antidiagonal and invertible at x₀. It is the product of the gradients of ξ with the vectors <M x="\mathrm{ad}_f^jg"/>, so the r gradients are linearly independent. This requires r ≤ n.</li>
                    <li>Since g(x₀) ≠ 0, there are n − 1 functions with independent gradients that are constant along the solutions of <M x="\dot x = g(x)"/>, that is with <M x="L_g\phi = 0"/>. Their gradients span all row vectors orthogonal to g. The first r − 1 components of ξ belong to this space, and n − r of the functions complete them to a basis. The last component is independent of all of them, because its Lie derivative along g is not zero.</li>
                    <li>The equations for ξ are the definition of the Lie derivatives, and <M x="\dot\eta = L_f\eta + L_g\eta\,u = L_f\eta"/> contains no input. ∎</li>
                </ol>} ko={<ol>
                    <li>Lie bracket을 <M x="[f, g] = \frac{\partial g}{\partial x}f - \frac{\partial f}{\partial x}g"/>, <M x="\mathrm{ad}_f^0g = g"/>, <M x="\mathrm{ad}_f^{j+1}g = [f, \mathrm{ad}_f^jg]"/>로 정의한다. 함수 λ의 2차 미분은 대칭이므로 전개하면 상쇄되고, <M x="L_{[f,g]}\lambda = L_fL_g\lambda - L_gL_f\lambda"/>를 얻는다.</li>
                    <li><M x="\mathrm{ad}_f^jg"/>를 따라 계산한 <M x="L_f^ih"/>의 미분을 <M x="m_{ij}"/>라고 하자. 위 항등식에서 <M x="m_{i,j+1} = L_fm_{ij} - m_{i+1,j}"/>이다. j에 대한 귀납법으로 i + j &lt; r − 1이면 <M x="m_{ij} = 0"/>, i + j = r − 1이면 <M x="m_{ij} = (-1)^jL_gL_f^{r-1}h"/>이다.</li>
                    <li>따라서 i, j = 0, …, r − 1인 r × r 행렬 <M x="(m_{ij})"/>는 반대각선의 성분이 0이 아닌 삼각 형태이고 x₀에서 역행렬을 갖는다. 이 행렬은 ξ의 gradient와 벡터 <M x="\mathrm{ad}_f^jg"/>의 곱이므로 gradient r개는 선형 독립이다. 그러려면 r ≤ n이어야 한다.</li>
                    <li>g(x₀) ≠ 0이므로 <M x="\dot x = g(x)"/>의 해를 따라 일정한, 즉 <M x="L_g\phi = 0"/>인 함수가 n − 1개 있고 그 gradient는 선형 독립이다. 이 gradient들은 g에 직교하는 모든 행벡터의 공간을 생성한다. ξ의 앞 r − 1개 성분이 이 공간에 속하므로, 위 함수 중 n − r개를 더하면 기저가 된다. 마지막 성분은 g를 따라 계산한 Lie derivative가 0이 아니므로 이들과 독립이다.</li>
                    <li>ξ의 식은 Lie derivative의 정의이고, <M x="\dot\eta = L_f\eta + L_g\eta\,u = L_f\eta"/>에는 입력이 없다. ∎</li>
                </ol>}/>
            </Proof>

            <h2>Zero dynamics</h2>
            <T en={<p>
                With the linearizing feedback, ξ follows a linear system, and η is driven by ξ without any influence of the controller. If the output is kept at zero for all times, ξ = 0, and the internal dynamics become the zero dynamics:
            </p>} ko={<p>
                선형화하는 feedback을 쓰면 ξ는 선형 시스템을 따르고, η는 제어기의 영향 없이 ξ에 의해서만 움직인다. 출력을 계속 0으로 유지하면 ξ = 0이고, 이때의 internal dynamics를 zero dynamics라고 한다.
            </p>}/>
            <Equation x="\dot\eta = q(0, \eta)" terms={[
                ["\\eta", t("internal coordinates", "internal dynamics의 좌표")], ["q(0, \\cdot)", t("new term: zero dynamics. The system is called minimum phase if η = 0 is asymptotically stable", "새로 추가된 항. zero dynamics. η = 0이 asymptotically stable이면 시스템을 minimum phase라고 한다")],
            ]}/>
            <Theorem title={t("stability with linearizing feedback", "선형화하는 feedback의 안정성")}>
                <T en={<p>
                    Let the gains place all roots of <M x="s^r + k_{r-1}s^{r-1} + \dots + k_0"/> in the open left half-plane. If the Jacobian of q(0, η) at η = 0 has only eigenvalues with negative real parts, the origin of the closed loop is exponentially stable. If it has an eigenvalue with a positive real part, the origin is unstable for every choice of the gains. If <M x="\dot\eta = q(\xi, \eta)"/> is ISS with
                    respect to ξ and the coordinates are global, the origin is globally asymptotically stable.
                </p>} ko={<p>
                    Gain을 골라 <M x="s^r + k_{r-1}s^{r-1} + \dots + k_0"/>의 모든 근이 open left half-plane에 있다고 하자. η = 0에서 q(0, η)의 Jacobian의 eigenvalue가 모두 음의 실수부를 가지면 closed loop의 원점은 exponentially stable이다. 실수부가 양수인 eigenvalue가 있으면 gain을 어떻게 골라도 원점은 unstable이다. <M x="\dot\eta = q(\xi, \eta)"/>가 ξ에
                    대해 ISS이고 좌표가 전체 공간에서 유효하면 원점은 globally asymptotically stable이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The closed loop is <M x="\dot\xi = A_c\xi"/>, <M x="\dot\eta = q(\xi, \eta)"/>. Its Jacobian at the origin is block triangular with the diagonal blocks <M x="A_c"/> and <M x="\partial q/\partial\eta"/>, so its eigenvalues are those of the two blocks. Lyapunov&apos;s indirect method gives the first two statements. The third is the{" "}
                    <Link to={to("/algo/iss-passivity")}>theorem on the cascade of ISS systems</Link>. ∎
                </p>} ko={<p>
                    Closed loop는 <M x="\dot\xi = A_c\xi"/>, <M x="\dot\eta = q(\xi, \eta)"/>이다. 원점에서의 Jacobian은 대각 블록이 <M x="A_c"/>와 <M x="\partial q/\partial\eta"/>인 block triangular 행렬이므로, eigenvalue는 두 블록의 eigenvalue이다. Lyapunov&apos;s indirect method에서 앞의 두 결론을 얻는다. 세 번째는{" "}
                    <Link to={to("/algo/iss-passivity")}>ISS system의 cascade에 대한 정리</Link>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For a linear system the eigenvalues of the zero dynamics are the zeros of the transfer function. The feedback places poles on the zeros, and the canceled modes do not appear in the output. A zero in the right half-plane is therefore canceled by an unstable mode. The two outputs of the cart-pole show what this means.
            </p>} ko={<p>
                선형 시스템에서 zero dynamics의 eigenvalue는 transfer function의 zero이다. 이 feedback은 pole을 zero 위에 두며, 상쇄된 mode는 출력에 나타나지 않는다. 따라서 zero가 right half-plane에 있으면 unstable한 mode로 상쇄하는 것이 된다. Cart-pole의 두 출력에서 그 결과를 볼 수 있다.
            </p>}/>
            <Example title={t("cart position as output", "카트의 위치가 출력인 경우")}>
                <T en={<p>
                    For p ≡ 0 the acceleration <M x="\ddot p"/> is zero, and <M x="\ddot\theta = (g_0/L)\sin\theta"/> remains. The eigenvalues at θ = 0 are <M x="\pm\sqrt{g_0/L} = \pm4.04\ \mathrm{s}^{-1}"/> for L = 0.6 m. The controller keeps the cart in place, and the pole falls as if the cart were fixed. From 0.1 rad the linearized solution 0.1 cosh(4.04t) reaches 1.4 rad
                    after 0.82 s.
                </p>} ko={<p>
                    p ≡ 0이면 가속도 <M x="\ddot p"/>이 0이므로 <M x="\ddot\theta = (g_0/L)\sin\theta"/>가 남는다. L = 0.6 m이면 θ = 0에서 eigenvalue는 <M x="\pm\sqrt{g_0/L} = \pm4.04\ \mathrm{s}^{-1}"/>이다. 제어기는 카트를 제자리에 유지하고, 막대는 카트가 고정된 것처럼 넘어진다. 0.1 rad에서 시작한 linearization의 해 0.1 cosh(4.04t)는
                    0.82 s 뒤에 1.4 rad에 도달한다.
                </p>}/>
            </Example>
            <Example title={t("angle as output", "각도가 출력인 경우")}>
                <T en={<>
                    <p>The functions η with <M x="L_g\eta = 0"/> can be given explicitly. The force changes <M x="\dot p"/> and ω in the ratio 1 to −cos θ/L, so the following combinations are not affected by it:</p>
                </>} ko={<>
                    <p><M x="L_g\eta = 0"/>인 함수 η를 식으로 구할 수 있다. 힘은 <M x="\dot p"/>와 ω를 1 대 −cos θ/L의 비율로 바꾸므로 다음 결합은 힘의 영향을 직접 받지 않는다.</p>
                </>}/>
                <Equation x="\begin{gathered} \eta_1 = p + L\ln\frac{1 + \sin\theta}{\cos\theta}, \qquad \eta_2 = \dot p + \frac{L\omega}{\cos\theta}, \\ \dot\eta_1 = \eta_2, \qquad \dot\eta_2 = g_0\tan\theta + \frac{L\omega^2\sin\theta}{\cos^2\theta} \end{gathered}" terms={[
                    ["\\eta_1, \\eta_2", t("internal coordinates for y = θ, valid for |θ| < π/2", "y = θ일 때 internal dynamics의 좌표. |θ| < π/2에서 유효하다")], ["p, \\dot p", t("position and velocity of the cart", "카트의 위치와 속도")], ["\\theta, \\omega", t("angle and angular velocity of the pole", "막대의 각도와 각속도")], ["L, g_0", t("pole length and gravitational acceleration", "막대의 길이와 중력 가속도")],
                ]}/>
                <T en={<p>
                    The last equation follows from <M x="\ddot p + L\ddot\theta/\cos\theta = g_0\tan\theta"/>. For θ ≡ 0 the zero dynamics are <M x="\dot\eta_1 = \eta_2"/>, <M x="\dot\eta_2 = 0"/>. Both eigenvalues are zero, and the cart keeps its speed. This speed can be estimated. With <M x="k_p = a^2"/>, <M x="k_d = 2a"/> and a start at rest at θ₀, θ = θ₀(1 + at)e<sup>−at</sup>, and the
                    integral of <M x="g_0\theta"/> is <M x="2g_0\theta_0/a"/>. For θ₀ = 0.1 rad and a = 3 s⁻¹ the final speed is 0.65 m/s.
                </p>} ko={<p>
                    마지막 식은 <M x="\ddot p + L\ddot\theta/\cos\theta = g_0\tan\theta"/>에서 나온다. θ ≡ 0이면 zero dynamics는 <M x="\dot\eta_1 = \eta_2"/>, <M x="\dot\eta_2 = 0"/>이다. 두 eigenvalue가 모두 0이고 카트는 속도를 유지한다. 이 속도는 추정할 수 있다. <M x="k_p = a^2"/>, <M x="k_d = 2a"/>이고 θ₀에서 정지 상태로 시작하면 θ = θ₀(1 + at)e<sup>−at</sup>이며{" "}
                    <M x="g_0\theta"/>의 적분은 <M x="2g_0\theta_0/a"/>이다. θ₀ = 0.1 rad, a = 3 s⁻¹이면 마지막 속도는 0.65 m/s이다.
                </p>}/>
            </Example>

            <h2>{t("Input-State Linearization", "Input-state linearization")}</h2>
            <T en={<p>
                If r = n there are no internal dynamics, and the whole system becomes a chain of n integrators. The question is then whether an output with relative degree n exists. It need not be the output that is measured or controlled.
            </p>} ko={<p>
                r = n이면 internal dynamics가 없고 시스템 전체가 integrator n개를 이은 형태가 된다. 이때의 문제는 relative degree가 n인 출력이 존재하는지이다. 이 출력은 실제로 측정하거나 제어하는 출력이 아니어도 된다.
            </p>}/>
            <Theorem title={t("condition for input-state linearization", "input-state linearization의 조건")}>
                <T en={<p>
                    An output with relative degree n exists near x₀ if and only if (i) the vectors <M x="g, \mathrm{ad}_fg, \dots, \mathrm{ad}_f^{n-1}g"/> are linearly independent at x₀ and (ii) the set <M x="\Delta = \operatorname{span}\{g, \mathrm{ad}_fg, \dots, \mathrm{ad}_f^{n-2}g\}"/> is involutive near x₀, that is, the Lie bracket of any two of its vector fields lies in Δ (Isidori, 1995).
                </p>} ko={<p>
                    x₀ 근처에 relative degree가 n인 출력이 존재할 필요충분조건은 다음 두 가지이다. (i) x₀에서 벡터 <M x="g, \mathrm{ad}_fg, \dots, \mathrm{ad}_f^{n-1}g"/>가 선형 독립이다. (ii) <M x="\Delta = \operatorname{span}\{g, \mathrm{ad}_fg, \dots, \mathrm{ad}_f^{n-2}g\}"/>가 x₀ 근처에서 involutive이다. 즉 Δ에 속한 두 vector field의 Lie bracket도 Δ에
                    속한다(Isidori, 1995).
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li><b>Necessity.</b> For an output h with r = n, step 3 of the previous proof shows that the n vectors are independent. Step 2 with i = 0 shows that h is constant along every vector field of Δ. For X, Y in Δ, <M x="L_{[X,Y]}h = L_XL_Yh - L_YL_Xh = 0"/>. Since Δ has dimension n − 1 and the gradient of h is not zero, Δ consists of all vectors orthogonal to this gradient, so it contains [X, Y].</li>
                    <li><b>Sufficiency.</b> By the theorem of Frobenius an involutive Δ of dimension n − 1 has a function h with a nonzero gradient that is constant along its vector fields. Then <M x="m_{0j} = 0"/> for j ≤ n − 2, and the identity for <M x="m_{ij}"/> gives <M x="L_gL_f^kh = 0"/> for k ≤ n − 2. If <M x="L_gL_f^{n-1}h"/> were zero, the gradient of h would also be orthogonal to <M x="\mathrm{ad}_f^{n-1}g"/>, hence to n independent vectors, and would vanish. ∎</li>
                </ol>} ko={<ol>
                    <li><b>필요성.</b> r = n인 출력 h가 있으면 앞 증명의 3에 따라 벡터 n개가 선형 독립이다. 2에서 i = 0으로 두면 h는 Δ의 모든 vector field를 따라 일정하다. Δ에 속한 X, Y에 대해 <M x="L_{[X,Y]}h = L_XL_Yh - L_YL_Xh = 0"/>이다. Δ의 차원은 n − 1이고 h의 gradient는 0이 아니므로 Δ는 이 gradient에 직교하는 벡터 전체이다. 따라서 [X, Y]도 Δ에 속한다.</li>
                    <li><b>충분성.</b> Frobenius의 정리에 따라 차원이 n − 1인 involutive Δ에 대해, gradient가 0이 아니고 Δ의 vector field를 따라 일정한 함수 h가 있다. 그러면 j ≤ n − 2에서 <M x="m_{0j} = 0"/>이고, <M x="m_{ij}"/>의 항등식에서 k ≤ n − 2이면 <M x="L_gL_f^kh = 0"/>이다. <M x="L_gL_f^{n-1}h"/>가 0이라면 h의 gradient가 <M x="\mathrm{ad}_f^{n-1}g"/>에도 직교하여 선형 독립인 벡터 n개에 모두 직교하므로 0이 되어야 한다. 이는 모순이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                For a linear system <M x="\mathrm{ad}_f^kg = (-1)^kA^kB"/>. The first condition is the rank condition of <Link to={to("/algo/controllability")}>controllability</Link>, and the second always holds, because the bracket of constant vector fields is zero. For nonlinear systems the second condition is a real restriction, and the cart-pole does not satisfy it.
            </p>} ko={<p>
                선형 시스템에서는 <M x="\mathrm{ad}_f^kg = (-1)^kA^kB"/>이다. 첫 조건은 <Link to={to("/algo/controllability")}>controllability</Link>의 rank condition이고, 상수 vector field의 Lie bracket은 0이므로 두 번째 조건은 항상 성립한다. 비선형 시스템에서는 두 번째 조건이 실제 제약이 되며, cart-pole은 이를 만족하지 않는다.
            </p>}/>
            <Example title={t("the cart-pole is not input-state linearizable", "cart-pole은 input-state linearizable이 아니다")}>
                <T en={<ol>
                    <li>A preliminary feedback turns the cart acceleration into the input. This does not change whether the system can be linearized. With the state <M x="(p, \theta, \dot p, \omega)"/>, <M x="f = (\dot p, \omega, 0, \tfrac{g_0}{L}\sin\theta)"/> and <M x="g = (0, 0, 1, -\tfrac1L\cos\theta)"/>.</li>
                    <li><M x="\mathrm{ad}_fg = (-1, \tfrac1L\cos\theta, 0, \tfrac1L\omega\sin\theta)"/>, and the second bracket is <M x="\mathrm{ad}_f^2g = \big(0, -\tfrac2L\omega\sin\theta, 0, \tfrac{1}{L^2}(L\omega^2\cos\theta - g_0\cos2\theta)\big)"/>.</li>
                    <li><M x="[g, \mathrm{ad}_fg] = (0, 0, 0, -\tfrac{1}{L^2}\sin2\theta)"/>. It lies in Δ only if the determinant of the four vectors is zero. The determinant is <M x="-\tfrac{2}{L^3}\,\omega\sin\theta\sin2\theta"/>.</li>
                    <li>In every neighborhood of the upright state there are points with ω ≠ 0 and θ ≠ 0, at which the determinant is not zero. Condition (ii) fails, although the linearization at the upright state is controllable.</li>
                </ol>} ko={<ol>
                    <li>먼저 feedback으로 카트의 가속도를 입력으로 바꾼다. 이렇게 해도 선형화할 수 있는지 여부는 달라지지 않는다. 상태가 <M x="(p, \theta, \dot p, \omega)"/>이면 <M x="f = (\dot p, \omega, 0, \tfrac{g_0}{L}\sin\theta)"/>, <M x="g = (0, 0, 1, -\tfrac1L\cos\theta)"/>이다.</li>
                    <li><M x="\mathrm{ad}_fg = (-1, \tfrac1L\cos\theta, 0, \tfrac1L\omega\sin\theta)"/>이고, 두 번째 bracket은 <M x="\mathrm{ad}_f^2g = \big(0, -\tfrac2L\omega\sin\theta, 0, \tfrac{1}{L^2}(L\omega^2\cos\theta - g_0\cos2\theta)\big)"/>이다.</li>
                    <li><M x="[g, \mathrm{ad}_fg] = (0, 0, 0, -\tfrac{1}{L^2}\sin2\theta)"/>이다. 이 벡터가 Δ에 속하려면 네 벡터의 determinant가 0이어야 한다. Determinant는 <M x="-\tfrac{2}{L^3}\,\omega\sin\theta\sin2\theta"/>이다.</li>
                    <li>Upright 상태에 아무리 가까운 곳에도 ω ≠ 0, θ ≠ 0인 점이 있고 거기서는 determinant가 0이 아니다. 따라서 upright 상태에서의 linearization은 controllable이지만 조건 (ii)는 성립하지 않는다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                The coordinates η show how close the cart-pole comes to it. Without the term <M x="L\omega^2\sin\theta/\cos^2\theta"/>, the output η₁ would have relative degree 4. Hauser, Sastry and Kokotović (1992) neglect small terms of this kind in the ball and beam system and call the method approximate input-output linearization.
            </p>} ko={<p>
                좌표 η를 보면 cart-pole이 이 조건에 얼마나 가까운지 알 수 있다. <M x="L\omega^2\sin\theta/\cos^2\theta"/> 항이 없다면 출력 η₁의 relative degree는 4이다. Hauser, Sastry, Kokotović(1992)은 ball and beam system에서 이런 작은 항을 무시하는 방법을 제시하고 approximate input-output linearization이라고 불렀다.
            </p>}/>

            <h2>{t("Effect of a Model Error", "모델 오차의 영향")}</h2>
            <T en={<p>
                Let the controller of the pendulum use the mass <M x="\hat m"/> instead of m. The torque <M x="u = \hat m(v - g_0\sin\theta)"/> then gives
            </p>} ko={<p>
                Pendulum의 제어기가 m 대신 질량 <M x="\hat m"/>을 쓴다고 하자. Torque <M x="u = \hat m(v - g_0\sin\theta)"/>를 가하면 다음과 같다.
            </p>}/>
            <Equation x="\ddot\theta = \rho\,v + (1 - \rho)\,g_0\sin\theta, \qquad v = -k_p(\theta - \theta_d) - k_d\dot\theta, \qquad \rho = \hat m/m" terms={[
                ["\\rho", t("new term: ratio of the assumed to the actual mass", "새로 추가된 항. 가정한 질량과 실제 질량의 비")], ["\\hat m, m", t("assumed and actual mass", "가정한 질량과 실제 질량")], ["\\theta_d", t("target angle", "목표 각도")], ["k_p, k_d", t("gains of the linear controller", "선형 제어기의 gain")], ["g_0", t("gravitational acceleration, 9.81 m/s²", "중력 가속도. 9.81 m/s²")],
            ]}/>
            <T en={<ul>
                <li><b>Stability.</b> For <M x="\theta_d = 0"/> the linearization is <M x="\ddot\theta = -(\rho k_p - (1 - \rho)g_0)\theta - \rho k_d\dot\theta"/>. It is stable if and only if <M x="\rho(k_p + g_0) > g_0"/>, that is <M x="m/\hat m < 1 + k_p/g_0"/>. For <M x="k_p = 4"/> the limit is 1.41 and for <M x="k_p = 9"/> it is 1.92. An underestimated mass is dangerous. For an overestimated mass with ρ &gt; 1 the upright position remains stable for every <M x="k_p > 0"/>.</li>
                <li><b>Resting error.</b> At rest <M x="\rho k_p(\theta - \theta_d) = (1 - \rho)g_0\sin\theta"/>, so the error is at most <M x="|1 - \rho|g_0/(\rho k_p)"/>. For <M x="m = 1.5\,\hat m"/> and <M x="k_p = 9"/> the equation is θ = 0.8 + 0.545 sin θ for a target of 0.8 rad, with the solution 1.329 rad.</li>
            </ul>} ko={<ul>
                <li><b>안정성.</b> <M x="\theta_d = 0"/>이면 linearization은 <M x="\ddot\theta = -(\rho k_p - (1 - \rho)g_0)\theta - \rho k_d\dot\theta"/>이다. 안정할 필요충분조건은 <M x="\rho(k_p + g_0) > g_0"/>, 즉 <M x="m/\hat m < 1 + k_p/g_0"/>이다. <M x="k_p = 4"/>이면 한계가 1.41이고 <M x="k_p = 9"/>이면 1.92이다. 위험한 것은 질량을 작게 추정한 경우이다. 크게 추정하여 ρ &gt; 1이면 모든 <M x="k_p > 0"/>에서 upright position이 안정하다.</li>
                <li><b>정지 오차.</b> 정지 상태에서 <M x="\rho k_p(\theta - \theta_d) = (1 - \rho)g_0\sin\theta"/>이므로 오차는 <M x="|1 - \rho|g_0/(\rho k_p)"/> 이하이다. <M x="m = 1.5\,\hat m"/>, <M x="k_p = 9"/>이고 목표가 0.8 rad이면 식은 θ = 0.8 + 0.545 sin θ이고 해는 1.329 rad이다.</li>
            </ul>}/>
            <T en={<p>
                In general an error of the model leaves a term δ(x, v) in the equation for <M x="y^{(r)}"/>. If its size is bounded, the linear part is ISS with respect to it, and the state stays near the target within a distance that decreases with the gains. If δ grows with x or with v, as it does here, the closed loop can become unstable. Integral action removes a constant resting error, and an estimate of the mass during
                operation leads to <Link to={to("/algo/adaptive-control")}>adaptive control</Link>.
            </p>} ko={<p>
                일반적으로 모델 오차가 있으면 <M x="y^{(r)}"/>의 식에 항 δ(x, v)가 남는다. δ의 크기가 유계이면 선형 부분은 δ에 대해 ISS이므로, 상태는 목표 근처에 머물고 그 거리는 gain을 키울수록 줄어든다. 여기처럼 δ가 x나 v에 따라 커지면 closed loop가 unstable이 될 수 있다. 상수인 정지 오차는 integral action으로 없앨 수 있고, 동작 중에 질량을
                추정하면 <Link to={to("/algo/adaptive-control")}>adaptive control</Link>이 된다.
            </p>}/>

            <Algorithm code={`def input_output_linearization(f, g, h):
    φ ← h;  r ← 1
    while L_g φ = 0 near the operating point:      # 1
        φ ← L_f φ;  r ← r + 1
    check the zero dynamics dη/dt = q(0, η)        # 2
    choose k₀ … k_(r−1) for the poles of the output
    at every sampling instant, with ξ = (h, …, L_f^(r−1) h) at x:
        v ← −k₀ ξ₁ − … − k_(r−1) ξ_r
        u ← (v − L_f φ) / L_g φ                    # 3`} steps={[
                {en: <>If L<sub>g</sub> φ is zero at the operating point but not near it, the relative degree is not defined there, and the method cannot be applied.</>, ko: <>L<sub>g</sub> φ가 동작점에서만 0이고 근처에서는 0이 아니면 그 점에서 relative degree가 정의되지 않으므로 이 방법을 쓸 수 없다.</>},
                {en: "For an unstable internal part another output has to be chosen. The gains cannot repair it.", ko: "Internal dynamics가 unstable이면 다른 출력을 골라야 한다. Gain으로는 고칠 수 없다."},
                {en: "The division is the main numerical risk. For y = θ of the cart-pole the divisor is proportional to cos θ, and the force grows without bound as the pole approaches the horizontal.", ko: "수치적으로는 이 나눗셈이 가장 위험하다. y = θ인 cart-pole에서는 분모가 cos θ에 비례하므로, 막대가 수평에 가까워지면 힘이 한없이 커진다."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><LinearizationLab/></DemoBoundary>

            <h2>{t("Measurements", "측정 결과")}</h2>
            <T en={<p>
                Table 1 moves the pendulum to 0.8 rad with a controller that assumes 1 kg. The last column uses the same PD torque without the cancellation.
            </p>} ko={<p>
                표 1은 질량을 1 kg으로 가정한 제어기로 pendulum을 0.8 rad로 움직인 결과이다. 마지막 열은 상쇄 없이 같은 PD torque만 쓴 것이다.
            </p>}/>
            <table>
                <caption><T en={<>Table 1. Angle in rad after 20 s, target 0.8 rad, start 0.1 rad at rest, k<sub>d</sub> = 2√kₚ, input held for 0.01 s</>} ko={<>표 1. 20 s 뒤의 각도(rad). 목표 0.8 rad, 0.1 rad에서 정지 상태로 시작, k<sub>d</sub> = 2√kₚ, 입력을 0.01 s 동안 유지</>}/></caption>
                <thead><tr><th>kₚ</th><th>{t("actual mass (kg)", "실제 질량(kg)")}</th><th>{t("with cancellation", "상쇄함")}</th><th>{t("without", "상쇄하지 않음")}</th></tr></thead>
                <tbody>
                    <tr><th>9</th><td>0.8</td><td>0.665</td><td>1.668</td></tr>
                    <tr><th>9</th><td>1.0</td><td>0.800</td><td>1.848</td></tr>
                    <tr><th>9</th><td>1.5</td><td>1.329</td><td>2.160</td></tr>
                    <tr><th>9</th><td>2.0</td><td>1.848</td><td>2.350</td></tr>
                    <tr><th>25</th><td>0.8</td><td>0.747</td><td>1.076</td></tr>
                    <tr><th>25</th><td>1.0</td><td>0.800</td><td>1.160</td></tr>
                    <tr><th>25</th><td>1.5</td><td>0.961</td><td>1.378</td></tr>
                    <tr><th>25</th><td>2.0</td><td>1.160</td><td>1.585</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The cancellation is better even with a wrong mass, because it removes a part of the gravity torque. With twice the assumed mass it has the same resting angle as the PD controller with the correct mass, since <M x="\rho = 1/2"/> turns the equation for the resting angle into <M x="k_p(\theta - \theta_d) = g_0\sin\theta"/>. A higher gain reduces the error in both cases.
            </p>} ko={<p>
                질량이 틀려도 중력 torque의 일부가 없어지므로 상쇄하는 쪽이 더 낫다. 실제 질량이 가정한 값의 두 배이면 정지 각도가 정확한 질량에서 PD 제어기만 쓴 경우와 같다. <M x="\rho = 1/2"/>이면 정지 각도의 식이 <M x="k_p(\theta - \theta_d) = g_0\sin\theta"/>가 되기 때문이다. 두 경우 모두 gain을 키우면 오차가 줄어든다.
            </p>}/>
            <table>
                <caption><T en={<>Table 2. Cart-pole at rest at p = 0 with an initial tilt, kₚ = 9 and k<sub>d</sub> = 6 for the output, 6 s, input held for 0.01 s. A run stops at |θ| = 1.4 rad. LQR uses the weights of the LQR page.</>} ko={<>표 2. p = 0에 정지한 cart-pole을 기울여서 시작한 결과. 출력의 gain은 kₚ = 9, k<sub>d</sub> = 6이고 6 s 동안 0.01 s마다 입력을 유지한다. |θ| = 1.4 rad에서 멈춘다. LQR의 가중치는 LQR 페이지와 같다.</>}/></caption>
                <thead><tr><th>θ₀ (rad)</th><th>{t("controller", "제어기")}</th><th>{t("result", "결과")}</th><th>{t("final p (m)", "마지막 p(m)")}</th><th>{t("final cart speed (m/s)", "마지막 카트 속도(m/s)")}</th><th>{t("largest force (N)", "최대 힘(N)")}</th></tr></thead>
                <tbody>
                    <tr><th>0.1</th><td>y = p</td><td>{t("falls at 0.84 s", "0.84 s에 넘어짐")}</td><td>0.001</td><td>0.010</td><td>2.8</td></tr>
                    <tr><th>0.1</th><td>y = θ</td><td>{t("upright, cart drifts", "서 있지만 카트가 계속 움직임")}</td><td>3.589</td><td>0.640</td><td>1.7</td></tr>
                    <tr><th>0.1</th><td>LQR</td><td>{t("at rest", "정지")}</td><td>0.000</td><td>0.001</td><td>4.7</td></tr>
                    <tr><th>0.4</th><td>y = p</td><td>{t("falls at 0.50 s", "0.50 s에 넘어짐")}</td><td>0.001</td><td>0.010</td><td>2.6</td></tr>
                    <tr><th>0.4</th><td>y = θ</td><td>{t("upright, cart drifts", "서 있지만 카트가 계속 움직임")}</td><td>14.832</td><td>2.641</td><td>7.4</td></tr>
                    <tr><th>0.4</th><td>LQR</td><td>{t("at rest", "정지")}</td><td>−0.001</td><td>0.003</td><td>19.0</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Each linearized output behaves as designed, and each run fails in the part that the output does not show. The fall at 0.84 s and the speed of 0.640 m/s agree with the estimates 0.82 s and 0.65 m/s of the examples. LQR uses all four states with one input. It gives up an exactly linear response and obtains stability of the full state near the upright position.
            </p>} ko={<p>
                선형화한 출력은 모두 설계한 대로 움직였고, 실패는 출력에 나타나지 않는 부분에서 일어났다. 넘어지는 시각 0.84 s와 속도 0.640 m/s는 예제에서 추정한 0.82 s, 0.65 m/s와 맞는다. LQR은 입력 하나로 네 상태를 모두 사용한다. 응답이 정확히 선형이 되지는 않지만 upright position 근처에서 상태 전체가 안정하다.
            </p>}/>

            <h2>{t("Limitations and Related Methods", "한계와 관련 방법")}</h2>
            <T en={<ul>
                <li><b>Useful nonlinearities.</b> The method cancels every nonlinear term, including stabilizing ones. For <M x="\dot x = -x^3 + u"/> the cancellation <M x="u = x^3 - x"/> spends a large input to remove a term that already drives x to zero. <Link to={to("/section/nonlinear")}>The introduction of this section</Link> compares cancellation with a design that dominates the unknown term.</li>
                <li><b>Input limits.</b> The torque needed for the cancellation does not depend on the gains. A motor with less than <M x="mg_0"/> cannot cancel gravity at every angle, and the closed loop is no longer linear when it saturates.</li>
                <li><b>Measurement.</b> The full state enters the cancellation. An <Link to={to("/algo/observers")}>observer</Link> error acts like a model error, and the separation principle does not hold for nonlinear systems in general.</li>
                <li><b>Large uncertainty.</b> If only a bound on the model error is known, <Link to={to("/algo/sliding-mode")}>sliding mode control</Link> adds a term that dominates it.</li>
            </ul>} ko={<ul>
                <li><b>도움이 되는 비선형 항.</b> 이 방법은 안정화에 도움이 되는 항까지 모두 상쇄한다. <M x="\dot x = -x^3 + u"/>에서 <M x="u = x^3 - x"/>로 상쇄하면, 이미 x를 0으로 보내는 항을 없애는 데 큰 입력을 쓰게 된다. 상쇄하는 설계와 모르는 항보다 큰 입력을 쓰는 domination은 <Link to={to("/section/nonlinear")}>이 대분류의 개요</Link>에서 비교한다.</li>
                <li><b>입력 제한.</b> 상쇄에 필요한 torque는 gain과 관계없이 정해진다. 최대 torque가 <M x="mg_0"/>보다 작은 모터는 모든 각도에서 중력을 상쇄할 수 없으며, saturation이 일어나면 closed loop는 더 이상 선형이 아니다.</li>
                <li><b>측정.</b> 상쇄에는 상태 전체가 필요하다. <Link to={to("/algo/observers")}>Observer</Link>의 오차는 모델 오차처럼 작용하며, separation principle은 비선형 시스템에서 일반적으로 성립하지 않는다.</li>
                <li><b>큰 불확실성.</b> 모델 오차의 bound만 알면 <Link to={to("/algo/sliding-mode")}>sliding mode control</Link>에서처럼 오차보다 큰 항을 입력에 더한다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/feedback_linearization.py", code: python}, {path: "document/src/engine/feedbackLinearization.ts", code: typescript}]}/>
            <References works={["isidori", "hauser", "khalil"]}/>
        </>
    )
}

export default FeedbackLinearization
