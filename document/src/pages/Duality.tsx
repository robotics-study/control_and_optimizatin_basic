import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import DualGeometry from "../views/DualGeometry"
import DualLab from "../views/DualLab"
import python from "../../../python/copt/convex/duality.py?raw"
import typescript from "../engine/duality.ts?raw"

const Duality = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The optimality condition for <Link to={to("/algo/convex-problems")}>convex problems</Link> compares a point with all feasible points and is not a finite computation when inequalities are present.
                Duality replaces it by a finite system of equations and inequalities. A Lagrange multiplier is introduced for every constraint. The multipliers give a
                lower bound on the optimal value, a test for optimality, and the sensitivity of the optimum to the constraints (Boyd and
                Vandenberghe, 2004, chapter 5). For a robot finger pressed against a wall
                the multiplier is the contact force, which the demo shows.
            </p>} ko={<p>
                <Link to={to("/algo/convex-problems")}>Convex problem</Link>의 optimality condition은 한 점을 모든 feasible point와 비교하는 조건이므로, 부등식 제약이 있으면 유한한 계산으로 확인할 수 없다. Duality는
                이를 유한한 개수의 등식과 부등식으로 바꾼다. 제약마다 Lagrange multiplier를 두면 optimal value의 하한, optimality 판정, 제약에 대한 optimal
                value의 sensitivity를 얻는다(Boyd와 Vandenberghe, 2004, 5장). 벽에 눌린 로봇 손끝에서 multiplier는 contact force이며, demo에서 이를 확인한다.
            </p>}/>

            <h2>Lagrangian</h2>
            <T en={<p>
                Consider the problem of minimizing <M x="f_0(x)"/> subject to <M x="f_i(x) \le 0"/> for i = 1, …, m and Ax = b, over x in a domain D. This is the{" "}
                <b>primal problem</b>. Convexity is not assumed yet. The Lagrangian adds the weighted constraints to the objective, and the dual function is its
                infimum over x:
            </p>} ko={<p>
                정의역 D의 x에 대해, i = 1, …, m에서 <M x="f_i(x) \le 0"/>과 Ax = b를 지키며 <M x="f_0(x)"/>을 최소화하는 문제를 생각하자. 이를{" "}
                <b>primal problem</b>이라고 하며, convexity는 아직 가정하지 않는다. Lagrangian은 objective function에 제약의 가중합을 더한 것이고, dual
                function은 x에 대한 Lagrangian의 infimum이다.
            </p>}/>
            <Definition title={t("Lagrangian and dual function", "Lagrangian과 dual function")}>
                <Equation x="L(x, \lambda, \nu) = f_0(x) + \sum_{i=1}^{m} \lambda_i f_i(x) + \nu^\top (Ax - b), \qquad g(\lambda, \nu) = \inf_{x \in D} L(x, \lambda, \nu)" terms={[
                    ["f_0", t("objective", "objective function")], ["f_i", t("constraint functions, feasible when nonpositive", "제약 함수. 0 이하이면 feasible")],
                    ["\\lambda_i", t("new term: multiplier of inequality i, restricted to λᵢ ≥ 0", "새로 추가된 항. i번째 부등식의 multiplier. λᵢ ≥ 0으로 제한한다")],
                    ["\\nu", t("new term: multipliers of the equalities, of either sign", "새로 추가된 항. 등식의 multiplier. 부호에 제한이 없다")],
                    ["g", t("new term: dual function, concave even if f₀ is not convex", "새로 추가된 항. dual function. f₀이 convex가 아니어도 concave이다")],
                    ["A, b", t("affine equality constraints", "affine 등식 제약")],
                ]}/>
            </Definition>
            <T en={<p>
                For fixed x the Lagrangian is affine in (λ, ν), so g is a pointwise infimum of affine functions. By the rule for the pointwise supremum, −g is
                convex and g is concave, whatever <M x="f_0"/> and <M x="f_i"/> are. The value −∞ is allowed.
            </p>} ko={<p>
                x를 고정하면 Lagrangian은 (λ, ν)에 대해 affine이므로 g는 affine function의 점별 infimum이다. 점별 supremum에 대한 규칙에 의해 −g가 convex이므로,{" "}
                <M x="f_0"/>과 <M x="f_i"/>가 무엇이든 g는 concave이다. g의 값은 −∞일 수도 있다.
            </p>}/>

            <h2>{t("Weak Duality and the Dual Problem", "Weak duality와 dual problem")}</h2>
            <Theorem title="weak duality">
                <T en={<p>For every λ ≥ 0 and every ν the dual function is a lower bound on the optimal value p* of the primal problem. No convexity is required.</p>}
                   ko={<p>모든 λ ≥ 0과 모든 ν에 대해 dual function은 primal problem의 optimal value p*의 하한이다. Convexity는 필요하지 않다.</p>}/>
                <Equation x="g(\lambda, \nu) \;\le\; L(\tilde x, \lambda, \nu) \;=\; f_0(\tilde x) + \sum_i \lambda_i f_i(\tilde x) \;\le\; f_0(\tilde x) \quad\Longrightarrow\quad g(\lambda, \nu) \le p^\star" terms={[
                    ["\\tilde x", t("any feasible point", "임의의 feasible point")], ["p^\\star", t("optimal value of the primal problem", "primal problem의 optimal value")],
                    ["\\lambda, \\nu", t("multipliers with λ ≥ 0", "multiplier. λ ≥ 0이다")], ["f_0, f_i", t("objective and constraint functions", "objective function과 제약 함수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The first inequality is the definition of the infimum. The equality uses <M x="A \tilde x = b"/>. The second inequality holds because{" "}
                    <M x="\lambda_i \ge 0"/> and <M x="f_i(\tilde x) \le 0"/>. As <M x="\tilde x"/> is an arbitrary feasible point, g is at most the infimum p*
                    of the right side. ∎
                </p>} ko={<p>
                    첫 번째 부등식은 infimum의 정의이다. 등식에는 <M x="A \tilde x = b"/>를 쓰고, 두 번째 부등식은 <M x="\lambda_i \ge 0"/>,{" "}
                    <M x="f_i(\tilde x) \le 0"/>에서 나온다. <M x="\tilde x"/>가 임의의 feasible point이므로 g는 우변의 infimum p* 이하이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The best bound is found by the <b>dual problem</b> of maximizing g(λ, ν) subject to λ ≥ 0. Its value is d* ≤ p*, and it is a convex problem for
                every primal problem. For a feasible x and a dual feasible (λ, ν) the difference <M x="f_0(x) - g(\lambda, \nu)"/> is the{" "}
                <b>duality gap</b>. It bounds the suboptimality of x without knowing p*, and solvers use it as a stopping criterion. The word dual is justified by a
                symmetric form: the supremum of L over λ ≥ 0 and ν is <M x="f_0(x)"/> for a feasible x and +∞ otherwise, so
            </p>} ko={<p>
                가장 좋은 하한은 λ ≥ 0을 지키며 g(λ, ν)를 최대화하는 <b>dual problem</b>에서 얻는다. 그 값 d*는 p* 이하이며, primal problem이 무엇이든 dual
                problem은 convex problem이다. Feasible x와 dual feasible (λ, ν)에 대해 차이 <M x="f_0(x) - g(\lambda, \nu)"/>를{" "}
                <b>duality gap</b>이라고 한다. p*를 모르는 채로 x가 최적에서 얼마나 떨어졌는지의 상한을 주므로 solver의 종료 조건으로 쓴다. 두 문제는 대칭인 형태로 쓸 수
                있다. λ ≥ 0과 ν에 대한 L의 supremum은 x가 feasible이면 <M x="f_0(x)"/>, 그렇지 않으면 +∞이므로 다음이 성립한다.
            </p>}/>
            <Equation x="d^\star = \sup_{\lambda \ge 0, \, \nu} \; \inf_{x} \; L(x, \lambda, \nu) \;\; \le \;\; \inf_{x} \; \sup_{\lambda \ge 0, \, \nu} \; L(x, \lambda, \nu) = p^\star" terms={[
                ["d^\\star", t("new term: optimal value of the dual problem", "새로 추가된 항. dual problem의 optimal value")], ["p^\\star", t("optimal value of the primal problem", "primal problem의 optimal value")],
                ["L", t("Lagrangian", "Lagrangian")],
            ]}/>
            <Example title={t("the dual of a QP and of an LP", "QP와 LP의 dual")}>
                <T en={<p>
                    Take the QP of minimizing <M x="\tfrac12 x^\top P x + q^\top x"/> subject to <M x="Gx \le h"/> with P ≻ 0. The gradient of the Lagrangian,{" "}
                    <M x="Px + q + G^\top \lambda"/>, vanishes at <M x="x = -P^{-1}(q + G^\top \lambda)"/>. Inserting this point gives
                </p>} ko={<p>
                    P ≻ 0일 때 <M x="Gx \le h"/>를 지키며 <M x="\tfrac12 x^\top P x + q^\top x"/>를 최소화하는 QP를 생각하자. Lagrangian의 gradient{" "}
                    <M x="Px + q + G^\top \lambda"/>는 <M x="x = -P^{-1}(q + G^\top \lambda)"/>에서 0이다. 이 점을 대입하면 다음과 같다.
                </p>}/>
                <Equation x="g(\lambda) = -\tfrac12 (q + G^\top \lambda)^\top P^{-1} (q + G^\top \lambda) - h^\top \lambda" terms={[
                    ["P, q", t("quadratic and linear cost", "2차 비용과 1차 비용")], ["G, h", t("inequality constraints Gx ≤ h", "부등식 제약 Gx ≤ h")], ["\\lambda", t("multipliers, λ ≥ 0", "multiplier. λ ≥ 0")],
                ]}/>
                <T en={<p>
                    The dual is again a QP, with one variable per constraint and only sign constraints. For the LP of minimizing <M x="c^\top x"/> subject to Gx ≤ h the
                    Lagrangian <M x="(c + G^\top \lambda)^\top x - h^\top \lambda"/> is linear in x. Its infimum is −∞ unless{" "}
                    <M x="c + G^\top \lambda = 0"/>. The dual is therefore the LP of maximizing <M x="-h^\top \lambda"/> subject to this equation and λ ≥ 0.
                </p>} ko={<p>
                    Dual은 제약마다 변수가 하나씩 있고 부호 제약만 있는 QP이다. Gx ≤ h를 지키며 <M x="c^\top x"/>를 최소화하는 LP에서는 Lagrangian{" "}
                    <M x="(c + G^\top \lambda)^\top x - h^\top \lambda"/>가 x에 대해 선형이다. <M x="c + G^\top \lambda = 0"/>이 아니면 하한이 −∞이다.
                    따라서 dual은 이 등식과 λ ≥ 0을 지키며 <M x="-h^\top \lambda"/>를 최대화하는 LP이다.
                </p>}/>
            </Example>

            <h2>{t("Strong Duality", "Strong duality")}</h2>
            <T en={<p>Strong duality means d* = p*. For convex problems it holds under a mild condition on the constraints.</p>}
               ko={<p>d* = p*일 때 strong duality가 성립한다고 한다. Convex problem에서는 제약에 대한 약한 조건 아래에서 성립한다.</p>}/>
            <Theorem title={t("Slater's condition", "Slater's condition")}>
                <T en={<p>
                    Let the primal problem be convex with a finite optimal value. If there is a point in the relative interior of the domain with Ax = b that satisfies every non-affine inequality
                    strictly and every affine inequality, then d* = p*, and the dual optimum is attained.
                </p>} ko={<p>
                    Primal problem이 convex이고 optimal value가 유한하다고 하자. 정의역의 relative interior에 Ax = b를 만족하면서 affine이 아닌 부등식을 모두
                    strict하게 만족하고 affine 부등식도 만족하는 점이 있으면, d* = p*이고 dual optimum을 갖는 (λ, ν)가 존재한다.
                </p>}/>
            </Theorem>
            <Proof title={t("inequalities only, all of them strict at the Slater point", "부등식만 있고, Slater point에서 모두 strict한 경우")}>
                <T en={<p>
                    Let 𝒜 contain all pairs (u, s) for which some x satisfies <M x="f_i(x) \le u_i"/> for all i and{" "}
                    <M x="f_0(x) \le s"/>. It is convex, because the functions are. Let ℬ contain the pairs (0, s) with s &lt; p*. The two sets are
                    disjoint, since a common point would be a feasible x with a value below p*. The separating hyperplane theorem gives{" "}
                    <M x="(\tilde\lambda, \rho) \ne 0"/> and a number β with
                </p>} ko={<p>
                    어떤 x가 모든 i에서 <M x="f_i(x) \le u_i"/>와 <M x="f_0(x) \le s"/>를 만족하는 쌍 (u, s)의 집합을 𝒜라고 하자. 함수가 convex이므로 𝒜도
                    convex이다. s &lt; p*인 쌍 (0, s)의 집합을 ℬ라고 하자. 공통점이 있으면 p*보다 작은 값을 갖는 feasible x가 있다는 뜻이므로 두 집합은 만나지 않는다.
                    Separating hyperplane theorem에 의해 다음을 만족하는 <M x="(\tilde\lambda, \rho) \ne 0"/>과 수 β가 존재한다.
                </p>}/>
                <Equation x="\tilde\lambda^\top u + \rho s \ge \beta \;\; \forall (u, s) \in \mathcal{A}, \qquad \rho s \le \beta \;\; \forall s < p^\star" terms={[
                    ["\\tilde\\lambda, \\rho", t("components of the normal of the hyperplane", "hyperplane의 normal의 성분")], ["u, s", t("bounds on the constraint functions and on the objective", "제약 함수의 상한과 objective function의 상한")],
                    ["\\mathcal{A}", t("set of attainable bounds", "가능한 상한의 집합")], ["\\beta", t("offset of the hyperplane", "hyperplane의 위치")],
                ]}/>
                <T en={<><p>
                    The components u and s of points in 𝒜 can be increased without limit, so <M x="\tilde\lambda \ge 0"/> and ρ ≥ 0. The second
                    inequality gives <M x="\rho p^\star \le \beta"/>. With u = f(x) and s = f₀(x),
                </p></>} ko={<><p>
                    𝒜의 점에서 u와 s의 성분은 얼마든지 키울 수 있으므로 <M x="\tilde\lambda \ge 0"/>, ρ ≥ 0이다. 두 번째 부등식에서{" "}
                    <M x="\rho p^\star \le \beta"/>이다. u = f(x), s = f₀(x)를 대입하면 다음과 같다.
                </p></>}/>
                <Equation x="\sum_i \tilde\lambda_i f_i(x) + \rho f_0(x) \ge \rho \, p^\star \qquad \forall x" terms={[
                    ["\\tilde\\lambda_i, \\rho", t("nonnegative components of the normal", "normal의 성분. 0 이상")], ["p^\\star", t("optimal value of the primal problem", "primal problem의 optimal value")],
                ]}/>
                <T en={<p>
                    If ρ &gt; 0, division by ρ shows <M x="L(x, \tilde\lambda / \rho) \ge p^\star"/> for all x, so{" "}
                    <M x="g(\tilde\lambda/\rho) \ge p^\star"/>, and weak duality gives equality. If ρ = 0, then{" "}
                    <M x="\sum_i \tilde\lambda_i f_i(x) \ge 0"/> for all x. At the Slater point all <M x="f_i"/> are negative, which forces{" "}
                    <M x="\tilde\lambda = 0"/> and contradicts <M x="(\tilde\lambda, \rho) \ne 0"/>. The general case is treated in section 5.3.2 of Boyd and
                    Vandenberghe (2004) and in Rockafellar (1970). ∎
                </p>} ko={<p>
                    ρ &gt; 0이면 ρ로 나누어 모든 x에서 <M x="L(x, \tilde\lambda / \rho) \ge p^\star"/>를 얻는다. 따라서{" "}
                    <M x="g(\tilde\lambda/\rho) \ge p^\star"/>이고 weak duality에 의해 등호가 성립한다. ρ = 0이면 모든 x에서{" "}
                    <M x="\sum_i \tilde\lambda_i f_i(x) \ge 0"/>이다. Slater point에서는 모든 <M x="f_i"/>가 음수이므로 <M x="\tilde\lambda = 0"/>이어야 하는데,
                    이는 <M x="(\tilde\lambda, \rho) \ne 0"/>에 모순이다. 일반적인 경우는 Boyd와 Vandenberghe(2004)의 5.3.2절과 Rockafellar(1970)에서 다룬다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For LPs and QPs all inequalities are affine, so feasibility alone is sufficient. The proof also has a geometric reading for one constraint. The
                set of all pairs <M x="(f_1(x), f_0(x))"/> is drawn in a plane. A line with the slope −λ that supports the set from below meets the vertical axis at the
                height g(λ). Two problems are compared in figure 1. In the first, <M x="x^2"/> is minimized over [0, 2] subject to x ≥ 1. The set is the
                boundary of a convex region, <M x="g(\lambda) = \lambda - \lambda^2/4"/>, and the line for λ = 2 meets the axis at p* = 1. In the second,{" "}
                <M x="-x^2"/> is minimized over [0, 1] subject to x ≤ ½. The optimal value is −¼. The Lagrangian <M x="-x^2 + \lambda(x - \tfrac12)"/> is concave in x
                and smallest at an endpoint, so <M x="g(\lambda) = \min(-\lambda/2, \; \lambda/2 - 1)"/>. Its maximum is d* = −½ at λ = 1, and the gap ¼ remains.
                No line can touch the set at the optimum, because the set bends away from below.
            </p>} ko={<p>
                LP와 QP에서는 부등식이 모두 affine이므로 feasible이기만 하면 된다. 제약이 하나이면 증명을 기하학적으로 볼 수 있다. 모든 쌍{" "}
                <M x="(f_1(x), f_0(x))"/>의 집합을 평면에 그리면, 기울기가 −λ이고 집합을 아래에서 받치는 직선은 세로축과 높이 g(λ)에서 만난다. 그림 1에서 두 문제를
                비교한다. 첫 번째는 [0, 2]에서 x ≥ 1을 지키며 <M x="x^2"/>을 최소화하는 문제이다. 이 집합은 convex 영역의 경계이고{" "}
                <M x="g(\lambda) = \lambda - \lambda^2/4"/>이며, λ = 2인 직선이 세로축과 p* = 1에서 만난다. 두 번째는 [0, 1]에서 x ≤ ½을 지키며{" "}
                <M x="-x^2"/>을 최소화하는 문제이다. Optimal value는 −¼이다. Lagrangian <M x="-x^2 + \lambda(x - \tfrac12)"/>은 x에 대해 concave이므로 양 끝
                가운데 한 점에서 최소이고, <M x="g(\lambda) = \min(-\lambda/2, \; \lambda/2 - 1)"/>이다. 최댓값은 λ = 1에서 d* = −½이며 ¼의 gap이 남는다. 집합이
                위로 볼록하게 휘어 있어서, 아래에서 받치는 직선은 optimum에 해당하는 점에 닿을 수 없다.
            </p>}/>
            <DualGeometry/>
            <T en={<p>
                Slater's condition can fail for a convex problem. Minimizing x subject to <M x="x^2 \le 0"/> has the single feasible point 0 and p* = 0. The
                Lagrangian <M x="x + \lambda x^2"/> gives <M x="g(\lambda) = -1/(4\lambda)"/>, whose supremum is 0 but is not attained by any λ. No multiplier
                exists, and the KKT conditions below have no solution, since their first equation reads 1 + 2λ · 0 = 0.
            </p>} ko={<p>
                Convex problem에서도 Slater's condition이 성립하지 않을 수 있다. <M x="x^2 \le 0"/>을 지키며 x를 최소화하는 문제의 feasible point는 0뿐이고 p* =
                0이다. Lagrangian <M x="x + \lambda x^2"/>에서 <M x="g(\lambda) = -1/(4\lambda)"/>이고, supremum은 0이지만 어떤 λ에서도 이 값을 갖지 않는다. 따라서
                multiplier가 존재하지 않으며, 아래 KKT 조건의 첫 식이 1 + 2λ · 0 = 0이 되어 해가 없다.
            </p>}/>

            <h2>{t("KKT Conditions", "KKT 조건")}</h2>
            <Theorem title={t("Karush–Kuhn–Tucker conditions", "Karush–Kuhn–Tucker 조건")}>
                <T en={<p>
                    Let <M x="f_0"/> and <M x="f_i"/> be differentiable. (Necessity) If strong duality holds and x and (λ, ν) are optimal for the primal and
                    the dual problem, they satisfy the conditions below. (Sufficiency) If the problem is convex and x, λ, ν satisfy the conditions, then x and (λ, ν) are
                    optimal and the duality gap is zero.
                </p>} ko={<p>
                    <M x="f_0"/>과 <M x="f_i"/>가 미분 가능하다고 하자. (필요조건) Strong duality가 성립하고 x와 (λ, ν)가 각각 primal problem과 dual problem의
                    optimum이면 아래 조건을 만족한다. (충분조건) 문제가 convex이고 x, λ, ν가 아래 조건을 만족하면, x와 (λ, ν)는 optimal이고 duality gap은 0이다.
                </p>}/>
                <Equation x="\nabla f_0(x) + \sum_i \lambda_i \nabla f_i(x) + A^\top \nu = 0, \quad f_i(x) \le 0, \quad Ax = b, \quad \lambda_i \ge 0, \quad \lambda_i f_i(x) = 0" terms={[
                    ["\\nabla f_0, \\nabla f_i", t("gradients at x", "x에서의 gradient")], ["\\lambda_i, \\nu", t("multipliers of the inequalities and equalities", "부등식과 등식의 multiplier")],
                    ["\\lambda_i f_i(x) = 0", t("new term: complementary slackness, the multiplier of an inactive constraint is zero", "새로 추가된 항. complementary slackness. inactive constraint의 multiplier는 0이다")],
                    ["A, b", t("equality constraints", "등식 제약")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p><b>Necessity.</b> Optimality implies the feasibility conditions. For the others, combine strong duality with the chain of weak duality:</p></>}
                   ko={<><p><b>필요조건.</b> Optimal이면 feasibility 조건을 만족한다. 나머지는 strong duality와 weak duality의 부등식을 함께 쓰면 나온다.</p></>}/>
                <Equation x="f_0(x) = g(\lambda, \nu) \le L(x, \lambda, \nu) = f_0(x) + \sum_i \lambda_i f_i(x) \le f_0(x)" terms={[
                    ["x, \\lambda, \\nu", t("primal and dual optimal points", "primal optimum과 dual optimum")], ["g, L", t("dual function and Lagrangian", "dual function과 Lagrangian")],
                ]}/>
                <T en={<><p>
                    Both ends agree, so both inequalities are equalities. The second one gives <M x="\sum_i \lambda_i f_i(x) = 0"/>. All terms are
                    nonpositive, hence each is zero. The first one states that x minimizes <M x="L(\cdot, \lambda, \nu)"/>, so its gradient vanishes at x.
                </p><p>
                    <b>Sufficiency.</b> With λ ≥ 0 the Lagrangian is convex in x, and a point with zero gradient minimizes it. Therefore{" "}
                    <M x="g(\lambda, \nu) = L(x, \lambda, \nu) = f_0(x)"/>, where the last step uses complementary slackness and Ax = b. A feasible x whose value
                    equals a lower bound is optimal. ∎
                </p></>} ko={<><p>
                    양 끝이 같으므로 두 부등식이 모두 등식이다. 두 번째 등식에서 <M x="\sum_i \lambda_i f_i(x) = 0"/>이고, 모든 항이 0 이하이므로 각 항이 0이다. 첫 번째
                    등식은 x가 <M x="L(\cdot, \lambda, \nu)"/>를 최소화한다는 뜻이므로 x에서 gradient가 0이다.
                </p><p>
                    <b>충분조건.</b> λ ≥ 0이면 Lagrangian은 x에 대해 convex이므로 gradient가 0인 점에서 최소이다. 따라서{" "}
                    <M x="g(\lambda, \nu) = L(x, \lambda, \nu) = f_0(x)"/>이고, 마지막 등호에는 complementary slackness와 Ax = b를 쓴다. Feasible x의 값이 하한과
                    같으므로 x는 optimal이다. ∎
                </p></>}/>
            </Proof>
            <T en={<p>
                For a problem that is not convex the conditions are necessary at a local optimum under a constraint qualification, for example linearly independent
                gradients of the active constraints (Nocedal and Wright, 2006), but they are not sufficient. They also hold at saddle points and local
                maxima.
            </p>} ko={<p>
                Convex가 아닌 문제에서는 constraint qualification 아래에서 local optimum의 필요조건이다. Active constraint의 gradient가 일차 독립이라는 조건이 그
                예이다(Nocedal과 Wright, 2006). 이때 KKT 조건은 충분조건이 아니며, saddle point나 local maximum에서도 성립할 수 있다.
            </p>}/>
            <Example title={t("a QP solved by hand", "손으로 푸는 QP")}>
                <T en={<><p>
                    Minimize <M x="\tfrac12 (x_1 - 2)^2 + \tfrac12 (x_2 - 1)^2"/> subject to <M x="x_1 + x_2 \le 1.5"/> and <M x="x_1 \le 1"/>. The first KKT condition reads{" "}
                    <M x="x_1 = 2 - \lambda_1 - \lambda_2"/> and <M x="x_2 = 1 - \lambda_1"/>. Complementary slackness leaves four cases.
                </p><ol>
                    <li>No constraint active: λ = 0 and x = (2, 1). Both constraints are violated.</li>
                    <li>Only the first active: <M x="\lambda_2 = 0"/> and <M x="3 - 2\lambda_1 = 1.5"/>, so <M x="\lambda_1 = 0.75"/> and x = (1.25, 0.25). The
                        second constraint is violated.</li>
                    <li>Only the second active: <M x="\lambda_1 = 0"/>, <M x="\lambda_2 = 1"/> and x = (1, 1). The sum 2 violates the first constraint.</li>
                    <li>Both active: x = (1, 0.5), <M x="\lambda_1 = 0.5"/> and <M x="\lambda_2 = 0.5"/>. All conditions hold.</li>
                </ol><p>
                    The optimal value is ½(1 + 0.25) = 0.625. The dual function gives the same number. With G and h from the constraints and the target c = (2, 1),{" "}
                    <M x="g(\lambda) = -\tfrac12 \lVert G^\top \lambda \rVert^2 + \lambda^\top (Gc - h)"/>, and here <M x="G^\top \lambda = (1, 0.5)"/>, so
                    g = −0.625 + 0.5 · 1.5 + 0.5 · 1 = 0.625. The gap is zero, which proves optimality without the other cases. Enumerating the cases takes{" "}
                    <M x="2^m"/> trials. Active-set methods search them systematically, and interior-point methods avoid the enumeration.
                </p></>} ko={<><p>
                    <M x="x_1 + x_2 \le 1.5"/>와 <M x="x_1 \le 1"/>을 지키며 <M x="\tfrac12 (x_1 - 2)^2 + \tfrac12 (x_2 - 1)^2"/>을 최소화한다. 첫 번째 KKT 조건은{" "}
                    <M x="x_1 = 2 - \lambda_1 - \lambda_2"/>, <M x="x_2 = 1 - \lambda_1"/>이다. Complementary slackness에 의해 네 경우가 남는다.
                </p><ol>
                    <li>Active constraint가 없는 경우. λ = 0, x = (2, 1)이고 두 제약을 모두 어긴다.</li>
                    <li>첫 번째만 active인 경우. <M x="\lambda_2 = 0"/>, <M x="3 - 2\lambda_1 = 1.5"/>에서 <M x="\lambda_1 = 0.75"/>, x = (1.25, 0.25)이다. 두 번째
                        제약을 어긴다.</li>
                    <li>두 번째만 active인 경우. <M x="\lambda_1 = 0"/>, <M x="\lambda_2 = 1"/>, x = (1, 1)이다. 합이 2이므로 첫 번째 제약을 어긴다.</li>
                    <li>둘 다 active인 경우. x = (1, 0.5), <M x="\lambda_1 = 0.5"/>, <M x="\lambda_2 = 0.5"/>이고 모든 조건을 만족한다.</li>
                </ol><p>
                    Optimal value는 ½(1 + 0.25) = 0.625이다. Dual function에서도 같은 값을 얻는다. 제약의 G, h와 목표 c = (2, 1)에 대해{" "}
                    <M x="g(\lambda) = -\tfrac12 \lVert G^\top \lambda \rVert^2 + \lambda^\top (Gc - h)"/>이고 <M x="G^\top \lambda = (1, 0.5)"/>이므로 g =
                    −0.625 + 0.5 · 1.5 + 0.5 · 1 = 0.625이다. Gap이 0이므로 다른 경우를 확인하지 않아도 optimality가 증명된다. 모든 경우를 나열하려면{" "}
                    <M x="2^m"/>번 풀어야 한다. Active-set method는 이를 체계적으로 탐색하고, interior-point method는 나열하지 않고 푼다.
                </p></>}/>
            </Example>

            <h2>{t("Sensitivity", "Sensitivity")}</h2>
            <T en={<p>
                Relax the constraints to <M x="f_i(x) \le u_i"/> and let p*(u) be the optimal value of the perturbed problem. A positive{" "}
                <M x="u_i"/> loosens the constraint and a negative one tightens it.
            </p>} ko={<p>
                제약을 <M x="f_i(x) \le u_i"/>로 바꾸고 이 문제의 optimal value를 p*(u)라고 하자. <M x="u_i"/>가 양수이면 제약이 느슨해지고 음수이면 엄격해진다.
            </p>}/>
            <Theorem title="sensitivity">
                <T en={<p>Let strong duality hold for the unperturbed problem and let λ* be dual optimal. Then for all u</p>}
                   ko={<p>u = 0인 문제에서 strong duality가 성립하고 λ*가 dual optimum이면 모든 u에 대해 다음이 성립한다.</p>}/>
                <Equation x="p^\star(u) \ge p^\star(0) - \sum_i \lambda_i^\star u_i, \qquad \lambda_i^\star = -\frac{\partial p^\star}{\partial u_i}(0) \;\; \text{if } p^\star \text{ is differentiable at } 0" terms={[
                    ["p^\\star(u)", t("new term: optimal value of the perturbed problem", "새로 추가된 항. 바뀐 문제의 optimal value")], ["u_i", t("change of the bound of constraint i", "i번째 제약의 상한의 변화")],
                    ["\\lambda_i^\\star", t("optimal multiplier of constraint i", "i번째 제약의 optimal multiplier")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    For any x that is feasible for the perturbed problem,{" "}
                    <M x="p^\star(0) = g(\lambda^\star) \le f_0(x) + \sum_i \lambda_i^\star f_i(x) \le f_0(x) + \sum_i \lambda_i^\star u_i"/>. Taking the infimum
                    over x gives the inequality. If the derivative exists, the inequality for <M x="u = s e_i"/> with s &gt; 0 and s &lt; 0, divided by
                    s, bounds it from both sides by <M x="-\lambda_i^\star"/>. ∎
                </p>} ko={<p>
                    바뀐 문제의 임의의 feasible point x에 대해{" "}
                    <M x="p^\star(0) = g(\lambda^\star) \le f_0(x) + \sum_i \lambda_i^\star f_i(x) \le f_0(x) + \sum_i \lambda_i^\star u_i"/>이다. x에 대한 하한을
                    취하면 부등식을 얻는다. 도함수가 존재하면 <M x="u = s e_i"/>에 대한 부등식을 s &gt; 0과 s &lt; 0에서 각각 s로 나누어, 도함수가 양쪽에서{" "}
                    <M x="-\lambda_i^\star"/>로 제한됨을 알 수 있다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The bound is asymmetric. If <M x="\lambda_i^\star"/> is large, tightening the constraint is certain to be expensive, whereas loosening it need not
                gain much. In the QP above, relaxing the first constraint from 1.5 to 1.6 moves the optimum to (1, 0.6) with the value ½(1 + 0.16) = 0.58.
                The bound predicts at least 0.625 − 0.5 · 0.1 = 0.575. Tightening it to 1.4 gives 0.68, and the bound is 0.675.
            </p>} ko={<p>
                이 하한은 비대칭이다. <M x="\lambda_i^\star"/>가 크면 제약을 엄격하게 할 때 비용이 반드시 크게 늘지만, 느슨하게 할 때 비용이 그만큼 줄어든다는 보장은
                없다. 위의 QP에서 첫 번째 제약의 상한을 1.5에서 1.6으로 늘리면 optimum은 (1, 0.6), 값은 ½(1 + 0.16) = 0.58이다. 하한은 0.625 − 0.5 · 0.1 =
                0.575이다. 상한을 1.4로 줄이면 값은 0.68이고 하한은 0.675이다.
            </p>}/>

            <h2>{t("Mechanics Interpretation of the KKT Conditions", "KKT 조건의 mechanics interpretation")}</h2>
            <T en={<p>
                An impedance-controlled fingertip behaves like a spring attached to its commanded position c. If c lies behind a wall, the finger
                comes to rest where the spring energy is minimal among the positions that do not penetrate:
            </p>} ko={<p>
                Impedance control로 움직이는 손끝은 명령 위치 c에 연결된 스프링으로 모델링할 수 있다. c가 벽 너머에 있으면, 손끝은 penetration이 없는
                위치 가운데 스프링 에너지가 가장 작은 곳에서 멈춘다.
            </p>}/>
            <Equation x="\min_x \; \tfrac{k}{2} \lVert x - c \rVert^2 \;\; \text{s.t.} \;\; n_i^\top x \le h_i \qquad\Longrightarrow\qquad k(c - x) = \sum_i \lambda_i n_i" terms={[
                ["x", t("position of the fingertip", "손끝의 위치")], ["c", t("commanded position", "명령 위치")], ["k", t("stiffness, 200 N/m", "stiffness. 200 N/m")],
                ["n_i, h_i", t("unit normal into wall i, and its offset", "i번째 벽 안쪽을 향하는 unit normal과 벽의 위치")],
                ["\\lambda_i", t("force that the finger exerts on wall i, in newtons", "손끝이 i번째 벽을 누르는 힘(N)")],
            ]}/>
            <T en={<p>
                The first KKT condition is the balance of forces. The remaining conditions state that the finger does not penetrate, that contact forces can only push,
                and that a wall without contact exerts no force. The sensitivity{" "}
                <M x="\lambda_i = -\partial p^\star / \partial h_i"/> is a statement about energy: moving a wall back by a small distance releases energy equal to force times
                distance. The conditions fᵢ(x) ≤ 0, λᵢ ≥ 0, λᵢfᵢ(x) = 0 have the same form as the contact conditions of rigid-body simulators, in which either the distance or
                the force is zero.
            </p>} ko={<p>
                첫 번째 KKT 조건은 힘의 평형이다. 나머지 조건은 penetration이 없고, contact force의 부호가 한쪽으로 제한되고, 접촉하지 않은 벽의 contact force는
                0이라는 뜻이다. Sensitivity <M x="\lambda_i = -\partial p^\star / \partial h_i"/>는 에너지로 해석할 수 있다. 벽을 조금 뒤로 옮기면 힘과 거리의 곱만큼
                에너지가 줄어든다. 조건 fᵢ(x) ≤ 0, λᵢ ≥ 0, λᵢfᵢ(x) = 0은 거리와 힘 가운데 하나가 0이라는 rigid-body simulator의 contact 조건과 형태가 같다.
            </p>}/>
            <Example title={t("the initial state of the demo", "demo의 초기 설정")}>
                <T en={<p>
                    The walls are the floor <M x="-x_3 \le 0"/>, a ramp <M x="\cos(0.5) \, x_1 - \sin(0.5) \, x_3 \le 0.5"/> and a side wall{" "}
                    <M x="x_2 \le 0.6"/>. For c = (1.1, 0.9, −0.3) all three are active. The floor and the side wall fix <M x="x_3 = 0"/> and{" "}
                    <M x="x_2 = 0.6"/>, and the ramp gives <M x="x_1 = 0.5/\cos 0.5 = 0.570"/>. The spring force is k(c − x) = (106.0, 60, −60) N. The balance
                    along the second axis gives <M x="\lambda_3 = 60"/> N, the one along the first gives{" "}
                    <M x="\lambda_2 = 106.0/\cos 0.5 = 120.8"/> N, and the third gives <M x="\lambda_1 = 60 - 120.8 \sin 0.5 = 2.1"/> N. The energy is
                    p* = 46.1 J.
                </p>} ko={<p>
                    벽은 바닥 <M x="-x_3 \le 0"/>, 경사면 <M x="\cos(0.5) \, x_1 - \sin(0.5) \, x_3 \le 0.5"/>, 옆벽 <M x="x_2 \le 0.6"/>이다. c = (1.1,
                    0.9, −0.3)이면 세 제약이 모두 active이다. 바닥과 옆벽에서 <M x="x_3 = 0"/>, <M x="x_2 = 0.6"/>이고, 경사면에서{" "}
                    <M x="x_1 = 0.5/\cos 0.5 = 0.570"/>이다. 스프링의 힘은 k(c − x) = (106.0, 60, −60) N이다. 두 번째 축의 평형에서{" "}
                    <M x="\lambda_3 = 60"/> N, 첫 번째 축에서 <M x="\lambda_2 = 106.0/\cos 0.5 = 120.8"/> N, 세 번째 축에서{" "}
                    <M x="\lambda_1 = 60 - 120.8 \sin 0.5 = 2.1"/> N을 얻는다. 에너지는 p* = 46.1 J이다.
                </p>}/>
            </Example>

            <h2>Dual ascent</h2>
            <T en={<p>
                The dual problem can be solved instead of the primal one. Let x(λ) minimize <M x="L(\cdot, \lambda)"/>. For every other μ,{" "}
                <M x="g(\mu) \le L(x(\lambda), \mu) = g(\lambda) + \sum_i (\mu_i - \lambda_i) f_i(x(\lambda))"/>. The constraint values at x(λ) are thus the slope of a plane that lies above
                the concave function g and touches it at λ. Where g is differentiable, this slope is its gradient. The gradient of the dual function is the constraint violation at
                the minimizer of the Lagrangian. Projected gradient ascent therefore
                raises the force of a penetrated wall and lowers the force of a wall that is not reached:
            </p>} ko={<p>
                Primal problem 대신 dual problem을 풀 수도 있다. x(λ)가 <M x="L(\cdot, \lambda)"/>를 최소화한다고 하자. 다른 모든 μ에 대해{" "}
                <M x="g(\mu) \le L(x(\lambda), \mu) = g(\lambda) + \sum_i (\mu_i - \lambda_i) f_i(x(\lambda))"/>이다. 즉 x(λ)에서의 제약 함수의 값은 concave
                function g의 위쪽에 놓이고 λ에서 접하는 평면의 기울기이다. g가 미분 가능하면 이 기울기가 gradient이다. 따라서 dual function의 gradient는 Lagrangian을 최소화하는 점에서의 constraint violation이고, projected
                gradient ascent는 penetration이 있는 벽의 multiplier를 키우고 접촉하지 않은 벽의 multiplier를 줄인다.
            </p>}/>
            <Equation x="x(\lambda) = c - \tfrac1k \sum_i \lambda_i n_i, \qquad \lambda_i \leftarrow \max\!\big(0, \; \lambda_i + \eta \, (n_i^\top x(\lambda) - h_i)\big)" terms={[
                ["x(\\lambda)", t("minimizer of the Lagrangian for fixed λ", "λ를 고정했을 때 Lagrangian을 최소화하는 점")],
                ["\\eta", t("new term: step size in N/m", "새로 추가된 항. step size(N/m)")], ["n_i^\\top x - h_i", t("penetration depth of wall i", "i번째 벽의 penetration depth")],
                ["c, k", t("commanded position and stiffness", "명령 위치와 stiffness")],
            ]}/>
            <Theorem title={t("convergence of dual ascent for this problem", "이 문제에서 dual ascent의 수렴")}>
                <T en={<p>
                    Let the rows of N be the linearly independent normals <M x="n_i^\top"/>, and let <M x="\sigma_{\min}, \sigma_{\max}"/> be the smallest and largest
                    eigenvalue of <M x="N N^\top"/>. For <M x="0 < \eta < 2k/\sigma_{\max}"/> the iteration converges linearly to λ*:
                </p>} ko={<p>
                    N의 행이 일차 독립인 normal <M x="n_i^\top"/>이고, <M x="N N^\top"/>의 최소 eigenvalue와 최대 eigenvalue가{" "}
                    <M x="\sigma_{\min}, \sigma_{\max}"/>라고 하자. <M x="0 < \eta < 2k/\sigma_{\max}"/>이면 이 반복은 λ*로 선형 수렴한다.
                </p>}/>
                <Equation x="\lVert \lambda^+ - \lambda^\star \rVert \le \max\big( |1 - \eta \sigma_{\min}/k|, \; |1 - \eta \sigma_{\max}/k| \big) \, \lVert \lambda - \lambda^\star \rVert" terms={[
                    ["\\lambda^+", t("multipliers after one iteration", "한 번 반복한 뒤의 multiplier")], ["\\lambda^\\star", t("optimal multipliers", "optimal multiplier")],
                    ["\\sigma_{\\min}, \\sigma_{\\max}", t("extreme eigenvalues of NNᵀ", "NNᵀ의 최소, 최대 eigenvalue")], ["\\eta, k", t("step size and stiffness", "step size와 stiffness")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Here <M x="\nabla g(\lambda) = N(c - N^\top \lambda / k) - h"/>, so{" "}
                    <M x="\nabla g(\lambda) - \nabla g(\lambda^\star) = -N N^\top (\lambda - \lambda^\star)/k"/>. By the KKT conditions λ* is unchanged by the
                    update: an active constraint has gradient 0, and an inactive one has <M x="\lambda_i^\star = 0"/> and a negative gradient. The
                    projection onto λ ≥ 0 does not increase distances (first page), so{" "}
                    <M x="\lVert \lambda^+ - \lambda^\star \rVert \le \lVert (I - \eta N N^\top / k)(\lambda - \lambda^\star) \rVert"/>, and the norm of a symmetric
                    matrix is its largest absolute eigenvalue. ∎
                </p>} ko={<p>
                    <M x="\nabla g(\lambda) = N(c - N^\top \lambda / k) - h"/>이므로{" "}
                    <M x="\nabla g(\lambda) - \nabla g(\lambda^\star) = -N N^\top (\lambda - \lambda^\star)/k"/>이다. KKT 조건에 의해 λ*는 갱신해도 변하지 않는다.
                    Active constraint에서는 gradient가 0이고, inactive constraint에서는 <M x="\lambda_i^\star = 0"/>이고 gradient가 음수이기 때문이다. λ ≥ 0으로의
                    projection은 거리를 늘리지 않으므로(첫 페이지){" "}
                    <M x="\lVert \lambda^+ - \lambda^\star \rVert \le \lVert (I - \eta N N^\top / k)(\lambda - \lambda^\star) \rVert"/>이고, 대칭 행렬의 norm은
                    eigenvalue 절댓값의 최댓값이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For the walls of the demo <M x="\sigma_{\min} = 1 - \sin 0.5 = 0.521"/> and <M x="\sigma_{\max} = 1 + \sin 0.5 = 1.479"/>, so η must stay below
                270 N/m. The best factor 0.479 is reached at <M x="\eta = 2k/(\sigma_{\min} + \sigma_{\max}) = 200"/> N/m. Table 1 agrees with both values.
            </p>} ko={<p>
                Demo의 벽에서는 <M x="\sigma_{\min} = 1 - \sin 0.5 = 0.521"/>, <M x="\sigma_{\max} = 1 + \sin 0.5 = 1.479"/>이므로 η가 270 N/m보다 작아야 한다.
                감소 비율이 가장 작은 값 0.479가 되는 것은 <M x="\eta = 2k/(\sigma_{\min} + \sigma_{\max}) = 200"/> N/m일 때이다. 표 1의 결과가 두 값과 일치한다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Iterations of dual ascent from λ = 0 until p* − g < 10⁻³ J and the penetration is below 1 mm, c = (1.1, 0.9, −0.3), at most 2000 iterations", "표 1. λ = 0에서 시작한 dual ascent가 p* − g < 10⁻³ J, penetration 1 mm 미만에 이를 때까지의 반복 수. c = (1.1, 0.9, −0.3), 최대 2000회")}</caption>
                <thead><tr><th>η (N/m)</th><th>10</th><th>60</th><th>135</th><th>200</th><th>260</th><th>280</th></tr></thead>
                <tbody><tr><th>{t("iterations", "반복 수")}</th><td>192</td><td>30</td><td>12</td><td>9</td><td>37</td><td>{t("no convergence", "수렴하지 않음")}</td></tr></tbody>
            </table>

            <Algorithm code={`def dual_ascent(c, k, n, h, η):
    λ ← 0
    for each iteration:
        x ← c − (1/k) Σᵢ λᵢ nᵢ                 # 1
        for each wall i:
            λᵢ ← max(0, λᵢ + η (nᵢᵀx − hᵢ))     # 2
    return x, λ`} steps={[
                {
                    en: "The Lagrangian is minimized over x for the current multipliers. For this quadratic objective the minimizer has a closed form.",
                    ko: "현재 multiplier에 대해 Lagrangian을 x로 최소화한다. 이 quadratic objective에서는 minimizer가 closed form으로 주어진다.",
                },
                {
                    en: "The multipliers move along the gradient of the dual function, which is the constraint value. The projection onto λ ≥ 0 keeps the dual function a lower bound. One iteration costs two products with N, and no linear system is solved.",
                    ko: "Dual function의 gradient, 즉 제약 함수의 값을 따라 multiplier를 갱신한다. λ ≥ 0으로 projection하므로 dual function은 계속 lower bound가 된다. 한 번의 반복에서 N과의 곱을 두 번 계산하며 선형 방정식은 풀지 않는다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><DualLab/></DemoBoundary>
            <T en={<p>
                The iterates approach the optimum from inside the walls. They are infeasible until convergence, while g(λ) increases toward p* from
                below. A target in free space leaves all multipliers at zero.
            </p>} ko={<p>
                Iterate는 벽 안쪽에서 optimum으로 다가간다. 수렴하기 전에는 infeasible이며, 그동안 g(λ)는 아래에서 p*로 증가한다. 목표가 벽에
                막히지 않은 곳에 있으면 multiplier는 모두 0에 머문다.
            </p>}/>

            <h2>{t("Certificates of Infeasibility", "Infeasibility의 certificate")}</h2>
            <T en={<p>
                The multipliers can also prove that no feasible point exists. Suppose some λ ≥ 0 and ν satisfy the following conditions. If a point x with Gx ≤ h and
                Ax = b existed, it would give <M x="0 = \lambda^\top G x + \nu^\top A x \le h^\top \lambda + b^\top \nu < 0"/>, a contradiction.
            </p>} ko={<p>
                Multiplier로 feasible point가 없음을 증명할 수도 있다. 어떤 λ ≥ 0과 ν가 다음 조건을 만족한다고 하자. Gx ≤ h와 Ax = b를 만족하는 x가 있다면{" "}
                <M x="0 = \lambda^\top G x + \nu^\top A x \le h^\top \lambda + b^\top \nu < 0"/>이 되어 모순이다.
            </p>}/>
            <Equation x="\lambda \ge 0, \qquad G^\top \lambda + A^\top \nu = 0, \qquad h^\top \lambda + b^\top \nu < 0 \qquad\Longrightarrow\qquad \{x : Gx \le h, \; Ax = b\} = \emptyset" terms={[
                ["\\lambda, \\nu", t("certificate of infeasibility", "infeasibility의 certificate")], ["G, h", t("inequality constraints", "부등식 제약")], ["A, b", t("equality constraints", "등식 제약")],
            ]}/>
            <T en={<p>
                For linear constraints the converse is also true and is known as Farkas' lemma (Boyd and Vandenberghe, 2004, section 5.8). Along such a direction the
                dual function of a QP grows without bound, which is why the multipliers of an infeasible problem diverge in a solver. For the constraints{" "}
                <M x="-x \le -1"/> and <M x="x \le 0"/> the certificate is λ = (1, 1): the coefficients of x cancel and the right sides sum to −1. The QP solver of
                this site reports the pair as unsolved after 6 iterations, with multipliers in exactly this ratio.
            </p>} ko={<p>
                선형 제약에서는 역도 성립하며 Farkas' lemma라고 한다(Boyd와 Vandenberghe, 2004, 5.8절). 이 방향을 따라 QP의 dual function이 한없이 커지므로,
                infeasible한 문제를 solver로 풀면 multiplier가 발산한다. 제약 <M x="-x \le -1"/>과 <M x="x \le 0"/>에서는 λ = (1, 1)이 certificate이다. x의 계수가
                상쇄되고 우변의 합이 −1이 된다. 이 사이트의 QP solver는 6회 반복 뒤에 풀 수 없다고 알리며, 이때 multiplier의 비가 이 certificate와 같다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Dual ascent converges only linearly and recovers a feasible x only in the limit. Its step size is limited, which the <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian method</Link> avoids. It also requires that the inner minimization is easy and that a
                minimizer exists. For an LP the Lagrangian is linear and has none.
                The interior-point method solves the KKT conditions for x and λ together and needs far fewer iterations. If the gradients of the active constraints
                are linearly dependent, as for a box with redundant faces, the multipliers are not unique, and the individual values must not be interpreted as sensitivities. For
                problems that are not convex the gap may stay positive, and the KKT conditions are then not sufficient. The dual value remains a valid lower bound. For constraints on
                matrices a gap can remain even in a convex problem, as the page on <Link to={to("/algo/semidefinite-programming")}>semidefinite programming</Link> shows.
            </p>} ko={<p>
                Dual ascent는 선형으로만 수렴하고, feasible한 x는 극한에서야 얻는다. 안정한 step size에 한계가 있으며, <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian method</Link>에는 이 제한이 없다. 안쪽 최소화가 쉬워야 하고 minimizer가 존재해야 한다는 조건도 있다. LP에서는
                Lagrangian이 선형이므로 minimizer가 없다. Interior-point method는 KKT 조건을 x와 λ에 대해 함께 풀며 반복 수가 훨씬 적다. 중복된 면이 있는 box처럼 active
                constraint의 gradient가 일차 종속이면 multiplier가 유일하지 않으므로, 각 값을 sensitivity로 해석해서는 안 된다. Convex가 아닌 문제에서는 gap이 양수로
                남을 수 있고, 이때 KKT 조건은 충분조건이 아니다. 그래도 dual function의 값은 여전히 올바른 하한이다. 행렬에 대한 제약이 있으면
                convex problem에서도 gap이 남을 수 있으며, <Link to={to("/algo/semidefinite-programming")}>semidefinite programming</Link> 페이지에서 그 예를 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/duality.py", code: python}, {path: "document/src/engine/duality.ts", code: typescript}]}/>
            <References works={["boyd", "rockafellar", "nocedal"]}/>
        </>
    )
}

export default Duality
