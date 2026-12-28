import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import MpcLab from "../views/MpcLab"
import python from "../../../python/copt/control/mpc.py?raw"
import typescript from "../engine/mpc.ts?raw"

const Mpc = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Model predictive control (MPC) solves a finite-horizon optimal control problem at every sampling instant, applies the first input and
                repeats. Limits on inputs and states enter as constraints. With linear dynamics and a quadratic cost each problem is a QP, solved
                here in the browser by the interior-point method of this site.
            </p>} ko={<p>
                MPC(model predictive control)는 sampling instant마다 유한한 horizon의 최적 제어 문제를 풀어 첫 입력만 적용하고, 이를 반복한다. 입력과
                상태의 제한은 제약으로 들어간다. Dynamics가 선형이고 비용이 2차이면 각 문제는 QP이며, 여기서는 이 사이트의 interior-point method로
                브라우저에서 푼다.
            </p>}/>

            <T en={<p>
                LQR ignores these limits. Clipping its output keeps the input admissible but gives up optimality and stability, and a limit on a
                state, such as the end of a track, cannot be imposed by clipping at all, because the state at the limit is the result of
                inputs applied earlier. MPC therefore includes the limits in the optimisation and accepts that a problem has to be solved while the system is running.
            </p>} ko={<p>
                LQR은 이러한 제한을 고려하지 않는다. LQR의 출력을 잘라 내면 입력 제한은 지킬 수 있지만 optimality와 안정성을 잃는다. 트랙의 끝과 같은 상태의 제한은
                입력을 자르는 방법으로는 지킬 수 없다. 제한에 도달한 상태는 그 전에 준 입력의 결과이기 때문이다. 그래서 MPC는 제한을 optimization에 포함하고, 그 대신
                시스템이 동작하는 동안 문제를 풀어야 한다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="\begin{aligned} \min_{u, \varepsilon} \quad & \tfrac12 \sum_{k=0}^{N-1} \big( x_k^\top Q x_k + u_k^\top R u_k \big) + \tfrac12 x_N^\top P x_N + \rho \sum_{k=1}^{N} \big(\varepsilon_k + \tfrac12 \varepsilon_k^2\big) \\ \text{s.t.} \quad & x_{k+1} = A x_k + B u_k, \quad |u_k| \le u_{\max}, \quad |p_k| \le p_{\max} + \varepsilon_k, \quad \varepsilon_k \ge 0 \end{aligned}" terms={[
                ["x_0", t("measured state, which changes at every instant", "측정한 상태. 시점마다 바뀐다")], ["u_k, x_k", t("planned inputs and predicted states", "계획한 입력과 예측한 상태")],
                ["N", t("new term: horizon", "새로 추가된 항. horizon")], ["Q, R", t("state and input cost, as for LQR", "상태 비용과 입력 비용. LQR과 같다")],
                ["P", t("terminal cost, the Riccati matrix of LQR", "terminal cost. LQR의 Riccati 행렬")], ["p_k", t("cart position", "카트의 위치")],
                ["u_{\\max}, p_{\\max}", t("limits of force and track", "힘과 트랙의 제한")],
                ["\\varepsilon_k, \\rho", t("new term: slack variable for the track limit and its penalty weight, 300", "새로 추가된 항. 트랙 제한의 slack variable과 penalty weight 300")],
            ]}/>
            <T en={<p>
                Given are the linear model, the costs, the limits and the measured state. Sought are the N inputs with the smallest predicted cost. The set
                of states for which the constraints can be satisfied is called the feasible set <M x="\mathcal{X}_N"/>. Only the first optimal input is applied, and
                at the next instant the horizon is shifted by one step and the problem is solved again from the new measurement. This scheme is called receding horizon control. It
                defines a feedback law <M x="\kappa_N(x_0) = u_0^\star(x_0)"/>, whose values are computed only at the states that occur.
            </p>} ko={<p>
                선형 모델, 비용, 제한, 측정한 상태가 주어지고, 예측한 비용이 가장 작은 입력 N개를 구한다. 제약을 만족할 수 있는 상태의 집합을 feasible set{" "}
                <M x="\mathcal{X}_N"/>이라고 한다. 최적 입력 중 첫 번째만 적용하고, 다음 sampling instant에는 horizon을 한 step 옮겨 새로 측정한 상태에서 문제를 다시 푼다. 이 방식을 receding
                horizon control이라고 한다. 이는 feedback law <M x="\kappa_N(x_0) = u_0^\star(x_0)"/>를 정의하며, 실제로 도달한 상태에서만 그 값을 계산한다.
            </p>}/>

            <h2>{t("Terminal Cost and Relation to LQR", "Terminal cost와 LQR과의 관계")}</h2>
            <T en={<p>
                P accounts for the cost after the horizon. The LQR page completes the square in the Bellman recursion. Applied at every step of the horizon, this rewrites
                the cost of the problem without slack variables:
            </p>} ko={<p>
                P는 horizon 이후의 비용을 나타낸다. LQR 페이지에서는 Bellman recursion을 완전제곱으로 정리했다. 이를 horizon의 모든 step에 적용하면 slack이 없는 문제의 비용을
                다음과 같이 쓸 수 있다.
            </p>}/>
            <Equation x="\tfrac12 \sum_{k=0}^{N-1} \big( x_k^\top Q x_k + u_k^\top R u_k \big) + \tfrac12 x_N^\top P x_N = \tfrac12 x_0^\top P x_0 + \tfrac12 \sum_{k=0}^{N-1} v_k^\top S v_k, \qquad v_k = u_k + K x_k" terms={[
                ["v_k", t("new term: difference between the input and the LQR input −Kxₖ", "새로 추가된 항. 입력과 LQR 입력 −Kxₖ의 차이")], ["S", t("R + BᵀPB, positive definite", "positive definite인 R + BᵀPB")],
                ["K", t("LQR gain that belongs to P", "P에 대응하는 LQR gain")], ["P", t("solution of the Riccati equation", "Riccati equation의 해")], ["x_k, u_k, N", t("states, inputs and horizon as above", "위에서 정의한 상태, 입력, horizon")],
                ["Q, R, B", t("costs and input matrix", "비용과 입력 행렬")],
            ]}/>
            <Proof>
                <T en={<p>
                    For the Riccati solution P the completed square of the LQR page reads{" "}
                    <M x="x_k^\top Q x_k + u_k^\top R u_k + x_{k+1}^\top P x_{k+1} = x_k^\top P x_k + v_k^\top S v_k"/>. Hence each stage costs{" "}
                    <M x="x_k^\top P x_k - x_{k+1}^\top P x_{k+1} + v_k^\top S v_k"/>. In the sum over k all terms with P cancel except the first and the last, and the last is cancelled by the
                    terminal cost. ∎
                </p>} ko={<p>
                    P가 Riccati equation의 해이면 LQR 페이지의 완전제곱 식은{" "}
                    <M x="x_k^\top Q x_k + u_k^\top R u_k + x_{k+1}^\top P x_{k+1} = x_k^\top P x_k + v_k^\top S v_k"/>이다. 따라서 한 step의 비용은{" "}
                    <M x="x_k^\top P x_k - x_{k+1}^\top P x_{k+1} + v_k^\top S v_k"/>이다. k에 대해 더하면 P가 들어 있는 항은 처음과 마지막만 남고, 마지막 항은 terminal cost와 상쇄된다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Without active constraints the minimum is attained at <M x="v_k = 0"/>, which is the LQR, for every N. The tests of the repository verify this. With constraints, MPC finds
                the smallest deviation from the LQR input, measured with S, that keeps the predicted trajectory admissible. As long as no
                constraint is active beyond step N, the finite problem has the same solution as the infinite one.
            </p>} ko={<p>
                등호가 되는 제약이 없으면 모든 N에서 <M x="v_k = 0"/>일 때 비용이 최소이고, 이는 LQR과 같다. 저장소의 테스트에서 이를 확인한다. 제약이 있으면 MPC는 예측한 trajectory가
                제약을 만족하도록 LQR 입력에서 벗어나되, S로 잰 크기가 가장 작은 v를 찾는다. Step N 이후에 등호가 되는 제약이 없으면 유한한 문제의 해는 무한 horizon 문제의 해와 같다.
            </p>}/>

            <h2>{t("Reduction to a QP", "QP로의 변환")}</h2>
            <T en={<p>Substituting the dynamics repeatedly expresses all predicted states by the current state and the inputs:</p>}
               ko={<p>Dynamics를 거듭 대입하면 예측한 모든 상태를 현재 상태와 입력으로 나타낼 수 있다.</p>}/>
            <Equation x="X = F x_0 + H U, \qquad \min_U \; \tfrac12 U^\top (H^\top \bar Q H + \bar R) U + (H^\top \bar Q F x_0)^\top U" terms={[
                ["X, U", t("stacked states x₁ … x_N and inputs u₀ … u_{N−1}", "상태 x₁ … x_N과 입력 u₀ … u_{N−1}을 쌓은 벡터")],
                ["F, H", t("new term: free and forced response of the dynamics", "새로 추가된 항. dynamics의 free response와 forced response")],
                ["\\bar Q, \\bar R", t("block diagonal costs, with P in the last block", "블록 대각 비용. 마지막 블록은 P")], ["x_0", t("measured state", "측정한 상태")],
            ]}/>
            <T en={<p>
                The matrices follow from <M x="x_1 = Ax_0 + Bu_0"/>, <M x="x_2 = A^2x_0 + ABu_0 + Bu_1"/> and so on. H is block lower triangular, because an input cannot affect earlier states:
            </p>} ko={<p>
                이 행렬은 <M x="x_1 = Ax_0 + Bu_0"/>, <M x="x_2 = A^2x_0 + ABu_0 + Bu_1"/>과 같이 차례로 대입하면 나온다. 입력은 그 전의 상태에 영향을 줄 수 없으므로 H는 block
                lower triangular이다.
            </p>}/>
            <Equation x="\begin{gathered} F = \begin{bmatrix} A \\ A^2 \\ \vdots \\ A^N \end{bmatrix}, \qquad H = \begin{bmatrix} B & & & \\ AB & B & & \\ \vdots & & \ddots & \\ A^{N-1}B & A^{N-2}B & \cdots & B \end{bmatrix}, \\[6pt] \bar Q = \operatorname{diag}(Q, \dots, Q, P), \qquad \bar R = \operatorname{diag}(R, \dots, R) \end{gathered}" terms={[
                ["F, H", t("free and forced response as above", "위에서 정의한 free response와 forced response")], ["\\bar Q, \\bar R", t("stacked costs as above", "위에서 정의한 쌓은 비용")], ["A, B", t("discrete dynamics", "이산 dynamics")], ["P", t("terminal cost", "terminal cost")], ["Q, R", t("state and input cost", "상태 비용과 입력 비용")], ["N", t("horizon", "horizon")],
            ]}/>
            <T en={<p>
                The Hessian <M x="H^\top \bar Q H + \bar R"/> is positive definite because R is, so the solution is unique whenever the problem is feasible. The limits become
                inequalities in U and the stacked slacks ε. Let <M x="F_p"/> and <M x="H_p"/> be the rows of F and H that belong to the position:
            </p>} ko={<p>
                R이 positive definite이므로 Hessian <M x="H^\top \bar Q H + \bar R"/>도 positive definite이고, feasible이면 해는 유일하다. 제한은 U와 slack을 쌓은 벡터 ε에 대한 부등식이 된다. F와 H에서
                위치에 해당하는 행을 모은 것을 <M x="F_p"/>, <M x="H_p"/>라고 하면 다음과 같다.
            </p>}/>
            <Equation x="\begin{bmatrix} I & 0 \\ -I & 0 \\ H_p & -I \\ -H_p & -I \\ 0 & -I \end{bmatrix} \begin{bmatrix} U \\ \varepsilon \end{bmatrix} \le \begin{bmatrix} u_{\max} \mathbf 1 \\ u_{\max} \mathbf 1 \\ p_{\max} \mathbf 1 - F_p x_0 \\ p_{\max} \mathbf 1 + F_p x_0 \\ 0 \end{bmatrix}" terms={[
                ["U, \\varepsilon", t("stacked inputs and slack variables, N each", "입력과 slack variable을 각각 N개씩 쌓은 벡터")], ["F_p, H_p", t("new term: position rows of F and H", "새로 추가된 항. F와 H에서 위치에 해당하는 행")], ["u_{\\max}, p_{\\max}", t("limits of force and track", "힘과 트랙의 제한")],
                ["I, \\mathbf 1", t("identity matrix and vector of ones", "단위행렬과 모든 성분이 1인 벡터")], ["x_0", t("measured state", "측정한 상태")],
            ]}/>
            <T en={<p>
                Only the linear term and the right side of the inequalities depend on the state, so the matrices are computed once. This is the
                condensed form, with 2N variables including the slacks. The alternative keeps the states as variables and the dynamics as equality constraints. For the hard-constrained
                problem and N = 3 it reads
            </p>} ko={<p>
                상태에 의존하는 것은 1차 항과 부등식의 우변뿐이므로 행렬은 한 번만 계산한다. 이것이 condensed form이며, slack을 포함한 변수는
                2N개이다. 다른 방법에서는 상태를 변수로 남기고 dynamics를 equality constraint로 둔다. Slack이 없고 N = 3인 문제에서는 다음과 같다.
            </p>}/>
            <Equation x="\begin{gathered} \min_w \; \tfrac12 w^\top \operatorname{diag}(R, Q, R, Q, R, P)\, w, \qquad w = (u_0, x_1, u_1, x_2, u_2, x_3) \\[6pt] \text{s.t.} \quad \begin{bmatrix} -B & I & & & & \\ & -A & -B & I & & \\ & & & -A & -B & I \end{bmatrix} w = \begin{bmatrix} A x_0 \\ 0 \\ 0 \end{bmatrix} \end{gathered}" terms={[
                ["w", t("new term: inputs and states in the order of time", "새로 추가된 항. 시간 순서로 쌓은 입력과 상태")], ["A, B", t("discrete dynamics", "이산 dynamics")], ["Q, R, P", t("state cost, input cost and terminal cost", "상태 비용, 입력 비용, terminal cost")], ["x_0", t("measured state", "측정한 상태")], ["I", t("identity matrix", "단위행렬")],
            ]}/>
            <T en={<p>
                This sparse form is larger, but its nonzero blocks lie near the diagonal. For n states and m inputs, factorising the condensed Hessian costs O(N³m³) operations per interior-point iteration. A solver that uses the banded
                structure needs O(N(n + m)³), which is linear in the horizon (Wang and Boyd, 2010). The page on <Link to={to("/algo/kkt-systems")}>KKT systems</Link> derives this elimination and counts its operations. The condensed form suits short horizons and few inputs, the sparse form long horizons.
            </p>} ko={<p>
                이 sparse form은 변수가 더 많지만 0이 아닌 block이 대각선 근처에만 있다. 상태가 n개, 입력이 m개이면 interior-point iteration마다 condensed form의 Hessian을 분해하는 데 O(N³m³)이
                든다. Band 구조를 이용하는 solver에서는 O(N(n + m)³)으로 horizon에 비례한다(Wang and Boyd, 2010). 이 소거의 유도와 계산량은 <Link to={to("/algo/kkt-systems")}>KKT system 페이지</Link>에 있다. Condensed form은 horizon이 짧고 입력이 적을 때, sparse form은 horizon이 길 때 알맞다.
            </p>}/>
            <T en={<p>
                Condensing has a numerical drawback for unstable systems. The entries of H contain powers of A, and the open-loop pole of the cart-pole, 1.248 per step, makes the condition number of the Hessian grow
                roughly like <M x="1.248^{2N}"/>. Table 1 shows it. Optimising over <M x="v_k = u_k + Kx_k"/> instead of <M x="u_k"/> removes the problem, because by the
                identity above the Hessian in v is block diagonal with the blocks S. The input limits then depend on the predicted states as well.
            </p>} ko={<p>
                불안정한 시스템에서는 condensed form에 수치적인 단점이 있다. H의 성분에는 A의 거듭제곱이 들어 있고, cart-pole의 open-loop pole은 step당 1.248이므로 Hessian의 condition number가 대략{" "}
                <M x="1.248^{2N}"/>에 비례하여 커진다. 표 1에서 이를 확인할 수 있다. <M x="u_k"/> 대신 <M x="v_k = u_k + Kx_k"/>를 변수로 쓰면 이 문제가 없어진다. 앞의 항등식에 의해 v에 대한 Hessian은 S를 대각에 놓은 block diagonal matrix이기
                때문이다. 그 대신 입력의 제한이 예측한 상태에도 의존하게 된다.
            </p>}/>
            <table>
                <caption>{t("Table 1. QP of the cart-pole at p₀ = 0.3 m, θ₀ = 0.2 rad at rest. Iterations of the interior-point solver of this site, and condition number of the Hessian block of the inputs.", "표 1. p₀ = 0.3 m, θ₀ = 0.2 rad에서 정지한 cart-pole의 QP. 이 사이트의 interior-point solver의 iteration 수와 입력에 대한 Hessian block의 condition number.")}</caption>
                <thead><tr><th>N</th><th>{t("variables", "변수")}</th><th>{t("inequalities", "부등식")}</th><th>{t("iterations", "iteration")}</th><th>condition number</th></tr></thead>
                <tbody>
                    <tr><th>5</th><td>10</td><td>25</td><td>9</td><td>2.0 × 10¹</td></tr><tr><th>10</th><td>20</td><td>50</td><td>10</td><td>2.7 × 10²</td></tr>
                    <tr><th>15</th><td>30</td><td>75</td><td>14</td><td>2.9 × 10³</td></tr><tr><th>25</th><td>50</td><td>125</td><td>12</td><td>2.7 × 10⁵</td></tr>
                    <tr><th>40</th><td>80</td><td>200</td><td>13</td><td>2.1 × 10⁸</td></tr>
                </tbody>
            </table>

            <Example title={t("two steps of a scalar integrator", "scalar integrator의 두 step")}>
                <T en={<p>
                    Let <M x="x_{k+1} = x_k + u_k"/>, Q = 1, R = 2 and N = 2. The Riccati equation <M x="P = 1 + 2P/(2 + P)"/> has the solution P = 2, which gives K = P/(R + P) = 1/2 and S = R + P = 4. The prediction
                    matrices are F = (1, 1) and H with the rows (1, 0) and (1, 1). With <M x="\bar Q = \operatorname{diag}(1, 2)"/> the QP is
                </p>} ko={<p>
                    <M x="x_{k+1} = x_k + u_k"/>, Q = 1, R = 2, N = 2라고 하자. Riccati equation <M x="P = 1 + 2P/(2 + P)"/>의 해는 P = 2이고, K = P/(R + P) = 1/2, S = R + P = 4이다. 예측 행렬은 F = (1, 1)이고 H의 행은 (1, 0)과
                    (1, 1)이다. <M x="\bar Q = \operatorname{diag}(1, 2)"/>이므로 QP는 다음과 같다.
                </p>}/>
                <Equation x="\min_{u_0, u_1} \; \tfrac12 \begin{bmatrix} u_0 \\ u_1 \end{bmatrix}^{\!\top} \begin{bmatrix} 5 & 2 \\ 2 & 4 \end{bmatrix} \begin{bmatrix} u_0 \\ u_1 \end{bmatrix} + x_0 \begin{bmatrix} 3 & 2 \end{bmatrix} \begin{bmatrix} u_0 \\ u_1 \end{bmatrix}" terms={[
                    ["u_0, u_1", t("the two planned inputs", "계획한 두 입력")], ["x_0", t("measured state", "측정한 상태")],
                ]}/>
                <T en={<>
                    <p>
                        <b>No active constraint.</b> Setting the gradient to zero gives <M x="5u_0 + 2u_1 = -3x_0"/> and <M x="2u_0 + 4u_1 = -2x_0"/>, hence <M x="u_0 = -x_0/2"/> and{" "}
                        <M x="u_1 = -x_0/4"/>. These are the LQR inputs, since <M x="x_1 = x_0/2"/>.
                    </p>
                    <p>
                        <b>Input limit |u| ≤ 1, x₀ = 2.4.</b> The LQR input −1.2 is not admissible. Assume that <M x="-u_0 \le 1"/> is active with multiplier λ. The second stationarity condition gives{" "}
                        <M x="2(-1) + 4u_1 = -4.8"/>, so <M x="u_1 = -0.7"/>, which is admissible. The first gives <M x="\lambda = 5(-1) + 2(-0.7) + 7.2 = 0.8"/>. Since λ ≥ 0, all KKT conditions hold and the
                        solution is (−1, −0.7). The second input is again the LQR input for <M x="x_1 = 1.4"/>.
                    </p>
                    <p>
                        <b>Limit |x₂| ≤ 0.5 instead, x₀ = 4.</b> The LQR inputs −2 and −1 lead to <M x="x_2 = 1"/>. With the constraint active, <M x="u_0 + u_1 = -3.5"/>, and the multiplier μ enters both stationarity
                        conditions: <M x="5u_0 + 2u_1 + 12 + \mu = 0"/> and <M x="2u_0 + 4u_1 + 8 + \mu = 0"/>. Their difference is <M x="3u_0 - 2u_1 + 4 = 0"/>, hence{" "}
                        <M x="u_0 = -2.2"/>, <M x="u_1 = -1.3"/> and μ = 1.6. The first input already differs from the LQR input −2, although the constraint concerns only the second state. A controller
                        that clips the current input cannot act in this way.
                    </p>
                    <p>
                        The same result follows from the identity above. In terms of v the constraint is <M x="x_2 = 1 + v_0/2 + v_1 \le 0.5"/>, and the point with the smallest norm is{" "}
                        <M x="(v_0, v_1) = (-0.2, -0.4)"/>.
                    </p>
                </>} ko={<>
                    <p>
                        <b>등호가 되는 제약이 없는 경우.</b> Gradient를 0으로 두면 <M x="5u_0 + 2u_1 = -3x_0"/>, <M x="2u_0 + 4u_1 = -2x_0"/>이고 <M x="u_0 = -x_0/2"/>,{" "}
                        <M x="u_1 = -x_0/4"/>이다. <M x="x_1 = x_0/2"/>이므로 이는 LQR의 입력과 같다.
                    </p>
                    <p>
                        <b>입력 제한 |u| ≤ 1, x₀ = 2.4.</b> LQR의 입력 −1.2는 제한을 넘는다. <M x="-u_0 \le 1"/>이 등호가 되고 그 multiplier가 λ라고 가정한다. 둘째 stationarity 조건{" "}
                        <M x="2(-1) + 4u_1 = -4.8"/>에서 <M x="u_1 = -0.7"/>이고 제한을 만족한다. 첫째 조건에서 <M x="\lambda = 5(-1) + 2(-0.7) + 7.2 = 0.8"/>이다. λ ≥ 0이므로 KKT 조건이 모두 성립하고 해는
                        (−1, −0.7)이다. 둘째 입력은 <M x="x_1 = 1.4"/>에서 다시 LQR의 입력과 같다.
                    </p>
                    <p>
                        <b>입력 제한 대신 |x₂| ≤ 0.5, x₀ = 4.</b> LQR의 입력 −2, −1을 쓰면 <M x="x_2 = 1"/>이 된다. 제약이 등호가 되면 <M x="u_0 + u_1 = -3.5"/>이고, multiplier μ가 두 stationarity 조건에 모두 들어간다.
                        즉 <M x="5u_0 + 2u_1 + 12 + \mu = 0"/>, <M x="2u_0 + 4u_1 + 8 + \mu = 0"/>이다. 두 식을 빼면 <M x="3u_0 - 2u_1 + 4 = 0"/>이므로 <M x="u_0 = -2.2"/>,{" "}
                        <M x="u_1 = -1.3"/>, μ = 1.6이다. 제약은 둘째 상태에만 있지만 첫 입력부터 LQR의 입력 −2와 다르다. 현재 입력을 자르기만 하는 제어기는 이렇게 동작할 수 없다.
                    </p>
                    <p>
                        앞의 항등식으로도 같은 결과를 얻는다. v로 나타내면 제약은 <M x="x_2 = 1 + v_0/2 + v_1 \le 0.5"/>이고, 이를 만족하면서 norm이 가장 작은 점은{" "}
                        <M x="(v_0, v_1) = (-0.2, -0.4)"/>이다.
                    </p>
                </>}/>
            </Example>

            <h2>{t("Soft Constraints", "Soft constraint")}</h2>
            <T en={<p>
                A hard limit on the state makes the QP infeasible as soon as a disturbance pushes the cart beyond it, and the controller then has no
                output. The slack ε keeps the problem feasible. A slack should be used only if the limit cannot be met, and whether this is the case depends on the form of the penalty.
            </p>} ko={<p>
                상태의 제한을 반드시 지키게 하면, disturbance로 카트가 제한을 벗어나는 순간 QP가 infeasible이 되어 제어기가 출력을 내지 못한다. Slack
                ε은 문제를 항상 feasible하게 한다. Slack은 제한을 지킬 수 없을 때만 0보다 커야 하는데, 실제로 그렇게 되는지는 penalty의 형태에 달려 있다.
            </p>}/>
            <Theorem title={t("exact penalty", "exact penalty")}>
                <T en={<p>
                    Let U* solve the convex problem with the hard constraints <M x="c_i(U) \le 0"/>, and let <M x="\lambda_i^\star"/> be its multipliers. If{" "}
                    <M x="\rho \ge \lambda_i^\star"/> for every i, then U* together with ε = 0 solves the problem with the constraints <M x="c_i(U) \le \varepsilon_i"/>, <M x="\varepsilon_i \ge 0"/> and the
                    additional cost <M x="\rho \sum_i (\varepsilon_i + \tfrac12 \varepsilon_i^2)"/>.
                </p>} ko={<p>
                    Hard constraint <M x="c_i(U) \le 0"/>이 있는 convex problem의 해를 U*, multiplier를 <M x="\lambda_i^\star"/>라고 하자. 모든 i에서{" "}
                    <M x="\rho \ge \lambda_i^\star"/>이면, U*와 ε = 0은 제약이 <M x="c_i(U) \le \varepsilon_i"/>, <M x="\varepsilon_i \ge 0"/>이고 비용에{" "}
                    <M x="\rho \sum_i (\varepsilon_i + \tfrac12 \varepsilon_i^2)"/>을 더한 문제의 해이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let <M x="\sigma_i"/> be the multiplier of <M x="\varepsilon_i \ge 0"/>. Stationarity with respect to U is the same condition as in the hard problem and holds with{" "}
                    <M x="\lambda = \lambda^\star"/>. Stationarity with respect to <M x="\varepsilon_i"/> reads <M x="\rho(1 + \varepsilon_i) - \lambda_i - \sigma_i = 0"/>. At ε = 0 it gives{" "}
                    <M x="\sigma_i = \rho - \lambda_i^\star \ge 0"/>. Feasibility and complementary slackness carry over from the hard problem. All KKT conditions hold, and for a convex problem they are sufficient. ∎
                </p>} ko={<p>
                    <M x="\varepsilon_i \ge 0"/>의 multiplier를 <M x="\sigma_i"/>라고 하자. U에 대한 stationarity 조건은 원래 문제와 같으므로 <M x="\lambda = \lambda^\star"/>에서 성립한다.{" "}
                    <M x="\varepsilon_i"/>에 대한 조건은 <M x="\rho(1 + \varepsilon_i) - \lambda_i - \sigma_i = 0"/>이고, ε = 0이면 <M x="\sigma_i = \rho - \lambda_i^\star \ge 0"/>이다. Feasibility와
                    complementary slackness는 원래 문제에서 이미 성립한다. KKT 조건이 모두 성립하고, convex problem에서 이는 충분조건이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The linear term is what makes the penalty exact (Kerrigan and Maciejowski, 2000). With the quadratic term alone, stationarity would read{" "}
                <M x="\rho\varepsilon_i = \lambda_i + \sigma_i"/>, so ε = 0 is impossible for an active constraint with a positive multiplier. In the example above, where μ = 1.6 for the limit on <M x="x_2"/>, a weight ρ = 2 leaves ε = 0 and ρ = 1 gives
                ε = 1/7. With the quadratic term alone ε = 1.6/(3.2 + ρ), which is still 0.005 for ρ = 300.
            </p>} ko={<p>
                Penalty를 exact하게 만드는 것은 1차 항이다(Kerrigan and Maciejowski, 2000). 2차 항만 있으면 조건이 <M x="\rho\varepsilon_i = \lambda_i + \sigma_i"/>가 되므로,
                multiplier가 0보다 큰 제약에서는 ε = 0이 될 수 없다. <M x="x_2"/>의 제한에서 μ = 1.6이었던 위의 예제에서는 ρ = 2이면 ε = 0이고 ρ = 1이면 ε = 1/7이다. 2차 항만 쓰면 ε = 1.6/(3.2 + ρ)이며,
                ρ = 300이어도 0.005가 남는다.
            </p>}/>
            <T en={<p>
                The multipliers depend on the state, so ρ must exceed the largest one that occurs in operation. Too large a value makes the QP badly scaled. One slack per step is needed. A single slack for the whole horizon penalises only the largest violation, and a cart outside the limit then stays there, because it would have to move outwards
                briefly before it can return. Input limits stay hard, since the actuator enforces them in any case.
            </p>} ko={<p>
                Multiplier는 상태에 따라 달라지므로 ρ는 운용 중에 나타나는 가장 큰 multiplier보다 커야 한다. 그러나 너무 크면 QP의 scaling이 나빠진다. Slack은 step마다 하나씩 필요하다. Horizon 전체에 slack을 하나만 두면 가장 큰 constraint violation에만 penalty가 붙는다.
                그러면 제한 밖의 카트는 돌아오기 위해 잠시 더 바깥으로 움직여야 하므로 그 자리에 머문다. 입력의 제한은 actuator가 어차피 강제하므로 hard constraint로 둔다.
            </p>}/>

            <h2>{t("Recursive Feasibility", "Recursive feasibility")}</h2>
            <T en={<p>
                A finite horizon does not see what happens after step N. Take <M x="x_{k+1} = 2x_k + u_k"/> with |u| ≤ 1, the hard limit |x| ≤ 2 and N = 1. From x = 1.4 the input −1 leads
                to 1.8, so the problem is feasible. From 1.8 the smallest reachable state is 2.6, and the next problem has no solution. A longer horizon only delays this: for any x &gt; 1 the best input gives a distance 2(x − 1) from 1, twice the
                old one, so the limit is violated sooner or later. The missing element is a condition on the end of the horizon.
            </p>} ko={<p>
                유한한 horizon은 step N 이후에 일어나는 일을 고려하지 못한다. |u| ≤ 1이고 hard constraint가 |x| ≤ 2인 <M x="x_{k+1} = 2x_k + u_k"/>에서 N = 1이라고 하자. x = 1.4에서는 입력 −1로 1.8에 도달하므로 문제가
                feasible이다. 그러나 1.8에서 도달할 수 있는 가장 작은 상태는 2.6이므로 다음 문제에는 해가 없다. Horizon을 늘려도 시점이 늦춰질 뿐이다. x &gt; 1이면 가장 좋은 입력을 써도 1과의 거리가 2(x − 1)로 두 배가
                되므로 언젠가는 제한을 벗어난다. 따라서 horizon의 끝에도 조건이 필요하다.
            </p>}/>
            <Definition title={t("positively invariant set and recursive feasibility", "positively invariant set과 recursive feasibility")}>
                <T en={<p>
                    A set <M x="\mathcal{X}_f"/> is <b>positively invariant</b> for <M x="x_{k+1} = A_K x_k"/> if <M x="x \in \mathcal{X}_f"/> implies <M x="A_K x \in \mathcal{X}_f"/>. An MPC is <b>recursively feasible</b> if
                    feasibility at one instant implies feasibility at the next one in the closed loop.
                </p>} ko={<p>
                    <M x="x \in \mathcal{X}_f"/>이면 <M x="A_K x \in \mathcal{X}_f"/>인 집합 <M x="\mathcal{X}_f"/>를 <M x="x_{k+1} = A_K x_k"/>에 대한 <b>positively invariant set</b>이라고 한다. 한 시점에서 feasible이면
                    closed loop의 다음 시점에서도 feasible인 MPC를 <b>recursively feasible</b>이라고 한다.
                </p>}/>
            </Definition>

            <h2>{t("Stability", "안정성")}</h2>
            <T en={<p>
                The optimal cost serves as Lyapunov function. Consider hard constraints and a terminal constraint <M x="x_N \in \mathcal{X}_f"/>. Mayne et al. (2000) require
                that, for every state in <M x="\mathcal{X}_f"/>, the terminal controller u = −Kx satisfies the constraints, keeps the state in <M x="\mathcal{X}_f"/> and decreases the terminal cost by
                at least the stage cost:
            </p>} ko={<p>
                Optimal cost를 Lyapunov function으로 쓴다. Hard constraint와 terminal constraint <M x="x_N \in \mathcal{X}_f"/>가 있는 MPC를 생각하자. Mayne et
                al.(2000)의 조건은 <M x="\mathcal{X}_f"/>의 모든 상태에서 terminal controller u = −Kx가 제약을 만족하고, 상태를 <M x="\mathcal{X}_f"/> 안에 유지하며, terminal
                cost를 stage cost 이상 줄이는 것이다.
            </p>}/>
            <Equation x="V_f(A_K x) - V_f(x) \le -\ell(x, -Kx) \;\; \forall x \in \mathcal{X}_f \quad\Longrightarrow\quad V_N^\star(x_{k+1}) - V_N^\star(x_k) \le -\ell(x_k, u_k)" terms={[
                ["V_f", t("terminal cost, here ½xᵀPx", "terminal cost. 여기서는 ½xᵀPx")], ["\\mathcal{X}_f", t("new term: terminal set", "새로 추가된 항. terminal set")], ["A_K", t("closed loop A − BK", "closed loop A − BK")],
                ["\\ell", t("stage cost ½(xᵀQx + uᵀRu)", "stage cost ½(xᵀQx + uᵀRu)")], ["V_N^\\star", t("optimal cost with horizon N", "horizon이 N일 때의 optimal cost")],
            ]}/>
            <Theorem title={t("stability with terminal cost and terminal set", "terminal cost와 terminal set이 있을 때의 안정성")}>
                <T en={<p>
                    Let Q and R be positive definite, let <M x="\mathcal{X}_f"/> contain a neighbourhood of the origin, and let the conditions above hold. Then the MPC is recursively feasible, and the
                    origin of the closed loop is asymptotically stable for every initial state in the feasible set <M x="\mathcal{X}_N"/>.
                </p>} ko={<p>
                    Q와 R이 positive definite이고, <M x="\mathcal{X}_f"/>가 원점의 근방을 포함하며, 위의 조건이 성립한다고 하자. 그러면 MPC는 recursively feasible이고, feasible set{" "}
                    <M x="\mathcal{X}_N"/>의 모든 초기 상태에서 closed loop의 원점은 asymptotically stable이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>Feasibility and decrease.</b> Shift the optimal input sequence of step k by one and append <M x="-K x_N"/>. The first N − 1 inputs lead through states that were
                        admissible in the old plan. The appended input is admissible and keeps the last state in <M x="\mathcal{X}_f"/>, because <M x="x_N \in \mathcal{X}_f"/>. The shifted sequence therefore satisfies
                        all constraints at step k + 1. Its cost is{" "}
                        <M x="V_N^\star(x_k) - \ell(x_k, u_k) + [V_f(A_K x_N) - V_f(x_N) + \ell(x_N, -K x_N)]"/>, and the bracket is not positive.
                        The optimal cost at step k + 1 cannot be larger.
                    </p>
                    <p>
                        <b>Convergence.</b> Summing the decrease over all steps shows that <M x="\sum_k \ell(x_k, u_k) \le V_N^\star(x_0)"/>. The sum is finite and{" "}
                        <M x="\ell(x, u) \ge \tfrac12 \lambda_{\min}(Q) \lVert x \rVert^2"/>, where <M x="\lambda_{\min}"/> is the smallest eigenvalue. Hence <M x="x_k \to 0"/>.
                    </p>
                    <p>
                        <b>Stability.</b> For <M x="x \in \mathcal{X}_f"/> the inputs −Kx are feasible for all N steps, and summing the condition on <M x="V_f"/> shows that they cost at most{" "}
                        <M x="V_f(x)"/>. Hence <M x="V_N^\star(x) \le \tfrac12 \lambda_{\max}(P) \lVert x \rVert^2"/> near the origin. As <M x="V_N^\star"/> does not increase,{" "}
                        <M x="\lVert x_k \rVert^2 \le \lVert x_0 \rVert^2 \lambda_{\max}(P)/\lambda_{\min}(Q)"/> for all k, so trajectories that start close to the origin stay close to it. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <b>Feasibility와 감소.</b> Step k의 optimal input sequence를 한 step 당기고 끝에 <M x="-K x_N"/>을 붙인다. 처음 N − 1개의 입력이 지나는 상태는 이전 계획에서 이미 제약을 만족했다.{" "}
                        <M x="x_N \in \mathcal{X}_f"/>이므로 끝에 붙인 입력도 제약을 만족하고 마지막 상태는 <M x="\mathcal{X}_f"/>에 남는다. 따라서 이 sequence는 step k + 1에서 모든 제약을
                        만족한다. 그 비용은 <M x="V_N^\star(x_k) - \ell(x_k, u_k) + [V_f(A_K x_N) - V_f(x_N) + \ell(x_N, -K x_N)]"/>이고 대괄호 안은 0 이하이다. Step k + 1의 optimal cost는 이보다 클 수 없다.
                    </p>
                    <p>
                        <b>수렴.</b> 모든 step의 감소량을 더하면 <M x="\sum_k \ell(x_k, u_k) \le V_N^\star(x_0)"/>이다. 합이 유한하고, 가장 작은 eigenvalue를 <M x="\lambda_{\min}"/>이라고 하면{" "}
                        <M x="\ell(x, u) \ge \tfrac12 \lambda_{\min}(Q) \lVert x \rVert^2"/>이므로 <M x="x_k \to 0"/>이다.
                    </p>
                    <p>
                        <b>안정성.</b> <M x="x \in \mathcal{X}_f"/>이면 입력 −Kx는 N step 동안 feasible이고, <M x="V_f"/>의 조건을 더하면 그 비용은 <M x="V_f(x)"/> 이하이다. 따라서 원점 근처에서{" "}
                        <M x="V_N^\star(x) \le \tfrac12 \lambda_{\max}(P) \lVert x \rVert^2"/>이다. <M x="V_N^\star"/>는 증가하지 않으므로 모든 k에서{" "}
                        <M x="\lVert x_k \rVert^2 \le \lVert x_0 \rVert^2 \lambda_{\max}(P)/\lambda_{\min}(Q)"/>이고, 원점 가까이에서 출발한 trajectory는 원점 가까이에 머문다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                With P from the Riccati equation the condition on <M x="V_f"/> holds with equality. A terminal set is then given by a sublevel set <M x="x^\top P x \le c"/>, which is invariant because{" "}
                <M x="x^\top P x"/> decreases under −Kx. It remains to choose c such that −Kx respects the limits. By the Cauchy–Schwarz inequality the largest value of |a x| on this set is{" "}
                <M x="\sqrt{c\, a P^{-1} a^\top}"/> for a row vector a, which gives
            </p>} ko={<p>
                P가 Riccati equation의 해이면 <M x="V_f"/>의 조건은 등호로 성립한다. 이때 sublevel set <M x="x^\top P x \le c"/>를 terminal set으로 쓸 수 있다. −Kx를 적용하면{" "}
                <M x="x^\top P x"/>가 감소하므로 이 집합은 invariant이다. 남은 일은 −Kx가 제한을 지키도록 c를 정하는 것이다. Row vector a에 대해 이 집합에서 |a x|의 최댓값은 Cauchy–Schwarz 부등식에 의해{" "}
                <M x="\sqrt{c\, a P^{-1} a^\top}"/>이므로 다음을 얻는다.
            </p>}/>
            <Equation x="\mathcal{X}_f = \{ x : x^\top P x \le c \}, \qquad c = \min\!\left( \frac{u_{\max}^2}{K P^{-1} K^\top},\; \frac{p_{\max}^2}{(P^{-1})_{11}} \right)" terms={[
                ["\\mathcal{X}_f", t("terminal set", "terminal set")], ["c", t("new term: level of the terminal set", "새로 추가된 항. terminal set의 level")], ["K, P", t("LQR gain and Riccati matrix", "LQR의 gain과 Riccati 행렬")], ["u_{\\max}, p_{\\max}", t("limits of force and track", "힘과 트랙의 제한")],
                ["(P^{-1})_{11}", t("first diagonal entry of the inverse of P, which belongs to the position", "P의 역행렬에서 위치에 해당하는 첫째 대각 성분")],
            ]}/>
            <T en={<p>
                In the example of the integrator with |u| ≤ 1 this is |x| ≤ 2. Every step can move the state by 1 towards this set, so <M x="\mathcal{X}_N"/> is |x| ≤ 2 + N. A longer
                horizon enlarges the region in which the guarantee holds, at the price of a larger QP. The decrease can also be read off: from x₀ = 2.4 the optimal cost is 5.84 and the stage cost is
                (2.4² + 2 · 1²)/2 = 3.88. At <M x="x_1 = 1.4"/> the optimal cost is 1.96, which is exactly the difference. For the linearised cart-pole with 6 N and 0.6 m the terminal set is xᵀPx ≤ 3.94, which contains poles at rest up to 6.7° at p = 0. The demo does
                not impose this terminal constraint.
            </p>} ko={<p>
                |u| ≤ 1인 integrator 예제에서 이 집합은 |x| ≤ 2이다. Step마다 상태를 이 집합 쪽으로 1만큼 옮길 수 있으므로 <M x="\mathcal{X}_N"/>은 |x| ≤ 2 + N이다. Horizon을 늘리면 안정성이 보장되는 영역이 넓어지지만 QP도
                커진다. 비용의 감소도 확인할 수 있다. x₀ = 2.4에서 optimal cost는 5.84이고 stage cost는 (2.4² + 2 · 1²)/2 = 3.88이다. <M x="x_1 = 1.4"/>에서의 optimal cost는 1.96으로 정확히 그 차이와 같다. 6 N, 0.6 m 제한이 있는
                cart-pole의 선형화 모델에서는 terminal set이 xᵀPx ≤ 3.94이며, p = 0에서 정지한 막대라면 6.7°까지 포함한다. Demo에서는 이
                terminal constraint를 쓰지 않는다.
            </p>}/>
            <T en={<p>
                The terminal cost matters even without constraints. For <M x="x_{k+1} = 2x_k + u_k"/> with Q = R = 1, the horizon N = 1 without terminal cost gives u = 0, and with the terminal weight Q it gives
                the gain 1 and the closed-loop pole 1. Neither is asymptotically stable. The table on the LQR page lists the gains for longer horizons, and with the Riccati matrix as terminal cost every horizon gives the stabilising gain 1.618.
            </p>} ko={<p>
                Terminal cost는 제약이 없을 때에도 중요하다. Q = R = 1인 <M x="x_{k+1} = 2x_k + u_k"/>에서 N = 1이고 terminal cost가 없으면 u = 0이 되고, terminal weight가 Q이면 gain은 1, closed-loop pole도 1이다. 둘 다
                asymptotically stable이 아니다. 더 긴 horizon의 gain은 LQR 페이지의 표에 있다. Terminal cost로 Riccati 행렬을 쓰면 모든 horizon에서 안정화하는 gain 1.618을 얻는다.
            </p>}/>

            <h2>{t("Offset-Free Tracking", "Offset-free tracking")}</h2>
            <T en={<p>
                If the plant is subject to a constant disturbance that the model does not contain, the prediction is wrong at every step and the closed loop settles with an error. The usual remedy
                extends the model by a disturbance state d, which is estimated from the measurements together with x (Pannocchia and Rawlings, 2003):
            </p>} ko={<p>
                모델에 없는 상수 disturbance가 plant에 작용하면 예측이 매 step 틀리고 closed loop에 오차가 남는다. 흔히 쓰는 방법은 disturbance를 나타내는 상태 d를 모델에 추가하고, 측정값에서
                x와 함께 추정하는 것이다(Pannocchia and Rawlings, 2003).
            </p>}/>
            <Equation x="\begin{aligned} x_{k+1} &= A x_k + B u_k + B_d d_k, \\ d_{k+1} &= d_k, \\ y_k &= C x_k + C_d d_k, \end{aligned} \qquad \begin{bmatrix} A - I & B \\ C & 0 \end{bmatrix} \begin{bmatrix} x_s \\ u_s \end{bmatrix} = \begin{bmatrix} -B_d \hat d \\ r - C_d \hat d \end{bmatrix}" terms={[
                ["d_k", t("new term: constant disturbance, with as many components as measurements", "새로 추가된 항. 상수 disturbance. 성분의 수는 측정값의 수와 같다")], ["\\hat d", t("estimate of the disturbance from an observer", "observer로 구한 disturbance의 추정값")],
                ["B_d, C_d", t("new term: model of how d enters state and output", "새로 추가된 항. d가 상태와 출력에 들어오는 방식을 정하는 행렬")], ["x_s, u_s", t("new term: steady state and input that give y = r", "새로 추가된 항. y = r이 되는 steady state와 그때의 입력")],
                ["y_k, C", t("measured output and output matrix", "측정한 출력과 출력 행렬")], ["r", t("reference for y", "y의 reference")], ["A, B, x_k, u_k", t("model, state and input as above", "위에서 정의한 모델, 상태, 입력")],
            ]}/>
            <T en={<p>
                At every instant the observer updates <M x="\hat x"/> and <M x="\hat d"/>, the linear system on the right gives the target, and the MPC problem is solved for the deviations <M x="x - x_s"/> and <M x="u - u_s"/>. If the closed loop is stable and reaches a steady state
                at which no constraint is active, the measured output equals r.
            </p>} ko={<p>
                Sampling instant마다 observer가 <M x="\hat x"/>와 <M x="\hat d"/>를 갱신하고, 오른쪽 linear system에서 목표를 구한 다음, deviation <M x="x - x_s"/>와 <M x="u - u_s"/>에 대해 MPC 문제를 푼다. Closed loop가 안정하고, 등호가 되는
                제약이 없는 steady state에 도달하면 측정한 출력은 r과 같다.
            </p>}/>
            <Proof>
                <T en={<p>
                    The observer updates the disturbance by <M x="\hat d_{k+1} = \hat d_k + L_d (y_k - C\hat x_k - C_d \hat d_k)"/>. In steady state <M x="\hat d"/> is constant, so <M x="L_d (y - \hat y) = 0"/>. The matrix <M x="L_d"/> is square. If it were singular, some
                    combination of the components of <M x="\hat d"/> would never be corrected, and the observer error would not decay. Hence <M x="L_d"/> is invertible and <M x="y = \hat y"/>. The estimate then satisfies the model{" "}
                    <M x="\hat x = A\hat x + Bu + B_d \hat d"/>. Without active constraints <M x="u = u_s - K(\hat x - x_s)"/>, and subtracting the first row of the target equation gives{" "}
                    <M x="\hat x - x_s = (A - BK)(\hat x - x_s)"/>. As A − BK is Schur, <M x="\hat x = x_s"/>. Therefore <M x="y = Cx_s + C_d \hat d = r"/>. ∎
                </p>} ko={<p>
                    Observer는 disturbance를 <M x="\hat d_{k+1} = \hat d_k + L_d (y_k - C\hat x_k - C_d \hat d_k)"/>로 갱신한다. Steady state에서 <M x="\hat d"/>는 상수이므로 <M x="L_d (y - \hat y) = 0"/>이다. <M x="L_d"/>는 정사각행렬이다. 이 행렬이
                    singular이면 <M x="\hat d"/>의 성분을 조합한 어떤 값은 보정되지 않아 observer의 오차가 감쇠하지 않는다. 따라서 <M x="L_d"/>는 invertible이고 <M x="y = \hat y"/>이다. 그러면 추정값은 모델{" "}
                    <M x="\hat x = A\hat x + Bu + B_d \hat d"/>를 만족한다. 등호가 되는 제약이 없으면 <M x="u = u_s - K(\hat x - x_s)"/>이므로, 목표에 대한 식의 첫째 행을 빼면{" "}
                    <M x="\hat x - x_s = (A - BK)(\hat x - x_s)"/>이다. A − BK는 Schur이므로 <M x="\hat x = x_s"/>이고, 따라서 <M x="y = Cx_s + C_d \hat d = r"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For the integrator with a disturbance of 0.5 per step, the law u = −x/2 settles at x = 1. With the disturbance estimated and r = 0 the target is <M x="x_s = 0"/>,{" "}
                <M x="u_s = -0.5"/>, and the law u = −0.5 − x/2 returns the state to zero.
            </p>} ko={<p>
                Step마다 0.5의 disturbance가 더해지는 integrator에서 u = −x/2를 쓰면 x = 1에서 멈춘다. Disturbance를 추정하고 r = 0으로 두면 목표는 <M x="x_s = 0"/>,{" "}
                <M x="u_s = -0.5"/>이고, u = −0.5 − x/2는 상태를 0으로 돌려보낸다.
            </p>}/>

            <Algorithm code={`def mpc(A, B, Q, R, P, N):
    F, H ← prediction matrices with X = F x₀ + H U       # 1
    at every sampling instant:
        x₀ ← measured state
        U, ε ← solve the QP built from x₀                # 2
        apply u₀, the first input of U                   # 3`} steps={[
                {
                    en: "The dynamics are eliminated, so the decision variables are the inputs and the slack variables only. P is the cost matrix of the LQR.",
                    ko: "Dynamics를 소거하므로 decision variable은 입력과 slack variable만 남는다. P는 LQR의 cost matrix이다.",
                },
                {
                    en: "The interior-point method solves the QP with the input limits and the soft limits on the position.",
                    ko: "입력 제한과 위치의 soft constraint가 있는 QP를 interior-point method로 푼다.",
                },
                {
                    en: "The remaining inputs are discarded and the problem is solved again from the next measured state. This receding horizon turns the open-loop plan into feedback.",
                    ko: "나머지 입력은 버리고 다음에 측정한 상태에서 문제를 다시 푼다. 이 receding horizon 방식으로 open-loop 계획이 feedback이 된다.",
                },
            ]}/>

            <h2>{t("Solving within the Sampling Period", "Sampling period 안에 풀기")}</h2>
            <T en={<p>
                The solution must be available before the next sample. The interior-point method needs few iterations, and Table 1 shows that their number hardly depends on N, so the time per
                QP can be predicted from the cost of one iteration. The computing time acts as an input delay. If it is a considerable part of the sampling period, the usual correction is to predict the state one step ahead with the input
                already sent, to solve from the predicted state and to apply the result at the next instant.
            </p>} ko={<p>
                해는 다음 sample이 오기 전에 나와야 한다. Interior-point method에는 iteration이 적게 들고, 표 1에서 보듯 그 수가 N에 거의 의존하지 않으므로 iteration 하나의 계산량으로 QP를 푸는 시간을 예측할 수 있다. 계산 시간은
                input delay로 작용한다. 계산 시간이 sampling period에 비해 짧지 않으면, 이미 보낸 입력으로 한 step 뒤의 상태를 예측하고 그 상태에서 문제를 풀어 다음 sampling instant에 적용하는 방법을 흔히 쓴다.
            </p>}/>
            <T en={<p>
                Consecutive problems differ little. The shifted sequence of the stability proof is a feasible point close to the new optimum and can be used as initial guess, which is called a warm start. Active-set methods and <Link to={to("/algo/admm")}>operator splitting methods</Link> such as OSQP benefit
                directly from it. An interior-point method benefits less, because it needs a start in the interior, whereas the old solution lies on the boundary at every active constraint. The proof also covers early termination. It needs only a
                feasible sequence whose cost does not exceed that of the shifted one, not the optimum (Rawlings, Mayne and Diehl, 2017, section 2.7).
            </p>} ko={<p>
                연속한 두 문제는 거의 같다. 안정성 증명에서 쓴, 한 step 당긴 sequence는 새로운 optimum에 가까운 feasible point이므로 initial guess로 쓸 수 있다. 이를 warm start라고 한다. Active-set method나 OSQP와 같은 <Link to={to("/algo/admm")}>operator splitting method</Link>에서는
                효과가 바로 나타난다. Interior-point method에서는 효과가 작다. 내부의 점에서 시작해야 하는데, 이전 해는 등호가 된 제약의 경계에 있기 때문이다. 위의 증명은 iteration을 일찍 끝낸 경우에도 적용된다. 필요한 것은 optimum이
                아니라, 한 step 당긴 sequence보다 비용이 크지 않은 feasible sequence이기 때문이다(Rawlings, Mayne and Diehl, 2017, 2.7절).
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><MpcLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 2. 49 starts at p₀ = 0.3 m, |θ₀| ≤ 0.3 rad, |ω₀| ≤ 0.9 rad/s, 5 s, force limit 6 N, track limit 0.6 m", "표 2. p₀ = 0.3 m, |θ₀| ≤ 0.3 rad, |ω₀| ≤ 0.9 rad/s인 시작점 49개. 5초, 힘 제한 6 N, 트랙 제한 0.6 m")}</caption>
                <thead><tr><th/><th>{t("pole stays up", "막대가 서 있음")}</th><th>{t("and |p| ≤ 0.61 m", "그리고 |p| ≤ 0.61 m")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("saturated LQR", "saturated LQR")}</th><td>44</td><td>32</td></tr><tr><th>MPC, N = 5</th><td>32</td><td>32</td></tr>
                    <tr><th>MPC, N = 10</th><td>34</td><td>34</td></tr><tr><th>MPC, N = 15</th><td>46</td><td>34</td></tr><tr><th>MPC, N = 25</th><td>42</td><td>34</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Knowledge of the track limit brings two more starts within it than LQR does. No controller in the table keeps the remaining starts both upright and within the limit.
                The table also shows a cost. With a short horizon MPC keeps the cart inside the limit but does not foresee that
                the pole will fall, and saves twelve starts fewer than LQR. The track limit causes this loss: with the limit moved to 50 m, MPC with
                N = 5 saves 44 starts, as LQR does. Horizons beyond 15 bring no further gain, and N = 40 saves 42 starts.
            </p>} ko={<p>
                트랙 제한을 아는 MPC는 LQR보다 두 개 많은 시작점에서 제한을 지킨다. 나머지 시작점은 제한을 지키며 세우는 데 이 표의 어떤 제어기도
                성공하지 못했다. 손해도 있다. Horizon이 짧으면 MPC는 카트를 제한 안에 두지만 막대가 넘어질 것을 예측하지 못하여, LQR보다
                12개 적은 시작점에서만 막대를 세운다. 이 손해는 트랙 제한에서 나온다. 제한을 50 m로 늘리면 N = 5인 MPC도 LQR과 같이 44개에서
                막대를 세운다. Horizon을 15보다 늘려도 더 나아지지 않으며, N = 40에서는 42개이다.
            </p>}/>

            <h2>{t("Choice of the Parameters", "파라미터의 선택")}</h2>
            <T en={<p>
                Q and R are chosen as for LQR, and P is the Riccati matrix that belongs to them. The horizon should cover the time in which constraints are active, since the terminal cost assumes that none is active afterwards. In Table 2 a horizon of 0.25 s is too short for the
                pole and 0.75 s is sufficient. The sampling period is bounded from above by the dynamics and from below by the computing time. A shorter period also needs a larger N for the same time span. Constraints are checked only at the
                sampling instants, so a state may exceed its limit in between, and a small margin compensates for this. ρ has to exceed the multipliers of the hard problem, which can be read from the solver at
                typical states.
            </p>} ko={<p>
                Q와 R은 LQR과 같은 방법으로 정하고 P는 그에 대응하는 Riccati 행렬로 둔다. Terminal cost는 horizon 이후에 등호가 되는 제약이 없다고 가정하므로, horizon은 제약이 등호가 되는 시간을 포함해야 한다. 표 2에서 0.25초의
                horizon은 막대를 세우기에 너무 짧고 0.75초이면 충분하다. Sampling period의 상한은 dynamics로, 하한은 계산 시간으로 정해진다. Sampling period를 줄이면 같은 시간을 예측하는 데 필요한 N도 커진다. 제약은 sampling instant에서만
                확인하므로 그 사이에는 상태가 제한을 넘을 수 있으며, 제한에 작은 margin을 두어 보완한다. ρ는 hard constraint를 쓴 문제의 multiplier보다 커야 하고, 이 값은 대표적인 상태에서 solver의 출력으로 확인할 수 있다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Stability is guaranteed only with a suitable terminal cost and terminal set (Mayne et al., 2000). This implementation has the cost but
                no terminal set, and the plant is nonlinear, so the guarantee does not apply. A QP must also be solved within each sampling
                period. For small problems the solution can be tabulated offline as a piecewise affine function of the state (Bemporad et al., 2002).
                In the example of the integrator with |u| ≤ 1 this function is −x/2 for |x| ≤ 2 and ±1 outside. The number of its regions grows quickly with the number of constraints.
                The page on <Link to={to("/algo/legged-mpc")}>convex MPC for legged robots</Link> applies the condensed form to a trotting robot, whose model changes from step to step.
            </p>} ko={<p>
                안정성은 적절한 terminal cost와 terminal set이 있을 때만 보장된다(Mayne et al., 2000). 이 구현에는 terminal cost만 있고 terminal
                set이 없으며 plant도 비선형이므로 이 보장이 적용되지 않는다. 또한 sampling period 안에 QP를 풀어야 한다. 문제가 작으면 해를 상태에 대한
                piecewise affine function으로 미리 계산해 둘 수 있다(Bemporad et al., 2002). |u| ≤ 1인 integrator 예제에서 이 함수는 |x| ≤ 2이면 −x/2이고 그 밖에서는
                ±1이다. 영역의 수는 제약의 수에 따라 빠르게 늘어난다. Step마다 모델이 달라지는 보행 로봇에 condensed form을 적용하는 방법은 <Link to={to("/algo/legged-mpc")}>다리 로봇의 convex MPC 페이지</Link>에서 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/mpc.py", code: python}, {path: "document/src/engine/mpc.ts", code: typescript}]}/>
            <References works={["mayne", "rawlings", "explicit", "soft", "offset", "fast", "osqp", "cheetah"]}/>
        </>
    )
}

export default Mpc
