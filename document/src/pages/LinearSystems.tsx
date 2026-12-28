import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ModesLab from "../views/ModesLab"
import python from "../../../python/copt/control/linear.py?raw"
import typescript from "../engine/linear.ts?raw"

const LinearSystems = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Near an equilibrium point the motion of a robot is described approximately by linear differential equations with constant coefficients. These equations can be solved exactly, which is not possible for the
                nonlinear ones in general. The solution shows which motions the plant performs by itself, how it responds to an input, and which difference equation a digital controller sees that updates its input at fixed
                instants. The pages on <Link to={to("/algo/poles")}>poles</Link>, <Link to={to("/algo/controllability")}>controllability</Link>, <Link to={to("/algo/lqr")}>LQR</Link> and{" "}
                <Link to={to("/algo/mpc")}>MPC</Link> use these results.
            </p>} ko={<p>
                Equilibrium point 근처에서 로봇의 운동은 계수가 상수인 선형 미분 방정식으로 근사할 수 있다. 비선형 방정식은 일반적으로 해를 식으로 쓸 수 없지만 선형 방정식은 정확히 풀 수 있다. 이 해에서 plant가 입력 없이 어떻게 움직이는지, 입력에 어떻게
                반응하는지, 일정한 시각마다 입력을 갱신하는 디지털 제어기의 관점에서 plant가 어떤 차분 방정식이 되는지를 알 수 있다. <Link to={to("/algo/poles")}>Pole</Link>, <Link to={to("/algo/controllability")}>controllability</Link>,{" "}
                <Link to={to("/algo/lqr")}>LQR</Link>, <Link to={to("/algo/mpc")}>MPC</Link> 페이지에서 이 결과를 쓴다.
            </p>}/>

            <h2>{t("Linear Time-Invariant Systems", "Linear time-invariant system")}</h2>
            <Equation x="\dot x(t) = A x(t) + B u(t), \qquad y(t) = C x(t), \qquad x(0) = x_0" terms={[
                ["x", t("state, n entries, measured from the equilibrium point", "상태. 성분이 n개이고 equilibrium point에서 잰 값이다")], ["u, y", t("input and output", "입력과 출력")],
                ["A, B, C", t("constant matrices, the Jacobians of the nonlinear model at the equilibrium point", "상수 행렬. Equilibrium point에서 비선형 모델의 Jacobian이다")], ["x_0", t("initial state", "초기 상태")],
            ]}/>
            <T en={<p>
                Given are the matrices, the initial state and the input for t ≥ 0. Sought is x(t). The equation is linear, so superposition holds: the solution for <M x="\alpha x_0 + \beta \tilde x_0"/> and{" "}
                <M x="\alpha u + \beta \tilde u"/> is the same combination of the individual solutions. In particular, x(t) is the sum of the response to x₀ without input and the response to u from the zero state.
            </p>} ko={<p>
                행렬, 초기 상태, t ≥ 0에서의 입력이 주어지고 x(t)를 구한다. 방정식이 선형이므로 superposition이 성립한다. 즉 <M x="\alpha x_0 + \beta \tilde x_0"/>, <M x="\alpha u + \beta \tilde u"/>에 대한 해는 각각의 해를 같은 계수로 결합한
                것이다. 특히 x(t)는 입력이 없을 때 x₀에 대한 응답과, 초기 상태가 0일 때 u에 대한 응답의 합이다.
            </p>}/>
            <Example title={t("cart-pole", "cart-pole")}>
                <T en={<p>
                    The plant has a cart of 1 kg, a pole mass of 0.2 kg at a distance of 0.6 m, and the state (p, θ, v, ω). With g = 9.81 m/s², linearisation at the upright equilibrium point θ = 0 gives
                </p>} ko={<p>
                    카트의 질량은 1 kg이고 0.6 m 떨어진 pole 끝의 질량은 0.2 kg이다. 상태는 (p, θ, v, ω)이다. g = 9.81 m/s²일 때 upright equilibrium point θ = 0에서 선형화하면 다음과 같다.
                </p>}/>
                <Equation x="A = \begin{bmatrix} 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \\ 0 & -1.962 & 0 & 0 \\ 0 & 19.62 & 0 & 0 \end{bmatrix}, \qquad B = \begin{bmatrix} 0 \\ 0 \\ 1 \\ -1.667 \end{bmatrix}" terms={[
                    ["A", t("the entries are −0.2 g/1 and (1 + 0.2) g/(1 · 0.6)", "성분은 −0.2 g/1과 (1 + 0.2) g/(1 · 0.6)이다")], ["B", t("the entries are 1/1 and −1/(1 · 0.6)", "성분은 1/1과 −1/(1 · 0.6)이다")],
                ]}/>
                <T en={<p>
                    At the hanging equilibrium point θ = π, with the angle measured from there, the entries 19.62 and −1.667 change their sign. Small motions then satisfy <M x="\ddot\theta = -19.62\,\theta"/> instead of{" "}
                    <M x="\ddot\theta = 19.62\,\theta"/>.
                </p>} ko={<p>
                    Hanging equilibrium point θ = π에서 각도를 그 점을 기준으로 재면 19.62와 −1.667의 부호가 바뀐다. 이때 작은 운동은 <M x="\ddot\theta = 19.62\,\theta"/>가 아니라 <M x="\ddot\theta = -19.62\,\theta"/>를 따른다.
                </p>}/>
            </Example>

            <h2>Matrix Exponential</h2>
            <T en={<p>
                For a single state, ẋ = ax has the solution <M x="e^{at} x_0"/>. The same series defines the solution for matrices.
            </p>} ko={<p>
                상태가 하나인 ẋ = ax의 해는 <M x="e^{at} x_0"/>이다. 행렬에서도 같은 급수로 해를 정의한다.
            </p>}/>
            <Definition title="matrix exponential">
                <Equation x="e^{M} = \sum_{k=0}^{\infty} \frac{M^k}{k!} = I + M + \tfrac12 M^2 + \tfrac16 M^3 + \cdots" terms={[
                    ["M", t("square matrix, below M = At", "정사각행렬. 아래에서는 M = At이다")], ["I", t("identity matrix", "단위 행렬")], ["k", t("power, summation index", "거듭제곱의 차수")],
                ]}/>
            </Definition>
            <T en={<p>
                The series converges for every matrix, since <M x="\lVert M^k \rVert / k! \le \lVert M \rVert^k / k!"/> and the sum of the bounds is <M x="e^{\lVert M \rVert}"/>.
            </p>} ko={<p>
                <M x="\lVert M^k \rVert / k! \le \lVert M \rVert^k / k!"/>이고 우변의 합이 <M x="e^{\lVert M \rVert}"/>이므로 이 급수는 모든 행렬에서 수렴한다.
            </p>}/>
            <Theorem title={t("solution without input", "입력이 없을 때의 해")}>
                <T en={<p>The equation <M x="\dot x = Ax"/>, <M x="x(0) = x_0"/> has exactly one solution, <M x="x(t) = e^{At} x_0"/>.</p>} ko={<p><M x="\dot x = Ax"/>, <M x="x(0) = x_0"/>의 해는 <M x="x(t) = e^{At} x_0"/> 하나뿐이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Differentiating the series term by term, which its convergence on every bounded interval permits, gives <M x="\sum_{k \ge 1} A^k t^{k-1}/(k-1)! = A e^{At}"/>. So the function is a solution, and at t = 0 it equals x₀.
                    For any solution x the product rule gives <M x="\tfrac{d}{dt}\big( e^{-At} x \big) = -e^{-At} A x + e^{-At} A x = 0"/>, because A commutes with its powers. Hence{" "}
                    <M x="e^{-At} x(t) = x_0"/>. For <M x="x = e^{At}x_0"/> with arbitrary x₀ this shows <M x="e^{-At} e^{At} = I"/>, and therefore <M x="x(t) = e^{At} x_0"/> for every solution. ∎
                </p>} ko={<p>
                    급수는 유한한 구간에서 균등하게 수렴하므로 항별로 미분할 수 있고, 그 결과는 <M x="\sum_{k \ge 1} A^k t^{k-1}/(k-1)! = A e^{At}"/>이다. 따라서 이 함수는 해이고 t = 0에서 x₀이다. x가 임의의 해일 때 A는 자신의 거듭제곱과
                    교환되므로, 곱의 미분법에 의해 <M x="\tfrac{d}{dt}\big( e^{-At} x \big) = -e^{-At} A x + e^{-At} A x = 0"/>이고 <M x="e^{-At} x(t) = x_0"/>이다. 임의의 x₀에 대해 <M x="x = e^{At}x_0"/>를 대입하면{" "}
                    <M x="e^{-At} e^{At} = I"/>이므로, 모든 해가 <M x="x(t) = e^{At} x_0"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Two consequences are used below. Moving on for s seconds after t seconds is the same as moving for t + s seconds, <M x="e^{A(t+s)} = e^{As} e^{At}"/>. The rule <M x="e^{M+N} = e^M e^N"/>, however, is guaranteed only if M and N commute. For{" "}
                <M x="M = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}"/> and <M x="N = M^\top"/> the product is <M x="\begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}"/>, whereas the exponential of the sum has the entries cosh 1 = 1.543 on and sinh 1 =
                1.175 beside the diagonal.
            </p>} ko={<p>
                아래에서는 두 가지 결과를 쓴다. t초 움직인 뒤 다시 s초 움직이는 것은 t + s초 움직이는 것과 같으므로 <M x="e^{A(t+s)} = e^{As} e^{At}"/>이다. 반면 <M x="e^{M+N} = e^M e^N"/>은 M과 N이 교환될 때가 아니면 일반적으로 성립하지 않는다.{" "}
                <M x="M = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}"/>, <M x="N = M^\top"/>이면 곱은 <M x="\begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}"/>이지만, 합의 exponential은 대각 성분이 cosh 1 = 1.543, 나머지 성분이 sinh 1 =
                1.175이다.
            </p>}/>
            <Example title={t("the falling pole", "넘어지는 pole")}>
                <T en={<p>
                    For <M x="\ddot\theta = a^2 \theta"/> with <M x="a^2 = 19.62"/>, the matrix of (θ, ω) is <M x="F = \begin{bmatrix} 0 & 1 \\ a^2 & 0 \end{bmatrix}"/> with <M x="F^2 = a^2 I"/>. The even powers therefore form the series of cosh and
                    the odd ones that of sinh:
                </p>} ko={<p>
                    <M x="a^2 = 19.62"/>인 <M x="\ddot\theta = a^2 \theta"/>에서 (θ, ω)의 행렬은 <M x="F = \begin{bmatrix} 0 & 1 \\ a^2 & 0 \end{bmatrix}"/>이고 <M x="F^2 = a^2 I"/>이다. 따라서 짝수 차수의 항은 cosh의 급수, 홀수 차수의 항은 sinh의
                    급수가 된다.
                </p>}/>
                <Equation x="e^{Ft} = \begin{bmatrix} \cosh at & \tfrac1a \sinh at \\ a \sinh at & \cosh at \end{bmatrix}, \qquad e^{0.05 F} = \begin{bmatrix} 1.0246 & 0.0504 \\ 0.9890 & 1.0246 \end{bmatrix}" terms={[
                    ["a", t("√19.62 = 4.429 rad/s", "√19.62 = 4.429 rad/s")], ["F", t("matrix of the angle and the angular velocity", "각도와 각속도의 행렬")], ["t", t("time", "시간")],
                ]}/>
                <T en={<p>
                    For the hanging pole <M x="F^2 = -a^2 I"/>, the signs alternate, and cos and −a sin take the place of cosh and a sinh. The motion is an oscillation with the period 2π/a = 1.42 s.
                </p>} ko={<p>
                    Hanging 상태에서는 <M x="F^2 = -a^2 I"/>이므로 부호가 번갈아 바뀌고, cosh와 a sinh의 자리에 cos와 −a sin이 온다. 운동은 주기가 2π/a = 1.42 s인 진동이다.
                </p>}/>
            </Example>

            <h2>Modes</h2>
            <T en={<p>
                If A has n linearly independent eigenvectors, collected as the columns of V, then <M x="A = V \Lambda V^{-1}"/> and every power is <M x="A^k = V \Lambda^k V^{-1}"/>. Inserting this into the series gives{" "}
                <M x="e^{At} = V e^{\Lambda t} V^{-1}"/>, where <M x="e^{\Lambda t}"/> is diagonal. Written by columns of V and rows of V⁻¹:
            </p>} ko={<p>
                A의 선형 독립인 eigenvector가 n개 있으면 이를 V의 열로 놓아 <M x="A = V \Lambda V^{-1}"/>로 쓸 수 있고, 모든 거듭제곱은 <M x="A^k = V \Lambda^k V^{-1}"/>이다. 급수에 대입하면 <M x="e^{At} = V e^{\Lambda t} V^{-1}"/>이고{" "}
                <M x="e^{\Lambda t}"/>는 diagonal이다. V의 열과 V⁻¹의 행으로 쓰면 다음과 같다.
            </p>}/>
            <Equation x="x(t) = \sum_{i=1}^{n} (w_i^\top x_0) \, e^{\lambda_i t} \, v_i, \qquad A v_i = \lambda_i v_i, \quad w_i^\top A = \lambda_i w_i^\top, \quad w_i^\top v_j = \delta_{ij}" terms={[
                ["\\lambda_i, v_i", t("eigenvalue and right eigenvector", "eigenvalue와 right eigenvector")], ["w_i^\\top", t("new term: left eigenvector, row i of V⁻¹", "새로 추가된 항. Left eigenvector. V⁻¹의 i번째 행")],
                ["\\delta_{ij}", t("1 for i = j, otherwise 0", "i = j이면 1, 아니면 0")], ["x_0", t("initial state", "초기 상태")],
            ]}/>
            <T en={<p>
                Each term is a <b>mode</b>. The eigenvector states the ratio in which the state variables take part, the eigenvalue the change in time, and the left eigenvector how strongly the initial state excites the mode. A real eigenvalue gives an
                exponential function. A pair σ ± jω gives an oscillation with the envelope <M x="e^{\sigma t}"/>. The <Link to={to("/algo/poles")}>page on poles</Link> relates these numbers to overshoot and settling time.
            </p>} ko={<p>
                각 항을 <b>mode</b>라고 한다. Eigenvector는 상태 변수들이 어떤 비율로 함께 움직이는지, eigenvalue는 시간에 따라 어떻게 변하는지, left eigenvector는 초기 상태에 그 mode가 얼마나 포함되는지를 나타낸다. 실수 eigenvalue의 mode는 지수
                함수이고, σ ± jω인 쌍의 mode는 크기가 <M x="e^{\sigma t}"/>로 변하는 진동이다. 이 값과 overshoot, settling time의 관계는 <Link to={to("/algo/poles")}>pole 페이지</Link>에서 다룬다.
            </p>}/>
            <Example title={t("modes of the upright cart-pole", "upright cart-pole의 mode")}>
                <T en={<><p>
                    The eigenvalues are +4.429, −4.429 and a double zero. The eigenvectors for ±4.429 are (−0.1, 1, ∓0.443, ±4.429). For every radian the pole tilts, the cart moves 0.1 m in the opposite direction. The horizontal position of the common centre of
                    mass is <M x="(1.2\,p + 0.2 \cdot 0.6\,\theta)/1.2"/>, and 1.2 · (−0.1) + 0.12 · 1 = 0: it does not move, since no external horizontal force acts.
                </p><p>
                    In the coordinates of the pole the coefficients are <M x="c_\pm = \tfrac12(\theta_0 \pm \omega_0/a)"/>. For θ₀ = 0.1 rad and ω₀ = −0.4 rad/s they are 0.00485 and 0.09515. After 1 s the angle is{" "}
                    <M x="0.00485 \, e^{4.429} + 0.09515 \, e^{-4.429} = 0.4066 + 0.0011 = 0.408"/> rad. The pole first moves towards the upright position, but the small part of the unstable mode decides the result. Only for ω₀ = −aθ₀ exactly
                    does the pole come to rest upright.
                </p></>} ko={<><p>
                    Eigenvalue는 +4.429, −4.429와 이중근 0이다. ±4.429의 eigenvector는 (−0.1, 1, ∓0.443, ±4.429)이다. Pole이 1 rad 기울 때 카트는 반대 방향으로 0.1 m 움직인다. 전체 center of mass의 수평 위치는{" "}
                    <M x="(1.2\,p + 0.2 \cdot 0.6\,\theta)/1.2"/>이고 1.2 · (−0.1) + 0.12 · 1 = 0이므로 움직이지 않는다. 수평 방향의 외력이 없기 때문이다.
                </p><p>
                    Pole의 좌표에서 계수는 <M x="c_\pm = \tfrac12(\theta_0 \pm \omega_0/a)"/>이다. θ₀ = 0.1 rad, ω₀ = −0.4 rad/s이면 0.00485와 0.09515이다. 1초 뒤의 각도는{" "}
                    <M x="0.00485 \, e^{4.429} + 0.09515 \, e^{-4.429} = 0.4066 + 0.0011 = 0.408"/> rad이다. Pole은 처음에 upright 쪽으로 움직이지만 결과는 조금 섞여 있던 unstable mode가 결정한다. 정확히 ω₀ = −aθ₀일 때만 pole이 upright
                    상태에서 멈춘다.
                </p></>}/>
            </Example>
            <T en={<p>
                The double zero has only one eigenvector, (1, 0, 0, 0), a displaced cart at rest. A is therefore not diagonalisable. The state (0, 0, 1, 0) satisfies <M x="A (0,0,1,0)^\top = (1,0,0,0)^\top"/> and <M x="A^2 (0,0,1,0)^\top = 0"/>, so
                the series ends after two terms: <M x="e^{At} (0,0,1,0)^\top = (t, 0, 1, 0)^\top"/>. The cart moves on at constant speed. In general, an eigenvalue with too few eigenvectors produces terms{" "}
                <M x="t^k e^{\lambda t}"/>. On the imaginary axis such terms grow without bound, although no eigenvalue has a positive real part.
            </p>} ko={<p>
                이중근 0의 eigenvector는 멈춰 있는 카트의 변위 (1, 0, 0, 0) 하나뿐이다. 따라서 A는 diagonalizable하지 않다. 상태 (0, 0, 1, 0)에 대해 <M x="A (0,0,1,0)^\top = (1,0,0,0)^\top"/>, <M x="A^2 (0,0,1,0)^\top = 0"/>이므로 급수는 두
                항으로 끝나고 <M x="e^{At} (0,0,1,0)^\top = (t, 0, 1, 0)^\top"/>이다. 카트는 일정한 속도로 계속 움직인다. 일반적으로 eigenvector의 수가 모자란 eigenvalue에서는 <M x="t^k e^{\lambda t}"/>인 항이 생긴다. 이런 eigenvalue가 허수축
                위에 있으면, 실수부가 양수인 eigenvalue가 없어도 상태가 끝없이 커진다.
            </p>}/>

            <h2>{t("Response to an Input", "입력에 대한 응답")}</h2>
            <Theorem title={t("variation of constants", "variation of constants")}>
                <Equation x="x(t) = e^{At} x_0 + \int_0^t e^{A(t - \tau)} B \, u(\tau) \, d\tau" terms={[
                    ["e^{At} x_0", t("response to the initial state", "초기 상태에 대한 응답")], ["\\tau", t("time at which the input acts", "입력이 작용하는 시각")], ["e^{A(t-\\tau)}", t("motion during the remaining time t − τ", "남은 시간 t − τ 동안의 운동")],
                    ["B, u", t("input matrix and input", "입력 행렬과 입력")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    For a solution x, <M x="\tfrac{d}{dt}\big( e^{-At} x \big) = e^{-At}(\dot x - Ax) = e^{-At} B u"/>. Integration over [0, t] and multiplication by <M x="e^{At}"/> give the formula, and every step can be reversed. ∎
                </p>} ko={<p>
                    x가 해이면 <M x="\tfrac{d}{dt}\big( e^{-At} x \big) = e^{-At}(\dot x - Ax) = e^{-At} B u"/>이다. [0, t]에서 적분하고 <M x="e^{At}"/>를 곱하면 위의 식을 얻는다. 모든 단계는 거꾸로도 성립한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                A short force pulse with ∫u dt = 1, in the limit of zero duration, moves the state from 0 to B. The output that follows is the <b>impulse response</b>. For x₀ = 0 the output for any input is its convolution with u:
            </p>} ko={<p>
                ∫u dt = 1인 짧은 힘의 pulse를 가할 때, 지속 시간을 0으로 보내면 상태가 0에서 B로 옮겨진다. 그 뒤의 출력을 <b>impulse response</b>라고 한다. x₀ = 0이면 임의의 입력에 대한 출력은 impulse response와 u의 convolution이다.
            </p>}/>
            <Equation x="g(t) = C e^{At} B, \qquad y(t) = \int_0^t g(t - \tau) \, u(\tau) \, d\tau" terms={[
                ["g", t("new term: impulse response", "새로 추가된 항. Impulse response")], ["y", t("output for the zero initial state", "초기 상태가 0일 때의 출력")], ["C", t("output matrix", "출력 행렬")], ["\\tau", t("integration variable, time of the input", "적분 변수. 입력의 시각")],
            ]}/>
            <T en={<p>
                For the upright cart-pole an impulse of 1 N·s gives <M x="\theta(t) = -(1.667/a) \sinh at"/>, that is −0.379 rad after 0.2 s. The pole tilts against the force, because the pivot is pulled away below its mass. The Laplace transform of g is
                the transfer function <M x="C(sI - A)^{-1}B"/>, whose poles are eigenvalues of A.
            </p>} ko={<p>
                Upright cart-pole에 1 N·s의 impulse를 가하면 <M x="\theta(t) = -(1.667/a) \sinh at"/>이고 0.2초 뒤에 −0.379 rad이다. 힘이 pole 아래쪽의 pivot을 끌고 가므로 pole은 힘과 반대 방향으로 기운다. g의 Laplace transform은 transfer
                function <M x="C(sI - A)^{-1}B"/>이며, 그 pole은 A의 eigenvalue이다.
            </p>}/>

            <h2>Zero-Order Hold</h2>
            <T en={<p>
                A digital controller measures the state at the instants kh and holds the input constant until the next one. In this case the integral can be evaluated once and for all. The result is not an approximation:
            </p>} ko={<p>
                디지털 제어기는 시각 kh마다 상태를 측정하고, 다음 시각까지 입력을 일정하게 유지한다. 이때는 적분을 한 번만 계산해 두면 된다. 결과는 근사가 아니다.
            </p>}/>
            <Theorem title={t("exact discretisation", "정확한 discretization")}>
                <T en={<p>If u(t) = u<sub>k</sub> for kh ≤ t &lt; (k + 1)h, the states x<sub>k</sub> = x(kh) satisfy exactly</p>} ko={<p>kh ≤ t &lt; (k + 1)h에서 u(t) = u<sub>k</sub>이면 x<sub>k</sub> = x(kh)는 다음 식을 정확히 만족한다.</p>}/>
                <Equation x="\begin{gathered} x_{k+1} = A_d x_k + B_d u_k, \qquad A_d = e^{Ah}, \quad B_d = \int_0^h e^{A\sigma} d\sigma \, B, \\ \exp\!\left( \begin{bmatrix} A & B \\ 0 & 0 \end{bmatrix} h \right) = \begin{bmatrix} A_d & B_d \\ 0 & I \end{bmatrix} \end{gathered}" terms={[
                    ["h", t("sampling period", "sampling period")], ["A_d, B_d", t("matrices of the discrete-time system", "discrete-time system의 행렬")], ["\\sigma", t("remaining time h − τ in the interval", "구간에서 남은 시간 h − τ")],
                    ["u_k", t("input held during step k", "step k 동안 유지하는 입력")], ["0, I", t("zero and identity matrices of matching size", "크기가 맞는 영행렬과 단위 행렬")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The first line is the variation of constants on an interval of length h with constant u, after the substitution σ = h − τ. For the second line (Van Loan, 1978) regard the held input as an additional state with{" "}
                    <M x="\dot u = 0"/>. The extended system has the matrix on the left, so its exponential maps (x<sub>k</sub>, u<sub>k</sub>) to (x<sub>k+1</sub>, u<sub>k</sub>). By the first line this map is the matrix on the right. ∎
                </p>} ko={<p>
                    첫 줄은 길이 h인 구간에서 u가 상수일 때의 variation of constants에 σ = h − τ를 대입한 것이다. 둘째 줄(Van Loan, 1978)에서는 유지되는 입력을 <M x="\dot u = 0"/>인 상태로 추가한다. 확장한 시스템의 행렬은 좌변의 block 행렬이므로, 그
                    exponential은 (x<sub>k</sub>, u<sub>k</sub>)를 (x<sub>k+1</sub>, u<sub>k</sub>)로 옮긴다. 첫 줄에 의해 이 변환은 우변의 행렬과 같다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                If A is invertible, integrating the series gives <M x="B_d = A^{-1}(A_d - I)B"/>. The block form also covers singular matrices such as that of the cart-pole. The eigenvalues of <M x="A_d"/> are{" "}
                <M x="e^{\lambda_i h}"/> with the same eigenvectors. For h = 0.05 s the unstable mode of the cart-pole is multiplied by 1.248 in every step.
            </p>} ko={<p>
                A가 역행렬을 가지면 급수를 적분하여 <M x="B_d = A^{-1}(A_d - I)B"/>로 쓸 수 있다. Block 형태는 cart-pole처럼 A가 singular일 때도 쓸 수 있다. <M x="A_d"/>의 eigenvalue는 <M x="e^{\lambda_i h}"/>이고 eigenvector는 A와 같다. h = 0.05 s이면
                cart-pole의 unstable mode는 step마다 1.248배가 된다.
            </p>}/>
            <Example title={t("double integrator", "double integrator")}>
                <T en={<p>
                    For <M x="\ddot x = u"/> the block matrix is <M x="N = \begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{bmatrix}"/> with <M x="N^3 = 0"/>, so <M x="e^{Nh} = I + Nh + \tfrac12 N^2 h^2"/>. The first two rows are{" "}
                    <M x="(1, h, h^2/2)"/> and <M x="(0, 1, h)"/>. This gives <M x="p^+ = p + hv + \tfrac12 h^2 u"/> and <M x="v^+ = v + hu"/>, the familiar equations for constant acceleration. The explicit Euler method lacks the term h²u/2.
                </p>} ko={<p>
                    <M x="\ddot x = u"/>의 block 행렬은 <M x="N = \begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{bmatrix}"/>이고 <M x="N^3 = 0"/>이므로 <M x="e^{Nh} = I + Nh + \tfrac12 N^2 h^2"/>이다. 처음 두 행은{" "}
                    <M x="(1, h, h^2/2)"/>, <M x="(0, 1, h)"/>이다. 따라서 <M x="p^+ = p + hv + \tfrac12 h^2 u"/>, <M x="v^+ = v + hu"/>이며, 이는 가속도가 일정할 때의 식이다. Explicit Euler에는 h²u/2 항이 없다.
                </p>}/>
            </Example>

            <h2>{t("Euler and Runge–Kutta Methods", "Euler method와 Runge–Kutta method")}</h2>
            <T en={<p>
                Nonlinear models are integrated numerically. Applied to a linear system, such a method also produces matrices, and the comparison with the exact ones shows its error. Let F be the block matrix of the theorem.
            </p>} ko={<p>
                비선형 모델은 수치적으로 적분한다. 같은 방법을 선형 시스템에 쓰면 역시 행렬을 얻으므로, 정확한 행렬과 비교하여 오차를 알 수 있다. F를 위 정리의 block 행렬이라고 하자.
            </p>}/>
            <Theorem>
                <T en={<p>
                    With a held input, one step of the explicit Euler method multiplies the extended state by <M x="R_1(hF)"/>, and one step of the classical fourth-order Runge–Kutta method (RK4) by <M x="R_4(hF)"/>, where
                </p>} ko={<p>
                    입력을 유지할 때 explicit Euler의 한 step은 확장한 상태에 <M x="R_1(hF)"/>를, classical fourth-order Runge–Kutta method(RK4)의 한 step은 <M x="R_4(hF)"/>를 곱하는 것과 같다.
                </p>}/>
                <Equation x="R_1(z) = 1 + z, \qquad R_4(z) = 1 + z + \frac{z^2}{2} + \frac{z^3}{6} + \frac{z^4}{24}" terms={[
                    ["R_1, R_4", t("new terms: the exponential series cut off after the first and fourth power", "새로 추가된 항. Exponential 급수를 1차와 4차에서 자른 다항식")], ["z", t("argument, hλ for a mode with the eigenvalue λ", "변수. Eigenvalue가 λ인 mode에서는 hλ이다")],
                    ["F", t("block matrix [A B; 0 0]", "block 행렬 [A B; 0 0]")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Euler&apos;s step is <M x="s + hFs"/> for the extended state s. For RK4 the slopes are <M x="k_1 = Fs"/>, <M x="k_2 = Fs + \tfrac h2 F^2 s"/>,{" "}
                    <M x="k_3 = Fs + \tfrac h2 F^2 s + \tfrac{h^2}{4} F^3 s"/> and <M x="k_4 = Fs + h F^2 s + \tfrac{h^2}{2} F^3 s + \tfrac{h^3}{4} F^4 s"/>. Hence{" "}
                    <M x="\tfrac h6 (k_1 + 2k_2 + 2k_3 + k_4) = hFs + \tfrac{h^2}{2} F^2 s + \tfrac{h^3}{6} F^3 s + \tfrac{h^4}{24} F^4 s"/>. ∎
                </p>} ko={<p>
                    확장한 상태를 s라고 하면 Euler의 한 step은 <M x="s + hFs"/>이다. RK4의 기울기는 <M x="k_1 = Fs"/>, <M x="k_2 = Fs + \tfrac h2 F^2 s"/>, <M x="k_3 = Fs + \tfrac h2 F^2 s + \tfrac{h^2}{4} F^3 s"/>,{" "}
                    <M x="k_4 = Fs + h F^2 s + \tfrac{h^2}{2} F^3 s + \tfrac{h^3}{4} F^4 s"/>이다. 따라서{" "}
                    <M x="\tfrac h6 (k_1 + 2k_2 + 2k_3 + k_4) = hFs + \tfrac{h^2}{2} F^2 s + \tfrac{h^3}{6} F^3 s + \tfrac{h^4}{24} F^4 s"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For a mode with eigenvalue λ the exact factor <M x="e^{h\lambda}"/> is replaced by <M x="R(h\lambda)"/>. The error of one step is about <M x="|h\lambda|^2/2"/> for Euler and <M x="|h\lambda|^5/120"/> for RK4. Over a fixed time
                there are T/h steps, so the total error is proportional to h and h⁴. Beyond accuracy, the factor also decides whether the numerical solution stays bounded:
            </p>} ko={<p>
                Eigenvalue가 λ인 mode에서는 정확한 배수 <M x="e^{h\lambda}"/>가 <M x="R(h\lambda)"/>로 바뀐다. 한 step의 오차는 Euler에서 약 <M x="|h\lambda|^2/2"/>, RK4에서 약 <M x="|h\lambda|^5/120"/>이다. 정해진 시간 T에는 T/h개의 step이
                있으므로 전체 오차는 각각 h와 h⁴에 비례한다. 이 배수는 정확도뿐 아니라 수치해가 유계인지도 결정한다.
            </p>}/>
            <ul>
                <T en={<>
                    <li><b>Undamped oscillation, λ = jω.</b> Euler multiplies the amplitude by <M x="|1 + jh\omega| = \sqrt{1 + h^2\omega^2} > 1"/> for every h, so a pendulum gains energy. For RK4{" "}
                        <M x="|R_4(jy)|^2 = 1 - y^6/72 + y^8/576"/>, which is at most 1 for y ≤ 2√2. The hanging pole therefore requires h ≤ 2.828/4.429 = 0.639 s, and it loses amplitude below this limit.</li>
                    <li><b>Decaying mode, λ &lt; 0.</b> Euler remains stable for h|λ| &lt; 2 and RK4 for h|λ| &lt; 2.785. The fastest mode, for example an electrical time constant of a motor, thus limits the step even after it has decayed.</li>
                </>} ko={<>
                    <li><b>감쇠가 없는 진동, λ = jω.</b> Euler에서는 모든 h에서 진폭이 <M x="|1 + jh\omega| = \sqrt{1 + h^2\omega^2} > 1"/>배가 되므로 pendulum의 에너지가 늘어난다. RK4에서는 <M x="|R_4(jy)|^2 = 1 - y^6/72 + y^8/576"/>이고 y ≤ 2√2이면
                        1 이하이다. 따라서 hanging pole에는 h ≤ 2.828/4.429 = 0.639 s가 필요하며, 이보다 작은 h에서는 진폭이 조금씩 줄어든다.</li>
                    <li><b>감쇠하는 mode, λ &lt; 0.</b> Euler는 h|λ| &lt; 2, RK4는 h|λ| &lt; 2.785일 때 안정하다. 따라서 모터의 전기적 시정수처럼 가장 빠른 mode가, 이미 사라진 뒤에도 step의 크기를 제한한다.</li>
                </>}/>
            </ul>
            <T en={<p>
                Implicit methods avoid the second restriction. The backward Euler method uses <M x="(I - hA)^{-1}"/> with the factor 1/(1 − hλ), whose magnitude is below 1 for every λ with a negative real part. The trapezoidal rule, called
                Tustin&apos;s method in control, uses <M x="(1 + h\lambda/2)/(1 - h\lambda/2)"/>. It maps the left half-plane onto the unit disc and keeps the amplitude of an undamped oscillation, but changes its frequency.
            </p>} ko={<p>
                Implicit method에는 둘째 제한이 없다. Backward Euler는 <M x="(I - hA)^{-1}"/>를 쓰고 배수는 1/(1 − hλ)이다. λ의 실수부가 음수이면 이 값의 크기는 항상 1보다 작다. 제어에서 Tustin&apos;s method라고 부르는 trapezoidal rule의 배수는{" "}
                <M x="(1 + h\lambda/2)/(1 - h\lambda/2)"/>이다. 왼쪽 반평면을 단위원 내부로 옮기고 감쇠가 없는 진동의 진폭을 유지하지만 주파수는 달라진다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Factor per step of h = 0.1 s for the modes of the cart-pole", "표 1. h = 0.1 s인 한 step에서 cart-pole의 mode에 곱해지는 값의 크기")}</caption>
                <thead><tr><th>{t("method", "방법")}</th><th>λ = 4.429</th><th>λ = −4.429</th><th>λ = ±4.429j</th></tr></thead>
                <tbody>
                    <tr><th>{t("exact", "정확한 값")}</th><td>1.5573</td><td>0.6421</td><td>1.0000</td></tr>
                    <tr><th>explicit Euler</th><td>1.4429</td><td>0.5571</td><td>1.0937</td></tr>
                    <tr><th>RK4</th><td>1.5571</td><td>0.6423</td><td>0.9999</td></tr>
                    <tr><th>backward Euler</th><td>1.7952</td><td>0.6930</td><td>0.9143</td></tr>
                    <tr><th>Tustin</th><td>1.5690</td><td>0.6374</td><td>1.0000</td></tr>
                </tbody>
            </table>

            <h2>{t("Computing the Matrix Exponential", "Matrix exponential의 계산")}</h2>
            <T en={<p>
                Summing the definition directly is unreliable (Moler and Van Loan, 2003). For M = −20 the terms alternate in sign and grow up to 20²⁰/20! = 4.3 × 10⁷ before they decrease. Their rounding errors of about 10⁻⁹ exceed the result{" "}
                <M x="e^{-20} = 2.06 \times 10^{-9}"/>, and the computed sum is 5.62 × 10⁻⁹. The terms are harmless when the norm is small. The scaling and squaring method therefore uses{" "}
                <M x="e^M = (e^{M/2^s})^{2^s}"/>.
            </p>} ko={<p>
                정의의 급수를 그대로 더하는 방법은 믿을 수 없다(Moler와 Van Loan, 2003). M = −20이면 항의 부호가 번갈아 바뀌고, 크기는 20²⁰/20! = 4.3 × 10⁷까지 커졌다가 줄어든다. 약 10⁻⁹인 반올림 오차가 참값{" "}
                <M x="e^{-20} = 2.06 \times 10^{-9}"/>에 비해 커서, 계산한 합은 5.62 × 10⁻⁹이 된다. Norm이 작으면 이런 문제가 없다. 그래서 scaling and squaring method에서는 <M x="e^M = (e^{M/2^s})^{2^s}"/>을 쓴다.
            </p>}/>
            <Algorithm code={`def expm(M):
    s = smallest integer >= 0 with |M| / 2^s <= 1/2     # 1
    E = I + X + X^2/2! + ... + X^13/13!,  X = M / 2^s   # 2
    repeat s times: E = E E                             # 3
    return E

def discretise(A, B, h):
    E = expm([[A, B], [0, 0]] h)                        # 4
    return E[:n, :n], E[:n, n:]`} steps={[
                {en: "The norm is the largest absolute row sum. The implementation derives s from the logarithm of the norm, which for a power of two gives one squaring more than necessary at most.", ko: "Norm으로는 각 행의 절댓값 합 가운데 최댓값을 쓴다. 구현에서는 norm의 로그로 s를 구하며, 필요한 것보다 최대 한 번 더 제곱할 수 있다."},
                {en: <>The omitted terms sum to less than <M x="\tfrac{0.5^{14}}{14!} \cdot \tfrac{1}{1 - 0.5/15} \approx 7 \times 10^{-16}"/>. Common libraries use a Padé approximation, which needs fewer products.</>,
                    ko: <>생략한 항의 합은 <M x="\tfrac{0.5^{14}}{14!} \cdot \tfrac{1}{1 - 0.5/15} \approx 7 \times 10^{-16}"/>보다 작다. 일반적인 library는 행렬 곱셈이 더 적게 드는 Padé approximation을 쓴다.</>},
                {en: "Each squaring can double the relative error, so s should not be larger than necessary. The cost is 13 + s matrix products, O(n³) each.", ko: "제곱할 때마다 상대 오차가 두 배까지 커질 수 있으므로 s를 필요 이상으로 크게 하지 않는다. 계산량은 행렬 곱셈 13 + s번이고, 한 번에 O(n³)이다."},
                {en: "One exponential of size n + m yields both matrices. For a fixed plant this is done once, before the control loop starts.", ko: "크기가 n + m인 exponential 하나로 두 행렬을 모두 얻는다. Plant가 바뀌지 않으면 control loop를 시작하기 전에 한 번만 계산한다."},
            ]}/>
            <table>
                <caption>{t("Table 2. Largest error of the exponential of a rotation by t, where the exact matrix consists of cos t and ± sin t", "표 2. 각도 t인 회전의 exponential에서 최대 오차. 정확한 행렬의 성분은 cos t와 ± sin t이다")}</caption>
                <thead><tr><th>t (rad)</th><th>{t("largest term of the series", "급수에서 가장 큰 항")}</th><th>{t("series, 170 terms", "급수 170항")}</th><th>scaling and squaring</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>1</td><td>1.1 × 10⁻¹⁶</td><td>1.2 × 10⁻¹⁵</td></tr>
                    <tr><th>10</th><td>2.8 × 10³</td><td>2.8 × 10⁻¹³</td><td>2.7 × 10⁻¹⁵</td></tr>
                    <tr><th>20</th><td>4.3 × 10⁷</td><td>6.9 × 10⁻⁹</td><td>5.6 × 10⁻¹⁵</td></tr>
                    <tr><th>30</th><td>7.8 × 10¹¹</td><td>1.8 × 10⁻⁴</td><td>1.6 × 10⁻¹⁴</td></tr>
                    <tr><th>40</th><td>1.5 × 10¹⁶</td><td>2.9</td><td>1.1 × 10⁻¹⁴</td></tr>
                </tbody>
            </table>

            <h2>{t("Demo", "데모")}</h2>
            <DemoBoundary><ModesLab/></DemoBoundary>
            <T en={<p>
                In the hanging position with h = 0.1 s the Euler solution gains 9% of amplitude per step and leaves the range after about 2.1 s. RK4 differs from the exact solution at the instants kh by about 0.01 rad after 2 s with h = 0.2 s, and its amplitude grows for h above 0.639 s. In the upright
                position the mode with λ = −4.43 shows an error of another kind: for h above 0.226 s the Euler factor 1 − 4.43h is negative, and the pole swings from one side to the other, which the plant does not do. The drift with λ = 0 is
                reproduced exactly by all methods.
            </p>} ko={<p>
                Hanging 상태에서 h = 0.1 s이면 Euler의 진폭은 step마다 9%씩 커져 약 2.1초 뒤에 표시 범위를 벗어난다. RK4는 h = 0.2 s일 때 시각 kh에서 정확한 해와의 차이가 2초 뒤에 약 0.01 rad이고, h가 0.639 s를 넘으면 진폭이 커진다. Upright 상태에서 λ = −4.43인 mode에는 다른 종류의 오차가
                나타난다. h가 0.226 s보다 크면 Euler의 배수 1 − 4.43h가 음수가 되어 pole이 좌우로 번갈아 움직이는데, 실제 plant에서는 일어나지 않는 운동이다. λ = 0인 mode는 모든 방법에서 정확히 계산된다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <T en={<p>
                Table 3 starts the linearised hanging cart-pole at 0.2 rad at rest, without input, and compares the angle after 2 s with the exact value. The second number in each cell is the largest eigenvalue magnitude of the discrete-time matrix.
            </p>} ko={<p>
                표 3은 선형화한 hanging cart-pole을 정지 상태의 0.2 rad에서 입력 없이 움직이고, 2초 뒤의 각도를 정확한 값과 비교한 것이다. 각 칸의 둘째 수는 discrete-time 행렬에서 eigenvalue의 최대 크기이다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Error of the angle after 2 s in rad, and spectral radius", "표 3. 2초 뒤 각도의 오차(rad)와 spectral radius")}</caption>
                <thead><tr><th>h (s)</th><th>explicit Euler</th><th>RK4</th><th>zero-order hold</th></tr></thead>
                <tbody>
                    <tr><th>0.01</th><td>0.036, 1.0010</td><td>3.2 × 10⁻⁸, 1.0000</td><td>6 × 10⁻¹⁶, 1</td></tr>
                    <tr><th>0.05</th><td>0.23, 1.0242</td><td>2.4 × 10⁻⁵, 1.0000</td><td>2 × 10⁻¹⁵, 1</td></tr>
                    <tr><th>0.1</th><td>0.39, 1.0937</td><td>4.6 × 10⁻⁴, 1.0000</td><td>2 × 10⁻¹⁵, 1</td></tr>
                    <tr><th>0.2</th><td>2.2, 1.3360</td><td>8.6 × 10⁻³, 1.0000</td><td>2 × 10⁻¹⁵, 1</td></tr>
                    <tr><th>0.4</th><td>3.9, 2.0345</td><td>0.094, 1.0000</td><td>2 × 10⁻¹⁵, 1</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Doubling h from 0.05 to 0.1 s multiplies the RK4 error by 19, close to the predicted 16. The spectral radius 1.0000 of RK4 belongs to the cart, whose eigenvalue 0 is mapped to exactly 1. The Euler error does not follow h, because the
                amplification dominates. The exact discretisation has no error that depends on h.
            </p>} ko={<p>
                h를 0.05에서 0.1 s로 두 배로 하면 RK4의 오차는 19배가 되며, 예측한 16배에 가깝다. RK4의 spectral radius 1.0000은 카트에 해당하는 값이다. 카트의 eigenvalue 0은 정확히 1로 옮겨진다. Euler에서는 진폭의 증폭이 지배적이어서 오차가 h에 비례하지 않는다. 정확한
                discretization에는 h에 따라 달라지는 오차가 없다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                <b>Linearisation.</b> The exponential is exact for the linear model only. Table 4 compares it with the nonlinear cart-pole, integrated with RK4 at 0.01 s, for a start at rest and without input.
            </p>} ko={<p>
                <b>선형화.</b> Exponential은 선형 모델에서만 정확하다. 표 4는 정지 상태에서 입력 없이 시작한 선형 모델을, RK4로 0.01초마다 적분한 비선형 cart-pole과 비교한 것이다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Largest difference of the angle within 1 s in rad", "표 4. 1초 동안 각도 차이의 최댓값(rad)")}</caption>
                <thead><tr><th>{t("start angle (rad)", "시작 각도(rad)")}</th><th>hanging</th><th>upright</th></tr></thead>
                <tbody>
                    <tr><th>0.05</th><td>0.0001</td><td>0.32</td></tr><tr><th>0.2</th><td>0.0039</td><td>4.2</td></tr>
                    <tr><th>0.5</th><td>0.059</td><td>15.7</td></tr><tr><th>1.0</th><td>0.39</td><td>36.7</td></tr>
                </tbody>
            </table>
            <T en={<><p>
                Around the hanging position the state stays near the equilibrium point, and the model remains useful for a long time. Around the upright position the linear angle grows without limit, whereas the real pole falls through a bounded range. The
                linear model describes the start of the fall, and it is valid for longer only if a controller keeps the state small.
            </p><p>
                <b>Sampling period.</b> An exact discrete-time model does not mean that every h is suitable. For the hanging pole and h = π/4.429 = 0.709 s, half the period of the oscillation, <M x="A_d = -I"/> for (θ, ω). Then{" "}
                <M x="A_d B_d = -B_d"/>, and the inputs at all instants act along the same direction. The sampled system is not <Link to={to("/algo/controllability")}>controllable</Link>, although the continuous-time system is. In addition, the controller does not react
                between the samples. For the cart-pole of this site, sampled at 0.05 s, h|λ| of the fastest mode is 0.22 and thus well below 1.
            </p><p>
                <b>Held input.</b> The formula for <M x="B_d"/> assumes a constant input. A disturbance that changes within the interval, a delay or an actuator with its own dynamics requires additional states.
            </p></>} ko={<><p>
                Hanging 상태에서는 상태가 equilibrium point 근처에 머물므로 선형 모델이 오랫동안 유효하다. Upright 상태에서는 선형 모델의 각도가 끝없이 커지지만 실제 pole의 각도는 제한된 범위에서 움직인다. 선형 모델은 넘어지기 시작하는 구간만 설명하며, 제어기가 상태를
                작게 유지할 때만 더 오래 유효하다.
            </p><p>
                <b>Sampling period.</b> Discrete-time 모델이 정확하다고 해서 모든 h가 알맞은 것은 아니다. Hanging pole에서 h를 진동 주기의 절반인 π/4.429 = 0.709 s로 정하면 (θ, ω)에 대해 <M x="A_d = -I"/>이다. 이때 <M x="A_d B_d = -B_d"/>이므로 모든
                시각의 입력이 같은 방향으로만 작용한다. Continuous-time system은 <Link to={to("/algo/controllability")}>controllable</Link>하지만 sampling한 시스템은 그렇지 않다. 또한 제어기는 sample 사이에 반응하지 못한다. 이 사이트의 cart-pole에서는
                h = 0.05 s일 때 가장 빠른 mode의 h|λ|가 0.22로 1보다 충분히 작다.
            </p><p>
                <b>유지되는 입력.</b> <M x="B_d"/>의 식에서는 입력이 일정하다고 가정했다. 구간 안에서 변하는 disturbance, delay, 자체 dynamics가 있는 actuator를 다루려면 상태를 추가해야 한다.
            </p></>}/>

            <h2>{t("Implementation", "구현")}</h2>
            <Source files={[{path: "python/copt/control/linear.py", code: python}, {path: "document/src/engine/linear.ts", code: typescript}]}/>
            <References works={["murray", "franklin", "moler", "vanloan", "linear"]}/>
        </>
    )
}

export default LinearSystems
