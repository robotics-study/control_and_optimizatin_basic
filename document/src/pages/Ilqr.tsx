import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import SwingLab from "../views/SwingLab"
import python from "../../../python/copt/control/ilqr.py?raw"
import typescript from "../engine/ilqr.ts?raw"

const Ilqr = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Swinging a pole up from its hanging position is outside the reach of a single linearization. The iterative linear quadratic
                regulator (iLQR) linearizes the dynamics along a trajectory, solves an LQR problem for the deviation and repeats (Li and Todorov, 2004).
                It is Newton's method adapted to the structure of optimal control.
            </p>} ko={<p>
                매달린 막대를 세우는 swing-up은 한 점에서의 linearization으로 다룰 수 없다. iLQR(iterative linear quadratic regulator)은 trajectory를 따라
                dynamics를 선형화하고, deviation에 대한 LQR 문제를 풀고, 이를 반복한다(Li와 Todorov, 2004). 최적 제어의 구조에 맞춘 Newton's
                method라고 볼 수 있다.
            </p>}/>

            <T en={<p>
                LQR and linear MPC use one linear model around the upright state. During a swing-up the angle covers a range of π, and at θ = π/2 the acceleration of the cart has no effect on the angular acceleration of the
                pole at all. No single pair (A, B) describes this motion. The problem therefore keeps the nonlinear dynamics and looks for a whole trajectory.
            </p>} ko={<p>
                LQR과 선형 MPC는 upright position 주변의 선형 모델 하나를 쓴다. Swing-up에서는 각도가 π만큼 변하며, θ = π/2에서는 카트의 가속도가 막대의 각가속도에 전혀 영향을 주지 못한다. 한 쌍의 (A, B)로는 이 운동을 나타낼 수
                없다. 따라서 비선형 dynamics를 그대로 두고 trajectory 전체를 구한다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="\min_{u_0, \dots, u_{N-1}} \; \tfrac12 \sum_{k=0}^{N-1} \big( \tilde x_k^\top Q \tilde x_k + u_k^\top R u_k \big) + \tfrac12 \tilde x_N^\top Q_f \tilde x_N \quad \text{s.t.} \quad x_{k+1} = f(x_k, u_k)" terms={[
                ["\\tilde x_k", t("deviation of the state from the upright goal", "upright position인 목표와 상태의 deviation")], ["u_k", t("force on the cart", "카트에 가하는 힘")],
                ["f", t("nonlinear dynamics over one step of 0.04 s", "0.04초 한 step의 비선형 dynamics")], ["Q, R", t("running costs", "진행 중의 비용")],
                ["Q_f", t("cost of the last state", "마지막 상태의 비용")], ["N", t("number of steps, 75", "step 수. 75")],
            ]}/>
            <T en={<p>
                Given are x₀, the dynamics f and the costs. Sought is the input sequence. The states follow from the inputs by simulation, which is called a rollout, so the cost is a function J(U) of the inputs alone.
                Since f is nonlinear, the cost is not convex in the inputs. A solution is in general a local optimum that depends on the initial guess.
            </p>} ko={<p>
                x₀, dynamics f, 비용이 주어지고 입력 sequence를 구한다. 입력이 정해지면 시뮬레이션으로 상태가 정해지며, 이를 rollout이라고 한다. 따라서 비용은 입력만의 함수 J(U)이다.
                f가 비선형이므로 비용은 입력에 대해 convex가 아니다. 구한 해는 일반적으로 local optimum이며 초기 추정에 의존한다.
            </p>}/>

            <h2>{t("Local Quadratic Model", "Local quadratic model")}</h2>
            <T en={<p>
                The Bellman equation holds for nonlinear dynamics too, but its solution V is not quadratic and cannot be stored for all states. iLQR approximates V only near the current trajectory. For one step k, let V′ be the cost-to-go at
                step k + 1. The cost of deviating from the current state and input by δx and δu is
            </p>} ko={<p>
                Bellman equation은 비선형 dynamics에서도 성립하지만 그 해 V는 2차 함수가 아니며 모든 상태에 대해 저장할 수도 없다. iLQR은 현재 trajectory 근처에서만 V를 근사한다. Step k에서, step k + 1의 cost-to-go를 V′라고
                하자. 현재 상태와 입력에서 δx, δu만큼 벗어날 때의 비용은 다음과 같다.
            </p>}/>
            <Equation x="\mathcal{Q}(\delta x, \delta u) = \ell(x + \delta x, u + \delta u) + V'\big(f(x + \delta x, u + \delta u)\big)" terms={[
                ["\\mathcal{Q}", t("new term: cost of one step plus the cost-to-go, as a function of the deviations", "새로 추가된 항. deviation의 함수로 나타낸, 한 step의 비용과 cost-to-go의 합")], ["\\ell", t("stage cost, here half the quadratic cost of the state deviation and the input", "stage cost. 여기서는 상태의 deviation과 입력에 대한 2차 비용의 절반")], ["V'", t("cost-to-go at step k + 1", "step k + 1의 cost-to-go")],
                ["x, u", t("state and input of the current trajectory at step k", "step k에서 현재 trajectory의 상태와 입력")], ["\\delta x, \\delta u", t("deviations from the current trajectory", "현재 trajectory에서의 deviation")], ["f", t("dynamics of one step", "한 step의 dynamics")],
            ]}/>
            <T en={<p>
                It is expanded to second order. With the Jacobians A and B the next state deviates by <M x="\delta x' = A\,\delta x + B\,\delta u + (\text{second order})"/>. Insert this into{" "}
                <M x="V'(x' + \delta x') \approx V' + V_x'^\top \delta x' + \tfrac12 \delta x'^\top V'_{xx} \delta x'"/> and collect the terms:
            </p>} ko={<p>
                이를 2차까지 전개한다. Jacobian A와 B를 쓰면 다음 상태의 deviation은 <M x="\delta x' = A\,\delta x + B\,\delta u + (\text{second order})"/>이다. 이를{" "}
                <M x="V'(x' + \delta x') \approx V' + V_x'^\top \delta x' + \tfrac12 \delta x'^\top V'_{xx} \delta x'"/>에 대입하고 항을 모은다.
            </p>}/>
            <T en={<ul>
                <li>Terms linear in δx come from the cost, <M x="Q\tilde x"/>, and from <M x="V_x'^\top A\,\delta x"/>. They form <M x="Q_x"/>.</li>
                <li>Terms linear in δu are <M x="Ru"/> and <M x="B^\top V'_x"/>. They form <M x="Q_u"/>.</li>
                <li>The quadratic terms of the cost and <M x="\tfrac12 (A\delta x + B\delta u)^\top V'_{xx} (A\delta x + B\delta u)"/> give the three second derivatives. The mixed term appears twice and yields <M x="\delta u^\top B^\top V'_{xx} A\, \delta x"/>.</li>
                <li>The second-order part of δx′ is multiplied by <M x="V'_x"/>. iLQR omits this contribution, whose effect is discussed below.</li>
            </ul>} ko={<ul>
                <li>δx의 1차 항은 비용에서 나온 <M x="Q\tilde x"/>와 <M x="V_x'^\top A\,\delta x"/>이다. 합하면 <M x="Q_x"/>이다.</li>
                <li>δu의 1차 항은 <M x="Ru"/>와 <M x="B^\top V'_x"/>이다. 합하면 <M x="Q_u"/>이다.</li>
                <li>비용의 2차 항과 <M x="\tfrac12 (A\delta x + B\delta u)^\top V'_{xx} (A\delta x + B\delta u)"/>에서 세 개의 2차 도함수를 얻는다. 교차항은 두 번 나오므로 <M x="\delta u^\top B^\top V'_{xx} A\, \delta x"/>가 된다.</li>
                <li>δx′의 2차 부분에는 <M x="V'_x"/>가 곱해진다. iLQR은 이 항을 생략한다. 그 영향은 아래에서 다룬다.</li>
            </ul>}/>
            <Equation x="\begin{aligned} Q_x &= Q \tilde x + A^\top V'_x, & Q_u &= R u + B^\top V'_x, \\ Q_{xx} &= Q + A^\top V'_{xx} A, & Q_{uu} &= R + B^\top V'_{xx} B, & Q_{ux} &= B^\top V'_{xx} A \end{aligned}" terms={[
                ["A, B", t("Jacobians of f at (xₖ, uₖ)", "(xₖ, uₖ)에서 f의 Jacobian")], ["V'_x, V'_{xx}", t("gradient and Hessian of the cost-to-go at step k + 1", "step k + 1에서 cost-to-go의 gradient와 Hessian")],
                ["Q_{(\\cdot)}", t("new term: first and second derivatives of 𝒬 at δx = 0, δu = 0", "새로 추가된 항. δx = 0, δu = 0에서 𝒬의 1차, 2차 도함수")], ["Q, R", t("running costs, without subscript", "아래 첨자가 없는 Q, R은 진행 중의 비용")],
                ["\\tilde x, u", t("state deviation from the goal and input of the current trajectory", "현재 trajectory에서 상태와 목표의 deviation, 그리고 입력")],
            ]}/>

            <h2>Backward pass</h2>
            <T en={<p>
                At the last step the cost-to-go is the final cost, so <M x="V_x = Q_f \tilde x_N"/> and <M x="V_{xx} = Q_f"/>. For the earlier steps the model is minimized over δu. Its gradient{" "}
                <M x="Q_u + Q_{ux}\delta x + Q_{uu}\delta u"/> vanishes for
            </p>} ko={<p>
                마지막 step의 cost-to-go는 마지막 상태의 비용이므로 <M x="V_x = Q_f \tilde x_N"/>, <M x="V_{xx} = Q_f"/>이다. 그 앞의 step에서는 이 모델을 δu에 대해 최소화한다. Gradient{" "}
                <M x="Q_u + Q_{ux}\delta x + Q_{uu}\delta u"/>를 0으로 두면 다음을 얻는다.
            </p>}/>
            <Equation x="\begin{gathered} \delta u = -k - K \delta x, \qquad k = Q_{uu}^{-1} Q_u, \qquad K = Q_{uu}^{-1} Q_{ux}, \\ V_x = Q_x - Q_{ux}^\top k, \qquad V_{xx} = Q_{xx} - Q_{ux}^\top K \end{gathered}" terms={[
                ["k", t("new term: feedforward correction", "새로 추가된 항. feedforward 보정")], ["K", t("feedback gain, the LQR gain of the linearized problem", "feedback gain. linearized problem의 LQR gain")],
                ["V_x, V_{xx}", t("derivatives of the cost-to-go at step k", "step k에서 cost-to-go의 도함수")], ["\\delta x, \\delta u", t("deviations from the current trajectory", "현재 trajectory에서의 deviation")], ["Q_{(\\cdot)}", t("derivatives of 𝒬 as above", "위에서 정의한 𝒬의 도함수")],
            ]}/>
            <Proof title={t("value update and positive definiteness", "value update와 positive definite 여부")}>
                <T en={<p>
                    Completing the square turns the terms with δu into{" "}
                    <M x="\tfrac12 (\delta u + k + K\delta x)^\top Q_{uu} (\delta u + k + K\delta x) - \tfrac12 (k + K\delta x)^\top Q_{uu} (k + K\delta x)"/>. At the minimizer the first part is zero. Expanding the second with{" "}
                    <M x="Q_{uu}k = Q_u"/> and <M x="Q_{uu}K = Q_{ux}"/> gives the constant <M x="-\tfrac12 Q_u^\top k"/>, the linear term <M x="-(Q_{ux}^\top k)^\top \delta x"/> and the quadratic term{" "}
                    <M x="-\tfrac12 \delta x^\top Q_{ux}^\top K \delta x"/>. Adding <M x="Q_x"/> and <M x="Q_{xx}"/> yields the update. If <M x="V'_{xx} \succeq 0"/>, then <M x="Q_{uu} \succeq R \succ 0"/>, so the inverse exists. The quadratic part
                    of 𝒬 is then a sum of nonnegative terms, and so is its minimum <M x="\tfrac12\delta x^\top V_{xx}\delta x"/>. By induction from <M x="Q_f \succeq 0"/> this holds for all steps. ∎
                </p>} ko={<p>
                    δu가 들어 있는 항을 완전제곱으로 정리하면{" "}
                    <M x="\tfrac12 (\delta u + k + K\delta x)^\top Q_{uu} (\delta u + k + K\delta x) - \tfrac12 (k + K\delta x)^\top Q_{uu} (k + K\delta x)"/>이다. Minimizer에서 첫째 부분은 0이다. <M x="Q_{uu}k = Q_u"/>와{" "}
                    <M x="Q_{uu}K = Q_{ux}"/>를 써서 둘째 부분을 전개하면 상수항 <M x="-\tfrac12 Q_u^\top k"/>, 1차 항 <M x="-(Q_{ux}^\top k)^\top \delta x"/>, 2차 항{" "}
                    <M x="-\tfrac12 \delta x^\top Q_{ux}^\top K \delta x"/>를 얻는다. 여기에 <M x="Q_x"/>와 <M x="Q_{xx}"/>를 더하면 위의 식이 된다. <M x="V'_{xx} \succeq 0"/>이면 <M x="Q_{uu} \succeq R \succ 0"/>이므로 역행렬이 있다.
                    이때 𝒬의 2차 부분은 0 이상인 항의 합이고 그 최솟값 <M x="\tfrac12\delta x^\top V_{xx}\delta x"/>도 0 이상이다. <M x="Q_f \succeq 0"/>에서 시작하는 귀납법으로 모든 step에서 성립한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The formula for <M x="V_{xx}"/> is the Riccati recursion of the LQR page with matrices A and B that change along the trajectory. New are the gradients <M x="V_x"/> and the feedforward term k, which appear because the current trajectory is not yet optimal. If f is linear and the
                cost quadratic, the model is exact and one iteration gives the solution of the LQR problem.
            </p>} ko={<p>
                <M x="V_{xx}"/>의 식은 LQR 페이지의 Riccati recursion과 같고, A와 B가 trajectory를 따라 변한다는 점만 다르다. 새로운 것은 gradient <M x="V_x"/>와 feedforward 항 k이며, 현재 trajectory가 아직 최적이 아니기 때문에
                나타난다. f가 선형이고 비용이 2차이면 모델이 정확하므로 iteration 한 번으로 LQR 문제의 해를 얻는다.
            </p>}/>

            <h2>Forward pass</h2>
            <T en={<p>
                The new inputs <M x="u_k - s k_k - K_k (\hat x_k - x_k)"/> are applied to the true nonlinear dynamics, where <M x="\hat x"/> is the new state. The
                step size s is reduced until the cost decreases, as in backtracking. The result always satisfies the dynamics.
            </p>} ko={<p>
                새 입력 <M x="u_k - s k_k - K_k (\hat x_k - x_k)"/>를 원래의 비선형 dynamics에 적용한다. <M x="\hat x"/>는 새 상태이다. Backtracking에서처럼
                비용이 감소할 때까지 step size s를 줄인다. 결과는 항상 dynamics를 만족한다.
            </p>}/>
            <T en={<p>
                The feedback term matters here. Without it the new states drift away from the old ones, along which the model was built. With it the deviation is corrected at every step. The next result states how much the cost
                should fall and shows that the search cannot fail for small s.
            </p>} ko={<p>
                여기서 feedback 항이 중요하다. Feedback이 없으면 새 상태가 이전 상태에서 점점 멀어지는데, 모델은 이전 상태 근처에서 만든 것이다. Feedback이 있으면 deviation이 매 step 보정된다. 다음 결과는 비용이 얼마나 줄어들지를
                나타내며, s가 충분히 작으면 비용이 반드시 줄어든다는 것도 보여 준다.
            </p>}/>
            <Theorem title={t("expected reduction", "expected reduction")}>
                <T en={<p>For the quadratic model the change of the cost along the step size s is</p>} ko={<p>Quadratic model에서 step size s에 따른 비용의 변화는 다음과 같다.</p>}/>
                <Equation x="\Delta J(s) = -s \sum_{k=0}^{N-1} k_k^\top Q_{u,k} + \frac{s^2}{2} \sum_{k=0}^{N-1} k_k^\top Q_{uu,k}\, k_k = -\Big(s - \frac{s^2}{2}\Big) \sum_{k=0}^{N-1} Q_{u,k}^\top Q_{uu,k}^{-1} Q_{u,k}" terms={[
                    ["\\Delta J(s)", t("new term: predicted change of the cost", "새로 추가된 항. 예측한 비용의 변화")], ["s", t("step size between 0 and 1", "0과 1 사이의 step size")], ["k_k", t("feedforward correction at step k", "step k의 feedforward 보정")], ["Q_{u,k}, Q_{uu,k}", t("derivatives of 𝒬 at step k", "step k에서 𝒬의 도함수")], ["N", t("number of steps", "step 수")],
                ]}/>
                <T en={<p>
                    The derivative at s = 0 is also that of the true cost J. Unless all <M x="Q_{u,k}"/> are zero, the true cost therefore decreases for sufficiently small s. If all are zero, the trajectory is a stationary point of J.
                </p>} ko={<p>
                    s = 0에서의 미분은 실제 비용 J의 미분과도 같다. 따라서 모든 <M x="Q_{u,k}"/>가 0인 경우를 제외하면, s가 충분히 작을 때 실제 비용이 감소한다. 모두 0이면 이 trajectory는 J의 stationary point이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>Model.</b> Insert δu = −sk − Kδx into the square of the previous proof. The first part becomes <M x="\tfrac12 (1 - s)^2 k^\top Q_{uu} k"/>, which does not depend on δx. Compared with the minimizer, each step thus adds
                        this constant, and the gradients and Hessians of V are those of the backward pass for every s. A step contributes <M x="-\tfrac12 k^\top Q_{uu} k + \tfrac12 (1 - s)^2 k^\top Q_{uu} k = (\tfrac{s^2}{2} - s) k^\top Q_{uu} k"/>, and{" "}
                        <M x="Q_{uu}k = Q_u"/> gives both forms.
                    </p>
                    <p>
                        <b>True cost.</b> Let W<sub>k</sub>(x) be the true cost from state x at step k if the inputs <M x="u_k - K_k(\hat x_k - x_k)"/> are applied. By the chain rule its gradient at <M x="x_k"/> is{" "}
                        <M x="Q\tilde x + A^\top \nabla W_{k+1} - K^\top(Ru + B^\top \nabla W_{k+1})"/>. The backward pass computes <M x="V_x = Q_x - Q_{ux}^\top k = Q_x - K^\top Q_u"/>, which is the same recursion with the same start{" "}
                        <M x="Q_f \tilde x_N"/>. Hence <M x="V_x = \nabla W_k"/> without approximation, and <M x="Q_u"/> is the derivative of the true cost with respect to the input at step k when the later inputs react through K. Changing the inputs by{" "}
                        <M x="-s k_k"/> changes J by <M x="-s\sum_k k_k^\top Q_{u,k}"/> to first order. If all <M x="Q_{u,k}"/> vanish, the terms with K vanish as well, and <M x="Q_{u,k}"/> is the partial derivative of J(U) with respect to <M x="u_k"/>. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <b>모델.</b> 앞의 증명의 완전제곱 식에 δu = −sk − Kδx를 대입한다. 첫째 부분은 <M x="\tfrac12 (1 - s)^2 k^\top Q_{uu} k"/>가 되고 δx에 의존하지 않는다. 따라서 minimizer를 쓸 때와 비교하면 step마다 이 상수가 더해질 뿐이고, V의 gradient와
                        Hessian은 s와 관계없이 backward pass의 값과 같다. 한 step의 기여는 <M x="-\tfrac12 k^\top Q_{uu} k + \tfrac12 (1 - s)^2 k^\top Q_{uu} k = (\tfrac{s^2}{2} - s) k^\top Q_{uu} k"/>이고, <M x="Q_{uu}k = Q_u"/>를 쓰면 두 식을 얻는다.
                    </p>
                    <p>
                        <b>실제 비용.</b> Step k의 상태 x에서 입력 <M x="u_k - K_k(\hat x_k - x_k)"/>를 적용할 때의 실제 비용을 W<sub>k</sub>(x)라고 하자. Chain rule에 의해 <M x="x_k"/>에서의 gradient는{" "}
                        <M x="Q\tilde x + A^\top \nabla W_{k+1} - K^\top(Ru + B^\top \nabla W_{k+1})"/>이다. Backward pass에서 계산하는 <M x="V_x = Q_x - Q_{ux}^\top k = Q_x - K^\top Q_u"/>는 시작값이 <M x="Q_f \tilde x_N"/>으로 같은, 동일한
                        재귀식이다. 따라서 근사 없이 <M x="V_x = \nabla W_k"/>이고, <M x="Q_u"/>는 이후의 입력이 K를 통해 반응할 때 step k의 입력에 대한 실제 비용의 미분이다. 입력을 <M x="-s k_k"/>만큼 바꾸면 J는 1차까지{" "}
                        <M x="-s\sum_k k_k^\top Q_{u,k}"/>만큼 변한다. 모든 <M x="Q_{u,k}"/>가 0이면 K가 들어 있는 항도 0이 되고, <M x="Q_{u,k}"/>는 <M x="u_k"/>에 대한 J(U)의 partial derivative이다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                Tassa et al. (2012) accept a step if the ratio of the actual to the expected reduction exceeds a small constant. A ratio near 1 means that the model describes the problem well. The implementation of this page uses the weaker test that the cost decreases at all.
            </p>} ko={<p>
                Tassa et al.(2012)은 실제 감소량과 expected reduction의 비가 작은 상수보다 크면 step을 받아들인다. 비가 1에 가까우면 모델이 문제를 잘 나타낸다는 뜻이다. 이 페이지의 구현에서는 비용이 줄어들기만 하면 받아들이는 더 약한 조건을 쓴다.
            </p>}/>
            <Example title={t("one iteration by hand", "손으로 계산하는 한 번의 iteration")}>
                <T en={<>
                    <p>
                        Let <M x="f(x, u) = x^2 + u"/>, N = 2, x₀ = 1, the goal 0 and <M x="Q = R = Q_f = 1"/>. The initial inputs (0, 0) give the states (1, 1, 1) and the cost ½(1 + 1) + ½ = 1.5. The Jacobians are A = 2x = 2 and B = 1 at both steps.
                    </p>
                    <p>
                        <b>Backward pass.</b> The start is <M x="V_x = 1"/>, <M x="V_{xx} = 1"/>.
                    </p>
                </>} ko={<>
                    <p>
                        <M x="f(x, u) = x^2 + u"/>, N = 2, x₀ = 1이고 목표는 0, <M x="Q = R = Q_f = 1"/>이라고 하자. 초기 입력 (0, 0)에서 상태는 (1, 1, 1), 비용은 ½(1 + 1) + ½ = 1.5이다. 두 step 모두 Jacobian은 A = 2x = 2, B = 1이다.
                    </p>
                    <p>
                        <b>Backward pass.</b> <M x="V_x = 1"/>, <M x="V_{xx} = 1"/>에서 시작한다.
                    </p>
                </>}/>
                <table>
                    <thead><tr><th/><th>step 1</th><th>step 0</th></tr></thead>
                    <tbody>
                        <tr><th><M x="Q_x"/></th><td>1 + 2 · 1 = 3</td><td>1 + 2 · 2 = 5</td></tr>
                        <tr><th><M x="Q_u"/></th><td>0 + 1 = 1</td><td>0 + 2 = 2</td></tr>
                        <tr><th><M x="Q_{xx}"/></th><td>1 + 4 · 1 = 5</td><td>1 + 4 · 3 = 13</td></tr>
                        <tr><th><M x="Q_{uu}"/></th><td>1 + 1 = 2</td><td>1 + 3 = 4</td></tr>
                        <tr><th><M x="Q_{ux}"/></th><td>2 · 1 = 2</td><td>2 · 3 = 6</td></tr>
                        <tr><th><M x="k = Q_u / Q_{uu}"/></th><td>0.5</td><td>0.5</td></tr>
                        <tr><th><M x="K = Q_{ux} / Q_{uu}"/></th><td>1</td><td>1.5</td></tr>
                        <tr><th><M x="V_x = Q_x - Q_{ux} k"/></th><td>3 − 1 = 2</td><td>5 − 3 = 2</td></tr>
                        <tr><th><M x="V_{xx} = Q_{xx} - Q_{ux} K"/></th><td>5 − 2 = 3</td><td>13 − 9 = 4</td></tr>
                    </tbody>
                </table>
                <T en={<>
                    <p>
                        <b>Forward pass with s = 1.</b> At step 0 the state is unchanged, so <M x="\hat u_0"/> = −0.5 and <M x="\hat x_1"/> = 1 − 0.5 = 0.5. The deviation is δx = −0.5, hence <M x="\hat u_1"/> = 0 − 0.5 − 1·(−0.5) = 0 and <M x="\hat x_2"/> = 0.25. The new cost is
                        ½(1 + 0.25 + 0.25 + 0) + ½ · 0.0625 = 0.78125.
                    </p>
                    <p>
                        <b>Comparison.</b> The expected reduction is ½(1²/2 + 2²/4) = 0.75 and the actual one is 0.71875, a ratio of 0.96. The step is accepted.
                    </p>
                </>} ko={<>
                    <p>
                        <b>s = 1인 forward pass.</b> Step 0에서는 상태가 그대로이므로 <M x="\hat u_0"/> = −0.5, <M x="\hat x_1"/> = 1 − 0.5 = 0.5이다. Deviation은 δx = −0.5이므로 <M x="\hat u_1"/> = 0 − 0.5 − 1·(−0.5) = 0이고 <M x="\hat x_2"/> = 0.25이다. 새 비용은
                        ½(1 + 0.25 + 0.25 + 0) + ½ · 0.0625 = 0.78125이다.
                    </p>
                    <p>
                        <b>비교.</b> Expected reduction은 ½(1²/2 + 2²/4) = 0.75이고 실제 감소량은 0.71875이며, 비는 0.96이다. 따라서 이 step을 받아들인다.
                    </p>
                </>}/>
            </Example>

            <h2>{t("DDP and the Gauss-Newton Method", "DDP와 Gauss-Newton method")}</h2>
            <T en={<p>
                The second-order part of δx′ that iLQR leaves out would add the following terms:
            </p>} ko={<p>
                iLQR에서 생략한 δx′의 2차 부분을 포함하면 다음 항이 더해진다.
            </p>}/>
            <Equation x="Q_{xx} \mathrel{+}= \sum_i V'_{x,i}\, \nabla^2_{xx} f_i, \qquad Q_{uu} \mathrel{+}= \sum_i V'_{x,i}\, \nabla^2_{uu} f_i, \qquad Q_{ux} \mathrel{+}= \sum_i V'_{x,i}\, \nabla^2_{ux} f_i" terms={[
                ["V'_{x,i}", t("component i of the gradient of the cost-to-go at step k + 1", "step k + 1에서 cost-to-go의 gradient의 i번째 성분")], ["f_i", t("component i of the dynamics", "dynamics의 i번째 성분")], ["\\nabla^2 f_i", t("second derivatives of the dynamics with respect to state and input", "상태와 입력에 대한 dynamics의 2차 도함수")],
                ["Q_{xx}, Q_{uu}, Q_{ux}", t("second derivatives of 𝒬", "𝒬의 2차 도함수")],
            ]}/>
            <T en={<p>
                With these terms the method is differential dynamic programming, DDP (Mayne, 1966). It converges quadratically near a solution (Liao and Shoemaker, 1991) but needs more computation per iteration. The added terms can have either sign, so <M x="Q_{uu}"/> can become indefinite and regularization is
                needed more often. In iLQR <M x="Q_{uu}"/> is always positive definite.
            </p>} ko={<p>
                이 항을 포함하면 differential dynamic programming(DDP)이 된다(Mayne, 1966). 해 근처에서 quadratic convergence를 보이지만(Liao and Shoemaker, 1991) iteration마다 계산이 많다. 더해지는 항은 부호가 정해져 있지 않으므로{" "}
                <M x="Q_{uu}"/>가 indefinite가 될 수 있고, regularization이 더 자주 필요하다. iLQR에서는 <M x="Q_{uu}"/>가 항상 positive definite이다.
            </p>}/>
            <T en={<p>
                The omission has a precise meaning. The cost is a sum of squares, J(U) = ½‖ρ(U)‖², where the residual ρ stacks <M x="Q^{1/2}\tilde x_k"/>, <M x="R^{1/2}u_k"/> and <M x="Q_f^{1/2}\tilde x_N"/>. Its Hessian is <M x="G^\top G + \sum_i \rho_i \nabla^2 \rho_i"/> with the Jacobian G of ρ.
                The <Link to={to("/algo/nonlinear-least-squares")}>Gauss-Newton method</Link> keeps only <M x="G^\top G"/>. This is the Hessian obtained when the states are replaced by their linearization in U, which is exactly the model of iLQR. The backward pass thus solves the Gauss-Newton system without forming it, and only the
                rollout with feedback on the nonlinear dynamics differs (Giftthaler et al., 2018).
            </p>} ko={<p>
                이 생략에는 분명한 의미가 있다. 비용은 제곱의 합 J(U) = ½‖ρ(U)‖²이다. Residual ρ는 <M x="Q^{1/2}\tilde x_k"/>, <M x="R^{1/2}u_k"/>, <M x="Q_f^{1/2}\tilde x_N"/>을 쌓은 벡터이다. ρ의 Jacobian을 G라고 하면 J의 Hessian은{" "}
                <M x="G^\top G + \sum_i \rho_i \nabla^2 \rho_i"/>이다. <Link to={to("/algo/nonlinear-least-squares")}>Gauss-Newton method</Link>는 <M x="G^\top G"/>만 남긴다. 이는 상태를 U에 대한 선형 근사로 바꾸었을 때의 Hessian이며, iLQR의 모델과 정확히 같다. 따라서 backward pass는 Gauss-Newton의
                linear system을 직접 만들지 않고 푸는 것이며, 비선형 dynamics에서 feedback을 써서 rollout한다는 점만 다르다(Giftthaler et al., 2018).
            </p>}/>
            <T en={<p>
                In the hand-computed example ρ = (x₁, x₂, u₀, u₁) up to a constant. At the start the gradient of J is (3, 1) and <M x="G^\top G"/> has the rows (6, 2) and (2, 2). The Gauss-Newton step is (−0.5, 0), as found above. The exact
                Hessian has 8 instead of 6 in the first entry and gives the step (−1/3, −1/6), which is that of DDP. Table 1 continues both methods with full steps.
            </p>} ko={<p>
                손으로 계산한 예제에서 상수를 제외하면 ρ = (x₁, x₂, u₀, u₁)이다. 처음에 J의 gradient는 (3, 1)이고 <M x="G^\top G"/>의 행은 (6, 2)와 (2, 2)이다. Gauss-Newton step은 (−0.5, 0)으로 위의 결과와 같다. 정확한 Hessian은 첫 성분이 6이
                아니라 8이며, 이때의 step (−1/3, −1/6)은 DDP의 step과 같다. 표 1은 두 방법을 s = 1로 계속한 결과이다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest error of the inputs in the hand-computed example after each iteration, s = 1. The optimum is U = (−0.5466, −0.1028) with the cost 0.7627.", "표 1. 손으로 계산한 예제에서 iteration마다 입력 오차의 최댓값. s = 1. Optimum은 U = (−0.5466, −0.1028)이고 비용은 0.7627이다.")}</caption>
                <thead><tr><th>iteration</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead>
                <tbody>
                    <tr><th>iLQR</th><td>5.5 × 10⁻¹</td><td>1.0 × 10⁻¹</td><td>3.4 × 10⁻³</td><td>2.9 × 10⁻⁴</td><td>2.5 × 10⁻⁵</td><td>2.1 × 10⁻⁶</td></tr>
                    <tr><th>DDP</th><td>5.5 × 10⁻¹</td><td>2.1 × 10⁻¹</td><td>3.0 × 10⁻²</td><td>8.5 × 10⁻⁴</td><td>6.7 × 10⁻⁷</td><td>4 × 10⁻¹³</td></tr>
                </tbody>
            </table>
            <T en={<p>
                iLQR is ahead during the first iterations. Later its error shrinks by a constant factor of about 0.085, which is linear convergence, whereas the error of DDP is roughly squared. The factor depends on the omitted terms. They are proportional to <M x="V'_x"/>, so iLQR is fast if the cost-to-go is
                flat along the solution or if the dynamics are nearly linear.
            </p>} ko={<p>
                처음 몇 iteration에서는 iLQR이 앞선다. 그 뒤 iLQR의 오차는 약 0.085의 일정한 비율로 줄어드는 linear convergence를 보이고, DDP의 오차는 대략 제곱으로 줄어든다. 이 비율은 생략한 항에 달려 있다. 생략한 항은 <M x="V'_x"/>에 비례하므로, 해를 따라
                cost-to-go의 gradient가 작거나 dynamics가 선형에 가까우면 iLQR이 빠르게 수렴한다.
            </p>}/>

            <h2>Regularization</h2>
            <T en={<p>
                Far from the solution a full step can leave the region in which the linearization is valid. The implementation then penalizes the change of the input. Adding <M x="\tfrac{\nu}{2}\lVert\delta u\rVert^2"/> to 𝒬 changes only one matrix:
            </p>} ko={<p>
                해에서 먼 곳에서 full step을 쓰면 linearization이 유효한 영역을 벗어날 수 있다. 이때 구현에서는 입력의 변화에 penalty를 둔다. 𝒬에 <M x="\tfrac{\nu}{2}\lVert\delta u\rVert^2"/>을 더하면 행렬 하나만 바뀐다.
            </p>}/>
            <Equation x="\tilde Q_{uu} = R + B^\top V'_{xx} B + \nu I, \qquad k = \tilde Q_{uu}^{-1} Q_u, \quad K = \tilde Q_{uu}^{-1} Q_{ux}" terms={[
                ["\\nu", t("new term: regularization parameter, raised when a step fails and lowered when it succeeds", "새로 추가된 항. regularization parameter. step이 실패하면 키우고 성공하면 줄인다")], ["\\tilde Q_{uu}", t("new term: regularized second derivative with respect to the input", "새로 추가된 항. 입력에 대한 2차 도함수에 νI를 더한 것")],
                ["Q_u, Q_{ux}", t("derivatives of 𝒬 as above", "위에서 정의한 𝒬의 도함수")], ["R, B, V'_{xx}", t("input cost, input Jacobian and Hessian of the cost-to-go", "입력 비용, 입력에 대한 Jacobian, cost-to-go의 Hessian")], ["k, K", t("feedforward correction and feedback gain", "feedforward 보정과 feedback gain")], ["I", t("identity matrix", "단위행렬")],
            ]}/>
            <T en={<p>
                For ν = 0 this is the Gauss-Newton step. For large ν the correction tends to <M x="Q_u/\nu"/>, a short gradient step, and K tends to zero. The second part of the theorem above holds for every ν, because its proof uses only <M x="V_x = Q_x - K^\top Q_u"/>. The value update of the
                implementation keeps the formulas <M x="V_x = Q_x - Q_{ux}^\top k"/> and <M x="V_{xx} = Q_{xx} - Q_{ux}^\top K"/>, so <M x="V_{xx}"/> includes the penalty. Tassa et al. (2012) subtract it again and add the regularization to <M x="V'_{xx}"/> instead. This penalizes deviations of the
                state, and the feedback gains do not vanish for large values.
            </p>} ko={<p>
                ν = 0이면 Gauss-Newton step이다. ν가 크면 보정은 짧은 gradient step인 <M x="Q_u/\nu"/>에 가까워지고 K는 0에 가까워진다. 위 정리의 둘째 부분은 증명에서 <M x="V_x = Q_x - K^\top Q_u"/>만 쓰므로 모든 ν에서 성립한다. 구현의 value update는{" "}
                <M x="V_x = Q_x - Q_{ux}^\top k"/>, <M x="V_{xx} = Q_{xx} - Q_{ux}^\top K"/>를 그대로 쓰므로 <M x="V_{xx}"/>에 penalty가 포함된다. Tassa et al.(2012)은 value update에서 penalty를 다시 빼고, regularization을 입력 대신{" "}
                <M x="V'_{xx}"/>에 더한다. 이는 상태의 deviation에 penalty를 두는 것이며, 값이 커져도 feedback gain이 0이 되지 않는다.
            </p>}/>

            <Algorithm code={`def ilqr(f, x₀, U):
    X ← rollout of U from x₀;   ν ← 1
    repeat:
        for k in N−1, …, 0:                              # 1
            linearize f at (xₖ, uₖ) and compute kₖ, Kₖ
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
                    en: "The backward pass is a Riccati recursion along the current trajectory, regularized by ν.",
                    ko: "Backward pass는 현재 trajectory를 따르는 Riccati recursion이며 ν로 regularization한다.",
                },
                {
                    en: "The forward pass simulates the nonlinear dynamics. The line search scales the feedforward term only.",
                    ko: "Forward pass는 비선형 dynamics를 시뮬레이션한다. Line search는 feedforward 항의 크기만 조절한다.",
                },
                {
                    en: "An accepted trajectory becomes the next linearization point, and the regularization decreases.",
                    ko: "받아들인 trajectory가 다음 linearization 지점이 되며, regularization을 줄인다.",
                },
                {
                    en: "If no step size lowers the cost, the regularization increases and the backward pass is repeated.",
                    ko: "어떤 step size로도 비용이 줄지 않으면 regularization을 늘리고 backward pass를 다시 계산한다.",
                },
            ]}/>

            <T en={<p>
                For n states and m inputs an iteration costs O(N(n + m)³) operations for the matrices, whereas a dense Newton step on all inputs grows with N³. In practice the derivatives of f dominate. With central differences each step needs 2(n + m) = 10 evaluations of the discrete dynamics, so one backward pass over 75 steps
                needs 750 evaluations and one rollout 75. Analytical or automatic derivatives reduce this and avoid the rounding error of differences.
            </p>} ko={<p>
                상태가 n개, 입력이 m개이면 한 iteration의 행렬 계산량은 O(N(n + m)³)이다. 모든 입력에 대한 dense Newton step의 계산량은 N³에 비례한다. 실제로는 f의 도함수를 구하는 계산이 대부분을 차지한다. Central difference를 쓰면 step마다 이산 dynamics를
                2(n + m) = 10번 계산해야 하므로, 75 step의 backward pass에는 750번, rollout에는 75번의 계산이 필요하다. 해석적으로 구한 도함수나 automatic differentiation을 쓰면 이 계산이 줄고 차분의 rounding error도 없어진다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><SwingLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <T en={<p>
                Starting from zero input the cost falls from 2010.9 to 41.5 in 94 accepted iterations, with a stopping tolerance of 10⁻⁵ relative
                decrease. The final state is within 0.01 of the goal in every component, and the largest force is 13.2 N. The back-and-forth motion of the cart, which pumps energy into the pole, is not prescribed by the cost and results from the optimization.
            </p>} ko={<p>
                입력 0에서 시작하여 비용이 2010.9에서 41.5로 줄어든다. 받아들인 반복은 94회이고, 상대 감소량이 10⁻⁵보다 작아지면 멈춘다. 마지막
                상태는 모든 성분에서 목표와의 차이가 0.01 이내이고 최대 힘은 13.2 N이다. 카트를 좌우로 움직여 막대의 에너지를 키우는 동작은 cost에 따로 넣지 않았으며 최적화의 결과로 나온다.
            </p>}/>
            <T en={<p>
                This result is not yet a local optimum. Table 2 restarts the algorithm from its own result, which resets ν to 1. The cost falls further to 37.0, and a different initial input reaches the same value. The test on the decrease of one iteration thus stopped too early: with linear convergence and a short step, one small decrease can be followed
                by larger ones. A test on the size of the corrections <M x="k_k"/> at ν = 0, which vanish only at a stationary point, would be more reliable.
            </p>} ko={<p>
                이 결과는 아직 local optimum이 아니다. 표 2는 알고리즘을 자신의 결과에서 다시 시작한 것이며, 이때 ν는 1로 돌아간다. 비용은 37.0까지 더 줄어들고, 초기 입력을 바꾸어도 같은 값에 도달한다. 즉 한 iteration의 감소량을 보는 종료 조건은 너무 일찍 멈추었다.
                Linear convergence에서 짧은 step을 쓰면 작은 감소 다음에 더 큰 감소가 이어질 수 있다. ν = 0에서 보정 <M x="k_k"/>의 크기를 보는 조건이 더 믿을 만하다. 이 값은 stationary point에서만 0이 된다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Accepted iterations and final cost of three consecutive runs, each started from the result of the previous one. At most 150 iterations per run.", "표 2. 연속한 세 번의 실행에서 받아들인 iteration 수와 최종 비용. 각 실행은 이전 실행의 결과에서 시작한다. 실행마다 최대 150회.")}</caption>
                <thead><tr><th>{t("initial input", "초기 입력")}</th><th>{t("run 1", "실행 1")}</th><th>{t("run 2", "실행 2")}</th><th>{t("run 3", "실행 3")}</th></tr></thead>
                <tbody>
                    <tr><th>0 N</th><td>94: 41.47</td><td>44: 40.59</td><td>75: 37.00</td></tr>
                    <tr><th>5 N</th><td>150: 40.38</td><td>67: 37.00</td><td>1: 37.00</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The gains K are a by-product of the backward pass. Table 3 perturbs the start angle. The plan alone misses the goal even for an error of 0.01 rad, because the upright state is unstable and the error grows during the last part of the motion. With{" "}
                <M x="u = u_k - K_k(x - x_k)"/> the state returns to the planned trajectory. This holds for the model used in the optimization and without a force limit. The page on{" "}
                <Link to={to("/algo/tvlqr")}>time-varying LQR</Link> designs separate gains for this plan and tests them with pushes, friction and a force limit.
            </p>} ko={<p>
                Gain K는 backward pass에서 함께 얻는다. 표 3에서는 시작 각도에 오차를 준다. 계획한 입력만 쓰면 오차가 0.01 rad여도 목표를 놓친다. Upright position이 불안정하여 운동의 마지막 부분에서 오차가 커지기 때문이다.{" "}
                <M x="u = u_k - K_k(x - x_k)"/>를 쓰면 상태가 계획한 trajectory로 돌아온다. 이 결과는 최적화에 쓴 모델과 같은 모델에서, 힘의 제한 없이 얻은 것이다.{" "}
                <Link to={to("/algo/tvlqr")}>Time-varying LQR</Link> 페이지에서는 이 계획을 추종하는 gain을 따로 설계하고, 카트를 밀거나 마찰이 있거나 힘이 제한된 경우에 시험한다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Final |θ| in rad after 3 s for an error of the start angle, plan of run 1 with the initial input 0.", "표 3. 시작 각도에 오차가 있을 때 3초 뒤의 |θ|(rad). 초기 입력이 0인 실행 1의 계획을 쓴다.")}</caption>
                <thead><tr><th>{t("error (rad)", "오차(rad)")}</th><th>0.01</th><th>0.1</th><th>0.5</th><th>1.5</th></tr></thead>
                <tbody>
                    <tr><th>{t("plan alone", "계획한 입력만")}</th><td>0.531</td><td>3.478</td><td>5.287</td><td>3.044</td></tr>
                    <tr><th>{t("with K", "K 사용")}</th><td>0.001</td><td>0.000</td><td>0.002</td><td>0.010</td></tr>
                </tbody>
            </table>

            <h2>{t("Constraints", "제약")}</h2>
            <T en={<p>
                The basic algorithm has no constraints. Clipping the inputs in the forward pass alone is not a good remedy, since the backward pass would still count on corrections that are never applied. Tassa et al. (2014) minimize the model of every step subject to the input limits, which is a small box-constrained QP. For a single input
                its solution is the unconstrained δu at δx = 0, clipped to the admissible interval. If it is clipped, the row of K is set to zero, because the input cannot react to δx.
            </p>} ko={<p>
                기본 알고리즘에는 제약이 없다. Forward pass에서 입력을 자르기만 하는 것은 좋은 방법이 아니다. Backward pass에서는 여전히 실제로 적용되지 않을 보정을 전제로 계산하기 때문이다. Tassa et al.(2014)은 입력의 제한 아래에서 각 step의 모델을 최소화하며, 이는 작은
                box-constrained QP이다. 입력이 하나이면 그 해는 δx = 0에서 제약 없이 구한 δu를 허용 구간으로 자른 값이다. 잘린 경우에는 입력이 δx에 반응할 수 없으므로 K의 해당 행을 0으로 둔다.
            </p>}/>
            <T en={<p>
                Constraints on the state can be added to the cost by a barrier or an <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian</Link> term. In the second case iLQR solves the inner problem for fixed multipliers, and an outer loop updates the multipliers and the penalty weight (Howell et al., 2019).
            </p>} ko={<p>
                상태에 대한 제약은 barrier나 <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian</Link> 항으로 비용에 넣을 수 있다. 후자에서는 multiplier를 고정한 안쪽 문제를 iLQR로 풀고, 바깥쪽 loop에서 multiplier와 penalty weight를 갱신한다(Howell et al., 2019).
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The method finds local solutions only. The coordinates matter as well: the cost of this page measures the distance to θ = 0, and the same pose reached by the opposite rotation, θ = 2π, would cost ½ · 400 · (2π)² ≈ 7900. The choice of the angle at the start thus fixes the direction of the swing. The first rollout uses the initial inputs without feedback, so for an unstable system over a long horizon it can diverge before the
                optimization begins. <Link to={to("/algo/direct-transcription")}>Multiple shooting</Link> methods, which keep the states as variables, address this (Giftthaler et al., 2018). Contacts and other discontinuities violate the assumption that f is differentiable.
            </p>} ko={<p>
                이 방법으로는 local solution만 구할 수 있다. 좌표의 선택도 영향을 준다. 이 페이지의 비용은 θ = 0까지의 거리를 재므로, 반대로 돌아 같은 자세에 도달한 θ = 2π의 비용은 ½ · 400 · (2π)² ≈ 7900이 된다. 따라서 시작 각도를 어떻게 적는지에 따라 회전 방향이 정해진다.
                첫 rollout은 feedback 없이 초기 입력만 쓰므로, 불안정한 시스템에서 horizon이 길면 최적화를 시작하기도 전에 발산할 수 있다. 상태를 변수로 남기는 <Link to={to("/algo/direct-transcription")}>multiple shooting</Link>은 이 문제를 다룬다(Giftthaler et al., 2018). 접촉과 같은 불연속이 있으면 f가 미분 가능하다는 가정이
                성립하지 않는다.
            </p>}/>
            <T en={<p>
                Tassa et al. (2012) run the method as MPC. The solution of the previous sampling instant is the initial guess, and a single iteration is then often sufficient. The page on <Link to={to("/algo/nonlinear-mpc")}>nonlinear MPC</Link> analyzes this principle for SQP.
            </p>} ko={<p>
                Tassa et al.(2012)은 이 방법을 MPC로 실행한다. 이전 sampling instant의 해를 초기 추정으로 쓰며, 그러면 iteration 한 번으로 충분한 경우가 많다. SQP에 대한 분석은 <Link to={to("/algo/nonlinear-mpc")}>nonlinear MPC</Link> 페이지에 있다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/ilqr.py", code: python}, {path: "document/src/engine/ilqr.ts", code: typescript}]}/>
            <References works={["li", "ddp", "liao", "tassa", "gauss", "box", "altro"]}/>
        </>
    )
}

export default Ilqr
