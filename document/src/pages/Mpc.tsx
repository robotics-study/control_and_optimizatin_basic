import {T, useTr} from "../i18n"
import {Equation} from "../ui/math"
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
                MPC(model predictive control)는 샘플링 시점마다 유한한 horizon의 최적 제어 문제를 풀어 첫 입력만 적용하고, 이를 반복한다. 입력과
                상태의 제한은 제약으로 들어간다. Dynamics가 선형이고 비용이 2차이면 각 문제는 QP이며, 여기서는 이 사이트의 interior-point method로
                브라우저에서 푼다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="\begin{aligned} \min_{u, \varepsilon} \quad & \tfrac12 \sum_{k=0}^{N-1} \big( x_k^\top Q x_k + u_k^\top R u_k \big) + \tfrac12 x_N^\top P x_N + \rho \sum_{k=1}^{N} \big(\varepsilon_k + \tfrac12 \varepsilon_k^2\big) \\ \text{s.t.} \quad & x_{k+1} = A x_k + B u_k, \quad |u_k| \le u_{\max}, \quad |p_k| \le p_{\max} + \varepsilon_k, \quad \varepsilon_k \ge 0 \end{aligned}" terms={[
                ["x_0", t("measured state, which changes at every instant", "측정한 상태. 시점마다 바뀐다")], ["u_k, x_k", t("planned inputs and predicted states", "계획한 입력과 예측한 상태")],
                ["N", t("new term: horizon", "새로 추가된 항. horizon")], ["Q, R", t("state and input cost, as for LQR", "상태 비용과 입력 비용. LQR과 같다")],
                ["P", t("terminal cost, the Riccati matrix of LQR", "terminal cost. LQR의 Riccati 행렬")], ["p_k", t("cart position", "카트의 위치")],
                ["u_{\\max}, p_{\\max}", t("limits of force and track", "힘과 트랙의 제한")],
                ["\\varepsilon_k, \\rho", t("new term: violation of the track limit and its price, 300", "새로 추가된 항. 트랙 제한의 위반량과 그 가격 300")],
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
                ["F, H", t("new term: free and forced response of the dynamics", "새로 추가된 항. dynamics의 자유 응답과 강제 응답")],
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
                output. The slack ε keeps the problem feasible. The linear part of the price matters: if ρ exceeds the multiplier of the hard
                constraint, the slack stays exactly zero whenever the limit can be met. One slack per step is needed. A single slack for the whole
                horizon prices only the largest violation, and a cart outside the limit then stays there, because it would have to move outwards
                briefly before it can return.
            </p>} ko={<p>
                상태의 제한을 반드시 지키게 하면, 외란으로 카트가 제한을 벗어나는 순간 QP가 infeasible이 되어 제어기가 출력을 내지 못한다. Slack
                ε은 문제를 항상 feasible하게 한다. 여기서 가격의 1차 항이 중요하다. ρ가 원래 제약의 multiplier보다 크면, 제한을 지킬 수 있는 한
                slack은 정확히 0이 된다. Slack은 step마다 하나씩 필요하다. Horizon 전체에 slack을 하나만 두면 가장 큰 위반에만 가격이 매겨진다.
                그러면 제한 밖의 카트는 돌아오기 위해 잠시 더 바깥으로 움직여야 하므로 그 자리에 머문다.
            </p>}/>

            <h2>Demo</h2>
            <MpcLab/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 1. 49 starts at p₀ = 0.3 m, |θ₀| ≤ 0.3 rad, |ω₀| ≤ 0.9 rad/s, 5 s, force limit 6 N, track limit 0.6 m", "표 1. p₀ = 0.3 m, |θ₀| ≤ 0.3 rad, |ω₀| ≤ 0.9 rad/s인 시작점 49개. 5초, 힘 제한 6 N, 트랙 제한 0.6 m")}</caption>
                <thead><tr><th/><th>{t("pole stays up", "막대가 서 있음")}</th><th>{t("and |p| ≤ 0.61 m", "그리고 |p| ≤ 0.61 m")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("clipped LQR", "잘라 낸 LQR")}</th><td>44</td><td>32</td></tr><tr><th>MPC, N = 5</th><td>32</td><td>32</td></tr>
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
                set이 없으며 plant도 비선형이므로 이 보장이 적용되지 않는다. 또한 샘플링 주기 안에 QP를 풀어야 한다. 문제가 작으면 해를 상태에 대한
                piecewise affine function으로 미리 계산해 둘 수 있다(Bemporad et al., 2002).
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/mpc.py", code: python}, {path: "document/src/engine/mpc.ts", code: typescript}]}/>
            <References works={["mayne", "explicit", "cheetah", "osqp"]}/>
        </>
    )
}

export default Mpc
