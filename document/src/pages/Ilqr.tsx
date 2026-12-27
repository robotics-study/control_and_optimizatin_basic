import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import SwingLab from "../views/SwingLab"
import python from "../../../python/copt/control/ilqr.py?raw"
import typescript from "../engine/ilqr.ts?raw"

const Ilqr = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Swinging a pole up from its hanging position is outside the reach of a single linearisation. The iterative linear quadratic
                regulator (iLQR) linearises the dynamics along a trajectory, solves an LQR problem for the deviation and repeats (Li and Todorov, 2004).
                It is Newton's method adapted to the structure of optimal control.
            </p>} ko={<p>
                매달린 막대를 세우는 swing-up은 한 점에서의 linearization으로 다룰 수 없다. iLQR(iterative linear quadratic regulator)은 trajectory를 따라
                dynamics를 선형화하고, deviation에 대한 LQR 문제를 풀고, 이를 반복한다(Li와 Todorov, 2004). 최적 제어의 구조에 맞춘 Newton's
                method라고 볼 수 있다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="\min_{u_0, \dots, u_{N-1}} \; \tfrac12 \sum_{k=0}^{N-1} \big( \tilde x_k^\top Q \tilde x_k + u_k^\top R u_k \big) + \tfrac12 \tilde x_N^\top Q_f \tilde x_N \quad \text{s.t.} \quad x_{k+1} = f(x_k, u_k)" terms={[
                ["\\tilde x_k", t("deviation of the state from the upright goal", "upright position인 목표와 상태의 deviation")], ["u_k", t("force on the cart", "카트에 가하는 힘")],
                ["f", t("nonlinear dynamics over one step of 0.04 s", "0.04초 한 step의 비선형 dynamics")], ["Q, R", t("running costs", "진행 중의 비용")],
                ["Q_f", t("cost of the last state", "마지막 상태의 비용")], ["N", t("number of steps, 75", "step 수. 75")],
            ]}/>
            <T en={<p>
                Since f is nonlinear, the cost is not convex in the inputs. A solution is in general a local optimum that depends on the initial guess.
            </p>} ko={<p>
                f가 비선형이므로 비용은 입력에 대해 convex가 아니다. 구한 해는 일반적으로 local optimum이며 초기 추정에 의존한다.
            </p>}/>

            <h2>Backward pass</h2>
            <T en={<p>
                Around the current trajectory the cost-to-go V is approximated by a quadratic. One step of dynamic programming expands the cost of
                state and input deviations δx and δu:
            </p>} ko={<p>
                현재 trajectory 주변에서 cost-to-go V를 2차 함수로 근사한다. Dynamic programming의 한 step에서 상태와 입력의 deviation δx, δu에 대한 비용을
                전개하면 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} Q_x &= Q \tilde x + A^\top V'_x, & Q_u &= R u + B^\top V'_x, \\ Q_{xx} &= Q + A^\top V'_{xx} A, & Q_{uu} &= R + B^\top V'_{xx} B + \nu I, & Q_{ux} &= B^\top V'_{xx} A \end{aligned}" terms={[
                ["A, B", t("Jacobians of f at (xₖ, uₖ)", "(xₖ, uₖ)에서 f의 Jacobian")], ["V'_x, V'_{xx}", t("gradient and Hessian of the cost-to-go at step k + 1", "step k + 1에서 cost-to-go의 gradient와 Hessian")],
                ["Q_{(\\cdot)}", t("new term: derivatives of the cost of one step plus the cost-to-go", "새로 추가된 항. 한 step의 비용과 cost-to-go를 더한 것의 도함수")],
                ["\\nu", t("new term: regularization parameter, raised when a step fails and lowered when it succeeds", "새로 추가된 항. regularization parameter. step이 실패하면 키우고 성공하면 줄인다")],
                ["\\tilde x, u", t("state deviation and input of the current trajectory", "현재 trajectory의 상태 deviation과 입력")],
            ]}/>
            <T en={<p>Minimising over δu gives a feedforward term and a feedback gain, and V is propagated to the previous step:</p>}
               ko={<p>δu에 대해 최소화하면 feedforward 항과 feedback gain을 얻고, V를 앞 step으로 전달한다.</p>}/>
            <Equation x="\delta u = -k - K \delta x, \quad k = Q_{uu}^{-1} Q_u, \quad K = Q_{uu}^{-1} Q_{ux}, \qquad V_x = Q_x - Q_{ux}^\top k, \quad V_{xx} = Q_{xx} - Q_{ux}^\top K" terms={[
                ["k", t("new term: feedforward correction", "새로 추가된 항. feedforward 보정")], ["K", t("feedback gain, the LQR gain of the linearised problem", "feedback gain. linearized problem의 LQR gain")],
                ["V_x, V_{xx}", t("derivatives of the cost-to-go at step k", "step k에서 cost-to-go의 도함수")], ["\\delta x, \\delta u", t("deviations from the current trajectory", "현재 trajectory에서의 deviation")],
            ]}/>

            <h2>Forward pass</h2>
            <T en={<p>
                The new inputs <M x="u_k - s k_k - K_k (\hat x_k - x_k)"/> are applied to the true nonlinear dynamics, where x̂ is the new state. The
                step size s is reduced until the cost decreases, as in backtracking. The result always satisfies the dynamics.
            </p>} ko={<p>
                새 입력 <M x="u_k - s k_k - K_k (\hat x_k - x_k)"/>를 원래의 비선형 dynamics에 적용한다. x̂는 새 상태이다. Backtracking에서처럼
                비용이 감소할 때까지 step size s를 줄인다. 결과는 항상 dynamics를 만족한다.
            </p>}/>
            <T en={<p>
                iLQR omits the second derivatives of f. Including them gives differential dynamic programming (Mayne, 1966), which converges
                quadratically near a solution but needs more computation per iteration and more regularisation. The cost of an iteration grows linearly
                with N, whereas a dense Newton step on all inputs grows with N³.
            </p>} ko={<p>
                iLQR은 f의 2차 도함수를 생략한다. 이를 포함하면 differential dynamic programming이 된다(Mayne, 1966). 해 근처에서 제곱으로
                수렴하지만 반복마다 계산이 많고 regularization도 더 필요하다. 한 반복의 계산량은 N에 비례하지만, 모든 입력에 대한 dense Newton step은 N³에
                비례한다.
            </p>}/>

            <Algorithm code={`def ilqr(f, x₀, U):
    X ← rollout of U from x₀;   ν ← 1
    repeat:
        for k in N−1, …, 0:                              # 1
            linearise f at (xₖ, uₖ) and compute kₖ, Kₖ
        for a in 1, 0.5, 0.25, 0.1, 0.03:                # 2
            x̂₀ ← x₀
            for k in 0, …, N−1:
                ûₖ ← uₖ − a kₖ − Kₖ(x̂ₖ − xₖ)
                x̂ₖ₊₁ ← f(x̂ₖ, ûₖ)
            if the cost decreases: break
        if the cost decreased:
            X, U ← X̂, Û;   ν ← ν / 5                     # 3
        else: ν ← 10 ν                                   # 4
    until the relative decrease is small`} steps={[
                {
                    en: "The backward pass is a Riccati recursion along the current trajectory, regularised by ν.",
                    ko: "Backward pass는 현재 trajectory를 따르는 Riccati recursion이며 ν로 regularization한다.",
                },
                {
                    en: "The forward pass simulates the nonlinear dynamics. The line search scales the feedforward term only.",
                    ko: "Forward pass는 비선형 dynamics를 시뮬레이션한다. Line search는 feedforward 항의 크기만 조절한다.",
                },
                {
                    en: "An accepted trajectory becomes the next linearisation point, and the regularisation decreases.",
                    ko: "받아들인 trajectory가 다음 linearization 지점이 되며, regularization을 줄인다.",
                },
                {
                    en: "If no step size lowers the cost, the regularisation increases and the backward pass is repeated.",
                    ko: "어떤 step size로도 비용이 줄지 않으면 regularization을 늘리고 backward pass를 다시 계산한다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><SwingLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <T en={<p>
                Starting from zero input the cost falls from 2010.9 to 41.5 in 94 accepted iterations, with a stopping tolerance of 1e-5 relative
                decrease. The final state is within 0.01 of the goal in every component, and the largest force is 13.2 N. The back-and-forth motion of the cart, which pumps energy into the pole, is not prescribed by the cost and results from the optimisation. When the start is perturbed, the plan alone misses the goal, while the
                gains K, a by-product of the backward pass, bring the pole back to the planned trajectory for small errors.
            </p>} ko={<p>
                입력 0에서 시작하여 비용이 2010.9에서 41.5로 줄어든다. 받아들인 반복은 94회이고, 상대 감소량이 1e-5보다 작아지면 멈춘다. 마지막
                상태는 모든 성분에서 목표와의 차이가 0.01 이내이고 최대 힘은 13.2 N이다. 카트를 좌우로 움직여 막대의 에너지를 키우는 동작은 cost에 따로 넣지 않았으며 최적화의 결과로 나온다. 시작 상태에 오차를 주면 계획한 입력만으로는 목표를 놓친다. Backward pass에서 함께 얻은 gain K를
                쓰면 작은 오차에서는 계획한 trajectory로 돌아온다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The basic algorithm has no constraints. Input limits can be added by solving a small box-constrained QP in the backward pass, and general
                constraints by barrier or augmented Lagrangian terms. Tassa et al. (2012) run the method as MPC by repeating a few iterations at every
                sampling instant.
            </p>} ko={<p>
                기본 알고리즘에는 제약이 없다. 입력 제한은 backward pass에서 작은 box-constrained QP를 풀어 추가하고, 일반적인 제약은 barrier나
                augmented Lagrangian 항으로 추가한다. Tassa et al.(2012)은 sampling instant마다 몇 번씩 반복하여 이 방법을 MPC로 실행한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/ilqr.py", code: python}, {path: "document/src/engine/ilqr.ts", code: typescript}]}/>
            <References works={["li", "ddp", "tassa"]}/>
        </>
    )
}

export default Ilqr
