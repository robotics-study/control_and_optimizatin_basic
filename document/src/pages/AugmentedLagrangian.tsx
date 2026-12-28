import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import MultiplierLab from "../views/MultiplierLab"
import python from "../../../python/copt/convex/augmented.py?raw"
import typescript from "../engine/augmented.ts?raw"

const AugmentedLagrangian = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                <Link to={to("/algo/interior-point")}>Interior-point methods</Link> keep every iterate strictly inside the inequalities and solve a new linear system in every iteration. The methods of this page replace the constraints by terms in the cost and leave an unconstrained problem, to which{" "}
                <Link to={to("/algo/descent")}>Newton&apos;s method</Link> or a method for <Link to={to("/algo/nonlinear-least-squares")}>nonlinear least squares</Link> applies directly. A quadratic penalty alone satisfies the constraints only in the limit of an infinite weight, which makes the problem ill-conditioned. The augmented
                Lagrangian adds an estimate of the multipliers and converges with a finite weight. The analysis below gives the exact rate for quadratic programs, and the next page derives <Link to={to("/algo/admm")}>ADMM</Link> from the same function.
            </p>} ko={<p>
                <Link to={to("/algo/interior-point")}>Interior-point method</Link>의 iterate는 항상 부등식 제약의 내부에 있으며, iteration마다 새로운 연립 방정식을 푼다. 이 페이지의 방법은 제약을 비용의 항으로 바꾼다. 제약이 없는 문제가 되므로 <Link to={to("/algo/descent")}>Newton&apos;s method</Link>나{" "}
                <Link to={to("/algo/nonlinear-least-squares")}>nonlinear least squares</Link> 방법을 그대로 적용할 수 있다. Quadratic penalty만 쓰면 가중치가 무한대로 가는 극한에서만 제약을 만족하고, 그 과정에서 문제가 ill-conditioned가 된다. Augmented Lagrangian method는 multiplier의 추정값을 함께 써서 유한한
                가중치로도 수렴한다. Quadratic program에서 convergence rate를 정확히 구하며, 다음 페이지에서는 같은 함수에서 <Link to={to("/algo/admm")}>ADMM</Link>을 유도한다.
            </p>}/>

            <h2>Quadratic Penalty Method</h2>
            <T en={<p>Given are a smooth cost f and p equations c(x) = 0. Inequalities follow in a later section. The quadratic penalty method minimizes, for an increasing sequence of weights ρ, the function</p>}
               ko={<p>매끄러운 비용 f와 등식 c(x) = 0이 p개 주어진다. 부등식은 뒤에서 다룬다. Quadratic penalty method는 가중치 ρ를 늘려 가면서 다음 함수를 최소화한다.</p>}/>
            <Equation x="Q_\rho(x) = f(x) + \frac{\rho}{2} \lVert c(x) \rVert^2, \qquad \nabla Q_\rho = \nabla f(x) + \nabla c(x)^\top \big( \rho\, c(x) \big)" terms={[
                ["f", t("cost", "비용")], ["c(x)", t("p constraint functions, zero at a feasible point", "제약 함수 p개. Feasible point에서 0이다")], ["\\rho", t("new term: weight of the penalty, ρ > 0", "새로 추가된 항. penalty의 가중치. ρ > 0")],
                ["\\nabla c", t("p × n Jacobian of the constraints", "제약의 p × n Jacobian")],
            ]}/>
            <T en={<p>
                At the solution of the constrained problem <M x="\nabla f + \nabla c^\top \lambda^\star = 0"/>. Comparing this with <M x="\nabla Q_\rho = 0"/> shows that the minimizer <M x="x_\rho"/> supplies the estimate <M x="\rho\, c(x_\rho) \approx \lambda^\star"/>. Two conclusions follow. The violation is about{" "}
                <M x="\lambda^\star / \rho"/>, so it vanishes only as ρ → ∞ unless the constraint has no effect. And the error of the estimate can be computed, which the theorem below does for quadratic programs.
            </p>} ko={<p>
                제약이 있는 문제의 해에서는 <M x="\nabla f + \nabla c^\top \lambda^\star = 0"/>이다. 이를 <M x="\nabla Q_\rho = 0"/>과 비교하면 최소점 <M x="x_\rho"/>에서 <M x="\rho\, c(x_\rho) \approx \lambda^\star"/>라는 추정값을 얻는다. 따라서 제약의 위반량은 약 <M x="\lambda^\star / \rho"/>이며,
                제약이 해에 영향을 주는 한 ρ → ∞일 때만 0이 된다. 추정값의 오차도 계산할 수 있다. Quadratic program에서의 오차를 아래 정리에서 구한다.
            </p>}/>
            <Example title={t("fingertip against one wall", "벽 하나를 누르는 손끝")}>
                <T en={<p>
                    A spring of stiffness k = 200 N/m pulls a fingertip towards the target 0.9 m, and a wall limits it to y ≤ 0.6 m. With the wall as an equation, <M x="Q_\rho = \tfrac{k}{2}(y - 0.9)^2 + \tfrac{\rho}{2}(y - 0.6)^2"/>. Setting the derivative to zero gives
                </p>} ko={<p>
                    Stiffness가 k = 200 N/m인 스프링이 손끝을 목표 0.9 m로 당기고, 벽 때문에 y ≤ 0.6 m이다. 벽을 등식으로 두면 <M x="Q_\rho = \tfrac{k}{2}(y - 0.9)^2 + \tfrac{\rho}{2}(y - 0.6)^2"/>이다. 도함수를 0으로 두면 다음을 얻는다.
                </p>}/>
                <Equation x="y_\rho - 0.6 = \frac{0.3\,k}{k + \rho}, \qquad \rho\,(y_\rho - 0.6) = 60 \, \frac{\rho}{k + \rho} \text{ N}" terms={[
                    ["y_\\rho", t("minimizer of the penalty function in m", "penalty function의 최소점(m)")], ["k", t("stiffness of the spring", "스프링의 stiffness")], ["\\rho", t("weight, here in N/m like a stiffness", "가중치. 여기서는 stiffness처럼 단위가 N/m이다")],
                ]}/>
                <T en={<p>
                    The penalty acts like a wall of stiffness ρ. For ρ = 200 N/m the finger penetrates by 150 mm and the force is 30 N instead of 60 N. For ρ = 2000 N/m the values are 27.3 mm and 54.5 N, and a penetration of 0.03 mm requires ρ = 2 × 10⁶ N/m.
                </p>} ko={<p>
                    Penalty는 stiffness가 ρ인 벽과 같은 역할을 한다. ρ = 200 N/m이면 손끝이 벽을 150 mm 파고들고 힘은 60 N이 아니라 30 N이다. ρ = 2000 N/m이면 27.3 mm와 54.5 N이며, 0.03 mm로 줄이려면 ρ = 2 × 10⁶ N/m이어야 한다.
                </p>}/>
            </Example>
            <Theorem title={t("ill-conditioning", "ill-conditioning")}>
                <T en={<p>
                    Let H be symmetric and let C be a p × n matrix of rank p with 0 &lt; p &lt; n. If H + ρCᵀC is positive definite for large ρ, its condition number grows at least in proportion to ρ.
                </p>} ko={<p>
                    H가 대칭이고 C는 rank가 p인 p × n 행렬이며 0 &lt; p &lt; n이라고 하자. 충분히 큰 ρ에서 H + ρCᵀC가 positive definite이면, condition number는 적어도 ρ에 비례하여 커진다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    For a unit vector v with Cv = 0 the quadratic form equals <M x="v^\top H v \le \lVert H \rVert"/>, so the smallest eigenvalue is at most ‖H‖ for every ρ. For the first right singular vector of C it is at least <M x="\rho \sigma_1(C)^2 - \lVert H \rVert"/>, which bounds the largest eigenvalue from below. The ratio is
                    at least <M x="\rho \sigma_1(C)^2 / \lVert H \rVert - 1"/>. ∎
                </p>} ko={<p>
                    Cv = 0인 단위 벡터 v에서 quadratic form의 값은 <M x="v^\top H v \le \lVert H \rVert"/>이다. 따라서 가장 작은 eigenvalue는 ρ와 관계없이 ‖H‖ 이하이다. C의 첫째 right singular vector에서는 값이 <M x="\rho \sigma_1(C)^2 - \lVert H \rVert"/> 이상이므로 가장 큰 eigenvalue도 이 값 이상이다. 두 값의 비는{" "}
                    <M x="\rho \sigma_1(C)^2 / \lVert H \rVert - 1"/> 이상이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Gradient methods need a number of iterations proportional to the condition number. Newton&apos;s method is less affected in exact arithmetic, but for a nonlinear c the region in which its quadratic model is accurate shrinks with 1/ρ, so each problem has to be started from the solution of the one before.
            </p>} ko={<p>
                Gradient method의 iteration 수는 condition number에 비례하여 늘어난다. Newton&apos;s method는 반올림 오차가 없다면 영향을 덜 받는다. 그러나 c가 nonlinear이면 quadratic model이 정확한 영역이 1/ρ에 비례하여 좁아지므로, 각 문제를 이전 문제의 해에서 시작해야 한다.
            </p>}/>

            <h2>Augmented Lagrangian Method</h2>
            <T en={<p>Hestenes and Powell proposed in 1969 to add the penalty to the Lagrangian instead of the cost:</p>} ko={<p>1969년에 Hestenes와 Powell은 비용이 아니라 Lagrangian에 penalty를 더하는 방법을 각각 제안했다.</p>}/>
            <Definition title="augmented Lagrangian">
                <Equation x="L_\rho(x, \lambda) = f(x) + \lambda^\top c(x) + \frac{\rho}{2} \lVert c(x) \rVert^2, \qquad \nabla_x L_\rho = \nabla f + \nabla c^\top \big( \lambda + \rho\, c(x) \big)" terms={[
                    ["L_\\rho", t("new term: augmented Lagrangian", "새로 추가된 항. augmented Lagrangian")], ["\\lambda", t("estimate of the p multipliers", "multiplier p개의 추정값")], ["\\rho", t("weight of the penalty", "penalty의 가중치")], ["f, c", t("cost and constraint functions", "비용과 제약 함수")],
                ]}/>
            </Definition>
            <T en={<p>
                Let <M x="x^+"/> minimize <M x="L_\rho(\cdot, \lambda)"/>. Then <M x="\nabla f(x^+) + \nabla c(x^+)^\top (\lambda + \rho\, c(x^+)) = 0"/>, which is the stationarity condition of the original problem with the multiplier in parentheses. This suggests the update
            </p>} ko={<p>
                <M x="x^+"/>가 <M x="L_\rho(\cdot, \lambda)"/>의 최소점이라고 하자. 그러면 <M x="\nabla f(x^+) + \nabla c(x^+)^\top (\lambda + \rho\, c(x^+)) = 0"/>이다. 이는 괄호 안의 값을 multiplier로 둔 원래 문제의 stationarity condition이다. 그래서 multiplier를 다음과 같이 갱신한다.
            </p>}/>
            <Equation x="x^+ = \arg\min_x L_\rho(x, \lambda), \qquad \lambda^+ = \lambda + \rho\, c(x^+)" terms={[
                ["x^+", t("minimizer for the current multipliers", "현재 multiplier에 대한 최소점")], ["\\lambda^+", t("new term: updated multipliers", "새로 추가된 항. 갱신한 multiplier")], ["\\rho, c", t("weight and constraint functions", "가중치와 제약 함수")],
            ]}/>
            <T en={<p>
                After the update stationarity holds exactly, and only feasibility remains to be reached. If λ = λ*, the solution of the constrained problem is a stationary point of <M x="L_\rho"/> for every ρ, so an infinite weight is no longer necessary.
            </p>} ko={<p>
                갱신한 뒤에는 stationarity가 정확히 성립하고, 남는 것은 feasibility뿐이다. λ = λ*이면 원래 문제의 해가 모든 ρ에서 <M x="L_\rho"/>의 stationary point이므로 가중치를 무한대로 보낼 필요가 없다.
            </p>}/>
            <Theorem title={t("rate for quadratic programs", "quadratic program에서의 rate")}>
                <T en={<p>Let P be positive definite, C of rank p, and let the problem be to minimize <M x="\tfrac12 x^\top P x + q^\top x"/> subject to Cx = d. The multipliers of the augmented Lagrangian method satisfy</p>}
                   ko={<p>P가 positive definite이고 C의 rank가 p이며, Cx = d에서 <M x="\tfrac12 x^\top P x + q^\top x"/>를 최소화한다고 하자. Augmented Lagrangian method의 multiplier는 다음을 만족한다.</p>}/>
                <Equation x="\lambda^+ - \lambda^\star = (I + \rho S)^{-1} (\lambda - \lambda^\star), \qquad S = C P^{-1} C^\top" terms={[
                    ["\\lambda^\\star", t("optimal multipliers", "optimal multiplier")], ["S", t("new term: p × p matrix, positive definite", "새로 추가된 항. positive definite인 p × p 행렬")], ["P, C", t("matrix of the cost and of the constraints", "비용의 행렬과 제약의 행렬")], ["\\rho", t("weight", "가중치")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    By the update, <M x="P x^+ + q + C^\top \lambda^+ = 0"/>, so <M x="C x^+ = -C P^{-1} q - S \lambda^+"/>. The optimal pair satisfies the same equation, <M x="d = -C P^{-1} q - S \lambda^\star"/>. Subtracting gives <M x="C x^+ - d = -S(\lambda^+ - \lambda^\star)"/>. The left side is{" "}
                    <M x="(\lambda^+ - \lambda)/\rho"/>. Therefore <M x="\lambda^+ - \lambda = -\rho S (\lambda^+ - \lambda^\star)"/>, which is the claim after collecting <M x="\lambda^+ - \lambda^\star"/>. ∎
                </p>} ko={<p>
                    갱신식에 의해 <M x="P x^+ + q + C^\top \lambda^+ = 0"/>이므로 <M x="C x^+ = -C P^{-1} q - S \lambda^+"/>이다. 최적해도 같은 식 <M x="d = -C P^{-1} q - S \lambda^\star"/>을 만족한다. 두 식을 빼면 <M x="C x^+ - d = -S(\lambda^+ - \lambda^\star)"/>이고, 좌변은{" "}
                    <M x="(\lambda^+ - \lambda)/\rho"/>이다. 따라서 <M x="\lambda^+ - \lambda = -\rho S (\lambda^+ - \lambda^\star)"/>이며, <M x="\lambda^+ - \lambda^\star"/>끼리 모으면 정리의 식이 된다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Along an eigenvector of S with eigenvalue s the error shrinks by the factor 1/(1 + ρs) in every round. The factor is below 1 for every ρ &gt; 0. The penalty method is the first round with λ = 0, repeated for growing ρ: its error is <M x="-(I + \rho S)^{-1} \lambda^\star"/>. Halving the error requires twice the weight
                there, and one more round with a fixed weight here. In the example with one wall S = 1/k and, for ρ = k, the factor is 1/2: the forces are 30, 45, 52.5 and 56.25 N.
            </p>} ko={<p>
                S의 eigenvalue가 s인 eigenvector 방향에서 오차는 반복마다 1/(1 + ρs)배가 된다. 이 비율은 모든 ρ &gt; 0에서 1보다 작다. Penalty method는 λ = 0에서 첫 반복만 ρ를 키우면서 다시 하는 것과 같고, 오차는 <M x="-(I + \rho S)^{-1} \lambda^\star"/>이다. 오차를 절반으로 줄이려면 penalty method에서는 가중치를
                약 두 배로 늘려야 하지만, augmented Lagrangian method에서는 같은 가중치로 반복을 더 하면 된다. 벽이 하나인 예제에서는 S = 1/k이고 ρ = k이면 비율이 1/2이므로 힘은 30, 45, 52.5, 56.25 N이 된다.
            </p>}/>

            <h2>{t("Inequality Constraints", "부등식 제약")}</h2>
            <T en={<p>
                An inequality <M x="g_i(x) \le 0"/> is an equation with a slack variable, <M x="g_i(x) + s_i = 0"/>, <M x="s_i \ge 0"/>. The slack variable appears in <M x="L_\rho"/> only through <M x="\lambda_i (g_i + s_i) + \tfrac{\rho}{2}(g_i + s_i)^2"/>, a parabola in <M x="s_i"/> with its vertex at{" "}
                <M x="s_i = -g_i - \lambda_i/\rho"/>. Its minimum over <M x="s_i \ge 0"/> lies at <M x="s_i = \max(0, -g_i - \lambda_i/\rho)"/>. Inserting this value removes the slack variables:
            </p>} ko={<p>
                부등식 <M x="g_i(x) \le 0"/>은 slack variable을 쓰면 등식 <M x="g_i(x) + s_i = 0"/>, <M x="s_i \ge 0"/>이 된다. Slack variable은 <M x="L_\rho"/>의 <M x="\lambda_i (g_i + s_i) + \tfrac{\rho}{2}(g_i + s_i)^2"/>에만 들어 있고, 이 식은 <M x="s_i"/>에 대한 포물선으로 꼭짓점은{" "}
                <M x="s_i = -g_i - \lambda_i/\rho"/>이다. 따라서 <M x="s_i \ge 0"/>에서의 최소점은 <M x="s_i = \max(0, -g_i - \lambda_i/\rho)"/>이다. 이 값을 대입하면 slack variable이 없어진다.
            </p>}/>
            <Equation x="\begin{gathered} L_\rho(x, \lambda) = f(x) + \frac{1}{2\rho} \sum_i \Big( \max(0, \lambda_i + \rho\, g_i(x))^2 - \lambda_i^2 \Big), \\ \lambda_i^+ = \max(0, \lambda_i + \rho\, g_i(x^+)) \end{gathered}" terms={[
                ["g_i", t("inequality constraint function", "부등식 제약 함수")], ["\\lambda_i", t("multiplier estimate, nonnegative after every update", "multiplier의 추정값. 갱신한 뒤에는 항상 음수가 아니다")], ["\\rho", t("weight", "가중치")], ["f", t("cost", "비용")],
            ]}/>
            <T en={<p>
                The function is once continuously differentiable. Its second derivative jumps where <M x="\lambda_i + \rho g_i"/> changes its sign. For a quadratic program it is piecewise quadratic and convex, so Newton&apos;s method with a line search stops after finitely many steps, exactly when the set of constraints with a positive value has
                been found. Once this set no longer changes, the theorem applies to its rows.
            </p>} ko={<p>
                이 함수는 한 번 연속적으로 미분 가능하고, 2차 도함수는 <M x="\lambda_i + \rho g_i"/>의 부호가 바뀌는 곳에서 불연속이다. Quadratic program에서는 구간마다 quadratic이고 convex이므로, line search를 쓰는 Newton&apos;s method는 이 값이 양수인 제약의 집합을 찾는 즉시 최소점에 도달한다. 이 집합이 더 바뀌지
                않으면 해당하는 행에 위의 정리가 그대로 적용된다.
            </p>}/>

            <h2>{t("The Method as an Iteration on the Dual", "Dual에서 본 방법")}</h2>
            <T en={<p>
                The page on <Link to={to("/algo/duality")}>duality</Link> maximizes the dual function d(λ) by gradient steps, <M x="\lambda^+ = \max(0, \lambda + \eta\, g(x(\lambda)))"/>, where x(λ) minimizes the ordinary Lagrangian. The update of the augmented Lagrangian looks the same with η = ρ, but evaluates g at a different point. The
                difference decides about stability.
            </p>} ko={<p>
                <Link to={to("/algo/duality")}>Duality</Link> 페이지에서는 dual function d(λ)를 gradient step <M x="\lambda^+ = \max(0, \lambda + \eta\, g(x(\lambda)))"/>으로 최대화했다. 여기서 x(λ)는 원래 Lagrangian의 최소점이다. Augmented Lagrangian method의 갱신식은 η = ρ일 때 이와 같은 모양이지만 g를 계산하는 점이 다르다. 이 차이가
                안정성을 좌우한다.
            </p>}/>
            <Theorem title="Rockafellar 1976">
                <T en={<p>For a convex problem with zero duality gap and an attained minimum <M x="x^+"/>, the new multipliers are</p>} ko={<p>Duality gap이 0인 convex 문제에서 최소점 <M x="x^+"/>가 존재하면 새 multiplier는 다음과 같다.</p>}/>
                <Equation x="\lambda^+ = \arg\max_{\mu \ge 0} \; d(\mu) - \frac{1}{2\rho} \lVert \mu - \lambda \rVert^2, \qquad \lVert \lambda^+ - \lambda^\star \rVert^2 \le \lVert \lambda - \lambda^\star \rVert^2 - \lVert \lambda^+ - \lambda \rVert^2" terms={[
                    ["d", t("dual function, concave", "dual function. Concave이다")], ["\\mu", t("candidate multipliers", "multiplier의 후보")], ["\\lambda^\\star", t("any maximizer of the dual function", "dual function의 임의의 최대점")], ["\\rho", t("weight", "가중치")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    Let <M x="\ell(x, \mu) = f(x) + \mu^\top g(x)"/>. Since <M x="x^+"/> minimizes <M x="L_\rho(\cdot, \lambda)"/> and the gradient of this function equals that of <M x="\ell(\cdot, \lambda^+)"/> at <M x="x^+"/>, the convex function <M x="\ell(\cdot, \lambda^+)"/> is minimized by <M x="x^+"/> as well. Hence <M x="d(\lambda^+) = \ell(x^+, \lambda^+)"/>, and for all μ ≥ 0{" "}
                    <M x="d(\mu) \le \ell(x^+, \mu) = d(\lambda^+) + (\mu - \lambda^+)^\top g(x^+)"/>.
                </p><p>
                    The update is the projection of <M x="\lambda + \rho g(x^+)"/> onto the nonnegative vectors, so <M x="(\mu - \lambda^+)^\top (\lambda + \rho g(x^+) - \lambda^+) \le 0"/> for μ ≥ 0. Dividing by ρ and inserting the result yields <M x="d(\mu) \le d(\lambda^+) + \tfrac1\rho (\mu - \lambda^+)^\top (\lambda^+ - \lambda)"/>. With the identity{" "}
                    <M x="2(\mu - \lambda^+)^\top(\lambda^+ - \lambda) = \lVert \mu - \lambda \rVert^2 - \lVert \mu - \lambda^+ \rVert^2 - \lVert \lambda^+ - \lambda \rVert^2"/> this states that <M x="\lambda^+"/> maximizes <M x="d(\mu) - \lVert \mu - \lambda \rVert^2 / 2\rho"/>. For μ = λ* the left side is at least{" "}
                    <M x="d(\lambda^+)"/>, so the identity is nonnegative, which is the second claim. ∎
                </p></>} ko={<><p>
                    <M x="\ell(x, \mu) = f(x) + \mu^\top g(x)"/>라고 하자. <M x="x^+"/>는 <M x="L_\rho(\cdot, \lambda)"/>의 최소점이고, <M x="x^+"/>에서 이 함수의 gradient는 <M x="\ell(\cdot, \lambda^+)"/>의 gradient와 같다. 따라서 <M x="x^+"/>는 convex function <M x="\ell(\cdot, \lambda^+)"/>의 최소점이기도 하다. 그러므로 <M x="d(\lambda^+) = \ell(x^+, \lambda^+)"/>이고, 모든 μ ≥ 0에서{" "}
                    <M x="d(\mu) \le \ell(x^+, \mu) = d(\lambda^+) + (\mu - \lambda^+)^\top g(x^+)"/>이다.
                </p><p>
                    갱신식은 <M x="\lambda + \rho g(x^+)"/>를 음수가 아닌 벡터의 집합에 projection한 것이므로, μ ≥ 0이면 <M x="(\mu - \lambda^+)^\top (\lambda + \rho g(x^+) - \lambda^+) \le 0"/>이다. ρ로 나누어 앞의 식에 대입하면 <M x="d(\mu) \le d(\lambda^+) + \tfrac1\rho (\mu - \lambda^+)^\top (\lambda^+ - \lambda)"/>이다. 항등식{" "}
                    <M x="2(\mu - \lambda^+)^\top(\lambda^+ - \lambda) = \lVert \mu - \lambda \rVert^2 - \lVert \mu - \lambda^+ \rVert^2 - \lVert \lambda^+ - \lambda \rVert^2"/>을 쓰면 <M x="\lambda^+"/>가 <M x="d(\mu) - \lVert \mu - \lambda \rVert^2 / 2\rho"/>의 최대점임을 알 수 있다. μ = λ*이면 좌변이{" "}
                    <M x="d(\lambda^+)"/> 이상이므로 항등식의 값은 음수가 아니며, 이것이 둘째 주장이다. ∎
                </p></>}/>
            </Proof>
            <T en={<p>
                Maximizing a function minus a squared distance from the current point is the proximal point algorithm. The distance to the solution never increases, whatever the value of ρ. For the quadratic program with equations, dual ascent multiplies an error along an eigenvector of S by 1 − ηs, which requires η &lt; 2/s for all
                eigenvalues, whereas the proximal iteration multiplies it by 1/(1 + ρs). The relation is that between the explicit and the implicit Euler method for the gradient flow of d.
            </p>} ko={<p>
                현재 점과의 거리의 제곱을 뺀 함수를 최대화하는 방법을 proximal point algorithm이라고 한다. ρ의 값에 관계없이 해와의 거리는 늘어나지 않는다. 등식 제약이 있는 quadratic program에서 dual ascent는 S의 eigenvector 방향의 오차를 1 − ηs배로 만들기 때문에 모든 eigenvalue에서 η &lt; 2/s이어야 하지만, proximal
                iteration은 1/(1 + ρs)배로 만든다. 이는 d의 gradient flow에 explicit Euler와 implicit Euler를 적용한 관계와 같다.
            </p>}/>

            <h2>{t("Nonconvex Problems", "Convex가 아닌 문제")}</h2>
            <T en={<p>
                For nonconvex problems the penalty has a second purpose: it makes the function to be minimized locally convex. Let H be the Hessian of the Lagrangian at a solution and C the Jacobian of the constraints. The second-order sufficient condition requires <M x="v^\top H v > 0"/> only for directions v ≠ 0 with Cv = 0, so the
                Lagrangian itself may have a saddle point there.
            </p>} ko={<p>
                Convex가 아닌 문제에서 penalty는 최소화할 함수를 해 근처에서 convex로 만드는 역할도 한다. 해에서 Lagrangian의 Hessian을 H, 제약의 Jacobian을 C라고 하자. Second-order sufficient condition은 Cv = 0인 방향 v ≠ 0에서만 <M x="v^\top H v > 0"/>을 요구하므로, 해가 Lagrangian의 saddle point일 수도 있다.
            </p>}/>
            <Theorem>
                <T en={<p>If <M x="v^\top H v > 0"/> for all v ≠ 0 with Cv = 0, there is a <M x="\bar\rho"/> such that H + ρCᵀC is positive definite for all <M x="\rho \ge \bar\rho"/>.</p>}
                   ko={<p>Cv = 0인 모든 v ≠ 0에서 <M x="v^\top H v > 0"/>이면, 모든 <M x="\rho \ge \bar\rho"/>에서 H + ρCᵀC가 positive definite인 <M x="\bar\rho"/>가 존재한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Otherwise there are unit vectors <M x="v_k"/> with <M x="v_k^\top H v_k + k \lVert C v_k \rVert^2 \le 0"/> for k = 1, 2, …. A subsequence converges to a unit vector v. Since <M x="\lVert C v_k \rVert^2 \le \lVert H \rVert / k"/>, Cv = 0. Since <M x="v_k^\top H v_k \le 0"/>, also <M x="v^\top H v \le 0"/>, a contradiction. ∎
                </p>} ko={<p>
                    그렇지 않다면 k = 1, 2, …에 대해 <M x="v_k^\top H v_k + k \lVert C v_k \rVert^2 \le 0"/>인 단위 벡터 <M x="v_k"/>가 있고, 그 부분 수열은 단위 벡터 v로 수렴한다. <M x="\lVert C v_k \rVert^2 \le \lVert H \rVert / k"/>이므로 Cv = 0이고, <M x="v_k^\top H v_k \le 0"/>이므로 <M x="v^\top H v \le 0"/>이다. 이는
                    가정에 모순이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Near such a solution the minimization over x is well defined for <M x="\rho \ge \bar\rho"/>, and to first order the errors follow the formula of the quadratic program with H in place of P. The matrix S can now have negative eigenvalues. An eigenvalue s &lt; 0 gives the factor 1/(1 + ρs), whose magnitude is below 1 only for ρ &gt; 2/|s|. A minimum weight is therefore
                required for convergence, and it is not known in advance.
            </p>} ko={<p>
                이런 해 근처에서는 <M x="\rho \ge \bar\rho"/>이면 x에 대한 최소점이 잘 정의되고, 오차는 1차 근사에서 P 대신 H를 넣은 quadratic program의 식을 따른다. 이때 S는 음수 eigenvalue를 가질 수 있다. s &lt; 0이면 비율 1/(1 + ρs)의 절댓값은 ρ &gt; 2/|s|일 때만 1보다 작다. 따라서 수렴하려면 가중치가
                어느 값보다 커야 하며, 그 값은 미리 알 수 없다.
            </p>}/>
            <Example title={t("minimize ½(x₁² − x₂²) subject to x₂ = 1", "x₂ = 1에서 ½(x₁² − x₂²)의 최소화")}>
                <T en={<p>
                    The solution is (0, 1) with λ* = 1. For ρ &gt; 1 the augmented Lagrangian is convex and has the minimizer <M x="x_1 = 0"/>, <M x="x_2 = (\rho - \lambda)/(\rho - 1)"/>. The update gives <M x="\lambda^+ - 1 = -(\lambda - 1)/(\rho - 1)"/>, in agreement with s = −1. The iteration converges only for ρ &gt; 2, although every minimization is
                    solvable for ρ &gt; 1.
                </p>} ko={<p>
                    해는 (0, 1)이고 λ* = 1이다. ρ &gt; 1이면 augmented Lagrangian은 convex이고 최소점은 <M x="x_1 = 0"/>, <M x="x_2 = (\rho - \lambda)/(\rho - 1)"/>이다. 갱신식을 쓰면 <M x="\lambda^+ - 1 = -(\lambda - 1)/(\rho - 1)"/>이며, s = −1을 넣은 비율과 일치한다. ρ &gt; 1이면 최소점을 구할 수 있지만, 반복은 ρ &gt; 2일
                    때만 수렴한다.
                </p>}/>
                <table>
                    <caption>{t("Table 1. Multiplier λ after each round, start λ = 0", "표 1. 반복마다의 multiplier λ. 시작값 λ = 0")}</caption>
                    <thead><tr><th>ρ</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead>
                    <tbody>
                        <tr><td>1.5</td><td>3</td><td>−3</td><td>9</td><td>−15</td></tr><tr><td>3</td><td>1.5</td><td>0.75</td><td>1.125</td><td>0.9375</td></tr><tr><td>11</td><td>1.1</td><td>0.99</td><td>1.001</td><td>0.9999</td></tr>
                    </tbody>
                </table>
            </Example>

            <Algorithm code={`def augmented_lagrangian(f, g, c, x, rho, growth):
    z, y = 0, 0                                      # g(x) <= 0, c(x) = 0
    repeat:
        x = minimize L_rho(., z, y), start at x      # 1
        new_z = max(0, z + rho g(x))                 # 2
        new_y = y + rho c(x)
        if violation < tolerance and |new - old| < rho tolerance: return
        z, y = new_z, new_y
        rho = growth * rho                           # 3`} steps={[
                {en: "The minimizer of the last round is the start of the next one. Only the constant term of the gradient has changed, so few Newton steps are needed: 12 steps for 11 rounds in Table 3. In practice the minimization is stopped early, with a tolerance that decreases from round to round.", ko: "이전 반복의 최소점에서 시작한다. Gradient의 상수항만 바뀌므로 Newton step이 적게 필요하다. 표 3에서는 11번 반복하는 데 12번이면 충분했다. 실제로는 최소화를 끝까지 하지 않고 반복마다 허용 오차를 줄여 간다."},
                {en: "The change of the multipliers divided by ρ is the violation of the equations. For inequalities it also measures complementary slackness.", ko: "Multiplier의 변화량을 ρ로 나눈 값은 등식의 위반량이다. 부등식에서는 complementary slackness의 오차도 함께 나타낸다."},
                {en: "With growth 1 the rate is linear. With a growth factor the rate improves from round to round, but the condition number increases. A common rule raises ρ only if the violation has not decreased by a given factor.", ko: "곱하는 수가 1이면 linear convergence이다. 1보다 크면 반복할수록 rate가 좋아지지만 condition number가 커진다. 위반량이 정해진 비율만큼 줄지 않았을 때만 ρ를 늘리는 규칙을 많이 쓴다."},
            ]}/>

            <h2>{t("Demo", "데모")}</h2>
            <T en={<p>
                The scene is that of the duality page. A spring with k = 200 N/m pulls a fingertip towards a target behind a floor, a ramp and a wall, and the multipliers are the contact forces. The penalty method and the augmented Lagrangian method use the same weights ρ. Dual ascent uses the step size ρ of the first round.
            </p>} ko={<p>
                Duality 페이지와 같은 장면이다. k = 200 N/m인 스프링이 바닥, 경사면, 벽 너머의 목표 쪽으로 손끝을 당기며, multiplier는 contact force이다. Penalty method와 augmented Lagrangian method는 같은 가중치 ρ를 쓰고, dual ascent는 첫 반복의 ρ를 step size로 쓴다.
            </p>}/>
            <DemoBoundary><MultiplierLab/></DemoBoundary>
            <T en={<p>
                With a constant weight the penalty method stays at the point of its first round, while the error of the augmented Lagrangian decreases along a straight line in the logarithmic chart. Here S has the eigenvalues 0.0026, 0.0050 and 0.0074 m/N for the three active walls. Dual ascent is stable for step sizes below 2/0.0074 = 270 N/m, and at the
                default value of 400 N/m its forces oscillate. A growth factor lets the penalty method converge too, but from the second round on its error is larger than that of the augmented Lagrangian with the same weights.
            </p>} ko={<p>
                가중치가 일정하면 penalty method는 첫 반복의 점에 머물고, augmented Lagrangian method의 오차는 log scale 그래프에서 직선으로 줄어든다. 세 벽이 모두 active일 때 S의 eigenvalue는 0.0026, 0.0050, 0.0074 m/N이다. Dual ascent는 step size가 2/0.0074 = 270 N/m보다 작을 때 안정하므로, 기본값인 400 N/m에서는 힘이
                진동한다. ρ를 반복마다 늘리면 penalty method도 수렴하지만, 둘째 반복부터 오차가 같은 가중치를 쓰는 augmented Lagrangian method보다 크다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 2. Quadratic penalty, k = 200 N/m, target (0.9, 0.9, 0.2) m, contact forces 38.79 N (ramp) and 60 N (wall)", "표 2. Quadratic penalty. k = 200 N/m, 목표 (0.9, 0.9, 0.2) m, contact force는 38.79 N(경사면)과 60 N(벽)")}</caption>
                <thead><tr><th>ρ (N/m)</th><th>{t("largest violation (mm)", "최대 위반량(mm)")}</th><th>{t("largest force error (N)", "힘의 최대 오차(N)")}</th><th>{t("condition number of the Hessian", "Hessian의 condition number")}</th></tr></thead>
                <tbody>
                    <tr><td>2 × 10²</td><td>150</td><td>30</td><td>2</td></tr><tr><td>2 × 10³</td><td>27.3</td><td>5.45</td><td>11</td></tr><tr><td>2 × 10⁴</td><td>2.97</td><td>0.594</td><td>101</td></tr>
                    <tr><td>2 × 10⁵</td><td>0.300</td><td>0.0599</td><td>1001</td></tr><tr><td>2 × 10⁶</td><td>0.0300</td><td>0.0060</td><td>10001</td></tr>
                </tbody>
            </table>
            <table>
                <caption>{t("Table 3. Augmented Lagrangian for the same problem, until the violation is below 10⁻⁹ m", "표 3. 같은 문제에서 위반량이 10⁻⁹ m보다 작아질 때까지의 augmented Lagrangian method")}</caption>
                <thead><tr><th>{t("first ρ (N/m)", "첫 ρ(N/m)")}</th><th>{t("growth", "ρ에 곱하는 수")}</th><th>{t("rounds", "반복 횟수")}</th><th>{t("Newton steps", "Newton step")}</th><th>{t("largest condition number", "condition number의 최댓값")}</th></tr></thead>
                <tbody>
                    <tr><td>200</td><td>1</td><td>29</td><td>30</td><td>2</td></tr><tr><td>1000</td><td>1</td><td>11</td><td>12</td><td>6</td></tr><tr><td>5000</td><td>1</td><td>6</td><td>8</td><td>26</td></tr><tr><td>200</td><td>10</td><td>5</td><td>6</td><td>10001</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Two walls are active for this target, so one direction is free and the condition number is 1 + ρ/k. The violation of the penalty method is 60/(k + ρ), as in the example. The augmented Lagrangian reaches 10⁻⁹ m with a condition number of 6, where the penalty method would need ρ = 6 × 10¹⁰ N/m.
            </p>} ko={<p>
                이 목표에서는 벽 두 개가 active이고 한 방향으로는 자유롭게 움직일 수 있으므로 condition number가 1 + ρ/k이다. Penalty method의 위반량은 예제와 같이 60/(k + ρ)이다. Augmented Lagrangian method는 condition number가 6인 문제만 풀어도 10⁻⁹ m에 도달하지만, penalty method로는 ρ = 6 × 10¹⁰ N/m이 필요하다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Choice of ρ.</b> A small weight gives slow convergence, and in nonconvex problems it can prevent convergence. A large weight brings back the ill-conditioning. The suitable size depends on the units of f and c, so the constraints should be scaled first.</li>
                <li><b>Infeasible problems.</b> The multipliers of contradictory constraints grow without bound. The iteration has to be stopped by a limit on their size.</li>
                <li><b>Global statements.</b> For nonconvex problems the convergence is local, and the minimization over x can end in another local minimum or, if <M x="L_\rho"/> is unbounded below, not at all.</li>
                <li><b>Accuracy.</b> The final digits are gained at a linear rate. Solvers for <Link to={to("/algo/ilqr")}>trajectory optimization</Link> such as ALTRO therefore use the method for a moderate accuracy and finish with projected Newton steps on the active constraints.</li>
                <li><b>Lost separability.</b> The term ‖c(x)‖² couples variables that are independent in f. <Link to={to("/algo/admm")}>ADMM</Link> restores the separation by minimizing over two blocks of variables in turn.</li>
            </ul>} ko={<ul>
                <li><b>ρ의 선택.</b> 가중치가 작으면 느리게 수렴하고, convex가 아닌 문제에서는 수렴하지 않을 수도 있다. 크면 다시 ill-conditioned가 된다. 알맞은 크기는 f와 c의 단위에 따라 다르므로 제약을 먼저 scaling해야 한다.</li>
                <li><b>Infeasible problem.</b> 서로 모순되는 제약의 multiplier는 한없이 커진다. Multiplier의 크기에 한도를 두어 반복을 멈춰야 한다.</li>
                <li><b>Global convergence.</b> Convex가 아닌 문제에서는 local convergence만 보장된다. x에 대한 최소화가 다른 local minimum에서 끝날 수 있고, <M x="L_\rho"/>가 아래로 유계가 아니면 최소점이 없다.</li>
                <li><b>정확도.</b> 마지막 자릿수까지 linear rate로 수렴한다. 그래서 ALTRO와 같은 <Link to={to("/algo/ilqr")}>trajectory optimization</Link> solver는 이 방법으로 적당한 정확도까지 구한 뒤 active constraint에 대한 projected Newton step으로 마무리한다.</li>
                <li><b>분리 가능성.</b> f에서 서로 독립인 변수도 ‖c(x)‖² 때문에 결합된다. <Link to={to("/algo/admm")}>ADMM</Link>은 변수를 두 묶음으로 나누어 번갈아 최소화함으로써 문제를 다시 분리한다.</li>
            </ul>}/>

            <h2>{t("Implementation", "구현")}</h2>
            <Source files={[{path: "python/copt/convex/augmented.py", code: python}, {path: "document/src/engine/augmented.ts", code: typescript}]}/>
            <References works={["multipliers", "powell", "proximal", "nocedal", "altro"]}/>
        </>
    )
}

export default AugmentedLagrangian
