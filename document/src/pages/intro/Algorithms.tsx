import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import {Definition, Example, Theorem, Proof} from "../../ui/Statement"

const Algorithms = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Only a few optimization problems have a closed-form solution. The others are solved by iterative methods, which produce a sequence of
                points that converges to the optimum. The methods differ in the information used at each iteration, in the cost of an iteration and in
                the rate of convergence.
            </p>} ko={<p>
                Closed-form solution이 있는 optimization problem은 드물다. 나머지는 optimum으로 수렴하는 점들의 수열을 만드는 iterative method로 푼다. 방법에
                따라 iteration마다 쓰는 정보, iteration 하나의 계산량, convergence rate가 다르다.
            </p>}/>

            <h2>{t("Iterative Methods", "Iterative method")}</h2>
            <Equation x="x^{(k+1)} = x^{(k)} + t^{(k)} \Delta x^{(k)}, \qquad f(x^{(k)}) \to p^\star" terms={[
                ["x^{(k)}", t("iterate k", "k번째 iterate")],
                ["\\Delta x^{(k)}", t("search direction", "search direction")],
                ["t^{(k)}", t("step size, chosen by a line search", "step size. Line search로 정한다")],
                ["f", t("objective function", "objective function")],
                ["p^\\star", t("optimal value", "optimal value")],
            ]}/>
            <T en={<p>
                Given are the objective f, routines that return its derivatives, and a start <M x="x^{(0)}"/>. Sought is a point whose objective value is close to p*. The method cannot see the whole function. It knows only the values and derivatives at the points it has visited, and both
                the direction and the stopping test have to be computed from them. For a differentiable convex function the condition <M x="\nabla f(x) = 0"/> identifies a global minimum. For a nonconvex function the same methods find at best a local one.
            </p>} ko={<p>
                Objective function f, 그 도함수를 계산하는 함수, 시작점 <M x="x^{(0)}"/>이 주어지고, objective value가 p*에 가까운 점을 구한다. 함수 전체의 모양은 알 수 없다. 지나온 점에서의 함숫값과 도함수만 알 수 있으며, 방향과 종료 조건은 모두 이 값으로 정해야
                한다. 미분 가능한 convex function에서는 <M x="\nabla f(x) = 0"/>인 점이 global minimum이다. Convex가 아닌 함수에서는 같은 방법으로 기껏해야 local minimum을 찾는다.
            </p>}/>

            <h2>{t("Descent Directions", "Descent direction")}</h2>
            <Definition title="descent direction">
                <T en={<p>A direction Δx is a <b>descent direction</b> of f at x if <M x="\nabla f(x)^\top \Delta x < 0"/>.</p>}
                   ko={<p><M x="\nabla f(x)^\top \Delta x < 0"/>인 방향 Δx를 x에서 f의 <b>descent direction</b>이라고 한다.</p>}/>
            </Definition>
            <Theorem>
                <T en={<p>
                    Along a descent direction f decreases for every sufficiently small step size t &gt; 0. For <M x="\nabla f(x) \ne 0"/> and any positive definite matrix M, <M x="\Delta x = -M^{-1} \nabla f(x)"/> is a descent direction.
                </p>} ko={<p>
                    Descent direction으로 움직이면 충분히 작은 모든 step size t &gt; 0에서 f가 감소한다. <M x="\nabla f(x) \ne 0"/>이면 임의의 positive definite 행렬 M에 대해 <M x="\Delta x = -M^{-1} \nabla f(x)"/>는 descent direction이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    By the definition of the derivative, <M x="f(x + t\Delta x) = f(x) + t\, \nabla f(x)^\top \Delta x + o(t)"/>. The linear term is negative and dominates the remainder for small t. For the second statement{" "}
                    <M x="\nabla f^\top \Delta x = -\nabla f^\top M^{-1} \nabla f < 0"/>, because the inverse of a positive definite matrix is positive definite. ∎
                </p>} ko={<p>
                    미분의 정의에 의해 <M x="f(x + t\Delta x) = f(x) + t\, \nabla f(x)^\top \Delta x + o(t)"/>이다. 1차 항은 음수이고 t가 작으면 나머지 항보다 크기가 크다. 둘째 주장에서는 positive definite 행렬의 역행렬도 positive definite이므로{" "}
                    <M x="\nabla f^\top \Delta x = -\nabla f^\top M^{-1} \nabla f < 0"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The matrix M = I gives gradient descent and <M x="M = \nabla^2 f(x)"/> gives Newton&apos;s method. The theorem holds only for small steps, which are slow, so a line search looks for a step size that is as large as possible but still reduces f sufficiently.
            </p>} ko={<p>
                M = I이면 gradient descent, <M x="M = \nabla^2 f(x)"/>이면 Newton&apos;s method이다. 이 정리는 작은 step에서만 성립하고 작은 step으로는 느리게 진행하므로, line search로 f를 충분히 줄이면서 되도록 큰 step size를 찾는다.
            </p>}/>

            <h2>{t("Rate of Convergence", "Convergence rate")}</h2>
            <Definition title={t("linear and quadratic convergence", "linear convergence와 quadratic convergence")}>
                <T en={<p>Let <M x="e_k \ge 0"/> be the error of iterate k. With constants c and C the error converges</p>} ko={<p>k번째 iterate의 오차를 <M x="e_k \ge 0"/>이라고 하자. 상수 c, C에 대해 다음과 같이 정의한다.</p>}/>
                <Equation x="\text{linearly: } \; e_{k+1} \le c\, e_k, \;\; 0 < c < 1, \qquad\qquad \text{quadratically: } \; e_{k+1} \le C e_k^2, \;\; e_k \to 0" terms={[
                    ["e_k", t("error of iterate k, for example ‖x⁽ᵏ⁾ − x*‖ or f(x⁽ᵏ⁾) − p*", "k번째 iterate의 오차. 예를 들어 ‖x⁽ᵏ⁾ − x*‖ 또는 f(x⁽ᵏ⁾) − p*")], ["c", t("new term: factor by which the error shrinks per iteration", "새로 추가된 항. iteration마다 오차가 줄어드는 비율")], ["C", t("new term: positive constant", "새로 추가된 항. 양의 상수")],
                ]}/>
            </Definition>
            <T en={<p>
                With linear convergence <M x="e_k \le c^k e_0"/>, so reducing the error by a factor of 10⁶ takes at most about <M x="6 \ln 10 / \ln(1/c)"/> iterations: 48 for c = 0.75 and 1375 for c = 0.99. Every further digit costs the same number of iterations. With quadratic convergence the number of correct
                digits roughly doubles per iteration once <M x="C e_k < 1"/>.
            </p>} ko={<p>
                Linear convergence에서는 <M x="e_k \le c^k e_0"/>이므로 오차를 10⁶분의 1로 줄이는 데 최대 약 <M x="6 \ln 10 / \ln(1/c)"/>번의 iteration이 필요하다. c = 0.75이면 48번, c = 0.99이면 1375번이다. 유효 숫자를 한 자리 늘리는 데 드는 iteration 수는 항상 같다.
                Quadratic convergence에서는 <M x="C e_k < 1"/>이 된 뒤로 iteration마다 정확한 자릿수가 대략 두 배가 된다.
            </p>}/>
            <Example title="f(x) = x − ln x">
                <T en={<p>
                    The derivatives are <M x="f' = 1 - 1/x"/> and <M x="f'' = 1/x^2"/>, and the minimum lies at x = 1. Newton&apos;s method with t = 1 gives <M x="x^+ = x - f'/f'' = 2x - x^2"/>. The error e = 1 − x then satisfies <M x="e^+ = 1 - 2x + x^2 = e^2"/> exactly. Gradient
                    descent with t = 0.25 gives <M x="x^+ = x - 0.25(1 - 1/x)"/>. Near the minimum its error is multiplied by <M x="1 - t f''(1) = 0.75"/>.
                </p>} ko={<p>
                    도함수는 <M x="f' = 1 - 1/x"/>, <M x="f'' = 1/x^2"/>이고 최솟값은 x = 1에 있다. t = 1인 Newton&apos;s method에서는 <M x="x^+ = x - f'/f'' = 2x - x^2"/>이다. 따라서 오차 e = 1 − x는 정확히 <M x="e^+ = 1 - 2x + x^2 = e^2"/>을 만족한다.
                    t = 0.25인 gradient descent에서는 <M x="x^+ = x - 0.25(1 - 1/x)"/>이고, 최소점 근처에서 오차는 iteration마다 <M x="1 - t f''(1) = 0.75"/>배가 된다.
                </p>}/>
                <table>
                    <caption>{t("Error 1 − x, start x = 0.5", "오차 1 − x. 시작점 x = 0.5")}</caption>
                    <thead><tr><th>k</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead>
                    <tbody>
                        <tr><th>gradient descent</th><td>0.5</td><td>0.25</td><td>0.167</td><td>0.117</td><td>0.084</td><td>0.061</td></tr>
                        <tr><th>Newton</th><td>0.5</td><td>0.25</td><td>0.0625</td><td>0.0039</td><td>1.5 × 10⁻⁵</td><td>2.3 × 10⁻¹⁰</td></tr>
                    </tbody>
                </table>
                <T en={<p>
                    The fast convergence is local. From x = 3 the same Newton step gives 2 · 3 − 9 = −3, where f is not defined. A line search is needed to obtain convergence from distant starts.
                </p>} ko={<p>
                    이 빠른 수렴은 local한 성질이다. x = 3에서 같은 Newton step을 쓰면 2 · 3 − 9 = −3이 되는데, 여기서는 f가 정의되지 않는다. 멀리 있는 시작점에서도 수렴하려면 line search가 필요하다.
                </p>}/>
            </Example>

            <h2>{t("Choice of a Method", "방법의 선택")}</h2>
            <T en={<p>
                The total effort is the number of iterations times the cost of one iteration. For n variables a gradient step costs O(n) operations in addition to the gradient itself, whereas a Newton step solves a linear system in O(n³) for a dense Hessian. Newton&apos;s method pays off for problems of moderate size, for high accuracy and for Hessians with a structure that
                can be exploited, as in optimal control. Gradient methods are used when n is very large or low accuracy is sufficient.
            </p>} ko={<p>
                전체 계산량은 iteration 수와 iteration 하나의 계산량을 곱한 것이다. 변수가 n개일 때 gradient step에는 gradient를 구하는 계산 외에 O(n)이 들고, Newton step에서는 dense Hessian의 linear system을 푸는 데 O(n³)이 든다. Newton&apos;s method는 문제의 크기가
                크지 않을 때, 높은 정확도가 필요할 때, 최적 제어 문제처럼 Hessian의 구조를 이용할 수 있을 때 유리하다. n이 매우 크거나 낮은 정확도로 충분하면 gradient method를 쓴다.
            </p>}/>
            <T en={<p>
                Gradient descent uses first derivatives and depends on the condition number of the problem. Newton&apos;s method also uses second
                derivatives and converges quadratically near the optimum, at the cost of a linear system in every iteration. With equality constraints this system becomes the
                KKT system, whose sparsity decides the cost of a control problem over a horizon. If the cost is a sum of squares, the Gauss-Newton method
                replaces the second derivatives by products of first derivatives, and a trust region limits the step. Interior-point methods
                extend Newton&apos;s method to inequality constraints. The QP solver of this site is an interior-point method, and the MPC and CBF pages
                call it at every sampling instant. Augmented Lagrangian methods move the constraints into the cost together with estimates of the multipliers. ADMM, derived
                from them, solves a QP with one matrix factorization and many inexpensive iterations. Sequential quadratic programming treats nonconvex problems by a sequence of QPs.
            </p>} ko={<p>
                Gradient descent는 1차 미분만 쓰며 수렴 속도가 문제의 condition number에 좌우된다. Newton&apos;s method는 2차 미분도 쓰고 optimum 근처에서
                quadratic convergence를 보이지만, iteration마다 linear system을 풀어야 한다. 등식 제약이 있으면 이 linear system은 KKT system이 되며, horizon이 있는 제어 문제의 계산량은 그
                sparsity에 좌우된다. 비용이 제곱합이면 Gauss-Newton method에서 2차 미분 대신 1차 미분의 곱을 쓰고, trust region으로 step을 제한한다. Interior-point method는 Newton&apos;s method를 inequality
                constraint가 있는 문제로 확장한다. 이 사이트의 QP solver는 interior-point method이며, MPC와 CBF 페이지는 sampling instant마다 이 solver를
                실행한다. Augmented Lagrangian method는 multiplier의 추정값과 함께 제약을 비용에 넣는다. 여기서 유도한 ADMM은 행렬을 한 번만 분해하고 값싼 iteration을 여러 번 반복해 QP를 푼다. Sequential quadratic
                programming은 convex가 아닌 문제를 QP의 수열로 바꾸어 푼다.
            </p>}/>

            <PageTable section="algorithms" questions={{
                "descent": {en: "How are the direction and the step size chosen, and how fast is the convergence?", ko: "방향과 step size를 어떻게 정하며, 얼마나 빨리 수렴하는가?"},
                "kkt-systems": {en: "How is a Newton step computed under equality constraints, and why does the order of elimination matter?", ko: "등식 제약이 있을 때 Newton step을 어떻게 계산하며, 소거 순서가 왜 중요한가?"},
                "nonlinear-least-squares": {en: "How are least-squares problems with a nonlinear residual solved without second derivatives?", ko: "Residual이 nonlinear인 least squares를 2차 미분 없이 어떻게 푸는가?"},
                "interior-point": {en: "How are inequality constraints handled with Newton's method?", ko: "Newton's method로 inequality constraint를 어떻게 다루는가?"},
                "augmented-lagrangian": {en: "How can constraints be moved into the cost without an infinite weight?", ko: "가중치를 무한대로 보내지 않고 제약을 비용에 넣는 방법은 무엇인가?"},
                "admm": {en: "How is a QP solved with a single matrix factorization, and when is this faster than an interior-point method?", ko: "행렬을 한 번만 분해해서 QP를 어떻게 풀며, 언제 interior-point method보다 유리한가?"},
                "sqp": {en: "How are problems with nonconvex constraints solved by a sequence of QPs?", ko: "Convex가 아닌 제약이 있는 문제를 QP의 수열로 어떻게 푸는가?"},
            }}/>
        </>
    )
}

export default Algorithms
