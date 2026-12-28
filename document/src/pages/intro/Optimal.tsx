import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import {Example, Proof, Theorem} from "../../ui/Statement"

const Optimal = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The controllers in this section are defined by an optimization problem. The designer specifies a cost, a model and constraints, and the
                input follows from the solution. The methods differ in when the problem is solved and in which models and constraints they allow.
            </p>} ko={<p>
                이 대분류의 제어기는 optimization problem으로 정의된다. 설계자가 비용, 모델, 제약을 정하면 그 해에서 입력을 얻는다. 방법에 따라 문제를 푸는
                시점과 다룰 수 있는 모델, 제약이 다르다.
            </p>}/>

            <h2>{t("Optimal Control Problem", "Optimal control problem")}</h2>
            <Equation x="\min_{u_0, \dots, u_{N-1}} \; \sum_{k=0}^{N-1} \ell(x_k, u_k) + V_f(x_N) \quad \text{s.t.} \quad x_{k+1} = f(x_k, u_k), \;\; x_k \in \mathcal{X}, \;\; u_k \in \mathcal{U}" terms={[
                ["x_k, u_k", t("state and input at step k", "step k의 상태와 입력")],
                ["\\ell", t("stage cost", "stage cost")],
                ["V_f", t("terminal cost", "terminal cost")],
                ["N", t("horizon length", "horizon의 길이")],
                ["f", t("discrete-time dynamics", "discrete-time dynamics")],
                ["\\mathcal{X}, \\mathcal{U}", t("admissible states and inputs", "허용되는 상태와 입력의 집합")],
            ]}/>
            <T en={<p>
                Given are the initial state <M x="x_0"/>, the model f, the costs and the constraint sets. The unknowns can be understood in two ways. An input sequence is a list of N inputs that is
                valid for one initial state only. A policy assigns an input <M x="\pi_k(x)"/> to every state and is a feedback law. If the model is exact, both lead to the same cost. If the state
                deviates from the prediction, only the policy reacts.
            </p>} ko={<p>
                초기 상태 <M x="x_0"/>, 모델 f, 비용, 제약 집합이 주어진다. 구하는 것은 두 가지로 볼 수 있다. Input sequence는 입력 N개의 목록이며 초기 상태 하나에 대해서만 유효하다. Policy는 모든 상태에 입력{" "}
                <M x="\pi_k(x)"/>를 대응시키는 feedback law이다. 모델이 정확하면 둘의 비용은 같다. 상태가 예측에서 벗어났을 때 반응하는 것은 policy뿐이다.
            </p>}/>

            <h2>{t("Dynamic Programming", "Dynamic programming")}</h2>
            <T en={<p>
                The optimal policy is characterised by the cost-to-go <M x="V_k(x)"/>, the smallest cost of the steps k, …, N when the state at step k is x. States without an admissible continuation have the cost-to-go ∞.
            </p>} ko={<p>
                최적 policy는 cost-to-go <M x="V_k(x)"/>로 나타낼 수 있다. 이는 step k의 상태가 x일 때 step k, …, N에 드는 비용의 최솟값이다. 제약을 지키며 계속할 수 없는 상태의 cost-to-go는 ∞로 둔다.
            </p>}/>
            <Theorem title="Bellman equation">
                <Equation x="V_N(x) = V_f(x), \qquad V_k(x) = \min_{u \in \mathcal{U}} \big[ \ell(x, u) + V_{k+1}(f(x, u)) \big] \;\; \text{for } x \in \mathcal{X}" terms={[
                    ["V_k", t("new term: cost-to-go at step k", "새로 추가된 항. step k의 cost-to-go")], ["V_f, \\ell", t("terminal cost and stage cost", "terminal cost와 stage cost")], ["f", t("discrete-time dynamics", "discrete-time dynamics")],
                    ["x, u", t("state and input at step k", "step k의 상태와 입력")], ["\\mathcal{X}, \\mathcal{U}", t("admissible states and inputs", "허용되는 상태와 입력의 집합")], ["N", t("horizon length", "horizon의 길이")],
                ]}/>
                <T en={<p>An input that attains the minimum for every x and k defines an optimal policy.</p>} ko={<p>모든 x와 k에서 최솟값이 되는 입력을 고르면 최적 policy가 된다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The cost from step k is <M x="\ell(x, u_k)"/> plus the cost from step k + 1, and the second part depends on <M x="u_k"/> only through the next state <M x="f(x, u_k)"/>. For a fixed <M x="u_k"/> the smallest value of the second part is{" "}
                    <M x="V_{k+1}(f(x, u_k))"/> by definition. The minimum over all remaining inputs can be taken first over the later inputs and then over <M x="u_k"/>, which gives the equation. ∎
                </p>} ko={<p>
                    Step k에서 시작하는 비용은 <M x="\ell(x, u_k)"/>와 step k + 1에서 시작하는 비용의 합이고, 둘째 부분은 다음 상태 <M x="f(x, u_k)"/>를 통해서만 <M x="u_k"/>에 의존한다. <M x="u_k"/>를 고정하면 둘째 부분의 최솟값은 정의에 의해{" "}
                    <M x="V_{k+1}(f(x, u_k))"/>이다. 남은 입력 전체에 대한 최솟값은 나중 입력에 대해 먼저 최소화하고 그다음 <M x="u_k"/>에 대해 최소화하여 구할 수 있으므로 위의 식을 얻는다. ∎
                </p>}/>
            </Proof>
            <Example title={t("integers", "정수 상태")}>
                <T en={<p>
                    Let <M x="x_{k+1} = x_k + u_k"/> with u ∈ {"{"}−1, 0, 1{"}"}, stage cost x² + u², terminal cost x² and N = 2, starting at <M x="x_0 = 2"/>. At step 1 the possible states give{" "}
                    <M x="V_1(3) = 9 + \min(9, 1 + 4) = 14"/>, <M x="V_1(2) = 4 + \min(4, 1 + 1) = 6"/> and <M x="V_1(1) = 1 + \min(1, 1 + 0) = 2"/>. At step 0 the inputs 1, 0, −1 cost 1 + 14, 0 + 6 and 1 + 2 in addition to x² = 4. The best input is −1, and{" "}
                    <M x="V_0(2) = 7"/>. The input u = 1 is omitted at step 1, because it is never better here.
                </p>} ko={<p>
                    <M x="x_{k+1} = x_k + u_k"/>, u ∈ {"{"}−1, 0, 1{"}"}이고 stage cost는 x² + u², terminal cost는 x², N = 2, <M x="x_0 = 2"/>라고 하자. Step 1에서 가능한 상태의 값은{" "}
                    <M x="V_1(3) = 9 + \min(9, 1 + 4) = 14"/>, <M x="V_1(2) = 4 + \min(4, 1 + 1) = 6"/>, <M x="V_1(1) = 1 + \min(1, 1 + 0) = 2"/>이다. Step 1에서 u = 1은 더 나을 수 없으므로 생략했다. Step 0에서 입력 1, 0, −1의 비용은
                    x² = 4에 각각 1 + 14, 0 + 6, 1 + 2를 더한 값이다. 가장 좋은 입력은 −1이고 <M x="V_0(2) = 7"/>이다.
                </p>}/>
            </Example>
            <T en={<p>
                For continuous states the function <M x="V_k"/> has to be represented in some way. A grid with 100 points per coordinate needs 10⁸ values for the four states of the cart-pole, and the number is multiplied by 100 with every further state. The four methods of this section avoid the grid in different ways.
            </p>} ko={<p>
                상태가 연속이면 함수 <M x="V_k"/>를 어떤 방식으로든 나타내야 한다. 좌표마다 점이 100개인 격자를 쓰면 상태가 네 개인 cart-pole에서 값이 10⁸개 필요하고, 상태가 하나 늘 때마다 100배가 된다. 이 대분류의 네 방법은 서로 다른
                방식으로 격자를 피한다.
            </p>}/>
            <T en={<ul>
                <li><b>LQR.</b> For linear dynamics, quadratic costs and no constraints, <M x="V_k"/> is exactly a quadratic function. The recursion acts on a matrix, and the policy is a gain.</li>
                <li><b>MPC.</b> With constraints <M x="V_k"/> is no longer quadratic. MPC computes the input sequence for the current state only and obtains feedback by repeating this at every step. The cost-to-go after the horizon is approximated by the LQR solution.</li>
                <li><b>CBF-QP.</b> No cost over time is minimised. The QP keeps the present input as close as possible to that of another controller, and the constraint guarantees that the safe set is not left. The function h takes the place of a prediction.</li>
                <li><b>iLQR.</b> For nonlinear dynamics <M x="V_k"/> is approximated by a quadratic function near one trajectory. The trajectory and the approximation are improved in turns.</li>
            </ul>} ko={<ul>
                <li><b>LQR.</b> Dynamics가 선형이고 비용이 2차이며 제약이 없으면 <M x="V_k"/>는 정확히 2차 함수이다. 재귀식은 행렬에 대한 식이 되고 policy는 gain 하나가 된다.</li>
                <li><b>MPC.</b> 제약이 있으면 <M x="V_k"/>는 2차 함수가 아니다. MPC는 현재 상태에 대한 input sequence만 계산하고, 이를 step마다 반복하여 feedback을 얻는다. Horizon 이후의 cost-to-go는 LQR의 해로 근사한다.</li>
                <li><b>CBF-QP.</b> 시간에 걸친 비용을 최소화하지 않는다. QP는 현재 입력을 다른 제어기의 입력에 되도록 가깝게 유지하고, 제약은 safe set를 벗어나지 않도록 보장한다. 함수 h가 예측을 대신한다.</li>
                <li><b>iLQR.</b> Dynamics가 비선형이면 trajectory 하나의 근처에서 <M x="V_k"/>를 2차 함수로 근사한다. Trajectory와 근사를 번갈아 개선한다.</li>
            </ul>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <thead><tr><th>{t("Method", "방법")}</th><th>{t("Dynamics", "Dynamics")}</th><th>{t("Constraints", "제약")}</th><th>{t("Computation", "계산 시점")}</th></tr></thead>
                <tbody>
                    <tr><th>LQR</th><td>{t("linear", "선형")}</td><td>{t("none", "없음")}</td><td>{t("offline, one gain", "offline, gain 하나")}</td></tr>
                    <tr><th>{t("MPC (linear)", "MPC(선형)")}</th><td>{t("linear", "선형")}</td><td>{t("inputs and states", "입력과 상태")}</td><td>{t("a QP at every step", "step마다 QP 하나")}</td></tr>
                    <tr><th>CBF-QP</th><td>control-affine</td><td>{t("safe set and inputs", "safe set과 입력")}</td><td>{t("a small QP at every step", "step마다 작은 QP 하나")}</td></tr>
                    <tr><th>iLQR</th><td>{t("nonlinear", "비선형")}</td><td>{t("none in the basic form", "기본형에는 없음")}</td><td>{t("a trajectory and gains, offline", "offline에서 trajectory와 gain")}</td></tr>
                </tbody>
            </table>

            <T en={<p>
                The guarantees differ as well. LQR stabilises the linear model from every state. MPC does so from every feasible state if the terminal cost and the terminal set are chosen suitably. A CBF-QP guarantees that the safe set is not left but not that the goal is reached. iLQR gives a
                locally optimal trajectory at best, and its gains are valid near that trajectory. All four rely on the model, so each page also examines what happens when its assumptions fail.
            </p>} ko={<p>
                보장하는 내용도 다르다. LQR은 모든 상태에서 선형 모델을 안정화한다. MPC는 terminal cost와 terminal set을 적절히 정하면 모든 feasible state에서 안정화한다. CBF-QP는 safe set를 벗어나지 않음을 보장하지만 목표에 도달함을 보장하지는
                않는다. iLQR로 얻는 것은 기껏해야 locally optimal trajectory이며, 그 gain은 이 trajectory 근처에서만 유효하다. 네 방법 모두 모델에 의존하므로, 각 페이지에서는 가정이 성립하지 않을 때 어떤 일이 일어나는지도 다룬다.
            </p>}/>

            <PageTable section="optimal" questions={{
                "lqr": {en: "Which linear feedback minimises a quadratic cost?", ko: "Quadratic cost를 최소로 하는 linear feedback은 무엇인가?"},
                "mpc": {en: "How are limits on inputs and states taken into account?", ko: "입력과 상태의 제한을 어떻게 반영하는가?"},
                "cbf": {en: "How is an existing controller modified so that the state stays in a safe set?", ko: "기존 제어기를 어떻게 수정하면 상태가 safe set에 머무는가?"},
                "ilqr": {en: "How is a trajectory of a nonlinear system optimised?", ko: "비선형 시스템의 trajectory를 어떻게 최적화하는가?"},
            }}/>
        </>
    )
}

export default Optimal
