import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import BarrierLab from "../views/BarrierLab"
import barrier from "../../../python/copt/convex/barrier.py?raw"
import python from "../../../python/copt/convex/qp.py?raw"
import typescript from "../engine/qp.ts?raw"

const InteriorPoint = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The KKT conditions of a problem with inequalities contain the products <M x="\lambda_i f_i(x) = 0"/>, which leave open which constraints are active. Newton's method
                cannot be applied to this choice directly, and trying all combinations takes <M x="2^m"/> cases. Interior-point methods replace the choice by a sequence of smooth
                problems, each solved by Newton steps. This page derives the barrier
                method (Boyd and Vandenberghe, 2004, chapter 11) and a primal-dual method for quadratic programs. The latter is the solver used by
                the contact force, MPC and CBF pages.
            </p>} ko={<p>
                부등식이 있는 문제의 KKT 조건에는 <M x="\lambda_i f_i(x) = 0"/>이 있으며, 어느 제약이 active인지는 정해져 있지 않다. 이 선택에 Newton's method를 바로 적용할
                수 없고, 모든 조합을 시도하면 <M x="2^m"/>가지이다. Interior-point method는 이 선택을 매끄러운 문제의 연속으로 바꾸고 각 문제를 Newton step으로 푼다. 이
                페이지에서는 barrier method(Boyd와 Vandenberghe, 2004, 11장)와 quadratic program을 위한 primal-dual method를 유도한다. 후자가 contact force,
                MPC, CBF 페이지에서 쓰는 solver이다.
            </p>}/>
            <T en={<p>
                The problem is to minimize <M x="f_0(x)"/> subject to <M x="f_i(x) \le 0"/>, i = 1, …, m, and Ax = b, with convex and twice differentiable functions. A strictly
                feasible point, with <M x="f_i(x) < 0"/> for all i, is assumed to exist. Slater's condition then holds, so strong duality and the KKT conditions are available.
            </p>} ko={<p>
                두 번 미분 가능한 convex function에 대해, i = 1, …, m에서 <M x="f_i(x) \le 0"/>과 Ax = b를 지키며 <M x="f_0(x)"/>을 최소화하는 문제를 다룬다. 모든 i에서{" "}
                <M x="f_i(x) < 0"/>인 strictly feasible point가 있다고 가정한다. 그러면 Slater's condition이 성립하므로 strong duality와 KKT 조건을 쓸 수 있다.
            </p>}/>

            <h2>Logarithmic barrier</h2>
            <T en={<p>
                The constraints could be moved into the objective exactly by adding a function that is 0 for <M x="f_i(x) \le 0"/> and +∞ otherwise, but this function is not
                differentiable. The barrier replaces it by the smooth function <M x="-(1/t) \log(-f_i(x))"/>, which grows without bound at the boundary and approaches the exact
                function as t grows. Multiplying the objective by t gives the centering problem:
            </p>} ko={<p>
                <M x="f_i(x) \le 0"/>이면 0이고 그렇지 않으면 +∞인 함수를 더하면 제약을 objective function으로 정확히 옮길 수 있지만, 이 함수는 미분할 수 없다. Barrier
                method에서는 이를 매끄러운 함수 <M x="-(1/t) \log(-f_i(x))"/>로 바꾼다. 이 함수는 경계에서 한없이 커지고, t가 커질수록 원래의 함수에 가까워진다. 전체에 t를
                곱하면 다음의 centering 문제가 된다.
            </p>}/>
            <Equation x="x^\star(t) = \operatorname*{arg\,min}_{Ax = b} \; t f_0(x) + \phi(x), \qquad \phi(x) = - \sum_{i=1}^{m} \log(-f_i(x))" terms={[
                ["f_0", t("convex objective", "convex objective function")], ["f_i", t("constraint functions, negative inside", "제약 함수. 안쪽에서 음수")],
                ["m", t("number of inequalities", "부등식의 수")], ["t", t("new term: weight of the objective against the barrier", "새로 추가된 항. barrier에 대한 objective function의 가중치")],
                ["\\phi", t("new term: logarithmic barrier, finite only for strictly feasible x", "새로 추가된 항. logarithmic barrier. Strictly feasible x에서만 유한하다")],
                ["x^\\star(t)", t("new term: central point. The central path is the curve of these points for t > 0", "새로 추가된 항. central point. t > 0에 대한 이 점들의 곡선이 central path이다")],
                ["A, b", t("equality constraints", "등식 제약")],
            ]}/>
            <T en={<p>
                The function −log(−u) is convex and increasing for u &lt; 0, so φ is convex by the composition rule of the functions page, and the centering problem is a convex problem without
                inequalities. Its minimizer is assumed to exist for every t &gt; 0, which holds in particular for a bounded feasible set. The derivatives of φ follow from the chain rule:
            </p>} ko={<p>
                −log(−u)는 u &lt; 0에서 convex이고 증가하므로, convex function 페이지의 합성 규칙에 의해 φ는 convex이다. 따라서 centering 문제는 부등식이 없는 convex
                problem이다. 모든 t &gt; 0에서 minimizer가 있다고 가정하며, feasible set이 유계이면 이 가정이 성립한다. φ의 도함수는 chain rule로 구한다.
            </p>}/>
            <Equation x="\nabla \phi(x) = \sum_{i=1}^{m} \frac{\nabla f_i(x)}{-f_i(x)}, \qquad \nabla^2 \phi(x) = \sum_{i=1}^{m} \frac{\nabla f_i(x) \nabla f_i(x)^\top}{f_i(x)^2} + \sum_{i=1}^{m} \frac{\nabla^2 f_i(x)}{-f_i(x)}" terms={[
                ["-f_i(x)", t("distance to the constraint, positive inside", "제약까지의 여유. 안쪽에서 양수")], ["\\nabla f_i, \\nabla^2 f_i", t("derivatives of the constraint functions", "제약 함수의 도함수")], ["m", t("number of inequalities", "부등식의 수")],
            ]}/>
            <T en={<p>
                For linear constraints <M x="Gx \le h"/> the second sum vanishes, and with <M x="d_i = 1/(h_i - g_i^\top x)"/> the derivatives are{" "}
                <M x="G^\top d"/> and <M x="G^\top \operatorname{diag}(d)^2 G"/>. The Newton step of the centering problem with equalities minimizes the second-order model
                subject to AΔx = 0. The optimality condition for equality constraints turns this into one linear system:
            </p>} ko={<p>
                선형 제약 <M x="Gx \le h"/>에서는 두 번째 합이 0이고, <M x="d_i = 1/(h_i - g_i^\top x)"/>로 두면 도함수는 <M x="G^\top d"/>와{" "}
                <M x="G^\top \operatorname{diag}(d)^2 G"/>이다. 등식 제약이 있는 centering 문제의 Newton step은 AΔx = 0을 지키며 2차 모델을 최소화한다. 등식 제약에 대한
                optimality condition을 쓰면 선형 방정식 하나가 된다.
            </p>}/>
            <Equation x="\begin{bmatrix} t \nabla^2 f_0(x) + \nabla^2 \phi(x) & A^\top \\ A & 0 \end{bmatrix} \begin{bmatrix} \Delta x \\ w \end{bmatrix} = - \begin{bmatrix} t \nabla f_0(x) + \nabla \phi(x) \\ 0 \end{bmatrix}" terms={[
                ["\\Delta x", t("Newton step of the centering problem", "centering 문제의 Newton step")], ["w", t("multipliers of AΔx = 0", "AΔx = 0의 multiplier")],
                ["t", t("weight of the objective", "objective function의 가중치")], ["\\phi", t("logarithmic barrier", "logarithmic barrier")], ["A", t("matrix of the equality constraints", "등식 제약의 행렬")],
            ]}/>

            <h2>{t("Central Path and Duality Gap", "Central path와 duality gap")}</h2>
            <Theorem title={t("gap on the central path", "central path에서의 gap")}>
                <T en={<p>The central point x*(t) yields a dual feasible point, and its suboptimality is at most m/t:</p>}
                   ko={<p>Central point x*(t)에서 dual feasible point를 얻으며, x*(t)의 값과 optimal value의 차이는 m/t 이하이다.</p>}/>
                <Equation x="\lambda_i = \frac{1}{-t f_i(x^\star(t))}, \qquad f_0(x^\star(t)) - p^\star \;\le\; f_0(x^\star(t)) - g(\lambda, \nu) = \frac{m}{t}" terms={[
                    ["\\lambda_i", t("multiplier obtained from the central point, positive", "central point에서 얻는 multiplier. 양수이다")], ["p^\\star", t("optimal value", "optimal value")],
                    ["g(\\lambda, \\nu)", t("dual function", "dual function")], ["m / t", t("duality gap at the central point", "central point에서의 duality gap")],
                    ["\\nu", t("multiplier of the equalities, divided by t", "등식의 multiplier를 t로 나눈 값")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The central point satisfies <M x="t \nabla f_0(x) + \nabla \phi(x) + A^\top \hat\nu = 0"/> for some <M x="\hat\nu"/>. Divide by t and insert ∇φ. With the
                    stated λ and <M x="\nu = \hat\nu/t"/> this reads <M x="\nabla f_0(x) + \sum_i \lambda_i \nabla f_i(x) + A^\top \nu = 0"/>. Hence x*(t) minimizes the convex
                    function <M x="L(\cdot, \lambda, \nu)"/>, and
                </p>} ko={<p>
                    Central point는 어떤 <M x="\hat\nu"/>에 대해 <M x="t \nabla f_0(x) + \nabla \phi(x) + A^\top \hat\nu = 0"/>을 만족한다. t로 나누고 ∇φ를 대입하면, 위의
                    λ와 <M x="\nu = \hat\nu/t"/>에 대해 <M x="\nabla f_0(x) + \sum_i \lambda_i \nabla f_i(x) + A^\top \nu = 0"/>이다. 따라서 x*(t)는 convex function{" "}
                    <M x="L(\cdot, \lambda, \nu)"/>를 최소화하고, 다음이 성립한다.
                </p>}/>
                <Equation x="g(\lambda, \nu) = f_0(x^\star(t)) + \sum_{i=1}^{m} \lambda_i f_i(x^\star(t)) = f_0(x^\star(t)) - \frac{m}{t}" terms={[
                    ["\\lambda_i f_i", t("equal to −1/t for every i", "모든 i에서 −1/t과 같다")], ["m", t("number of inequalities", "부등식의 수")], ["t", t("weight of the objective", "objective function의 가중치")],
                ]}/>
                <T en={<p>Weak duality, <M x="g(\lambda, \nu) \le p^\star"/>, completes the proof. ∎</p>} ko={<p>Weak duality <M x="g(\lambda, \nu) \le p^\star"/>에서 결론을 얻는다. ∎</p>}/>
            </Proof>
            <T en={<p>
                The accuracy is known in advance and does not depend on the data of the problem. The proof also shows that x*(t) solves the KKT conditions with one change: complementary slackness
                becomes <M x="-\lambda_i f_i(x) = 1/t"/>. These are the <b>perturbed KKT conditions</b>. As t → ∞ they approach the original ones. The product no longer
                forces a choice between an active constraint and a zero multiplier. Both factors are positive and trade off along a hyperbola.
            </p>} ko={<p>
                정확도를 미리 알 수 있고, 이 값은 문제의 데이터에 의존하지 않는다. 증명에서 x*(t)가 KKT 조건을 한 군데만 바꾼 조건의 해임도 알 수 있다. Complementary slackness가{" "}
                <M x="-\lambda_i f_i(x) = 1/t"/>로 바뀐다. 이를 <b>perturbed KKT conditions</b>라고 하며, t → ∞이면 원래의 조건에 가까워진다. 이 등식에서는 active
                constraint와 0인 multiplier 가운데 하나를 고를 필요가 없다. 두 인수가 모두 양수이고, 곱이 일정한 쌍곡선 위에서 변한다.
            </p>}/>
            <Example title={t("a central path in closed form", "closed form으로 구하는 central path")}>
                <T en={<><p>
                    Minimize x subject to −x ≤ 0 and x − 1 ≤ 0, so m = 2 and p* = 0. The centering problem minimizes{" "}
                    <M x="t x - \log x - \log(1 - x)"/>. Its derivative t − 1/x + 1/(1 − x) vanishes if <M x="t x^2 - (t + 2) x + 1 = 0"/>, and the root in (0, 1) is{" "}
                    <M x="x^\star(t) = \big( t + 2 - \sqrt{t^2 + 4} \big) / (2t)"/>. The multipliers are <M x="\lambda_1 = 1/(t x)"/> and{" "}
                    <M x="\lambda_2 = 1/(t (1 - x))"/>. The first KKT condition requires <M x="1 - \lambda_1 + \lambda_2 = 0"/>, and the dual function is{" "}
                    <M x="g = -\lambda_2"/>.
                </p></>} ko={<><p>
                    −x ≤ 0과 x − 1 ≤ 0을 지키며 x를 최소화한다. m = 2, p* = 0이다. Centering 문제에서는 <M x="t x - \log x - \log(1 - x)"/>를 최소화한다. 도함수 t − 1/x +
                    1/(1 − x)은 <M x="t x^2 - (t + 2) x + 1 = 0"/>일 때 0이고, (0, 1) 안의 해는{" "}
                    <M x="x^\star(t) = \big( t + 2 - \sqrt{t^2 + 4} \big) / (2t)"/>이다. Multiplier는 <M x="\lambda_1 = 1/(t x)"/>,{" "}
                    <M x="\lambda_2 = 1/(t (1 - x))"/>이다. 첫 번째 KKT 조건은 <M x="1 - \lambda_1 + \lambda_2 = 0"/>이고 dual function은{" "}
                    <M x="g = -\lambda_2"/>이다.
                </p></>}/>
                <table>
                    <thead><tr><th>t</th><th>x*(t)</th><th>λ₁</th><th>λ₂</th><th>x*(t) − g</th><th>m/t</th></tr></thead>
                    <tbody>
                        <tr><td>1</td><td>0.3820</td><td>2.6180</td><td>1.6180</td><td>2.0000</td><td>2</td></tr>
                        <tr><td>10</td><td>0.0901</td><td>1.1099</td><td>0.1099</td><td>0.2000</td><td>0.2</td></tr>
                        <tr><td>100</td><td>0.0099</td><td>1.0101</td><td>0.0101</td><td>0.0200</td><td>0.02</td></tr>
                    </tbody>
                </table>
                <T en={<p>
                    For t → 0 the point tends to ½, which is farthest from both constraints. For t → ∞ it tends to the optimum 0, the multiplier of the active constraint to 1 and the other one to 0. The
                    actual error x*(t) is about half of the bound, since only one of the two constraints is active.
                </p>} ko={<p>
                    t → 0이면 두 제약에서 가장 먼 ½에 가까워진다. t → ∞이면 optimum 0에 가까워지고, active constraint의 multiplier는 1로, 다른 multiplier는 0으로 간다. 두 제약 가운데
                    하나만 active이므로 실제 오차 x*(t)는 상한의 절반 정도이다.
                </p>}/>
            </Example>

            <h2>Barrier method</h2>
            <T en={<p>
                Setting t = m/ε at once would give the required accuracy with a single centering problem. Far from the solution, however, the Hessian of this problem changes rapidly near the
                boundary, and Newton's method needs many damped steps. The barrier method therefore starts with a moderate t, increases it by a factor μ and re-centers with Newton's method
                from the previous point. The gap after k increases is <M x="m/(\mu^k t^{(0)})"/>. The number of centering
                steps after the first is
            </p>} ko={<p>
                처음부터 t = m/ε으로 두면 centering 문제 하나로 원하는 정확도를 얻는다. 그러나 해에서 먼 곳에서는 경계 근처에서 Hessian이 급격히 변하여 Newton's method에 damped
                step이 많이 필요하다. 따라서 barrier method는 적당한 t에서 시작하여 t를 μ배로 키우고, 직전의 점에서 시작하는 Newton's method로 다시 central point를 구한다. k번
                키운 뒤의 gap은 <M x="m/(\mu^k t^{(0)})"/>이다. 처음 이후의 centering 횟수는 다음과 같다.
            </p>}/>
            <Equation x="\left\lceil \frac{\log\big(m / (\epsilon t^{(0)})\big)}{\log \mu} \right\rceil" terms={[
                ["\\epsilon", t("required gap", "요구하는 gap")], ["t^{(0)}", t("initial value of t", "t의 initial value")], ["\\mu", t("new term: growth factor of t, above 1", "새로 추가된 항. t의 증가 비율. 1보다 크다")],
                ["m", t("number of inequalities", "부등식의 수")],
            ]}/>
            <T en={<p>
                The number of Newton steps in one centering depends on how far the previous central point is from the next one. This distance, measured in the objective of the next centering
                problem, has a bound that does not depend on the problem data.
            </p>} ko={<p>
                한 번의 centering에 필요한 Newton step의 수는 직전의 central point가 다음 central point에서 얼마나 먼지에 달려 있다. 이 거리를 다음 centering 문제의 objective
                function으로 재면, 문제의 데이터와 무관한 상한이 있다.
            </p>}/>
            <Theorem title={t("work per centering", "centering 한 번의 계산량")}>
                <T en={<p>Let x = x*(t) and x⁺ = x*(μt). Then</p>} ko={<p>x = x*(t), x⁺ = x*(μt)라고 하면 다음이 성립한다.</p>}/>
                <Equation x="\big( \mu t f_0(x) + \phi(x) \big) - \big( \mu t f_0(x^+) + \phi(x^+) \big) \;\le\; m (\mu - 1 - \log \mu)" terms={[
                    ["x, x^+", t("central points for t and μt", "t와 μt에 대한 central point")], ["\\phi", t("logarithmic barrier", "logarithmic barrier")],
                    ["\\mu", t("growth factor of t", "t의 증가 비율")], ["m", t("number of inequalities", "부등식의 수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    With <M x="\lambda_i = -1/(t f_i(x))"/> the barrier terms are{" "}
                    <M x="\phi(x) - \phi(x^+) = \sum_i \log \tfrac{f_i(x^+)}{f_i(x)} = \sum_i \log(-\mu t \lambda_i f_i(x^+)) - m \log \mu"/>. As log a ≤ a − 1, this is at most{" "}
                    <M x="-\mu t \sum_i \lambda_i f_i(x^+) - m - m \log \mu"/>. The left side of the claim is therefore at most
                </p>} ko={<p>
                    <M x="\lambda_i = -1/(t f_i(x))"/>로 두면 barrier 항은{" "}
                    <M x="\phi(x) - \phi(x^+) = \sum_i \log \tfrac{f_i(x^+)}{f_i(x)} = \sum_i \log(-\mu t \lambda_i f_i(x^+)) - m \log \mu"/>이다. log a ≤ a − 1이므로 이
                    값은 <M x="-\mu t \sum_i \lambda_i f_i(x^+) - m - m \log \mu"/> 이하이다. 따라서 정리의 좌변은 다음 값 이하이다.
                </p>}/>
                <Equation x="\begin{aligned} & \mu t \Big( f_0(x) - \big[ f_0(x^+) + \textstyle\sum_i \lambda_i f_i(x^+) \big] \Big) - m - m \log \mu \\ \le \; & \mu t \big( f_0(x) - g(\lambda, \nu) \big) - m - m \log \mu \end{aligned}" terms={[
                    ["\\lambda, \\nu", t("dual feasible point of x*(t)", "x*(t)에서 얻은 dual feasible point")], ["g", t("dual function. The bracket is the Lagrangian at x⁺, since Ax⁺ = b", "dual function. Ax⁺ = b이므로 대괄호는 x⁺에서의 Lagrangian이다")],
                    ["\\mu, t, m", t("growth factor, weight of the objective and number of inequalities", "증가 비율, objective function의 가중치, 부등식의 수")],
                ]}/>
                <T en={<p>The gap <M x="f_0(x) - g(\lambda, \nu)"/> equals m/t, which gives μm − m − m log μ. ∎</p>}
                   ko={<p>Gap <M x="f_0(x) - g(\lambda, \nu)"/>는 m/t과 같으므로 μm − m − m log μ를 얻는다. ∎</p>}/>
            </Proof>
            <T en={<p>
                If <M x="t f_0 + \phi"/> is self-concordant, which holds for LPs and QPs, the bound of the descent page turns this into a bound on the Newton steps of one centering:{" "}
                <M x="m(\mu - 1 - \log\mu)/\gamma_{\text{ls}} + \log_2 \log_2(1/\varepsilon)"/>. A larger μ thus means fewer centrings with more steps each. For the choice{" "}
                <M x="\mu = 1 + 1/\sqrt m"/> the first term is bounded by a constant, because <M x="\mu - 1 - \log \mu \le (\mu - 1)^2/2 = 1/(2m)"/>, and the number of centrings is of
                the order <M x="\sqrt m \log(m/(\epsilon t^{(0)}))"/>. This is the polynomial complexity result of Nesterov and Nemirovskii (1994). In practice far larger values such as 10
                to 20 are faster (Boyd and Vandenberghe, 2004, section 11.3), since the bound greatly overestimates the steps per centering.
            </p>} ko={<p>
                LP와 QP에서처럼 <M x="t f_0 + \phi"/>가 self-concordant이면, descent 페이지의 상한에서 centering 한 번의 Newton step 수에 대한 상한{" "}
                <M x="m(\mu - 1 - \log\mu)/\gamma_{\text{ls}} + \log_2 \log_2(1/\varepsilon)"/>을 얻는다. μ가 클수록 centering 횟수는 줄고 한 번에 필요한 step은 늘어난다.{" "}
                <M x="\mu = 1 + 1/\sqrt m"/>로 두면 <M x="\mu - 1 - \log \mu \le (\mu - 1)^2/2 = 1/(2m)"/>이므로 첫 항이 상수로 제한되고, centering 횟수는{" "}
                <M x="\sqrt m \log(m/(\epsilon t^{(0)}))"/>에 비례한다. 이것이 Nesterov와 Nemirovskii(1994)의 polynomial complexity 결과이다. 실제로는 이 상한이 step 수를 크게
                과대평가하므로, 10과 20 사이처럼 훨씬 큰 μ가 더 빠르다(Boyd와 Vandenberghe, 2004, 11.3절).
            </p>}/>
            <h3>Phase I</h3>
            <T en={<p>
                The barrier method needs a strictly feasible starting point. If none is known, it is found by another convex problem, called phase I, in the variables x and s:
            </p>} ko={<p>
                Barrier method에는 strictly feasible한 시작점이 필요하다. 알고 있는 점이 없으면 x와 s를 변수로 하는 다른 convex problem으로 구한다. 이를 phase I이라고 한다.
            </p>}/>
            <Equation x="\begin{aligned} \text{minimize} \quad & s \\ \text{subject to} \quad & f_i(x) \le s, \quad i = 1, \dots, m, \qquad Ax = b \end{aligned}" terms={[
                ["s", t("new term: bound on the largest constraint value", "새로 추가된 항. 제약 함수의 값 가운데 최댓값의 상한")], ["f_i", t("constraint functions of the original problem", "원래 문제의 제약 함수")], ["A, b", t("equality constraints", "등식 제약")],
            ]}/>
            <T en={<p>
                Any x with Ax = b, together with an s above <M x="\max_i f_i(x)"/>, is strictly feasible for this problem, so the barrier method applies. It can stop as soon as s &lt; 0, which gives the
                required point. If the optimal value is positive, the original problem is infeasible, and the dual point of the last iteration is a certificate. For the constraints 1 − x ≤ 0 and x ≤ 0 the optimum
                is s = ½ at x = ½. If the optimal value is 0, the original problem has no strictly feasible point, and numerical results near this case are unreliable.
            </p>} ko={<p>
                Ax = b인 임의의 x와 <M x="\max_i f_i(x)"/>보다 큰 s는 이 문제에서 strictly feasible이므로 barrier method를 적용할 수 있다. s &lt; 0이 되면 원하는 점을 얻으므로
                바로 멈춰도 된다. Optimal value가 양수이면 원래 문제가 infeasible이고, 마지막 반복의 dual point가 그 certificate이다. 제약이 1 − x ≤ 0과 x ≤ 0이면 optimum은 x = ½에서
                s = ½이다. Optimal value가 0이면 원래 문제에 strictly feasible point가 없으며, 이 경우에 가까운 문제에서는 수치 계산의 결과를 믿기 어렵다.
            </p>}/>

            <h2>{t("Primal-Dual Method for QPs", "QP를 위한 primal-dual method")}</h2>
            <T en={<p>
                The barrier method solves every centering problem accurately, although only the last one matters. A primal-dual method takes a single Newton step on the perturbed KKT conditions and then
                changes the target immediately. It also keeps the multipliers as separate variables instead of computing them from x. For the QP of minimizing{" "}
                <M x="\tfrac12 x^\top P x + q^\top x"/> subject to Gx ≤ h and Ax = b the conditions read
            </p>} ko={<p>
                Barrier method는 마지막 문제만 중요한데도 centering 문제를 매번 정확히 푼다. Primal-dual method는 perturbed KKT conditions에 Newton step을 한 번만 적용하고 곧바로
                목표를 바꾼다. 또한 multiplier를 x에서 계산하지 않고 별도의 변수로 둔다. Gx ≤ h와 Ax = b를 지키며 <M x="\tfrac12 x^\top P x + q^\top x"/>를 최소화하는 QP에서 이
                조건은 다음과 같다.
            </p>}/>
            <Equation x="P x + q + G^\top z + A^\top y = 0, \quad G x + s = h, \quad A x = b, \quad s_i z_i = \sigma \, \tfrac{s^\top z}{m}, \quad s, z > 0" terms={[
                ["P, q", t("quadratic and linear cost", "2차 비용과 1차 비용")], ["G, h", t("inequality constraints Gx ≤ h", "부등식 제약 Gx ≤ h")], ["A, b", t("equality constraints", "등식 제약")],
                ["s", t("new term: slack of the inequalities", "새로 추가된 항. 부등식의 slack")], ["z, y", t("multipliers of the inequalities and equalities", "부등식과 등식의 multiplier")],
                ["\\sigma", t("new term: centering parameter between 0 and 1", "새로 추가된 항. 0과 1 사이의 centering parameter")], ["m", t("number of inequalities", "부등식의 수")],
            ]}/>
            <T en={<p>
                The average <M x="s^\top z/m"/> plays the role of 1/t. For a point that satisfies the three linear equations, <M x="s^\top z"/> is exactly the duality gap: inserting{" "}
                <M x="q = -Px - G^\top z - A^\top y"/> into the difference of the primal value and the dual value <M x="-\tfrac12 x^\top P x - h^\top z - b^\top y"/> leaves{" "}
                <M x="z^\top(h - Gx) + y^\top(b - Ax) = s^\top z"/>. The value σ = 1 aims at the central point with the same gap, and σ = 0 aims at the solution itself.
            </p>} ko={<p>
                평균 <M x="s^\top z/m"/>이 1/t의 역할을 한다. 세 선형 등식을 만족하는 점에서 <M x="s^\top z"/>는 duality gap과 정확히 같다. Primal의 값과 dual의 값{" "}
                <M x="-\tfrac12 x^\top P x - h^\top z - b^\top y"/>의 차이에 <M x="q = -Px - G^\top z - A^\top y"/>를 대입하면{" "}
                <M x="z^\top(h - Gx) + y^\top(b - Ax) = s^\top z"/>가 남는다. σ = 1이면 gap이 같은 central point를, σ = 0이면 해 자체를 목표로 한다.
            </p>}/>
            <h3>{t("The Newton step", "Newton step")}</h3>
            <T en={<p>
                Let <M x="r_d, r_p, r_e"/> be the residuals of the three linear equations at the current point, and <M x="r_c"/> the desired change of the products{" "}
                <M x="s_i z_i"/>. Replacing (x, s, z, y) by (x + Δx, …) and dropping the products ΔsᵢΔzᵢ gives
            </p>} ko={<p>
                현재 점에서 세 선형 등식의 residual을 <M x="r_d, r_p, r_e"/>, 곱 <M x="s_i z_i"/>를 줄이려는 양을 <M x="r_c"/>라고 하자. (x, s, z, y)를 (x + Δx, …)로 바꾸고 곱
                ΔsᵢΔzᵢ를 버리면 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} P \Delta x + G^\top \Delta z + A^\top \Delta y &= -r_d \\ G \Delta x + \Delta s &= -r_p \\ A \Delta x &= -r_e \\ z \circ \Delta s + s \circ \Delta z &= -r_c \end{aligned} \qquad \begin{aligned} r_d &= Px + q + G^\top z + A^\top y \\ r_p &= Gx + s - h \\ r_e &= Ax - b \\ r_c &= s \circ z - \sigma \tfrac{s^\top z}{m} \mathbf{1} \end{aligned}" terms={[
                ["r_d, r_p, r_e", t("new terms: dual residual, primal residual and residual of the equalities", "새로 추가된 항. dual residual, primal residual, 등식의 residual")],
                ["r_c", t("new term: residual of the perturbed complementarity condition", "새로 추가된 항. 섭동을 준 complementarity 조건의 residual")],
                ["\\circ", t("componentwise product", "성분별 곱")], ["\\mathbf{1}", t("vector of ones", "모든 성분이 1인 벡터")],
                ["\\Delta x, \\Delta s, \\Delta z, \\Delta y", t("steps of the four groups of variables", "네 변수의 step")], ["\\sigma, m", t("centering parameter and number of inequalities", "centering parameter와 부등식의 수")],
            ]}/>
            <T en={<p>
                The second equation gives <M x="\Delta s = -r_p - G \Delta x"/>, and the fourth{" "}
                <M x="\Delta z = -(r_c + z \circ \Delta s)/s = W G \Delta x + (z \circ r_p - r_c)/s"/> with <M x="W = \operatorname{diag}(z/s)"/>. Inserting Δz into the first equation
                leaves one symmetric system:
            </p>} ko={<p>
                둘째 식에서 <M x="\Delta s = -r_p - G \Delta x"/>이고, <M x="W = \operatorname{diag}(z/s)"/>로 두면 넷째 식에서{" "}
                <M x="\Delta z = -(r_c + z \circ \Delta s)/s = W G \Delta x + (z \circ r_p - r_c)/s"/>이다. Δz를 첫째 식에 대입하면 대칭 선형 방정식 하나가 남는다.
            </p>}/>
            <Equation x="\begin{bmatrix} P + G^\top W G & A^\top \\ A & 0 \end{bmatrix} \begin{bmatrix} \Delta x \\ \Delta y \end{bmatrix} = - \begin{bmatrix} r_d + G^\top \big( (z \circ r_p - r_c) / s \big) \\ r_e \end{bmatrix}, \qquad W = \operatorname{diag}(z / s)" terms={[
                ["W", t("new term: weights of the constraints, large for active and small for inactive ones", "새로 추가된 항. 제약의 가중치. Active이면 크고 inactive이면 작다")],
                ["r_d, r_p, r_e, r_c", t("residuals defined above", "위에서 정의한 residual")], ["s, z", t("slacks and multipliers", "slack과 multiplier")],
            ]}/>
            <T en={<p>
                The matrix has the form of the centering system, with z/s in place of <M x="d_i^2/t"/>. Both agree on the central path. The step size t keeps s and z positive. The three linear
                residuals are affine functions of the variables and the Newton step sets them to zero, so after a step of size t they are multiplied by exactly 1 − t. The start need not be feasible,
                since the residuals decrease along with the gap. One common step size is used because P couples x and z in <M x="r_d"/>. For an LP, where P = 0, separate step sizes for
                the primal and the dual variables are possible.
            </p>} ko={<p>
                이 행렬은 centering 문제의 행렬에서 <M x="d_i^2/t"/> 자리에 z/s가 들어간 형태이며, central path 위에서는 두 값이 같다. Step size t는 s와 z가 양수로 남도록 정한다.
                세 선형 residual은 변수에 대해 affine이고 Newton step은 이를 0으로 만들므로, 크기 t인 step 뒤에 residual은 정확히 1 − t배가 된다. Residual도 gap과 함께 줄어들므로 시작점이
                feasible일 필요는 없다. P 때문에 <M x="r_d"/>에서 x와 z가 연결되므로 공통의 step size 하나를 쓴다. P = 0인 LP에서는 primal 변수와 dual 변수에 서로 다른 step
                size를 쓸 수 있다.
            </p>}/>
            <h3>Predictor-corrector</h3>
            <T en={<p>
                It remains to choose σ. Mehrotra (1992) solves the system twice with the same matrix. A
                predictor with σ = 0 measures how much the gap can fall before a slack or multiplier reaches zero. If the gap would fall to the fraction ρ, the corrector sets <M x="\sigma = \rho^3"/>: after a successful
                predictor σ is almost 0, and after a blocked one it is close to 1, which moves the point back toward the central path. The predictor also provides an estimate of the products that were
                dropped in the linearization. The corrector adds <M x="\Delta s^{\text{aff}} \circ \Delta z^{\text{aff}}"/> to <M x="r_c"/> to compensate for them.
            </p>} ko={<p>
                남은 것은 σ의 선택이다. Mehrotra(1992)의 방법은 같은 행렬로 이 식을 두 번 푼다. σ = 0인 predictor로 slack이나 multiplier가 0에 이르기 전까지 gap을 얼마나 줄일 수
                있는지 잰다. Gap이 ρ배로 줄어든다면 corrector에서는 <M x="\sigma = \rho^3"/>을 쓴다. Predictor가 gap을 크게 줄이면 σ가 0에 가깝고, 경계에 막혀 거의 줄이지 못하면 1에
                가까워져서 점을 central path 쪽으로 되돌린다. Predictor로 선형화에서 버린 곱도 추정할 수 있다. Corrector에서는{" "}
                <M x="\Delta s^{\text{aff}} \circ \Delta z^{\text{aff}}"/>를 <M x="r_c"/>에 더하여 이를 보정한다.
            </p>}/>
            <Example title={t("the first iteration by hand", "첫 반복의 계산")}>
                <T en={<><p>
                    Minimize ½x² subject to x ≥ 1. In the standard notation P = 1, q = 0, G = −1, h = −1, and the solution is x = 1 with z = 1. The implementation starts at x = 0, z = 1 and s = max(h, 1) = 1,
                    which violates the constraint.
                </p><ol>
                    <li>Residuals: <M x="r_d = 0 + 0 - 1 = -1"/>, <M x="r_p = 0 + 1 + 1 = 2"/>, and the gap is sz = 1.</li>
                    <li>Matrix: W = z/s = 1 and P + GᵀWG = 2.</li>
                    <li>Predictor with <M x="r_c = sz = 1"/>: the right side is <M x="-(-1 + (-1)(1 \cdot 2 - 1)/1) = 2"/>, so Δx = 1, Δs = −2 + 1 = −1 and Δz = −(1 − 1)/1 = 0.</li>
                    <li>The slack reaches 0 at a full step, so ρ = 0 · 1/1 = 0 and σ = 0. As Δs Δz = 0, the corrector repeats the predictor.</li>
                    <li>The step size is 0.99, which gives x = 0.99, s = 0.01 and z = 1. The gap is 0.01, and both residuals are multiplied by 0.01.</li>
                </ol><p>
                    The implementation continues with x = 0.9999, 0.999999, and so on. The gap falls by the factor 100 per iteration, which is the limit set by the factor 0.99, and the tolerance 10⁻⁹
                    is reached after 5 iterations.
                </p></>} ko={<><p>
                    x ≥ 1을 지키며 ½x²을 최소화한다. 기호로 쓰면 P = 1, q = 0, G = −1, h = −1이고, 해는 x = 1, z = 1이다. 구현에서는 x = 0, z = 1, s = max(h, 1) = 1에서
                    시작하며, 이 점은 제약을 어긴다.
                </p><ol>
                    <li>Residual은 <M x="r_d = 0 + 0 - 1 = -1"/>, <M x="r_p = 0 + 1 + 1 = 2"/>이고 gap은 sz = 1이다.</li>
                    <li>행렬에서는 W = z/s = 1이고 P + GᵀWG = 2이다.</li>
                    <li>Predictor에서는 <M x="r_c = sz = 1"/>이다. 우변이 <M x="-(-1 + (-1)(1 \cdot 2 - 1)/1) = 2"/>이므로 Δx = 1, Δs = −2 + 1 = −1, Δz = −(1 − 1)/1 =
                        0이다.</li>
                    <li>크기 1인 step에서 slack이 0이 되므로 ρ = 0 · 1/1 = 0, σ = 0이다. Δs Δz = 0이므로 corrector의 결과는 predictor와 같다.</li>
                    <li>Step size는 0.99이고 x = 0.99, s = 0.01, z = 1을 얻는다. Gap은 0.01이고 두 residual도 0.01배가 된다.</li>
                </ol><p>
                    구현을 계속 실행하면 x = 0.9999, 0.999999, …이다. Gap은 반복마다 100분의 1이 되며, 이는 계수 0.99가 정하는 한계이다. 5회 반복 뒤에 tolerance 10⁻⁹에
                    이른다.
                </p></>}/>
            </Example>

            <Algorithm code={`def primal_dual(P, q, G, h, A, b):
    x, y ← 0;   z ← 1;   s ← max(h, 1)
    repeat:
        r ← residuals of the KKT conditions
        if r and sᵀz are small: return x, y, z                     # 1
        Δ_aff ← solve the linearized KKT system with σ = 0         # 2
        t_aff ← largest step in (0, 1] that keeps s, z ≥ 0
        σ ← ((s + t_aff Δs_aff)ᵀ(z + t_aff Δz_aff) / sᵀz)³          # 3
        Δ ← solve again with σ and the term Δs_aff ∘ Δz_aff        # 4
        t ← min(1, 0.99 · largest step that keeps s, z ≥ 0)        # 5
        x, y, s, z ← x + tΔx, y + tΔy, s + tΔs, z + tΔz`} steps={[
                {
                    en: "The iteration ends when the residuals and the duality gap fall below the tolerance.",
                    ko: "Residual과 duality gap이 tolerance보다 작아지면 끝낸다.",
                },
                {
                    en: "The predictor is the Newton step toward the optimality conditions without centering.",
                    ko: "Predictor는 centering 없이 optimality condition을 향하는 Newton step이다.",
                },
                {
                    en: "The centering parameter is the cube of the ratio by which the predictor reduces the gap. If the predictor makes little progress, σ is close to one.",
                    ko: "Centering parameter는 predictor가 gap을 줄이는 비율의 세제곱이다. Predictor의 감소량이 작으면 σ가 1에 가까워진다.",
                },
                {
                    en: "The corrector uses the same matrix with a new right-hand side, which adds the centering and the second-order term of s ∘ z.",
                    ko: "Corrector는 같은 행렬에 right-hand side만 바꾸어 푼다. 여기에 centering과 s ∘ z의 2차 항을 더한다.",
                },
                {
                    en: "The factor 0.99 keeps the slacks and multipliers strictly positive.",
                    ko: "계수 0.99는 slack과 multiplier를 양수로 유지한다.",
                },
            ]}/>

            <h2>Demo</h2>
            <T en={<p>The demo solves a linear program over a cube with one corner cut off, with seven inequalities.</p>}
               ko={<p>Demo에서는 모서리 하나를 잘라 낸 정육면체 위의 linear program을 푼다. 부등식은 7개이다.</p>}/>
            <DemoBoundary><BarrierLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 1. Work of the barrier method on the demo problem (t⁽⁰⁾ = 1, gap below 10⁻⁶)", "표 1. Demo 문제에서 barrier method의 계산량(t⁽⁰⁾ = 1, gap 10⁻⁶ 미만)")}</caption>
                <thead><tr><th>μ</th><th>2</th><th>5</th><th>20</th><th>100</th></tr></thead>
                <tbody>
                    <tr><th>{t("centering steps", "centering 횟수")}</th><td>24</td><td>11</td><td>7</td><td>5</td></tr>
                    <tr><th>{t("Newton steps in total", "Newton step 합계")}</th><td>51</td><td>63</td><td>37</td><td>34</td></tr>
                    <tr><th>{t("Newton steps per centering", "centering 한 번의 평균 Newton step")}</th><td>2.1</td><td>5.7</td><td>5.3</td><td>6.8</td></tr>
                    <tr><th><M x="m(\mu - 1 - \log\mu)"/></th><td>2.1</td><td>16.7</td><td>112</td><td>661</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The centering counts equal the formula plus the initial step: for μ = 5, log(7·10⁶)/log 5 = 9.8 is rounded up to 10. The total work varies much less than μ does, because a larger μ needs
                more Newton steps per centering. The last row shows how strongly the bound on the distance between central points grows compared with the steps that are actually needed. The
                primal-dual method solves the same problem in 7 iterations to a tolerance of 10⁻⁹ on residuals and gap, relative to the size of the data, with two solves with the same
                matrix per iteration.
            </p>} ko={<p>
                Centering 횟수는 위 식에 처음 한 번을 더한 값과 일치한다. μ = 5이면 log(7·10⁶)/log 5 = 9.8을 올림하여 10이다. μ를 키우면 centering 한 번에 필요한 Newton step이
                늘어나므로 전체 계산량은 μ만큼 크게 변하지 않는다. 마지막 행은 central point 사이의 거리에 대한 상한이며, 실제로 필요한 step 수보다 훨씬 빠르게 커진다.
                Primal-dual method는 같은 문제를 7회 반복으로 풀고, residual과 gap은 데이터 크기에 대한 상대 tolerance 10⁻⁹를 만족한다. 반복마다 같은 행렬로 방정식을 두 번 푼다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Methods for quadratic programs", "표 2. Quadratic program을 푸는 방법")}</caption>
                <thead><tr><th/><th>interior-point</th><th>active-set</th><th>operator splitting</th></tr></thead>
                <tbody>
                    <tr><th>{t("idea", "원리")}</th><td>{t("Newton steps on perturbed KKT conditions", "perturbed KKT conditions에 대한 Newton step")}</td><td>{t("guess the active constraints and correct the guess", "active constraint를 가정하고 가정을 고쳐 나감")}</td><td>{t("alternate a linear solve and a projection", "선형 방정식의 풀이와 projection을 번갈아 수행")}</td></tr>
                    <tr><th>{t("work per iteration", "반복당 계산")}</th><td>{t("a new factorization", "매번 새로운 factorization")}</td><td>{t("update of a factorization", "factorization의 갱신")}</td><td>{t("one factorization reused", "factorization 하나를 재사용")}</td></tr>
                    <tr><th>{t("iterations", "반복 수")}</th><td>{t("few, nearly independent of the problem", "적고 문제에 거의 의존하지 않음")}</td><td>{t("depends on the number of changes of the active set", "active set이 바뀌는 횟수에 의존")}</td><td>{t("many, more for high accuracy", "많고, 정확도를 높이면 늘어남")}</td></tr>
                    <tr><th>warm start</th><td>{t("difficult", "어려움")}</td><td>{t("effective", "효과적")}</td><td>{t("effective", "효과적")}</td></tr>
                </tbody>
            </table>
            <T en={<p>Active-set methods are described by Nocedal and Wright (2006) and operator splitting by Stellato et al. (2020).</p>}
               ko={<p>Active-set method는 Nocedal과 Wright(2006), operator splitting은 Stellato et al.(2020)에서 다룬다.</p>}/>

            <h2>{t("Numerical Issues", "수치 계산의 문제")}</h2>
            <T en={<ul>
                <li><b>Cost.</b> With n variables and m dense inequalities one iteration forms <M x="G^\top W G"/> in about mn² operations and factorizes it in about n³/3. The number of iterations
                    depends little on the size. The two examples of this page need 5 and 7, and 36 contact force problems
                    with 12 variables and 20 inequalities need between 7 and 20 (μ between 0.4 and 1, pushes up to 40 N). The structure of G and P, for instance the stages of an MPC problem, determines whether a solver is fast enough, as the page on <Link to={to("/algo/kkt-systems")}>KKT systems</Link> shows.</li>
                <li><b>Conditioning.</b> On the central path <M x="d_i = t \lambda_i"/>. The weight of an active constraint in the barrier Hessian therefore grows as <M x="t^2"/>, whereas{" "}
                    <M x="t \nabla^2 f_0"/> grows as t. If fewer than n constraints are active, the condition number of the matrix grows in proportion to t. In the primal-dual system z/s tends to ∞ or 0
                    in the same way. Rounding errors in the computed step then limit the accuracy, so an arbitrarily small tolerance cannot be reached.</li>
                <li><b>Dependent equalities.</b> If the rows of A are dependent, the matrix is singular. The implementation replaces the zero block by <M x="-10^{-10} I"/>, which
                    changes the solution by a negligible amount.</li>
                <li><b>Warm start.</b> The solution of the previous problem lies on the boundary, where some sᵢ and zᵢ are almost 0. From there the step size is blocked immediately. A useful start has to be
                    well inside the positive region, which discards most of the information.</li>
            </ul>} ko={<ul>
                <li><b>계산량.</b> 변수가 n개이고 dense한 부등식이 m개이면, 한 번의 반복에서 <M x="G^\top W G"/>를 만드는 데 약 mn²번, 분해하는 데 약 n³/3번의 연산이 든다. 반복
                    수는 문제의 크기에 거의 의존하지 않는다. 이 페이지의 두 예에서는 5회와 7회이고, 변수 12개와 부등식 20개인 contact force
                    문제 36개에서는 7회와 20회 사이이다(μ는 0.4 이상 1 이하, 미는 힘은 40 N 이하). MPC 문제의 stage처럼 G와 P에 있는 구조를 이용하는지에 따라 solver의 속도가 정해진다. 자세한 내용은 <Link to={to("/algo/kkt-systems")}>KKT system 페이지</Link>에 있다.</li>
                <li><b>Condition number.</b> Central path에서 <M x="d_i = t \lambda_i"/>이다. 따라서 barrier의 Hessian에서 active constraint의 가중치는{" "}
                    <M x="t^2"/>에 비례하여 커지지만 <M x="t \nabla^2 f_0"/>은 t에 비례한다. Active constraint가 n개보다 적으면 행렬의 condition number가 t에 비례하여 커진다.
                    Primal-dual method의 행렬에서도 z/s가 ∞나 0으로 간다. 이때 step의 반올림 오차가 정확도를 제한하므로 tolerance를 한없이 작게 둘 수는 없다.</li>
                <li><b>일차 종속인 등식.</b> A의 행이 일차 종속이면 행렬이 singular이다. 구현에서는 0 블록을 <M x="-10^{-10} I"/>로 바꾸며, 해에 주는 영향은 무시할 수 있을 만큼
                    작다.</li>
                <li><b>Warm start.</b> 이전 문제의 해는 경계 위에 있어 일부 sᵢ와 zᵢ가 거의 0이다. 이 점에서 시작하면 step size가 바로 막힌다. 시작점은 s와 z가 충분히 큰 곳에 있어야
                    하는데, 그러면 이전 해의 정보를 대부분 잃는다.</li>
            </ul>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The difficulty of warm starting matters for control, because consecutive MPC problems are nearly equal. Operator splitting methods such as{" "}
                <Link to={to("/algo/admm")}>ADMM</Link> (Stellato et al., 2020) and active-set methods exploit this better. The solver shown here uses dense matrices and reports
                infeasibility only indirectly, by the divergence of the multipliers or the failure to converge within 40 iterations. The theory requires convexity, and <Link to={to("/algo/sqp")}>sequential quadratic programming</Link> solves nonconvex problems by a sequence of convex ones. The same method with −log det as barrier solves <Link to={to("/algo/semidefinite-programming")}>semidefinite programs</Link>. For P with a negative eigenvalue the
                matrix may be indefinite, and the iteration can approach a point that satisfies the KKT conditions without being a minimum.
            </p>} ko={<p>
                연속한 MPC 문제는 서로 거의 같으므로 warm start가 어렵다는 점은 제어에서 중요한 한계이다. <Link to={to("/algo/admm")}>ADMM</Link>(Stellato et al., 2020)과 같은 operator splitting
                방법이나 active-set 방법이 이 점을 더 잘 이용한다. 여기에 보인 solver는 dense matrix를 쓰며, infeasibility는 multiplier의 발산이나
                40회 안에 수렴하지 못한 사실로 간접적으로만 알린다. 이론에는 convexity가 필요하다. Convex가 아닌 문제는 <Link to={to("/algo/sqp")}>sequential quadratic programming</Link>에서 convex QP를 차례로 풀어 다룬다. Barrier로 −log det를 쓰면 같은 방법으로 <Link to={to("/algo/semidefinite-programming")}>semidefinite program</Link>을 풀 수 있다. P에 음의 eigenvalue가 있으면 행렬이 indefinite일 수 있고, 최솟값이 아니면서 KKT 조건을
                만족하는 점으로 수렴할 수 있다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/convex/qp.py", code: python}, {path: "python/copt/convex/barrier.py", code: barrier},
                {path: "document/src/engine/qp.ts", code: typescript},
            ]}/>
            <References works={["boyd", "nesterov", "mehrotra", "nocedal", "osqp"]}/>
        </>
    )
}

export default InteriorPoint
