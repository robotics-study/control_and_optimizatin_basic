import {Link} from "react-router-dom"
import {T, useLang, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ValueLab from "../views/ValueLab"
import python from "../../../python/copt/control/hjb.py?raw"
import typescript from "../engine/hjb.ts?raw"

const DP = "https://robotics-study.github.io/reinforce_learning_basic/algo/dynamic_programming/"

const Hjb = () => {
    const t = useTr()
    const to = useTo()
    const dp = useLang() === "ko" ? `${DP}?lang=ko` : DP
    return (
        <>
            <T en={<p>
                The introduction of this section derives the Bellman equation for discrete steps. A robot moves in continuous time, and its input can change at every instant. This page derives the corresponding equation for continuous time, the Hamilton–Jacobi–Bellman (HJB) equation. Its solution gives the optimal
                feedback for every state, also for nonlinear dynamics and limited inputs. The page then explains why a solution in the classical sense often does not exist, which generalised solution replaces it, and how it is computed on a grid. The example is the swing-up of a pendulum whose motor is too weak to lift it directly.
            </p>} ko={<p>
                이 대분류의 소개 페이지에서는 step이 discrete인 경우의 Bellman equation을 유도했다. 로봇은 continuous time에서 움직이고 입력도 매 순간 바뀔 수 있다. 이 페이지에서는 이에 해당하는 식인 Hamilton–Jacobi–Bellman(HJB) equation을 유도한다. 이 식의 해를 알면 dynamics가 비선형이고
                입력이 제한되어 있어도 모든 상태에서 최적 feedback을 얻는다. 이어서 고전적인 의미의 해가 존재하지 않는 경우가 많은 이유와 이를 대신하는 일반화된 해, 그리고 격자에서 해를 계산하는 방법을 설명한다. 예제는 모터가 약해서 곧바로 들어 올릴 수 없는 pendulum의 swing-up이다.
            </p>}/>

            <h2>{t("Problem", "문제")}</h2>
            <Equation x="V(x) = \inf_{u(\cdot)} \int_0^\infty \ell\big(x(t), u(t)\big)\, dt \quad \text{s.t.} \quad \dot x = f(x, u), \;\; x(0) = x, \;\; u(t) \in \mathcal{U}" terms={[
                ["V", t("new term: value function, the smallest cost from the state x. In discrete time it is called cost-to-go", "새로 추가된 항. value function. 상태 x에서 시작할 때의 최소 비용이며, discrete time에서는 cost-to-go라고 불렀다")], ["\\ell", t("new term: running cost, ℓ ≥ 0", "새로 추가된 항. running cost. ℓ ≥ 0")],
                ["f", t("dynamics", "dynamics")], ["x, u", t("state and input", "상태와 입력")], ["\\mathcal{U}", t("set of admissible inputs, assumed compact", "허용되는 입력의 집합. compact라고 가정한다")],
            ]}/>
            <T en={<p>
                Given are f, ℓ and <M x="\mathcal{U}"/>. Sought are V and a feedback that attains it. f is assumed to be Lipschitz continuous in x, so that every measurable input gives exactly one trajectory, and f and ℓ are continuous. The value is finite only if the state can be brought to a point where the running cost vanishes. The origin is such a point if f(0, 0) = 0 and ℓ(0, 0) = 0. Problems that end
                at a target set are included by setting f and ℓ to zero on the target. For ℓ = 1 elsewhere, V is then the minimum time to the target.
            </p>} ko={<p>
                f, ℓ, <M x="\mathcal{U}"/>가 주어지고, V와 V를 달성하는 feedback을 구한다. f는 x에 대해 Lipschitz 연속이어서 measurable인 입력마다 trajectory가 하나로 정해지고, f와 ℓ은 연속이라고 가정한다. Running cost가 0인 점으로 상태를 옮길 수 있어야 V가 유한하다. f(0, 0) = 0, ℓ(0, 0) = 0이면 원점이 그런 점이다. Target set에 도달하면 끝나는
                문제는 target 위에서 f와 ℓ을 0으로 두면 된다. 그 밖에서 ℓ = 1이면 V는 target까지의 최소 시간이다.
            </p>}/>

            <h2>Principle of optimality</h2>
            <Theorem title={t("Bellman's principle of optimality in continuous time", "continuous time에서의 principle of optimality")}>
                <T en={<p>For every x with V(x) &lt; ∞ and every h &gt; 0,</p>} ko={<p>V(x) &lt; ∞인 모든 x와 모든 h &gt; 0에 대해 다음이 성립한다.</p>}/>
                <Equation x="V(x) = \inf_{u(\cdot)} \Big\{ \int_0^h \ell\big(x(t), u(t)\big)\, dt + V\big(x(h)\big) \Big\}" terms={[
                    ["V", "value function"], ["h", t("length of the first part of the trajectory", "trajectory 첫 부분의 길이")], ["\\ell", "running cost"], ["x(h)", t("state reached at the time h with the input u", "입력 u로 시각 h에 도달한 상태")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let u be any input. Its cost is the integral up to h plus the cost of the remaining input, which starts at x(h) and therefore costs at least V(x(h)). Taking the infimum over u gives “≥”. For the other direction choose u on [0, h] arbitrarily with V(x(h)) &lt; ∞ and ε &gt; 0, and continue with an input whose cost from x(h) is at most V(x(h)) + ε. Such an input exists by the
                    definition of the infimum. The combined input is admissible, so V(x) is at most the integral plus V(x(h)) + ε. Since u and ε are arbitrary, “≤” follows. ∎
                </p>} ko={<p>
                    u를 임의의 입력이라고 하자. u의 비용은 h까지의 적분과 나머지 입력의 비용의 합이다. 나머지 입력은 x(h)에서 시작하므로 그 비용은 V(x(h)) 이상이다. u에 대해 infimum을 취하면 “≥”를 얻는다. 반대 방향을 보이기 위해 V(x(h)) &lt; ∞인 입력 u를 [0, h]에서 임의로 고르고, ε &gt; 0에 대해 x(h)에서 시작하는 비용이 V(x(h)) + ε 이하인 입력으로 이어 간다.
                    이런 입력은 infimum의 정의에 의해 존재한다. 이어 붙인 입력도 허용되므로 V(x)는 적분과 V(x(h)) + ε의 합 이하이다. u와 ε이 임의이므로 “≤”가 성립한다. ∎
                </p>}/>
            </Proof>

            <h2>Hamilton–Jacobi–Bellman equation</h2>
            <T en={<p>
                The HJB equation is the limit h → 0. Assume that V is continuously differentiable near x. For a constant input u on [0, h] the principle of optimality gives V(x) ≤ hℓ(x, u) + V(x + hf(x, u)) + o(h) = V(x) + h(ℓ(x, u) + ∇V(x)ᵀf(x, u)) + o(h). Dividing by h yields ℓ + ∇Vᵀf ≥ 0 for every <M x="u \in \mathcal{U}"/>. Conversely, for each h there is an
                input whose cost is within h² of the infimum. Along it the state moves by O(h) because f is bounded near x, so h² ≥ ∫₀ʰ (ℓ(x, u(t)) + ∇V(x)ᵀf(x, u(t))) dt + o(h) ≥ h · min<sub>u</sub>(ℓ + ∇Vᵀf) + o(h). Dividing by h shows that the minimum is not positive. Both statements together give
            </p>} ko={<p>
                HJB equation은 h → 0의 극한이다. V가 x 근처에서 연속적으로 미분 가능하다고 하자. [0, h]에서 상수인 입력 u에 principle of optimality를 쓰면 V(x) ≤ hℓ(x, u) + V(x + hf(x, u)) + o(h) = V(x) + h(ℓ(x, u) + ∇V(x)ᵀf(x, u)) + o(h)이다. h로 나누면 모든 <M x="u \in \mathcal{U}"/>에서 ℓ + ∇Vᵀf ≥ 0이다. 반대로, 각 h마다 비용과 infimum의
                차이가 h² 이하인 입력이 있다. f가 x 근처에서 유계이므로 이 입력으로 상태는 O(h)만큼 움직이고, h² ≥ ∫₀ʰ (ℓ(x, u(t)) + ∇V(x)ᵀf(x, u(t))) dt + o(h) ≥ h · min<sub>u</sub>(ℓ + ∇Vᵀf) + o(h)이다. h로 나누면 최솟값이 양수가 아님을 알 수 있다. 두 결과를 합하면 다음을 얻는다.
            </p>}/>
            <Equation x="\min_{u \in \mathcal{U}} \big\{ \ell(x, u) + \nabla V(x)^\top f(x, u) \big\} = 0" terms={[
                ["\\nabla V", t("new term: gradient of the value function with respect to the state", "새로 추가된 항. 상태에 대한 value function의 gradient")], ["\\ell, f", t("running cost and dynamics", "running cost와 dynamics")], ["u, \\mathcal{U}", t("input and set of admissible inputs", "입력과 허용되는 입력의 집합")],
            ]}/>
            <T en={<p>
                The term ∇Vᵀf is the rate at which V changes along the trajectory. The equation states that with the best input the value decreases exactly as fast as cost is paid, dV/dt = −ℓ, and that no input makes it decrease faster. A positive definite V is therefore a <Link to={to("/algo/stability")}>Lyapunov function</Link> of the optimal closed loop wherever ℓ &gt; 0. For a finite horizon with the terminal cost φ
                the value depends on time as well, and the same derivation gives −∂V/∂t = min<sub>u</sub>{"{"}ℓ + ∇Vᵀf{"}"} with V(x, T) = φ(x). For a cost discounted by e<sup>−αt</sup> the right side is αV instead of 0.
            </p>} ko={<p>
                ∇Vᵀf는 trajectory를 따라 V가 변하는 속도이다. 이 식은 가장 좋은 입력을 쓰면 비용을 치르는 만큼 V가 줄어들고(dV/dt = −ℓ), 어떤 입력으로도 그보다 빨리 줄일 수 없다는 뜻이다. 따라서 V가 positive definite이면, ℓ &gt; 0인 곳에서 V는 최적 closed loop의 <Link to={to("/algo/stability")}>Lyapunov function</Link>이다. Horizon이 유한하고 terminal cost가 φ이면 V는 시간에도
                의존하며, 같은 방법으로 −∂V/∂t = min<sub>u</sub>{"{"}ℓ + ∇Vᵀf{"}"}, V(x, T) = φ(x)를 얻는다. 비용에 discount e<sup>−αt</sup>를 곱하면 우변이 0 대신 αV가 된다.
            </p>}/>
            <T en={<p>
                For dynamics that are affine in the input, f = a(x) + B(x)u, and the cost ℓ = q(x) + uᵀRu with R ≻ 0 and no input limit, the minimiser follows from setting the gradient 2Ru + Bᵀ∇V to zero:
            </p>} ko={<p>
                Dynamics가 입력에 대해 affine, 즉 f = a(x) + B(x)u이고 비용이 ℓ = q(x) + uᵀRu(R ≻ 0)이며 입력에 제한이 없으면, gradient 2Ru + Bᵀ∇V를 0으로 두어 minimizer를 구한다.
            </p>}/>
            <Equation x="u^*(x) = -\tfrac12 R^{-1} B(x)^\top \nabla V(x), \qquad q + \nabla V^\top a - \tfrac14 \nabla V^\top B R^{-1} B^\top \nabla V = 0" terms={[
                ["u^*", t("optimal feedback", "최적 feedback")], ["a, B", t("dynamics without input, and input matrix", "입력이 없을 때의 dynamics와 입력 행렬")], ["q, R", t("state cost and input weight", "상태 비용과 입력 가중치")], ["\\nabla V", t("gradient of the value function", "value function의 gradient")],
            ]}/>
            <Example title={t("double integrator with a quadratic cost", "quadratic cost를 쓰는 double integrator")}>
                <T en={<ol>
                    <li>Let <M x="\dot p = v,\; \dot v = u"/> and ℓ = p² + v² + u². Try a quadratic function with three unknowns, V = p₁₁p² + 2p₁₂pv + p₂₂v². Then ∇V = (2p₁₁p + 2p₁₂v, 2p₁₂p + 2p₂₂v) and u* = −½ ∂V/∂v = −(p₁₂p + p₂₂v).</li>
                    <li>The equation becomes p² + v² + 2(p₁₁p + p₁₂v)v − (p₁₂p + p₂₂v)² = 0 for all p and v.</li>
                    <li>Comparing coefficients: p² gives 1 − p₁₂² = 0, pv gives 2p₁₁ − 2p₁₂p₂₂ = 0, and v² gives 1 + 2p₁₂ − p₂₂² = 0.</li>
                    <li>The positive definite solution is p₁₂ = 1, p₂₂ = √3, p₁₁ = √3. Hence V(1, 0) = 1.732 and u* = −p − 1.732v.</li>
                </ol>} ko={<ol>
                    <li><M x="\dot p = v,\; \dot v = u"/>이고 ℓ = p² + v² + u²라고 하자. 미지수가 세 개인 2차 함수 V = p₁₁p² + 2p₁₂pv + p₂₂v²을 대입한다. ∇V = (2p₁₁p + 2p₁₂v, 2p₁₂p + 2p₂₂v)이고 u* = −½ ∂V/∂v = −(p₁₂p + p₂₂v)이다.</li>
                    <li>HJB equation은 모든 p, v에서 p² + v² + 2(p₁₁p + p₁₂v)v − (p₁₂p + p₂₂v)² = 0이 된다.</li>
                    <li>계수를 비교한다. p²에서 1 − p₁₂² = 0, pv에서 2p₁₁ − 2p₁₂p₂₂ = 0, v²에서 1 + 2p₁₂ − p₂₂² = 0이다.</li>
                    <li>Positive definite인 해는 p₁₂ = 1, p₂₂ = √3, p₁₁ = √3이다. 따라서 V(1, 0) = 1.732이고 u* = −p − 1.732v이다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                In general V = xᵀPx turns the HJB equation of a linear system into the continuous-time algebraic Riccati equation Q + AᵀP + PA − PBR⁻¹BᵀP = 0. The <Link to={to("/algo/lqr")}>next page</Link> treats the discrete-time version.
            </p>} ko={<p>
                일반적으로 선형 시스템의 HJB equation에 V = xᵀPx를 대입하면 continuous-time algebraic Riccati equation Q + AᵀP + PA − PBR⁻¹BᵀP = 0이 된다. Discrete time의 식은 <Link to={to("/algo/lqr")}>다음 페이지</Link>에서 다룬다.
            </p>}/>

            <h2>{t("Verification Theorem", "Verification theorem")}</h2>
            <T en={<p>
                The derivation shows that a smooth value function satisfies the equation. In practice the opposite direction is needed: a function has been found that satisfies the equation, and the question is whether it is the value function.
            </p>} ko={<p>
                위의 유도는 매끄러운 value function이 이 식을 만족한다는 것을 보여 준다. 실제로는 반대 방향이 필요하다. 식을 만족하는 함수를 찾았을 때 그것이 value function인지를 알아야 한다.
            </p>}/>
            <Theorem title="verification">
                <T en={<p>
                    Let W be continuously differentiable with W ≥ 0 and W(0) = 0, and let it satisfy the HJB equation for all x. Let π(x) attain the minimum, and let the closed loop <M x="\dot x = f(x, \pi(x))"/> have a solution for all t ≥ 0 that converges to 0. Then this trajectory costs exactly W(x₀), and no input whose trajectory converges to 0 costs less.
                </p>} ko={<p>
                    W가 연속적으로 미분 가능하고 W ≥ 0, W(0) = 0이며, 모든 x에서 HJB equation을 만족한다고 하자. π(x)에서 최솟값이 되고, closed loop <M x="\dot x = f(x, \pi(x))"/>의 해가 모든 t ≥ 0에서 존재하여 0으로 수렴한다고 하자. 그러면 이 trajectory의 비용은 정확히 W(x₀)이고, trajectory가 0으로 수렴하는 어떤 입력의 비용도 이보다 작지 않다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    For any input, dW(x(t))/dt = ∇Wᵀf(x, u) ≥ −ℓ(x, u) by the HJB equation. Integration from 0 to T gives <M x="\int_0^T \ell \, dt \ge W(x_0) - W(x(T))"/>. If x(T) → 0, then W(x(T)) → 0 by continuity, and the cost is at least W(x₀). For u = π(x) the inequality is an equality at every time, and the cost equals W(x₀). ∎
                </p>} ko={<p>
                    어떤 입력에 대해서도 HJB equation에 의해 dW(x(t))/dt = ∇Wᵀf(x, u) ≥ −ℓ(x, u)이다. 0부터 T까지 적분하면 <M x="\int_0^T \ell \, dt \ge W(x_0) - W(x(T))"/>이다. x(T) → 0이면 연속성에 의해 W(x(T)) → 0이므로 비용은 W(x₀) 이상이다. u = π(x)이면 매 시각 등호가 성립하므로 비용은 W(x₀)와 같다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The condition that the closed loop converges cannot be omitted. For <M x="\dot x = x + u"/> and ℓ = u² the function W = px² gives min<sub>u</sub>{"{"}u² + 2px(x + u){"}"} = (2p − p²)x², so both p = 0 and p = 2 solve the equation. For p = 0 the feedback is u = 0. It costs nothing, but the state diverges, because the cost does not observe it. For p = 2 the feedback u = −2x stabilises the system, and 2x² is the
                smallest cost of any input that brings the state to 0. The HJB equation alone does not select the solution.
            </p>} ko={<p>
                Closed loop가 수렴한다는 조건은 생략할 수 없다. <M x="\dot x = x + u"/>, ℓ = u²에 W = px²을 대입하면 min<sub>u</sub>{"{"}u² + 2px(x + u){"}"} = (2p − p²)x²이므로 p = 0과 p = 2가 모두 해이다. p = 0이면 feedback은 u = 0이다. 비용은 들지 않지만 상태는 발산하며, 비용에 상태가 나타나지 않으므로 이를 알 수 없다. p = 2이면 u = −2x가 시스템을 안정화하고, 2x²은
                상태를 0으로 보내는 입력의 비용 가운데 최솟값이다. HJB equation만으로는 해가 하나로 정해지지 않는다.
            </p>}/>

            <h2>{t("Viscosity Solutions", "Viscosity solution")}</h2>
            <T en={<p>
                Both the derivation and the verification theorem assume that V is differentiable. This assumption fails in simple problems. Let <M x="\dot x = u"/> with |u| ≤ 1 on the interval [−1, 1], and let V be the minimum time to reach one of the two ends. Obviously V(x) = 1 − |x|. The HJB equation is min<sub>|u| ≤ 1</sub>{"{"}1 + V′u{"}"} = 1 − |V′| = 0 with V(±1) = 0. By the mean value theorem no differentiable function with V(±1) = 0 satisfies |V′| = 1 everywhere, since V′ has to
                vanish somewhere. If the equation is required only where V is differentiable, there are infinitely many solutions: |x| − 1 is one, and every zigzag line with slopes ±1 and the correct boundary values is another. A definition is needed that admits the kink of 1 − |x| and rejects the others.
            </p>} ko={<p>
                앞의 유도와 verification theorem은 모두 V가 미분 가능하다고 가정한다. 이 가정은 간단한 문제에서도 성립하지 않는다. 구간 [−1, 1]에서 <M x="\dot x = u"/>, |u| ≤ 1이고, V가 두 끝 중 하나에 도달하는 최소 시간이라고 하자. V(x) = 1 − |x|임은 바로 알 수 있다. HJB equation은 min<sub>|u| ≤ 1</sub>{"{"}1 + V′u{"}"} = 1 − |V′| = 0, V(±1) = 0이다. 평균값 정리에 의해 V(±1) = 0인 미분 가능한 함수는
                V′ = 0인 점을 가지므로, 모든 곳에서 |V′| = 1일 수는 없다. V가 미분 가능한 곳에서만 식이 성립하면 된다고 하면 이번에는 해가 무수히 많다. |x| − 1도 해이고, 기울기가 ±1이고 경계값이 맞는 모든 꺾은선이 해이다. 1 − |x|의 꺾인 점은 허용하고 나머지는 제외하는 정의가 필요하다.
            </p>}/>
            <Definition title={t("viscosity solution; Crandall and Lions, 1983, in the form of Crandall, Evans and Lions, 1984", "viscosity solution. Crandall and Lions(1983), 아래의 형태는 Crandall, Evans and Lions(1984)")}>
                <T en={<p>
                    Write the equation as F(x, V, ∇V) = 0 with F(x, V, p) = αV + <M x="\max_{u \in \mathcal{U}} \{ -\ell(x, u) - p^\top f(x, u) \}"/>, where α ≥ 0 is the discount rate. A continuous function V on an open set Ω is a <b>viscosity subsolution</b> if for every continuously differentiable φ and every local maximum x₀ of V − φ in Ω, F(x₀, V(x₀), ∇φ(x₀)) ≤ 0. It is a <b>viscosity supersolution</b> if for every such φ and every local minimum x₀ of V − φ, F(x₀, V(x₀), ∇φ(x₀)) ≥ 0.
                    It is a <b>viscosity solution</b> if it is both.
                </p>} ko={<p>
                    방정식을 F(x, V, ∇V) = 0으로 적는다. F(x, V, p) = αV + <M x="\max_{u \in \mathcal{U}} \{ -\ell(x, u) - p^\top f(x, u) \}"/>이고 α ≥ 0은 discount rate이다. Open set Ω에서 연속인 함수 V가 있을 때, 연속적으로 미분 가능한 모든 φ와 V − φ의 Ω 안에 있는 모든 local maximum x₀에서 F(x₀, V(x₀), ∇φ(x₀)) ≤ 0이면 V를 <b>viscosity subsolution</b>이라고 한다. 모든 φ와 V − φ의 모든 local minimum
                    x₀에서 F(x₀, V(x₀), ∇φ(x₀)) ≥ 0이면 <b>viscosity supersolution</b>이라고 한다. 둘 다이면 <b>viscosity solution</b>이다.
                </p>}/>
            </Definition>
            <T en={<p>
                The derivative is thus transferred to smooth functions that touch V from above (at a maximum of V − φ) or from below. Where V is differentiable, ∇φ(x₀) = ∇V(x₀) in both cases, and the definition reduces to the equation itself. The sign of F is part of the definition: F = 0 and −F = 0 have different viscosity solutions.
            </p>} ko={<p>
                미분을 V 대신 V에 위에서 접하는 매끄러운 함수(V − φ의 maximum)와 아래에서 접하는 매끄러운 함수로 옮긴 것이다. V가 미분 가능한 점에서는 두 경우 모두 ∇φ(x₀) = ∇V(x₀)이므로 정의는 원래 방정식과 같아진다. F의 부호도 정의의 일부이다. F = 0과 −F = 0의 viscosity solution은 서로 다르다.
            </p>}/>
            <Example title={t("the kink of the minimum time", "최소 시간의 꺾인 점")}>
                <T en={<ul>
                    <li>Here F = |p| − 1. For V = 1 − |x| and x₀ = 0, a smooth φ touching from above satisfies |φ′(0)| ≤ 1, so F ≤ 0 as required. No smooth φ touches from below, because φ′(0) would have to be at least 1 (from the left) and at most −1 (from the right). The condition for a supersolution is void. V is a viscosity solution.</li>
                    <li>For W = |x| − 1 the roles are exchanged. The constant φ = −1 touches W from below at 0, and F = |0| − 1 = −1 &lt; 0 violates the condition for a supersolution. W is rejected. In the same way every kink that points downwards is excluded, and 1 − |x| is the only remaining zigzag line.</li>
                    <li>The name comes from the regularised equation −εV″ + |V′| − 1 = 0, in which the second derivative acts like the viscosity of a fluid. Its smooth solution is V<sub>ε</sub> = 1 − |x| + ε(e<sup>−1/ε</sup> − e<sup>−|x|/ε</sup>), as substitution shows: for x &gt; 0, V<sub>ε</sub>′ = −1 + e<sup>−x/ε</sup> and −εV<sub>ε</sub>″ = e<sup>−x/ε</sup>. For ε → 0 it converges to 1 − |x| and not to any other zigzag line.</li>
                </ul>} ko={<ul>
                    <li>여기서는 F = |p| − 1이다. V = 1 − |x|, x₀ = 0에서 위에서 접하는 매끄러운 φ는 |φ′(0)| ≤ 1이므로 F ≤ 0이 성립한다. 아래에서 접하는 매끄러운 φ는 없다. φ′(0)이 왼쪽 조건으로는 1 이상, 오른쪽 조건으로는 −1 이하여야 하기 때문이다. 따라서 supersolution의 조건은 확인할 것이 없고, V는 viscosity solution이다.</li>
                    <li>W = |x| − 1에서는 반대가 된다. 상수 함수 φ = −1이 0에서 W에 아래에서 접하고, F = |0| − 1 = −1 &lt; 0이므로 supersolution의 조건을 만족하지 않는다. 그래서 W는 제외된다. 마찬가지로 아래로 뾰족한 꺾인 점은 모두 제외되고, 꺾은선 가운데 1 − |x|만 남는다.</li>
                    <li>이름은 regularized equation −εV″ + |V′| − 1 = 0에서 왔다. 여기서 2차 미분 항이 유체의 viscosity와 같은 역할을 한다. 매끄러운 해는 V<sub>ε</sub> = 1 − |x| + ε(e<sup>−1/ε</sup> − e<sup>−|x|/ε</sup>)이다. x &gt; 0에서 V<sub>ε</sub>′ = −1 + e<sup>−x/ε</sup>, −εV<sub>ε</sub>″ = e<sup>−x/ε</sup>을 대입하면 확인할 수 있다. ε → 0이면 이 해는 다른 꺾은선이 아니라 1 − |x|로 수렴한다.</li>
                </ul>}/>
            </Example>
            <Theorem title={t("discounted infinite horizon; see Bardi and Capuzzo-Dolcetta, 1997, Chapter III", "discount가 있는 infinite horizon. Bardi and Capuzzo-Dolcetta(1997) III장")}>
                <T en={<p>
                    Let <M x="\mathcal{U}"/> be compact, let f and ℓ be bounded and continuous, and Lipschitz continuous in x with a constant that does not depend on u. Let α &gt; 0. Then <M x="V(x) = \inf_u \int_0^\infty e^{-\alpha t} \ell \, dt"/> is bounded and uniformly continuous, and it is the only viscosity solution of αV + max<sub>u</sub>{"{"}−ℓ − ∇Vᵀf{"}"} = 0 in ℝⁿ within the class of bounded and uniformly continuous functions.
                </p>} ko={<p>
                    <M x="\mathcal{U}"/>가 compact이고, f와 ℓ이 유계이고 연속이며, x에 대해 u와 무관한 상수로 Lipschitz 연속이라고 하자. α &gt; 0이라고 하자. 그러면 <M x="V(x) = \inf_u \int_0^\infty e^{-\alpha t} \ell \, dt"/>는 유계이고 uniformly continuous이다. 또한 유계이고 uniformly continuous인 함수 중에서 ℝⁿ에서 αV + max<sub>u</sub>{"{"}−ℓ − ∇Vᵀf{"}"} = 0의 유일한 viscosity solution이다.
                </p>}/>
            </Theorem>
            <T en={<p>
                The theorem is quoted without proof. That V is a viscosity solution follows from the principle of optimality with the argument used above, applied to φ instead of V. Uniqueness is the difficult part and rests on a comparison principle. The assumption α &gt; 0 matters. Without a discount, V + c solves the same equation for every constant c, and further conditions are needed, such as V = 0 on a target set and V &gt; 0
                outside. The swing-up problem below is of this undiscounted kind and is not covered by the theorem as stated.
            </p>} ko={<p>
                이 정리는 증명 없이 인용한다. V가 viscosity solution이라는 사실은 위에서 V에 적용한 논증을 φ에 적용하면 principle of optimality에서 나온다. 어려운 부분은 유일성이며 comparison principle로 증명한다. α &gt; 0이라는 가정은 중요하다. Discount가 없으면 모든 상수 c에 대해 V + c도 같은 방정식을 만족하므로, target set에서 V = 0이고 그 밖에서 V &gt; 0이라는 것과 같은
                조건이 더 필요하다. 아래의 swing-up 문제에는 discount가 없으므로 이 정리를 그대로 적용할 수 없다.
            </p>}/>

            <h2>{t("Solution on a Grid", "격자에서의 해")}</h2>
            <T en={<p>
                For the computation the principle of optimality is applied with a finite step h and an input that is constant over the step. The state space is covered by nodes, and V is stored only there. The state reached after one step is in general not a node, so V is interpolated between the 2<sup>d</sup> corners of the cell in which it lies. This is called a semi-Lagrangian scheme (Falcone and Ferretti, 2013):
            </p>} ko={<p>
                계산할 때는 길이가 유한한 step h와 step 동안 일정한 입력에 principle of optimality를 적용한다. 상태 공간에 node를 배치하고 V를 node에서만 저장한다. 한 step 뒤의 상태는 일반적으로 node가 아니므로, 그 상태가 들어 있는 cell의 꼭짓점 2<sup>d</sup>개에서 V를 interpolation한다. 이를 semi-Lagrangian scheme이라고 한다(Falcone and Ferretti, 2013).
            </p>}/>
            <Equation x="V_{k+1}(x_i) = \min_{u \in \mathcal{U}_h} \Big\{ h\,\ell(x_i, u) + \sum_j w_{ij}(u)\, V_k(x_j) \Big\}, \qquad V_0 = 0" terms={[
                ["V_k", t("values at the nodes after k sweeps", "sweep을 k번 한 뒤 node에서의 값")], ["x_i, x_j", t("nodes of the grid", "격자의 node")], ["h", t("time step", "time step")], ["\\mathcal{U}_h", t("finite set of candidate inputs", "입력 후보의 유한 집합")],
                ["w_{ij}(u)", t("new term: interpolation weights of the state reached from node i with the input u. They are nonnegative and sum to 1", "새로 추가된 항. Node i에서 입력 u로 도달한 상태의 interpolation 가중치. 0 이상이고 합은 1이다")], ["\\ell", "running cost"],
            ]}/>
            <T en={<p>
                Because the weights are nonnegative and sum to 1, they can be read as transition probabilities. The scheme is the exact <a href={dp} target="_blank" rel="noopener noreferrer">dynamic programming recursion of a Markov decision process</a> on the nodes, and all sweeps together are value iteration. The page linked here uses a discount factor below 1, which makes the recursion a contraction. Here there is no discount, and convergence rests on monotonicity instead.
            </p>} ko={<p>
                가중치는 0 이상이고 합이 1이므로 transition probability로 볼 수 있다. 따라서 이 식은 node를 상태로 하는 <a href={dp} target="_blank" rel="noopener noreferrer">Markov decision process의 dynamic programming 재귀식</a>과 정확히 같고, sweep을 되풀이하는 것은 value iteration이다. 링크한 페이지에서는 1보다 작은 discount factor를 쓰므로 재귀식이 contraction이다. 여기에는 discount가 없으므로
                수렴의 근거는 monotonicity이다.
            </p>}/>
            <Theorem title={t("convergence of value iteration without discount", "discount가 없는 value iteration의 수렴")}>
                <T en={<p>
                    Let ℓ ≥ 0 and V₀ = 0. Then V<sub>k</sub> does not decrease with k. If some W ≥ 0 with finite values satisfies <M x="W \ge \mathcal{B}W"/>, where <M x="\mathcal{B}W"/> denotes the right side of the scheme, V<sub>k</sub> converges to a solution of <M x="V = \mathcal{B}V"/>, and this is the smallest nonnegative solution.
                </p>} ko={<p>
                    ℓ ≥ 0이고 V₀ = 0이라고 하자. 그러면 V<sub>k</sub>는 k에 대해 감소하지 않는다. 위 식의 우변을 <M x="\mathcal{B}W"/>로 쓸 때, 값이 유한하고 <M x="W \ge \mathcal{B}W"/>인 W ≥ 0이 있으면 V<sub>k</sub>는 <M x="V = \mathcal{B}V"/>의 해로 수렴하며, 그 해는 0 이상인 해 가운데 가장 작다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    <M x="\mathcal{B}"/> is monotone: if V ≤ W at every node, then <M x="\mathcal{B}V \le \mathcal{B}W"/>, because the weights are nonnegative. From <M x="V_0 = 0 \le \mathcal{B}V_0 = V_1"/> it follows by induction that V<sub>k</sub> ≤ V<sub>k+1</sub>. From V₀ ≤ W it follows that <M x="V_{k+1} = \mathcal{B}V_k \le \mathcal{B}W \le W"/>. The sequence is monotone and bounded at every node, so it converges. The minimum over finitely many inputs is continuous in the values, so the limit satisfies <M x="V = \mathcal{B}V"/>. Every
                    nonnegative solution can take the place of W and is therefore at least as large as the limit. ∎
                </p>} ko={<p>
                    가중치가 0 이상이므로 <M x="\mathcal{B}"/>는 monotone이다. 즉 모든 node에서 V ≤ W이면 <M x="\mathcal{B}V \le \mathcal{B}W"/>이다. <M x="V_0 = 0 \le \mathcal{B}V_0 = V_1"/>에서 시작하면 귀납법으로 V<sub>k</sub> ≤ V<sub>k+1</sub>이다. V₀ ≤ W에서 시작하면 <M x="V_{k+1} = \mathcal{B}V_k \le \mathcal{B}W \le W"/>이다. 모든 node에서 수열이 증가하고 유계이므로 수렴한다. 유한개의 입력에 대한 최솟값은 V의 연속 함수이므로 극한은{" "}
                    <M x="V = \mathcal{B}V"/>를 만족한다. 0 이상인 어떤 해도 W 자리에 넣을 수 있으므로 그 해는 극한 이상이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The second question is whether the limit approaches the value function when the grid is refined. Barles and Souganidis (1991) show that a scheme that is monotone, stable and consistent converges to the viscosity solution, provided that the equation has a comparison principle. Linear interpolation keeps the scheme monotone. For smooth V its error is proportional to Δx² in every step, and there are 1/h
                steps per unit of time, so consistency requires Δx²/h → 0 together with h → 0. Interpolation of higher order would be more accurate for smooth V but has negative weights, so the theorem no longer applies.
            </p>} ko={<p>
                다음 문제는 격자를 촘촘하게 할 때 이 극한이 value function에 가까워지는가이다. Barles and Souganidis(1991)에 따르면, 방정식에 comparison principle이 성립할 때 monotone이고 stable이며 consistent한 scheme은 viscosity solution으로 수렴한다. Linear interpolation을 쓰면 scheme이 monotone이다. V가 매끄러우면 interpolation 오차는 step마다 Δx²에 비례하고 단위 시간에 1/h번 생기므로,
                consistent하려면 h → 0과 함께 Δx²/h → 0이어야 한다. 차수가 더 높은 interpolation은 매끄러운 V에서 더 정확하지만 가중치에 음수가 있어 이 정리를 적용할 수 없다.
            </p>}/>
            <Example title={t("three nodes", "node 세 개")}>
                <T en={<p>
                    Let <M x="\dot x = -1"/>, ℓ = 1, the target x = 0, the nodes 0, 0.5, 1 and h = 0.25. From 0.5 the state moves to 0.25, halfway between the first two nodes, so V(0.5) ← 0.25 + ½V(0) + ½V(0.5). From 1 it moves to 0.75, so V(1) ← 0.25 + ½V(0.5) + ½V(1).
                </p>} ko={<p>
                    <M x="\dot x = -1"/>, ℓ = 1, target은 x = 0이고 node는 0, 0.5, 1, h = 0.25라고 하자. 0.5에서는 처음 두 node의 가운데인 0.25로 가므로 V(0.5) ← 0.25 + ½V(0) + ½V(0.5)이다. 1에서는 0.75로 가므로 V(1) ← 0.25 + ½V(0.5) + ½V(1)이다.
                </p>}/>
                <table>
                    <thead><tr><th>sweep</th><th>0</th><th>1</th><th>2</th><th>3</th><th>∞</th></tr></thead>
                    <tbody>
                        <tr><th>V(0.5)</th><td>0</td><td>0.25</td><td>0.375</td><td>0.4375</td><td>0.5</td></tr>
                        <tr><th>V(1)</th><td>0</td><td>0.25</td><td>0.5</td><td>0.6875</td><td>1</td></tr>
                    </tbody>
                </table>
                <T en={<p>
                    The limit is the exact time, since interpolation of a linear function is exact. It is approached from below. Read as a Markov chain, the state stays at 0.5 with probability ½ and needs two steps of 0.25 on average. With the nearest node instead of interpolation the move of 0.25 would end either at 0.5 again, which gives an infinite value, or at 0, which gives 0.25 instead of 0.5.
                </p>} ko={<p>
                    선형 함수의 interpolation은 정확하므로 극한은 정확한 시간과 같다. 값은 아래에서부터 이 극한으로 다가간다. Markov chain으로 보면 상태는 확률 ½로 0.5에 머무르며, 빠져나가는 데 평균 두 step, 즉 0.5가 걸린다. Interpolation 대신 가장 가까운 node를 쓰면 0.25만큼의 이동이 다시 0.5로 반올림되어 값이 무한해지거나, 0으로 반올림되어 0.5 대신 0.25가 된다.
                </p>}/>
            </Example>
            <Algorithm code={`def value_iteration(f, ℓ, inputs, grid, h):
    for each node x_i and input u:
        y ← state after h from x_i with constant u          # 1
        store the corners j of the cell of y and w_ij(u)
    V ← 0
    repeat:
        for each node x_i:
            V_new(x_i) ← min over u of h ℓ(x_i, u) + Σ_j w_ij(u) V(x_j)
        V_new ← 0 on the target                             # 2
        change ← max |V_new − V|;  V ← V_new
    until change ≤ tol                                      # 3

def feedback(x):
    return argmin over u of h ℓ(x, u) + V(state after h)    # 4`} steps={[
                {en: "The table is computed once with a Runge–Kutta step. An angle is a periodic axis. A state outside the grid is moved to the nearest boundary point, so the grid must be large enough for the optimal trajectories to stay inside.", ko: "이 표는 Runge–Kutta step으로 한 번만 계산한다. 각도는 periodic axis로 다룬다. 격자 밖의 상태는 가장 가까운 경계로 옮기므로, 최적 trajectory가 벗어나지 않도록 격자를 충분히 크게 잡아야 한다."},
                {en: "For the swing-up no target is needed. The upright state is a node, u = 0 is a candidate, and ℓ = 0 there, so V = 0 is preserved.", ko: "Swing-up에서는 target이 필요 없다. Upright position이 node이고 u = 0이 후보에 있으며 그곳에서 ℓ = 0이므로 V = 0이 유지된다."},
                {en: "Information travels by about one step per sweep. The number of sweeps is therefore at least the duration of the longest optimal trajectory divided by h. A small change does not bound the remaining error, because the recursion is not a contraction.", ko: "정보는 sweep마다 약 한 step씩 전달된다. 따라서 필요한 sweep의 수는 가장 긴 최적 trajectory의 시간을 h로 나눈 값 이상이다. 재귀식이 contraction이 아니므로 change가 작다고 해서 남은 오차가 작다고 할 수는 없다."},
                {en: "The feedback is evaluated at the actual state and not looked up at the nearest node. Ties are broken by the order of the inputs.", ko: "Feedback은 가장 가까운 node에서 읽지 않고 실제 상태에서 계산한다. 값이 같으면 입력 목록에서 앞에 있는 것을 고른다."},
            ]}/>

            <h2>Demo</h2>
            <T en={<p>
                The pendulum has unit mass and length, and θ = 0 is upright. The running cost is ℓ = 2(1 − cos θ) + 0.1ω² + ru², which behaves like θ² near the top and is periodic. Gravity exerts a torque of up to 9.81 N·m. With a smaller torque limit the motor cannot lift the pendulum directly and has to swing it back and forth to accumulate energy. At θ = π and wherever swinging to the left and to the right cost the same, V has a ridge on which it is not differentiable.
            </p>} ko={<p>
                Pendulum의 질량과 길이는 1이고 θ = 0이 upright position이다. Running cost는 ℓ = 2(1 − cos θ) + 0.1ω² + ru²이다. 꼭대기 근처에서 θ²과 비슷하고 주기적이다. 중력에 의한 torque는 최대 9.81 N·m이다. Torque 한계가 이보다 작으면 모터가 pendulum을 곧바로 들어 올릴 수 없으므로, 앞뒤로 흔들어 에너지를 모아야 한다. θ = π를 비롯하여 왼쪽으로 가는 비용과 오른쪽으로 가는 비용이 같은
                곳에서 V는 능선을 이루며, 그 위에서 미분할 수 없다.
            </p>}/>
            <DemoBoundary><ValueLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en="Table 1. Swing-up from θ = π, ω = 0 with r = 0.02, h = 0.05 s, 11 inputs and tolerance 10⁻⁴. The grid has 0.8 times as many cells in ω as nodes in θ. The cost of the closed loop is summed over 15 s." ko="표 1. θ = π, ω = 0에서의 swing-up. r = 0.02, h = 0.05 s, 입력 후보 11개, tolerance 10⁻⁴. ω축의 cell 수는 θ축 node 수의 0.8배이다. Closed loop의 비용은 15 s 동안 더한 값이다."/></caption>
                <thead><tr><th>{t("torque limit (N·m)", "torque 한계(N·m)")}</th><th>{t("nodes in θ", "θ축 node 수")}</th><th>sweep</th><th>V(π, 0)</th><th>{t("cost of the closed loop", "closed loop의 비용")}</th></tr></thead>
                <tbody>
                    <tr><th>5</th><td>50</td><td>182</td><td>9.37</td><td>8.66</td></tr>
                    <tr><th>5</th><td>100</td><td>123</td><td>8.68</td><td>8.48</td></tr>
                    <tr><th>5</th><td>200</td><td>176</td><td>8.39</td><td>8.35</td></tr>
                    <tr><th>3</th><td>50</td><td>298</td><td>15.31</td><td>13.04</td></tr>
                    <tr><th>3</th><td>100</td><td>204</td><td>14.48</td><td>13.18</td></tr>
                    <tr><th>3</th><td>200</td><td>162</td><td>14.01</td><td>13.30</td></tr>
                    <tr><th>2</th><td>50</td><td>638</td><td>25.15</td><td>21.51</td></tr>
                    <tr><th>2</th><td>100</td><td>256</td><td>21.22</td><td>21.45</td></tr>
                    <tr><th>2</th><td>200</td><td>181</td><td>21.12</td><td>20.65</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In all nine runs the pendulum ends within 0.05 rad of the upright state. The two costs approach each other as the grid is refined, which is a check that needs no reference solution. The value on the grid is mostly too large, because linear interpolation overestimates a function that is locally convex. It is not a guaranteed bound: for 2 N·m and 100 nodes it is smaller than the cost that is actually reached. The policy is much better than the
                values suggest. With 50 nodes V is wrong by about 12% for 5 N·m, but the closed loop costs only 4% more than with 200 nodes.
            </p>} ko={<p>
                아홉 번의 실행 모두에서 pendulum은 마지막에 upright position에서 0.05 rad 이내에 있다. 격자를 촘촘하게 하면 두 비용이 서로 가까워지며, 이 비교는 기준이 되는 해가 없어도 할 수 있다. 격자에서 구한 값은 대체로 실제보다 크다. 국소적으로 convex인 함수를 linear interpolation하면 값이 커지기 때문이다. 그러나 이것이 보장된 상한은 아니다. 2 N·m, node 100개에서는 실제 비용보다 작다. 값의 오차에
                비해 policy는 훨씬 정확하다. 5 N·m에서 node가 50개이면 V는 약 12% 틀리지만, closed loop의 비용은 200개일 때보다 4%만 크다.
            </p>}/>
            <table>
                <caption><T en="Table 2. Check against the exact solution V(1, 0) = √3 of the double integrator example, with 81 inputs between −4 and 4." ko="표 2. Double integrator 예제의 정확한 값 V(1, 0) = √3과의 비교. 입력 후보는 −4와 4 사이의 81개이다."/></caption>
                <thead><tr><th>{t("nodes per axis", "축마다 node 수")}</th><th>h (s)</th><th>V(1, 0)</th><th>{t("error", "오차")}</th></tr></thead>
                <tbody>
                    <tr><th>31</th><td>0.2</td><td>2.365</td><td>0.633</td></tr>
                    <tr><th>61</th><td>0.1</td><td>2.034</td><td>0.302</td></tr>
                    <tr><th>121</th><td>0.05</td><td>1.879</td><td>0.147</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Halving Δx and h halves the error, so the scheme is of first order here. The errors are large for the effort. Where V is quadratic, solving a Riccati equation is far superior, and the grid is reserved for problems without such structure.
            </p>} ko={<p>
                Δx와 h를 절반으로 줄이면 오차도 절반이 되므로 이 문제에서 scheme은 1차이다. 계산량에 비하면 오차가 크다. V가 2차 함수인 문제에서는 Riccati equation을 푸는 것이 훨씬 낫다. 격자는 그런 구조가 없는 문제에 쓴다.
            </p>}/>

            <h2>Curse of dimensionality</h2>
            <T en={<p>
                With N nodes per axis the grid has N<sup>d</sup> nodes for a state of dimension d, and one sweep costs about <M x="|\mathcal{U}_h|"/> · 2<sup>d</sup> · N<sup>d</sup> multiplications. Bellman called this growth the curse of dimensionality. Table 3 assumes N = 100 and 8 bytes per value.
            </p>} ko={<p>
                축마다 node가 N개이면 d차원 상태의 격자에는 node가 N<sup>d</sup>개 있고, sweep 한 번에 약 <M x="|\mathcal{U}_h|"/> · 2<sup>d</sup> · N<sup>d</sup>번의 곱셈이 필요하다. Bellman은 이러한 증가를 curse of dimensionality라고 불렀다. 표 3은 N = 100이고 값 하나에 8 byte를 쓰는 경우이다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Size of the grid.", "표 3. 격자의 크기.")}</caption>
                <thead><tr><th>{t("system", "시스템")}</th><th>d</th><th>{t("nodes", "node 수")}</th><th>{t("memory for V", "V의 메모리")}</th></tr></thead>
                <tbody>
                    <tr><th>pendulum</th><td>2</td><td>10⁴</td><td>80 kB</td></tr>
                    <tr><th>cart-pole</th><td>4</td><td>10⁸</td><td>0.8 GB</td></tr>
                    <tr><th>{t("planar multirotor", "평면 multirotor")}</th><td>6</td><td>10¹²</td><td>8 TB</td></tr>
                    <tr><th>{t("rigid body in space", "공간에서 움직이는 rigid body")}</th><td>12</td><td>10²⁴</td><td>8 · 10¹² TB</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Faster hardware shifts the limit by one dimension at best. The other methods of this section avoid the grid. LQR uses that V is quadratic. The <Link to={to("/algo/minimum-principle")}>minimum principle</Link> and <Link to={to("/algo/ilqr")}>iLQR</Link> compute one trajectory and give up the solution for all states. <Link to={to("/algo/mpc")}>MPC</Link> solves such a problem again at every sampling instant. Reinforcement learning
                replaces the table by a function with fewer parameters.
            </p>} ko={<p>
                하드웨어가 빨라져도 다룰 수 있는 차원은 많아야 하나쯤 늘어난다. 이 대분류의 다른 방법은 격자를 쓰지 않는다. LQR은 V가 2차 함수라는 사실을 이용한다. <Link to={to("/algo/minimum-principle")}>Minimum principle</Link>과 <Link to={to("/algo/ilqr")}>iLQR</Link>은 모든 상태에 대한 해를 포기하고 trajectory 하나를 계산한다. <Link to={to("/algo/mpc")}>MPC</Link>는 이런 문제를 sampling instant마다 다시 푼다. Reinforcement
                learning에서는 표 대신 parameter가 더 적은 함수를 쓴다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The grid is unreliable where V changes strongly within one cell. With a torque limit of 3 N·m the motor can just hold the pendulum at θ = 0.3 rad, where gravity exerts 2.90 N·m. The state can be brought back directly at a cost of 0.29. For a slightly larger angle the pendulum must fall and swing up again, which costs more than ten times as much. Interpolation across this boundary mixes the two values. The grid returns V(0.3, 0) = 2.73, 4.01 and 2.90 with 50, 100 and 200 nodes,
                an error of a factor of ten that does not decrease steadily. The closed loop nevertheless returns directly, with costs of 0.39, 0.31 and 0.29. The effect can be seen in the demo as a steep front beside the upright state. A finer grid near such fronts or a much smaller spacing is necessary if the values themselves are used, for example to certify safety.
            </p>} ko={<p>
                V가 cell 하나 안에서 크게 변하는 곳에서는 격자의 값을 믿을 수 없다. Torque 한계가 3 N·m이면 모터는 θ = 0.3 rad에서 pendulum을 겨우 지탱한다. 이 각도에서 중력의 torque는 2.90 N·m이다. 이 상태에서는 곧바로 되돌릴 수 있고 비용은 0.29이다. 각도가 조금만 더 크면 pendulum을 떨어뜨렸다가 다시 swing-up해야 하므로 비용이 열 배 넘게 든다. 이 경계를 사이에 둔 interpolation은
                두 값을 섞는다. Node가 50, 100, 200개일 때 격자의 V(0.3, 0)은 2.73, 4.01, 2.90이다. 약 열 배의 오차이며, 격자를 촘촘하게 해도 꾸준히 줄지 않는다. 그래도 closed loop는 곧바로 돌아오며 비용은 0.39, 0.31, 0.29이다. 데모에서는 upright position 옆의 가파른 면으로 나타난다. Safety를 보증하는 경우처럼 값 자체를 써야 하면 이런 곳에서 격자를 훨씬 촘촘하게 해야 한다.
            </p>}/>
            <T en={<p>
                The solution also depends on the model. V does not contain any margin for a wrong mass or a time delay, and the input switches between the discrete candidates near the target. For the last phase it is common to switch to LQR, whose region of attraction is discussed on the page on <Link to={to("/algo/stability")}>stability</Link>.
            </p>} ko={<p>
                해는 모델에도 의존한다. V에는 질량의 오차나 time delay에 대한 여유가 들어 있지 않고, 목표 근처에서는 입력이 몇 개의 후보 사이를 오간다. 그래서 마지막 구간에서는 LQR로 전환하는 경우가 많다. 전환할 수 있는 영역인 region of attraction은 <Link to={to("/algo/stability")}>stability</Link> 페이지에서 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/hjb.py", code: python}, {path: "document/src/engine/hjb.ts", code: typescript}]}/>
            <References works={["bellman", "crandall", "lions", "bardi", "barles", "falcone"]}/>
        </>
    )
}

export default Hjb
