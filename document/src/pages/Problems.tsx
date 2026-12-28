import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ForceLab from "../views/ForceLab"
import python from "../../../python/copt/convex/forces.py?raw"
import typescript from "../engine/forces.ts?raw"

const Problems = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A convex optimization problem minimizes a convex function over a convex set. This page combines the two previous ones: it gives the standard
                form, proves that every local optimum is global, derives the optimality condition, and orders the classes LP, QP, SOCP and SDP by
                generality (Boyd and Vandenberghe, 2004, chapter 4). The class of a problem determines which solver applies, so most of the work in an
                application consists of rewriting a problem until it has one of these forms. The contact forces of a standing quadruped are formulated
                as a QP.
            </p>} ko={<p>
                Convex optimization problem은 convex set 위에서 convex function을 최소화하는 문제이다. 이 페이지에서는 앞의 두 페이지를 결합하여 standard form을
                정의하고, 모든 local optimum이 global optimum임을 증명하고, optimality condition을 유도한 다음, LP, QP, SOCP, SDP를 일반성의 순서로 정리한다(Boyd와
                Vandenberghe, 2004, 4장). 문제가 속한 종류에 따라 쓸 수 있는 solver가 정해지므로, 응용에서는 문제를 이 가운데 한 형태로 고쳐 쓰는 일이 큰 비중을
                차지한다. 예로 서 있는 quadruped robot의 contact force를 QP로 나타낸다.
            </p>}/>

            <h2>{t("Standard Form", "Standard form")}</h2>
            <Equation x="\begin{aligned} \text{minimize} \quad & f_0(x) \\ \text{subject to} \quad & f_i(x) \le 0, \quad i = 1, \dots, m \\ & Ax = b \end{aligned}" terms={[
                ["x", t("optimization variable", "최적화 변수")], ["f_0", t("convex objective", "convex objective function")],
                ["f_i", t("convex inequality constraint functions", "convex 부등식 제약 함수")],
                ["A, b", t("affine equality constraints", "affine 등식 제약")], ["m", t("number of inequality constraints", "부등식 제약의 수")],
            ]}/>
            <Definition title={t("feasible, optimal, active", "feasible, optimal, active")}>
                <T en={<ul>
                    <li>A point is <b>feasible</b> if it satisfies all constraints. If no such point exists the problem is <b>infeasible</b>.</li>
                    <li>The <b>optimal value</b> p* is the infimum of <M x="f_0"/> over the feasible points. By convention p* = +∞ for an infeasible problem, and
                        p* = −∞ if the objective is unbounded below.</li>
                    <li>A feasible x with <M x="f_0(x) = p^\star"/> is <b>optimal</b>. It is <b>locally optimal</b> if it is best among the feasible points
                        within some distance R &gt; 0 of x.</li>
                    <li>The constraint i is <b>active</b> at x if <M x="f_i(x) = 0"/> and inactive if <M x="f_i(x) < 0"/>.</li>
                </ul>} ko={<ul>
                    <li>모든 제약을 만족하는 점을 <b>feasible</b> point라고 한다. 그러한 점이 없으면 문제가 <b>infeasible</b>이다.</li>
                    <li><b>Optimal value</b> p*는 feasible point에서 <M x="f_0"/>이 갖는 값의 infimum이다. Infeasible한 문제에서는 p* = +∞, objective function이
                        아래로 유계가 아니면 p* = −∞로 정한다.</li>
                    <li><M x="f_0(x) = p^\star"/>인 feasible point x는 <b>optimal</b>이다. 어떤 R &gt; 0에 대해 x에서 거리 R 이내의 feasible point 가운데 가장
                        좋으면 <b>locally optimal</b>이다.</li>
                    <li><M x="f_i(x) = 0"/>이면 i번째 제약이 x에서 <b>active</b>이고, <M x="f_i(x) < 0"/>이면 inactive이다.</li>
                </ul>}/>
            </Definition>
            <T en={<p>
                The inequality functions must be convex so that their sublevel sets <M x="\{x : f_i(x) \le 0\}"/> are convex. The equalities must be affine: a
                nonlinear equality such as <M x="x_1^2 + x_2^2 = 1"/> describes a circle, which contains no chord of its own. The feasible set is then an
                intersection of convex sets and is convex. The definition refers to the functions and not only to the set they describe. The constraints{" "}
                <M x="x^3 \le 0"/> and <M x="x \le 0"/> have the same solutions, but only the second one is in standard form, because{" "}
                <M x="x^3"/> is not convex.
            </p>} ko={<p>
                부등식 제약 함수가 convex이면 그 sublevel set <M x="\{x : f_i(x) \le 0\}"/>이 convex가 된다. 등식 제약은 affine이어야 한다.{" "}
                <M x="x_1^2 + x_2^2 = 1"/>과 같은 비선형 등식은 원을 나타내며, 원 위의 두 점을 잇는 선분은 원에 포함되지 않는다. 이 조건에서 feasible set은 convex
                set의 교집합이므로 convex이다. 정의에서는 제약이 나타내는 집합뿐 아니라 함수 자체도 본다. <M x="x^3 \le 0"/>과 <M x="x \le 0"/>은 해가 같지만{" "}
                <M x="x^3"/>이 convex가 아니므로 두 번째만 standard form이다.
            </p>}/>
            <Theorem title={t("local implies global", "local optimum은 global optimum이다")}>
                <T en={<p>
                    Every locally optimal point of a convex problem is optimal. The set of optimal points is convex, and it contains at most one point if{" "}
                    <M x="f_0"/> is strictly convex.
                </p>} ko={<p>
                    Convex problem의 모든 locally optimal point는 optimal이다. Optimal point의 집합은 convex이고, <M x="f_0"/>이 strictly convex이면 많아야 한
                    점으로 이루어진다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let x be locally optimal with radius R, and suppose a feasible y has <M x="f_0(y) < f_0(x)"/>. For 0 &lt; s ≤ 1 the point{" "}
                    <M x="z = x + s(y - x)"/> is feasible, because the feasible set is convex, and
                </p>} ko={<p>
                    x가 반경 R에서 locally optimal이고 <M x="f_0(y) < f_0(x)"/>인 feasible point y가 있다고 하자. Feasible set이 convex이므로 0 &lt; s ≤ 1일 때{" "}
                    <M x="z = x + s(y - x)"/>는 feasible이고, 다음이 성립한다.
                </p>}/>
                <Equation x="f_0(z) \le (1 - s) f_0(x) + s f_0(y) < f_0(x)" terms={[
                    ["s", t("position on the segment from x to y", "x에서 y로 향하는 선분 위의 위치")], ["x, y", t("local optimum and a better point", "local optimum과 더 좋은 점")], ["z", t("point of the segment", "선분 위의 점")],
                ]}/>
                <T en={<p>
                    For <M x="s < R / \lVert y - x \rVert"/> the point z lies within the distance R of x and is better than x, a contradiction. The optimal set is
                    the intersection of the feasible set with the sublevel set <M x="\{x : f_0(x) \le p^\star\}"/>, hence convex. If two different points
                    were optimal and <M x="f_0"/> strictly convex, their midpoint would be feasible with a value below p*. ∎
                </p>} ko={<p>
                    <M x="s < R / \lVert y - x \rVert"/>이면 z는 x에서 거리 R 이내에 있으면서 x보다 좋으므로 모순이다. Optimal set은 feasible set과 sublevel set{" "}
                    <M x="\{x : f_0(x) \le p^\star\}"/>의 교집합이므로 convex이다. <M x="f_0"/>이 strictly convex인데 서로 다른 두 점이 optimal이라면, 두 점의
                    중점이 feasible이면서 p*보다 작은 값을 가지므로 모순이다. ∎
                </p>}/>
            </Proof>

            <h2>{t("Optimality Condition", "Optimality condition")}</h2>
            <Theorem title={t("first-order optimality", "1차 optimality condition")}>
                <T en={<p>Let <M x="f_0"/> be convex and differentiable and let X be the convex feasible set. A point x of X is optimal if and only if</p>}
                   ko={<p><M x="f_0"/>이 미분 가능한 convex function이고 X가 convex feasible set이라고 하자. X의 점 x가 optimal일 필요충분조건은 다음과 같다.</p>}/>
                <Equation x="\nabla f_0(x)^\top (y - x) \ge 0 \qquad \forall y \in X" terms={[
                    ["\\nabla f_0(x)", t("gradient of the objective at x", "x에서 objective function의 gradient")], ["y", t("any feasible point", "임의의 feasible point")],
                    ["X", t("feasible set", "feasible set")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    If the condition holds, the first-order condition for convexity gives{" "}
                    <M x="f_0(y) \ge f_0(x) + \nabla f_0(x)^\top (y - x) \ge f_0(x)"/> for all feasible y. Conversely, if the product is negative for some y,
                    then <M x="f_0(x + s(y - x))"/> has a negative derivative at s = 0, so a feasible point near x has a smaller value and x is not optimal. ∎
                </p>} ko={<p>
                    조건이 성립하면 convexity의 1차 조건에 의해 모든 feasible y에서{" "}
                    <M x="f_0(y) \ge f_0(x) + \nabla f_0(x)^\top (y - x) \ge f_0(x)"/>이다. 거꾸로 어떤 y에서 내적이 음수이면{" "}
                    <M x="f_0(x + s(y - x))"/>의 s = 0에서의 도함수가 음수이다. 따라서 x 근처에 값이 더 작은 feasible point가 있고, x는 optimal이 아니다. ∎
                </p>}/>
            </Proof>
            <T en={<><p>
                No feasible direction decreases the objective to first order. Three special cases are used below.
            </p><ul>
                <li><b>No constraints.</b> With <M x="y = x - s \nabla f_0(x)"/> the condition requires{" "}
                    <M x="-s \lVert \nabla f_0(x) \rVert^2 \ge 0"/>, that is <M x="\nabla f_0(x) = 0"/>.</li>
                <li><b>Equality constraints Ax = b.</b> The feasible y are x + v with Av = 0. As v and −v are both allowed, the gradient is orthogonal to
                    the null space of A. This orthogonal complement is the range of <M x="A^\top"/>, so there is a vector ν with{" "}
                    <M x="\nabla f_0(x) + A^\top \nu = 0"/>.</li>
                <li><b>Nonnegativity x ≥ 0.</b> Letting single components of y grow shows <M x="\nabla f_0(x) \ge 0"/>, and y = 0 gives{" "}
                    <M x="\nabla f_0(x)^\top x \le 0"/>. Together, <M x="x_i \, \partial f_0 / \partial x_i = 0"/> for every i. A variable is zero or its
                    partial derivative is.</li>
            </ul><p>
                The vector ν and the products that vanish reappear on the duality page as multipliers and complementary slackness. For{" "}
                <M x="f_0(z) = \tfrac12 \lVert z - x \rVert^2"/> the condition is the inequality that characterizes the projection on the first page.
            </p></>} ko={<><p>
                즉 objective function을 1차 근사에서 감소시키는 feasible direction이 없다. 아래에서는 다음의 세 경우를 쓴다.
            </p><ul>
                <li><b>제약이 없는 경우.</b> <M x="y = x - s \nabla f_0(x)"/>를 대입하면 <M x="-s \lVert \nabla f_0(x) \rVert^2 \ge 0"/>이어야 하므로{" "}
                    <M x="\nabla f_0(x) = 0"/>이다.</li>
                <li><b>등식 제약 Ax = b.</b> Feasible y는 Av = 0인 v에 대해 x + v이다. v와 −v가 모두 허용되므로 gradient는 A의 null space에 수직이다. 그 직교
                    여공간은 <M x="A^\top"/>의 range이므로, <M x="\nabla f_0(x) + A^\top \nu = 0"/>인 벡터 ν가 존재한다.</li>
                <li><b>x ≥ 0.</b> y의 성분을 하나씩 키워 보면 <M x="\nabla f_0(x) \ge 0"/>이고, y = 0을 대입하면 <M x="\nabla f_0(x)^\top x \le 0"/>이다. 따라서
                    모든 i에서 <M x="x_i \, \partial f_0 / \partial x_i = 0"/>이다. 변수가 0이거나 그 편미분이 0이다.</li>
            </ul><p>
                벡터 ν와 0이 되는 곱은 duality 페이지에서 multiplier와 complementary slackness로 다시 나온다.{" "}
                <M x="f_0(z) = \tfrac12 \lVert z - x \rVert^2"/>이면 이 조건은 첫 페이지에서 projection을 특징짓는 부등식과 같다.
            </p></>}/>

            <h2>{t("Problem Classes", "문제의 종류")}</h2>
            <table>
                <caption>{t("Table 1. Problem classes in the order of increasing generality. All of them may include affine equalities.", "표 1. 일반성이 커지는 순서로 나열한 문제의 종류. 모두 affine 등식 제약을 포함할 수 있다.")}</caption>
                <thead><tr><th/><th>{t("objective", "objective function")}</th><th>{t("inequality constraints", "부등식 제약")}</th><th>{t("use in robotics", "로봇공학에서의 예")}</th></tr></thead>
                <tbody>
                    <tr><th>LP</th><td><M x="c^\top x"/></td><td><M x="Gx \le h"/></td><td>{t("force closure tests", "force closure 판정")}</td></tr>
                    <tr><th>QP</th><td><M x="\tfrac12 x^\top P x + q^\top x, \; P \succeq 0"/></td><td><M x="Gx \le h"/></td><td>{t("MPC, CBF filters, whole-body control", "MPC, CBF filter, whole-body control")}</td></tr>
                    <tr><th>QCQP</th><td>{t("as QP", "QP와 같음")}</td><td><M x="\tfrac12 x^\top P_i x + q_i^\top x + r_i \le 0, \; P_i \succeq 0"/></td><td>{t("ellipsoidal terminal sets", "타원체 terminal set")}</td></tr>
                    <tr><th>SOCP</th><td><M x="c^\top x"/></td><td><M x="\lVert A_i x + b_i \rVert \le c_i^\top x + d_i"/></td><td>{t("exact friction cones", "정확한 friction cone")}</td></tr>
                    <tr><th>SDP</th><td><M x="c^\top x"/></td><td><M x="F_0 + \textstyle\sum_j x_j F_j \succeq 0"/></td><td><Link to={to("/algo/semidefinite-programming")}>{t("search for quadratic Lyapunov functions", "quadratic Lyapunov function의 탐색")}</Link></td></tr>
                </tbody>
            </table>
            <Theorem title={t("hierarchy", "포함 관계")}>
                <T en={<p>Each class of table 1 can be written as a problem of the next one.</p>} ko={<p>표 1의 각 종류는 다음 종류의 문제로 쓸 수 있다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    LP to QP: P = 0. QP to QCQP: <M x="P_i = 0"/>. QCQP to SOCP: a quadratic objective is first moved to a constraint by a new variable s that is
                    minimized subject to <M x="f_0(x) \le s"/>. Factor <M x="P_i = F_i^\top F_i"/>, which is possible for a positive semidefinite matrix.
                    The constraint becomes <M x="\lVert F_i x \rVert^2 \le w"/> with the affine function <M x="w = -2 q_i^\top x - 2 r_i"/>, and for any
                    vector u and number w
                </p>} ko={<p>
                    LP는 P = 0인 QP이고, QP는 <M x="P_i = 0"/>인 QCQP이다. QCQP를 SOCP로 쓰려면 먼저 새 변수 s를 두고 <M x="f_0(x) \le s"/>를 지키며 s를
                    최소화하여 quadratic objective를 제약으로 옮긴다. Positive semidefinite 행렬은 <M x="P_i = F_i^\top F_i"/>로 분해할 수 있으므로, 제약은 affine
                    function <M x="w = -2 q_i^\top x - 2 r_i"/>에 대해 <M x="\lVert F_i x \rVert^2 \le w"/>가 된다. 임의의 벡터 u와 수 w에 대해 다음이 성립한다.
                </p>}/>
                <Equation x="\lVert u \rVert^2 \le w \iff \left\lVert \begin{bmatrix} 2u \\ w - 1 \end{bmatrix} \right\rVert \le w + 1, \qquad\quad \lVert u \rVert \le s \iff \begin{bmatrix} s I & u \\ u^\top & s \end{bmatrix} \succeq 0" terms={[
                    ["u", t("vector that is affine in x", "x에 대해 affine인 벡터")], ["w, s", t("numbers that are affine in x", "x에 대해 affine인 수")], ["I", t("identity matrix", "단위 행렬")],
                ]}/>
                <T en={<p>
                    The first equivalence follows by squaring, since <M x="(w+1)^2 - (w-1)^2 = 4w"/>. The right side of the second equivalence is a matrix
                    inequality that is affine in x. For s &gt; 0 it holds if and only if the Schur complement{" "}
                    <M x="s - u^\top u / s"/> is nonnegative, which is <M x="\lVert u \rVert \le s"/>. For s = 0 both sides require u = 0, and for s &lt; 0 both
                    fail. Hence SOCP is a special case of SDP. ∎
                </p>} ko={<p>
                    첫 번째 동치는 양변을 제곱하고 <M x="(w+1)^2 - (w-1)^2 = 4w"/>를 쓰면 나온다. 두 번째 동치의 오른쪽은 x에 대해 affine인 행렬 부등식이다. s &gt; 0이면
                    Schur complement <M x="s - u^\top u / s"/>가 0 이상인 것과 같고, 이는 <M x="\lVert u \rVert \le s"/>이다. s = 0이면 양쪽 모두 u = 0이어야 하고,
                    s &lt; 0이면 양쪽 모두 성립하지 않는다. 따라서 SOCP는 SDP의 특수한 경우이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Generality has a cost. A linear constraint couples to the solver through one number, its slack, whereas a semidefinite constraint of size k
                requires factorizations of k × k matrices in every iteration. A problem should therefore be stated in the smallest class that contains it, and
                the matrix form of a second-order cone is used in proofs, not in solvers. Lobo et al. (1998) give the interior-point theory and many
                applications of SOCP.
            </p>} ko={<p>
                일반적인 종류일수록 계산량이 크다. 선형 제약은 slack이라는 수 하나로 solver에 들어가지만, 크기가 k인 semidefinite 제약에서는 반복마다 k × k 행렬을
                분해해야 한다. 따라서 문제는 그것을 포함하는 가장 작은 종류로 써야 한다. Second-order cone의 행렬 표현은 증명에 쓰며 solver에는 쓰지 않는다. Lobo et
                al.(1998)은 SOCP의 interior-point 이론과 여러 응용을 다룬다.
            </p>}/>

            <h2>{t("Equivalent Transformations", "동치 변환")}</h2>
            <T en={<p>
                Two problems are equivalent if a solution of one directly yields a solution of the other. The transformations in table 2 preserve convexity and
                are the usual way into standard form.
            </p>} ko={<p>
                한 문제의 해에서 다른 문제의 해를 바로 얻을 수 있으면 두 문제는 동치이다. 표 2의 변환은 convexity를 보존하며, 문제를 standard form으로 고칠 때 주로 쓴다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Transformations", "표 2. 동치 변환")}</caption>
                <thead><tr><th>{t("transformation", "변환")}</th><th>{t("before", "변환 전")}</th><th>{t("after", "변환 후")}</th></tr></thead>
                <tbody>
                    <tr><th>epigraph form</th><td><M x="\min f_0(x)"/></td><td><M x="\min s \;\; \text{s.t.} \;\; f_0(x) \le s"/></td></tr>
                    <tr><th>{t("largest value", "최댓값")}</th><td><M x="\max_i (a_i^\top x + b_i) \le s"/></td><td><M x="a_i^\top x + b_i \le s \;\; \forall i"/></td></tr>
                    <tr><th>{t("absolute value", "절댓값")}</th><td><M x="|a^\top x - b| \le s"/></td><td><M x="-s \le a^\top x - b \le s"/></td></tr>
                    <tr><th>slack variable</th><td><M x="Gx \le h"/></td><td><M x="Gx + s = h, \; s \ge 0"/></td></tr>
                    <tr><th>{t("elimination of equalities", "등식의 소거")}</th><td><M x="Ax = b"/></td><td><M x="x = x_0 + F z, \;\; A x_0 = b, \; A F = 0"/></td></tr>
                </tbody>
            </table>
            <T en={<p>
                The epigraph form shows that a linear objective is no restriction. The transformation of the absolute value works only on the side of
                the inequality that keeps the set convex. A constraint <M x="|x| \ge 1"/> describes two separate intervals and has no convex form.
            </p>} ko={<p>
                Epigraph form에서 objective function을 선형으로 제한해도 일반성을 잃지 않음을 알 수 있다. 절댓값의 변환은 집합이 convex가 되는 방향의 부등식에서만 쓸 수
                있다. 제약 <M x="|x| \ge 1"/>은 떨어져 있는 두 구간을 나타내므로 convex 형태로 쓸 수 없다.
            </p>}/>
            <Example title={t("one estimate from three measurements", "측정값 세 개로 구하는 추정값")}>
                <T en={<><p>
                    A distance is measured three times with the results 1, 2 and 6 m. The estimate x that minimizes a norm of the residuals depends on the norm.
                </p><ul>
                    <li><b>Sum of squares.</b> <M x="(x-1)^2 + (x-2)^2 + (x-6)^2"/> is an unconstrained QP. Its derivative 6x − 18 vanishes at the mean
                        x = 3.</li>
                    <li><b>Sum of absolute values.</b> <M x="|x-1| + |x-2| + |x-6|"/> becomes the LP of minimizing <M x="s_1 + s_2 + s_3"/> subject to{" "}
                        <M x="-s_i \le x - b_i \le s_i"/>. Between 1 and 2 the slope is 1 − 2 = −1, and between 2 and 6 it is 2 − 1 = 1. The minimum is at the
                        median x = 2 with s = (1, 0, 4) and the value 5.</li>
                    <li><b>Largest absolute value.</b> Minimizing s subject to <M x="-s \le x - b_i \le s"/> gives the midpoint of the extreme values, x = 3.5 with
                        s = 2.5.</li>
                </ul><p>
                    If the third measurement is an outlier of 60 m, the three estimates become 21, 2 and 30.5. The LP estimate does not change. The choice of the
                    objective is thus a statement about the errors one expects, and all three choices are convex. The page on <Link to={to("/algo/least-squares")}>least squares</Link> continues this comparison.
                </p></>} ko={<><p>
                    거리를 세 번 측정하여 1, 2, 6 m를 얻었다. 잔차의 norm을 최소화하는 추정값 x는 어떤 norm을 쓰는지에 따라 달라진다.
                </p><ul>
                    <li><b>제곱합.</b> <M x="(x-1)^2 + (x-2)^2 + (x-6)^2"/>은 제약이 없는 QP이다. 도함수 6x − 18이 0이 되는 평균 x = 3이 해이다.</li>
                    <li><b>절댓값의 합.</b> <M x="|x-1| + |x-2| + |x-6|"/>은 <M x="-s_i \le x - b_i \le s_i"/>를 지키며{" "}
                        <M x="s_1 + s_2 + s_3"/>을 최소화하는 LP가 된다. 기울기는 1과 2 사이에서 1 − 2 = −1, 2와 6 사이에서 2 − 1 = 1이다. 따라서 중앙값 x = 2에서
                        최소이며 s = (1, 0, 4), 최솟값은 5이다.</li>
                    <li><b>절댓값의 최댓값.</b> <M x="-s \le x - b_i \le s"/>를 지키며 s를 최소화하면 양 끝 값의 중점 x = 3.5와 s = 2.5를 얻는다.</li>
                </ul><p>
                    세 번째 측정값이 60 m인 outlier라면 세 추정값은 21, 2, 30.5가 되고, LP로 구한 추정값은 변하지 않는다. 따라서 objective function의 선택은 예상하는 오차에
                    대한 가정이며, 세 선택이 모두 convex이다. 이 비교는 <Link to={to("/algo/least-squares")}>least squares 페이지</Link>에서 이어진다.
                </p></>}/>
            </Example>

            <h2>{t("Contact Forces of a Quadruped", "Quadruped robot의 contact force")}</h2>
            <T en={<p>
                A robot that stands still has to choose the force at each foot. With four feet there are twelve force components and only six
                equations of static equilibrium. The remaining freedom is resolved by minimizing the squared forces:
            </p>} ko={<p>
                정지해 서 있는 로봇은 발마다 힘을 정해야 한다. 발이 네 개이면 힘의 성분은 12개이고 정적 평형식은 6개뿐이다. 남는 자유도는 힘의
                제곱합을 최소화하여 정한다.
            </p>}/>
            <Equation x="\begin{aligned} \text{minimize} \quad & \tfrac12 \sum_i \lVert f_i \rVert^2 \\ \text{subject to} \quad & \sum_i f_i + f_{\text{push}} + m g = 0, \qquad \sum_i (r_i - c) \times f_i = 0 \\ & |f_{i,x}|, |f_{i,y}| \le \tfrac{\mu}{\sqrt2} f_{i,z}, \qquad f_{i,z} \le f_{\max} \end{aligned}" terms={[
                ["f_i", t("force of the ground on foot i", "지면이 i번째 발에 주는 힘")], ["r_i", t("position of foot i", "i번째 발의 위치")],
                ["c", t("center of mass, where the push acts", "center of mass. 미는 힘의 작용점")], ["f_{\\text{push}}", t("external push", "외부에서 미는 힘")],
                ["m g", t("gravity, 15 kg × 9.81 m/s² downwards", "중력. 15 kg × 9.81 m/s², 아래 방향")], ["\\mu", t("friction coefficient", "마찰 계수")],
                ["f_{\\max}", t("largest normal force of a foot, 150 N", "발 하나의 최대 normal force, 150 N")],
            ]}/>
            <T en={<p>
                In the notation of table 1 the variable stacks the four forces, P = I, q = 0, and A consists of the blocks I and{" "}
                <M x="[r_i - c]_\times"/>, the matrix of the cross product. Each absolute value gives two linear inequalities, so G has 5 rows per
                foot and 20 rows in total. The Hessian is positive definite, and by the theorem above the solution is unique.
            </p>} ko={<p>
                표 1의 기호로 쓰면 변수는 네 힘을 이어 붙인 벡터이고 P = I, q = 0이며, A는 블록 I와 외적의 행렬 <M x="[r_i - c]_\times"/>로 이루어진다. 절댓값
                하나가 선형 부등식 두 개가 되므로 G의 행은 발마다 5개, 모두 20개이다. Hessian이 positive definite이므로 앞의 정리에 의해 해가 유일하다.
            </p>}/>

            <h3>{t("Solution without active inequalities", "부등식이 active가 아닐 때의 해")}</h3>
            <T en={<p>
                As long as no inequality is active, only the equalities matter. The optimality condition for equality constraints is{" "}
                <M x="f + A^\top \nu = 0"/>. Inserting <M x="f = -A^\top \nu"/> into Af = b gives the least-norm solution{" "}
                <M x="f = A^\top (A A^\top)^{-1} b"/>. Let the feet be at <M x="(\pm a, \pm d, 0)"/>, the center of mass at{" "}
                <M x="(c_x, 0, h)"/>, and let a push F act along x. Then
            </p>} ko={<p>
                부등식이 active가 아니면 등식 제약만 남는다. 등식 제약에 대한 optimality condition은 <M x="f + A^\top \nu = 0"/>이고,{" "}
                <M x="f = -A^\top \nu"/>를 Af = b에 대입하면 least-norm solution <M x="f = A^\top (A A^\top)^{-1} b"/>를 얻는다. 발이{" "}
                <M x="(\pm a, \pm d, 0)"/>에 있고 center of mass가 <M x="(c_x, 0, h)"/>에 있으며 미는 힘 F가 x 방향으로 작용하면 다음과 같다.
            </p>}/>
            <Equation x="f_{i,x} = -\frac{F}{4}, \qquad f_{i,y} = 0, \qquad f_{i,z} = \frac{mg}{4} \Big( 1 + \frac{c_x}{x_i} \Big) + \frac{F h}{4 x_i}" terms={[
                ["x_i", t("x coordinate of foot i, +a for the front feet and −a for the rear feet, a = 0.19 m", "i번째 발의 x 좌표. 앞발은 +a, 뒷발은 −a이고 a = 0.19 m")], ["F", t("push along x in newtons", "x 방향으로 미는 힘(N)")],
                ["h", t("height of the center of mass", "center of mass의 높이")], ["c_x", t("offset of the center of mass along x", "center of mass의 x 방향 위치")], ["mg", t("weight, 147.15 N", "무게. 147.15 N")],
            ]}/>
            <Proof>
                <T en={<p>
                    The range of <M x="A^\top"/> consists of the forces <M x="f_i = \alpha + \beta \times (r_i - c)"/> with two vectors α and β. The stated forces have
                    this form with <M x="\beta_x = \beta_z = 0"/>, since <M x="1/x_i = x_i / a^2"/> makes the normal force affine in <M x="x_i"/>. They
                    are also feasible. The horizontal components sum to −F and the normal forces to mg, because the signs of <M x="x_i"/> cancel. The moment
                    about the y axis is <M x="\sum_i \big( -h f_{i,x} - (x_i - c_x) f_{i,z} \big) = hF - (mg \, c_x + F h) + c_x \, mg = 0"/>, and the other two moments
                    vanish by the symmetry in y. A feasible point that satisfies the optimality condition is optimal. ∎
                </p>} ko={<p>
                    <M x="A^\top"/>의 range는 두 벡터 α, β로 나타낸 힘 <M x="f_i = \alpha + \beta \times (r_i - c)"/>로 이루어진다.{" "}
                    <M x="1/x_i = x_i / a^2"/>이므로 위 식의 normal force는 <M x="x_i"/>에 대해 affine이고, 위의 힘은 <M x="\beta_x = \beta_z = 0"/>인 이 형태이다.
                    또한 feasible이다. 수평 성분의 합은 −F이고, <M x="x_i"/>의 부호가 상쇄되므로 normal force의 합은 mg이다. y축에 대한 모멘트는{" "}
                    <M x="\sum_i \big( -h f_{i,x} - (x_i - c_x) f_{i,z} \big) = hF - (mg \, c_x + F h) + c_x \, mg = 0"/>이고, 나머지 두 모멘트는 y에 대한 대칭으로
                    0이다. Optimality condition을 만족하는 feasible point이므로 optimal이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("offset and push", "치우친 몸통과 미는 힘")}>
                <T en={<p>
                    Without a push and with <M x="c_x"/> = 0.05 m, the front feet carry 36.79 · (1 + 0.05/0.19) = 46.47 N each and the rear feet 27.11 N. With{" "}
                    <M x="c_x"/> = 0, h = 0.3 m and a push of 40 N, the moment shifts 40 · 0.3/(4 · 0.19) = 15.79 N per foot to the front: 52.58 N and
                    21.00 N, with 10 N horizontally at every foot. The rear feet need <M x="10 \le \tfrac{\mu}{\sqrt2} \cdot 21.00"/>, that is μ ≥ 0.673. Below
                    this value the formula no longer applies, and the solver has to move horizontal force from the rear to the front feet, which table 3
                    shows.
                </p>} ko={<p>
                    미는 힘이 없고 <M x="c_x"/> = 0.05 m이면 앞발은 각각 36.79 · (1 + 0.05/0.19) = 46.47 N, 뒷발은 27.11 N을 받친다. <M x="c_x"/> = 0, h = 0.3
                    m이고 40 N으로 밀면 모멘트에 의해 발마다 40 · 0.3/(4 · 0.19) = 15.79 N이 앞으로 옮겨 가 52.58 N과 21.00 N이 되고, 수평 방향의 힘은 모든 발에서 10
                    N이다. 뒷발에서는 <M x="10 \le \tfrac{\mu}{\sqrt2} \cdot 21.00"/>, 즉 μ ≥ 0.673이어야 한다. μ가 이보다 작으면 이 식을 쓸 수 없으며, solver가 수평
                    방향의 힘을 뒷발에서 앞발로 옮긴다. 표 3에 그 결과가 있다.
                </p>}/>
            </Example>
            <table>
                <caption>{t("Table 3. Horizontal and normal force per foot found by the QP solver (push 40 N along x, center of mass 0.3 m above the center of the feet)", "표 3. QP solver로 구한 발 하나의 수평 방향 힘과 normal force(x 방향으로 40 N, center of mass는 발 중앙의 0.3 m 위)")}</caption>
                <thead><tr><th>μ</th><th>{t("front foot (N)", "앞발(N)")}</th><th>{t("rear foot (N)", "뒷발(N)")}</th><th>{t("friction at the rear feet", "뒷발의 마찰 제약")}</th></tr></thead>
                <tbody>
                    <tr><th>1.0</th><td>10.00, 52.58</td><td>10.00, 21.00</td><td>inactive</td></tr>
                    <tr><th>0.6</th><td>11.09, 52.58</td><td>8.91, 21.00</td><td>active, <M x="0.6 / \sqrt2 \cdot 21.00 = 8.91"/></td></tr>
                    <tr><th>0.45</th><td>13.32, 52.58</td><td>6.68, 21.00</td><td>active, <M x="0.45 / \sqrt2 \cdot 21.00 = 6.68"/></td></tr>
                </tbody>
            </table>

            <h3>{t("Friction cone and pyramid", "Friction cone과 pyramid")}</h3>
            <T en={<p>
                With the exact friction cones <M x="\lVert (f_{i,x}, f_{i,y}) \rVert \le \mu f_{i,z}"/> the problem is an SOCP. The last line of the QP replaces
                each cone by a pyramid inside it: <M x="|f_x|, |f_y| \le \mu f_z / \sqrt2"/> implies{" "}
                <M x="f_x^2 + f_y^2 \le \mu^2 f_z^2"/>. The replacement is conservative.
                Along the x or y axis the pyramid admits only 1/√2 of the true friction, whereas it reaches the cone along the diagonals. For a horizontal push F along x, summing the
                friction inequalities over the feet gives <M x="F \le \sum_i |f_{i,x}| \le \tfrac{\mu}{\sqrt2} \sum_i f_{i,z} = \tfrac{\mu}{\sqrt2} mg"/>. The QP
                therefore needs <M x="\mu \ge \sqrt2 F / (mg)"/> instead of <M x="F / (mg)"/>. Horizontal forces proportional to the normal forces attain the
                bound. Table 4 confirms this. The same formulation, extended
                over a prediction horizon, was used for locomotion on the MIT Cheetah 3 (Di Carlo et al., 2018) and is derived on the page about <Link to={to("/algo/legged-mpc")}>convex MPC for legged robots</Link>. For grasping, Boyd and Wegbreit (2007) keep
                the exact cones and exploit the structure of the problem in a custom interior-point method.
            </p>} ko={<p>
                정확한 friction cone <M x="\lVert (f_{i,x}, f_{i,y}) \rVert \le \mu f_{i,z}"/>을 쓰면 이 문제는 SOCP이다. QP의 마지막 줄은 friction cone을 그 안에
                들어가는 pyramid로 바꾼 것이다. <M x="|f_x|, |f_y| \le \mu f_z / \sqrt2"/>이면 <M x="f_x^2 + f_y^2 \le \mu^2 f_z^2"/>이다. 이 근사는 보수적이다.
                대각선 방향에서는 cone과 만나지만 x축이나 y축 방향에서는 실제 마찰의 1/√2만 허용한다. x 방향의 수평 힘 F로 밀 때 모든 발의 마찰 부등식을 더하면{" "}
                <M x="F \le \sum_i |f_{i,x}| \le \tfrac{\mu}{\sqrt2} \sum_i f_{i,z} = \tfrac{\mu}{\sqrt2} mg"/>이다. 따라서 <M x="F / (mg)"/>가 아니라{" "}
                <M x="\mu \ge \sqrt2 F / (mg)"/>이 필요하고, 수평 방향의 힘을 normal force에 비례하게 나누면 이 경계에 이른다. 표 4의 값이 이와 일치한다. 같은 문제를
                prediction horizon으로 확장한 제어기가 MIT Cheetah 3의 보행에 쓰였다(Di Carlo et al., 2018). 이 제어기는 <Link to={to("/algo/legged-mpc")}>다리 로봇의 convex MPC 페이지</Link>에서 유도한다. Boyd와 Wegbreit(2007)는 grasping에서 정확한 cone을
                그대로 두고, 문제의 구조를 이용하는 전용 interior-point method로 푼다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Smallest μ for which the QP is feasible (four feet, center of mass 0.3 m above their center, μ searched in steps of 0.01)", "표 4. QP가 feasible인 가장 작은 μ(네 발, center of mass는 발 중앙의 0.3 m 위, μ를 0.01 간격으로 탐색)")}</caption>
                <thead><tr><th>{t("push along x (N)", "x 방향으로 미는 힘(N)")}</th><th>20</th><th>40</th><th>60</th></tr></thead>
                <tbody>
                    <tr><th>{t("measured", "측정값")}</th><td>0.20</td><td>0.39</td><td>0.58</td></tr>
                    <tr><th>√2 F / (mg)</th><td>0.192</td><td>0.384</td><td>0.577</td></tr>
                </tbody>
            </table>

            <h2>Demo</h2>
            <DemoBoundary><ForceLab/></DemoBoundary>
            <T en={<p>
                The problem becomes infeasible when the required force cannot be produced: when the center of mass leaves the support polygon, when a
                push exceeds the friction, or when only two diagonal feet remain and the center of mass is not above the line between them. The first case follows
                from the moment equations. Without horizontal forces they state that <M x="(c_x, c_y)"/> is the average of the foot positions weighted by{" "}
                <M x="f_{i,z} / (mg) \ge 0"/>, that is a convex combination, so it has to lie in the convex hull of the feet.
            </p>} ko={<p>
                필요한 힘을 낼 수 없으면 문제가 infeasible이 된다. Center of mass가 support polygon을 벗어난 경우, 미는 힘이 마찰을 넘는 경우, 대각선의 두
                발만 남았는데 center of mass가 두 발을 잇는 선 위에 있지 않은 경우이다. 첫 번째 경우는 모멘트 평형식에서 나온다. 수평 방향의 힘이 없으면{" "}
                <M x="(c_x, c_y)"/>는 발의 위치를 <M x="f_{i,z} / (mg) \ge 0"/>으로 가중 평균한 값, 즉 convex combination이므로 발의 convex hull 안에 있어야 한다.
            </p>}/>

            <h2>{t("Practical Issues and Limitations", "실용적인 문제와 한계")}</h2>
            <T en={<ul>
                <li><b>Lack of convexity.</b> The problem of minimizing <M x="-x^2"/> on [−1, 2] has a local optimum at x = −1 with the value −1, whereas the
                    optimal value is −4 at x = 2. A solver for convex QPs requires P ⪰ 0, and a matrix P computed from data should be symmetrized and checked for
                    negative eigenvalues caused by rounding.</li>
                <li><b>Infeasibility.</b> A controller that solves a problem at every sampling instant needs a defined reaction when no solution exists. A common one
                    replaces <M x="Gx \le h"/> by <M x="Gx \le h + \xi"/> with ξ ≥ 0 and adds a penalty on ξ to the objective, as on the MPC page.</li>
                <li><b>Scaling.</b> Solvers stop when residuals fall below a tolerance. If one constraint is written in newtons and another in meters, the
                    same tolerance has a different meaning for each. Variables and constraints should be scaled to a comparable magnitude.</li>
                <li><b>Model.</b> The robot is treated as one rigid body in static equilibrium with point feet. Joint torque limits and leg inertia are ignored. Minimizing the
                    squared forces is a modeling choice, and a different cost distributes the load differently.</li>
            </ul>} ko={<ul>
                <li><b>Convex가 아닌 문제.</b> [−1, 2]에서 <M x="-x^2"/>을 최소화하는 문제는 x = −1에서 값이 −1인 local optimum을 갖지만, optimal value는 x = 2에서
                    −4이다. Convex QP의 solver에는 P ⪰ 0이 필요하다. 데이터에서 계산한 P는 대칭으로 만들고, 반올림 오차로 음의 eigenvalue가 생기지 않았는지 확인해야
                    한다.</li>
                <li><b>Infeasibility.</b> Sampling instant마다 문제를 푸는 제어기는 해가 없을 때의 동작을 정해 두어야 한다. 흔히 <M x="Gx \le h"/>를 ξ ≥ 0에 대해{" "}
                    <M x="Gx \le h + \xi"/>로 바꾸고 ξ에 대한 벌점을 objective function에 더한다. MPC 페이지에서 이 방법을 쓴다.</li>
                <li><b>Scaling.</b> Solver는 residual이 tolerance보다 작아지면 멈춘다. 한 제약의 단위가 N이고 다른 제약의 단위가 m이면 같은 tolerance가 서로 다른
                    의미를 갖는다. 변수와 제약의 크기를 비슷하게 맞추어야 한다.</li>
                <li><b>모델.</b> 로봇을 정적 평형에 있는 강체 하나로 보고 발을 점으로 취급한다. 관절 torque 제한과 다리의 관성은 무시한다. 힘의 제곱합을 최소화하는 것은
                    모델링에서의 선택이며, 비용을 바꾸면 하중의 분배도 달라진다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <T en={<p>The QP is solved by the interior-point method derived on the interior-point page.</p>}
               ko={<p>QP는 interior-point method 페이지에서 유도하는 solver로 푼다.</p>}/>
            <Source files={[{path: "python/copt/convex/forces.py", code: python}, {path: "document/src/engine/forces.ts", code: typescript}]}/>
            <References works={["boyd", "lobo", "wegbreit", "cheetah"]}/>
        </>
    )
}

export default Problems
