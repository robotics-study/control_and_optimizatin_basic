import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import RecedingLab from "../views/RecedingLab"
import python from "../../../python/copt/control/nonlinear_mpc.py?raw"
import typescript from "../engine/nonlinearMpc.ts?raw"

const NAVIGATION = "https://robotics-study.github.io/navigation_basic/algo/mpc"

const NonlinearMpc = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The <Link to={to("/algo/mpc")}>MPC</Link> page linearizes the plant at the target, so that every sample is one convex QP. This model is wrong far from the target. Nonlinear MPC keeps the nonlinear dynamics in the prediction. Every sample is then a nonlinear program, which has to be solved within the sampling period. This page
                derives the Gauss-Newton SQP method for this program and the real-time iteration (Diehl, Bock and Schlöder 2005), which solves a single QP per sample. It bounds the error of this scheme and examines which parts of the stability proof of MPC remain valid. The example is the swing-up of a cart-pole that is pushed on the way.
            </p>} ko={<p>
                <Link to={to("/algo/mpc")}>MPC</Link> 페이지에서는 plant를 목표에서 선형화하므로 sample마다 convex QP 하나를 푼다. 이 모델은 목표에서 먼 곳에서는 맞지 않는다. Nonlinear MPC는 예측에 비선형 dynamics를 그대로 쓴다. 그러면 sample마다 nonlinear program을 sampling period 안에 풀어야 한다. 이 페이지에서는 이 문제에 대한
                Gauss-Newton SQP와, sample마다 QP를 하나만 푸는 real-time iteration(Diehl, Bock and Schlöder 2005)을 유도한다. 이 방식의 오차를 bound하고, MPC의 안정성 증명 가운데 어떤 부분이 유지되는지 살펴본다. 예제는 도중에 밀리는 cart-pole의 swing-up이다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <T en={<p>
                At every sampling instant the state <M x="\hat x"/> is measured and the following program is solved. Its first input <M x="u_0"/> is applied until the next instant.
            </p>} ko={<p>
                Sampling instant마다 상태 <M x="\hat x"/>를 측정하고 다음 문제를 푼다. 첫 입력 <M x="u_0"/>를 다음 instant까지 적용한다.
            </p>}/>
            <Equation x="\begin{aligned} \mathcal{P}(\hat x): \quad \min_{x, u} \;\; & \sum_{k=0}^{N-1} \tfrac{h}{2}\big(x_k^\top Q x_k + u_k^\top R u_k\big) + \tfrac12 x_N^\top P x_N \\ \text{s.t.} \;\; & x_0 = \hat x, \quad x_{k+1} = \Phi(x_k, u_k), \\ & |u_k| \le u_{\max}, \quad |p_k| \le p_{\max} \end{aligned}" terms={[
                ["\\mathcal{P}(\\hat x)", t("new term: program of one sample, with the measured state as parameter", "새로 추가된 항. 한 sample의 문제. 측정한 상태가 parameter이다")], ["x_k, u_k", t("predicted state and input, k steps ahead", "k step 뒤의 예측 상태와 입력")], ["h, N", t("sampling period and horizon length", "sampling period와 horizon의 길이")],
                ["\\Phi", t("new term: numerical integration of the dynamics over one sampling period with constant input", "새로 추가된 항. 입력을 상수로 두고 dynamics를 한 sampling period 동안 수치 적분한 함수")], ["Q, R", t("weights of state and input", "상태와 입력의 가중치")],
                ["P", t("terminal cost, the Riccati matrix of the plant linearized at the target", "terminal cost. 목표에서 선형화한 plant의 Riccati 행렬")], ["u_{\\max}, p_{\\max}", t("limits of the force and of the track", "힘과 track의 제한")],
            ]}/>
            <T en={<p>
                This is the multiple shooting program of the page on <Link to={to("/algo/direct-transcription")}>direct transcription</Link>, with the same soft track limit. In the example h = 0.05 s, Q = diag(5, 10, 0.5, 0.5), R = 0.05, u<sub>max</sub> = 20 N and p<sub>max</sub> = 0.8 m. The <a href={NAVIGATION} target="_blank" rel="noopener noreferrer">MPC page of the navigation site</a> applies
                the same principle to a mobile robot among obstacles and optimizes over the inputs only.
            </p>} ko={<p>
                이는 <Link to={to("/algo/direct-transcription")}>direct transcription</Link> 페이지의 multiple shooting 문제이며, track의 제한도 같은 방식의 soft constraint로 둔다. 예제에서는 h = 0.05 s, Q = diag(5, 10, 0.5, 0.5), R = 0.05, u<sub>max</sub> = 20 N, p<sub>max</sub> = 0.8 m이다. <a href={NAVIGATION} target="_blank" rel="noopener noreferrer">Navigation 사이트의 MPC 페이지</a>에서는
                같은 원리를 장애물 사이의 이동 로봇에 적용하며, 입력만 최적화한다.
            </p>}/>

            <h2>{t("Discretization", "이산화")}</h2>
            <T en={<p>
                The exact discretization by the matrix exponential, used for a linear plant, is not available. Φ is one step of the fourth-order Runge-Kutta method. If the length of the shooting intervals equals the sampling period, the input that is constant on the first interval is exactly the input that the plant receives. Longer intervals later in the horizon would reduce the number of unknowns, but shifting the plan by one sample would then require interpolation.
            </p>} ko={<p>
                선형 plant에 쓰는 matrix exponential로는 정확히 이산화할 수 없다. Φ는 4차 Runge-Kutta method 한 step이다. Shooting 구간의 길이를 sampling period와 같게 두면, 첫 구간의 상수 입력이 plant에 실제로 가해지는 입력과 정확히 같다. Horizon 뒤쪽의 구간을 길게 하면 미지수가 줄지만, 계획을 한 sample 옮길 때 보간해야 한다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest error of one integration step at the states and inputs of a swing-up plan (N = 40), compared with 20 steps of a twentieth of the length. Order: log₂ of the ratio to the previous row.", "표 1. Swing-up 계획(N = 40)의 상태와 입력에서 적분 한 step의 최대 오차. 길이를 1/20로 줄인 20 step과 비교했다. 차수는 앞 행과의 비에 log₂를 취한 값이다.")}</caption>
                <thead><tr><th>h (s)</th><th>Runge-Kutta 4</th><th>{t("order", "차수")}</th><th>explicit Euler</th><th>{t("order", "차수")}</th></tr></thead>
                <tbody>
                    <tr><th>0.1</th><td>7.2 · 10⁻³</td><td>–</td><td>1.4</td><td>–</td></tr>
                    <tr><th>0.05</th><td>2.6 · 10⁻⁴</td><td>4.80</td><td>0.34</td><td>2.03</td></tr>
                    <tr><th>0.025</th><td>1.1 · 10⁻⁵</td><td>4.57</td><td>0.089</td><td>1.95</td></tr>
                </tbody>
            </table>
            <T en={<p>
                At h = 0.05 s the Euler method errs by up to 0.34 rad/s in the angular velocity in one step. The error of the Runge-Kutta step is three orders of magnitude smaller at four evaluations of f instead of one.
            </p>} ko={<p>
                h = 0.05 s에서 Euler method는 한 step에 각속도에서 최대 0.34 rad/s의 오차를 낸다. Runge-Kutta step은 f를 한 번이 아니라 네 번 계산하는 대신 오차가 천분의 일 정도이다.
            </p>}/>

            <h2>Gauss-Newton SQP</h2>
            <T en={<p>
                <Link to={to("/algo/sqp")}>SQP</Link> replaces the program by a QP at the current plan <M x="(\bar x, \bar u)"/>. The cost is a sum of squares, so its Hessian is known without second derivatives. The Hessian of the Lagrangian contains the additional terms <M x="\sum_k \nabla^2 (y_k^\top \Phi)"/>. The Gauss-Newton method omits them, as on the page on{" "}
                <Link to={to("/algo/ilqr")}>iLQR</Link>. The matrix is then positive semidefinite and independent of the multipliers.
            </p>} ko={<p>
                <Link to={to("/algo/sqp")}>SQP</Link>는 현재 계획 <M x="(\bar x, \bar u)"/>에서 문제를 QP로 바꾼다. 비용이 제곱의 합이므로 2차 미분 없이 Hessian을 알 수 있다. Lagrangian의 Hessian에는 <M x="\sum_k \nabla^2 (y_k^\top \Phi)"/> 항이 더 있는데, Gauss-Newton method는 <Link to={to("/algo/ilqr")}>iLQR</Link> 페이지에서처럼 이를 생략한다. 그러면
                행렬이 positive semidefinite이고 multiplier에 의존하지 않는다.
            </p>}/>
            <Equation x="\begin{aligned} \min_{\delta x, \delta u} \;\; & \sum_{k=0}^{N-1} \tfrac{h}{2}\big( \lVert \bar x_k + \delta x_k \rVert_Q^2 + \lVert \bar u_k + \delta u_k \rVert_R^2 \big) + \tfrac12 \lVert \bar x_N + \delta x_N \rVert_P^2 \\ \text{s.t.} \;\; & \delta x_0 = \hat x - \bar x_0, \\ & \delta x_{k+1} = A_k\,\delta x_k + B_k\,\delta u_k + \zeta_k, \\ & |\bar u_k + \delta u_k| \le u_{\max}, \quad |\bar p_k + \delta p_k| \le p_{\max} \end{aligned}" terms={[
                ["\\delta x_k, \\delta u_k", t("new term: change of the plan, the unknowns of the QP", "새로 추가된 항. 계획의 변화량. QP의 미지수이다")], ["\\bar x_k, \\bar u_k", t("current plan", "현재 계획")],
                ["A_k, B_k", <T en={<>Jacobians of Φ at <M x="(\bar x_k, \bar u_k)"/></>} ko={<><M x="(\bar x_k, \bar u_k)"/>에서 Φ의 Jacobian</>}/>], ["\\zeta_k", <T en={<>defect <M x="\Phi(\bar x_k, \bar u_k) - \bar x_{k+1}"/> of the current plan</>} ko={<>현재 계획의 defect <M x="\Phi(\bar x_k, \bar u_k) - \bar x_{k+1}"/></>}/>], ["\\lVert v \\rVert_Q^2", "vᵀQv"], ["\\hat x", t("measured state", "측정한 상태")], ["\\bar p_k, \\delta p_k", t("cart position in the plan and its change", "계획의 cart 위치와 그 변화량")],
            ]}/>
            <T en={<p>
                This is the QP of linear MPC with matrices that depend on k and with the defects as additional constants. It is solved by the interior-point method with the block elimination along the horizon, whose cost is linear in N. The following theorem describes the convergence. It treats the limits that are active as equations. Near a solution whose active limits have positive multipliers, the QP finds
                the right ones by itself (page on <Link to={to("/algo/sqp")}>SQP</Link>).
            </p>} ko={<p>
                이는 행렬이 k마다 다르고 defect가 상수항으로 추가된 linear MPC의 QP이다. Horizon을 따라 block elimination을 하는 interior-point method로 풀며, 계산량은 N에 비례한다. 수렴은 다음 정리로 설명된다. 정리에서는 active인 제한을 등식으로 다룬다. Active인 제한의 multiplier가 양수인 해의 근처에서는 QP가 active인 제한을 스스로 찾아낸다(<Link to={to("/algo/sqp")}>SQP</Link>{" "}
                페이지).
            </p>}/>
            <Theorem title={t("convergence of a Newton-type method", "Newton-type method의 수렴")}>
                <T en={<p>
                    Let v = (x, u, y) collect unknowns and multipliers, let F(v) = 0 be the KKT conditions with the solution v*, and let a step be <M x="v^+ = v - M(v)^{-1} F(v)"/>. If in a neighborhood of v*
                </p>} ko={<p>
                    v = (x, u, y)를 미지수와 multiplier를 모은 벡터, F(v) = 0을 KKT condition, v*를 그 해라고 하고, 한 step을 <M x="v^+ = v - M(v)^{-1} F(v)"/>라고 하자. v*의 근방에서 다음이 성립하면
                </p>}/>
                <Equation x="\begin{gathered} \lVert M(v)^{-1} \big( M(v) - F'(v) \big) \rVert \le \kappa, \quad \lVert M(v)^{-1} \big( F'(v) - F'(\tilde v) \big) \rVert \le \omega \lVert v - \tilde v \rVert \\ \Longrightarrow \quad \lVert v^+ - v^\star \rVert \le \Big( \kappa + \frac{\omega}{2} \lVert v - v^\star \rVert \Big) \lVert v - v^\star \rVert \end{gathered}" terms={[
                    ["M(v)", t("new term: KKT matrix used in the step, here with the Gauss-Newton matrix", "새로 추가된 항. step에 쓰는 KKT matrix. 여기서는 Gauss-Newton matrix가 들어 있다")], ["F'(v)", t("exact Jacobian of the KKT conditions", "KKT condition의 정확한 Jacobian")],
                    ["\\kappa", t("new term: bound for the error of the matrix, 0 for the exact Hessian", "새로 추가된 항. 행렬의 오차에 대한 bound. exact Hessian이면 0이다")], ["\\omega", t("new term: Lipschitz constant, a measure of the nonlinearity", "새로 추가된 항. Lipschitz constant. 비선형성의 크기를 나타낸다")],
                    ["v, \\tilde v", t("points of the neighborhood", "근방의 점")], ["v^\\star, v^+", t("solution and next iterate", "해와 다음 iterate")],
                ]}/>
                <T en={<p>For κ &lt; 1 the method converges locally, linearly with the factor κ. For κ = 0 it converges quadratically.</p>} ko={<p>κ &lt; 1이면 해 근처에서 수렴하며, 배율이 κ인 linear convergence이다. κ = 0이면 quadratic convergence이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let e = v − v*. Since F(v*) = 0, <M x="F(v) = \int_0^1 F'(v^\star + s e)\,e\,ds"/>. Therefore <M x="v^+ - v^\star = M^{-1}\big( M e - F(v) \big) = M^{-1}(M - F'(v))\,e + \int_0^1 M^{-1}\big( F'(v) - F'(v^\star + s e) \big) e\,ds"/>. The first term is at most κ‖e‖. The points in the second term have the distance (1 − s)‖e‖, so the
                    integral is at most <M x="\omega \lVert e \rVert^2 \int_0^1 (1 - s)\,ds = \tfrac{\omega}{2} \lVert e \rVert^2"/>. ∎
                </p>} ko={<p>
                    e = v − v*라고 하자. F(v*) = 0이므로 <M x="F(v) = \int_0^1 F'(v^\star + s e)\,e\,ds"/>이다. 따라서 <M x="v^+ - v^\star = M^{-1}\big( M e - F(v) \big) = M^{-1}(M - F'(v))\,e + \int_0^1 M^{-1}\big( F'(v) - F'(v^\star + s e) \big) e\,ds"/>이다. 첫째 항은 κ‖e‖ 이하이다. 둘째 항의 두 점 사이 거리는 (1 − s)‖e‖이므로
                    적분은 <M x="\omega \lVert e \rVert^2 \int_0^1 (1 - s)\,ds = \tfrac{\omega}{2} \lVert e \rVert^2"/> 이하이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For the Gauss-Newton matrix, M − F′ contains only the omitted terms <M x="\nabla^2(y_k^\top\Phi)"/>. κ is small if the dynamics are nearly linear or if the multipliers, which are the <Link to={to("/algo/direct-transcription")}>costates</Link>, are small. Near the target both hold.
            </p>} ko={<p>
                Gauss-Newton matrix에서 M − F′에는 생략한 항 <M x="\nabla^2(y_k^\top\Phi)"/>만 남는다. Dynamics가 거의 선형이거나 multiplier, 곧 <Link to={to("/algo/direct-transcription")}>costate</Link>가 작으면 κ가 작다. 목표 근처에서는 둘 다 성립한다.
            </p>}/>

            <h2>{t("Dependence on the Measured State", "측정한 상태에 대한 의존성")}</h2>
            <T en={<p>
                Consecutive samples differ in the parameter <M x="\hat x"/>. In the QP above this parameter appears only in the condition <M x="\delta x_0 = \hat x - \bar x_0"/>. The plan need not start at the measured state, because the QP closes this gap in one step. This formulation is called initial value embedding (Diehl, Bock and Schlöder 2005).
            </p>} ko={<p>
                연속한 두 sample은 parameter <M x="\hat x"/>가 다르다. 위의 QP에서 이 parameter는 <M x="\delta x_0 = \hat x - \bar x_0"/>에만 들어 있다. QP의 한 step으로 이 차이가 없어지므로, 계획이 측정한 상태에서 시작하지 않아도 된다. 이 정식화를 initial value embedding이라고 한다(Diehl, Bock and Schlöder 2005).
            </p>}/>
            <T en={<p>
                Suppose the plan solves the program for the state <M x="\bar x_0"/> and the state <M x="\bar x_0 + d"/> is measured. If the solution depends on the state with the Lipschitz constant L, the distance to the new solution is at most L‖d‖. By the theorem one QP leaves the error (κ + ωL‖d‖/2) L‖d‖. With the exact Hessian it is of second order in d, so the QP yields the first-order change of the solution, including changes of the active limits. With the
                Gauss-Newton matrix a part κL‖d‖ of first order remains.
            </p>} ko={<p>
                계획이 상태 <M x="\bar x_0"/>에 대한 문제의 해이고, 측정한 상태가 <M x="\bar x_0 + d"/>라고 하자. 해가 상태에 대해 Lipschitz constant L로 변하면 새로운 해까지의 거리는 L‖d‖ 이하이다. 정리에 따르면 QP를 한 번 푼 뒤의 오차는 (κ + ωL‖d‖/2) L‖d‖이다. Exact Hessian에서는 이 값이 d의 2차이므로, QP는 active인 제한이 바뀌는 것까지 포함하여 해의 1차 변화를
                구한다. Gauss-Newton matrix에서는 1차 오차 κL‖d‖가 남는다.
            </p>}/>
            <Example title={t("one step of a scalar plant", "1차 plant의 한 step")}>
                <T en={<p>
                    Let <M x="x_1 = x_0^2 + u"/> with the cost <M x="\tfrac12 u^2 + \tfrac12 x_1^2"/>. The exact solution is <M x="u^\star = -\tfrac12 \hat x^2"/>. The plan for <M x="\bar x_0 = 1"/> is <M x="\bar u = -0.5, \; \bar x_1 = 0.5"/>. With <M x="d = \hat x - 1"/> the linearized dynamics are <M x="x_1 = 1 + 2d + u"/>, and the QP gives <M x="u = -\tfrac12(1 + 2d)"/>. For{" "}
                    <M x="\hat x = 1.2"/> this is −0.70. The exact value is −0.72, and the old plan would apply −0.50. The error is <M x="\tfrac12 d^2 = 0.02"/>. With the limit |u| ≤ 0.6 the QP returns −0.6, which is the exact solution. A linear feedback computed at the old plan, where the limit was not active, would not know the limit.
                </p>} ko={<p>
                    <M x="x_1 = x_0^2 + u"/>이고 비용이 <M x="\tfrac12 u^2 + \tfrac12 x_1^2"/>이라고 하자. 정확한 해는 <M x="u^\star = -\tfrac12 \hat x^2"/>이다. <M x="\bar x_0 = 1"/>에 대한 계획은 <M x="\bar u = -0.5, \; \bar x_1 = 0.5"/>이다. <M x="d = \hat x - 1"/>로 쓰면 선형화한 dynamics는 <M x="x_1 = 1 + 2d + u"/>이고, QP의 해는 <M x="u = -\tfrac12(1 + 2d)"/>이다.{" "}
                    <M x="\hat x = 1.2"/>이면 −0.70이다. 정확한 값은 −0.72이고, 이전 계획의 입력은 −0.50이다. 오차는 <M x="\tfrac12 d^2 = 0.02"/>이다. 제한 |u| ≤ 0.6이 있으면 QP의 해는 −0.6이고, 이는 정확한 해와 같다. 제한이 active가 아닌 이전 계획에서 구한 linear feedback에는 이 제한이 반영되지 않는다.
                </p>}/>
            </Example>
            <table>
                <caption>{t("Table 2. Cart-pole, N = 30, no active track limit. The plan is solved for (0.1, 0.6, 0, 0), and the state changes by s (0.5, 1, −1, 2). Largest difference of the inputs from the solution for the new state, in N, after one QP.", "표 2. Cart-pole, N = 30, active인 track 제한 없음. 계획은 (0.1, 0.6, 0, 0)에 대한 해이고, 상태가 s (0.5, 1, −1, 2)만큼 변한다. QP를 한 번 푼 뒤의 입력과 새로운 상태에 대한 해의 최대 차이(N)이다.")}</caption>
                <thead><tr><th>s</th><th>{t("plan unchanged", "계획을 그대로 둠")}</th><th>Gauss-Newton</th><th>exact Hessian</th></tr></thead>
                <tbody>
                    <tr><th>0.1</th><td>13.7</td><td>4.15</td><td>2.18</td></tr>
                    <tr><th>0.05</th><td>7.48</td><td>1.60</td><td>0.468</td></tr>
                    <tr><th>0.025</th><td>3.45</td><td>0.651</td><td>0.108</td></tr>
                    <tr><th>0.0125</th><td>1.46</td><td>0.271</td><td>0.0239</td></tr>
                    <tr><th>0.00625</th><td>0.816</td><td>0.129</td><td>0.00482</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Halving s divides the error of the exact Hessian by 4 to 5. The error of the Gauss-Newton matrix is halved in the last row, where it is about a sixth of the change of the solution.
            </p>} ko={<p>
                s를 반으로 줄이면 exact Hessian의 오차는 1/4~1/5이 된다. Gauss-Newton matrix의 오차는 마지막 행에서 절반으로 줄며, 그때 오차는 해의 변화량의 1/6 정도이다.
            </p>}/>

            <h2>Real-Time Iteration</h2>
            <T en={<p>
                The real-time iteration solves exactly one QP per sample and applies its first input. The next sample continues from the new plan, whether it has converged or not. The work is divided into two phases, depending on whether it needs the measurement:
            </p>} ko={<p>
                Real-time iteration은 sample마다 QP를 정확히 하나 풀고 첫 입력을 적용한다. 다음 sample은 수렴 여부와 관계없이 새 계획에서 이어 간다. 계산은 측정값이 필요한지에 따라 두 단계로 나뉜다.
            </p>}/>
            <T en={<ul>
                <li><b>Preparation phase.</b> Before the measurement the plan is known. <M x="A_k, B_k, \zeta_k"/>, the gradients and the distances from the limits are computed.</li>
                <li><b>Feedback phase.</b> After the measurement only <M x="\hat x - \bar x_0"/> is inserted, the QP is solved and <M x="u_0 = \bar u_0 + \delta u_0"/> is sent.</li>
            </ul>} ko={<ul>
                <li><b>Preparation phase.</b> 측정하기 전에도 계획은 알고 있다. <M x="A_k, B_k, \zeta_k"/>, gradient, 제한까지의 거리를 미리 계산한다.</li>
                <li><b>Feedback phase.</b> 측정한 다음에는 <M x="\hat x - \bar x_0"/>만 넣어 QP를 풀고 <M x="u_0 = \bar u_0 + \delta u_0"/>를 보낸다.</li>
            </ul>}/>
            <T en={<p>
                Only the feedback phase delays the input. How the work divides depends on the QP solver. Diehl, Bock and Schlöder condense the QP to a small one in the inputs during the preparation, as on the <Link to={to("/algo/mpc")}>MPC</Link> page. Here the interior-point method has to factorize its matrix after the measurement, because the matrix depends on the limits that become active. For N = 30 the
                preparation takes 1.4 ms and the feedback 12.4 ms in the TypeScript implementation (median of 30, Node 24, on a machine with other load). The package acados implements the real-time iteration in C with structure-exploiting QP solvers for embedded computers (Verschueren et al. 2022).
            </p>} ko={<p>
                입력을 늦추는 것은 feedback phase뿐이다. 두 단계의 계산량은 QP solver에 따라 다르다. Diehl, Bock and Schlöder는 preparation phase에서 QP를 <Link to={to("/algo/mpc")}>MPC</Link> 페이지에서처럼 입력만의 작은 QP로 condensing한다. 여기서 쓰는 interior-point method는 행렬이 어떤 제한이 active가 되는지에 의존하므로 측정한 뒤에 factorization을 해야 한다. N = 30일 때 TypeScript 구현에서
                preparation은 1.4 ms, feedback은 12.4 ms가 걸린다(30회의 중앙값, Node 24, 다른 작업이 실행 중인 컴퓨터). acados는 구조를 활용하는 QP solver와 함께 real-time iteration을 C로 구현한 embedded용 package이다(Verschueren et al. 2022).
            </p>}/>

            <h3>{t("Warm Start by Shifting", "Shift를 이용한 warm start")}</h3>
            <T en={<p>
                Between two samples the plan is moved by one interval, and the controller <M x="u = -K x"/> that belongs to the terminal cost supplies the last input:
            </p>} ko={<p>
                두 sample 사이에 계획을 한 구간 옮기고, 마지막 입력은 terminal cost에 해당하는 제어기 <M x="u = -K x"/>로 정한다.
            </p>}/>
            <Equation x="\begin{aligned} \sigma(x, u) = \big( &(x_1, \dots, x_N, \Phi(x_N, u_N)),\; (u_1, \dots, u_{N-1}, u_N) \big), \\ &u_N = \operatorname{clip}(-K x_N,\, \pm u_{\max}) \end{aligned}" terms={[
                ["\\sigma", t("new term: shift of a plan by one sample", "새로 추가된 항. 계획을 한 sample 옮기는 연산")], ["K", t("LQR gain at the target", "목표에서의 LQR gain")], ["\\Phi", t("integration over one sampling period", "한 sampling period 동안의 적분")], ["x_k, u_k", t("previous plan", "이전 계획")], ["u_{\\max}", t("limit of the force", "힘의 제한")],
            ]}/>
            <T en={<p>
                Without disturbance the measured state is <M x="x_1"/> if the plan satisfied the dynamics on its first interval. The error of the scheme over many samples combines the shift and the convergence of the method.
            </p>} ko={<p>
                계획이 첫 구간에서 dynamics를 만족했고 disturbance가 없으면 측정한 상태는 <M x="x_1"/>이다. 여러 sample에 걸친 오차는 shift와 방법의 수렴을 합쳐서 구할 수 있다.
            </p>}/>
            <Theorem title={t("error of the real-time iteration", "real-time iteration의 오차")}>
                <T en={<p>
                    Let <M x="v_k^\star"/> be the solution at sample k and <M x="r_k"/> the distance of the shifted plan from it before the QP. Let the bound of the previous theorem hold with κ and ω in the ball of radius ρ around every <M x="v_k^\star"/>. Let the shift have the Lipschitz constant γ and let <M x="\lVert \sigma(v_k^\star) - v_{k+1}^\star \rVert \le \delta"/>. Then
                </p>} ko={<p>
                    Sample k의 해를 <M x="v_k^\star"/>, QP를 풀기 전에 옮긴 계획과 이 해 사이의 거리를 <M x="r_k"/>라고 하자. 모든 <M x="v_k^\star"/> 주위의 반지름 ρ인 공에서 앞 정리의 bound가 κ와 ω로 성립한다고 하자. Shift의 Lipschitz constant가 γ이고 <M x="\lVert \sigma(v_k^\star) - v_{k+1}^\star \rVert \le \delta"/>라고 하자. 그러면 다음이 성립한다.
                </p>}/>
                <Equation x="\begin{gathered} r_{k+1} \le \gamma \Big( \kappa + \frac{\omega}{2} r_k \Big) r_k + \delta, \\ \theta = \gamma \Big( \kappa + \frac{\omega}{2} \rho \Big) < 1, \;\; r_0 \le \rho, \;\; \delta \le (1 - \theta) \rho \quad \Longrightarrow \quad r_k \le \theta^k r_0 + \frac{\delta}{1 - \theta} \end{gathered}" terms={[
                    ["r_k", t("new term: distance from the solution before the QP of sample k", "새로 추가된 항. sample k의 QP를 풀기 전 해까지의 거리")], ["\\delta", t("new term: change of the solution from sample to sample beyond the shift, also by disturbances", "새로 추가된 항. shift로 설명되지 않는 sample 사이 해의 변화. disturbance로 인한 변화도 포함한다")],
                    ["\\gamma", t("new term: Lipschitz constant of the shift", "새로 추가된 항. shift의 Lipschitz constant")], ["\\theta", t("new term: contraction factor", "새로 추가된 항. contraction factor")], ["\\rho", t("new term: radius in which the bound holds", "새로 추가된 항. bound가 성립하는 반지름")], ["\\kappa, \\omega", t("constants of the previous theorem", "앞 정리의 상수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    After the QP the distance <M x="e_k = \lVert v_k - v_k^\star \rVert"/> is at most <M x="(\kappa + \tfrac{\omega}{2} r_k) r_k"/>. The triangle inequality gives <M x="r_{k+1} \le \lVert \sigma(v_k) - \sigma(v_k^\star) \rVert + \lVert \sigma(v_k^\star) - v_{k+1}^\star \rVert \le \gamma e_k + \delta"/>, the first line. If <M x="r_k \le \rho"/>, then{" "}
                    <M x="r_{k+1} \le \theta r_k + \delta \le \theta\rho + (1 - \theta)\rho = \rho"/>, so all <M x="r_k"/> stay in the ball. Repeated insertion of <M x="r_{k+1} \le \theta r_k + \delta"/> and the geometric series give the second line. ∎
                </p>} ko={<p>
                    QP를 푼 뒤의 거리 <M x="e_k = \lVert v_k - v_k^\star \rVert"/>는 <M x="(\kappa + \tfrac{\omega}{2} r_k) r_k"/> 이하이다. 삼각부등식에 의해 <M x="r_{k+1} \le \lVert \sigma(v_k) - \sigma(v_k^\star) \rVert + \lVert \sigma(v_k^\star) - v_{k+1}^\star \rVert \le \gamma e_k + \delta"/>이고 이것이 첫째 줄이다. <M x="r_k \le \rho"/>이면{" "}
                    <M x="r_{k+1} \le \theta r_k + \delta \le \theta\rho + (1 - \theta)\rho = \rho"/>이므로 모든 <M x="r_k"/>가 공 안에 머문다. <M x="r_{k+1} \le \theta r_k + \delta"/>를 되풀이하여 넣고 등비급수의 합을 쓰면 둘째 줄을 얻는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The scheme follows the solution as long as the solution changes little per sample. When the state settles, δ tends to zero and the difference from the converged solution vanishes. Diehl, Bock and Schlöder prove the contractivity of the scheme and bound the loss of optimality. The theorem also shows the two ways to fail: a first plan outside the ball, and a disturbance larger than (1 − θ)ρ.
            </p>} ko={<p>
                Sample마다 해가 조금씩만 변하는 동안에는 이 방식이 해를 따라간다. 상태가 목표에 가까워지면 δ가 0으로 가고, 수렴한 해와의 차이도 없어진다. Diehl, Bock and Schlöder는 이 방식의 contractivity를 증명하고 optimality의 손실을 bound한다. 정리에서 실패하는 두 경우도 알 수 있다. 첫 계획이 공 밖에 있는 경우와 disturbance가 (1 − θ)ρ보다 큰 경우이다.
            </p>}/>
            <Algorithm code={`def prepare(plan):                         # before the measurement
    A, B, ζ ← linearize Φ along the plan                 # 1
    return QP without the condition on δx₀

def feedback(qp, plan, x̂):                 # after the measurement
    δ ← solve qp with δx₀ = x̂ − x̄₀                       # 2
    return plan + δ

plan ← first guess
for every sampling instant:
    qp ← prepare(plan)
    x̂ ← measured state
    plan ← feedback(qp, plan, x̂)                         # 3
    if KKT residual > 1000: plan ← stay at x̂ without input   # 4
    apply u₀ of the plan
    plan ← shift(plan)`} steps={[
                {en: "The Jacobians are computed by central differences of one Runge-Kutta step, for all intervals at once.", ko: "Jacobian은 Runge-Kutta 한 step을 중앙 차분하여 모든 구간에 대해 한꺼번에 계산한다."},
                {en: <>Interior-point method with <Link to={to("/algo/kkt-systems")}>block elimination</Link>. The slack variables of the track limit keep the QP feasible for every measured state.</>, ko: <><Link to={to("/algo/kkt-systems")}>Block elimination</Link>을 쓰는 interior-point method로 푼다. Track 제한의 slack variable 덕분에 측정한 상태가 무엇이든 QP가 feasible이다.</>},
                {en: "The full step is applied. SQP to convergence repeats the preparation and the feedback with the same measured state until the KKT residual is below 10⁻³, or up to a maximum number of programs.", ko: "Full step을 적용한다. 수렴할 때까지 SQP를 푸는 방식은 같은 측정값으로 KKT residual이 10⁻³보다 작아질 때까지, 또는 정해 둔 최대 횟수까지 preparation과 feedback을 반복한다."},
                {en: "Full steps have no guarantee of convergence. After a strong push the iterates can grow without bound. This rule belongs to the present implementation and not to the cited method.", ko: "Full step에는 수렴의 보장이 없다. 세게 밀린 뒤에는 iterate가 한없이 커질 수 있다. 이 규칙은 인용한 방법의 일부가 아니라 여기의 구현에서 추가한 것이다."},
            ]}/>

            <h2>{t("Local Minima", "Local minimum")}</h2>
            <T en={<p>
                The program is not convex. A solver finds one local solution, which depends on the first plan, and the shift keeps the controller at that solution in the following samples. For the hanging state with N = 40, twelve first plans were tried: the straight line to the target with random sine waves added, as in Table 6 of the page on <Link to={to("/algo/direct-transcription")}>direct transcription</Link>. Nine led to the cost 46.45 to 46.46. Two diverged. One ended at the
                cost 1429, with the cart 0.7 m beyond the track limit. The iterations with the exact Hessian ended after their limit of 40 steps above the tolerance 10⁻⁶. Started from the last of these plans, the closed loop follows it with one QP per sample as well as with up to 20. The cart moves to 1.50 m, although the KKT residual is below 10⁻³ in every sample. In practice several first plans are compared before the start, or the first plan comes from a trajectory optimization.
            </p>} ko={<p>
                이 문제는 convex가 아니다. Solver는 local solution 하나를 찾으며, 어떤 해인지는 첫 계획에 달려 있다. Shift를 쓰면 제어기는 이후의 sample에서도 그 해를 유지한다. 매달린 상태와 N = 40에서 첫 계획 12개를 시험했다. <Link to={to("/algo/direct-transcription")}>Direct transcription</Link> 페이지의 표 6처럼 목표까지의 직선에 무작위 sine을 더한 것이다. 9개는 비용 46.45~46.46에 이르렀고 2개는 발산했다. 나머지 1개는
                비용 1429에서 끝났으며, 이때 cart는 track 제한을 0.7 m 넘는다. Exact Hessian을 쓴 반복은 최대 횟수인 40번 안에 허용 오차 10⁻⁶에 이르지 못했다. 마지막 계획에서 시작하면 closed loop은 sample마다 QP를 하나 풀 때나 최대 20개 풀 때나 이 계획을 따라간다. 모든 sample에서 KKT residual이 10⁻³보다 작은데도 cart는 1.50 m까지 움직인다. 실제로는 시작하기 전에 첫 계획을 여러 개 비교하거나, trajectory optimization의 결과를 첫 계획으로 쓴다.
            </p>}/>

            <h2>{t("Stability", "안정성")}</h2>
            <T en={<p>
                The page on <Link to={to("/algo/mpc-invariant-sets")}>invariant sets, feasibility and stability of MPC</Link> proves stability for a linear plant. The proof compares the optimal cost of the next sample with the cost of the shifted plan. It uses linearity only to verify the conditions on the terminal cost and the terminal set, and optimality only through this comparison. For nonlinear MPC this leaves
                the following statement, which does not require a global minimum.
            </p>} ko={<p>
                <Link to={to("/algo/mpc-invariant-sets")}>Invariant set, feasibility와 안정성</Link> 페이지에서는 선형 plant의 안정성을 증명한다. 그 증명은 다음 sample의 optimal cost를 shift한 계획의 비용과 비교한다. 선형성은 terminal cost와 terminal set의 조건을 확인할 때만, optimality는 이 비교에서만 쓴다. 따라서 nonlinear MPC에서는 다음이 성립하며, global minimum일 필요는 없다.
            </p>}/>
            <Theorem title={t("decrease without optimality", "optimality 없이 성립하는 비용의 감소")}>
                <T en={<p>
                    Let the plant be <M x="x^+ = \Phi(x, u)"/> without disturbance, let Q and R be positive definite, and let <M x="\mathcal{X}_f"/> be a terminal set in which u = −Kx is admissible, <M x="\Phi(x, -Kx) \in \mathcal{X}_f"/> and
                </p>} ko={<p>
                    Plant가 disturbance 없이 <M x="x^+ = \Phi(x, u)"/>이고 Q와 R이 positive definite이라고 하자. Terminal set <M x="\mathcal{X}_f"/>에서 u = −Kx가 제한을 지키고 <M x="\Phi(x, -Kx) \in \mathcal{X}_f"/>이며 다음이 성립한다고 하자.
                </p>}/>
                <Equation x="V_f(\Phi(x, -Kx)) - V_f(x) \le -\ell(x, -Kx) \qquad \forall x \in \mathcal{X}_f" terms={[
                    ["V_f", t("terminal cost ½xᵀPx", "terminal cost ½xᵀPx")], ["\\ell", t("stage cost (h/2)(xᵀQx + uᵀRu)", "stage cost (h/2)(xᵀQx + uᵀRu)")], ["\\mathcal{X}_f", t("terminal set", "terminal set")], ["\\Phi", t("nonlinear plant over one sampling period", "한 sampling period 동안의 비선형 plant")], ["K", t("terminal controller", "terminal controller의 gain")],
                ]}/>
                <T en={<p>
                    If the plan <M x="w_k"/> of every sample satisfies the dynamics, the limits and <M x="x_N \in \mathcal{X}_f"/>, and if its cost does not exceed that of the shifted previous plan, <M x="V(w_{k+1}) \le V(\sigma(w_k))"/>, then <M x="V(w_{k+1}) \le V(w_k) - \ell(x_k, u_k)"/> and the state converges to the target.
                </p>} ko={<p>
                    모든 sample의 계획 <M x="w_k"/>가 dynamics, 제한, <M x="x_N \in \mathcal{X}_f"/>를 만족하고 그 비용이 shift한 이전 계획의 비용보다 크지 않으면, 곧 <M x="V(w_{k+1}) \le V(\sigma(w_k))"/>이면, <M x="V(w_{k+1}) \le V(w_k) - \ell(x_k, u_k)"/>이고 상태는 목표로 수렴한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The shifted plan starts at the new state, since the plant follows the plan on the first interval, and it is feasible by the conditions on <M x="\mathcal{X}_f"/>. It omits the stage cost <M x="\ell(x_k, u_k)"/>, replaces <M x="V_f(x_N)"/> by <M x="\ell(x_N, -Kx_N) + V_f(\Phi(x_N, -Kx_N))"/>, and this replacement does not increase the cost. This gives the inequality. Summation
                    over all samples yields <M x="\sum_k \ell(x_k, u_k) \le V(w_0)"/>. The stage costs therefore tend to zero, and because Q is positive definite so does <M x="x_k"/>. ∎
                </p>} ko={<p>
                    Plant가 첫 구간에서 계획을 그대로 따르므로 shift한 계획은 새로운 상태에서 시작하고, <M x="\mathcal{X}_f"/>의 조건에 의해 feasible이다. 이 계획에서는 stage cost <M x="\ell(x_k, u_k)"/>가 빠지고 <M x="V_f(x_N)"/>이 <M x="\ell(x_N, -Kx_N) + V_f(\Phi(x_N, -Kx_N))"/>로 바뀌는데, 후자로 바꾸어도 비용이 늘지 않는다. 따라서 부등식이 성립한다. 모든 sample에 대해
                    더하면 <M x="\sum_k \ell(x_k, u_k) \le V(w_0)"/>이다. 그러므로 stage cost는 0으로 가고, Q가 positive definite이므로 <M x="x_k"/>도 0으로 간다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                This is the result of Scokaert, Mayne and Rawlings (1999) in short form. They also add a condition for small states that gives stability in the sense of Lyapunov and not only convergence. Three gaps remain for the controller of this page.
            </p>} ko={<p>
                이는 Scokaert, Mayne and Rawlings(1999)의 결과를 간단히 쓴 것이다. 이들은 상태가 작을 때의 조건을 추가하여 수렴뿐 아니라 Lyapunov의 의미에서 안정성도 얻는다. 이 페이지의 제어기에는 세 가지가 부족하다.
            </p>}/>
            <T en={<ul>
                <li><b>Terminal cost.</b> With P from the Riccati equation the condition on V<sub>f</sub> holds with equality for the linearized plant, and the nonlinear terms violate it at every level that was tested, down to xᵀPx = 10⁻⁴. With αP, α &gt; 1, the linearized plant satisfies it with the margin (α − 1)ℓ, which is quadratic and dominates the terms of higher order near the target. Table 3 gives the resulting sets.</li>
                <li><b>Terminal set.</b> The demo uses α = 1 and does not impose the constraint. A plan with a long horizon can end in the terminal set without the constraint, which has to be checked.</li>
                <li><b>One QP per sample.</b> The plan of the real-time iteration has defects that are not zero, and nothing ensures that its cost does not exceed that of the shifted plan. Diehl, Findeisen et al. (2005) prove nominal stability with a different argument. They combine the decrease of the optimal cost with the contraction of the iteration, for a start that is close enough to the solution.</li>
            </ul>} ko={<ul>
                <li><b>Terminal cost.</b> P가 Riccati equation의 해이면 V<sub>f</sub>의 조건은 선형화한 plant에서 등호로 성립하며, 비선형 항 때문에 시험한 모든 level에서 위반되었다(가장 작은 값은 xᵀPx = 10⁻⁴). αP(α &gt; 1)를 쓰면 선형화한 plant에서 (α − 1)ℓ만큼 여유가 생긴다. 이 여유는 2차이므로 목표 근처에서 고차항보다 크다. 표 3은 이렇게 얻은 집합이다.</li>
                <li><b>Terminal set.</b> Demo에서는 α = 1이고 terminal constraint를 두지 않는다. Horizon이 길면 제약이 없어도 계획이 terminal set에서 끝날 수 있지만, 이는 확인해야 한다.</li>
                <li><b>Sample마다 QP 하나.</b> Real-time iteration의 계획은 defect가 0이 아니며, 비용이 shift한 계획보다 크지 않다는 보장도 없다. Diehl, Findeisen et al.(2005)은 다른 방법으로 nominal stability를 증명한다. 해에 충분히 가까운 곳에서 시작할 때, optimal cost의 감소와 iteration의 contraction을 결합한다.</li>
            </ul>}/>
            <table>
                <caption>{t("Table 3. Sets xᵀαPx ≤ c on which 400 sampled directions satisfy all terminal conditions on the nonlinear plant. Angle: pole at rest with p = 0. Last columns: plans of a swing-up loop of 40 samples that end in the set, without a terminal constraint.", "표 3. 비선형 plant에서 표본으로 뽑은 400개의 방향이 terminal 조건을 모두 만족하는 집합 xᵀαPx ≤ c. 각도는 p = 0에서 정지한 막대의 값이다. 마지막 열은 terminal constraint 없이 40 sample 동안 swing-up을 할 때 이 집합에서 끝나는 계획의 수이다.")}</caption>
                <thead><tr><th>α</th><th>c</th><th>{t("angle (rad)", "각도 (rad)")}</th><th>N = 20</th><th>N = 30</th><th>N = 40</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
                    <tr><th>1.05</th><td>0.182</td><td>0.08</td><td>31</td><td>40</td><td>40</td></tr>
                    <tr><th>1.2</th><td>0.717</td><td>0.15</td><td>36</td><td>40</td><td>40</td></tr>
                    <tr><th>1.5</th><td>1.86</td><td>0.21</td><td>39</td><td>40</td><td>40</td></tr>
                    <tr><th>2</th><td>2.93</td><td>0.23</td><td>40</td><td>40</td><td>40</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For α = 1.2 and N = 20, 30 and 40 the cost of the plan was recorded in the closed loop from the hanging state, started with a converged plan. In all 79 transitions of each run it fell by at least the stage cost, with one QP per sample as well as with up to 20. This is an observation for one initial state and not a proof. The set of Table 3 was checked at sampled directions only.
            </p>} ko={<p>
                α = 1.2이고 N = 20, 30, 40일 때, 수렴한 첫 계획으로 매달린 상태에서 시작한 closed loop에서 계획의 비용을 기록했다. Sample마다 QP를 하나 푼 경우와 최대 20개 푼 경우 모두, 79번의 변화에서 매번 비용이 stage cost 이상 줄었다. 이는 초기 상태 하나에 대한 관찰이며 증명이 아니다. 표 3의 집합도 표본으로 뽑은 방향에서만 확인했다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><RecedingLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption>{t("Table 4. Swing-up from the hanging state, 80 samples (4 s), track limit 0.8 m, no pushes. Cost: ½ Σ h (xᵀQx + Ru²) of the closed loop. Upright: |θ| < 0.2 rad from this time on. The last column counts samples with a KKT residual above 10⁻³.", "표 4. 매달린 상태에서의 swing-up, 80 sample(4 s), track 제한 0.8 m, 밀지 않음. 비용은 closed loop의 ½ Σ h (xᵀQx + Ru²)이다. 세운 시각부터는 |θ| < 0.2 rad이다. 마지막 열은 KKT residual이 10⁻³보다 큰 sample의 수이다.")}</caption>
                <thead><tr><th>N</th><th>{t("first plan", "첫 계획")}</th><th>{t("QPs per sample", "sample당 QP")}</th><th>{t("cost", "비용")}</th><th>{t("upright from (s)", "세운 시각 (s)")}</th><th>{t("QPs in total", "QP의 총수")}</th><th>{t("not converged", "수렴하지 않은 sample")}</th></tr></thead>
                <tbody>
                    <tr><th>20</th><td>{t("at rest", "정지")}</td><td>1</td><td>48.03</td><td>1.25</td><td>80</td><td>10</td></tr>
                    <tr><th>20</th><td>{t("at rest", "정지")}</td><td>≤ 20</td><td>46.44</td><td>1.20</td><td>134</td><td>2</td></tr>
                    <tr><th>30</th><td>{t("at rest", "정지")}</td><td>1</td><td>54.13</td><td>1.45</td><td>80</td><td>13</td></tr>
                    <tr><th>30</th><td>{t("at rest", "정지")}</td><td>≤ 20</td><td>46.44</td><td>1.20</td><td>132</td><td>2</td></tr>
                    <tr><th>40</th><td>{t("at rest", "정지")}</td><td>1</td><td>63.40</td><td>1.65</td><td>80</td><td>17</td></tr>
                    <tr><th>40</th><td>{t("at rest", "정지")}</td><td>≤ 20</td><td>46.50</td><td>1.20</td><td>129</td><td>2</td></tr>
                    <tr><th>30</th><td>{t("converged", "수렴")}</td><td>1</td><td>46.44</td><td>1.20</td><td>80</td><td>5</td></tr>
                    <tr><th>30</th><td>{t("converged", "수렴")}</td><td>≤ 20</td><td>46.44</td><td>1.20</td><td>86</td><td>0</td></tr>
                </tbody>
            </table>
            <T en={<p>
                From a converged first plan one QP per sample loses nothing: the costs agree to two decimals for N = 30, and likewise for N = 20 and 40. If the first plan stays in the hanging state, the scheme needs samples to find the swing-up while the pole already moves. The loss increases with N. Solving the first program before the start removes it, and this program needs no real-time computation.
            </p>} ko={<p>
                수렴한 첫 계획에서 시작하면 sample마다 QP를 하나만 풀어도 손해가 없다. N = 30에서 두 비용은 소수점 둘째 자리까지 같으며, N = 20과 40에서도 그렇다. 첫 계획이 매달린 상태에 머무는 것이면, 막대가 이미 움직이는 동안 몇 sample에 걸쳐 swing-up을 찾아야 한다. 손해는 N이 클수록 커진다. 시작하기 전에 첫 문제를 풀어 두면 이 손해가 없어지며, 이 문제는 실시간으로 풀지 않아도 된다.
            </p>}/>
            <T en={<p>
                For the second experiment the pole is upright and at rest, and its tip receives a horizontal impulse I. Upright it changes the angular velocity by <M x="I/(mL)"/>, which is 2.5 rad/s for 0.3 N s.
            </p>} ko={<p>
                둘째 실험에서는 똑바로 서서 정지한 막대의 끝에 수평 방향의 impulse I를 준다. 똑바로 선 상태에서 각속도는 <M x="I/(mL)"/>만큼 변하며, 0.3 N s이면 2.5 rad/s이다.
            </p>}/>
            <table>
                <caption>{t("Table 5. Push at the upright state, N = 30, 80 samples, track limit 0.8 m. Pairs: one QP per sample / SQP with at most 20 QPs.", "표 5. 똑바로 선 상태에서 밀었을 때, N = 30, 80 sample, track 제한 0.8 m. 두 값은 sample마다 QP 하나 / QP 최대 20개인 SQP이다.")}</caption>
                <thead><tr><th>impulse (N s)</th><th>{t("cost", "비용")}</th><th>{t("largest |p| (m)", "|p|의 최댓값 (m)")}</th><th>{t("QPs in total", "QP의 총수")}</th><th>{t("not converged", "수렴하지 않은 sample")}</th></tr></thead>
                <tbody>
                    <tr><th>0.1</th><td>0.53 / 0.53</td><td>0.30 / 0.30</td><td>80 / 81</td><td>1 / 0</td></tr>
                    <tr><th>0.2</th><td>2.11 / 2.11</td><td>0.59 / 0.59</td><td>80 / 82</td><td>2 / 0</td></tr>
                    <tr><th>0.3</th><td>5.82 / 5.82</td><td>0.80 / 0.80</td><td>80 / 84</td><td>4 / 0</td></tr>
                    <tr><th>0.4</th><td>16.66 / 16.66</td><td>1.30 / 1.30</td><td>80 / 98</td><td>8 / 0</td></tr>
                    <tr><th>0.5</th><td>110.90 / 105.81</td><td>0.27 / 0.80</td><td>80 / 443</td><td>19 / 19</td></tr>
                    <tr><th>0.6</th><td>114.29 / 106.48</td><td>0.30 / 0.80</td><td>80 / 409</td><td>17 / 17</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Up to 0.4 N s both schemes keep the pole up at the same cost. At 0.4 N s they do so only by leaving the track by 0.5 m, which the soft limit allows and a real track does not. For 0.5 and 0.6 N s the pole falls and is swung up again within about 2 s. Up to 20 QPs lower the cost by 5% and 7% at five times the computation, and the Gauss-Newton iteration still does not converge in 19 and 17 samples.
            </p>} ko={<p>
                0.4 N s까지는 두 방식 모두 같은 비용으로 막대를 세워 둔다. 다만 0.4 N s에서는 track을 0.5 m 벗어나야만 가능하다. Soft constraint에서는 허용되지만 실제 track에서는 불가능하다. 0.5와 0.6 N s에서는 막대가 쓰러지고, 2 s 정도 안에 다시 세운다. QP를 최대 20개 풀면 계산량은 5배가 되고 비용은 5%와 7% 줄어들며, 그래도 19개와 17개의 sample에서 Gauss-Newton iteration이 수렴하지 않는다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Computing time.</b> The simulated plant waits for the solution. On a robot the input arrives late by the feedback phase, and the state has to be predicted over this time as described on the <Link to={to("/algo/mpc")}>MPC</Link> page.</li>
                <li><b>Exact model.</b> Plant and prediction are the same function Φ, and the state is measured without noise. Only the pushes are unknown to the controller. The statements on stability do not cover model errors.</li>
                <li><b>Soft track limit.</b> A hard limit can make the program infeasible after a push. The slack variables avoid this but permit the violation of Table 5.</li>
                <li><b>No globalization.</b> Full steps with the Gauss-Newton matrix converge near a solution only. After strong pushes the result depends on the rule that restarts the plan.</li>
                <li><b>Nonsmooth dynamics.</b> Contacts and dry friction contradict the assumption of Lipschitz continuous derivatives, on which both theorems on convergence rest.</li>
            </ul>} ko={<ul>
                <li><b>계산 시간.</b> Simulation의 plant는 해가 나올 때까지 기다린다. 로봇에서는 feedback phase만큼 입력이 늦어지므로, <Link to={to("/algo/mpc")}>MPC</Link> 페이지에서 설명한 것처럼 그 시간만큼 상태를 예측해야 한다.</li>
                <li><b>정확한 모델.</b> Plant와 예측이 같은 함수 Φ이고 상태는 noise 없이 측정한다. 제어기가 모르는 것은 미는 impulse뿐이다. 안정성에 관한 결과는 모델 오차를 다루지 않는다.</li>
                <li><b>Soft track limit.</b> Hard constraint를 쓰면 밀린 뒤에 문제가 infeasible이 될 수 있다. Slack variable로 이를 피하는 대신 표 5와 같은 위반이 허용된다.</li>
                <li><b>Globalization 없음.</b> Gauss-Newton matrix를 쓴 full step은 해 근처에서만 수렴한다. 세게 밀린 뒤의 결과는 계획을 다시 시작하는 규칙에 의존한다.</li>
                <li><b>Smooth하지 않은 dynamics.</b> 접촉과 건마찰은 도함수가 Lipschitz continuous라는 가정에 어긋난다. 수렴에 관한 두 정리는 모두 이 가정에 근거한다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/nonlinear_mpc.py", code: python}, {path: "document/src/engine/nonlinearMpc.ts", code: typescript}]}/>
            <References works={["realtime", "nominal", "acados", "suboptimal", "plitt", "rawlings"]}/>
        </>
    )
}

export default NonlinearMpc
