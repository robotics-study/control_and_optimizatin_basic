import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import TrackLab from "../views/TrackLab"
import python from "../../../python/copt/control/tracking.py?raw"
import typescript from "../engine/tracking.ts?raw"

const Tvlqr = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                LQR regulates a system at an equilibrium. A robot that swings up a pole, jumps or lands moves far away from any equilibrium and has to follow a planned trajectory instead. Linearizing the dynamics along the plan gives matrices that change with time, and the finite-horizon LQR for these matrices gives a feedback gain for every step.
                This page derives the time-varying LQR in discrete and in continuous time and applies it to the swing-up of the cart-pole. The plan comes from the page on <Link to={to("/algo/ilqr")}>iLQR</Link>, which uses the same recursion to find a trajectory.
            </p>} ko={<p>
                LQR은 equilibrium에서 시스템을 안정화한다. 막대를 세우거나 점프하거나 착지하는 로봇은 equilibrium에서 멀리 떨어져 움직이므로, 계획한 trajectory를 따라가야 한다. 계획을 따라 dynamics를 선형화하면 시간에 따라 변하는 행렬을 얻고, 이 행렬에 대한 finite-horizon LQR에서 step마다 feedback gain이 나온다. 이 페이지에서는
                time-varying LQR을 discrete time과 continuous time에서 유도하고 cart-pole의 swing-up에 적용한다. 계획은 <Link to={to("/algo/ilqr")}>iLQR</Link> 페이지의 결과를 쓴다. iLQR은 같은 재귀식을 써서 trajectory를 구한다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <T en={<p>
                Given are the dynamics <M x="x_{k+1} = f(x_k, u_k)"/> and a plan <M x="(x_k^d, u_k^d)"/> for k = 0, …, N. The plan is called dynamically feasible if <M x="x_{k+1}^d = f(x_k^d, u_k^d)"/> at every step. Sought is a feedback law that keeps the state near the plan when the start, the model or the environment differs from what was planned.
            </p>} ko={<p>
                Dynamics <M x="x_{k+1} = f(x_k, u_k)"/>와 k = 0, …, N의 계획 <M x="(x_k^d, u_k^d)"/>가 주어진다. 모든 step에서 <M x="x_{k+1}^d = f(x_k^d, u_k^d)"/>이면 계획이 dynamically feasible하다고 한다. 시작 상태, 모델, 환경이 계획과 다를 때에도 상태를 계획 가까이에 유지하는 feedback law를 구한다.
            </p>}/>
            <T en={<p>
                Applying the planned inputs alone does not suffice. Near the upright state every deviation grows. A single LQR gain, designed at the upright state, does not suffice either, because it assumes the wrong effect of the force while the pole hangs. The linearization has to follow the plan:
            </p>} ko={<p>
                계획한 입력만 적용해서는 안 된다. Upright position 근처에서는 모든 deviation이 커지기 때문이다. Upright position에서 설계한 LQR gain 하나를 계속 쓰는 것도 충분하지 않다. 막대가 매달려 있을 때 힘이 미치는 영향을 잘못 가정하기 때문이다. 따라서 계획을 따라 선형화한다.
            </p>}/>
            <Equation x="\begin{gathered} \tilde x_k = x_k - x_k^d, \qquad \tilde u_k = u_k - u_k^d, \qquad \tilde x_{k+1} \approx A_k \tilde x_k + B_k \tilde u_k, \\ A_k = \frac{\partial f}{\partial x}(x_k^d, u_k^d), \qquad B_k = \frac{\partial f}{\partial u}(x_k^d, u_k^d) \end{gathered}" terms={[
                ["x_k^d, u_k^d", t("new term: planned state and input at step k", "새로 추가된 항. step k에서 계획한 상태와 입력")], ["\\tilde x_k, \\tilde u_k", t("new term: deviations from the plan", "새로 추가된 항. 계획에서 벗어난 deviation")], ["A_k, B_k", t("new term: Jacobians of the discrete dynamics on the plan", "새로 추가된 항. 계획 위에서 계산한 discrete dynamics의 Jacobian")],
                ["f", t("discrete-time dynamics", "discrete-time dynamics")], ["x_k, u_k", t("actual state and input", "실제 상태와 입력")],
            ]}/>
            <T en={<p>
                The approximation is the first-order Taylor expansion of <M x="f(x_k^d + \tilde x_k, u_k^d + \tilde u_k) - f(x_k^d, u_k^d)"/>. For a feasible plan the constant term vanishes, and the deviation follows a linear system with known, time-varying matrices. The nonlinearity enters the error only at second order.
            </p>} ko={<p>
                이 근사는 <M x="f(x_k^d + \tilde x_k, u_k^d + \tilde u_k) - f(x_k^d, u_k^d)"/>의 1차 Taylor 전개이다. 계획이 feasible하면 상수항이 없어지고, deviation은 행렬이 시간에 따라 변하지만 그 값을 미리 아는 선형 시스템을 따른다. 비선형성은 2차 이상의 항에만 남는다.
            </p>}/>

            <h2>Time-varying LQR</h2>
            <Equation x="\min_{\tilde u_0, \dots, \tilde u_{N-1}} \; \sum_{k=0}^{N-1} \big( \tilde x_k^\top Q \tilde x_k + \tilde u_k^\top R \tilde u_k \big) + \tilde x_N^\top Q_f \tilde x_N" terms={[
                ["\\tilde x_k, \\tilde u_k", t("deviations from the plan", "계획에서 벗어난 deviation")], ["Q, R", t("costs of the deviation of state and input, Q ⪰ 0 and R ≻ 0", "상태와 입력의 deviation에 대한 비용. Q ⪰ 0, R ≻ 0")], ["Q_f", t("cost of the last deviation", "마지막 deviation의 비용")], ["N", t("number of steps of the plan", "계획의 step 수")],
            ]}/>
            <Theorem title={t("time-varying LQR", "time-varying LQR")}>
                <T en={<p>For the linear dynamics with <M x="A_k, B_k"/> the cost-to-go is <M x="V_k(\tilde x) = \tilde x^\top S_k \tilde x"/>. Starting from <M x="S_N = Q_f"/>, the optimal law and the matrices are</p>}
                   ko={<p><M x="A_k, B_k"/>로 주어진 선형 dynamics에서 cost-to-go는 <M x="V_k(\tilde x) = \tilde x^\top S_k \tilde x"/>이다. <M x="S_N = Q_f"/>에서 시작하여 최적 제어와 이 행렬은 다음과 같다.</p>}/>
                <Equation x="\begin{aligned} u_k &= u_k^d - K_k (x_k - x_k^d), \qquad K_k = (R + B_k^\top S_{k+1} B_k)^{-1} B_k^\top S_{k+1} A_k \\ S_k &= Q + A_k^\top S_{k+1} (A_k - B_k K_k) \end{aligned}" terms={[
                    ["K_k", t("new term: feedback gain at step k", "새로 추가된 항. step k의 feedback gain")], ["S_k", t("new term: cost-to-go matrix of the deviation at step k", "새로 추가된 항. step k에서 deviation에 대한 cost-to-go 행렬")], ["u_k^d, x_k^d", t("planned input, used as feedforward, and planned state", "feedforward로 쓰는 계획한 입력과 계획한 상태")],
                    ["A_k, B_k", t("Jacobians on the plan", "계획 위의 Jacobian")], ["Q, R", t("costs of the deviations", "deviation의 비용")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The proof for the finite horizon on the page on <Link to={to("/algo/lqr")}>LQR</Link> applies step by step. Its induction uses the matrices of a single step only: if <M x="V_{k+1}(\tilde x) = \tilde x^\top S_{k+1}\tilde x"/>, completing the square with <M x="H_k = R + B_k^\top S_{k+1}B_k \succ 0"/> gives{" "}
                    <M x="\tilde u^\top R\tilde u + V_{k+1}(A_k\tilde x + B_k\tilde u) = (\tilde u + K_k\tilde x)^\top H_k(\tilde u + K_k\tilde x) + \tilde x^\top A_k^\top S_{k+1}(A_k - B_kK_k)\tilde x"/>. The minimizer is <M x="\tilde u = -K_k\tilde x"/>, and adding <M x="\tilde x^\top Q\tilde x"/> gives <M x="S_k"/>. Nothing requires the matrices of different steps to be equal. ∎
                </p>} ko={<p>
                    <Link to={to("/algo/lqr")}>LQR</Link> 페이지에 있는 finite horizon의 증명을 step마다 그대로 적용한다. 그 귀납법은 한 step의 행렬만 쓴다. <M x="V_{k+1}(\tilde x) = \tilde x^\top S_{k+1}\tilde x"/>이면 <M x="H_k = R + B_k^\top S_{k+1}B_k \succ 0"/>으로 completing the square를 하여{" "}
                    <M x="\tilde u^\top R\tilde u + V_{k+1}(A_k\tilde x + B_k\tilde u) = (\tilde u + K_k\tilde x)^\top H_k(\tilde u + K_k\tilde x) + \tilde x^\top A_k^\top S_{k+1}(A_k - B_kK_k)\tilde x"/>를 얻는다. Minimizer는 <M x="\tilde u = -K_k\tilde x"/>이고, <M x="\tilde x^\top Q\tilde x"/>를 더하면 <M x="S_k"/>가 된다. 서로 다른 step의 행렬이 같아야 한다는 조건은 어디에도 없다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Two facts carry over from the constant case, and one does not. The gains are computed before the motion starts, and along the linear closed loop V decreases by <M x="\tilde x_k^\top(Q + K_k^\top RK_k)\tilde x_k"/> per step. In contrast, there is in general no stationary solution, since the matrices never settle. The eigenvalues of <M x="A_k - B_kK_k"/>{" "}
                say nothing about stability either, because a product of matrices with spectral radius below one can grow. <M x="S_k"/> takes over the role of the certificate.
            </p>} ko={<p>
                상수 행렬일 때의 성질 가운데 두 가지는 그대로 성립하고 하나는 성립하지 않는다. Gain은 운동을 시작하기 전에 계산할 수 있고, 선형 closed loop에서 V는 step마다 <M x="\tilde x_k^\top(Q + K_k^\top RK_k)\tilde x_k"/>만큼 감소한다. 그러나 행렬이 계속 변하므로 일반적으로 stationary solution은 없다. <M x="A_k - B_kK_k"/>의
                eigenvalue로 안정성을 판단할 수도 없다. Spectral radius가 1보다 작은 행렬들의 곱도 커질 수 있기 때문이다. 안정성은 eigenvalue 대신 <M x="S_k"/>로 확인한다.
            </p>}/>
            <Example title={t("a step in which the input has no effect", "입력이 효과가 없는 step")}>
                <T en={<p>
                    Let <M x="\tilde x_{k+1} = 2\tilde x_k + b_k\tilde u_k"/> with Q = R = Q<sub>f</sub> = 1, N = 3 and b = (1, 0, 1). Backwards from S₃ = 1, with K = 2bS/(1 + b²S) and the new S = 1 + 2S(2 − bK):
                </p>} ko={<p>
                    <M x="\tilde x_{k+1} = 2\tilde x_k + b_k\tilde u_k"/>이고 Q = R = Q<sub>f</sub> = 1, N = 3, b = (1, 0, 1)이라고 하자. S₃ = 1에서 거꾸로 K = 2bS/(1 + b²S), 새로운 S = 1 + 2S(2 − bK)를 계산한다.
                </p>}/>
                <table>
                    <thead><tr><th>k</th><th>bₖ</th><th>Sₖ₊₁</th><th>Kₖ</th><th>Sₖ</th></tr></thead>
                    <tbody>
                        <tr><th>2</th><td>1</td><td>1</td><td>1</td><td>1 + 2 · 1 · 1 = 3</td></tr>
                        <tr><th>1</th><td>0</td><td>3</td><td>0</td><td>1 + 2 · 3 · 2 = 13</td></tr>
                        <tr><th>0</th><td>1</td><td>13</td><td>26/14 = 1.857</td><td>1 + 26 · 0.143 = 4.714</td></tr>
                    </tbody>
                </table>
                <T en={<p>
                    With b = 1 at every step the gains are 1.6, 1.5 and 1. Here the gain at step 0 rises to 1.857, because a deviation left over at step 1 would double without any correction. The recursion prepares for the step in which the input is ineffective. The same happens when the pole of the cart-pole is horizontal.
                </p>} ko={<p>
                    모든 step에서 b = 1이면 gain은 1.6, 1.5, 1이다. 여기서는 step 0의 gain이 1.857로 커진다. Step 1에 남은 deviation은 보정 없이 두 배가 되기 때문이다. 이처럼 재귀식은 입력이 효과가 없는 step에 미리 대비한다. Cart-pole의 막대가 수평일 때도 같은 일이 일어난다.
                </p>}/>
            </Example>

            <h2>{t("Continuous Time", "Continuous time")}</h2>
            <T en={<p>
                With <M x="\dot{\tilde x} = A(t)\tilde x + B(t)\tilde u"/> and the cost <M x="\int_0^T(\tilde x^\top Q\tilde x + \tilde u^\top R\tilde u)\,dt + \tilde x(T)^\top Q_f\tilde x(T)"/> the recursion becomes a differential equation for S(t), the differential Riccati equation:
            </p>} ko={<p>
                <M x="\dot{\tilde x} = A(t)\tilde x + B(t)\tilde u"/>이고 비용이 <M x="\int_0^T(\tilde x^\top Q\tilde x + \tilde u^\top R\tilde u)\,dt + \tilde x(T)^\top Q_f\tilde x(T)"/>이면, 재귀식은 S(t)에 대한 미분방정식인 differential Riccati equation이 된다.
            </p>}/>
            <Equation x="\begin{gathered} -\dot S = Q + A^\top S + S A - S B R^{-1} B^\top S, \qquad S(T) = Q_f, \\ \tilde u = -K(t)\,\tilde x, \qquad K(t) = R^{-1} B(t)^\top S(t) \end{gathered}" terms={[
                ["S(t)", t("cost-to-go matrix as a function of time, symmetric", "시간의 함수인 cost-to-go 행렬. symmetric이다")], ["A(t), B(t)", t("Jacobians of the continuous dynamics on the plan", "계획 위에서 계산한 continuous dynamics의 Jacobian")], ["Q, R", t("cost rates of the deviations", "deviation에 대한 단위 시간당 비용")],
                ["Q_f, T", t("cost of the last deviation and final time", "마지막 deviation의 비용과 최종 시각")], ["K(t)", t("feedback gain at time t", "시각 t의 feedback gain")], ["\\tilde x, \\tilde u", t("deviations from the plan", "계획에서 벗어난 deviation")],
            ]}/>
            <Proof>
                <T en={<p>
                    Let S solve the equation on [0, T]. For any input, d/dt(<M x="\tilde x^\top S\tilde x"/>) = <M x="\tilde x^\top(\dot S + A^\top S + SA)\tilde x + 2\tilde u^\top B^\top S\tilde x"/>. Inserting <M x="\dot S"/> and adding the running cost on both sides gives{" "}
                    <M x="\tilde x^\top Q\tilde x + \tilde u^\top R\tilde u + \tfrac{d}{dt}(\tilde x^\top S\tilde x) = \tilde x^\top SBR^{-1}B^\top S\tilde x + 2\tilde u^\top B^\top S\tilde x + \tilde u^\top R\tilde u = (\tilde u + K\tilde x)^\top R(\tilde u + K\tilde x)"/>. Integration over [0, T] with S(T) = <M x="Q_f"/> shows that the total cost is{" "}
                    <M x="\tilde x(0)^\top S(0)\tilde x(0) + \int_0^T(\tilde u + K\tilde x)^\top R(\tilde u + K\tilde x)\,dt"/>. The integral is nonnegative and vanishes only for <M x="\tilde u = -K\tilde x"/>. ∎
                </p>} ko={<p>
                    S가 [0, T]에서 이 방정식의 해라고 하자. 임의의 입력에 대해 d/dt(<M x="\tilde x^\top S\tilde x"/>) = <M x="\tilde x^\top(\dot S + A^\top S + SA)\tilde x + 2\tilde u^\top B^\top S\tilde x"/>이다. <M x="\dot S"/>를 넣고 양변에 running cost를 더하면{" "}
                    <M x="\tilde x^\top Q\tilde x + \tilde u^\top R\tilde u + \tfrac{d}{dt}(\tilde x^\top S\tilde x) = \tilde x^\top SBR^{-1}B^\top S\tilde x + 2\tilde u^\top B^\top S\tilde x + \tilde u^\top R\tilde u = (\tilde u + K\tilde x)^\top R(\tilde u + K\tilde x)"/>이다. S(T) = <M x="Q_f"/>를 써서 [0, T]에서 적분하면 전체 비용은{" "}
                    <M x="\tilde x(0)^\top S(0)\tilde x(0) + \int_0^T(\tilde u + K\tilde x)^\top R(\tilde u + K\tilde x)\,dt"/>이다. 적분은 0 이상이고 <M x="\tilde u = -K\tilde x"/>일 때만 0이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For the scalar system <M x="\dot x = u"/> with the cost <M x="qx^2 + ru^2"/> and Q<sub>f</sub> = 0 the equation is <M x="-\dot S = q - S^2/r"/>, and its solution is <M x="S(t) = \sqrt{qr}\,\tanh\!\big(\sqrt{q/r}\,(T - t)\big)"/>. For q = 4, r = 0.25 and T − t = 0.5 this is tanh 2 = 0.964. The discrete recursion with steps of 0.001 agrees within 0.2%. Far from the end S tends to{" "}
                <M x="\sqrt{qr}"/>, the solution of the algebraic equation. The implementation uses the discrete form, in which the input is held constant between two samples, so no error arises from integrating the Riccati equation.
            </p>} ko={<p>
                Scalar 시스템 <M x="\dot x = u"/>에서 비용이 <M x="qx^2 + ru^2"/>이고 Q<sub>f</sub> = 0이면 방정식은 <M x="-\dot S = q - S^2/r"/>이고, 해는 <M x="S(t) = \sqrt{qr}\,\tanh\!\big(\sqrt{q/r}\,(T - t)\big)"/>이다. q = 4, r = 0.25, T − t = 0.5이면 tanh 2 = 0.964이다. Step이 0.001인 discrete 재귀식의 결과와 0.2% 이내에서 같다. 끝에서 멀어지면 S는 algebraic equation의 해인{" "}
                <M x="\sqrt{qr}"/>에 가까워진다. 구현에서는 두 sample 사이에서 입력을 일정하게 유지하는 discrete 형태를 쓰므로 Riccati equation을 적분할 때 생기는 오차가 없다.
            </p>}/>

            <h2>{t("Gains along the Swing-Up", "Swing-up에서의 gain")}</h2>
            <T en={<p>
                The plan has 75 steps of 0.04 s and starts with the pole hanging, θ = π. The weights of the deviation are Q = diag(10, 10, 1, 1) and R = 0.1. As the last cost <M x="Q_f"/> the infinite-horizon matrix P at the upright state is used. The gain at the end of the plan then equals the constant LQR gain, and the controller continues with it without a jump.
            </p>} ko={<p>
                계획은 0.04 s 간격의 75 step이고 막대가 매달린 상태 θ = π에서 시작한다. Deviation의 가중치는 Q = diag(10, 10, 1, 1), R = 0.1이다. 마지막 비용 <M x="Q_f"/>에는 upright position에서 구한 infinite-horizon LQR의 행렬 P를 쓴다. 그러면 계획의 끝에서 gain이 상수 LQR gain과 같아져, 그 뒤에는 gain이 갑자기 변하지 않고 LQR로 이어진다.
            </p>}/>
            <table>
                <caption><T en={<>Table 1. Gains <M x="K_k"/> of the time-varying LQR on the plan. The force is <M x="u = u^d - K_k\tilde x"/>.</>} ko={<>표 1. 계획에 대한 time-varying LQR의 gain <M x="K_k"/>. 힘은 <M x="u = u^d - K_k\tilde x"/>이다.</>}/></caption>
                <thead><tr><th>{t("time (s)", "시간 (s)")}</th><th>θᵈ (rad)</th><th>p (N/m)</th><th>θ (N/rad)</th><th><M x="\dot p"/> (N s/m)</th><th><M x="\dot\theta"/> (N s/rad)</th></tr></thead>
                <tbody>
                    <tr><th>0</th><td>3.14</td><td>8.2</td><td>9.9</td><td>6.6</td><td>1.3</td></tr>
                    <tr><th>1.20</th><td>3.74</td><td>9.8</td><td>4.8</td><td>6.0</td><td>0.7</td></tr>
                    <tr><th>1.60</th><td>1.50</td><td>22.4</td><td>113.2</td><td>21.0</td><td>30.9</td></tr>
                    <tr><th>1.68</th><td>1.16</td><td>6.9</td><td>−10.9</td><td>3.6</td><td>−3.3</td></tr>
                    <tr><th>1.80</th><td>0.80</td><td>−4.4</td><td>−53.9</td><td>−6.3</td><td>−13.7</td></tr>
                    <tr><th>3.00</th><td>0.00</td><td>−7.4</td><td>−52.8</td><td>−8.2</td><td>−12.7</td></tr>
                </tbody>
            </table>
            <T en={<p>
                All signs change during the motion. The angular acceleration caused by the force is proportional to −cos θ. Above the horizontal a force to the right turns the pole to the left, and below it to the right. The gain on the angle has to change its sign accordingly. For the cart position the hanging pole allows the direct correction, a force to the left when the cart is too far to the right. At the upright state the
                sign is reversed, because the cart must first move away to tilt the pole back. Near θ = π/2 the force hardly acts on the pole. The gain becomes large just before the crossing, at θ = 1.50 rad, which corresponds to step 0 in the example.
            </p>} ko={<p>
                운동하는 동안 모든 부호가 바뀐다. 힘이 만드는 각가속도는 −cos θ에 비례한다. 막대가 수평보다 위에 있으면 오른쪽으로 미는 힘이 막대를 왼쪽으로 돌리고, 아래에 있으면 오른쪽으로 돌린다. 따라서 각도에 대한 gain의 부호도 바뀌어야 한다. 카트의 위치는 막대가 매달려 있을 때 바로 보정할 수 있다. 카트가 오른쪽으로 벗어나면 왼쪽으로 민다. Upright position에서는
                부호가 반대이다. 막대를 되돌려 기울이려면 카트가 먼저 더 멀어져야 하기 때문이다. θ = π/2 근처에서는 힘이 막대에 거의 작용하지 않는다. 이 지점을 지나기 직전인 θ = 1.50 rad에서 gain이 커지며, 이는 예제의 step 0에 해당한다.
            </p>}/>

            <Algorithm code={`def time_varying_lqr(f, plan, Q, R, Q_f):
    S ← Q_f                                            # 1
    for k in N−1, …, 0:
        A, B ← Jacobians of f at (xₖᵈ, uₖᵈ)
        Kₖ ← (R + BᵀSB)⁻¹ BᵀSA                         # 2
        S ← Q + AᵀS(A − BKₖ)
    return K₀, …, K_{N−1}

def track(x, k):
    return limit(uₖᵈ − Kₖ (x − xₖᵈ))                   # 3`} steps={[
                {en: "If the plan ends at an equilibrium, the matrix P of the infinite-horizon LQR is a suitable last cost.", ko: "계획이 equilibrium에서 끝나면 infinite-horizon LQR의 행렬 P가 마지막 비용으로 알맞다."},
                {en: "The gains are computed once and stored. For the cart-pole this is a table of 75 rows with four entries.", ko: "Gain은 한 번 계산하여 저장한다. Cart-pole에서는 네 개의 값이 75행인 표이다."},
                {en: "An angle in x − xᵈ has to be wrapped if the measured angle is given on a circle. Here θ is counted continuously from the start.", ko: "측정한 각도가 원 위의 값으로 주어지면 x − xᵈ에서 각도의 차이를 한 바퀴 안으로 옮겨야 한다. 여기서는 θ를 시작 상태에서 끊기지 않게 센다."},
            ]}/>
            <T en={<p>
                The backward pass costs O(N(n + m)³) and the controller one matrix-vector product per step. In the browser the pass takes a few milliseconds, whereas computing the plan takes about 0.1 s (Node 24, one run). A new plan can thus be equipped with gains at negligible cost.
            </p>} ko={<p>
                Backward pass의 계산량은 O(N(n + m)³)이고, 제어기는 step마다 행렬과 벡터를 한 번 곱한다. 이 구현에서 backward pass는 몇 ms, 계획을 구하는 iLQR은 약 0.1 s가 걸린다(Node 24에서 측정). 따라서 새 계획의 gain을 구하는 계산은 계획 자체의 계산에 비해 매우 적다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><TrackLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <T en={<p>
                Three controllers follow the same plan on the nonlinear cart-pole with a force limit of 20 N: the planned force alone, the planned force with the constant gain of the upright state, and the time-varying gain. A push changes the cart velocity at one instant.
            </p>} ko={<p>
                힘을 20 N으로 제한한 비선형 cart-pole에서 세 제어기로 같은 계획을 추종한다. 첫째는 계획한 힘만 적용하고, 둘째는 여기에 upright position에서 구한 상수 gain을 더하고, 셋째는 time-varying gain을 쓴다. 한 순간에 카트를 밀어 속도를 바꾼다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Largest push in m/s, to the right / to the left, up to which every smaller push is recovered. Grid of 0.1 m/s. Recovered: every component of the state within 0.1 of the goal at 5 s.", "표 2. 회복할 수 있는 최대 밀기(m/s), 오른쪽 / 왼쪽. 그보다 작은 밀기를 모두 회복하는 범위이며 간격은 0.1 m/s이다. 5 s에 상태의 모든 성분이 목표에서 0.1 이내이면 회복한 것으로 본다.")}</caption>
                <thead><tr><th>{t("time of the push (s)", "미는 시각 (s)")}</th><th>0.6</th><th>1.2</th><th>1.8</th><th>2.4</th></tr></thead>
                <tbody>
                    <tr><th>{t("planned force only", "계획한 힘만")}</th><td>0 / 0</td><td>0 / 0</td><td>0 / 0</td><td>0 / 0</td></tr>
                    <tr><th>{t("constant gain", "상수 gain")}</th><td>0 / 0</td><td>0 / 0</td><td>3.6 / 2.3</td><td>3.2 / 3.2</td></tr>
                    <tr><th>time-varying LQR</th><td>2.6 / 3.0</td><td>6.5 / 2.8</td><td>3.8 / 2.7</td><td>3.2 / 3.2</td></tr>
                </tbody>
            </table>
            <T en={<p>
                After 1.8 s the pole is above the horizontal and both gains are similar, so the constant gain is sufficient. Before that it has the wrong sign and amplifies every deviation. Even a push of 0.1 m/s is then not recovered. Table 3 shows an error of the model instead of a push.
            </p>} ko={<p>
                1.8 s 이후에는 막대가 수평보다 위에 있고 두 gain이 비슷하므로 상수 gain으로도 충분하다. 그 전에는 상수 gain의 부호가 반대여서 모든 deviation을 키운다. 이때는 0.1 m/s로 밀어도 회복하지 못한다. 표 3은 밀기 대신 모델에 오차가 있는 경우이다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Viscous friction of the cart that is missing in the plan: |θ| at the end of the plan, 3 s, and |p| at 5 s with the time-varying LQR", "표 3. 계획에 없는 카트의 viscous friction이 있을 때, 계획이 끝나는 3 s의 |θ|와 time-varying LQR의 5 s에서의 |p|")}</caption>
                <thead><tr><th>{t("friction (N s/m)", "마찰 (N s/m)")}</th><th>0</th><th>0.1</th><th>0.5</th><th>1.0</th><th>2.0</th></tr></thead>
                <tbody>
                    <tr><th>{t("planned force only, |θ| (rad)", "계획한 힘만, |θ| (rad)")}</th><td>0.001</td><td>3.402</td><td>5.276</td><td>5.080</td><td>3.872</td></tr>
                    <tr><th>time-varying LQR, |θ| (rad)</th><td>0.001</td><td>0.001</td><td>0.004</td><td>0.010</td><td>0.039</td></tr>
                    <tr><th>time-varying LQR, |p| (m)</th><td>0.000</td><td>0.000</td><td>0.001</td><td>0.005</td><td>0.041</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Friction of 0.1 N s/m is enough for the planned force to miss the upright state completely. With feedback a small deviation remains that grows with the friction, because a proportional law needs a deviation to produce a force.
            </p>} ko={<p>
                마찰이 0.1 N s/m만 되어도 계획한 힘만으로는 upright position에 이르지 못한다. Feedback을 쓰면 마찰에 따라 커지는 작은 deviation만 남는다. 비례 제어에서는 deviation이 있어야 힘이 생기기 때문이다.
            </p>}/>

            <h2>{t("Plans That Are Not Feasible", "Feasible하지 않은 계획")}</h2>
            <T en={<p>
                A plan drawn by hand or computed with a simpler model does not satisfy the dynamics. The deviation then has a constant term <M x="c_k = f(x_k^d, u_k^d) - x_{k+1}^d"/> at every step, <M x="\tilde x_{k+1} = A_k\tilde x_k + B_k\tilde u_k + c_k"/>. The cost-to-go receives a linear part, <M x="V_k(\tilde x) = \tilde x^\top S_k\tilde x + 2s_k^\top\tilde x + \text{const}"/>, with the same <M x="S_k"/> as before and
            </p>} ko={<p>
                손으로 그린 계획이나 더 단순한 모델로 구한 계획은 dynamics를 만족하지 않는다. 그러면 step마다 상수항 <M x="c_k = f(x_k^d, u_k^d) - x_{k+1}^d"/>가 생겨 <M x="\tilde x_{k+1} = A_k\tilde x_k + B_k\tilde u_k + c_k"/>가 된다. Cost-to-go에는 1차 항이 더해져 <M x="V_k(\tilde x) = \tilde x^\top S_k\tilde x + 2s_k^\top\tilde x + \text{const}"/>가 된다. <M x="S_k"/>는 앞과 같고 나머지는 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} \tilde u_k &= -K_k\tilde x_k - (R + B_k^\top S_{k+1}B_k)^{-1}B_k^\top (S_{k+1}c_k + s_{k+1}) \\ s_k &= (A_k - B_kK_k)^\top (S_{k+1}c_k + s_{k+1}), \qquad s_N = 0 \end{aligned}" terms={[
                ["c_k", t("new term: violation of the dynamics by the plan at step k", "새로 추가된 항. step k에서 계획이 dynamics에 어긋나는 정도")], ["s_k", t("new term: linear part of the cost-to-go", "새로 추가된 항. cost-to-go의 1차 항")], ["\\tilde x_k, \\tilde u_k", t("deviations from the plan", "계획에서 벗어난 deviation")],
                ["K_k, S_k", t("gain and cost-to-go matrix as above", "위에서 구한 gain과 cost-to-go 행렬")], ["A_k, B_k, R", t("Jacobians on the plan and input cost", "계획 위의 Jacobian과 입력 비용")],
            ]}/>
            <Proof>
                <T en={<p>
                    Write <M x="H = R + B^\top S_{k+1}B"/>. The terms that contain <M x="\tilde u"/> are <M x="\tilde u^\top H\tilde u + 2\tilde u^\top B^\top(S_{k+1}(A\tilde x + c) + s_{k+1})"/>, and setting the gradient to zero gives the first line. The gradient of V<sub>k</sub> with respect to <M x="\tilde x"/> is <M x="2Q\tilde x + 2A^\top(S_{k+1}\tilde x_{k+1} + s_{k+1})"/> at the optimal <M x="\tilde u"/>, since
                    the dependence through <M x="\tilde u"/> vanishes there. Its value at <M x="\tilde x = 0"/> is <M x="2s_k = 2A^\top(I - S_{k+1}BH^{-1}B^\top)(S_{k+1}c + s_{k+1})"/>, and <M x="A^\top S_{k+1}BH^{-1} = K^\top"/> gives the second line. ∎
                </p>} ko={<p>
                    <M x="H = R + B^\top S_{k+1}B"/>라고 하자. <M x="\tilde u"/>가 들어 있는 항은 <M x="\tilde u^\top H\tilde u + 2\tilde u^\top B^\top(S_{k+1}(A\tilde x + c) + s_{k+1})"/>이고, gradient를 0으로 두면 첫째 줄을 얻는다. 최적인 <M x="\tilde u"/>에서는 <M x="\tilde u"/>를 통한 변화가 0이므로 <M x="\tilde x"/>에 대한 V<sub>k</sub>의 gradient는 <M x="2Q\tilde x + 2A^\top(S_{k+1}\tilde x_{k+1} + s_{k+1})"/>이다. <M x="\tilde x = 0"/>에서의
                    값은 <M x="2s_k = 2A^\top(I - S_{k+1}BH^{-1}B^\top)(S_{k+1}c + s_{k+1})"/>이고, <M x="A^\top S_{k+1}BH^{-1} = K^\top"/>를 쓰면 둘째 줄이 된다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The gain is unchanged. The additional feedforward looks ahead over all remaining violations <M x="c_k, c_{k+1}, \dots"/> and accepts a deviation where following the plan would cost more input. For the swing-up <M x="c_k = 0"/>, since the plan is a rollout of the same dynamics.
            </p>} ko={<p>
                Gain은 변하지 않는다. 추가된 feedforward는 앞으로 남은 모든 <M x="c_k, c_{k+1}, \dots"/>를 미리 고려하며, 계획을 그대로 따르는 데 드는 입력 비용이 더 크면 deviation을 허용한다. 이 페이지의 swing-up에서는 계획이 같은 dynamics의 rollout이므로 <M x="c_k = 0"/>이다.
            </p>}/>

            <h2>{t("Relation to iLQR", "iLQR과의 관계")}</h2>
            <T en={<p>
                The backward pass of <Link to={to("/algo/ilqr")}>iLQR</Link> contains the same recursion with the cost of the planning problem, a regularization ν and additional linear terms that improve the trajectory. At a converged plan the linear terms vanish, and for ν = 0 its gains are a time-varying LQR with the weights of the planning cost. Those weights serve another purpose. The planning cost of the swing-up puts little weight on
                the states during the motion, so that the pole is free to swing, whereas tracking needs a noticeable weight on every deviation. A separate backward pass with weights of its own costs almost nothing, and it is evaluated on the final trajectory and without ν.
            </p>} ko={<p>
                <Link to={to("/algo/ilqr")}>iLQR</Link>의 backward pass에는 같은 재귀식이 들어 있다. 다만 계획 문제의 비용을 쓰고, regularization ν와 trajectory를 개선하기 위한 1차 항이 더 있다. 수렴한 계획에서는 1차 항이 없어지며, ν = 0이면 그 gain은 계획 문제의 가중치를 쓴 time-varying LQR이다. 그러나 두 문제에서 가중치의 목적은 다르다. Swing-up의 계획 비용에서는
                막대가 자유롭게 흔들릴 수 있도록 운동 중인 상태의 가중치를 작게 둔다. 추종에서는 모든 deviation에 충분한 가중치가 필요하다. 추종을 위한 가중치로 backward pass를 한 번 더 계산하는 비용은 매우 작으며, 이때 최종 trajectory에서 ν 없이 계산한다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The guarantee concerns the linearized deviation. For large deviations the neglected terms and the force limit dominate, which produces the finite values of Table 2. The set of deviations that are recovered can be described by a level <M x="\tilde x^\top S_k\tilde x \le \rho_k"/> for every step, a so-called funnel. Tedrake et al. (2010) compute such levels with
                sums-of-squares programming and connect several stabilized trajectories to a tree.
            </p>} ko={<p>
                보장되는 것은 선형화한 deviation에 대한 성질이다. Deviation이 크면 생략한 항과 힘의 제한이 결과를 좌우하며, 표 2의 값이 유한한 것은 이 때문이다. 회복할 수 있는 deviation의 집합은 step마다 <M x="\tilde x^\top S_k\tilde x \le \rho_k"/>인 영역으로 나타낼 수 있고, 이를 funnel이라고 한다. Tedrake et al.(2010)은 sums-of-squares programming으로 이
                값을 계산하고, 안정화한 trajectory 여러 개를 tree로 연결한다.
            </p>}/>
            <T en={<p>
                The controller is indexed by time. If the robot is held back, the reference continues, and the deviation grows although the robot may still be on the planned path. Methods that choose the index from the current state avoid this but have to exclude jumps between parts of the plan that lie close together. Finally, the plan is not changed. If the
                goal moves or an obstacle appears, the trajectory has to be computed again, as in <Link to={to("/algo/mpc")}>MPC</Link>.
            </p>} ko={<p>
                이 제어기는 시간을 기준으로 reference를 고른다. 로봇이 붙잡혀 늦어지면 reference만 앞서 나가므로, 로봇이 계획한 경로 위에 있어도 deviation이 커진다. 현재 상태에서 가장 알맞은 k를 고르면 이를 피할 수 있지만, 계획에서 서로 가까이 있는 구간 사이를 건너뛰지 않게 해야 한다. 또한 계획 자체는 바뀌지 않는다. 목표가 움직이거나 장애물이
                나타나면 <Link to={to("/algo/mpc")}>MPC</Link>처럼 trajectory를 다시 계산해야 한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/tracking.py", code: python}, {path: "document/src/engine/tracking.ts", code: typescript}]}/>
            <References works={["kalman", "underactuated", "trees", "li"]}/>
        </>
    )
}

export default Tvlqr
