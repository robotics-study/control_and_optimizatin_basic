import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import FunctionLab from "../views/FunctionLab"
import python from "../../../python/copt/convex/functions.py?raw"
import typescript from "../engine/functions.ts?raw"

const ConvexFunctions = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The previous page described the sets over which one can optimise. This page treats the functions that are minimised. A convex function has
                no local minimum that is not global, which is a statement about the whole domain. The question is how to establish convexity from
                information that can be computed: values, gradients and Hessians. The page states the definition, proves the first- and
                second-order conditions, lists the operations that preserve convexity, and introduces the two constants, strong convexity and
                smoothness, that determine how fast the algorithms of the next section converge (Boyd and Vandenberghe, 2004, chapter 3 and section 9.1).
            </p>} ko={<p>
                앞 페이지에서는 최적화의 대상이 되는 집합을 다루었고, 이 페이지에서는 최소화할 함수를 다룬다. Convex function에서는 모든 local minimum이 global
                minimum이다. 이는 정의역 전체에 대한 성질이므로, 계산할 수 있는 정보인 함숫값, gradient, Hessian으로 convexity를 어떻게 확인하는지가 문제가
                된다. 정의를 서술하고 1차 조건과 2차 조건을 증명한 다음, convexity를 보존하는 연산을 정리한다. 마지막으로 다음 대분류에서 알고리즘의 수렴 속도를 정하는 두
                상수, strong convexity와 smoothness를 정의한다(Boyd와 Vandenberghe, 2004, 3장과 9.1절).
            </p>}/>

            <h2>{t("Definition", "정의")}</h2>
            <Definition title="convex function">
                <T en={<p>A function with a convex domain is convex if its graph never rises above a chord.</p>}
                   ko={<p>정의역이 convex이고 그래프가 어떤 chord보다도 위로 올라가지 않으면 convex function이다.</p>}/>
                <Equation x="f(\theta x + (1 - \theta) y) \;\le\; \theta f(x) + (1 - \theta) f(y), \qquad 0 \le \theta \le 1" terms={[
                    ["f", t("real-valued function", "실수 값을 갖는 함수")], ["x, y", t("two points of the domain", "정의역의 두 점")],
                    ["\\theta", t("position on the chord", "chord 위의 위치")],
                ]}/>
                <T en={<p>
                    f is <b>strictly convex</b> if the inequality is strict for x ≠ y and 0 &lt; θ &lt; 1, and <b>concave</b> if −f is convex.
                </p>} ko={<p>
                    x ≠ y이고 0 &lt; θ &lt; 1일 때 부등식이 항상 strict이면 f는 <b>strictly convex</b>이고, −f가 convex이면 f는 <b>concave</b>이다.
                </p>}/>
            </Definition>
            <T en={<p>
                It is convenient to set <M x="f(x) = +\infty"/> outside the domain. The inequality then holds for all x and y without mentioning the domain, and a
                constraint x ∈ C can be written as an additional term of the objective that is 0 on C and +∞ elsewhere. Applied k − 1 times, the
                definition gives <b>Jensen's inequality</b> <M x="f(\sum_i \theta_i x_i) \le \sum_i \theta_i f(x_i)"/> for every convex combination.
            </p>} ko={<p>
                정의역 밖에서 <M x="f(x) = +\infty"/>로 두면 편리하다. 정의역을 따로 언급하지 않아도 모든 x, y에서 부등식이 성립하고, 제약 x ∈ C를 C에서 0이고
                그 밖에서 +∞인 항으로 objective function에 넣을 수 있다. 정의를 k − 1번 적용하면 모든 convex combination에 대해 <b>Jensen's inequality</b>{" "}
                <M x="f(\sum_i \theta_i x_i) \le \sum_i \theta_i f(x_i)"/>를 얻는다.
            </p>}/>
            <T en={<p>
                The definition involves only points on one line. Hence f is convex if and only if its restriction{" "}
                <M x="g(s) = f(x + s v)"/> to every line is convex in the scalar s. The proofs below use this to reduce statements in{" "}
                <M x="\mathbb{R}^n"/> to one dimension.
            </p>} ko={<p>
                정의에는 한 직선 위의 점만 나온다. 따라서 f가 convex일 필요충분조건은 모든 직선으로의 restriction <M x="g(s) = f(x + s v)"/>가 스칼라 s에 대해
                convex인 것이다. 아래의 증명에서는 이를 이용하여 <M x="\mathbb{R}^n"/>에서의 명제를 1차원 문제로 바꾼다.
            </p>}/>

            <h2>{t("Epigraph and Sublevel Sets", "Epigraph와 sublevel set")}</h2>
            <T en={<p>Two sets connect convex functions with the convex sets of the previous page.</p>}
               ko={<p>다음 두 집합이 convex function과 앞 페이지의 convex set을 연결한다.</p>}/>
            <Equation x="\operatorname{epi} f = \{ (x, s) : f(x) \le s \}, \qquad C_\alpha = \{ x : f(x) \le \alpha \}" terms={[
                ["\\operatorname{epi} f", t("new term: epigraph, the points on or above the graph", "새로 추가된 항. epigraph. 그래프와 그 위쪽의 점")],
                ["s", t("height above the domain", "정의역 위의 높이")], ["C_\\alpha", t("new term: α-sublevel set", "새로 추가된 항. α-sublevel set")],
                ["\\alpha", t("level", "기준값")],
            ]}/>
            <Theorem>
                <T en={<p>f is convex if and only if its epigraph is a convex set. If f is convex, all its sublevel sets are convex.</p>}
                   ko={<p>f가 convex일 필요충분조건은 epigraph가 convex set인 것이다. f가 convex이면 모든 sublevel set이 convex이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let f be convex and let (x, s), (y, r) lie in the epigraph. Then{" "}
                    <M x="f(\theta x + (1-\theta) y) \le \theta f(x) + (1-\theta) f(y) \le \theta s + (1-\theta) r"/>, so the convex combination lies in the
                    epigraph. Conversely, (x, f(x)) and (y, f(y)) lie in the epigraph. If it is convex, it contains{" "}
                    <M x="(\theta x + (1-\theta) y, \; \theta f(x) + (1-\theta) f(y))"/>, which is the definition of convexity. For the sublevel set, let
                    f(x) ≤ α and f(y) ≤ α. Then <M x="f(\theta x + (1-\theta) y) \le \theta \alpha + (1-\theta) \alpha = \alpha"/>. ∎
                </p>} ko={<p>
                    f가 convex이고 (x, s)와 (y, r)이 epigraph에 속한다고 하자. 그러면{" "}
                    <M x="f(\theta x + (1-\theta) y) \le \theta f(x) + (1-\theta) f(y) \le \theta s + (1-\theta) r"/>이므로 convex combination도 epigraph에
                    속한다. 거꾸로 (x, f(x))와 (y, f(y))는 epigraph의 점이다. Epigraph가 convex이면{" "}
                    <M x="(\theta x + (1-\theta) y, \; \theta f(x) + (1-\theta) f(y))"/>도 포함하며, 이것이 convexity의 정의이다. Sublevel set에서는 f(x) ≤ α,
                    f(y) ≤ α이면 <M x="f(\theta x + (1-\theta) y) \le \theta \alpha + (1-\theta) \alpha = \alpha"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The second statement is the reason why constraints are written as <M x="f_i(x) \le 0"/> with convex <M x="f_i"/>. Its converse is false: the
                sublevel sets of <M x="\sqrt{|x|}"/> are intervals, although the function is not convex. Functions whose sublevel sets are all convex are
                called quasiconvex.
            </p>} ko={<p>
                제약을 convex <M x="f_i"/>에 대해 <M x="f_i(x) \le 0"/>으로 쓰는 이유가 두 번째 명제에 있다. 그 역은 성립하지 않는다.{" "}
                <M x="\sqrt{|x|}"/>의 sublevel set은 모두 구간이지만 이 함수는 convex가 아니다. 모든 sublevel set이 convex인 함수를 quasiconvex라고 한다.
            </p>}/>

            <h2>{t("First-Order Condition", "1차 조건")}</h2>
            <Theorem title={t("first-order condition", "1차 조건")}>
                <T en={<p>A differentiable f with an open convex domain is convex if and only if every tangent plane lies below the graph:</p>}
                   ko={<p>열린 convex 정의역에서 미분 가능한 f가 convex일 필요충분조건은 모든 tangent plane이 그래프 아래에 놓이는 것이다.</p>}/>
                <Equation x="f(y) \;\ge\; f(x) + \nabla f(x)^\top (y - x) \qquad \forall x, y" terms={[
                    ["\\nabla f(x)", t("new term: gradient at x", "새로 추가된 항. x에서의 gradient")], ["x", t("point of tangency", "접점")], ["y", t("any other point", "다른 임의의 점")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    Let f be convex. For 0 &lt; s ≤ 1 the definition with θ = s gives <M x="f(x + s(y - x)) \le (1-s) f(x) + s f(y)"/>, which is
                    rearranged to
                </p></>} ko={<><p>
                    f가 convex라고 하자. 0 &lt; s ≤ 1일 때 정의에 의해 <M x="f(x + s(y - x)) \le (1-s) f(x) + s f(y)"/>이고, 정리하면 다음과 같다.
                </p></>}/>
                <Equation x="f(y) \ge f(x) + \frac{f(x + s(y-x)) - f(x)}{s} \;\xrightarrow{\; s \to 0 \;}\; f(x) + \nabla f(x)^\top (y-x)" terms={[
                    ["s", t("position on the segment from x to y", "x에서 y로 향하는 선분 위의 위치")], ["x, y", t("two points of the domain", "정의역의 두 점")],
                ]}/>
                <T en={<p>
                    Conversely, let the tangent condition hold and let <M x="z = \theta x + (1-\theta) y"/>. Apply it at z towards x and towards y,
                    multiply by θ and 1 − θ, and add. The gradient terms sum to{" "}
                    <M x="\nabla f(z)^\top (\theta x + (1-\theta) y - z) = 0"/>, which leaves <M x="\theta f(x) + (1-\theta) f(y) \ge f(z)"/>. ∎
                </p>} ko={<p>
                    거꾸로 tangent plane에 대한 조건이 성립한다고 하고 <M x="z = \theta x + (1-\theta) y"/>로 두자. z에서 x와 y 방향으로 조건을 각각 적용하고 θ와
                    1 − θ를 곱하여 더한다. Gradient 항의 합은 <M x="\nabla f(z)^\top (\theta x + (1-\theta) y - z) = 0"/>이므로{" "}
                    <M x="\theta f(x) + (1-\theta) f(y) \ge f(z)"/>가 남는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Local information, the gradient at one point, thus yields a bound that holds globally. Setting ∇f(x) = 0 gives f(y) ≥ f(x) for all
                y, so a stationary point of a convex function is a global minimiser. In terms of the previous page, the tangent plane is a supporting hyperplane
                of the epigraph at (x, f(x)), with the normal <M x="(\nabla f(x), -1)"/>.
            </p>} ko={<p>
                한 점의 gradient라는 local information에서 global underestimator를 얻는다. ∇f(x) = 0을 대입하면 모든 y에서 f(y) ≥ f(x)이므로, convex
                function의 stationary point는 global minimiser이다. 앞 페이지의 용어로 말하면 tangent plane은 (x, f(x))에서 epigraph의 supporting
                hyperplane이고, 그 normal은 <M x="(\nabla f(x), -1)"/>이다.
            </p>}/>

            <h2>{t("Second-Order Condition", "2차 조건")}</h2>
            <Theorem title={t("second-order condition", "2차 조건")}>
                <T en={<p>A twice continuously differentiable f with an open convex domain is convex if and only if its Hessian is positive semidefinite everywhere:</p>}
                   ko={<p>열린 convex 정의역에서 두 번 연속 미분 가능한 f가 convex일 필요충분조건은 Hessian이 어디서나 positive semidefinite인 것이다.</p>}/>
                <Equation x="\nabla^2 f(x) \succeq 0 \qquad \forall x" terms={[
                    ["\\nabla^2 f(x)", t("new term: matrix of second derivatives", "새로 추가된 항. 2차 도함수의 행렬")],
                    ["\\succeq 0", t("all eigenvalues are nonnegative", "모든 eigenvalue가 0 이상")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>Taylor's theorem on the segment from x to y states that for some z on this segment</p>}
                   ko={<p>x에서 y로 향하는 선분에 Taylor 정리를 적용하면, 이 선분 위의 어떤 z에 대해 다음이 성립한다.</p>}/>
                <Equation x="f(y) = f(x) + \nabla f(x)^\top (y - x) + \tfrac12 (y - x)^\top \nabla^2 f(z) (y - x)" terms={[
                    ["z", t("a point between x and y", "x와 y 사이의 점")], ["\\nabla f, \\nabla^2 f", t("gradient and Hessian", "gradient와 Hessian")],
                ]}/>
                <T en={<p>
                    If the Hessian is positive semidefinite everywhere, the last term is nonnegative and the first-order condition holds. Conversely, let f be convex and
                    suppose <M x="v^\top \nabla^2 f(x) v < 0"/> for some x and v. By continuity the same sign holds at all points near x. With{" "}
                    <M x="y = x + s v"/> and a small s the last term is negative, which contradicts the first-order condition. ∎
                </p>} ko={<p>
                    Hessian이 어디서나 positive semidefinite이면 마지막 항이 0 이상이므로 1차 조건이 성립한다. 거꾸로 f가 convex인데 어떤 x와 v에서{" "}
                    <M x="v^\top \nabla^2 f(x) v < 0"/>이라고 하자. 연속성에 의해 x 근처의 모든 점에서 부호가 같다. <M x="y = x + s v"/>로 두고 s를 작게 잡으면
                    마지막 항이 음수가 되어 1차 조건에 모순이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                If the Hessian is positive definite everywhere, the same argument gives strict convexity. The converse fails: <M x="x^4"/> is strictly convex
                with second derivative 0 at the origin. For the quadratic <M x="\tfrac12 x^\top P x + q^\top x"/> the Hessian is P at every point, so the test is a
                single eigenvalue computation. For other functions the condition has to be verified for all x, which requires an argument rather than
                sampling. The log-sum-exp function of the demo, a smooth maximum of planes, is an example:
            </p>} ko={<p>
                Hessian이 어디서나 positive definite이면 같은 논리로 strict convexity를 얻는다. 그 역은 성립하지 않는다. <M x="x^4"/>는 strictly convex이지만
                원점에서 2차 도함수가 0이다. Quadratic function <M x="\tfrac12 x^\top P x + q^\top x"/>의 Hessian은 모든 점에서 P이므로 eigenvalue 계산 한 번으로
                판별한다. 다른 함수에서는 모든 x에 대해 조건을 확인해야 하므로 표본점을 계산하는 것으로는 부족하고 증명이 필요하다. Demo에 나오는 log-sum-exp가 그
                예이다. 이 함수는 여러 평면의 최댓값을 매끄럽게 만든 것이다.
            </p>}/>
            <Equation x="\begin{gathered} f(x) = \log \sum_i e^{a_i^\top x + b_i}, \qquad \nabla f(x) = \sum_i w_i a_i, \\ \nabla^2 f(x) = \sum_i w_i a_i a_i^\top - \Big(\sum_i w_i a_i\Big)\Big(\sum_i w_i a_i\Big)^{\!\top} \end{gathered}" terms={[
                ["a_i, b_i", t("slope and offset of plane i", "i번째 평면의 기울기와 절편")],
                ["w_i", t("new term: softmax weight of plane i at x, proportional to exp(aᵢᵀx + bᵢ), with sum 1", "새로 추가된 항. x에서 i번째 평면의 softmax 가중치. exp(aᵢᵀx + bᵢ)에 비례하고 합이 1이다")],
            ]}/>
            <Proof title={t("the Hessian of log-sum-exp is positive semidefinite", "log-sum-exp의 Hessian은 positive semidefinite이다")}>
                <T en={<p>
                    The gradient follows from the chain rule, and <M x="\nabla w_i = w_i (a_i - \sum_j w_j a_j)"/> gives the Hessian. For any v let{" "}
                    <M x="u_i = a_i^\top v"/>. Then <M x="v^\top \nabla^2 f(x) v = \sum_i w_i u_i^2 - (\sum_i w_i u_i)^2"/>. This is the variance of the
                    numbers <M x="u_i"/> under the weights <M x="w_i"/>, namely <M x="\sum_i w_i (u_i - \bar u)^2 \ge 0"/> with the mean{" "}
                    <M x="\bar u = \sum_i w_i u_i"/>. ∎
                </p>} ko={<p>
                    Gradient는 chain rule에서 나오고, <M x="\nabla w_i = w_i (a_i - \sum_j w_j a_j)"/>에서 Hessian을 얻는다. 임의의 v에 대해{" "}
                    <M x="u_i = a_i^\top v"/>로 두면 <M x="v^\top \nabla^2 f(x) v = \sum_i w_i u_i^2 - (\sum_i w_i u_i)^2"/>이다. 이는 가중치{" "}
                    <M x="w_i"/>에 대한 <M x="u_i"/>의 분산이며, 평균을 <M x="\bar u = \sum_i w_i u_i"/>라고 하면{" "}
                    <M x="\sum_i w_i (u_i - \bar u)^2 \ge 0"/>과 같다. ∎
                </p>}/>
            </Proof>
            <Example title={t("both tests by hand", "두 판별법의 계산")}>
                <T en={<><p>
                    <b>Log-sum-exp.</b> The demo uses the slopes (1, 2), (1, −2), (−1.5, 0) and the offsets −0.5, 0, 0.2. At x = 0 the exponentials are 0.607, 1 and 1.221
                    with the sum 2.828, so f = 1.040 and w = (0.2145, 0.3536, 0.4319). The gradient is the weighted mean of the slopes,
                    (−0.080, −0.278). The entries of the Hessian are 0.2145 + 0.3536 + 2.25 · 0.4319 − 0.080² = 1.534, 4 · (0.2145 + 0.3536) − 0.278² = 2.195
                    and 2 · (0.2145 − 0.3536) − 0.080 · 0.278 = −0.300. The determinant 3.276 and the trace 3.728 are positive, and the eigenvalues are 1.417 and
                    2.311.
                </p><p>
                    <b>Double well.</b> For <M x="f(x) = x_1^4/4 - x_1^2/2 + x_2^2/2"/> the Hessian is diag(3x₁² − 1, 1), which is indefinite for{" "}
                    <M x="|x_1| < 1/\sqrt3"/>. The definition fails as well: f(±1, 0) = −1/4, whereas the midpoint has f(0, 0) = 0 &gt; −1/4.
                </p></>} ko={<><p>
                    <b>Log-sum-exp.</b> Demo에서는 기울기 (1, 2), (1, −2), (−1.5, 0)과 절편 −0.5, 0, 0.2를 쓴다. x = 0에서 지수 함수의 값은 0.607, 1, 1.221이고 합은
                    2.828이므로 f = 1.040, w = (0.2145, 0.3536, 0.4319)이다. Gradient는 기울기의 가중 평균 (−0.080, −0.278)이다. Hessian의 성분은 0.2145 +
                    0.3536 + 2.25 · 0.4319 − 0.080² = 1.534, 4 · (0.2145 + 0.3536) − 0.278² = 2.195, 2 · (0.2145 − 0.3536) − 0.080 · 0.278 = −0.300이다.
                    Determinant 3.276과 trace 3.728가 모두 양수이며, eigenvalue는 1.417과 2.311이다.
                </p><p>
                    <b>Double well.</b> <M x="f(x) = x_1^4/4 - x_1^2/2 + x_2^2/2"/>의 Hessian은 diag(3x₁² − 1, 1)이고,{" "}
                    <M x="|x_1| < 1/\sqrt3"/>에서 indefinite이다. 정의도 성립하지 않는다. f(±1, 0) = −1/4이지만 두 점의 중점에서 f(0, 0) = 0 &gt; −1/4이다.
                </p></>}/>
            </Example>

            <h2>{t("Operations That Preserve Convexity", "Convexity를 보존하는 연산")}</h2>
            <Theorem title={t("operations", "연산")}>
                <T en={<><p>Let f, g and all <M x="f_i"/> be convex. The following functions are convex.</p><ol>
                    <li>The nonnegative weighted sum <M x="\sum_i w_i f_i(x)"/> with <M x="w_i \ge 0"/>.</li>
                    <li>The composition with an affine map <M x="f(Ax + b)"/>.</li>
                    <li>The pointwise maximum or supremum <M x="\sup_i f_i(x)"/>, also over infinitely many functions.</li>
                    <li>The composition <M x="\varphi(f(x))"/> with a convex and nondecreasing scalar function <M x="\varphi"/>.</li>
                    <li>The partial minimum <M x="h(x) = \inf_{y \in D} f(x, y)"/>, if f is convex in (x, y) jointly, D is convex and h(x) &gt; −∞.</li>
                </ol></>} ko={<><p>f, g와 모든 <M x="f_i"/>가 convex이면 다음 함수도 convex이다.</p><ol>
                    <li>음이 아닌 가중합 <M x="\sum_i w_i f_i(x)"/>(<M x="w_i \ge 0"/>).</li>
                    <li>Affine map과의 합성 <M x="f(Ax + b)"/>.</li>
                    <li>점별 최댓값 또는 supremum <M x="\sup_i f_i(x)"/>. 함수가 무한히 많아도 된다.</li>
                    <li>Convex이고 감소하지 않는 스칼라 함수 <M x="\varphi"/>와의 합성 <M x="\varphi(f(x))"/>.</li>
                    <li>f가 (x, y)에 대해 함께 convex이고 D가 convex이며 h(x) &gt; −∞일 때, 일부 변수에 대한 최솟값 <M x="h(x) = \inf_{y \in D} f(x, y)"/>.</li>
                </ol></>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    (1) Add the weighted inequalities. (2) Affine maps preserve convex combinations. (3) The epigraph of the supremum is the intersection of the
                    epigraphs. (4) Since <M x="\varphi"/> is nondecreasing and then convex,{" "}
                    <M x="\varphi(f(z)) \le \varphi(\theta f(x) + (1-\theta) f(y)) \le \theta \varphi(f(x)) + (1-\theta) \varphi(f(y))"/> with{" "}
                    <M x="z = \theta x + (1-\theta) y"/>. (5) For ε &gt; 0 choose <M x="y_1, y_2"/> in D with{" "}
                    <M x="f(x_i, y_i) \le h(x_i) + \varepsilon"/>. Then{" "}
                    <M x="h(\theta x_1 + (1-\theta) x_2) \le f(\theta x_1 + (1-\theta) x_2, \; \theta y_1 + (1-\theta) y_2) \le \theta h(x_1) + (1-\theta) h(x_2) + \varepsilon"/>, and
                    ε is arbitrary. ∎
                </p>} ko={<p>
                    (1) 부등식에 가중치를 곱하여 더한다. (2) Affine map은 convex combination을 보존한다. (3) Supremum의 epigraph는 각 epigraph의 교집합이다. (4){" "}
                    <M x="z = \theta x + (1-\theta) y"/>로 두고 <M x="\varphi"/>가 감소하지 않는다는 조건과 convexity를 차례로 쓰면{" "}
                    <M x="\varphi(f(z)) \le \varphi(\theta f(x) + (1-\theta) f(y)) \le \theta \varphi(f(x)) + (1-\theta) \varphi(f(y))"/>이다. (5) ε &gt; 0에 대해{" "}
                    <M x="f(x_i, y_i) \le h(x_i) + \varepsilon"/>인 <M x="y_1, y_2 \in D"/>를 잡는다. 그러면{" "}
                    <M x="h(\theta x_1 + (1-\theta) x_2) \le f(\theta x_1 + (1-\theta) x_2, \; \theta y_1 + (1-\theta) y_2) \le \theta h(x_1) + (1-\theta) h(x_2) + \varepsilon"/>이고
                    ε은 임의의 양수이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                These rules cover the costs of the control pages. By rules 1 and 2 a tracking cost{" "}
                <M x="\sum_k \lVert x_k - r_k \rVert_Q^2"/> is convex in the inputs when the states depend affinely on them, which is
                the case for linear dynamics. With nonlinear dynamics the same cost is in general not convex. This difference separates the MPC
                page from the iLQR page. Rule 3 shows that the largest joint torque <M x="\max_i |\tau_i|"/> is convex in the contact forces. Rule 5 shows that
                minimising over the current input keeps the cost-to-go convex in the state. For a quadratic the minimum has a closed form, which is the step from
                which the Riccati equation of the LQR page is derived:
            </p>} ko={<p>
                제어 페이지에 나오는 비용은 이 규칙으로 판별할 수 있다. 상태가 입력에 대해 affine이면, 즉 dynamics가 선형이면 규칙 1과 2에 의해 추종 비용{" "}
                <M x="\sum_k \lVert x_k - r_k \rVert_Q^2"/>은 입력에 대해 convex이다. Dynamics가 비선형이면 같은 비용도 일반적으로 convex가 아니다. MPC 페이지와
                iLQR 페이지의 차이가 여기에 있다. 규칙 3에 의해 최대 관절 torque <M x="\max_i |\tau_i|"/>는 contact force에 대해 convex이다. 규칙 5에 의해 현재
                입력에 대해 최소화해도 cost-to-go는 상태에 대해 convex로 남는다. Quadratic function에서는 이 최솟값을 closed form으로 구할 수 있으며, LQR 페이지의 Riccati equation이
                여기에서 나온다.
            </p>}/>
            <Equation x="\inf_y \begin{bmatrix} x \\ y \end{bmatrix}^{\!\top} \begin{bmatrix} A & B \\ B^\top & C \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = x^\top \big( A - B C^{-1} B^\top \big) x, \qquad y^\star = -C^{-1} B^\top x" terms={[
                ["A, B, C", t("blocks of a positive semidefinite matrix, with C positive definite", "positive semidefinite 행렬의 블록. C는 positive definite이다")],
                ["y^\\star", t("minimiser for the given x, where 2Bᵀx + 2Cy = 0", "주어진 x에 대한 minimiser. 2Bᵀx + 2Cy = 0을 만족한다")],
                ["A - B C^{-1} B^\\top", t("new term: Schur complement of C, positive semidefinite by rule 5", "새로 추가된 항. C의 Schur complement. 규칙 5에 의해 positive semidefinite이다")],
            ]}/>

            <h2>{t("Conjugate Function", "Conjugate function")}</h2>
            <Definition title="conjugate">
                <Equation x="f^*(y) = \sup_x \big( y^\top x - f(x) \big)" terms={[
                    ["f^*", t("new term: conjugate of f, convex by rule 3 as a supremum of functions affine in y", "새로 추가된 항. f의 conjugate. y에 대해 affine인 함수의 supremum이므로 규칙 3에 의해 convex이다")],
                    ["y", t("slope", "기울기")], ["x", t("point of the domain of f", "f의 정의역의 점")],
                ]}/>
            </Definition>
            <T en={<p>
                For a given slope y, <M x="-f^*(y)"/> is the largest offset for which the plane <M x="y^\top x - f^*(y)"/> stays below the graph. The
                conjugate therefore describes f by its supporting planes instead of its values. The definition implies{" "}
                <M x="f(x) + f^*(y) \ge x^\top y"/> for all x and y (Fenchel's inequality). For a differentiable convex f, equality holds exactly when{" "}
                <M x="y = \nabla f(x)"/>, because the concave function <M x="y^\top x - f(x)"/> is maximal where its gradient vanishes. The dual functions of the duality page are built from conjugates.
            </p>} ko={<p>
                기울기 y가 주어졌을 때 <M x="-f^*(y)"/>는 평면 <M x="y^\top x - f^*(y)"/>가 그래프 아래에 놓이는 가장 큰 절편이다. 따라서 conjugate는 f를
                함숫값 대신 supporting plane으로 나타낸 것이다. 정의에서 모든 x, y에 대해 <M x="f(x) + f^*(y) \ge x^\top y"/>를 얻는다(Fenchel's inequality).
                미분 가능한 convex function에서는 concave function <M x="y^\top x - f(x)"/>의 gradient가 0인 점에서 최대이므로, 등호는{" "}
                <M x="y = \nabla f(x)"/>일 때 성립한다. Duality 페이지의 dual function은 conjugate로 나타낼 수 있다.
            </p>}/>
            <Example title={t("a spring", "스프링")}>
                <T en={<p>
                    For <M x="f(x) = \tfrac12 x^\top Q x"/> with Q ≻ 0 the maximum is attained at <M x="x = Q^{-1} y"/>, so{" "}
                    <M x="f^*(y) = \tfrac12 y^\top Q^{-1} y"/>. For a spring with the energy <M x="\tfrac{k}{2} x^2"/> the slope y is the force, and{" "}
                    <M x="f^*(y) = y^2/(2k)"/>. With k = 200 N/m, x = 0.05 m and y = kx = 10 N both sides of Fenchel's inequality are 0.5 J: f = 0.25 J,{" "}
                    <M x="f^* = 0.25"/> J and xy = 0.5 J. With y = 6 N instead, 0.25 + 0.09 = 0.34 J exceeds xy = 0.3 J.
                </p>} ko={<p>
                    Q ≻ 0인 <M x="f(x) = \tfrac12 x^\top Q x"/>에서는 <M x="x = Q^{-1} y"/>에서 최대이므로{" "}
                    <M x="f^*(y) = \tfrac12 y^\top Q^{-1} y"/>이다. 에너지가 <M x="\tfrac{k}{2} x^2"/>인 스프링에서 기울기 y는 힘이고{" "}
                    <M x="f^*(y) = y^2/(2k)"/>이다. k = 200 N/m, x = 0.05 m, y = kx = 10 N이면 f = 0.25 J, <M x="f^* = 0.25"/> J, xy = 0.5 J이므로
                    Fenchel's inequality의 양변이 0.5 J로 같다. y = 6 N이면 0.25 + 0.09 = 0.34 J이 xy = 0.3 J보다 크다.
                </p>}/>
            </Example>

            <h2>{t("Strong Convexity and Smoothness", "Strong convexity와 smoothness")}</h2>
            <T en={<p>
                Convexity bounds a function from below by planes. Algorithms need bounds on the curvature from both sides.
            </p>} ko={<p>
                Convexity는 함수를 평면으로 아래에서 제한한다. 알고리즘을 분석하려면 curvature를 양쪽에서 제한해야 한다.
            </p>}/>
            <Definition title={t("m-strongly convex, M-smooth", "m-strongly convex와 M-smooth")}>
                <T en={<p>
                    A twice continuously differentiable f is m-strongly convex on a convex set S if the left inequality holds on S with m &gt; 0. It is
                    M-smooth, that is, its gradient is Lipschitz continuous with constant M, if the right one holds (for convex f).
                </p>} ko={<p>
                    두 번 연속 미분 가능한 f가 convex set S에서 m &gt; 0에 대해 왼쪽 부등식을 만족하면 S에서 m-strongly convex라고 한다. Convex f가 오른쪽 부등식을
                    만족하면 gradient가 상수 M으로 Lipschitz 연속이며, 이때 M-smooth라고 한다.
                </p>}/>
                <Equation x="m I \preceq \nabla^2 f(x) \preceq M I \qquad \forall x \in S" terms={[
                    ["m", t("new term: strong convexity constant, a lower bound on all eigenvalues", "새로 추가된 항. strong convexity의 상수. 모든 eigenvalue의 하한")],
                    ["M", t("new term: smoothness constant, an upper bound on all eigenvalues", "새로 추가된 항. smoothness의 상수. 모든 eigenvalue의 상한")],
                    ["S", t("convex set, usually a sublevel set that contains all iterates", "convex set. 보통 모든 iterate를 포함하는 sublevel set")], ["I", t("identity matrix", "단위 행렬")],
                ]}/>
            </Definition>
            <Theorem title={t("quadratic bounds", "quadratic bound")}>
                <T en={<p>If both inequalities hold on S, then for all x and y in S</p>} ko={<p>두 부등식이 S에서 성립하면 S의 모든 x, y에 대해 다음이 성립한다.</p>}/>
                <Equation x="\tfrac{m}{2} \lVert y - x \rVert^2 \;\le\; f(y) - f(x) - \nabla f(x)^\top (y - x) \;\le\; \tfrac{M}{2} \lVert y - x \rVert^2" terms={[
                    ["m, M", t("strong convexity and smoothness constants", "strong convexity와 smoothness의 상수")], ["x, y", t("points of S", "S의 점")],
                ]}/>
                <T en={<p>If S is the whole space and p* is the minimum of f, attained at x*, then</p>} ko={<p>S가 전체 공간이고 f의 최솟값 p*를 x*에서 갖는다면 다음도 성립한다.</p>}/>
                <Equation x="\frac{1}{2M} \lVert \nabla f(x) \rVert^2 \;\le\; f(x) - p^\star \;\le\; \frac{1}{2m} \lVert \nabla f(x) \rVert^2, \qquad \lVert x - x^\star \rVert \le \frac{1}{m} \lVert \nabla f(x) \rVert" terms={[
                    ["p^\\star, x^\\star", t("minimum and minimiser of f", "f의 최솟값과 minimiser")], ["\\nabla f(x)", t("gradient at x, which can be computed", "x에서의 gradient. 계산할 수 있는 양이다")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The first line is Taylor's theorem with the bounds on the Hessian. For the second line fix x and minimise all parts of{" "}
                    <M x="f(x) + \nabla f(x)^\top (y-x) + \tfrac{m}{2} \lVert y - x \rVert^2 \le f(y) \le f(x) + \nabla f(x)^\top (y-x) + \tfrac{M}{2} \lVert y - x \rVert^2"/>{" "}
                    over y. The quadratic with the constant c is smallest at <M x="y = x - \nabla f(x)/c"/> with the value{" "}
                    <M x="f(x) - \lVert \nabla f(x) \rVert^2 / (2c)"/>. Hence{" "}
                    <M x="f(x) - \lVert \nabla f(x) \rVert^2/(2m) \le p^\star \le f(x) - \lVert \nabla f(x) \rVert^2/(2M)"/>. For the distance, add the left bound of
                    the first line for (x, x*) and for (x*, x). With ∇f(x*) = 0 this gives{" "}
                    <M x="m \lVert x - x^\star \rVert^2 \le \nabla f(x)^\top (x - x^\star) \le \lVert \nabla f(x) \rVert \, \lVert x - x^\star \rVert"/>. ∎
                </p>} ko={<p>
                    첫 식은 Taylor 정리에 Hessian의 상한과 하한을 대입한 것이다. 둘째 식을 얻기 위해 x를 고정하고{" "}
                    <M x="f(x) + \nabla f(x)^\top (y-x) + \tfrac{m}{2} \lVert y - x \rVert^2 \le f(y) \le f(x) + \nabla f(x)^\top (y-x) + \tfrac{M}{2} \lVert y - x \rVert^2"/>의
                    각 변을 y에 대해 최소화한다. 상수가 c인 quadratic은 <M x="y = x - \nabla f(x)/c"/>에서 최솟값{" "}
                    <M x="f(x) - \lVert \nabla f(x) \rVert^2 / (2c)"/>를 갖는다. 따라서{" "}
                    <M x="f(x) - \lVert \nabla f(x) \rVert^2/(2m) \le p^\star \le f(x) - \lVert \nabla f(x) \rVert^2/(2M)"/>이다. 거리에 대해서는 첫 식의 왼쪽
                    부등식을 (x, x*)와 (x*, x)에 적용하여 더한다. ∇f(x*) = 0이므로{" "}
                    <M x="m \lVert x - x^\star \rVert^2 \le \nabla f(x)^\top (x - x^\star) \le \lVert \nabla f(x) \rVert \, \lVert x - x^\star \rVert"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The gradient at one point thus bounds the unknown error in both directions, which justifies stopping an algorithm when the gradient is
                small. The upper bound also depends on m: if m is close to 0, a small gradient does not imply a small error. The ratio M/m is the{" "}
                <b>condition number</b> and governs the speed of gradient descent.
            </p>} ko={<p>
                한 점의 gradient로 알 수 없는 오차를 양쪽에서 제한할 수 있으므로, gradient가 작아졌을 때 알고리즘을 멈추는 것이 정당화된다. 상한은 m에도 의존한다. m이 0에
                가까우면 gradient가 작아도 오차가 작다고 할 수 없다. 비 M/m을 <b>condition number</b>라고 하며, 이 값이 gradient descent의 속도를 정한다.
            </p>}/>
            <Example>
                <T en={<p>
                    For <M x="f(x) = \tfrac12 (x_1^2 + 10 x_2^2)"/> the constants are m = 1 and M = 10. At (2, 1) the gradient is (2, 10) with the squared
                    length 104. The bounds are 104/20 = 5.2 and 104/2 = 52, and the actual error f(x) − p* = 7 lies between them. For{" "}
                    <M x="\sqrt{1 + \lVert x \rVert^2}"/> with <M x="v = \sqrt{1 + \lVert x \rVert^2}"/> the eigenvalues are 1/v across and{" "}
                    <M x="1/v^3"/> along the direction of x. The function is 1-smooth, but its smallest eigenvalue tends to 0 far from the origin, so it is strongly
                    convex only on bounded sets. At (2, 1) the eigenvalues are 0.408 and 0.068.
                </p>} ko={<p>
                    <M x="f(x) = \tfrac12 (x_1^2 + 10 x_2^2)"/>에서는 m = 1, M = 10이다. (2, 1)에서 gradient는 (2, 10)이고 크기의 제곱은 104이다. 하한은 104/20 =
                    5.2, 상한은 104/2 = 52이며, 실제 오차 f(x) − p* = 7은 그 사이에 있다. <M x="\sqrt{1 + \lVert x \rVert^2}"/>에서{" "}
                    <M x="v = \sqrt{1 + \lVert x \rVert^2}"/>로 두면 eigenvalue는 x에 수직인 방향으로 1/v, x 방향으로 <M x="1/v^3"/>이다. 이 함수는 1-smooth이지만
                    원점에서 멀어질수록 최소 eigenvalue가 0에 가까워지므로 유계인 집합에서만 strongly convex이다. (2, 1)에서 eigenvalue는 0.408과 0.068이다.
                </p>}/>
            </Example>

            <h2>Demo</h2>
            <DemoBoundary><FunctionLab/></DemoBoundary>
            <T en={<p>
                For the double well, choose x near zero. The Hessian then has a negative eigenvalue, the tangent plane cuts through the graph and the
                chord between the two minima lies below the graph. At x = (1, 0) all eigenvalues are positive although the function is not convex: a
                positive definite Hessian at one point proves only local convexity.
            </p>} ko={<p>
                Double well에서 x를 0 근처에 두면 Hessian에 음의 eigenvalue가 생기고, tangent plane이 그래프를 가로지르며, 두 minimum을 잇는 chord가 그 사이의
                그래프보다 아래에 놓인다. x = (1, 0)에서는 함수가 convex가 아닌데도 모든 eigenvalue가 양수이다. 한 점의 Hessian이 positive definite라는 사실은 그 근방의
                convexity만 보장한다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li>Convexity does not guarantee that a minimiser exists. The function <M x="e^{x}"/> is convex and has none. Strong convexity on the whole
                    space guarantees a unique one, since the quadratic lower bound makes all sublevel sets bounded.</li>
                <li>Convexity does not imply fast algorithms, because the curvature may vanish or differ strongly between directions. The descent page
                    quantifies this by the condition number.</li>
                <li>Numerical tests can refute convexity and cannot prove it. One pair of points with a negative chord gap is a counterexample, whereas any finite
                    number of successful tests leaves the rest of the domain open.</li>
                <li>Exponentials overflow in double precision for arguments above about 709. The implementation of log-sum-exp subtracts the largest exponent before
                    exponentiating and adds it back afterwards, which changes neither the value nor the weights.</li>
            </ul>} ko={<ul>
                <li>Convexity는 minimiser의 존재를 보장하지 않는다. <M x="e^{x}"/>는 convex이지만 minimiser가 없다. 전체 공간에서 strongly convex이면 quadratic
                    하한에 의해 모든 sublevel set이 유계이므로 minimiser가 존재하고 유일하다.</li>
                <li>Convexity는 빠른 수렴을 보장하지도 않는다. Curvature가 0에 가까워지거나 방향에 따라 크게 다를 수 있기 때문이다. Descent 페이지에서 이를 condition
                    number로 정량화한다.</li>
                <li>수치 실험으로는 convexity를 반증할 수 있을 뿐 증명할 수 없다. Chord와 그래프의 간격이 음수인 두 점이 하나라도 있으면 반례가 되지만, 유한한 횟수의 시험을
                    모두 통과해도 정의역의 나머지에 대해서는 알 수 없다.</li>
                <li>Double precision에서 지수 함수는 인수가 약 709를 넘으면 overflow를 일으킨다. Log-sum-exp의 구현에서는 가장 큰 지수를 먼저 빼고 계산한 다음 다시
                    더한다. 함숫값과 가중치는 달라지지 않는다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/functions.py", code: python}, {path: "document/src/engine/functions.ts", code: typescript}]}/>
            <References works={["boyd", "rockafellar", "lectures"]}/>
        </>
    )
}

export default ConvexFunctions
