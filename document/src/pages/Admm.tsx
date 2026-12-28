import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import SplitLab from "../views/SplitLab"
import python from "../../../python/copt/convex/admm.py?raw"
import limits from "../../../python/copt/control/limits.py?raw"
import typescript from "../engine/admm.ts?raw"

const Admm = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                <Link to={to("/algo/mpc")}>Model predictive control</Link> solves a quadratic program at every sampling instant, and consecutive programs are almost equal. An <Link to={to("/algo/interior-point")}>interior-point method</Link> factorizes a new matrix in every iteration and gains little from the previous solution. The alternating
                direction method of multipliers (ADMM) is derived here from the <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian</Link>. It splits the problem into a linear system, whose matrix stays the same, and a projection onto the bounds. The page proves its convergence, explains the choice of the penalty parameter and the
                scaling, and adds a test for infeasible problems. Together these parts give the iteration of the solver OSQP.
            </p>} ko={<p>
                <Link to={to("/algo/mpc")}>Model predictive control</Link>에서는 sampling instant마다 quadratic program을 풀며, 연속한 두 문제는 거의 같다. <Link to={to("/algo/interior-point")}>Interior-point method</Link>는 iteration마다 새로운 행렬을 분해하고, 이전 해를 알아도 계산이 거의 줄지 않는다. 이 페이지에서는{" "}
                <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian</Link>에서 alternating direction method of multipliers(ADMM)를 유도한다. ADMM은 문제를 행렬이 변하지 않는 연립 방정식과 상한과 하한에 대한 projection으로 나눈다. 수렴을 증명하고, penalty parameter와 scaling의 역할을 분석하며, infeasible problem을 판정하는
                조건을 유도한다. 이를 모두 합치면 OSQP solver의 iteration이 된다.
            </p>}/>

            <h2>{t("Problem Form", "문제의 형태")}</h2>
            <Equation x="\begin{aligned} \min_{x, z} \quad & \tfrac12 x^\top P x + q^\top x \\ \text{s.t.} \quad & Cx = z, \quad \ell \le z \le h \end{aligned}" terms={[
                ["x", t("n decision variables", "결정 변수 n개")], ["P, q", t("cost, P symmetric positive semidefinite", "비용. P는 대칭이고 positive semidefinite이다")], ["C", t("m × n constraint matrix", "m × n 제약 행렬")],
                ["z", t("new term: copy of Cx that satisfies the bounds", "새로 추가된 항. Cx와 같아야 하는 변수로, 상한과 하한을 만족한다")], ["\\ell, h", t("new term: lower and upper bounds, entries may be ∓∞", "새로 추가된 항. 하한과 상한. 성분이 ∓∞일 수 있다")],
            ]}/>
            <T en={<p>
                Every quadratic program has this form. An inequality has <M x="\ell_i = -\infty"/> and an equation has <M x="\ell_i = h_i"/>. The variable z separates the two difficulties: the cost depends only on x and the bounds concern only z, where each entry can be treated on its own. With a multiplier y for Cx = z, positive at an active upper bound and
                negative at an active lower bound, the KKT conditions are
            </p>} ko={<p>
                모든 quadratic program을 이 형태로 쓸 수 있다. 부등식은 <M x="\ell_i = -\infty"/>인 행이고 등식은 <M x="\ell_i = h_i"/>인 행이다. 변수 z를 두면 비용은 x에만, 상한과 하한은 z에만 걸리며, z는 성분마다 따로 다룰 수 있다. Cx = z의 multiplier를 y라고 하면 KKT condition은 다음과 같다. y의 성분은 상한이 active이면 양수,
                하한이 active이면 음수이다.
            </p>}/>
            <Equation x="P x + q + C^\top y = 0, \qquad Cx = z, \qquad \ell \le z \le h, \quad y^\top (w - z) \le 0 \;\; \text{for all } \ell \le w \le h" terms={[
                ["y", t("new term: m multipliers of Cx = z", "새로 추가된 항. Cx = z의 multiplier m개")], ["w", t("any vector within the bounds", "상한과 하한을 만족하는 임의의 벡터")], ["P, q, C, \\ell, h", t("data of the problem", "문제의 데이터")], ["x, z", t("variables", "변수")],
            ]}/>
            <T en={<p>The last condition says that z minimizes −yᵀw over the bounds. It contains the signs of y and complementary slackness.</p>} ko={<p>마지막 조건은 z가 상한과 하한 안에서 −yᵀw의 최소점이라는 뜻이며, y의 부호 조건과 complementary slackness를 모두 포함한다.</p>}/>

            <h2>Proximal Operator</h2>
            <Definition title="proximal operator">
                <T en={<p>For a closed convex function φ, which may take the value +∞, and a parameter ρ &gt; 0,</p>} ko={<p>값으로 +∞를 허용하는 closed convex function φ와 ρ &gt; 0에 대해 다음과 같이 정의한다.</p>}/>
                <Equation x="\operatorname{prox}_{\varphi/\rho}(v) = \arg\min_z \; \varphi(z) + \frac{\rho}{2} \lVert z - v \rVert^2" terms={[
                    ["\\varphi", t("new term: closed convex function", "새로 추가된 항. closed convex function")], ["v", t("given point", "주어진 점")], ["\\rho", t("weight of the squared distance", "거리의 제곱에 곱하는 가중치")],
                ]}/>
            </Definition>
            <T en={<p>
                The minimizer exists and is unique because the function is strongly convex. Two cases are sufficient here. If φ is the indicator function of the bounds, 0 inside and +∞ outside, the operator is the projection Π(v) = min(max(v, ℓ), h), computed entry by entry. For φ = κ‖z‖₁ it is the soft-thresholding of the{" "}
                <Link to={to("/algo/least-squares")}>lasso</Link>. The multiplier update of the previous page is the proximal operator of the negative dual function.
            </p>} ko={<p>
                함수가 strongly convex이므로 최소점이 존재하고 하나뿐이다. 여기서는 두 경우만 필요하다. φ가 상한과 하한의 indicator function(안에서 0, 밖에서 +∞)이면 proximal operator는 projection Π(v) = min(max(v, ℓ), h)이고 성분마다 계산한다. φ = κ‖z‖₁이면 <Link to={to("/algo/least-squares")}>lasso</Link>의
                soft-thresholding이다. 앞 페이지의 multiplier 갱신식은 dual function에 음의 부호를 붙인 함수의 proximal operator이다.
            </p>}/>

            <h2>{t("Derivation of ADMM", "ADMM의 유도")}</h2>
            <T en={<p>Let φ be the indicator function of the bounds. The augmented Lagrangian for the constraint Cx = z is</p>} ko={<p>φ를 상한과 하한의 indicator function이라고 하자. 제약 Cx = z의 augmented Lagrangian은 다음과 같다.</p>}/>
            <Equation x="L_\rho(x, z, y) = \tfrac12 x^\top P x + q^\top x + \varphi(z) + y^\top (Cx - z) + \frac{\rho}{2} \lVert Cx - z \rVert^2" terms={[
                ["L_\\rho", t("augmented Lagrangian", "augmented Lagrangian")], ["\\varphi", t("indicator function of ℓ ≤ z ≤ h", "ℓ ≤ z ≤ h의 indicator function")], ["y", t("multipliers", "multiplier")], ["\\rho", t("penalty parameter", "penalty parameter")], ["P, q, C", t("data of the problem", "문제의 데이터")],
            ]}/>
            <T en={<p>
                The augmented Lagrangian method minimizes over x and z together, which is again a problem with bounds. ADMM minimizes over x with z fixed and then over z with x fixed, once each, and updates the multipliers. The minimization over x sets a gradient to zero. For z, completing the square turns the last two terms into{" "}
                <M x="\tfrac{\rho}{2}\lVert z - (Cx^+ + y/\rho) \rVert^2"/> plus a constant, which is a proximal operator:
            </p>} ko={<p>
                Augmented Lagrangian method에서는 x와 z에 대해 동시에 최소화하므로 다시 상한과 하한이 있는 문제가 된다. ADMM에서는 z를 고정하고 x에 대해, 그다음 x를 고정하고 z에 대해 한 번씩만 최소화한 뒤 multiplier를 갱신한다. x에 대한 최소화는 gradient를 0으로 두면 된다. z에 대해서는 마지막 두 항이 상수를 빼면{" "}
                <M x="\tfrac{\rho}{2}\lVert z - (Cx^+ + y/\rho) \rVert^2"/>이므로 proximal operator가 된다.
            </p>}/>
            <Equation x="\begin{aligned} (P + \rho C^\top C)\, x^+ &= -q + C^\top (\rho z - y) \\ z^+ &= \Pi\big( Cx^+ + y/\rho \big) \\ y^+ &= y + \rho\,(Cx^+ - z^+) \end{aligned}" terms={[
                ["x^+, z^+, y^+", t("values after the iteration", "iteration 뒤의 값")], ["\\Pi", t("new term: projection onto the bounds", "새로 추가된 항. 상한과 하한에 대한 projection")], ["\\rho", t("penalty parameter", "penalty parameter")], ["P, q, C", t("data of the problem", "문제의 데이터")],
            ]}/>
            <T en={<p>
                The matrix of the linear system depends only on P, C and ρ. It is factorized once, and each iteration then needs two triangular solves and one product with C and Cᵀ each. The update also shows that <M x="y^+ = \rho (v - \Pi(v))"/> with <M x="v = Cx^+ + y/\rho"/>. By the property of a projection the condition{" "}
                <M x="(y^+)^\top (w - z^+) \le 0"/> holds exactly after every iteration. Only the first two KKT conditions remain to be reached.
            </p>} ko={<p>
                연립 방정식의 행렬은 P, C, ρ에만 의존한다. 한 번만 분해해 두면 iteration마다 삼각 행렬의 연립 방정식 두 개를 풀고 C와 Cᵀ를 한 번씩 곱하면 된다. <M x="v = Cx^+ + y/\rho"/>라고 하면 <M x="y^+ = \rho (v - \Pi(v))"/>이다. 따라서 projection의 성질에 의해 <M x="(y^+)^\top (w - z^+) \le 0"/>은 매
                iteration 뒤에 정확히 성립하고, 남는 것은 KKT condition의 처음 두 식뿐이다.
            </p>}/>
            <Example title={t("minimize ½(x − 3)² subject to x ≤ 1, ρ = 1", "x ≤ 1에서 ½(x − 3)²의 최소화, ρ = 1")}>
                <T en={<p>
                    The solution is x = 1 with y = 2. The iteration is <M x="x^+ = (3 + z - y)/2"/>, <M x="z^+ = \min(x^+ + y, 1)"/>, <M x="y^+ = y + x^+ - z^+"/>, started at z = y = 0. The bound is active from the first iteration on, z stays at 1, and the error of y is halved every time.
                </p>} ko={<p>
                    해는 x = 1, y = 2이다. Iteration은 <M x="x^+ = (3 + z - y)/2"/>, <M x="z^+ = \min(x^+ + y, 1)"/>, <M x="y^+ = y + x^+ - z^+"/>이고 z = y = 0에서 시작한다. 첫 iteration에서 이미 상한이 active가 되어 z는 1로 유지되고, y의 오차는 매번 절반이 된다.
                </p>}/>
                <table>
                    <caption>{t("Table 1. ADMM for the scalar problem", "표 1. 스칼라 문제에 적용한 ADMM")}</caption>
                    <thead><tr><th>{t("iteration", "반복")}</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead>
                    <tbody>
                        <tr><th>x</th><td>1.5</td><td>1.75</td><td>1.375</td><td>1.1875</td><td>1.0938</td></tr><tr><th>z</th><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr><tr><th>y</th><td>0.5</td><td>1.25</td><td>1.625</td><td>1.8125</td><td>1.9063</td></tr>
                    </tbody>
                </table>
            </Example>

            <h2>{t("Convergence", "수렴")}</h2>
            <Theorem title={t("convergence for every ρ > 0", "모든 ρ > 0에서의 수렴")}>
                <T en={<p>Suppose the KKT conditions have a solution (x*, z*, y*) and P + ρCᵀC is positive definite. From the second iteration on</p>} ko={<p>KKT condition의 해 (x*, z*, y*)가 존재하고 P + ρCᵀC가 positive definite라고 하자. 둘째 iteration부터 다음이 성립한다.</p>}/>
                <Equation x="\begin{gathered} V(z, y) = \rho \lVert z - z^\star \rVert^2 + \tfrac1\rho \lVert y - y^\star \rVert^2, \\ V(z^+, y^+) \le V(z, y) - \rho \lVert z^+ - z \rVert^2 - \tfrac1\rho \lVert y^+ - y \rVert^2 \end{gathered}" terms={[
                    ["V", t("new term: distance from the solution", "새로 추가된 항. 해와의 거리를 나타내는 함수")], ["z^\\star, y^\\star", t("solution of the KKT conditions", "KKT condition의 해")], ["\\rho", t("penalty parameter", "penalty parameter")], ["z, y", t("iterate, and z⁺, y⁺ the next one", "iterate. z⁺, y⁺는 다음 iterate이다")],
                ]}/>
                <T en={<p>The residuals Cx − z and Px + q + Cᵀy converge to zero, and (x, z, y) converges to a solution of the KKT conditions.</p>} ko={<p>Residual Cx − z와 Px + q + Cᵀy는 0으로 수렴하고, (x, z, y)는 KKT condition의 해로 수렴한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    <b>Optimality of the steps.</b> Inserting <M x="y + \rho(Cx^+ - z) = y^+ + \rho(z^+ - z)"/> into the first step gives <M x="P x^+ + q + C^\top (y^+ + \rho(z^+ - z)) = 0"/>. Subtract the same condition of the solution and multiply by <M x="x^+ - x^\star"/>. Since P is positive semidefinite and{" "}
                    <M x="C(x^+ - x^\star) = z^+ - z^\star + (y^+ - y)/\rho"/>,
                </p>} ko={<p>
                    <b>각 step의 optimality.</b> <M x="y + \rho(Cx^+ - z) = y^+ + \rho(z^+ - z)"/>을 첫째 식에 대입하면 <M x="P x^+ + q + C^\top (y^+ + \rho(z^+ - z)) = 0"/>이다. 해가 만족하는 같은 조건을 빼고 <M x="x^+ - x^\star"/>를 곱한다. P가 positive semidefinite이고{" "}
                    <M x="C(x^+ - x^\star) = z^+ - z^\star + (y^+ - y)/\rho"/>이므로 다음을 얻는다.
                </p>}/>
                <Equation x="\Big( z^+ - z^\star + \tfrac1\rho (y^+ - y) \Big)^\top \Big( y^+ - y^\star + \rho (z^+ - z) \Big) \le 0" terms={[
                    ["z^+, y^+", t("next iterate", "다음 iterate")], ["z^\\star, y^\\star", t("solution", "해")], ["z, y", t("current iterate", "현재 iterate")], ["\\rho", t("penalty parameter", "penalty parameter")],
                ]}/>
                <T en={<><p>
                    <b>Two signs.</b> The product has four terms. The first is <M x="(z^+ - z^\star)^\top (y^+ - y^\star) \ge 0"/>, which follows by adding <M x="(y^+)^\top (z^\star - z^+) \le 0"/> and <M x="(y^\star)^\top (z^+ - z^\star) \le 0"/>. The last is <M x="(y^+ - y)^\top (z^+ - z) \ge 0"/> for the same reason, since z and y also come from a
                    projection from the second iteration on. Dropping both leaves
                </p></>} ko={<><p>
                    <b>두 항의 부호.</b> 곱을 전개하면 항이 네 개이다. 첫 항은 <M x="(z^+ - z^\star)^\top (y^+ - y^\star) \ge 0"/>이다. <M x="(y^+)^\top (z^\star - z^+) \le 0"/>과 <M x="(y^\star)^\top (z^+ - z^\star) \le 0"/>을 더하면 얻는다. 마지막 항도 같은 이유로 <M x="(y^+ - y)^\top (z^+ - z) \ge 0"/>이다. 둘째
                    iteration부터는 z와 y도 projection에서 나온 값이기 때문이다. 두 항을 빼면 다음이 남는다.
                </p></>}/>
                <Equation x="\tfrac1\rho (y^+ - y)^\top (y^+ - y^\star) + \rho\, (z^+ - z)^\top (z^+ - z^\star) \le 0" terms={[
                    ["y^+ - y, z^+ - z", t("changes in one iteration", "한 iteration의 변화량")], ["y^\\star, z^\\star", t("solution", "해")], ["\\rho", t("penalty parameter", "penalty parameter")],
                ]}/>
                <T en={<p>
                    The identity <M x="2(a - b)^\top (a - c) = \lVert a - b \rVert^2 + \lVert a - c \rVert^2 - \lVert b - c \rVert^2"/>, applied to both products, turns this into the inequality of the theorem.
                    <br/><b>Limit.</b> Summing the inequality shows that the changes of z and y tend to zero. The primal residual is <M x="Cx^+ - z^+ = (y^+ - y)/\rho"/> and the dual residual is <M x="Px^+ + q + C^\top y^+ = -\rho C^\top (z^+ - z)"/>, so both vanish. V is bounded, hence z, y and x have a cluster point, and by continuity it satisfies the KKT
                    conditions. Taking this point as the solution in V, V tends to zero along a subsequence and never increases, so the whole sequence converges. ∎
                </p>} ko={<p>
                    두 곱에 항등식 <M x="2(a - b)^\top (a - c) = \lVert a - b \rVert^2 + \lVert a - c \rVert^2 - \lVert b - c \rVert^2"/>을 적용하면 정리의 부등식이 된다.
                    <br/><b>극한.</b> 부등식을 모두 더하면 z와 y의 변화량이 0으로 수렴함을 알 수 있다. Primal residual은 <M x="Cx^+ - z^+ = (y^+ - y)/\rho"/>이고 dual residual은 <M x="Px^+ + q + C^\top y^+ = -\rho C^\top (z^+ - z)"/>이므로 둘 다 0으로 수렴한다. V가 유계이므로 z, y, x는 cluster point를 가지며, 연속성에 의해
                    이 점은 KKT condition을 만족한다. 이 점을 V의 해로 두면 V는 어떤 부분 수열에서 0으로 수렴하고 증가하지 않으므로 전체 수열이 수렴한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                In contrast to a <Link to={to("/algo/descent")}>gradient method</Link>, no step size has to be small enough. The theorem gives no rate, however. For a scalar cost ½px² and one bound the rate can be computed. If the bound is active, z is constant and the error of y is multiplied by 1/(1 + ρ/p), as for the augmented Lagrangian. If the bound is inactive, y = 0 and z = x, and the
                error of x is multiplied by ρ/(p + ρ). A large ρ is favorable for active constraints and a small ρ for inactive ones. The value ρ = p balances the two with a factor of 1/2.
            </p>} ko={<p>
                <Link to={to("/algo/descent")}>Gradient method</Link>와 달리 step size를 충분히 작게 잡을 필요가 없다. 다만 이 정리만으로는 rate를 알 수 없다. 비용이 ½px²이고 제약이 하나인 스칼라 문제에서는 rate를 직접 구할 수 있다. 제약이 active이면 z가 일정하고 y의 오차가 augmented Lagrangian method처럼 1/(1 + ρ/p)배가 된다. 제약이
                inactive이면 y = 0, z = x이고 x의 오차가 ρ/(p + ρ)배가 된다. 즉 active constraint에는 큰 ρ가, inactive constraint에는 작은 ρ가 유리하며, ρ = p이면 둘 다 1/2이 된다.
            </p>}/>

            <h2>{t("The Iteration of OSQP", "OSQP의 iteration")}</h2>
            <T en={<p>
                With many variables and rows no single ρ suits all of them. OSQP (Stellato et al., 2020) modifies the basic iteration in five places.
            </p>} ko={<p>변수와 행이 많으면 하나의 ρ가 모든 행에 알맞을 수 없다. OSQP(Stellato et al., 2020)는 기본 iteration을 다섯 가지로 수정한다.</p>}/>
            <T en={<p>
                <b>Regularization.</b> The term <M x="\tfrac{\sigma}{2}\lVert x - x_k \rVert^2"/> with a small σ is added to the first minimization, so the matrix is positive definite for every P and C. <b>Penalty per row.</b> R = diag(ρᵢ) replaces ρ. Equations are always active and receive ρᵢ = 10³ρ. <b>Relaxation.</b> With α between 0 and 2, Cx⁺ is replaced by
                αCx⁺ + (1 − α)z in the last two steps. Values between 1.5 and 1.8 often save iterations (Eckstein and Bertsekas, 1992, Boyd et al., 2011). The iteration becomes
            </p>} ko={<p>
                <b>Regularization.</b> 첫째 최소화에 작은 σ를 곱한 <M x="\tfrac{\sigma}{2}\lVert x - x_k \rVert^2"/>을 더한다. 그러면 모든 P와 C에서 행렬이 positive definite이다. <b>행마다 다른 penalty.</b> ρ 대신 R = diag(ρᵢ)를 쓴다. 등식은 항상 active이므로 ρᵢ = 10³ρ로 둔다. <b>Relaxation.</b> 0과 2 사이의 α를 정하고 뒤의 두 단계에서 Cx⁺를
                αCx⁺ + (1 − α)z로 바꾼다. α가 1.5와 1.8 사이이면 iteration 수가 줄어드는 경우가 많다(Eckstein and Bertsekas, 1992, Boyd et al., 2011). 이때 iteration은 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} (P + \sigma I + C^\top R C)\, \tilde x &= \sigma x - q + C^\top (R z - y), \qquad \tilde z = C \tilde x \\ x^+ &= \alpha \tilde x + (1 - \alpha) x \\ z^+ &= \Pi\big( \alpha \tilde z + (1 - \alpha) z + R^{-1} y \big) \\ y^+ &= y + R \big( \alpha \tilde z + (1 - \alpha) z - z^+ \big) \end{aligned}" terms={[
                ["\\tilde x, \\tilde z", t("new terms: solution of the linear system and its product with C", "새로 추가된 항. 연립 방정식의 해와 그 해에 C를 곱한 값")], ["\\sigma", t("new term: regularization, 10⁻⁶", "새로 추가된 항. regularization. 10⁻⁶")], ["R", t("new term: diagonal matrix of the penalties ρᵢ", "새로 추가된 항. penalty ρᵢ의 대각 행렬")],
                ["\\alpha", t("new term: relaxation parameter, 1.6", "새로 추가된 항. relaxation parameter. 1.6")], ["\\Pi, P, q, C", t("projection and data of the problem", "projection과 문제의 데이터")],
            ]}/>
            <T en={<p>
                For sparse problems OSQP does not form <M x="C^\top R C"/>. It factorizes the equivalent <Link to={to("/algo/kkt-systems")}>quasi-definite KKT matrix</Link> with the blocks P + σI, C and −R⁻¹, which keeps the zeros of C.
            </p>} ko={<p>
                Sparse한 문제에서 OSQP는 <M x="C^\top R C"/>를 만들지 않는다. 대신 블록 P + σI, C, −R⁻¹로 이루어진 <Link to={to("/algo/kkt-systems")}>quasi-definite KKT matrix</Link>를 분해한다. 두 방법의 해는 같고, 이렇게 하면 C의 0이 유지된다.
            </p>}/>
            <T en={<p>
                <b>Scaling.</b> The scalar analysis shows that the rate depends on ρ relative to the cost. Rows with different units therefore need different ρᵢ. Instead, the problem is transformed with diagonal matrices D and E to DPD, Dq and ECD. The equilibration of Ruiz divides, in every pass, each row and column of the KKT matrix by the square root of its largest entry, until all
                of them are close to 1. <b>Adaptive penalty.</b> The primal residual is (y⁺ − y)/ρ and the dual residual is −ρCᵀ(z⁺ − z), so a larger ρ reduces the first and enlarges the second. ρ is adjusted to balance the relative residuals:
            </p>} ko={<p>
                <b>Scaling.</b> 위의 스칼라 분석에서 rate는 비용에 대한 ρ의 상대적인 크기에 따라 정해진다. 따라서 단위가 다른 행에는 다른 ρᵢ가 필요하다. 행마다 ρᵢ를 정하는 대신 대각 행렬 D와 E로 문제를 DPD, Dq, ECD로 변환한다. Ruiz의 equilibration에서는 KKT matrix의 각 행과 열을 가장 큰 성분의 제곱근으로 나누는 과정을 모두 1에 가까워질 때까지
                반복한다. <b>Penalty의 조정.</b> Primal residual은 (y⁺ − y)/ρ이고 dual residual은 −ρCᵀ(z⁺ − z)이므로, ρ가 커지면 앞의 것은 줄고 뒤의 것은 커진다. 두 residual의 상대적인 크기가 비슷해지도록 ρ를 조정한다.
            </p>}/>
            <Equation x="\begin{gathered} r_p = \lVert Cx - z \rVert_\infty, \qquad r_d = \lVert Px + q + C^\top y \rVert_\infty, \\ \rho^+ = \rho \sqrt{ \frac{ r_p / \max(\lVert Cx \rVert_\infty, \lVert z \rVert_\infty) }{ r_d / \max(\lVert Px \rVert_\infty, \lVert C^\top y \rVert_\infty, \lVert q \rVert_\infty) } } \end{gathered}" terms={[
                ["r_p, r_d", t("new terms: primal and dual residual in the original units", "새로 추가된 항. 원래 단위로 나타낸 primal residual과 dual residual")], ["\\rho^+", t("new penalty parameter", "새 penalty parameter")], ["P, q, C, x, y, z", t("data and iterate", "문제의 데이터와 iterate")],
            ]}/>
            <T en={<p>
                A new ρ requires a new factorization, so it is changed only if it differs by a factor of 5 or more. The iteration stops when both residuals fall below ε times 1 plus the denominators above.
            </p>} ko={<p>
                ρ를 바꾸면 행렬을 다시 분해해야 하므로 5배 이상 달라질 때만 바꾼다. 두 residual이 각각 ε × (1 + 위 식의 분모)보다 작아지면 반복을 멈춘다.
            </p>}/>

            <h2>{t("Infeasibility Detection", "Infeasible problem의 판정")}</h2>
            <Theorem title={t("certificates", "certificate")}>
                <T en={<p>
                    If a vector w satisfies the first line below, no x satisfies the constraints. If the constraints are feasible and a vector d satisfies the second and third lines, the cost is unbounded below.
                </p>} ko={<p>
                    벡터 w가 아래의 첫째 줄을 만족하면 제약을 만족하는 x가 없다. 제약이 feasible이고 벡터 d가 둘째와 셋째 줄을 만족하면 비용은 아래로 유계가 아니다.
                </p>}/>
                <Equation x="\begin{gathered} C^\top w = 0, \qquad \textstyle\sum_{w_i > 0} h_i w_i + \sum_{w_i < 0} \ell_i w_i < 0 \\ P d = 0, \qquad q^\top d < 0, \\ (Cd)_i \le 0 \text{ if } h_i < \infty, \qquad (Cd)_i \ge 0 \text{ if } \ell_i > -\infty \end{gathered}" terms={[
                    ["w", t("new term: certificate of primal infeasibility, m entries", "새로 추가된 항. primal infeasibility의 certificate. 성분은 m개이다")], ["d", t("new term: certificate of dual infeasibility, n entries", "새로 추가된 항. dual infeasibility의 certificate. 성분은 n개이다")],
                    ["\\ell, h", t("bounds", "하한과 상한")], ["P, q, C", t("data of the problem", "문제의 데이터")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    If x were feasible, then <M x="0 = w^\top C x = \sum_i w_i (Cx)_i"/>. Each term is at most <M x="h_i w_i"/> for a positive and <M x="\ell_i w_i"/> for a negative <M x="w_i"/>, so the sum would be negative, a contradiction. For the second claim take a feasible x. Then x + td satisfies all bounds for t ≥ 0, and its cost is the cost
                    of x plus <M x="t\, q^\top d"/>, because Pd = 0. This tends to −∞. ∎
                </p>} ko={<p>
                    x가 feasible이면 <M x="0 = w^\top C x = \sum_i w_i (Cx)_i"/>이다. 각 항은 <M x="w_i"/>가 양수이면 <M x="h_i w_i"/> 이하이고 음수이면 <M x="\ell_i w_i"/> 이하이므로 합이 음수가 되어 모순이다. 둘째 주장에서는 feasible인 x를 하나 고른다. 모든 t ≥ 0에서 x + td는 상한과 하한을 만족하고, Pd = 0이므로 비용은 x의 비용에{" "}
                    <M x="t\, q^\top d"/>를 더한 값이다. 이는 −∞로 간다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For an infeasible problem the iterates diverge, but their differences converge, and the limits of <M x="y^+ - y"/> and <M x="x^+ - x"/> are such certificates (Banjac et al., 2019). The solver tests the conditions for the last difference with a relative tolerance. In the smallest example, minimize ½x² subject to x ≤ 0 and x ≥ 1 with ρ = 1, x tends to 1/2 and
                the multipliers change by (0.5556, −0.4444) in the third, (0.5007, −0.4993) in the seventh iteration. The limit w = (1/2, −1/2) satisfies w₁ + w₂ = 0 and 0 · ½ − 1 · ½ &lt; 0.
            </p>} ko={<p>
                Infeasible problem에서 iterate는 발산하지만 연속한 두 iterate의 차이는 수렴하며, <M x="y^+ - y"/>와 <M x="x^+ - x"/>의 극한이 이런 certificate이다(Banjac et al., 2019). Solver는 마지막 차이가 조건을 만족하는지 상대 허용 오차로 검사한다. 가장 작은 예로 x ≤ 0이고 x ≥ 1일 때 ½x²을 최소화하는 문제를 ρ = 1로 풀면 x는 1/2로 수렴한다.
                Multiplier의 변화량은 셋째 iteration에서 (0.5556, −0.4444), 일곱째에서 (0.5007, −0.4993)이다. 극한 w = (1/2, −1/2)은 w₁ + w₂ = 0과 0 · ½ − 1 · ½ &lt; 0을 만족한다.
            </p>}/>

            <Algorithm code={`def admm(P, q, C, l, h, x, y, rho):
    P, q, C, l, h, D, E = equilibrate(P, q, C, l, h)     # 1
    z = clip(C x, l, h)
    factorize P + sigma I + C' R C                       # 2
    repeat:
        solve for xt                                     # 3
        x, z, y = relaxed steps with alpha
        if residuals in the original units are small: return x, y
        every 10 iterations:
            if y - y_old or x - x_old is a certificate: return infeasible
            if the balanced rho differs by a factor of 5:  # 4
                change rho, factorize again`} steps={[
                {en: "Ten passes of the equilibration. The cost is also multiplied by a factor so that its entries are about 1.", ko: "Equilibration을 열 번 반복한다. 비용에도 수를 곱해 성분의 크기를 1 정도로 맞춘다."},
                {en: "O(n³/3) for a dense matrix. For a fixed ρ this factorization can be computed before the controller runs.", ko: "Dense matrix이면 O(n³/3)이다. ρ를 바꾸지 않는다면 제어기를 실행하기 전에 미리 분해해 둘 수 있다."},
                {en: "Two triangular solves and two products, O(n² + mn) in the dense case. No division by a small number and no line search occurs.", ko: "삼각 행렬의 연립 방정식 두 개와 행렬 곱 두 번으로, dense matrix이면 O(n² + mn)이다. 작은 수로 나누거나 line search를 하는 단계가 없다."},
                {en: "Convergence is guaranteed only if ρ changes finitely often, so practical implementations limit the number of changes.", ko: "ρ를 유한한 횟수만 바꿀 때 수렴이 보장되므로, 실제 구현에서는 바꾸는 횟수를 제한한다."},
            ]}/>

            <h2>{t("Demo", "데모")}</h2>
            <T en={<p>
                The problem is the QP of the cart-pole <Link to={to("/algo/mpc")}>MPC</Link> with N = 15 and hard limits on position and force: 15 variables and 60 rows. It is posed in two sets of variables. In the first the unknowns are the inputs u. In the second they are the deviations <M x="v_k = u_k + K x_k"/> from the{" "}
                <Link to={to("/algo/lqr")}>LQR</Link> input along the prediction. Since the terminal cost is that of the LQR, completing the square at every stage leaves the cost <M x="\tfrac12 \sum_k v_k^\top (R + B^\top P B) v_k"/> plus a constant. Its condition number is 1, compared with 2923 for u.
            </p>} ko={<p>
                N = 15인 cart-pole <Link to={to("/algo/mpc")}>MPC</Link>의 QP에 위치와 힘의 hard limit를 둔 문제로, 변수는 15개이고 행은 60개이다. 변수를 두 가지로 잡는다. 하나는 입력 u이고, 다른 하나는 예측한 상태에서 계산한 <Link to={to("/algo/lqr")}>LQR</Link> 입력과의 차이 <M x="v_k = u_k + K x_k"/>이다. Terminal cost가 LQR의 비용과 같으므로
                stage마다 완전제곱식으로 정리하면 비용은 상수를 빼고 <M x="\tfrac12 \sum_k v_k^\top (R + B^\top P B) v_k"/>가 된다. Condition number는 1이고, u를 쓰면 2923이다.
            </p>}/>
            <DemoBoundary><SplitLab/></DemoBoundary>
            <T en={<p>
                At the default angle of 0.2 rad ADMM needs 191 iterations and the interior-point method 10. The dual residual does not decrease monotonically. With adaptation the number of iterations lies between 111 and 461 for first values of ρ between 10⁻⁴ and 10⁴ in steps of a factor √10. Without adaptation it is 781 for ρ = 0.1, and
                1000 iterations are not sufficient for 10⁻⁴ and 10⁴. They are not sufficient without scaling either.
            </p>} ko={<p>
                기본값인 0.2 rad에서 ADMM은 191번, interior-point method는 10번 반복한다. ADMM의 dual residual은 단조롭게 줄지 않는다. ρ를 자동으로 조정하면, 첫 ρ를 10⁻⁴과 10⁴ 사이에서 √10배 간격으로 바꿀 때 iteration 수가 111과 461 사이이다. 조정하지 않으면 ρ = 0.1일 때 781번이고, 10⁻⁴이나 10⁴이면 한도인 1000번 안에 끝나지 않는다. Scaling을 끈 경우에도 1000번 안에
                끝나지 않는다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 2. Iterations for the start p = 0.3 m at rest, ε = 10⁻⁴, first ρ = 0.1, α = 1.6, at most 4000", "표 2. p = 0.3 m에서 정지 상태로 시작할 때의 iteration 수. ε = 10⁻⁴, 첫 ρ = 0.1, α = 1.6, 최대 4000번")}</caption>
                <thead><tr><th>{t("angle (rad)", "각도(rad)")}</th><th>{t("interior point", "interior point")}</th><th>{t("ADMM in u", "ADMM, 변수 u")}</th><th>{t("ADMM in v", "ADMM, 변수 v")}</th><th>{t("v, no scaling", "v, scaling 없음")}</th><th>v, α = 1</th><th>{t("v, fixed ρ", "v, ρ 고정")}</th></tr></thead>
                <tbody>
                    <tr><td>0.10</td><td>6</td><td>28</td><td>1</td><td>1</td><td>1</td><td>1</td></tr><tr><td>0.15</td><td>6</td><td>85</td><td>46</td><td>21</td><td>76</td><td>46</td></tr>
                    <tr><td>0.20</td><td>10</td><td>116</td><td>191</td><td>&gt; 4000</td><td>308</td><td>781</td></tr><tr><td>0.24</td><td>13</td><td>271</td><td>351</td><td>&gt; 4000</td><td>1061</td><td>&gt; 4000</td></tr>
                </tbody>
            </table>
            <T en={<p>
                At 0.1 rad no constraint is active and v = 0 is the solution, which ADMM finds at once in v. When many constraints are active the rows of C dominate, and the well-conditioned cost no longer reduces the number of iterations. It still improves the result: the residuals bound the error of the solution better if the cost is well conditioned.
            </p>} ko={<p>
                0.1 rad에서는 active constraint가 없고 해가 v = 0이므로 변수 v를 쓰면 한 번에 끝난다. Active constraint가 많으면 C의 영향이 커져서 비용의 condition number가 작아도 iteration 수가 줄지 않는다. 그래도 해의 정확도는 좋아진다. 비용의 condition number가 작을수록 같은 residual에서 해의 오차가 작기 때문이다.
            </p>}/>
            <table>
                <caption>{t("Table 3. Accuracy for the angle 0.2 rad: iterations and largest error of the inputs", "표 3. 0.2 rad에서의 정확도: iteration 수와 입력의 최대 오차")}</caption>
                <thead><tr><th>ε</th><th>{t("u: iterations", "u: iteration")}</th><th>{t("u: error (N)", "u: 오차(N)")}</th><th>{t("v: iterations", "v: iteration")}</th><th>{t("v: error (N)", "v: 오차(N)")}</th></tr></thead>
                <tbody>
                    <tr><td>10⁻²</td><td>43</td><td>0.91</td><td>76</td><td>0.19</td></tr><tr><td>10⁻³</td><td>57</td><td>0.46</td><td>111</td><td>0.066</td></tr><tr><td>10⁻⁴</td><td>116</td><td>0.16</td><td>191</td><td>0.020</td></tr>
                    <tr><td>10⁻⁵</td><td>165</td><td>0.052</td><td>375</td><td>9.8 × 10⁻⁴</td></tr><tr><td>10⁻⁶</td><td>369</td><td>0.011</td><td>490</td><td>9.6 × 10⁻⁵</td></tr>
                </tbody>
            </table>
            <table>
                <caption>{t("Table 4. MPC on the nonlinear cart-pole for 2 s (40 samples) from 0.3 m and 0.2 rad, variables v", "표 4. 0.3 m, 0.2 rad에서 시작해 nonlinear cart-pole에서 2 s(sampling instant 40번) 동안 실행한 MPC. 변수 v")}</caption>
                <thead><tr><th>ε</th><th>{t("start of ADMM", "ADMM의 시작점")}</th><th>{t("iterations, total", "iteration의 합")}</th><th>{t("first sample", "첫 sampling instant")}</th><th>{t("largest later value", "그 뒤의 최댓값")}</th><th>{t("largest |p| (m)", "|p|의 최댓값(m)")}</th></tr></thead>
                <tbody>
                    <tr><td>10⁻³</td><td>cold start</td><td>381</td><td>111</td><td>75</td><td>0.6007</td></tr><tr><td>10⁻³</td><td>warm start</td><td>259</td><td>111</td><td>49</td><td>0.6002</td></tr>
                    <tr><td>10⁻⁴</td><td>cold start</td><td>1501</td><td>191</td><td>263</td><td>0.6003</td></tr><tr><td>10⁻⁴</td><td>warm start</td><td>481</td><td>191</td><td>93</td><td>0.6000</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For the warm start the sequences of the last solution are shifted by one sample. This saves two thirds of the iterations at ε = 10⁻⁴. The first problem has no predecessor and remains expensive. For the state (0.55 m, 0.1 rad, 1.2 m/s, 0) the limits cannot be satisfied. ADMM returns a certificate after 360 iterations in v and after 90 in u, while the
                interior-point implementation of this site reports only that it has not converged.
            </p>} ko={<p>
                Warm start에서는 이전 해의 sequence를 sampling 한 번만큼 당겨서 시작점으로 쓴다. ε = 10⁻⁴이면 iteration이 약 2/3 줄어든다. 첫 문제에는 이전 해가 없으므로 계산량이 그대로이다. 상태 (0.55 m, 0.1 rad, 1.2 m/s, 0)에서는 hard limit를 만족할 수 없다. 이때 ADMM은 변수 v로는 360번, u로는 90번 만에 certificate를 찾는다. 이 사이트의
                interior-point method 구현은 수렴하지 않았다는 것만 알려 준다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Accuracy.</b> The rate is linear and depends on the data. A small residual does not imply a small error if the cost is ill-conditioned (Table 3). OSQP can add a final step that solves the KKT system for the detected active constraints. It is not implemented here.</li>
                <li><b>Constraint violation.</b> z satisfies the bounds, but Cx differs from z by the primal residual. An input that is applied to an actuator has to be saturated.</li>
                <li><b>Tuning.</b> ρ, the scaling and the formulation change the number of iterations by more than a factor of ten in Table 2. The largest number over all states, which determines the sampling period, is known only from experiments.</li>
                <li><b>Changing matrices.</b> If P or C changes at every sample, as in <Link to={to("/algo/sqp")}>sequential quadratic programming</Link>, the factorization has to be repeated and part of the advantage is lost.</li>
                <li><b>Nonconvex problems.</b> The proof uses the convexity of the cost and of the bounds. For nonconvex sets the same iteration is a heuristic without a guarantee.</li>
            </ul>} ko={<ul>
                <li><b>정확도.</b> 수렴은 linear rate이고 문제의 데이터에 따라 달라진다. 비용이 ill-conditioned이면 residual이 작아도 해의 오차가 클 수 있다(표 3). OSQP에는 찾아낸 active constraint로 KKT system을 한 번 풀어 정확도를 높이는 단계가 있으나 여기서는 구현하지 않았다.</li>
                <li><b>제약의 위반.</b> z는 상한과 하한을 만족하지만 Cx는 z와 primal residual만큼 다르다. Actuator에 보내는 입력은 따로 saturation해야 한다.</li>
                <li><b>Parameter의 조정.</b> 표 2에서 ρ, scaling, 변수의 선택에 따라 iteration 수가 열 배 넘게 달라진다. Sampling period를 정하려면 모든 상태에서의 최대 iteration 수를 알아야 하지만, 이 값은 실험으로만 구할 수 있다.</li>
                <li><b>변하는 행렬.</b> <Link to={to("/algo/sqp")}>Sequential quadratic programming</Link>처럼 P나 C가 매번 바뀌면 행렬을 다시 분해해야 하므로 장점이 줄어든다.</li>
                <li><b>Convex가 아닌 문제.</b> 증명에서 비용과 제약 집합의 convexity를 썼다. 제약 집합이 convex가 아니어도 같은 iteration을 실행할 수는 있지만 수렴이 보장되지 않는 heuristic이다.</li>
            </ul>}/>

            <h2>{t("Implementation", "구현")}</h2>
            <Source files={[{path: "python/copt/convex/admm.py", code: python}, {path: "python/copt/control/limits.py", code: limits}, {path: "document/src/engine/admm.ts", code: typescript}]}/>
            <References works={["osqp", "admm", "eckstein", "banjac", "ruiz", "proximal"]}/>
        </>
    )
}

export default Admm
