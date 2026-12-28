import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import {Example, Proof, Theorem} from "../../ui/Statement"

const Optimal = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The controllers in this section are defined by an optimization problem over time. The designer specifies a cost and a model, and the
                input follows from the solution. The methods differ in whether they compute a policy for all states or one trajectory, and in which models they allow.
            </p>} ko={<p>
                이 대분류의 제어기는 시간에 걸친 optimization problem으로 정의된다. 설계자가 비용과 모델을 정하면 그 해에서 입력을 얻는다. 모든 상태에 대한 policy를
                구하는 방법과 trajectory 하나를 구하는 방법이 있으며, 다룰 수 있는 모델도 방법에 따라 다르다.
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
                The optimal policy is characterized by the cost-to-go <M x="V_k(x)"/>, the smallest cost of the steps k, …, N when the state at step k is x. States without an admissible continuation have the cost-to-go ∞.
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
                For continuous states the function <M x="V_k"/> has to be represented in some way. A grid with 100 points per coordinate needs 10⁸ values for the four states of the cart-pole, and the number is multiplied by 100 with every further state. A grid is therefore practical for two or three states only. LQR and iLQR do not need one.
            </p>} ko={<p>
                상태가 연속이면 함수 <M x="V_k"/>를 어떤 방식으로든 나타내야 한다. 좌표마다 점이 100개인 격자를 쓰면 상태가 네 개인 cart-pole에서 값이 10⁸개 필요하고, 상태가 하나 늘 때마다 100배가 된다. 따라서 격자는 상태가
                두세 개일 때만 쓸 수 있다. LQR과 iLQR에는 격자가 필요 없다.
            </p>}/>
            <T en={<ul>
                <li><b>LQR.</b> For linear dynamics, quadratic costs and no constraints, <M x="V_k"/> is exactly a quadratic function. The recursion acts on a matrix, and the policy is a gain.</li>
                <li><b>iLQR.</b> For nonlinear dynamics <M x="V_k"/> is approximated by a quadratic function near one trajectory. The trajectory and the approximation are improved in turns.</li>
            </ul>} ko={<ul>
                <li><b>LQR.</b> Dynamics가 선형이고 비용이 2차이며 제약이 없으면 <M x="V_k"/>는 정확히 2차 함수이다. 재귀식은 행렬에 대한 식이 되고 policy는 gain 하나가 된다.</li>
                <li><b>iLQR.</b> Dynamics가 비선형이면 trajectory 하나의 근처에서 <M x="V_k"/>를 2차 함수로 근사한다. Trajectory와 근사를 번갈아 개선한다.</li>
            </ul>}/>

            <h2>{t("Order of the Pages", "페이지의 순서")}</h2>
            <T en={<p>
                Dynamic programming and its continuous-time form, the Hamilton–Jacobi–Bellman equation, characterize the optimal policy for all states. LQR is the case in which this characterization can be solved exactly. The minimum principle gives necessary
                conditions for one trajectory instead of a policy. If a trajectory of a nonlinear system is given, linearization along it leads to an LQR problem with time-varying matrices, whose gains track the trajectory. iLQR uses the same recursion to improve the trajectory itself. Direct transcription treats the states as unknowns as well and thereby admits limits on them. Constraints that must
                hold at every step are the subject of the following section on model predictive control.
            </p>} ko={<p>
                Dynamic programming과 이를 continuous time으로 쓴 Hamilton–Jacobi–Bellman equation은 모든 상태에서의 최적 policy를 나타낸다. LQR은 이 식을 정확히 풀 수 있는 경우이다. Minimum principle은 policy가 아니라 trajectory 하나에 대한 필요조건이다. 비선형 시스템의 trajectory가
                주어지면 이를 따라 linearization하여 행렬이 시간에 따라 변하는 LQR 문제를 얻고, 그 gain으로 trajectory를 추종한다. iLQR은 같은 재귀식으로 trajectory 자체를 개선한다. Direct transcription은 상태도 미지수로 두므로 상태의 제한을 다룰 수 있다. Step마다 지켜야 하는 제약은 다음 대분류인 model predictive control에서 다룬다.
            </p>}/>

            <PageTable section="optimal" questions={{
                "lqr": {en: "Which linear feedback minimizes a quadratic cost?", ko: "Quadratic cost를 최소로 하는 linear feedback은 무엇인가?"},
                "lqg": {en: "What remains of LQR when the state is estimated from noisy measurements?", ko: "Noise가 있는 측정값으로 상태를 추정하면 LQR의 성질 가운데 무엇이 유지되는가?"},
                "tvlqr": {en: "How does a nonlinear system stay near a planned trajectory?", ko: "비선형 시스템이 계획한 trajectory를 벗어나지 않게 하려면 어떻게 하는가?"},
                "ilqr": {en: "How is a trajectory of a nonlinear system optimized?", ko: "비선형 시스템의 trajectory를 어떻게 최적화하는가?"},
                "direct-transcription": {en: "How are limits on the state included when a trajectory is optimized?", ko: "Trajectory를 최적화할 때 상태의 제한을 어떻게 포함하는가?"},
            }}/>
        </>
    )
}

export default Optimal
