import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ShootingLab from "../views/ShootingLab"
import python from "../../../python/copt/control/pmp.py?raw"
import typescript from "../engine/pmp.ts?raw"

const MinimumPrinciple = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                <Link to={to("/algo/hjb")}>Dynamic programming</Link> computes the optimal input for every state, and its cost grows exponentially with the dimension. Often only the trajectory from one initial state is needed. The minimum principle gives necessary conditions for this single trajectory. They have the form of a boundary value problem for
                ordinary differential equations with 2n unknown functions, so the dimension n enters only linearly in the number of equations. The page derives the conditions, solves the minimum-time control of a double integrator completely, and then solves the same problem numerically by indirect shooting.
            </p>} ko={<p>
                <Link to={to("/algo/hjb")}>Dynamic programming</Link>은 모든 상태에서 최적 입력을 구하지만, 계산량이 차원에 대해 지수적으로 커진다. 실제로는 초기 상태 하나에서 시작하는 trajectory만 필요한 경우가 많다. Minimum principle은 이 trajectory가 만족해야 하는 필요조건을 준다. 조건은 미지 함수가 2n개인 상미분방정식의 boundary value problem이므로, 방정식의
                수는 차원 n에 비례할 뿐이다. 이 페이지에서는 조건을 유도하고, double integrator의 minimum-time control을 끝까지 푼 다음, 같은 문제를 indirect shooting으로 수치적으로 푼다.
            </p>}/>

            <h2>{t("Problem", "문제")}</h2>
            <Equation x="\min_{u(\cdot),\, T} \; \varphi\big(x(T)\big) + \int_0^T \ell\big(x(t), u(t)\big)\, dt \quad \text{s.t.} \quad \begin{aligned} &\dot x = f(x, u), \;\; x(0) = x_0 \\ &u(t) \in \mathcal{U}, \;\; x(T) \in \mathcal{S} \end{aligned}" terms={[
                ["x, u", t("state with n components and input", "성분이 n개인 상태와 입력")], ["\\varphi, \\ell", t("terminal cost and running cost", "terminal cost와 running cost")], ["f", "dynamics"], ["\\mathcal{U}", t("set of admissible inputs", "허용되는 입력의 집합")],
                ["T", t("new term: final time, given or free", "새로 추가된 항. final time. 주어지거나 자유롭게 정한다")], ["\\mathcal{S}", t("new term: set of admissible final states, for example one point or the whole space", "새로 추가된 항. 허용되는 최종 상태의 집합. 한 점이거나 공간 전체일 수 있다")], ["x_0", t("initial state", "초기 상태")],
            ]}/>
            <T en={<p>
                f, ℓ and φ are continuously differentiable in x. Sought are an input and, if it is free, the final time. Minimum-time problems have ℓ = 1 and φ = 0.
            </p>} ko={<p>
                f, ℓ, φ는 x에 대해 연속적으로 미분 가능하다. 구하는 것은 입력이며, final time이 자유로우면 final time도 구한다. Minimum-time problem에서는 ℓ = 1, φ = 0이다.
            </p>}/>

            <h2>Calculus of variations</h2>
            <T en={<p>
                Consider first a fixed T, a free final state and no limit on the input. The dynamics are an equality constraint at every instant. As in <Link to={to("/algo/duality")}>constrained optimization</Link> each constraint receives a multiplier, which is now a function of time.
            </p>} ko={<p>
                먼저 T가 주어지고, 최종 상태가 자유로우며, 입력에 제한이 없는 경우를 생각한다. Dynamics는 매 순간의 등식 제약이다. <Link to={to("/algo/duality")}>제약이 있는 최적화</Link>에서와 같이 제약마다 multiplier를 두며, 여기서는 multiplier가 시간의 함수이다.
            </p>}/>
            <Definition title={t("Hamiltonian and costate", "Hamiltonian과 costate")}>
                <Equation x="H(x, u, \lambda) = \ell(x, u) + \lambda^\top f(x, u)" terms={[
                    ["H", t("new term: Hamiltonian", "새로 추가된 항. Hamiltonian")], ["\\lambda", t("new term: costate, a multiplier λ(t) with n components for the dynamics", "새로 추가된 항. costate. Dynamics를 제약으로 볼 때의 multiplier λ(t)이며 성분이 n개이다")], ["\\ell, f", t("running cost and dynamics", "running cost와 dynamics")],
                ]}/>
            </Definition>
            <T en={<p>
                For every trajectory that satisfies the dynamics the cost is unchanged if <M x="\lambda^\top (f - \dot x) = 0"/> is added under the integral. Integration by parts of the term <M x="\lambda^\top \dot x"/> gives
            </p>} ko={<p>
                Dynamics를 만족하는 trajectory에서는 적분 안에 <M x="\lambda^\top (f - \dot x) = 0"/>을 더해도 비용이 변하지 않는다. <M x="\lambda^\top \dot x"/> 항을 부분적분하면 다음과 같다.
            </p>}/>
            <Equation x="J = \varphi\big(x(T)\big) - \lambda(T)^\top x(T) + \lambda(0)^\top x_0 + \int_0^T \big( H(x, u, \lambda) + \dot\lambda^\top x \big)\, dt" terms={[
                ["J", t("cost of the trajectory", "trajectory의 비용")], ["\\lambda", "costate"], ["H", "Hamiltonian"], ["\\varphi", "terminal cost"], ["x_0, T", t("initial state and final time", "초기 상태와 final time")],
            ]}/>
            <T en={<p>
                Now u is changed by a small function δu, and x changes by δx with δx(0) = 0. The change of first order, called the first variation, is
            </p>} ko={<p>
                u를 작은 함수 δu만큼 바꾸면 x는 δx만큼 변하고 δx(0) = 0이다. 이때 비용의 1차 변화를 first variation이라고 하며 다음과 같다.
            </p>}/>
            <Equation x="\delta J = \big( \nabla\varphi(x(T)) - \lambda(T) \big)^\top \delta x(T) + \int_0^T \Big( \big( \tfrac{\partial H}{\partial x} + \dot\lambda \big)^\top \delta x + \big( \tfrac{\partial H}{\partial u} \big)^\top \delta u \Big) dt" terms={[
                ["\\delta J", t("new term: first variation of the cost", "새로 추가된 항. 비용의 first variation")], ["\\delta x, \\delta u", t("new term: variations of state and input", "새로 추가된 항. 상태와 입력의 variation")],
                ["\\partial H/\\partial x, \\partial H/\\partial u", t("gradients of the Hamiltonian", "Hamiltonian의 gradient")], ["\\nabla\\varphi", t("gradient of the terminal cost", "terminal cost의 gradient")], ["\\lambda", "costate"],
            ]}/>
            <T en={<p>
                δx depends on δu in a complicated way. λ has been arbitrary so far, and it is now chosen so that δx disappears: <M x="\dot\lambda = -\partial H/\partial x"/> with λ(T) = ∇φ(x(T)). What remains is the integral of (∂H/∂u)ᵀδu. At a minimum it vanishes for every δu, therefore ∂H/∂u = 0 at every time. For <M x="\dot x = u"/> these conditions reduce to λ = −∂ℓ/∂u and <M x="\dot\lambda = -\partial \ell/\partial x"/>, that is the Euler–Lagrange equation{" "}
                <M x="\frac{d}{dt}\frac{\partial \ell}{\partial \dot x} = \frac{\partial \ell}{\partial x}"/> of mechanics.
            </p>} ko={<p>
                δx는 δu에 복잡하게 의존한다. 지금까지 λ는 임의였으므로 δx가 사라지도록 <M x="\dot\lambda = -\partial H/\partial x"/>, λ(T) = ∇φ(x(T))로 정한다. 그러면 (∂H/∂u)ᵀδu의 적분만 남는다. 최소에서는 모든 δu에 대해 이 적분이 0이므로 매 시각 ∂H/∂u = 0이다. <M x="\dot x = u"/>이면 이 조건은 λ = −∂ℓ/∂u, <M x="\dot\lambda = -\partial \ell/\partial x"/>, 즉 역학의 Euler–Lagrange equation{" "}
                <M x="\frac{d}{dt}\frac{\partial \ell}{\partial \dot x} = \frac{\partial \ell}{\partial x}"/>가 된다.
            </p>}/>
            <Example title="transversality">
                <T en={<ol>
                    <li>Let <M x="\dot x = u"/>, x(0) = 0, T = 1 and J = ½∫u² dt + ½c(x(1) − 1)². Then H = ½u² + λu.</li>
                    <li><M x="\dot\lambda = -\partial H/\partial x = 0"/>, so λ is constant. ∂H/∂u = 0 gives u = −λ, hence x(1) = −λ.</li>
                    <li>The condition at the end is λ = c(x(1) − 1) = −c(λ + 1), so λ = −c/(1 + c) and x(1) = c/(1 + c).</li>
                    <li>For c = 1: u = 0.5, x(1) = 0.5 and J = 0.125 + 0.125 = 0.25. For c → ∞ the final state is forced to 1, λ → −1 and J → 0.5. In this limit λ(1) is no longer given by a terminal cost but is the unknown that belongs to the condition x(1) = 1.</li>
                </ol>} ko={<ol>
                    <li><M x="\dot x = u"/>, x(0) = 0, T = 1, J = ½∫u² dt + ½c(x(1) − 1)²라고 하자. H = ½u² + λu이다.</li>
                    <li><M x="\dot\lambda = -\partial H/\partial x = 0"/>이므로 λ는 상수이다. ∂H/∂u = 0에서 u = −λ이고 x(1) = −λ이다.</li>
                    <li>끝에서의 조건은 λ = c(x(1) − 1) = −c(λ + 1)이다. 따라서 λ = −c/(1 + c), x(1) = c/(1 + c)이다.</li>
                    <li>c = 1이면 u = 0.5, x(1) = 0.5, J = 0.125 + 0.125 = 0.25이다. c → ∞이면 최종 상태가 1로 고정되고 λ → −1, J → 0.5이다. 이 극한에서 λ(1)은 terminal cost로 정해지지 않고, 조건 x(1) = 1에 대응하는 미지수가 된다.</li>
                </ol>}/>
            </Example>

            <h2>Minimum principle</h2>
            <T en={<p>
                The derivation fails if the input is limited. At a limit δu may point only inwards, and ∂H/∂u need not vanish. If H is linear in u, ∂H/∂u = 0 does not even contain u. Pontryagin and his coworkers replaced the condition by a minimization of H over <M x="\mathcal{U}"/>, which requires no derivative with respect to u and permits any set <M x="\mathcal{U}"/>, including a finite one.
            </p>} ko={<p>
                입력에 제한이 있으면 위의 유도를 그대로 쓸 수 없다. 한계 위에서 δu는 안쪽으로만 향할 수 있으므로 ∂H/∂u가 0일 필요가 없다. H가 u에 대해 선형이면 ∂H/∂u = 0에는 u가 나타나지도 않는다. Pontryagin과 동료들은 이 조건을 <M x="\mathcal{U}"/>에서 H를 최소화하는 조건으로 바꾸었다. 이 조건에는 u에 대한 미분이 필요 없고, <M x="\mathcal{U}"/>는 유한 집합을 비롯해 어떤 집합이어도 된다.
            </p>}/>
            <Theorem title="Pontryagin et al., 1962">
                <T en={<p>
                    Let u* with the trajectory x* and the final time T be optimal, and let <M x="\mathcal{S}"/> be a smooth surface. Then there are a constant λ₀ ∈ {"{"}0, 1{"}"} and a costate λ(t), not both zero, such that with H = λ₀ℓ + λᵀf
                </p>} ko={<p>
                    u*가 최적이고 그 trajectory가 x*, final time이 T라고 하자. <M x="\mathcal{S}"/>는 매끄러운 곡면이라고 하자. 그러면 상수 λ₀ ∈ {"{"}0, 1{"}"}와 costate λ(t)가 있어서, 둘이 동시에 0은 아니며, H = λ₀ℓ + λᵀf에 대해 다음이 성립한다.
                </p>}/>
                <Equation x="\begin{aligned} &\dot x^* = \tfrac{\partial H}{\partial \lambda} = f(x^*, u^*), \qquad \dot\lambda = -\tfrac{\partial H}{\partial x}(x^*, u^*, \lambda) \\ &H(x^*, u^*, \lambda) = \min_{u \in \mathcal{U}} H(x^*, u, \lambda) \quad \text{for almost every } t \\ &\lambda(T) - \lambda_0 \nabla\varphi(x^*(T)) \;\perp\; \mathcal{S} \;\text{ at } x^*(T) \\ &H \text{ is constant in } t, \text{ and } H = 0 \text{ if } T \text{ is free} \end{aligned}" terms={[
                    ["x^*, u^*", t("optimal trajectory and input", "최적 trajectory와 입력")], ["\\lambda", "costate"], ["\\lambda_0", t("new term: multiplier of the cost. The case λ₀ = 0 is called abnormal", "새로 추가된 항. 비용의 multiplier. λ₀ = 0인 경우를 abnormal이라고 한다")],
                    ["\\perp \\mathcal{S}", t("new term: orthogonal to the tangent space of the set of final states (transversality condition)", "새로 추가된 항. 최종 상태 집합의 tangent space에 수직이라는 뜻(transversality condition)")], ["\\varphi, T", t("terminal cost and final time", "terminal cost와 final time")], ["\\mathcal{U}", t("set of admissible inputs", "허용되는 입력의 집합")],
                ]}/>
            </Theorem>
            <T en={<p>
                If the final state is free, the tangent space is the whole space, and λ(T) = ∇φ as before. If it is prescribed, the tangent space contains only 0 and λ(T) is unrestricted. In both cases there are n conditions at 0 and n at T for the 2n functions. A trajectory that satisfies all conditions is called an <b>extremal</b>. Pontryagin&apos;s original text maximizes −H and is therefore known as the maximum principle.
            </p>} ko={<p>
                최종 상태가 자유로우면 tangent space가 공간 전체이므로 앞에서와 같이 λ(T) = ∇φ이다. 최종 상태가 주어지면 tangent space는 0뿐이므로 λ(T)에는 조건이 없다. 어느 경우든 함수 2n개에 대해 시각 0에서 n개, T에서 n개의 조건이 있다. 모든 조건을 만족하는 trajectory를 <b>extremal</b>이라고 한다. Pontryagin의 원문은 −H를 최대화하는 형태이므로 maximum principle이라고도 부른다.
            </p>}/>
            <Proof title={t("fixed T and free final state", "T가 주어지고 최종 상태가 자유로운 경우")}>
                <T en={<ol>
                    <li>Let λ solve <M x="\dot\lambda = -\partial H/\partial x"/> along x*, u* with λ₀ = 1 and λ(T) = ∇φ(x*(T)). Choose a time τ at which u* is continuous (for a measurable u*, a Lebesgue point), any <M x="w \in \mathcal{U}"/> and a small ε &gt; 0. Replace u* by w on [τ − ε, τ]. This is a needle variation: the change of the input is not small, but it lasts only for the time ε.</li>
                    <li>At τ the state has changed by δx(τ) = ε(f(x*, w) − f(x*, u*)) + o(ε), and the running cost by ε(ℓ(x*, w) − ℓ(x*, u*)) + o(ε).</li>
                    <li>After τ the inputs agree, and to first order <M x="\delta\dot x = \tfrac{\partial f}{\partial x} \delta x"/>. With the costate equation, d(λᵀδx)/dt = −(∂ℓ/∂x)ᵀδx. Integration from τ to T gives <M x="\nabla\varphi^\top \delta x(T) + \int_\tau^T (\partial \ell/\partial x)^\top \delta x \, dt = \lambda(\tau)^\top \delta x(\tau)"/>. The left side is the change of the cost after τ.</li>
                    <li>The total change of the cost is ε(H(x*, w, λ) − H(x*, u*, λ)) + o(ε), evaluated at τ. Since u* is optimal it is not negative. Division by ε and ε → 0 give H(x*, w, λ) ≥ H(x*, u*, λ) for every w. ∎</li>
                </ol>} ko={<ol>
                    <li>λ₀ = 1로 두고, x*, u*를 따라 <M x="\dot\lambda = -\partial H/\partial x"/>, λ(T) = ∇φ(x*(T))를 만족하는 λ를 잡는다. u*가 연속인 시각 τ(u*가 measurable이면 Lebesgue point)와 임의의 <M x="w \in \mathcal{U}"/>, 작은 ε &gt; 0을 고르고, [τ − ε, τ]에서 u*를 w로 바꾼다. 이를 needle variation이라고 한다. 입력의 변화는 작지 않지만 지속 시간이 ε뿐이다.</li>
                    <li>시각 τ에서 상태의 변화는 δx(τ) = ε(f(x*, w) − f(x*, u*)) + o(ε)이고, running cost의 변화는 ε(ℓ(x*, w) − ℓ(x*, u*)) + o(ε)이다.</li>
                    <li>τ 뒤에는 입력이 같으므로 1차 근사로 <M x="\delta\dot x = \tfrac{\partial f}{\partial x} \delta x"/>이다. Costate equation을 쓰면 d(λᵀδx)/dt = −(∂ℓ/∂x)ᵀδx이다. τ부터 T까지 적분하면 <M x="\nabla\varphi^\top \delta x(T) + \int_\tau^T (\partial \ell/\partial x)^\top \delta x \, dt = \lambda(\tau)^\top \delta x(\tau)"/>이다. 좌변은 τ 이후 비용의 변화이다.</li>
                    <li>비용의 변화를 모두 더하면 τ에서 계산한 ε(H(x*, w, λ) − H(x*, u*, λ)) + o(ε)이다. u*가 최적이므로 이 값은 음수가 아니다. ε으로 나누고 ε → 0으로 보내면 모든 w에 대해 H(x*, w, λ) ≥ H(x*, u*, λ)이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                With a constraint on the final state, not every needle variation is admissible, and several of them have to be combined so that the end stays on <M x="\mathcal{S}"/>. A separating hyperplane between the reachable changes and the changes that improve the cost then yields (λ₀, λ(T)). This part is not proved here. It is given in Pontryagin et al. (1962). The case λ₀ = 0 occurs if the constraints alone determine the trajectory and leave no room to improve the cost.
            </p>} ko={<p>
                최종 상태에 제약이 있으면 모든 needle variation이 허용되지는 않는다. 끝점이 <M x="\mathcal{S}"/> 위에 남도록 여러 개를 조합해야 하며, 도달 가능한 변화와 비용을 줄이는 변화를 나누는 separating hyperplane에서 (λ₀, λ(T))를 얻는다. 이 부분의 증명은 생략하며 Pontryagin et al.(1962)에 있다. λ₀ = 0은 제약만으로 trajectory가 정해져 비용을 줄일 여지가 없을 때 생긴다.
            </p>}/>
            <Proof title={t("H is constant", "H가 일정함")}>
                <T en={<p>
                    Let h(t) = H(x*(t), u*(t), λ(t)). By the minimum condition h(s) ≤ H(x*(s), u*(t), λ(s)). The right side, as a function of s with u*(t) held fixed, has at s = t the derivative <M x="\big(\tfrac{\partial H}{\partial x}\big)^\top \dot x^* + \big(\tfrac{\partial H}{\partial \lambda}\big)^\top \dot\lambda = -\dot\lambda^\top \dot x^* + \dot x^{*\top} \dot\lambda = 0"/>. So h(s) − h(t) ≤ o(|s − t|) for s on both sides of t, and the derivative of h is zero wherever it exists. As a minimum over compact <M x="\mathcal{U}"/> of functions that are Lipschitz continuous in time, h is Lipschitz continuous and hence constant. ∎
                </p>} ko={<p>
                    h(t) = H(x*(t), u*(t), λ(t))라고 하자. 최소 조건에 의해 h(s) ≤ H(x*(s), u*(t), λ(s))이다. u*(t)를 고정하고 우변을 s의 함수로 보면 s = t에서의 미분은 <M x="\big(\tfrac{\partial H}{\partial x}\big)^\top \dot x^* + \big(\tfrac{\partial H}{\partial \lambda}\big)^\top \dot\lambda = -\dot\lambda^\top \dot x^* + \dot x^{*\top} \dot\lambda = 0"/>이다. 따라서 t의 양쪽에 있는 s에 대해 h(s) − h(t) ≤ o(|s − t|)이고, h의 미분은 존재하는 곳에서 0이다. h는 시간에 대해 Lipschitz 연속인 함수들을 compact 집합{" "}
                    <M x="\mathcal{U}"/>에서 최소화한 값이므로 Lipschitz 연속이고, 따라서 상수이다. ∎
                </p>}/>
            </Proof>

            <h2>{t("Costate and Value Function", "Costate와 value function")}</h2>
            <Theorem title={t("costate as gradient of the value function", "costate는 value function의 gradient")}>
                <T en={<p>
                    Let V be the value function of a problem without explicit time dependence and with free T, twice continuously differentiable near x*(t). Then λ(t) = ∇V(x*(t)) satisfies the costate equation and the minimum condition.
                </p>} ko={<p>
                    V가 시간에 직접 의존하지 않고 T가 자유로운 문제의 value function이고, x*(t) 근처에서 두 번 연속적으로 미분 가능하다고 하자. 그러면 λ(t) = ∇V(x*(t))는 costate equation과 최소 조건을 만족한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Fix t and let g(x) = ℓ(x, u*(t)) + ∇V(x)ᵀf(x, u*(t)). By the HJB equation g ≥ 0 near x*(t), and g = 0 at x*(t), because u*(t) attains the minimum there. This is the minimum condition. Thus g has a minimum at x*(t), and its gradient vanishes: ∂ℓ/∂x + (∂f/∂x)ᵀ∇V + ∇²V f = 0. Since d∇V(x*(t))/dt = ∇²V f, it follows that <M x="\dot\lambda = -\tfrac{\partial \ell}{\partial x} - \big(\tfrac{\partial f}{\partial x}\big)^\top \lambda = -\tfrac{\partial H}{\partial x}"/>. ∎
                </p>} ko={<p>
                    t를 고정하고 g(x) = ℓ(x, u*(t)) + ∇V(x)ᵀf(x, u*(t))라고 하자. HJB equation에 의해 x*(t) 근처에서 g ≥ 0이다. x*(t)에서는 u*(t)가 최솟값을 달성하므로 g = 0이며, 이것이 최소 조건이다. 따라서 g는 x*(t)에서 최소이고 gradient가 0이다. 즉 ∂ℓ/∂x + (∂f/∂x)ᵀ∇V + ∇²V f = 0이다. d∇V(x*(t))/dt = ∇²V f이므로 <M x="\dot\lambda = -\tfrac{\partial \ell}{\partial x} - \big(\tfrac{\partial f}{\partial x}\big)^\top \lambda = -\tfrac{\partial H}{\partial x}"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                λ(0) states by how much the optimal cost changes per unit of change of the initial state. This is the shadow price interpretation of a multiplier. The HJB equation and the minimum principle minimize the same function H. The former does so for all x with λ = ∇V(x), the latter along one trajectory with λ from a differential equation. For the <Link to={to("/algo/lqr")}>LQR</Link> problem V = xᵀPx, and λ = 2Px turns the boundary value problem into a Riccati equation. In discrete time the costate
                is the multiplier of x<sub>k+1</sub> = f(x<sub>k</sub>, u<sub>k</sub>) in the KKT conditions.
            </p>} ko={<p>
                λ(0)은 초기 상태가 단위량만큼 변할 때 최적 비용이 얼마나 변하는지를 나타낸다. 이는 multiplier를 shadow price로 보는 해석과 같다. HJB equation과 minimum principle은 같은 함수 H를 최소화한다. 전자는 모든 x에서 λ = ∇V(x)로, 후자는 trajectory 하나를 따라 미분방정식으로 구한 λ로 최소화한다. <Link to={to("/algo/lqr")}>LQR</Link> 문제에서는 V = xᵀPx이므로 λ = 2Px이고, boundary value problem은 Riccati equation으로 바뀐다. Discrete time에서
                costate는 KKT conditions에서 제약 x<sub>k+1</sub> = f(x<sub>k</sub>, u<sub>k</sub>)의 multiplier이다.
            </p>}/>

            <h2>{t("Minimum-Time Control of the Double Integrator", "Double integrator의 minimum-time control")}</h2>
            <T en={<p>
                A mass of 1 kg moves on a rail with the position p and the velocity v. The force is limited to 1 N. It has to be brought to rest at the origin in minimum time: <M x="\dot p = v,\; \dot v = u"/>, |u| ≤ 1, ℓ = 1, x(T) = 0.
            </p>} ko={<p>
                질량 1 kg인 물체가 rail 위에서 위치 p, 속도 v로 움직인다. 힘은 1 N으로 제한된다. 물체를 최소 시간에 원점에 정지시켜야 한다. 즉 <M x="\dot p = v,\; \dot v = u"/>, |u| ≤ 1, ℓ = 1, x(T) = 0이다.
            </p>}/>
            <Equation x="H = \lambda_0 + \lambda_1 v + \lambda_2 u, \qquad \dot\lambda_1 = 0, \;\; \dot\lambda_2 = -\lambda_1, \qquad u^* = -\operatorname{sign} \lambda_2(t)" terms={[
                ["\\lambda_1, \\lambda_2", t("new term: components of the costate for position and velocity", "새로 추가된 항. 위치와 속도에 해당하는 costate의 성분")], ["\\lambda_0", t("multiplier of the cost", "비용의 multiplier")], ["p, v, u", t("position, velocity and force", "위치, 속도, 힘")], ["H", "Hamiltonian"],
            ]}/>
            <Theorem title={t("time-optimal feedback", "시간 최적 feedback")}>
                <T en={<p>
                    The optimal force takes only the values ±1 and switches at most once. With σ(p, v) = p + v|v|/2 and s = sign σ (s = sign v where σ = 0), the optimal feedback is u* = −s, and the minimum time is
                </p>} ko={<p>
                    최적의 힘은 ±1만 가지며 많아야 한 번 전환된다. σ(p, v) = p + v|v|/2, s = sign σ라고 하자(σ = 0이면 s = sign v). 최적 feedback은 u* = −s이고 최소 시간은 다음과 같다.
                </p>}/>
                <Equation x="T^*(p, v) = s v + 2\sqrt{\tfrac{v^2}{2} + s p}" terms={[
                    ["T^*", t("new term: minimum time, the value function of this problem", "새로 추가된 항. 최소 시간. 이 문제의 value function이다")], ["s", t("new term: side of the switching curve σ = 0", "새로 추가된 항. switching curve σ = 0의 어느 쪽인지를 나타내는 부호")], ["p, v", t("position and velocity", "위치와 속도")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>λ₁ is constant and λ₂(t) = λ₂(0) − λ₁t is linear. If λ₂ were zero on an interval, then λ₁ = 0 as well, and H = 0 would give λ₀ = 0. All multipliers would vanish, which the theorem excludes. So λ₂ has at most one zero, and u* = ±1 with at most one switch. Such an input is called bang-bang.</li>
                    <li>The last arc has to end at the origin. With u = 1 the states satisfy p = v²/2 + const, so the arc into the origin is p = v²/2 with v &lt; 0. With u = −1 it is p = −v²/2 with v &gt; 0. Together they form the switching curve σ = 0.</li>
                    <li>Let σ &gt; 0. If the first force were +1, σ would not decrease: <M x="\dot\sigma = v + |v|u"/>, which is 2v or 0. The state could not reach the curve and end at the origin with one switch. Hence u = −1 first, until the lower branch is reached at the speed w with v = −w. On the first arc p + v²/2 is constant, and on the branch p = w²/2, so w² = p + v²/2 with the initial values. The arcs last v + w and w. The sum is T*. The case σ &lt; 0 follows by reflection.</li>
                    <li>For every state there is thus exactly one extremal. An optimal input exists, because the system is linear, <M x="\mathcal{U}"/> is convex and compact, and the origin can be reached. It has to be an extremal, so the only extremal is optimal. ∎</li>
                </ol>} ko={<ol>
                    <li>λ₁은 상수이고 λ₂(t) = λ₂(0) − λ₁t는 시간의 1차 함수이다. 어떤 구간에서 λ₂가 0이라면 λ₁ = 0이고, H = 0에서 λ₀ = 0이 된다. 그러면 모든 multiplier가 0이 되어 정리에 어긋난다. 따라서 λ₂는 많아야 한 번 0이 되고, u* = ±1은 많아야 한 번 전환된다. 이런 입력을 bang-bang이라고 한다.</li>
                    <li>마지막 arc는 원점에서 끝나야 한다. u = 1이면 p = v²/2 + 상수이므로 원점으로 들어가는 arc는 v &lt; 0인 p = v²/2이다. u = −1이면 v &gt; 0인 p = −v²/2이다. 둘을 합한 것이 switching curve σ = 0이다.</li>
                    <li>σ &gt; 0이라고 하자. 처음 힘이 +1이면 <M x="\dot\sigma = v + |v|u"/>는 2v 또는 0이고, 한 번의 전환으로 곡선에 도달하여 원점에서 끝날 수 없다. 따라서 먼저 u = −1이고, v = −w인 점에서 아래쪽 가지에 도달한다. 첫 arc에서 p + v²/2가 일정하고 가지 위에서 p = w²/2이므로, 초기값으로 w² = p + v²/2이다. 두 arc의 시간은 v + w와 w이며 합이 T*이다. σ &lt; 0인 경우는 대칭으로 얻는다.</li>
                    <li>따라서 상태마다 extremal이 정확히 하나 있다. 시스템이 선형이고 <M x="\mathcal{U}"/>가 convex이고 compact이며 원점에 도달할 수 있으므로 최적 입력이 존재한다. 최적 입력은 extremal이어야 하므로 하나뿐인 extremal이 최적이다. ∎</li>
                </ol>}/>
            </Proof>
            <Example title={t("start at p = 2 m, v = 1 m/s", "p = 2 m, v = 1 m/s에서 시작")}>
                <T en={<ol>
                    <li>σ = 2 + 0.5 = 2.5 &gt; 0, so u = −1 first. w = √2.5 = 1.5811.</li>
                    <li>The first arc lasts 1 + 1.5811 = 2.5811 s. It ends at v = −1.5811 and p = 1.5811²/2 = 1.25. The second arc lasts 1.5811 s, and T* = 4.1623 s.</li>
                    <li>The costate is the gradient of T*: λ₁ = 1/w = 0.6325 and λ₂ = 1 + v/w = 1.6325.</li>
                    <li>Check: H = 1 + 0.6325 · 1 + 1.6325 · (−1) = 0, and λ₂ vanishes at 1.6325/0.6325 = 2.5811 s, the switching time.</li>
                </ol>} ko={<ol>
                    <li>σ = 2 + 0.5 = 2.5 &gt; 0이므로 먼저 u = −1이다. w = √2.5 = 1.5811이다.</li>
                    <li>첫 arc는 1 + 1.5811 = 2.5811 s 동안 이어지고 v = −1.5811, p = 1.5811²/2 = 1.25에서 끝난다. 둘째 arc는 1.5811 s이므로 T* = 4.1623 s이다.</li>
                    <li>Costate는 T*의 gradient이다. λ₁ = 1/w = 0.6325, λ₂ = 1 + v/w = 1.6325이다.</li>
                    <li>확인하면 H = 1 + 0.6325 · 1 + 1.6325 · (−1) = 0이고, λ₂는 1.6325/0.6325 = 2.5811 s, 즉 전환 시각에 0이 된다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                T* is continuous everywhere but not differentiable on the switching curve. On the side from which a trajectory reaches the curve the gradient has a finite limit. On the other side the second arc is short, w → 0, and λ₁ = s/w grows without bound. There the theorem on ∇V does not apply, and T* is a viscosity solution of the HJB equation.
            </p>} ko={<p>
                T*는 모든 곳에서 연속이지만 switching curve에서는 미분할 수 없다. Trajectory가 곡선에 도달하는 쪽에서는 gradient의 극한이 유한하다. 반대쪽에서는 둘째 arc가 짧아져 w → 0이고 λ₁ = s/w가 한없이 커진다. 이곳에는 ∇V에 관한 정리를 적용할 수 없으며, T*는 HJB equation의 viscosity solution이다.
            </p>}/>

            <h2>{t("Singular Arcs", "Singular arc")}</h2>
            <T en={<p>
                If H = a + b(t)u is linear in the input, b(t) is called the switching function. Where b ≠ 0 the input is at a limit. If b vanishes on a whole interval, the minimum condition does not determine the input there. Such a part of the trajectory is a <b>singular arc</b>, and u follows from the condition that the derivatives of b with respect to time vanish as well.
            </p>} ko={<p>
                H = a + b(t)u가 입력에 대해 선형일 때 b(t)를 switching function이라고 한다. b ≠ 0이면 입력은 한계에 있다. 어떤 구간 전체에서 b = 0이면 최소 조건으로는 입력이 정해지지 않는다. Trajectory의 이런 부분을 <b>singular arc</b>라고 하며, 이때 u는 b의 시간에 대한 미분도 모두 0이라는 조건에서 구한다.
            </p>}/>
            <Example title={t("bang-singular solution", "bang arc 뒤에 singular arc가 오는 해")}>
                <T en={<ol>
                    <li>Minimize ∫x² dt over [0, T] with <M x="\dot x = u"/>, |u| ≤ 1, x(0) = 2 and T &gt; 2. H = x² + λu, <M x="\dot\lambda = -2x"/> and λ(T) = 0.</li>
                    <li>On a singular arc λ = 0, so <M x="\dot\lambda = -2x = 0"/> and x = 0. The next derivative gives <M x="\ddot\lambda = -2u = 0"/>, that is u = 0.</li>
                    <li>From x = 2 the input is −1 until x = 0 at t = 2, then 0. With λ(2) = 0, λ(t) = (2 − t)², which is positive before t = 2 as required.</li>
                    <li>The cost is ∫₀²(2 − t)² dt = 8/3. In general V = |x|³/3 for T &gt; |x|, and V′(2) = 4 = λ(0).</li>
                </ol>} ko={<ol>
                    <li><M x="\dot x = u"/>, |u| ≤ 1, x(0) = 2, T &gt; 2에서 [0, T]에 걸친 ∫x² dt를 최소화한다. H = x² + λu, <M x="\dot\lambda = -2x"/>, λ(T) = 0이다.</li>
                    <li>Singular arc에서는 λ = 0이므로 <M x="\dot\lambda = -2x = 0"/>, 즉 x = 0이다. 한 번 더 미분하면 <M x="\ddot\lambda = -2u = 0"/>이므로 u = 0이다.</li>
                    <li>x = 2에서 시작하면 t = 2에 x = 0이 될 때까지 입력은 −1이고 그 뒤에는 0이다. λ(2) = 0이므로 λ(t) = (2 − t)²이고, t = 2 이전에는 조건대로 양수이다.</li>
                    <li>비용은 ∫₀²(2 − t)² dt = 8/3이다. 일반적으로 T &gt; |x|이면 V = |x|³/3이고 V′(2) = 4 = λ(0)이다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                Not every singular extremal is a minimum. A necessary condition is the generalized Legendre–Clebsch condition (Robbins, 1967): if u appears for the first time in the derivative of order 2q of ∂H/∂u, then <M x="(-1)^q \frac{\partial}{\partial u} \frac{d^{2q}}{dt^{2q}} \frac{\partial H}{\partial u} \ge 0"/>. In the example q = 1 and the value is −(−2) = 2.
            </p>} ko={<p>
                Singular extremal이 모두 최소인 것은 아니다. 필요조건으로 generalized Legendre–Clebsch condition(Robbins, 1967)이 있다. ∂H/∂u를 2q번 미분했을 때 u가 처음 나타나면 <M x="(-1)^q \frac{\partial}{\partial u} \frac{d^{2q}}{dt^{2q}} \frac{\partial H}{\partial u} \ge 0"/>이어야 한다. 위의 예제에서는 q = 1이고 값은 −(−2) = 2이다.
            </p>}/>

            <h2>Indirect shooting</h2>
            <T en={<p>
                In general the boundary value problem has no closed solution. In indirect shooting the unknown initial costate and the final time are guessed, state and costate are integrated forwards, and the guess is corrected by Newton&apos;s method until the conditions at the end hold. For the double integrator there are three unknowns and three conditions:
            </p>} ko={<p>
                일반적으로 이 boundary value problem의 해는 식으로 구할 수 없다. Indirect shooting에서는 모르는 초기 costate와 final time을 추측하고 상태와 costate를 앞으로 적분한 다음, 끝에서의 조건이 성립할 때까지 Newton&apos;s method로 추측을 고친다. Double integrator에서는 미지수가 세 개이고 조건도 세 개이다.
            </p>}/>
            <Equation x="r(z) = \begin{bmatrix} p(T) \\ v(T) \\ H(T) \end{bmatrix} = 0, \quad z = \begin{bmatrix} \lambda_1(0) \\ \lambda_2(0) \\ T \end{bmatrix}, \qquad z \leftarrow z - \alpha \Big( \frac{\partial r}{\partial z} \Big)^{-1} r(z)" terms={[
                ["r", t("new term: residual of the conditions at the final time", "새로 추가된 항. final time에서의 조건에 대한 residual")], ["z", t("new term: unknowns of the shooting method", "새로 추가된 항. Shooting의 미지수")], ["\\alpha", t("step size", "step size")],
                ["p, v", t("position and velocity", "위치와 속도")], ["\\lambda_1, \\lambda_2, T, H", t("costate, final time and Hamiltonian", "costate, final time, Hamiltonian")],
            ]}/>
            <T en={<p>
                With a bang-bang input this fails. If λ₂ has no sign change in [0, T], a small change of λ(0) does not change the trajectory at all, and the Jacobian of r is singular. The common remedy is a smoothed problem with the running cost 1 + εu²/2 (Bertrand and Epenoy, 2002, compare several such terms). Minimizing εu²/2 + λ₂u over |u| ≤ 1 gives a continuous input:
            </p>} ko={<p>
                입력이 bang-bang이면 이 방법은 실패한다. [0, T]에서 λ₂의 부호가 바뀌지 않으면 λ(0)을 조금 바꾸어도 trajectory가 전혀 변하지 않으므로 r의 Jacobian이 singular이다. 흔히 쓰는 방법은 running cost를 1 + εu²/2로 바꾼 smoothing이다(Bertrand and Epenoy(2002)는 이런 항을 여러 가지 비교한다). |u| ≤ 1에서 εu²/2 + λ₂u를 최소화하면 입력이 연속이 된다.
            </p>}/>
            <Equation x="u_\varepsilon(t) = \min\big( \max( -\lambda_2(t)/\varepsilon, \, -1 ), \, 1 \big)" terms={[
                ["\\varepsilon", t("new term: smoothing parameter. For ε → 0 the input becomes −sign λ₂", "새로 추가된 항. Smoothing parameter. ε → 0이면 입력은 −sign λ₂가 된다")], ["u_\\varepsilon", t("new term: input of the smoothed problem", "새로 추가된 항. Smoothing한 문제의 입력")], ["\\lambda_2", t("costate of the velocity", "속도에 해당하는 costate")],
            ]}/>
            <T en={<p>
                For a large ε Newton&apos;s method converges from more guesses, but the solution belongs to a different problem. In a continuation ε is lowered in stages, and each stage starts from the solution of the previous one.
            </p>} ko={<p>
                ε이 크면 더 많은 추측에서 Newton&apos;s method가 수렴하지만, 그 해는 다른 문제의 해이다. Continuation에서는 ε을 단계적으로 줄이면서 이전 단계의 해에서 다음 단계를 시작한다.
            </p>}/>
            <Algorithm code={`def indirect_shooting(x0, guess):
    z ← guess                                               # 1
    for ε in 1, 0.5, 0.25, 0.12, 0.06, 0.03, 0.01:          # 2
        repeat:
            integrate x' = f(x, u_ε(λ)), λ' = −∂H/∂x
                from (x0, λ(0)) over [0, T]                 # 3
            r ← (x(T), H(T))
            if |r| < 1e-9: break
            J ← ∂r/∂z by finite differences                 # 4
            d ← −J⁻¹ r
            α ← 1; halve α until |r(z + α d)| decreases     # 5
            z ← z + α d
    return z`} steps={[
                {en: "The costate has no direct physical meaning, so a guess is difficult. Useful sources are a grid solution of a simplified model, since λ = ∇V, or the multipliers of a discretized problem.", ko: "Costate는 물리적인 의미가 직접 드러나지 않아 추측하기 어렵다. λ = ∇V이므로 단순한 모델의 격자 해를 쓰거나, 이산화한 문제의 multiplier를 쓸 수 있다."},
                {en: "If a stage does not converge, the sequence stops. A finer sequence of ε may help.", ko: "어느 단계에서 수렴하지 않으면 중단한다. ε을 더 촘촘하게 줄이면 나아질 수 있다."},
                {en: "One integration has 200 Runge–Kutta steps. The steps scale with T, so the residual depends smoothly on T.", ko: "적분 한 번에 Runge–Kutta step을 200번 쓴다. Step의 길이가 T에 비례하므로 residual은 T에 대해 매끄럽다."},
                {en: "Central differences need two integrations per unknown, 2(n + 1) in total. If J is singular, the method stops.", ko: "Central difference는 미지수마다 적분이 두 번, 모두 2(n + 1)번 필요하다. J가 singular이면 중단한다."},
                {en: "Without the reduction of the step size, T becomes negative for 15 of the 32 guesses used for the results below (ε = 1), and only 1 instead of 7 converges.", ko: "Step size를 줄이지 않으면, 아래 결과에 쓴 추측 32개 가운데 15개에서 T가 음수가 되고(ε = 1) 수렴하는 추측은 7개가 아니라 1개이다."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><ShootingLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en="Table 1. Indirect shooting with continuation from the start (2, 1). First guess λ(0) = (0.5, 0.5), T = 4 s." ko="표 1. (2, 1)에서 시작하는 continuation과 indirect shooting. 첫 initial guess는 λ(0) = (0.5, 0.5), T = 4 s이다."/></caption>
                <thead><tr><th>ε</th><th>{t("Newton steps", "Newton step 수")}</th><th>λ₁(0)</th><th>λ₂(0)</th><th>T (s)</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>7</td><td>0.8756</td><td>2.3756</td><td>4.4262</td></tr>
                    <tr><th>0.5</th><td>4</td><td>0.7692</td><td>2.0192</td><td>4.2501</td></tr>
                    <tr><th>0.25</th><td>3</td><td>0.7056</td><td>1.8306</td><td>4.1886</td></tr>
                    <tr><th>0.12</th><td>3</td><td>0.6690</td><td>1.7290</td><td>4.1690</td></tr>
                    <tr><th>0.06</th><td>3</td><td>0.6511</td><td>1.6811</td><td>4.1641</td></tr>
                    <tr><th>0.03</th><td>2</td><td>0.6418</td><td>1.6568</td><td>4.1627</td></tr>
                    <tr><th>0.01</th><td>2</td><td>0.6356</td><td>1.6406</td><td>4.1623</td></tr>
                    <tr><th>{t("closed form", "해석해")}</th><td></td><td>0.6325</td><td>1.6325</td><td>4.1623</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The final time converges faster than the costate. The region of convergence is small. Of 32 guesses with λ₁(0), λ₂(0) ∈ {"{"}−1, 0, 1, 2{"}"} and T ∈ {"{"}2, 4{"}"}, 7 lead to a solution for ε = 1, and 3 if ε = 0.01 is used directly. With continuation all 7 reach ε = 0.01. The continuation thus retains the guesses that succeed at ε = 1 but does not add any.
            </p>} ko={<p>
                Final time은 costate보다 빨리 수렴한다. 수렴하는 영역은 좁다. λ₁(0), λ₂(0) ∈ {"{"}−1, 0, 1, 2{"}"}, T ∈ {"{"}2, 4{"}"}인 32개의 추측 가운데 ε = 1에서는 7개가 해에 도달하고, 처음부터 ε = 0.01을 쓰면 3개만 도달한다. Continuation을 쓰면 7개가 모두 ε = 0.01까지 도달한다. 즉 continuation은 ε = 1에서 성공한 추측을 유지할 뿐, 성공하는 추측의 수를 늘리지는 않는다.
            </p>}/>
            <T en={<p>
                Table 2 compares the closed form with the grid solver of the page on the <Link to={to("/algo/hjb")}>HJB equation</Link>. Two independent methods are checked against each other in this way. A single node as the target leads to large errors, because hardly any discrete trajectory ends exactly there. The target of the grid is therefore the box |p|, |v| ≤ 0.2, and the exact time is the minimum over the boundary of the box.
            </p>} ko={<p>
                표 2에서는 해석해를 <Link to={to("/algo/hjb")}>HJB 페이지</Link>의 격자 solver와 비교한다. 서로 독립인 두 방법을 확인하는 방법이다. Target을 node 하나로 두면 이산 trajectory가 정확히 그 점에서 끝나는 경우가 거의 없어 오차가 크다. 그래서 격자의 target은 |p|, |v| ≤ 0.2인 상자로 하고, 정확한 시간은 상자의 경계에 대한 최솟값으로 구한다.
            </p>}/>
            <table>
                <caption><T en="Table 2. Minimum time on the grid compared with the exact time at 315 states with |p| ≤ 2 m, |v| ≤ 1.4 m/s. Candidate inputs −1, 0, 1 N." ko="표 2. |p| ≤ 2 m, |v| ≤ 1.4 m/s인 상태 315개에서 격자로 구한 최소 시간과 정확한 값의 비교. 입력 후보는 −1, 0, 1 N이다."/></caption>
                <thead><tr><th>{t("nodes in p", "p축 node 수")}</th><th>h (s)</th><th>sweep</th><th>{t("mean error (s)", "평균 오차(s)")}</th><th>{t("largest error (s)", "최대 오차(s)")}</th></tr></thead>
                <tbody>
                    <tr><th>41</th><td>0.2</td><td>58</td><td>0.173</td><td>0.298</td></tr>
                    <tr><th>81</th><td>0.1</td><td>99</td><td>0.125</td><td>0.245</td></tr>
                    <tr><th>161</th><td>0.1</td><td>87</td><td>0.065</td><td>0.127</td></tr>
                    <tr><th>321</th><td>0.05</td><td>156</td><td>0.043</td><td>0.087</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The error decreases with refinement, but slowly. The largest errors occur along trajectories that graze the box, where the exact time to the box is discontinuous. Shooting reaches four correct decimals of T with 24 Newton steps, but for one initial state only.
            </p>} ko={<p>
                격자를 촘촘하게 하면 오차가 줄지만 속도는 느리다. 오차가 가장 큰 곳은 상자를 스치는 trajectory 근처이며, 그곳에서는 상자까지의 정확한 시간이 불연속이다. Shooting은 Newton step 24번으로 T를 소수 넷째 자리까지 맞히지만, 초기 상태 하나에 대한 결과이다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Necessary, not sufficient.</b> An extremal can be a local minimum, a saddle point or a maximum. Here uniqueness settles the question. For nonlinear systems several extremals usually exist, for example one for each number of swings of a pendulum, and their costs have to be compared.</li>
                <li><b>Sensitivity.</b> The costate equation has the matrix −(∂f/∂x)ᵀ, so directions in which the state decays grow in the costate. For a pendulum near the upright state the rate is √(g/l) = 3.13 s⁻¹. An error in λ(0) grows by the factor e<sup>3.13·4</sup> ≈ 2.8 · 10⁵ within 4 s. Multiple shooting divides the interval into short parts and avoids this growth.</li>
                <li><b>State constraints.</b> Limits on the state add multipliers and jumps of the costate, and the sequence of active limits has to be known in advance. <Link to={to("/algo/direct-transcription")}>Direct methods</Link>, which discretize the problem first and pass it to an optimization solver, are therefore more common in robotics.</li>
                <li><b>Open loop.</b> The result is an input for one initial state. Feedback has to be added by tracking (<Link to={to("/algo/tvlqr")}>time-varying LQR</Link>) or by repeated solution (<Link to={to("/algo/mpc")}>MPC</Link>). The bang-bang feedback of this page, applied with a sampling period, switches back and forth along the switching curve and near the origin. In practice it is combined with a linear controller near the target.</li>
            </ul>} ko={<ul>
                <li><b>필요조건이며 충분조건이 아니다.</b> Extremal은 local minimum일 수도, saddle point나 maximum일 수도 있다. 이 페이지에서는 extremal이 하나뿐이어서 문제가 되지 않았다. 비선형 시스템에는 보통 extremal이 여러 개 있다. 예를 들어 pendulum에서는 흔드는 횟수마다 하나씩 있을 수 있으며, 비용을 서로 비교해야 한다.</li>
                <li><b>민감도.</b> Costate equation의 행렬은 −(∂f/∂x)ᵀ이므로, 상태가 감쇠하는 방향에서 costate는 커진다. Upright position 근처의 pendulum에서 그 속도는 √(g/l) = 3.13 s⁻¹이다. λ(0)의 오차는 4 s 동안 e<sup>3.13·4</sup> ≈ 2.8 · 10⁵배가 된다. Multiple shooting은 구간을 짧게 나누어 이 증가를 피한다.</li>
                <li><b>상태 제약.</b> 상태에 한계가 있으면 multiplier가 추가되고 costate가 불연속으로 변하며, 어떤 한계가 어떤 순서로 활성화되는지를 미리 알아야 한다. 그래서 로봇에서는 문제를 먼저 이산화한 다음 optimization solver로 푸는 <Link to={to("/algo/direct-transcription")}>direct method</Link>를 더 많이 쓴다.</li>
                <li><b>Open loop.</b> 결과는 초기 상태 하나에 대한 입력이다. Feedback은 tracking(<Link to={to("/algo/tvlqr")}>time-varying LQR</Link>)이나 반복 계산(<Link to={to("/algo/mpc")}>MPC</Link>)으로 추가해야 한다. 이 페이지의 bang-bang feedback을 sampling period마다 적용하면 switching curve와 원점 근처에서 입력이 계속 오간다. 실제로는 목표 근처에서 선형 제어기와 함께 쓴다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/pmp.py", code: python}, {path: "document/src/engine/pmp.ts", code: typescript}]}/>
            <References works={["pontryagin", "applied", "robbins", "bertrand", "bardi"]}/>
        </>
    )
}

export default MinimumPrinciple
