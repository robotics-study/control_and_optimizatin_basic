import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import RouteLab from "../views/RouteLab"
import python from "../../../python/copt/convex/sqp.py?raw"
import detour from "../../../python/copt/control/detour.py?raw"
import typescript from "../engine/sqp.ts?raw"

const Sqp = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The preceding pages solve convex programs. Obstacles, nonlinear dynamics and kinematic equations lead to constraints that are not convex, and then neither the optimality of a KKT point nor the feasibility of an approximation is guaranteed. Sequential quadratic programming (SQP) applies{" "}
                <Link to={to("/algo/descent")}>Newton&apos;s method</Link> to the <Link to={to("/algo/duality")}>KKT conditions</Link>. Every step is the solution of a quadratic program, for which the <Link to={to("/algo/interior-point")}>interior-point method</Link> is available. The page derives this equivalence and adds the parts that
                are needed far from a solution: a convex model, a merit function with a line search, and a rule for quadratic programs without a feasible point.
            </p>} ko={<p>
                앞의 페이지에서는 convex program을 풀었다. 장애물, nonlinear dynamics, 기구학 방정식이 있으면 제약이 convex가 아니다. 이때는 KKT point가 optimal이라는 보장도, 근사한 문제가 feasible이라는 보장도 없다. Sequential quadratic programming(SQP)은 <Link to={to("/algo/duality")}>KKT condition</Link>에{" "}
                <Link to={to("/algo/descent")}>Newton&apos;s method</Link>를 적용한 방법이다. Step마다 quadratic program 하나를 풀게 되며, 여기에 <Link to={to("/algo/interior-point")}>interior-point method</Link>를 쓸 수 있다. 이 페이지에서는 이 관계를 유도하고, 해에서 먼 점에서 필요한 요소인 convex model, merit function과 line
                search, feasible point가 없는 quadratic program의 처리를 다룬다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 정의")}</h2>
            <Equation x="\begin{gathered} \min_x \; f(x) \quad \text{s.t.} \quad g(x) \le 0, \quad c(x) = 0, \\ \mathcal{L}(x, z, y) = f(x) + z^\top g(x) + y^\top c(x), \\ G = \nabla g(x), \qquad A = \nabla c(x), \qquad H = \nabla^2_{xx} \mathcal{L}(x, z, y) \end{gathered}" terms={[
                ["f", t("cost, twice continuously differentiable like g and c", "비용. g, c와 마찬가지로 두 번 연속 미분 가능하다")], ["g, c", t("m inequality and p equality constraint functions", "부등식 제약 함수 m개와 등식 제약 함수 p개")], ["z, y", t("multipliers, z ≥ 0", "multiplier. z ≥ 0")],
                ["\\mathcal{L}", t("Lagrangian", "Lagrangian")], ["G, A", t("Jacobians, one row per constraint", "Jacobian. 행마다 제약 하나에 대응한다")], ["H", t("new term: Hessian of the Lagrangian, which contains the curvature of the constraints", "새로 추가된 항. Lagrangian의 Hessian. 제약의 곡률을 포함한다")],
            ]}/>
            <T en={<p>
                Sought is a point that satisfies the KKT conditions with some multipliers. Under a constraint qualification every local minimum does. The converse needs second-order conditions, so a method of this kind finds local solutions at best.
            </p>} ko={<p>
                어떤 multiplier와 함께 KKT condition을 만족하는 점을 구한다. Constraint qualification이 성립하면 모든 local minimum이 이를 만족한다. 역이 성립하려면 second-order condition이 필요하므로, 이런 방법으로는 기껏해야 local solution을 구할 수 있다.
            </p>}/>

            <h2>{t("Newton's Method on the KKT Conditions", "KKT condition에 적용한 Newton's method")}</h2>
            <T en={<p>
                Consider first only equations. The KKT conditions are n + p nonlinear equations in the n + p unknowns (x, y): ∇f(x) + A(x)ᵀy = 0 and c(x) = 0. Linearizing them at (x, y) gives for the changes d and y⁺ − y
            </p>} ko={<p>
                먼저 등식만 있는 경우를 다룬다. KKT condition은 미지수 n + p개 (x, y)에 대한 nonlinear equation n + p개, 즉 ∇f(x) + A(x)ᵀy = 0과 c(x) = 0이다. (x, y)에서 선형화하면 변화량 d와 y⁺ − y에 대해 다음을 얻는다.
            </p>}/>
            <Equation x="\begin{bmatrix} H & A^\top \\ A & 0 \end{bmatrix} \begin{bmatrix} d \\ y^+ - y \end{bmatrix} = -\begin{bmatrix} \nabla f + A^\top y \\ c \end{bmatrix} \; \Longleftrightarrow \; \begin{bmatrix} H & A^\top \\ A & 0 \end{bmatrix} \begin{bmatrix} d \\ y^+ \end{bmatrix} = -\begin{bmatrix} \nabla f \\ c \end{bmatrix}" terms={[
                ["d", t("new term: step in x", "새로 추가된 항. x의 step")], ["y^+", t("new multipliers", "새 multiplier")], ["H, A", t("Hessian of the Lagrangian and Jacobian at the current point", "현재 점에서 Lagrangian의 Hessian과 제약의 Jacobian")], ["\\nabla f, c", t("gradient and constraint values", "비용의 gradient와 제약의 값")],
            ]}/>
            <T en={<p>
                The second form follows by moving <M x="A^\top y"/> to the left. It is the <Link to={to("/algo/kkt-systems")}>KKT system</Link> of the quadratic program with the cost <M x="\tfrac12 d^\top H d + \nabla f^\top d"/> and the constraint Ad + c = 0. The Newton step is therefore a stationary point of this program, and its minimizer if H is positive definite on the
                null space of A. The program extends to inequalities by linearizing them as well:
            </p>} ko={<p>
                둘째 식은 <M x="A^\top y"/>를 좌변으로 옮긴 것이다. 이는 비용이 <M x="\tfrac12 d^\top H d + \nabla f^\top d"/>이고 제약이 Ad + c = 0인 quadratic program의 <Link to={to("/algo/kkt-systems")}>KKT system</Link>과 같다. 즉 Newton step은 이 문제의 stationary point이고, A의 null space에서 H가 positive definite이면
                최소점이다. 부등식도 선형화해서 이 문제에 넣는다.
            </p>}/>
            <Equation x="\min_d \; \tfrac12 d^\top H d + \nabla f^\top d \quad \text{s.t.} \quad g + G d \le 0, \quad c + A d = 0" terms={[
                ["d", t("step", "step")], ["H", t("Hessian of the Lagrangian", "Lagrangian의 Hessian")], ["g, c, \\nabla f", t("values at the current point", "현재 점에서의 값")], ["G, A", t("Jacobians", "Jacobian")],
            ]}/>
            <T en={<p>
                The curvature of the constraints enters through H, not through the linearized rows. If H were the Hessian of f alone, the method would lose its fast convergence whenever the active constraints are curved.
            </p>} ko={<p>
                제약은 선형화했지만 제약의 곡률은 H에 들어 있다. H 대신 f의 Hessian만 쓰면, active constraint가 곡면일 때 빠른 수렴을 잃는다.
            </p>}/>
            <Theorem title={t("local convergence", "local convergence")}>
                <T en={<p>
                    Let (x*, z*, y*) satisfy the KKT conditions, let the second derivatives be Lipschitz continuous, let the gradients of the active constraints be linearly independent, let <M x="z_i^\star > 0"/> for every active inequality, and let H be positive definite on the null space of the active gradients. Started close enough, the iteration that takes the
                    solution of the quadratic program nearest to the current point converges quadratically.
                </p>} ko={<p>
                    (x*, z*, y*)가 KKT condition을 만족하고, 2차 도함수가 Lipschitz continuous이며, active constraint의 gradient가 linearly independent라고 하자. 또 모든 active inequality에서 <M x="z_i^\star > 0"/>이고, H가 active constraint의 gradient와 직교하는 부분 공간에서 positive definite라고 하자. 해에 충분히 가까운
                    점에서 시작해 quadratic program의 해 가운데 현재 점에 가장 가까운 것을 step으로 쓰면 quadratic convergence를 보인다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    At the solution d = 0 with the multipliers (z*, y*) solves the quadratic program. Consider the linear system obtained by treating the active inequalities as equations. By the <Link to={to("/algo/kkt-systems")}>theorem on KKT matrices</Link> its matrix is nonsingular at the solution, so near the solution its step and multipliers depend continuously on the point and stay
                    close to 0 and (z*, y*). There the multipliers of the active rows remain positive and the inactive rows, which have <M x="g_i(x^\star) < 0"/>, remain negative. Hence the solution of the linear system satisfies all KKT conditions of the quadratic program. The step equals the Newton step for the equations formed by stationarity and the active constraints. The
                    Jacobian of these equations is nonsingular and Lipschitz continuous, and Newton&apos;s method for nonlinear equations then converges quadratically. ∎
                </p>} ko={<p>
                    해에서는 d = 0과 multiplier (z*, y*)가 quadratic program의 해이다. Active inequality를 등식으로 바꾼 연립 방정식을 생각하자. <Link to={to("/algo/kkt-systems")}>KKT matrix에 관한 정리</Link>에 의해 해에서 행렬이 nonsingular이므로, 해 근처에서 step과 multiplier는 점에 대해 연속이고 각각 0과 (z*, y*)에 가깝다. 따라서 active인 행의
                    multiplier는 계속 양수이고, <M x="g_i(x^\star) < 0"/>인 inactive 행은 계속 음수이다. 즉 연립 방정식의 해가 quadratic program의 KKT condition을 모두 만족한다. 이 step은 stationarity와 active constraint로 이루어진 방정식의 Newton step과 같다. 이 방정식의 Jacobian은 nonsingular이고 Lipschitz continuous이므로
                    nonlinear equation에 대한 Newton&apos;s method의 성질에 의해 quadratic convergence를 보인다. ∎
                </p>}/>
            </Proof>
            <Example title={t("minimize x₁ + x₂ on the circle x₁² + x₂² = 2", "원 x₁² + x₂² = 2 위에서 x₁ + x₂의 최소화")}>
                <T en={<p>
                    The solution is (−1, −1) with y* = 1/2. At x = (−1.2, −0.9), y = 0.4 the quantities are c = 1.44 + 0.81 − 2 = 0.25, A = (−2.4, −1.8), ∇f = (1, 1) and H = 2yI = 0.8 I. The first row of the system gives d = −(∇f + Aᵀy⁺)/0.8. Inserting it into Ad = −0.25 yields −(−4.2 + 9y⁺)/0.8 = −0.25, so y⁺ = 4.4/9 = 0.48889 and
                    d = (0.21667, −0.15). The number of correct digits roughly doubles in every further step.
                </p>} ko={<p>
                    해는 (−1, −1)이고 y* = 1/2이다. x = (−1.2, −0.9), y = 0.4에서 c = 1.44 + 0.81 − 2 = 0.25, A = (−2.4, −1.8), ∇f = (1, 1), H = 2yI = 0.8 I이다. 첫째 행에서 d = −(∇f + Aᵀy⁺)/0.8이고, 이를 Ad = −0.25에 대입하면 −(−4.2 + 9y⁺)/0.8 = −0.25이다. 따라서 y⁺ = 4.4/9 = 0.48889, d = (0.21667, −0.15)이다. 그 뒤로는
                    step마다 정확한 자릿수가 약 두 배가 된다.
                </p>}/>
                <table>
                    <caption>{t("Table 1. SQP iterates with full steps", "표 1. Full step을 쓴 SQP의 iterate")}</caption>
                    <thead><tr><th>{t("iteration", "반복")}</th><th>x₁</th><th>x₂</th><th>y</th><th>|c(x)|</th></tr></thead>
                    <tbody>
                        <tr><td>0</td><td>−1.2</td><td>−0.9</td><td>0.4</td><td>0.25</td></tr><tr><td>1</td><td>−0.983333</td><td>−1.05</td><td>0.488889</td><td>6.9 × 10⁻²</td></tr>
                        <tr><td>2</td><td>−1.001429</td><td>−0.999985</td><td>0.499478</td><td>2.8 × 10⁻³</td></tr><tr><td>3</td><td>−0.9999998</td><td>−1.0000013</td><td>0.4999994</td><td>2.0 × 10⁻⁶</td></tr><tr><td>4</td><td>−1.0000000</td><td>−1.0000000</td><td>0.5000000</td><td>1.7 × 10⁻¹²</td></tr>
                    </tbody>
                </table>
            </Example>

            <h2>{t("A Convex Model", "Convex model")}</h2>
            <T en={<p>
                H can be indefinite, even at a solution, because only its restriction to a subspace has to be positive definite. A nonconvex quadratic program may have several local solutions or none, and the interior-point method of this site requires a convex one. The matrix is therefore modified. Let J contain the rows of G with a positive
                multiplier and all rows of A. The model uses
            </p>} ko={<p>
                H는 해에서도 indefinite일 수 있다. 부분 공간에서만 positive definite이면 되기 때문이다. Convex가 아닌 quadratic program은 local solution이 여러 개이거나 없을 수 있으며, 이 사이트의 interior-point method는 convex인 문제만 풀 수 있다. 그래서 행렬을 수정한다. J를 G에서 multiplier가 양수인 행과 A의 모든 행으로 이루어진 행렬이라고 하고, 다음
                행렬을 쓴다.
            </p>}/>
            <Equation x="B = H + \gamma J^\top J, \qquad \tfrac12 d^\top B d = \tfrac12 d^\top H d + \tfrac{\gamma}{2} \lVert J d \rVert^2" terms={[
                ["B", t("new term: positive definite matrix of the model", "새로 추가된 항. model에 쓰는 positive definite matrix")], ["J", t("new term: Jacobian of the constraints expected to be active", "새로 추가된 항. active일 것으로 예상하는 제약의 Jacobian")], ["\\gamma", t("new term: weight, γ ≥ 0", "새로 추가된 항. 가중치. γ ≥ 0")], ["H, d", t("Hessian of the Lagrangian and step", "Lagrangian의 Hessian과 step")],
            ]}/>
            <T en={<p>
                This is the term of the <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian</Link>, and the theorem proved there guarantees a suitable γ if H is positive definite on the null space of J. On the constraints Jd is fixed: it equals minus the constraint values. The added term is then a constant, so the step does not change, and only
                the multipliers are shifted by γJd, which can be corrected. The convergence therefore remains quadratic. If a row of J becomes inactive in the solution of the quadratic program, this argument fails, so the row is dropped and the program is solved again. If no γ is sufficient, a multiple τI of the identity is added. It
                shortens the step and is used only far from the solution.
            </p>} ko={<p>
                이는 <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian</Link>에 나온 항이며, H가 J의 null space에서 positive definite이면 그곳에서 증명한 정리에 의해 알맞은 γ가 존재한다. 제약을 만족하는 d에서 Jd는 제약의 값에 음의 부호를 붙인 상수이다. 따라서 더한 항도 상수이므로 step은 바뀌지 않고 multiplier만 γJd만큼
                달라지며, 이는 나중에 보정한다. 그래서 quadratic convergence가 유지된다. Quadratic program의 해에서 J의 어떤 행이 inactive가 되면 이 논리가 성립하지 않으므로, 그 행을 빼고 다시 푼다. 어떤 γ로도 충분하지 않으면 단위 행렬의 배수 τI를 더한다. 이 항은 step을 짧게 만들며 해에서 먼 점에서만 필요하다.
            </p>}/>

            <h2>Merit Function</h2>
            <T en={<p>
                Far from a solution a full step can increase both the cost and the violation. A line search needs one number that measures progress in both. The nonsmooth ℓ₁ merit function is
            </p>} ko={<p>
                해에서 먼 점에서는 full step을 쓸 때 비용과 제약 위반량이 모두 커질 수 있다. Line search를 하려면 두 양을 함께 나타내는 하나의 값이 필요하다. ℓ₁ merit function은 다음과 같으며 미분 가능하지 않다.
            </p>}/>
            <Equation x="\phi_\mu(x) = f(x) + \mu\, v(x), \qquad v(x) = \sum_i \max(0, g_i(x)) + \sum_j |c_j(x)|" terms={[
                ["\\phi_\\mu", t("new term: ℓ₁ merit function", "새로 추가된 항. ℓ₁ merit function")], ["v", t("new term: sum of the constraint violations", "새로 추가된 항. 제약 위반량의 합")], ["\\mu", t("new term: penalty parameter, μ > 0", "새로 추가된 항. penalty parameter. μ > 0")], ["f, g_i, c_j", t("cost and constraint functions", "비용과 제약 함수")],
            ]}/>
            <T en={<p>
                In contrast to the quadratic penalty, a finite μ is sufficient. For a convex problem with multipliers (z*, y*) and <M x="\mu \ge \max(\lVert z^\star \rVert_\infty, \lVert y^\star \rVert_\infty)"/>, <M x="\phi_\mu(x) \ge f(x) + z^{\star\top} g(x) + y^{\star\top} c(x) \ge f(x^\star) = \phi_\mu(x^\star)"/>, so x* minimizes the merit
                function. The <Link to={to("/algo/mpc")}>soft constraints of MPC</Link> use the same property. For nonconvex problems it holds locally under second-order conditions (Han 1977, Nocedal and Wright 2006).
            </p>} ko={<p>
                Quadratic penalty와 달리 유한한 μ로 충분하다. Convex 문제의 multiplier가 (z*, y*)이고 <M x="\mu \ge \max(\lVert z^\star \rVert_\infty, \lVert y^\star \rVert_\infty)"/>이면 <M x="\phi_\mu(x) \ge f(x) + z^{\star\top} g(x) + y^{\star\top} c(x) \ge f(x^\star) = \phi_\mu(x^\star)"/>이므로 x*가 merit function의 최소점이다.{" "}
                <Link to={to("/algo/mpc")}>MPC의 soft constraint</Link>도 이 성질을 쓴다. Convex가 아닌 문제에서는 second-order condition이 성립할 때 해 근처에서 성립한다(Han 1977, Nocedal and Wright 2006).
            </p>}/>
            <Theorem title={t("descent direction", "descent direction")}>
                <T en={<p>Let d solve the quadratic program with a positive definite matrix B, with the multipliers (z⁺, y⁺). The directional derivative of the merit function satisfies</p>} ko={<p>B가 positive definite인 quadratic program의 해가 d이고 multiplier가 (z⁺, y⁺)라고 하자. Merit function의 directional derivative는 다음을 만족한다.</p>}/>
                <Equation x="D\phi_\mu(x; d) \le \nabla f^\top d - \mu\, v(x) \le -d^\top B d - \big( \mu - \max(\lVert z^+ \rVert_\infty, \lVert y^+ \rVert_\infty) \big)\, v(x)" terms={[
                    ["D\\phi_\\mu(x; d)", t("new term: directional derivative at x along d", "새로 추가된 항. x에서 d 방향의 directional derivative")], ["z^+, y^+", t("multipliers of the quadratic program", "quadratic program의 multiplier")], ["B", t("matrix of the quadratic program", "quadratic program의 행렬")], ["\\mu, v", t("penalty parameter and violation", "penalty parameter와 위반량")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The violation of the linearized constraints at td, t ∈ [0, 1], is a convex function of t. It equals v(x) at t = 0 and 0 at t = 1, so it is at most (1 − t)v(x), and it differs from v(x + td) by O(t²). This gives the first inequality. For the second, multiply the stationarity condition Bd + ∇f + Gᵀz⁺ + Aᵀy⁺ = 0 by d. Complementary slackness{" "}
                    <M x="z^{+\top}(g + Gd) = 0"/> and Ad = −c yield <M x="\nabla f^\top d = -d^\top B d + z^{+\top} g + y^{+\top} c"/>, and the last two terms are at most the largest multiplier times v(x). ∎
                </p>} ko={<p>
                    td(t ∈ [0, 1])에서 선형화한 제약의 위반량은 t의 convex function이고, t = 0에서 v(x), t = 1에서 0이므로 (1 − t)v(x) 이하이다. 이 값과 v(x + td)의 차이는 O(t²)이므로 첫째 부등식을 얻는다. 둘째 부등식을 얻으려면 stationarity condition Bd + ∇f + Gᵀz⁺ + Aᵀy⁺ = 0에 d를 곱한다. Complementary slackness{" "}
                    <M x="z^{+\top}(g + Gd) = 0"/>과 Ad = −c를 쓰면 <M x="\nabla f^\top d = -d^\top B d + z^{+\top} g + y^{+\top} c"/>이고, 마지막 두 항은 가장 큰 multiplier와 v(x)의 곱 이하이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Raising μ above the largest multiplier of the current quadratic program therefore makes d a descent direction. The step size t = 1, 1/2, 1/4, … is the first one for which <M x="\phi_\mu(x + td) \le \phi_\mu(x) - 10^{-4}\, t\, (\mu v(x) - \nabla f^\top d)"/>. The multipliers move by the same fraction t.
            </p>} ko={<p>
                따라서 μ를 현재 quadratic program의 가장 큰 multiplier보다 크게 두면 d는 descent direction이다. Step size는 t = 1, 1/2, 1/4, … 가운데 <M x="\phi_\mu(x + td) \le \phi_\mu(x) - 10^{-4}\, t\, (\mu v(x) - \nabla f^\top d)"/>를 처음으로 만족하는 값이다. Multiplier도 같은 비율 t만큼 움직인다.
            </p>}/>

            <h2>{t("The Maratos Effect", "Maratos effect")}</h2>
            <T en={<p>
                The merit function can reject the full step arbitrarily close to a solution, although this step is the Newton step (Maratos 1978). Quadratic convergence is then lost.
            </p>} ko={<p>
                Full step이 Newton step인데도 해에 아무리 가까운 점에서든 merit function이 이를 거부하는 경우가 있다(Maratos 1978). 그러면 quadratic convergence를 잃는다.
            </p>}/>
            <Example title={t("minimize 2(x₁² + x₂² − 1) − x₁ on the unit circle", "단위원 위에서 2(x₁² + x₂² − 1) − x₁의 최소화")}>
                <T en={<p>
                    The solution is (1, 0) with y* = −3/2, so H = 4I + 2y*I = I. At the feasible point x = (cos θ, sin θ) the step is tangential, d = sin θ (sin θ, −cos θ), and ends at a distance of about θ²/2 from the solution. But the circle curves away from the tangent: c(x + d) = ‖d‖² = sin²θ. The cost changes by 2 sin²θ − sin²θ = sin²θ as well. Both the cost and the violation
                    increase, so the merit function rejects the step for every μ &gt; 0 and every θ ≠ 0. For θ = 0.1 the distance falls from 0.1 to 0.0050, while the cost rises from −0.9950 to −0.9850.
                </p>} ko={<p>
                    해는 (1, 0)이고 y* = −3/2이므로 H = 4I + 2y*I = I이다. Feasible point x = (cos θ, sin θ)에서 step은 접선 방향인 d = sin θ (sin θ, −cos θ)이고, 해에서 약 θ²/2 떨어진 점에 도달한다. 그러나 원은 접선에서 휘어져 있으므로 c(x + d) = ‖d‖² = sin²θ이다. 비용도 2 sin²θ − sin²θ = sin²θ만큼 커진다. 비용과 위반량이 모두 커지므로
                    모든 μ &gt; 0과 모든 θ ≠ 0에서 merit function은 이 step을 거부한다. θ = 0.1이면 해와의 거리는 0.1에서 0.0050으로 줄지만 비용은 −0.9950에서 −0.9850으로 커진다.
                </p>}/>
            </Example>
            <T en={<p>
                The increase is caused by the constraint values left after the step, which are of second order in d. The second-order correction removes them with the shortest additional step:
            </p>} ko={<p>
                이 증가의 원인은 step 뒤에 남는 제약의 값이며, 그 크기는 d의 2차이다. Second-order correction은 이 값을 없애는 가장 짧은 step을 더한다.
            </p>}/>
            <Equation x="\hat d = -J^\top (J J^\top)^{-1} r(x + d), \qquad x^+ = x + d + \hat d" terms={[
                ["\\hat d", t("new term: correction, of the size O(‖d‖²)", "새로 추가된 항. correction. 크기는 O(‖d‖²)이다")], ["r(x + d)", t("new term: values of the active constraints after the full step", "새로 추가된 항. full step 뒤 active constraint의 값")], ["J", t("Jacobian of the active constraints at x", "x에서 active constraint의 Jacobian")],
            ]}/>
            <T en={<p>
                Since the correction is of second order, it does not affect the quadratic convergence of the step, but it reduces the violation to third order. It is tried only if the full step has been rejected.
            </p>} ko={<p>Correction의 크기는 d의 2차이므로 quadratic convergence에는 영향을 주지 않으면서 위반량을 3차로 줄인다. Full step이 거부되었을 때만 시도한다.</p>}/>

            <h2>{t("Infeasible Quadratic Programs", "Infeasible quadratic program")}</h2>
            <T en={<p>
                The linearized constraints can contradict each other although the original problem is feasible. The elastic mode of SNOPT (Gill, Murray and Saunders, 2005) then allows violations and charges them with the weight of the merit function:
            </p>} ko={<p>
                원래 문제가 feasible이어도 선형화한 제약은 서로 모순될 수 있다. SNOPT(Gill, Murray and Saunders, 2005)의 elastic mode에서는 이때 제약의 위반을 허용하고 merit function의 가중치를 곱해 비용에 더한다.
            </p>}/>
            <Equation x="\begin{aligned} \min_{d, e, a, b} \quad & \tfrac12 d^\top B d + \nabla f^\top d + \mu\, \mathbf{1}^\top (e + a + b) \\ \text{s.t.} \quad & g + Gd \le e, \quad c + Ad = a - b, \quad e, a, b \ge 0 \end{aligned}" terms={[
                ["e", t("new term: violations of the inequalities", "새로 추가된 항. 부등식의 위반량")], ["a, b", t("new terms: positive and negative parts of the violations of the equations", "새로 추가된 항. 등식 위반량의 양의 부분과 음의 부분")], ["\\mu", t("penalty parameter of the merit function", "merit function의 penalty parameter")], ["B, \\nabla f", t("matrix and gradient of the model", "model의 행렬과 gradient")],
                ["g, G, c, A", t("values and Jacobians of the constraints", "제약의 값과 Jacobian")],
            ]}/>
            <T en={<p>
                This program always has a feasible point, and its cost is the convex model of <M x="\phi_\mu"/>. If the step does not reduce the linearized violation sufficiently, μ is increased. If even a very large μ does not reduce it, x is a stationary point of the violation v, and the method reports that it has found no feasible point. The original problem
                may still have one elsewhere.
            </p>} ko={<p>
                이 문제에는 항상 feasible point가 있고, 비용은 <M x="\phi_\mu"/>의 convex model이다. Step이 선형화한 위반량을 충분히 줄이지 못하면 μ를 키운다. μ가 아주 커도 줄지 않으면 x는 위반량 v의 stationary point이며, 이때 feasible point를 찾지 못했다고 보고한다. 원래 문제의 feasible point가 다른 곳에 있을 수는 있다.
            </p>}/>
            <Example title={t("minimize ½x² subject to 1 − x² ≤ 0 and x ≤ 2, start x = 0.2", "1 − x² ≤ 0, x ≤ 2에서 ½x²의 최소화, 시작점 x = 0.2")}>
                <T en={<p>
                    The linearization 1 − 0.04 − 0.4d ≤ 0 requires d ≥ 2.4, but x ≤ 2 allows only d ≤ 1.8. The elastic program chooses d = 1.8 and accepts the violation 0.96 − 0.72 = 0.24 of the first row. At x = 2 the original constraints hold. From there the first constraint is active in every program, 1 − x² − 2xd = 0, so <M x="x^+ = (x^2 + 1)/(2x)"/>: the iterates are 1.25,
                    1.025, 1.000305 and 1.00000005.
                </p>} ko={<p>
                    선형화한 제약 1 − 0.04 − 0.4d ≤ 0에서는 d ≥ 2.4이어야 하지만, x ≤ 2에서는 d ≤ 1.8이어야 한다. Elastic mode의 해는 d = 1.8이고 첫째 제약의 위반량 0.96 − 0.72 = 0.24를 허용한다. 도달한 점 x = 2는 원래 제약을 만족한다. 그 뒤로는 매번 첫째 제약이 active이므로 1 − x² − 2xd = 0, 즉{" "}
                    <M x="x^+ = (x^2 + 1)/(2x)"/>이고, iterate는 1.25, 1.025, 1.000305, 1.00000005이다.
                </p>}/>
            </Example>

            <Algorithm code={`def sqp(problem, x, z, y, mu):
    repeat:
        if KKT residual(x, z, y) <= tolerance: return x, z, y
        H = Hessian of the Lagrangian at (x, z, y)       # 1
        B = H + gamma J'J, positive definite             # 2
        d, z_new, y_new = solve_qp(B, grad f, G, -g, A, -c)
        if infeasible:
            d, z_new, y_new = elastic(B, mu)             # 3
        else:
            mu = max(mu, 1.1 * largest multiplier)
        if full step rejected: try x + d + correction    # 4
        t = 1, 1/2, 1/4, ... until the merit function decreases
        x, z, y = (x, z, y) + t (step, change of z and y)`} steps={[
                {en: "If second derivatives are not available, H is estimated from differences of ∇L. The damped BFGS update keeps the estimate positive definite, and the convergence becomes superlinear (Nocedal and Wright 2006). The BFGS update is not implemented in this repository, which evaluates second derivatives. For least-squares costs the Gauss-Newton matrix is another choice.", ko: "2차 미분을 구할 수 없으면 ∇L의 차이로 H를 추정한다. Damped BFGS update를 쓰면 추정값이 positive definite로 유지되며, convergence는 superlinear가 된다(Nocedal and Wright 2006). 이 저장소는 2차 미분을 직접 계산하며 BFGS update는 구현하지 않았다. 비용이 제곱합이면 Gauss-Newton matrix를 쓸 수도 있다."},
                {en: "Definiteness is tested with the pivots of an LDLᵀ factorization. The rows of J are those with a positive multiplier in the last quadratic program.", ko: "LDLᵀ factorization의 pivot으로 positive definite인지 확인한다. J의 행은 직전 quadratic program에서 multiplier가 양수였던 제약이다."},
                {en: "Each iteration solves at least one quadratic program, whose cost dominates. With the interior-point method of this site an inner iteration takes O((n + p)³ + mn²) operations if the structure is not exploited.", ko: "Iteration마다 quadratic program을 적어도 한 번 풀며 계산량의 대부분을 차지한다. 구조를 이용하지 않으면 interior-point method의 iteration마다 O((n + p)³ + mn²)이 든다."},
                {en: "The Jacobian of x is reused. Only the constraint functions are evaluated again.", ko: "x에서 구한 Jacobian을 다시 쓰고, 제약 함수만 새로 계산한다."},
            ]}/>

            <h2>{t("Nonlinear Interior-Point Methods", "Nonlinear interior-point method")}</h2>
            <T en={<p>
                The alternative to a sequence of quadratic programs is to apply the primal-dual iteration to the nonlinear problem itself. With slack variables s &gt; 0 for g(x) + s = 0 and a barrier parameter κ the perturbed KKT conditions are
            </p>} ko={<p>
                Quadratic program을 차례로 푸는 대신 primal-dual iteration을 nonlinear problem에 직접 적용할 수도 있다. g(x) + s = 0인 slack variable s &gt; 0과 barrier parameter κ를 쓰면 perturbed KKT condition은 다음과 같다.
            </p>}/>
            <Equation x="\nabla f + G^\top z + A^\top y = 0, \qquad g + s = 0, \qquad c = 0, \qquad s_i z_i = \kappa" terms={[
                ["s", t("new term: slack variables, s > 0", "새로 추가된 항. slack variable. s > 0")], ["\\kappa", t("new term: barrier parameter, decreased to zero", "새로 추가된 항. barrier parameter. 0으로 줄여 간다")], ["z, y", t("multipliers", "multiplier")], ["G, A", t("Jacobians", "Jacobian")],
            ]}/>
            <T en={<p>
                One Newton step on these equations costs one linear system. Eliminating the changes of s and z as for the <Link to={to("/algo/interior-point")}>quadratic program</Link> leaves a KKT matrix with <M x="H + G^\top \operatorname{diag}(z_i/s_i) G"/> in the upper left block. The step is shortened so that s and z stay positive, and a merit function or a
                filter controls its acceptance (Wächter and Biegler, 2006). The derivatives are evaluated once per linear system, whereas SQP evaluates them once per quadratic program. The method is therefore preferred if derivatives are cheap and constraints are numerous. SQP is preferred if function evaluations are expensive or if a good initial point and initial multipliers are
                known, as in nonlinear <Link to={to("/algo/mpc")}>MPC</Link>, because near a solution the first quadratic program already identifies the active constraints. The nonlinear interior-point method is described here for comparison and is not implemented in this repository.
            </p>} ko={<p>
                이 방정식의 Newton step 하나는 연립 방정식을 한 번 풀면 된다. <Link to={to("/algo/interior-point")}>Quadratic program</Link>에서와 같이 s와 z의 변화량을 소거하면 왼쪽 위 블록이 <M x="H + G^\top \operatorname{diag}(z_i/s_i) G"/>인 KKT matrix가 남는다. s와 z가 양수로 유지되도록 step을 줄이고, merit function이나 filter로 step을 받아들일지
                정한다(Wächter and Biegler, 2006). 도함수를 연립 방정식마다 한 번 계산하므로, quadratic program마다 한 번 계산하는 SQP와 다르다. 따라서 도함수 계산이 싸고 제약이 많으면 이 방법이 유리하다. 함수 계산이 비싸거나 nonlinear <Link to={to("/algo/mpc")}>MPC</Link>처럼 좋은 초깃값과 multiplier를 알고 있으면 SQP가 유리하다. 해 근처에서는 첫
                quadratic program에서 이미 active constraint가 정해지기 때문이다. Nonlinear interior-point method는 비교를 위해 설명한 것이며 이 저장소에는 구현하지 않았다.
            </p>}/>

            <h2>{t("Demo", "데모")}</h2>
            <T en={<p>
                A Husky with an enlarged radius of 0.2 m moves in a corridor from (0, 0) to (4.2, 0) past two obstacles. The unknowns are N − 1 = 13 points <M x="p_k"/> between start and goal. The cost <M x="\tfrac{N}{2} \sum_k \lVert p_{k+1} - p_k \rVert^2"/> penalizes long and uneven segments. The constraints are{" "}
                <M x="r_i^2 - \lVert p_k - o_i \rVert^2 \le 0"/> for each obstacle, whose radius <M x="r_i"/> includes that of the robot, and bounds on <M x="|y_k|"/>. There are 26 variables and 52 inequalities. The function <M x="r_i^2 - \lVert p - o_i \rVert^2"/> is concave, so its linearization overestimates it. Every point that satisfies the linearized
                obstacle constraints therefore satisfies the original ones. The linearization is on the safe side but can make the quadratic program infeasible.
            </p>} ko={<p>
                반지름을 0.2 m로 잡은 Husky가 복도에서 두 장애물을 지나 (0, 0)에서 (4.2, 0)까지 간다. 미지수는 출발점과 목표점 사이의 점 <M x="p_k"/>로, 모두 N − 1 = 13개이다. 비용 <M x="\tfrac{N}{2} \sum_k \lVert p_{k+1} - p_k \rVert^2"/>은 길거나 고르지 않은 선분에 penalty를 준다. 제약은 장애물마다{" "}
                <M x="r_i^2 - \lVert p_k - o_i \rVert^2 \le 0"/>이고(<M x="r_i"/>는 로봇의 반지름을 더한 값), <M x="|y_k|"/>에도 상한이 있다. 변수는 26개, 부등식은 52개이다. <M x="r_i^2 - \lVert p - o_i \rVert^2"/>은 concave이므로 선형화한 값이 항상 원래 값 이상이다. 따라서 선형화한 장애물 제약을 만족하는 점은 원래 제약도 만족한다. 선형화는
                안전한 쪽으로 근사하지만, 그 때문에 quadratic program이 infeasible이 될 수 있다.
            </p>}/>
            <DemoBoundary><RouteLab/></DemoBoundary>
            <T en={<p>
                With the default bend of 0.3 m the first quadratic program is infeasible, and the elastic mode finds a path through the gap between the obstacles after 7 iterations. A bend of 1 m leads to a path that passes both obstacles on the side of positive y, a bend of −1 m to one on the side of negative y. In the third case the merit function rejects one full step, and the second-order correction
                makes it acceptable. Without the correction the run needs 6 iterations instead of 5.
            </p>} ko={<p>
                초기 경로의 휨이 기본값인 0.3 m이면 첫 quadratic program이 infeasible이며, elastic mode를 거쳐 7번 만에 두 장애물 사이를 지나는 경로를 찾는다. 휨이 1 m이면 두 장애물을 모두 +y 쪽으로, −1 m이면 모두 −y 쪽으로 지나는 경로로 수렴한다. −1 m일 때는 merit function이 full step을 한 번 거부하는데, second-order correction을 하면 받아들여진다.
                Correction을 끄면 5번이 아니라 6번이 걸린다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 2. Obstacle problem, tolerance 10⁻⁶ of the KKT residual", "표 2. 장애물 문제. KKT residual의 허용 오차 10⁻⁶")}</caption>
                <thead><tr><th>{t("bend (m)", "휨(m)")}</th><th>{t("largest |y| (m)", "|y|의 최댓값(m)")}</th><th>{t("iterations", "iteration")}</th><th>{t("infeasible programs", "infeasible인 QP")}</th><th>{t("final cost (m²)", "마지막 비용(m²)")}</th><th>{t("clearance of the segments (m)", "선분과 장애물의 간격(m)")}</th></tr></thead>
                <tbody>
                    <tr><td>0</td><td>1.2</td><td>5</td><td>0</td><td>9.500</td><td>−0.025</td></tr><tr><td>0.3</td><td>1.2</td><td>7</td><td>1</td><td>9.500</td><td>−0.025</td></tr><tr><td>1.0</td><td>1.2</td><td>4</td><td>0</td><td>10.479</td><td>−0.024</td></tr>
                    <tr><td>−1.0</td><td>1.2</td><td>5</td><td>0</td><td>10.752</td><td>−0.027</td></tr><tr><td>1.0</td><td>0.8</td><td>6</td><td>0</td><td>10.681</td><td>−0.050</td></tr><tr><td>0.1</td><td>0.2</td><td>7</td><td>1</td><td>11.064</td><td>−0.150</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Three different local minima appear for the same problem. For the bend 0.3 the KKT residuals are 0.3, 0.3, 5, 0.8, 0.2, 8 × 10⁻³, 2 × 10⁻⁵ and 2 × 10⁻⁹. They grow while the active constraints are still changing and decrease quadratically afterwards.
            </p>} ko={<p>
                같은 문제에서 서로 다른 local minimum 세 개가 나온다. 휨이 0.3일 때 KKT residual은 0.3, 0.3, 5, 0.8, 0.2, 8 × 10⁻³, 2 × 10⁻⁵, 2 × 10⁻⁹이다. Active constraint가 바뀌는 동안에는 커지기도 하고, 정해진 뒤에는 quadratic convergence를 보인다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Distance to the solution for the example of the Maratos effect, start θ = 0.1, y = −3/2", "표 3. Maratos effect 예제에서 해와의 거리. 시작점 θ = 0.1, y = −3/2")}</caption>
                <thead><tr><th>{t("iteration", "반복")}</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead>
                <tbody>
                    <tr><th>{t("no correction", "correction 없음")}</th><td>0.10</td><td>0.075</td><td>0.056</td><td>0.042</td><td>0.021</td><td>2.2 × 10⁻⁴</td><td>2.6 × 10⁻⁸</td></tr>
                    <tr><th>{t("step size t", "step size t")}</th><td>–</td><td>1/4</td><td>1/4</td><td>1/4</td><td>1/2</td><td>1</td><td>1</td></tr>
                    <tr><th>second-order correction</th><td>0.10</td><td>1.2 × 10⁻⁵</td><td>6.3 × 10⁻⁹</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
                </tbody>
            </table>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Local solutions.</b> The result depends on the initial point, and the method gives no indication of better solutions. In robotics the initial path usually comes from a sampling-based or graph-based planner.</li>
                <li><b>Infeasible stationary points.</b> The method can stop at a point that violates the constraints although the problem is feasible.</li>
                <li><b>Constraints at discrete points.</b> In the demo only the points are constrained. The segments between them cut into the obstacles by 2.4 to 5 cm in the first five rows of Table 2. In the last row no free passage exists, and consecutive points lie on opposite sides of an obstacle. A solution of the program is a path only if the points are dense enough
                    or the segments are constrained as well.</li>
                <li><b>Degenerate constraints.</b> If the active gradients are linearly dependent, the multipliers are not unique and can grow. The theorem on local convergence then does not apply.</li>
                <li><b>Implementation.</b> The dense quadratic programs ignore the structure of trajectory problems. For these, the elimination by stages on the page <Link to={to("/algo/kkt-systems")}>KKT Systems</Link> reduces the cost from cubic to linear in the horizon.</li>
            </ul>} ko={<ul>
                <li><b>Local solution.</b> 결과는 초깃값에 따라 달라지며, 더 좋은 해가 있는지는 알 수 없다. 로봇에서는 보통 sampling-based planner나 graph-based planner로 구한 경로를 초깃값으로 쓴다.</li>
                <li><b>Infeasible stationary point.</b> 문제가 feasible이어도 제약을 어긴 점에서 멈출 수 있다.</li>
                <li><b>이산적인 점에만 있는 제약.</b> 데모에서는 점에만 제약을 둔다. 표 2의 처음 다섯 행에서 점 사이의 선분은 장애물을 2.4 cm에서 5 cm까지 침범한다. 마지막 행에서는 지나갈 틈이 없으며, 연속한 두 점이 장애물의 양쪽에 놓인다. 점을 충분히 촘촘히 두거나 선분에도 제약을 두어야 결과를 경로로 쓸 수 있다.</li>
                <li><b>Degenerate constraint.</b> Active constraint의 gradient가 linearly dependent이면 multiplier가 유일하지 않고 커질 수 있다. 이 경우 local convergence 정리를 적용할 수 없다.</li>
                <li><b>구현.</b> 여기서는 quadratic program을 dense matrix로 풀며 trajectory 문제의 구조를 이용하지 않는다. <Link to={to("/algo/kkt-systems")}>KKT Systems</Link> 페이지의 stage별 소거를 쓰면 계산량이 horizon의 세제곱이 아니라 horizon에 비례한다.</li>
            </ul>}/>

            <h2>{t("Implementation", "구현")}</h2>
            <Source files={[{path: "python/copt/convex/sqp.py", code: python}, {path: "python/copt/control/detour.py", code: detour}, {path: "document/src/engine/sqp.ts", code: typescript}]}/>
            <References works={["nocedal", "sequential", "han", "maratos", "snopt", "ipopt", "hock"]}/>
        </>
    )
}

export default Sqp
