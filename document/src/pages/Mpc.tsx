import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import MpcLab from "../views/MpcLab"
import python from "../../../python/copt/control/mpc.py?raw"
import typescript from "../engine/mpc.ts?raw"

const Mpc = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Model predictive control (MPC) solves a finite-horizon optimal control problem at every sampling instant, applies the first input and
                repeats. Limits on inputs and states enter as constraints. With linear dynamics and a quadratic cost each problem is a QP, solved
                here in the browser by the interior-point method of this site.
            </p>} ko={<p>
                MPC(model predictive control)는 Sampling instant마다 유한한 horizon의 최적 제어 문제를 풀어 첫 입력만 적용하고, 이를 반복한다. 입력과
                상태의 제한은 제약으로 들어간다. Dynamics가 선형이고 비용이 2차이면 각 문제는 QP이며, 여기서는 이 사이트의 interior-point method로
                브라우저에서 푼다.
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
                P accounts for the cost after the horizon. As long as no constraint is active beyond step N, the finite problem therefore has the same
                solution as the infinite one. In particular MPC without active constraints is identical to LQR for every N, which the tests of the
                repository verify.
            </p>} ko={<p>
                P는 horizon 이후의 비용을 나타낸다. 따라서 step N 이후에 등호가 되는 제약이 없으면 유한한 문제의 해는 무한 horizon 문제의 해와 같다.
                특히 등호가 되는 제약이 전혀 없으면 MPC는 모든 N에서 LQR과 같으며, 저장소의 테스트에서 이를 확인한다.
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
                Only the linear term and the right side of the inequalities depend on the state, so the matrices are computed once. This is the
                condensed form, with 2N variables including the slacks.
            </p>} ko={<p>
                상태에 의존하는 것은 1차 항과 부등식의 우변뿐이므로 행렬은 한 번만 계산한다. 이것이 condensed form이며, slack을 포함한 변수는
                2N개이다.
            </p>}/>

            <h2>{t("Soft Constraints", "Soft constraint")}</h2>
            <T en={<p>
                A hard limit on the state makes the QP infeasible as soon as a disturbance pushes the cart beyond it, and the controller then has no
                output. The slack ε keeps the problem feasible. The linear term makes the penalty exact: if ρ exceeds the multiplier of the hard
                constraint, the slack stays exactly zero whenever the limit can be met. One slack per step is needed. A single slack for the whole horizon penalises only the largest violation, and a cart outside the limit then stays there, because it would have to move outwards
                briefly before it can return.
            </p>} ko={<p>
                상태의 제한을 반드시 지키게 하면, disturbance로 카트가 제한을 벗어나는 순간 QP가 infeasible이 되어 제어기가 출력을 내지 못한다. Slack
                ε은 문제를 항상 feasible하게 한다. 1차 항이 있으면 exact penalty가 된다. 즉 ρ가 원래 제약의 multiplier보다 크면, 제한을 지킬 수 있는 한
                slack은 정확히 0이 된다. Slack은 step마다 하나씩 필요하다. Horizon 전체에 slack을 하나만 두면 가장 큰 constraint violation에만 penalty가 붙는다.
                그러면 제한 밖의 카트는 돌아오기 위해 잠시 더 바깥으로 움직여야 하므로 그 자리에 머문다.
            </p>}/>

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
            <T en={<p>
                <b>Proof.</b> Shift the optimal input sequence of step k by one and append <M x="-K x_N"/>. The result satisfies all constraints at step k + 1, which is
                called recursive feasibility. Its cost is <M x="V_N^\star(x_k) - \ell(x_k, u_k) + [V_f(A_K x_N) - V_f(x_N) + \ell(x_N, -K x_N)]"/>, and the bracket is not positive.
                The optimal cost at step k + 1 cannot be larger. ∎
            </p>} ko={<p>
                <b>증명.</b> Step k의 optimal input sequence를 한 step 당기고 끝에 <M x="-K x_N"/>을 붙인다. 이 sequence는 step k + 1에서 모든 제약을
                만족하며, 이 성질을 recursive feasibility라고 한다. 그 비용은 <M x="V_N^\star(x_k) - \ell(x_k, u_k) + [V_f(A_K x_N) - V_f(x_N) + \ell(x_N, -K x_N)]"/>이고 대괄호 안은 0 이하이다. Step k + 1의 optimal cost는 이보다 클 수 없다. ∎
            </p>}/>
            <T en={<p>
                With P from the Riccati equation the condition on <M x="V_f"/> holds with equality. A terminal set is then given by a sublevel set of xᵀPx on which −Kx
                respects the limits. For the linearised cart-pole with 6 N and 0.6 m this is xᵀPx ≤ 3.94, which contains poles at rest up to 6.7° at p = 0. The demo does
                not impose this terminal constraint.
            </p>} ko={<p>
                P가 Riccati equation의 해이면 <M x="V_f"/>의 조건은 등호로 성립한다. 이때 −Kx가 제한을 지키는 xᵀPx의 sublevel set을 terminal set으로 쓸 수
                있다. 6 N, 0.6 m 제한이 있는 cart-pole의 선형화 모델에서는 xᵀPx ≤ 3.94이며, p = 0에서 정지한 막대라면 6.7°까지 포함한다. Demo에서는 이
                terminal constraint를 쓰지 않는다.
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

            <h2>Demo</h2>
            <DemoBoundary><MpcLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 1. 49 starts at p₀ = 0.3 m, |θ₀| ≤ 0.3 rad, |ω₀| ≤ 0.9 rad/s, 5 s, force limit 6 N, track limit 0.6 m", "표 1. p₀ = 0.3 m, |θ₀| ≤ 0.3 rad, |ω₀| ≤ 0.9 rad/s인 시작점 49개. 5초, 힘 제한 6 N, 트랙 제한 0.6 m")}</caption>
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

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Stability is guaranteed only with a suitable terminal cost and terminal set (Mayne et al., 2000). This implementation has the cost but
                no terminal set, and the plant is nonlinear, so the guarantee does not apply. A QP must also be solved within each sampling
                period. For small problems the solution can be tabulated offline as a piecewise affine function of the state (Bemporad et al., 2002).
            </p>} ko={<p>
                안정성은 적절한 terminal cost와 terminal set이 있을 때만 보장된다(Mayne et al., 2000). 이 구현에는 terminal cost만 있고 terminal
                set이 없으며 plant도 비선형이므로 이 보장이 적용되지 않는다. 또한 sampling period 안에 QP를 풀어야 한다. 문제가 작으면 해를 상태에 대한
                piecewise affine function으로 미리 계산해 둘 수 있다(Bemporad et al., 2002).
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/mpc.py", code: python}, {path: "document/src/engine/mpc.ts", code: typescript}]}/>
            <References works={["mayne", "explicit", "cheetah", "osqp"]}/>
        </>
    )
}

export default Mpc
