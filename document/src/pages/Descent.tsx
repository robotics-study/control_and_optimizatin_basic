import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import DescentLab from "../views/DescentLab"
import python from "../../../python/copt/convex/descent.py?raw"
import typescript from "../engine/descent.ts?raw"

const Descent = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Without constraints, minimizing a smooth convex function means solving ∇f(x) = 0. For a quadratic this is one linear system. For other functions it is a
                system of nonlinear equations that is solved by iteration. This page derives gradient descent and Newton's method, proves how fast they converge, and
                measures both on the functions of the earlier page (Boyd and Vandenberghe, 2004, chapter 9). The next page adds
                equality constraints to the Newton step, and <Link to={to("/algo/interior-point")}>interior-point methods</Link> reduce problems with inequalities to it.
            </p>} ko={<p>
                제약이 없을 때 매끄러운 convex function을 최소화하는 것은 ∇f(x) = 0을 푸는 것과 같다. Quadratic function에서는 선형 방정식 하나이지만, 그 밖의 함수에서는
                반복으로 풀어야 하는 비선형 연립 방정식이다. 이 페이지에서는 gradient descent와 Newton's method를 유도하고, 수렴 속도를 증명하고, 앞에서 다룬 함수로 두 방법을
                측정한다(Boyd와 Vandenberghe, 2004, 9장). 다음 페이지에서는 Newton step에 등식 제약을 더하고,{" "}
                <Link to={to("/algo/interior-point")}>interior-point method</Link>는 부등식 제약이 있는 문제를 이 Newton step으로 바꾼다.
            </p>}/>

            <h2>{t("Assumptions", "가정")}</h2>
            <T en={<p>
                Given are a starting point <M x="x^{(0)}"/> and functions that evaluate f, its gradient and, for Newton's method, its Hessian. Sought is a
                point with <M x="f(x) - p^\star \le \varepsilon"/>. On the sublevel set <M x="S = \{x : f(x) \le f(x^{(0)})\}"/>, which all iterates of a descent method stay in,
                f is assumed to be strongly convex and smooth:
            </p>} ko={<p>
                시작점 <M x="x^{(0)}"/>과, f, gradient, 그리고 Newton's method에서는 Hessian을 계산하는 함수가 주어진다. 구하는 것은{" "}
                <M x="f(x) - p^\star \le \varepsilon"/>인 점이다. Descent method의 iterate는 모두 sublevel set{" "}
                <M x="S = \{x : f(x) \le f(x^{(0)})\}"/> 안에 머문다. f가 S에서 strongly convex이고 smooth하다고 가정한다.
            </p>}/>
            <Equation x="m I \preceq \nabla^2 f(x) \preceq M I \quad \forall x \in S, \qquad \kappa = \frac{M}{m}" terms={[
                ["m, M", t("bounds on the eigenvalues of the Hessian, m > 0", "Hessian eigenvalue의 하한과 상한. m > 0")], ["S", t("sublevel set of the starting point, assumed closed", "시작점의 sublevel set. 닫힌 집합으로 가정한다")],
                ["\\kappa", t("new term: condition number, at least 1", "새로 추가된 항. condition number. 1 이상이다")], ["I", t("identity matrix", "단위 행렬")],
            ]}/>
            <T en={<p>
                The functions page derived three consequences, which are used repeatedly below: the bounds{" "}
                <M x="\tfrac{1}{2M} \lVert \nabla f(x) \rVert^2 \le f(x) - p^\star \le \tfrac{1}{2m} \lVert \nabla f(x) \rVert^2"/> and the quadratic upper bound{" "}
                <M x="f(y) \le f(x) + \nabla f(x)^\top (y-x) + \tfrac{M}{2} \lVert y - x \rVert^2"/>. The constants enter the analysis only. The algorithms do not
                need to know them.
            </p>} ko={<p>
                Convex function 페이지에서 유도한 결과를 아래에서 거듭 쓴다. 오차의 범위{" "}
                <M x="\tfrac{1}{2M} \lVert \nabla f(x) \rVert^2 \le f(x) - p^\star \le \tfrac{1}{2m} \lVert \nabla f(x) \rVert^2"/>과 quadratic 상한{" "}
                <M x="f(y) \le f(x) + \nabla f(x)^\top (y-x) + \tfrac{M}{2} \lVert y - x \rVert^2"/>이다. 두 상수는 분석에만 쓰이며 알고리즘이 그 값을 알 필요는
                없다.
            </p>}/>

            <h2>{t("Descent Methods and Line Search", "Descent method와 line search")}</h2>
            <Equation x="x \leftarrow x + t \, \Delta x, \qquad \nabla f(x)^\top \Delta x < 0" terms={[
                ["x", t("current iterate", "현재 iterate")], ["\\Delta x", t("search direction, along which f decreases at first", "search direction. 처음에는 이 방향으로 f가 감소한다")],
                ["t", t("step size", "step size")], ["\\nabla f(x)", t("gradient at x", "x에서의 gradient")],
            ]}/>
            <T en={<p>
                The inequality is necessary: by the first-order condition, <M x="f(x + t \Delta x) \ge f(x) + t \nabla f(x)^\top \Delta x"/>, so a direction with a
                nonnegative product never decreases f. An exact line search minimizes f along the ray. It is used when this one-dimensional problem has a cheap
                solution. In general the step size comes from backtracking (Armijo, 1966). Starting at t = 1, t is multiplied by β until the decrease reaches the
                fraction α of the linear prediction:
            </p>} ko={<p>
                이 부등식은 필요조건이다. 1차 조건에 의해 <M x="f(x + t \Delta x) \ge f(x) + t \nabla f(x)^\top \Delta x"/>이므로, 내적이 0 이상인 방향으로는 f가 결코
                감소하지 않는다. Exact line search는 이 반직선 위에서 f를 최소화하며, 1차원 문제를 싸게 풀 수 있을 때 쓴다. 일반적으로는 step size를 backtracking으로
                정한다(Armijo, 1966). t = 1에서 시작하여, 감소량이 선형 예측의 α배에 이를 때까지 t에 β를 곱한다.
            </p>}/>
            <Equation x="f(x + t \Delta x) \;\le\; f(x) + \alpha \, t \, \nabla f(x)^\top \Delta x" terms={[
                ["\\alpha", t("new term: accepted fraction of the predicted decrease, between 0 and 0.5", "새로 추가된 항. 예측한 감소량 가운데 요구하는 비율. 0과 0.5 사이")],
                ["\\beta", t("new term: factor by which t shrinks, between 0 and 1", "새로 추가된 항. t를 줄이는 비율. 0과 1 사이")],
                ["\\nabla f(x)^\\top \\Delta x", t("slope of f along the direction, negative", "search direction으로의 f의 기울기. 음수")],
            ]}/>
            <Theorem title={t("backtracking terminates", "backtracking의 종료")}>
                <T en={<p>
                    For <M x="\Delta x = -\nabla f(x)"/> and 0 &lt; α &lt; ½ the condition holds for every t ≤ 1/M, so backtracking returns{" "}
                    <M x="t \ge \min\{1, \beta/M\}"/>.
                </p>} ko={<p>
                    <M x="\Delta x = -\nabla f(x)"/>이고 0 &lt; α &lt; ½이면 t ≤ 1/M인 모든 t에서 조건이 성립한다. 따라서 backtracking이 돌려주는 값은{" "}
                    <M x="t \ge \min\{1, \beta/M\}"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The quadratic upper bound at <M x="y = x - t \nabla f(x)"/> is{" "}
                    <M x="f(y) \le f(x) - t (1 - \tfrac{Mt}{2}) \lVert \nabla f(x) \rVert^2"/>. For t ≤ 1/M the factor in parentheses is at least ½ &gt; α, which
                    is the condition. Either t = 1 is accepted, or the last rejected value t/β exceeded 1/M. ∎
                </p>} ko={<p>
                    <M x="y = x - t \nabla f(x)"/>에서 quadratic 상한은 <M x="f(y) \le f(x) - t (1 - \tfrac{Mt}{2}) \lVert \nabla f(x) \rVert^2"/>이다. t ≤ 1/M이면
                    괄호 안의 값이 ½ 이상이고 α보다 크므로 조건이 성립한다. t = 1이 받아들여지거나, 마지막으로 거부된 값 t/β가 1/M보다 크다. ∎
                </p>}/>
            </Proof>

            <h2>Gradient descent</h2>
            <T en={<p>
                The direction is <M x="\Delta x = -\nabla f(x)"/>. Among all directions of unit length it has the most negative slope, by the Cauchy–Schwarz inequality. If the eigenvalues of the
                Hessian lie between m &gt; 0 and M, the error decreases by a constant factor per iteration.
            </p>} ko={<p>
                Search direction은 <M x="\Delta x = -\nabla f(x)"/>이다. Cauchy–Schwarz 부등식에 의해 길이가 1인 방향 가운데 기울기가 가장 작은 방향이다. Hessian의
                eigenvalue가 m &gt; 0과 M 사이에 있으면 오차는 반복마다 일정한 비율로 줄어든다.
            </p>}/>
            <Theorem title={t("linear convergence", "선형 수렴")}>
                <Equation x="\begin{gathered} f(x^{(k)}) - p^\star \;\le\; c^k \big( f(x^{(0)}) - p^\star \big), \\ c = \begin{cases} 1 - m/M & \text{exact line search, or } t = 1/M \\ 1 - \min\{ 2 m \alpha, \; 2 \beta \alpha m / M \} & \text{backtracking} \end{cases} \end{gathered}" terms={[
                    ["x^{(k)}", t("iterate after k steps", "k번째 iterate")], ["p^\\star", t("minimum of f", "f의 최솟값")],
                    ["m, M", t("bounds on the eigenvalues of the Hessian", "Hessian eigenvalue의 하한과 상한")],
                    ["\\alpha, \\beta", t("parameters of the line search", "line search의 parameter")], ["c", t("new term: bound on the factor by which the error shrinks per iteration", "새로 추가된 항. 한 반복에서 오차가 줄어드는 비율의 상한")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    For t = 1/M the bound of the previous proof becomes <M x="f(x^+) \le f(x) - \tfrac{1}{2M} \lVert \nabla f(x) \rVert^2"/>. An exact line search is at
                    least as good as this t. Subtract p* and insert <M x="\lVert \nabla f(x) \rVert^2 \ge 2m (f(x) - p^\star)"/>:
                </p></>} ko={<><p>
                    t = 1/M이면 앞 증명의 상한은 <M x="f(x^+) \le f(x) - \tfrac{1}{2M} \lVert \nabla f(x) \rVert^2"/>이다. Exact line search의 결과는 이보다 나쁘지
                    않다. 양변에서 p*를 빼고 <M x="\lVert \nabla f(x) \rVert^2 \ge 2m (f(x) - p^\star)"/>를 대입한다.
                </p></>}/>
                <Equation x="f(x^+) - p^\star \le \Big( 1 - \frac{m}{M} \Big) \big( f(x) - p^\star \big)" terms={[
                    ["x, x^+", t("iterate before and after the step", "step 전과 후의 iterate")], ["m, M", t("bounds on the eigenvalues of the Hessian", "Hessian eigenvalue의 하한과 상한")],
                ]}/>
                <T en={<p>
                    With backtracking the accepted step satisfies <M x="f(x^+) \le f(x) - \alpha t \lVert \nabla f(x) \rVert^2"/> with{" "}
                    <M x="t \ge \min\{1, \beta/M\}"/>, and the same substitution gives the second factor. ∎
                </p>} ko={<p>
                    Backtracking으로 받아들인 step은 <M x="t \ge \min\{1, \beta/M\}"/>이면서{" "}
                    <M x="f(x^+) \le f(x) - \alpha t \lVert \nabla f(x) \rVert^2"/>을 만족한다. 같은 식을 대입하면 두 번째 비율을 얻는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Since <M x="-\log(1 - m/M) \ge m/M"/>, the accuracy ε is reached after at most <M x="\kappa \log\big((f(x^{(0)}) - p^\star)/\varepsilon\big)"/> iterations with t = 1/M.
                The number of iterations grows roughly in proportion to the condition number and only logarithmically with the accuracy.
            </p>} ko={<p>
                <M x="-\log(1 - m/M) \ge m/M"/>이므로 t = 1/M에서는 <M x="\kappa \log\big((f(x^{(0)}) - p^\star)/\varepsilon\big)"/>회 이내에 정확도 ε에 이른다. 반복 수는
                대략 condition number에 비례하여 늘어나고, 정확도에 대해서는 로그로만 늘어난다.
            </p>}/>
            <Example title={t("the zigzag on a quadratic", "quadratic function에서의 지그재그")}>
                <T en={<p>
                    Let <M x="f(x) = \tfrac12 (x_1^2 + \gamma x_2^2)"/> with γ &gt; 1, so κ = γ, and start at (γ, 1) with an exact line search. At a point{" "}
                    <M x="r (\gamma, \pm 1)"/> the gradient is <M x="g = r(\gamma, \pm\gamma)"/>, and the best step size is{" "}
                    <M x="t = g^\top g / (g^\top \nabla^2 f \, g) = 2/(1 + \gamma)"/>. The next point is therefore of the same form with the opposite sign and a smaller
                    r:
                </p>} ko={<p>
                    γ &gt; 1인 <M x="f(x) = \tfrac12 (x_1^2 + \gamma x_2^2)"/>에서는 κ = γ이다. (γ, 1)에서 시작하여 exact line search를 쓴다. 점{" "}
                    <M x="r (\gamma, \pm 1)"/>에서 gradient는 <M x="g = r(\gamma, \pm\gamma)"/>이고, 가장 좋은 step size는{" "}
                    <M x="t = g^\top g / (g^\top \nabla^2 f \, g) = 2/(1 + \gamma)"/>이다. 따라서 다음 점은 부호가 바뀌고 r이 작아진 같은 형태이다.
                </p>}/>
                <Equation x="x^{(k)} = \Big( \frac{\gamma - 1}{\gamma + 1} \Big)^{\!k} \begin{bmatrix} \gamma \\ (-1)^k \end{bmatrix}, \qquad \frac{f(x^{(k+1)})}{f(x^{(k)})} = \Big( \frac{\gamma - 1}{\gamma + 1} \Big)^{\!2}" terms={[
                    ["\\gamma", t("curvature along x₂, equal to the condition number", "x₂ 방향의 curvature. Condition number와 같다")], ["k", t("iteration", "반복 횟수")],
                ]}/>
                <T en={<p>
                    For γ = 10 the first iterates are (10, 1), (8.18, −0.82), (6.69, 0.67) with the values 55, 36.8, 24.6, each 0.669 times the previous
                    one. For γ = 100 the factor is 0.961. The gradient is dominated by the component with the large curvature, so the steps mainly follow x₂ and
                    its sign changes in every step.
                </p>} ko={<p>
                    γ = 10이면 처음 iterate는 (10, 1), (8.18, −0.82), (6.69, 0.67)이고 함숫값은 55, 36.8, 24.6으로 매번 0.669배가 된다. γ = 100이면 비율이
                    0.961이다. Gradient에서는 curvature가 큰 x₂ 성분의 비중이 크므로, step은 주로 x₂ 방향을 향하고 x₂의 부호가 매번 바뀐다.
                </p>}/>
            </Example>
            <T en={<p>
                If m = 0, the linear rate is lost, but the method still converges when a minimizer exists.
            </p>} ko={<p>m = 0이면 선형 수렴은 보장되지 않지만, minimizer가 있으면 여전히 수렴한다.</p>}/>
            <Theorem title={t("rate without strong convexity", "strong convexity가 없을 때의 수렴")}>
                <T en={<p>Let f be convex and M-smooth on the whole space with a minimizer x*. For t = 1/M</p>}
                   ko={<p>f가 전체 공간에서 convex이고 M-smooth이며 minimizer x*가 있다고 하자. t = 1/M이면 다음이 성립한다.</p>}/>
                <Equation x="f(x^{(k)}) - p^\star \le \frac{M \lVert x^{(0)} - x^\star \rVert^2}{2k}" terms={[
                    ["M", t("smoothness constant", "smoothness의 상수")], ["x^\\star", t("minimizer", "minimizer")], ["k", t("number of iterations", "반복 횟수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Combine the decrease per step with the first-order condition <M x="f(x) \le p^\star + \nabla f(x)^\top (x - x^\star)"/> and complete the square:
                </p>} ko={<p>
                    한 step의 감소량과 1차 조건 <M x="f(x) \le p^\star + \nabla f(x)^\top (x - x^\star)"/>를 결합하고 완전제곱식으로 정리한다.
                </p>}/>
                <Equation x="f(x^+) - p^\star \le \nabla f(x)^\top (x - x^\star) - \tfrac{1}{2M} \lVert \nabla f(x) \rVert^2 = \tfrac{M}{2} \big( \lVert x - x^\star \rVert^2 - \lVert x^+ - x^\star \rVert^2 \big)" terms={[
                    ["x^+", t("next iterate, x − ∇f(x)/M", "다음 iterate. x − ∇f(x)/M")], ["x^\\star, p^\\star", t("minimizer and minimum", "minimizer와 최솟값")], ["M", t("smoothness constant", "smoothness의 상수")],
                ]}/>
                <T en={<p>
                    Summed over k iterations the right side telescopes to at most <M x="\tfrac{M}{2} \lVert x^{(0)} - x^\star \rVert^2"/>. As f decreases in every step, the
                    last error is at most the average of the k errors. ∎
                </p>} ko={<p>
                    k번의 반복에 대해 더하면 우변은 이웃한 항이 상쇄되어 <M x="\tfrac{M}{2} \lVert x^{(0)} - x^\star \rVert^2"/> 이하이다. f가 매번 감소하므로 마지막 오차는 k개
                    오차의 평균 이하이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Neither rate is the best possible for methods that use gradients only. Nesterov (2018, chapter 2) derives accelerated methods whose iteration count grows with{" "}
                <M x="\sqrt{\kappa}"/> instead of κ, and with <M x="1/k^2"/> instead of 1/k in the case m = 0.
            </p>} ko={<p>
                Gradient만 쓰는 방법 가운데 이 속도가 최선은 아니다. Nesterov(2018, 2장)는 반복 수가 κ가 아니라 <M x="\sqrt{\kappa}"/>에 따라 늘어나고, m = 0일 때는
                오차가 1/k이 아니라 <M x="1/k^2"/>에 따라 줄어드는 accelerated method를 유도한다.
            </p>}/>

            <h2>Newton's method</h2>
            <T en={<p>
                Gradient descent uses the slope only. Newton's method also uses the curvature: it minimizes the second-order model of f around x,{" "}
                <M x="\hat f(x + v) = f(x) + \nabla f(x)^\top v + \tfrac12 v^\top \nabla^2 f(x) v"/>. Setting the gradient with respect to v to zero gives
            </p>} ko={<p>
                Gradient descent는 기울기만 쓴다. Newton's method는 curvature도 써서 x 주변에서 f의 2차 모델{" "}
                <M x="\hat f(x + v) = f(x) + \nabla f(x)^\top v + \tfrac12 v^\top \nabla^2 f(x) v"/>를 최소화한다. v에 대한 gradient를 0으로 두면 다음을 얻는다.
            </p>}/>
            <Equation x="\Delta x_{\text{nt}} = -\nabla^2 f(x)^{-1} \nabla f(x), \qquad \lambda(x)^2 = \nabla f(x)^\top \nabla^2 f(x)^{-1} \nabla f(x)" terms={[
                ["\\Delta x_{\\text{nt}}", t("new term: Newton step", "새로 추가된 항. Newton step")], ["\\nabla^2 f(x)", t("Hessian at x", "x에서의 Hessian")],
                ["\\lambda(x)", t("new term: Newton decrement. λ²/2 estimates f(x) − p*", "새로 추가된 항. Newton decrement. λ²/2는 f(x) − p*의 추정값이다")],
            ]}/>
            <T en={<p>
                The decrement has three meanings. Inserting the step into the model shows <M x="f(x) - \min_v \hat f(x + v) = \lambda^2/2"/>, which is the stopping
                criterion. The slope along the step is <M x="\nabla f(x)^\top \Delta x_{\text{nt}} = -\lambda^2"/>, which is negative for a positive definite Hessian, so the
                Newton step is a descent direction, and this number enters the line search. Finally{" "}
                <M x="\lambda^2 = \Delta x_{\text{nt}}^\top \nabla^2 f(x) \Delta x_{\text{nt}}"/> is the squared length of the step measured by the Hessian.
            </p>} ko={<p>
                Newton decrement는 세 가지로 해석할 수 있다. Step을 모델에 대입하면 <M x="f(x) - \min_v \hat f(x + v) = \lambda^2/2"/>이며, 이 값을 종료 조건으로 쓴다.
                Step 방향의 기울기는 <M x="\nabla f(x)^\top \Delta x_{\text{nt}} = -\lambda^2"/>이다. Hessian이 positive definite이면 음수이므로 Newton step은 descent
                direction이고, 이 값이 line search에 들어간다. 또한 <M x="\lambda^2 = \Delta x_{\text{nt}}^\top \nabla^2 f(x) \Delta x_{\text{nt}}"/>는 Hessian으로 잰
                step의 길이의 제곱이다.
            </p>}/>
            <Theorem title="affine invariance">
                <T en={<p>
                    Let T be an invertible matrix and <M x="h(y) = f(Ty)"/>. If <M x="x = Ty"/>, the Newton steps satisfy{" "}
                    <M x="\Delta x_{\text{nt}} = T \Delta y_{\text{nt}}"/>, the decrements are equal, and the iterates of both problems correspond to each other.
                </p>} ko={<p>
                    T가 가역 행렬이고 <M x="h(y) = f(Ty)"/>라고 하자. <M x="x = Ty"/>이면 Newton step은{" "}
                    <M x="\Delta x_{\text{nt}} = T \Delta y_{\text{nt}}"/>를 만족하고, decrement가 같으며, 두 문제의 iterate가 서로 대응한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    By the chain rule <M x="\nabla h = T^\top \nabla f"/> and <M x="\nabla^2 h = T^\top \nabla^2 f \, T"/>. Hence{" "}
                    <M x="\Delta y_{\text{nt}} = -T^{-1} \nabla^2 f^{-1} T^{-\top} T^\top \nabla f = T^{-1} \Delta x_{\text{nt}}"/>, and T cancels in{" "}
                    <M x="\nabla h^\top \nabla^2 h^{-1} \nabla h"/> as well. The line search compares the same function values and selects the same t. ∎
                </p>} ko={<p>
                    Chain rule에 의해 <M x="\nabla h = T^\top \nabla f"/>, <M x="\nabla^2 h = T^\top \nabla^2 f \, T"/>이다. 따라서{" "}
                    <M x="\Delta y_{\text{nt}} = -T^{-1} \nabla^2 f^{-1} T^{-\top} T^\top \nabla f = T^{-1} \Delta x_{\text{nt}}"/>이고,{" "}
                    <M x="\nabla h^\top \nabla^2 h^{-1} \nabla h"/>에서도 T가 상쇄된다. Line search는 같은 함숫값을 비교하므로 같은 t를 고른다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Changing units or skewing the coordinates thus has no effect on Newton's method, whereas it changes κ and with it the speed of gradient descent. In the
                coordinates <M x="y = \nabla^2 f(x)^{1/2} x"/> the Hessian at x is the identity and the Newton step is the negative gradient. The conditioning of the
                Hessian matters only through rounding errors in the linear system.
            </p>} ko={<p>
                따라서 단위를 바꾸거나 좌표를 기울여도 Newton's method에는 영향이 없다. 반면 gradient descent에서는 κ가 달라져 속도가 변한다. 좌표{" "}
                <M x="y = \nabla^2 f(x)^{1/2} x"/>에서는 x에서의 Hessian이 단위 행렬이고 Newton step이 negative gradient와 같다. Hessian의 condition number는 선형 방정식을
                풀 때의 반올림 오차로만 영향을 준다.
            </p>}/>
            <Theorem title={t("convergence of Newton's method", "Newton's method의 수렴")}>
                <T en={<><p>
                    In addition to the assumptions above, let the Hessian be Lipschitz continuous on S,{" "}
                    <M x="\lVert \nabla^2 f(x) - \nabla^2 f(y) \rVert \le L \lVert x - y \rVert"/>, let 0 &lt; α &lt; ½ and{" "}
                    <M x="\eta = \min\{1, \, 3(1 - 2\alpha)\} \, m^2 / L"/>. Then
                </p><ul>
                    <li><b>damped Newton phase:</b> if <M x="\lVert \nabla f(x) \rVert \ge \eta"/>, one iteration decreases f by at least{" "}
                        <M x="\alpha \beta \eta^2 m / M^2"/>;</li>
                    <li><b>quadratically convergent phase:</b> if <M x="\lVert \nabla f(x) \rVert < \eta"/>, the line search accepts t = 1 in this and all later
                        iterations, and
                    </li></ul></>} ko={<><p>
                    앞의 가정에 더해 Hessian이 S에서 Lipschitz 연속, 즉 <M x="\lVert \nabla^2 f(x) - \nabla^2 f(y) \rVert \le L \lVert x - y \rVert"/>이고 0 &lt; α
                    &lt; ½이라고 하자. <M x="\eta = \min\{1, \, 3(1 - 2\alpha)\} \, m^2 / L"/>로 두면 다음이 성립한다.
                </p><ul>
                    <li><b>Damped Newton phase.</b> <M x="\lVert \nabla f(x) \rVert \ge \eta"/>이면 한 번의 반복으로 f가 적어도{" "}
                        <M x="\alpha \beta \eta^2 m / M^2"/>만큼 감소한다.</li>
                    <li><b>Quadratically convergent phase.</b> <M x="\lVert \nabla f(x) \rVert < \eta"/>이면 이 반복과 이후의 모든 반복에서 line search가 t = 1을
                        받아들이고, 다음이 성립한다.</li>
                </ul></>}/>
                <Equation x="\frac{L}{2m^2} \lVert \nabla f(x^+) \rVert \le \Big( \frac{L}{2m^2} \lVert \nabla f(x) \rVert \Big)^2" terms={[
                    ["L", t("new term: Lipschitz constant of the Hessian, 0 for a quadratic", "새로 추가된 항. Hessian의 Lipschitz 상수. Quadratic function이면 0이다")],
                    ["x^+", t("next iterate", "다음 iterate")], ["m", t("strong convexity constant", "strong convexity의 상수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    From <M x="\lambda^2 = \Delta x^\top \nabla^2 f \Delta x \ge m \lVert \Delta x \rVert^2"/> and the eigenvalue bounds,{" "}
                    <M x="\lVert \Delta x \rVert^2 \le \lambda^2/m"/> and{" "}
                    <M x="\lVert \nabla f \rVert^2 / M \le \lambda^2 \le \lVert \nabla f \rVert^2 / m"/>.
                </p><p>
                    <b>Damped phase.</b> The quadratic upper bound gives{" "}
                    <M x="f(x + t\Delta x) \le f(x) - t \lambda^2 + \tfrac{M}{2m} t^2 \lambda^2"/>. At t = m/M the right side is{" "}
                    <M x="f(x) - \tfrac12 t \lambda^2"/>, so the condition holds there and for all smaller t, and backtracking returns t ≥ βm/M. The decrease is at least{" "}
                    <M x="\alpha t \lambda^2 \ge \alpha \beta \tfrac{m}{M} \cdot \tfrac{\eta^2}{M}"/>.
                </p><p>
                    <b>Full steps are accepted.</b> Integrating the Lipschitz condition twice along the step gives
                </p></>} ko={<><p>
                    <M x="\lambda^2 = \Delta x^\top \nabla^2 f \Delta x \ge m \lVert \Delta x \rVert^2"/>과 eigenvalue의 범위에서{" "}
                    <M x="\lVert \Delta x \rVert^2 \le \lambda^2/m"/>, <M x="\lVert \nabla f \rVert^2 / M \le \lambda^2 \le \lVert \nabla f \rVert^2 / m"/>을 얻는다.
                </p><p>
                    <b>Damped phase.</b> Quadratic 상한에서 <M x="f(x + t\Delta x) \le f(x) - t \lambda^2 + \tfrac{M}{2m} t^2 \lambda^2"/>이다. t = m/M이면 우변이{" "}
                    <M x="f(x) - \tfrac12 t \lambda^2"/>이므로 이 값과 이보다 작은 모든 t에서 조건이 성립하고, backtracking은 t ≥ βm/M을 돌려준다. 따라서 감소량은
                    적어도 <M x="\alpha t \lambda^2 \ge \alpha \beta \tfrac{m}{M} \cdot \tfrac{\eta^2}{M}"/>이다.
                </p><p>
                    <b>t = 1이 받아들여지는 이유.</b> Lipschitz 조건을 step을 따라 두 번 적분하면 다음을 얻는다.
                </p></>}/>
                <Equation x="f(x + \Delta x) \le f(x) - \lambda^2 + \tfrac12 \lambda^2 + \tfrac{L}{6} \lVert \Delta x \rVert^3 \le f(x) - \lambda^2 \Big( \frac12 - \frac{L \lambda}{6 m^{3/2}} \Big)" terms={[
                    ["\\lambda", t("Newton decrement at x", "x에서의 Newton decrement")], ["L, m", t("Lipschitz constant of the Hessian and strong convexity constant", "Hessian의 Lipschitz 상수와 strong convexity의 상수")], ["\\Delta x", t("Newton step", "Newton step")],
                ]}/>
                <T en={<><p>
                    The bracket is at least α if <M x="\lambda \le 3(1-2\alpha) m^{3/2}/L"/>, and this follows from{" "}
                    <M x="\lambda \le \lVert \nabla f \rVert / \sqrt m"/> and <M x="\lVert \nabla f \rVert < \eta"/>.
                </p><p>
                    <b>Quadratic convergence.</b> Because <M x="\nabla f(x) + \nabla^2 f(x) \Delta x = 0"/>,
                </p></>} ko={<><p>
                    <M x="\lambda \le 3(1-2\alpha) m^{3/2}/L"/>이면 괄호 안의 값이 α 이상이며, 이 조건은 <M x="\lambda \le \lVert \nabla f \rVert / \sqrt m"/>과{" "}
                    <M x="\lVert \nabla f \rVert < \eta"/>에서 나온다.
                </p><p>
                    <b>Quadratic convergence.</b> <M x="\nabla f(x) + \nabla^2 f(x) \Delta x = 0"/>이므로 다음이 성립한다.
                </p></>}/>
                <Equation x="\lVert \nabla f(x^+) \rVert = \Big\lVert \int_0^1 \big( \nabla^2 f(x + s \Delta x) - \nabla^2 f(x) \big) \Delta x \, ds \Big\rVert \le \tfrac{L}{2} \lVert \Delta x \rVert^2 \le \tfrac{L}{2m^2} \lVert \nabla f(x) \rVert^2" terms={[
                    ["s", t("position along the step", "step 위의 위치")], ["x^+", t("next iterate x + Δx", "다음 iterate x + Δx")], ["L, m", t("Lipschitz constant of the Hessian and strong convexity constant", "Hessian의 Lipschitz 상수와 strong convexity의 상수")],
                ]}/>
                <T en={<p>
                    With <M x="\eta \le m^2/L"/> the scaled gradient <M x="a = \tfrac{L}{2m^2} \lVert \nabla f \rVert"/> is below ½, so its square is smaller and the
                    condition of the phase holds again at the next iterate. ∎
                </p>} ko={<p>
                    <M x="\eta \le m^2/L"/>이므로 <M x="a = \tfrac{L}{2m^2} \lVert \nabla f \rVert"/>는 ½보다 작다. 그 제곱은 더 작으므로 다음 iterate에서도 같은 조건이
                    성립한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The damped phase takes at most <M x="(f(x^{(0)}) - p^\star) M^2 / (\alpha \beta \eta^2 m)"/> iterations. In the second phase the scaled gradient is at most{" "}
                <M x="(1/2)^{2^l}"/> after l iterations, so the number of correct digits doubles each time and{" "}
                <M x="\log_2 \log_2 (\varepsilon_0/\varepsilon)"/> iterations with <M x="\varepsilon_0 = 2m^3/L^2"/> suffice. For ε/ε₀ = 10⁻¹⁹ that is six. The constants m, M and
                L change with the coordinates, although the method does not. This defect of the analysis is removed for <b>self-concordant</b>{" "}
                functions, which satisfy <M x="|g'''(s)| \le 2 g''(s)^{3/2}"/> along every line. For them Boyd and Vandenberghe (2004, section 9.6) derive a bound{" "}
                <M x="(f(x^{(0)}) - p^\star)/\gamma_{\text{ls}} + \log_2 \log_2(1/\varepsilon)"/> in which <M x="\gamma_{\text{ls}}"/> depends on α and β only. The logarithmic barrier of the <Link to={to("/algo/interior-point")}>interior-point methods</Link> is
                self-concordant.
            </p>} ko={<p>
                Damped phase는 최대 <M x="(f(x^{(0)}) - p^\star) M^2 / (\alpha \beta \eta^2 m)"/>회이다. 둘째 단계에서는 l번 반복한 뒤 위에서 정의한 a가{" "}
                <M x="(1/2)^{2^l}"/> 이하이므로 정확한 자릿수가 매번 두 배가 되고, <M x="\varepsilon_0 = 2m^3/L^2"/>일 때{" "}
                <M x="\log_2 \log_2 (\varepsilon_0/\varepsilon)"/>회면 충분하다. ε/ε₀ = 10⁻¹⁹이면 6회이다. 방법 자체는 좌표에 따라 변하지 않지만 상수 m, M, L은 좌표에 따라
                달라진다. 모든 직선 위에서 <M x="|g'''(s)| \le 2 g''(s)^{3/2}"/>을 만족하는 <b>self-concordant</b> function에서는 분석의 이 결함이 없어진다. Boyd와
                Vandenberghe(2004, 9.6절)는 이 경우에 <M x="(f(x^{(0)}) - p^\star)/\gamma_{\text{ls}} + \log_2 \log_2(1/\varepsilon)"/>이라는 상한을 유도하며,{" "}
                <M x="\gamma_{\text{ls}}"/>는 α와 β에만 의존한다. <Link to={to("/algo/interior-point")}>Interior-point method</Link>의 logarithmic barrier가 self-concordant이다.
            </p>}/>
            <Example title={t("both phases in one dimension", "1차원에서 보는 두 단계")}>
                <T en={<><p>
                    Let <M x="f(x) = x - \log x"/> for x &gt; 0, with f′ = 1 − 1/x, f″ = 1/x² and the minimum p* = 1 at x = 1. The Newton step is{" "}
                    <M x="\Delta x = x - x^2"/>, the decrement satisfies <M x="\lambda^2 = (x-1)^2"/>, and a full step gives <M x="x^+ = 2x - x^2"/>, that is{" "}
                    <M x="1 - x^+ = (1 - x)^2"/>. The error is squared exactly, but only from 0 &lt; x &lt; 2 does the full step stay in the domain.
                </p><p>
                    Start at x = 3 with α = 0.1 and β = 0.5. Here Δx = −6 and λ² = 4. The trial points −3 and 0 lie outside the domain, where f = +∞. At t = 0.25 the
                    point is 1.5 with f = 1.0945, below the required 1.9014 − 0.1 · 0.25 · 4 = 1.8014. This was the damped phase. From then on t = 1 is
                    accepted:
                </p></>} ko={<><p>
                    x &gt; 0에서 <M x="f(x) = x - \log x"/>라고 하자. f′ = 1 − 1/x, f″ = 1/x²이고 x = 1에서 최솟값 p* = 1을 갖는다. Newton step은{" "}
                    <M x="\Delta x = x - x^2"/>, decrement는 <M x="\lambda^2 = (x-1)^2"/>이다. t = 1이면 <M x="x^+ = 2x - x^2"/>, 즉{" "}
                    <M x="1 - x^+ = (1 - x)^2"/>이다. 오차가 정확히 제곱이 되지만, t = 1인 step이 정의역 안에 남는 것은 0 &lt; x &lt; 2일 때뿐이다.
                </p><p>
                    α = 0.1, β = 0.5로 x = 3에서 시작한다. Δx = −6, λ² = 4이다. t = 1과 t = 0.5에서 만나는 점 −3과 0은 정의역 밖이므로 f = +∞이다. t = 0.25이면 점은 1.5이고 f
                    = 1.0945이다. 이는 요구값 1.9014 − 0.1 · 0.25 · 4 = 1.8014보다 작으므로 받아들인다. 여기까지가 damped phase이고, 이후에는 t = 1이 받아들여진다.
                </p></>}/>
                <table>
                    <thead><tr><th>k</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead>
                    <tbody>
                        <tr><th>x</th><td>3</td><td>1.5</td><td>0.75</td><td>0.9375</td><td>0.99609</td><td>0.9999847</td></tr>
                        <tr><th>t</th><td>0.25</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
                        <tr><th>f(x) − p*</th><td>0.901</td><td>0.0945</td><td>0.0377</td><td>2.0·10⁻³</td><td>7.6·10⁻⁶</td><td>1.2·10⁻¹⁰</td></tr>
                    </tbody>
                </table>
            </Example>

            <Algorithm code={`def descent(f, x, α, β, ε):
    repeat:
        Δx ← −∇f(x)   or   −∇²f(x)⁻¹ ∇f(x)              # 1
        if −∇f(x)ᵀΔx / 2 ≤ ε: return x                   # 2
        t ← 1
        while f(x + tΔx) > f(x) + α t ∇f(x)ᵀΔx:          # 3
            t ← β t
        x ← x + t Δx                                     # 4`} steps={[
                {
                    en: "The direction is the negative gradient or the Newton step. If the Hessian is not positive definite and the Newton step is not a descent direction, the implementation uses the negative gradient.",
                    ko: "방향은 negative gradient 또는 Newton step이다. Hessian이 positive definite가 아니어서 Newton step이 descent direction이 아니면 구현에서는 negative gradient를 쓴다.",
                },
                {
                    en: "For Newton's method the tested quantity is half the squared Newton decrement, which estimates f(x) − p*.",
                    ko: "Newton's method에서 이 값은 Newton decrement의 제곱을 2로 나눈 값이며, f(x) − p*의 추정값이다.",
                },
                {
                    en: "Backtracking shortens the step until the decrease reaches the fraction α of the linear prediction. A point outside the domain counts as f = +∞ and is rejected.",
                    ko: "감소량이 선형 근사로 예측한 값의 α배에 이를 때까지 backtracking으로 step size를 줄인다. 정의역 밖의 점은 f = +∞로 보고 거부한다.",
                },
                {
                    en: "The accepted step gives the next iterate.",
                    ko: "받아들인 step으로 다음 iterate를 계산한다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><DescentLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 1. Iterations from (2, 1) until the predicted decrease is below 10⁻¹⁰, with α = 0.1 and β = 0.5", "표 1. (2, 1)에서 시작하여 예측 감소량이 10⁻¹⁰보다 작아질 때까지의 반복 수(α = 0.1, β = 0.5)")}</caption>
                <thead><tr><th>f</th><th>gradient descent</th><th>Newton</th></tr></thead>
                <tbody>
                    <tr><th>quadratic, γ = 1</th><td>1</td><td>1</td></tr><tr><th>quadratic, γ = 10</th><td>43</td><td>1</td></tr>
                    <tr><th>quadratic, γ = 100</th><td>546</td><td>1</td></tr><tr><th>log-sum-exp</th><td>13</td><td>6</td></tr>
                    <tr><th>√(1+‖x‖²)</th><td>5</td><td>4</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For the quadratic <M x="\tfrac12(x_1^2 + \gamma x_2^2)"/> the condition number is γ, and the count of gradient descent follows it.
                The bound of the theorem is far from tight: for γ = 100 it is c = 1 − 2 · 0.5 · 0.1/100 = 0.999, and reducing the initial error of 52 to 10⁻¹⁰ would take
                about 27,000 iterations instead of the 546 measured. The theorem describes the dependence on κ, not the actual count.
                Newton's method solves any quadratic in one step, because the model is exact.
            </p>} ko={<p>
                Quadratic <M x="\tfrac12(x_1^2 + \gamma x_2^2)"/>의 condition number는 γ이며 gradient descent의 반복 수가 이를 따라 늘어난다. 정리의 상한은 실제보다 훨씬
                크다. γ = 100에서 c = 1 − 2 · 0.5 · 0.1/100 = 0.999이므로, 초기 오차 52를 10⁻¹⁰까지 줄이려면 약 27,000회가 필요하다는 뜻이지만 측정값은 546회이다. 정리는
                실제 반복 수가 아니라 κ에 대한 의존성을 나타낸다. Newton's method는 2차 모델이 정확하므로 어떤 quadratic도 한 번에 푼다.
            </p>}/>
            <T en={<p>
                For √(1+‖x‖²) the line search is essential. With <M x="v = \sqrt{1 + \lVert x \rVert^2}"/> the gradient is x/v, the Hessian{" "}
                <M x="I/v - x x^\top/v^3"/> has the inverse <M x="v (I + x x^\top)"/>, and the Newton step is{" "}
                <M x="-(1 + \lVert x \rVert^2) \, x"/>. A full step therefore gives <M x="x^+ = -\lVert x \rVert^2 x"/>. From (0.8, 0.4) this converges, since
                ‖x‖² = 0.8 &lt; 1, but from any ‖x‖ &gt; 1 the pure Newton steps overshoot and diverge, which can be checked by switching the line search off.
            </p>} ko={<p>
                √(1+‖x‖²)에서는 line search가 반드시 필요하다. <M x="v = \sqrt{1 + \lVert x \rVert^2}"/>로 두면 gradient는 x/v이고, Hessian{" "}
                <M x="I/v - x x^\top/v^3"/>의 역행렬은 <M x="v (I + x x^\top)"/>이므로 Newton step은 <M x="-(1 + \lVert x \rVert^2) \, x"/>이다. 따라서 t = 1이면{" "}
                <M x="x^+ = -\lVert x \rVert^2 x"/>이다. (0.8, 0.4)에서는 ‖x‖² = 0.8 &lt; 1이므로 수렴한다. ‖x‖ &gt; 1에서 시작하는 순수한 Newton step은 지나치게 멀리
                가서 발산하며, line search를 끄면 이를 확인할 수 있다.
            </p>}/>

            <h2>{t("Practical Issues", "실용적인 문제")}</h2>
            <T en={<ul>
                <li><b>Parameters.</b> α between 0.01 and 0.3 and β between 0.1 and 0.8 are usual (Boyd and Vandenberghe, 2004, section 9.2). Newton's method is insensitive to both, because the last
                    iterations take t = 1.</li>
                <li><b>Linear system.</b> The Hessian is symmetric and positive definite, so a Cholesky factorization with about n³/3 operations is used and never an explicit
                    inverse. Banded or sparse Hessians reduce the cost.</li>
                <li><b>Rounding.</b> Near the minimum the decrease λ²/2 falls below the rounding error of f, and the comparison in the line search becomes random. The
                    implementation stops on the predicted decrease, which is computed from the gradient and stays accurate, and limits t from below at 10⁻¹².</li>
                <li><b>Meaning of the tolerance.</b> The test ½‖∇f‖² ≤ ε of gradient descent guarantees only an error of ε/m. For a small m the iterate can be far from optimal
                    although the test is passed. The Newton decrement does not have this defect near the optimum, since it includes the curvature.</li>
            </ul>} ko={<ul>
                <li><b>Parameter.</b> α는 0.01과 0.3 사이, β는 0.1과 0.8 사이의 값을 주로 쓴다(Boyd와 Vandenberghe, 2004, 9.2절). Newton's method의 마지막 반복에서는 t =
                    1이므로 두 값의 영향이 작다.</li>
                <li><b>선형 방정식.</b> Hessian은 대칭이고 positive definite이므로 약 n³/3번의 연산이 드는 Cholesky factorization을 쓰며 역행렬을 직접 구하지 않는다.
                    Hessian이 banded나 sparse이면 비용이 줄어든다.</li>
                <li><b>반올림 오차.</b> 최솟값 근처에서는 감소량 λ²/2가 f의 반올림 오차보다 작아져 line search의 비교가 의미를 잃는다. 구현에서는 gradient로 계산하여
                    정확도가 유지되는 예측 감소량으로 종료를 판정하고, t의 하한을 10⁻¹²로 둔다.</li>
                <li><b>Tolerance의 의미.</b> Gradient descent의 조건 ½‖∇f‖² ≤ ε이 보장하는 오차는 ε/m이다. m이 작으면 조건을 만족해도 optimum에서 멀 수 있다. Newton
                    decrement는 curvature를 포함하므로 optimum 근처에서 이러한 문제가 없다.</li>
            </ul>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                A Newton step requires the Hessian and the solution of a linear system, which costs O(n³) for a dense problem. For large n, as in
                neural networks, first-order methods are preferred. If f is not convex the Hessian may be indefinite and the Newton direction may
                point uphill. The implementation then falls back to the negative gradient. Adding a multiple of the identity to the Hessian until it is positive definite is
                another common remedy (Nocedal and Wright, 2006). In both cases only a stationary point is found, and the bounds of this page do not apply. Functions such as{" "}
                <M x="|x|"/>, whose gradient jumps at the minimum, violate the smoothness assumption. A constant step size then does not converge, and such terms are usually moved into
                constraints as on the page about <Link to={to("/algo/convex-problems")}>problem classes</Link>. Linear equality constraints are treated on the <Link to={to("/algo/kkt-systems")}>next page</Link>.
            </p>} ko={<p>
                Newton step에는 Hessian과 선형 방정식의 풀이가 필요하며, dense한 문제에서 비용은 O(n³)이다. 신경망처럼 n이 큰 문제에서는 1차 방법을
                주로 쓴다. f가 convex가 아니면 Hessian이 indefinite일 수 있고 Newton 방향이 오르막을 향할 수도 있다. 구현에서는 이 경우 음의
                gradient를 쓴다. Hessian이 positive definite가 될 때까지 단위 행렬의 배수를 더하는 방법도 흔히 쓴다(Nocedal과 Wright, 2006). 어느 경우에나 stationary
                point를 찾을 뿐이며 이 페이지의 상한은 적용되지 않는다. <M x="|x|"/>처럼 최솟값에서 gradient가 불연속인 함수는 smoothness 가정을 어긴다. 이때 step size가
                일정하면 수렴하지 않으므로, 이러한 항은 <Link to={to("/algo/convex-problems")}>problem class 페이지</Link>의 방법으로 제약으로 옮겨 다루는 것이 보통이다. 선형 등식 제약은 <Link to={to("/algo/kkt-systems")}>다음 페이지</Link>에서 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/descent.py", code: python}, {path: "document/src/engine/descent.ts", code: typescript}]}/>
            <References works={["boyd", "armijo", "lectures", "nocedal"]}/>
        </>
    )
}

export default Descent
