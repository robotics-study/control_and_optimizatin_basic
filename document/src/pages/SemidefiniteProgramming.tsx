import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ConeLab from "../views/ConeLab"
import LengthLab from "../views/LengthLab"
import lyapunov from "../../../python/copt/control/common_lyapunov.py?raw"
import symmetric from "../../../python/copt/convex/symmetric.py?raw"
import python from "../../../python/copt/convex/sdp.py?raw"
import typescript from "../engine/sdp.ts?raw"

const SemidefiniteProgramming = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                In a linear or quadratic program every constraint bounds a scalar. Several questions of control ask for a matrix instead: a Lyapunov function <M x="x^\top P x"/> requires
                that P is positive definite and that <M x="A^\top P + PA"/> is negative definite. Such a condition is a bound on all eigenvalues at once and is not a finite set of linear
                inequalities. A semidefinite program (SDP) minimizes a linear function under constraints of this kind. It is a convex problem, it has a duality theory close to that of linear
                programming, and interior-point methods solve it (Vandenberghe and Boyd, 1996). This page derives the dual problem, the two lemmas that bring other conditions into this form, and a
                solver, and applies them to a pendulum whose length is not known.
            </p>} ko={<p>
                Linear program과 quadratic program의 제약은 모두 scalar에 대한 부등식이다. 그런데 제어에는 행렬을 구해야 하는 문제가 많다. Lyapunov function <M x="x^\top P x"/>를 찾으려면 P가 positive
                definite이고 <M x="A^\top P + PA"/>가 negative definite이어야 한다. 이 조건은 모든 eigenvalue를 한꺼번에 제한하므로 유한개의 선형 부등식으로 쓸 수 없다. Semidefinite program(SDP)은 이런
                제약 아래에서 선형 함수를 최소화하는 문제이다. SDP는 convex problem이고, linear programming과 비슷한 duality가 성립하며, interior-point method로 풀 수 있다(Vandenberghe and Boyd, 1996).
                이 페이지에서는 dual problem, 다른 조건을 이 형태로 바꾸는 두 lemma, solver를 유도하고, 길이를 모르는 pendulum에 적용한다.
            </p>}/>

            <h2>{t("Linear Matrix Inequalities", "Linear matrix inequality")}</h2>
            <T en={<p>
                For symmetric matrices, <M x="X \succeq 0"/> means that X is positive semidefinite, <M x="v^\top X v \ge 0"/> for all v, and <M x="X \succ 0"/> that it is positive definite.{" "}
                <M x="X \succeq Y"/> stands for <M x="X - Y \succeq 0"/>. The positive semidefinite matrices form a convex cone, as shown on the page
                on <Link to={to("/algo/convex-sets")}>convex sets</Link>. The inner product of two symmetric matrices is <M x="\operatorname{tr}(XY) = \sum_{ij} X_{ij} Y_{ij}"/>.
            </p>} ko={<p>
                대칭행렬에서 <M x="X \succeq 0"/>은 X가 positive semidefinite, 곧 모든 v에 대해 <M x="v^\top X v \ge 0"/>이라는 뜻이고, <M x="X \succ 0"/>은 positive definite이라는 뜻이다.{" "}
                <M x="X \succeq Y"/>는 <M x="X - Y \succeq 0"/>을 나타낸다. Positive semidefinite matrix의 집합이 convex cone이라는 사실은 <Link to={to("/algo/convex-sets")}>convex
                set</Link> 페이지에서 보였다. 두 대칭행렬의 inner product는 <M x="\operatorname{tr}(XY) = \sum_{ij} X_{ij} Y_{ij}"/>이다.
            </p>}/>
            <Definition title="linear matrix inequality, semidefinite program">
                <T en={<p>
                    A <b>linear matrix inequality</b> (LMI) in the variable <M x="x \in \mathbb{R}^m"/> requires that a symmetric matrix that depends affinely on x is positive semidefinite. A <b>semidefinite program</b> minimizes a linear function of x under an LMI:
                </p>} ko={<p>
                    변수 <M x="x \in \mathbb{R}^m"/>에 affine으로 의존하는 대칭행렬이 positive semidefinite이어야 한다는 조건을 <b>linear matrix inequality</b>(LMI)라고 한다. LMI 아래에서 x의 선형 함수를
                    최소화하는 문제가 <b>semidefinite program</b>이다.
                </p>}/>
                <Equation x="\begin{aligned} p^\star = \;\min_{x} \;\; & c^\top x \\ \text{subject to} \;\; & F(x) = F_0 + x_1 F_1 + \cdots + x_m F_m \succeq 0 \end{aligned}" terms={[
                    ["x, m", t("decision variables and their number", "decision variable과 그 수")], ["c", t("cost vector", "cost vector")],
                    ["F_0, \\dots, F_m", t("new term: given symmetric n × n matrices", "새로 추가된 항. 주어진 n × n 대칭행렬")], ["F(x)", t("new term: matrix that has to be positive semidefinite", "새로 추가된 항. positive semidefinite이어야 하는 행렬")],
                    ["p^\\star", t("optimal value", "optimal value")],
                ]}/>
            </Definition>
            <T en={<p>
                The feasible set is the preimage of a convex cone under an affine map and is therefore convex. Several LMIs are one LMI with the matrices on the block diagonal. If F(x) is diagonal, the
                condition <M x="F(x) \succeq 0"/> states that every diagonal entry is nonnegative, and the SDP is a linear program. The page on <Link to={to("/algo/convex-problems")}>convex problems</Link> shows
                that second-order cone programs are SDPs as well. The other common notation, called the standard form, has the matrix as variable: minimize <M x="\operatorname{tr}(CX)"/> subject
                to <M x="\operatorname{tr}(A_i X) = b_i"/> and <M x="X \succeq 0"/>. Writing the solutions of the equations as <M x="X = F_0 + \sum_j x_j F_j"/> gives the form above.
            </p>} ko={<p>
                Feasible set은 affine 함수에 대한 convex cone의 preimage이므로 convex이다. 여러 LMI는 행렬들을 block diagonal로 놓으면 하나의 LMI가 된다. F(x)가 대각행렬이면 <M x="F(x) \succeq 0"/>은 모든
                대각 성분이 0 이상이라는 조건이므로, 이때의 SDP는 linear program이다. Second-order cone program도 SDP라는 사실은 <Link to={to("/algo/convex-problems")}>convex problem</Link> 페이지에서 보였다.
                행렬을 변수로 쓰는 표기도 흔하며 이를 standard form이라고 한다. 이 형태에서는 <M x="\operatorname{tr}(A_i X) = b_i"/>와 <M x="X \succeq 0"/>을 지키며 <M x="\operatorname{tr}(CX)"/>를 최소화한다. 등식의 해를{" "}
                <M x="X = F_0 + \sum_j x_j F_j"/>로 쓰면 위의 형태가 된다.
            </p>}/>
            <Example title={t("the cone of 2 × 2 matrices", "2 × 2 행렬의 cone")}>
                <T en={<p>
                    The matrix with diagonal entries a, c and off-diagonal entry b has the eigenvalues <M x="\tfrac12 (a + c) \pm \sqrt{\tfrac14 (a - c)^2 + b^2}"/>. The smaller one is nonnegative if and only if
                </p>} ko={<p>
                    대각 성분이 a, c이고 비대각 성분이 b인 행렬의 eigenvalue는 <M x="\tfrac12 (a + c) \pm \sqrt{\tfrac14 (a - c)^2 + b^2}"/>이다. 작은 쪽이 0 이상일 필요충분조건은 다음과 같다.
                </p>}/>
                <Equation x="\frac{a + c}{\sqrt 2} \;\ge\; \sqrt{ \Big( \frac{a - c}{\sqrt 2} \Big)^2 + \big( \sqrt 2\, b \big)^2 }" terms={[
                    ["a, c", t("diagonal entries", "대각 성분")], ["b", t("off-diagonal entry", "비대각 성분")],
                ]}/>
                <T en={<p>
                    In the coordinates <M x="\big( (a - c)/\sqrt2, \sqrt2\, b, (a + c)/\sqrt2 \big)"/> the set is a circular cone with a half-angle of 45°. The usual inner product of two such vectors equals{" "}
                    <M x="\operatorname{tr}(XY)"/>, so angles are drawn correctly. Matrices of rank 1 form the surface and positive definite matrices the interior.
                </p>} ko={<p>
                    좌표 <M x="\big( (a - c)/\sqrt2, \sqrt2\, b, (a + c)/\sqrt2 \big)"/>에서 이 집합은 half-angle이 45°인 원뿔이다. 이 좌표로 쓴 두 vector의 보통 inner product는{" "}
                    <M x="\operatorname{tr}(XY)"/>와 같으므로 그림에서 각도가 그대로 유지된다. Rank가 1인 행렬은 표면을, positive definite matrix는 내부를 이룬다.
                </p>}/>
            </Example>
            <DemoBoundary><ConeLab/></DemoBoundary>
            <T en={<p>
                In Figure 1 the feasible set is an ellipse for a tilt below 45°, a parabola at 45° and a branch of a hyperbola above. The last two are unbounded, and the objective then has no lower bound in some directions. At 45° and a direction of 90° or 270° the
                objective decreases without bound although no single ray of the feasible set has a negative cost, so the solver finds no certificate and stops.
            </p>} ko={<p>
                그림 1의 feasible set은 기울기가 45°보다 작으면 타원, 45°이면 포물선, 더 크면 쌍곡선의 한 가지이다. 뒤의 두 경우에는 집합이 유계가 아니며, 방향에 따라 objective에 lower bound가 없다. 기울기가 45°이고 objective의
                방향이 90°나 270°이면 objective는 한없이 작아지지만, feasible set 안에 cost가 음수인 ray는 없다. 그래서 solver는 certificate를 찾지 못하고 멈춘다.
            </p>}/>

            <h2>{t("The Dual Problem", "Dual problem")}</h2>
            <T en={<p>
                For scalar inequalities the <Link to={to("/algo/duality")}>Lagrangian</Link> adds the constraint functions with nonnegative weights. For an LMI the weight is a matrix. The fact that decides which matrices are allowed is the following.
            </p>} ko={<p>
                Scalar 부등식에서는 제약 함수에 0 이상의 weight를 곱해 더한 것이 <Link to={to("/algo/duality")}>Lagrangian</Link>이다. LMI에서는 weight가 행렬이다. 어떤 행렬을 쓸 수 있는지는 다음 성질이 정한다.
            </p>}/>
            <Theorem title={t("the cone is self-dual", "cone의 self-duality")}>
                <T en={<p>
                    A symmetric matrix Z satisfies <M x="\operatorname{tr}(XZ) \ge 0"/> for all <M x="X \succeq 0"/> if and only if <M x="Z \succeq 0"/>. For <M x="X, Z \succeq 0"/>, <M x="\operatorname{tr}(XZ) = 0"/> holds if and only if XZ = 0. For{" "}
                    <M x="X \succ 0"/> and <M x="Z \succeq 0"/>, Z ≠ 0, the trace is positive.
                </p>} ko={<p>
                    대칭행렬 Z가 모든 <M x="X \succeq 0"/>에 대해 <M x="\operatorname{tr}(XZ) \ge 0"/>일 필요충분조건은 <M x="Z \succeq 0"/>이다. <M x="X, Z \succeq 0"/>일 때 <M x="\operatorname{tr}(XZ) = 0"/>과 XZ = 0은 동치이다.{" "}
                    <M x="X \succ 0"/>, <M x="Z \succeq 0"/>이고 Z ≠ 0이면 trace는 양수이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Take <M x="X = vv^\top"/>. Then <M x="\operatorname{tr}(XZ) = v^\top Z v"/>, so the condition for all X implies <M x="Z \succeq 0"/>. Conversely let X and Z be positive semidefinite with square roots{" "}
                    <M x="X^{1/2}"/> and <M x="Z^{1/2}"/>. The trace does not change under cyclic permutation, hence <M x="\operatorname{tr}(XZ) = \operatorname{tr}(Z^{1/2} X^{1/2} X^{1/2} Z^{1/2}) = \lVert X^{1/2} Z^{1/2} \rVert_F^2 \ge 0"/>.
                    If the trace is zero, then <M x="X^{1/2} Z^{1/2} = 0"/>, and multiplication with the square roots from both sides gives XZ = 0. If X is positive definite, XZ = 0 implies Z = 0. ∎
                </p>} ko={<p>
                    <M x="X = vv^\top"/>를 대입하면 <M x="\operatorname{tr}(XZ) = v^\top Z v"/>이다. 따라서 모든 X에 대한 조건에서 <M x="Z \succeq 0"/>을 얻는다. 거꾸로 X와 Z가 positive semidefinite이고 제곱근이{" "}
                    <M x="X^{1/2}"/>, <M x="Z^{1/2}"/>이라고 하자. 곱의 순서를 순환시켜도 trace는 바뀌지 않으므로 <M x="\operatorname{tr}(XZ) = \operatorname{tr}(Z^{1/2} X^{1/2} X^{1/2} Z^{1/2}) = \lVert X^{1/2} Z^{1/2} \rVert_F^2 \ge 0"/>이다.
                    Trace가 0이면 <M x="X^{1/2} Z^{1/2} = 0"/>이고, 양쪽에 제곱근을 곱하면 XZ = 0이다. X가 positive definite이면 XZ = 0에서 Z = 0을 얻는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For <M x="Z \succeq 0"/> the Lagrangian <M x="c^\top x - \operatorname{tr}(F(x) Z)"/> is at most <M x="c^\top x"/> at every feasible x. It is affine in
                x, <M x="-\operatorname{tr}(F_0 Z) + \sum_i x_i (c_i - \operatorname{tr}(F_i Z))"/>, so its infimum over x is −∞ unless every coefficient vanishes. The dual problem maximizes the remaining constant:
            </p>} ko={<p>
                <M x="Z \succeq 0"/>이면 Lagrangian <M x="c^\top x - \operatorname{tr}(F(x) Z)"/>는 모든 feasible x에서 <M x="c^\top x"/> 이하이다. 이 식은 x에 대해
                affine인 <M x="-\operatorname{tr}(F_0 Z) + \sum_i x_i (c_i - \operatorname{tr}(F_i Z))"/>이므로, 모든 계수가 0이 아니면 x에 대한 infimum이 −∞이다. 남은 상수를 최대화하는 것이 dual problem이다.
            </p>}/>
            <Equation x="\begin{aligned} d^\star = \;\max_{Z} \;\; & -\operatorname{tr}(F_0 Z) \\ \text{subject to} \;\; & \operatorname{tr}(F_i Z) = c_i, \quad i = 1, \dots, m, \qquad Z \succeq 0 \end{aligned}" terms={[
                ["Z", t("new term: symmetric n × n matrix, the multiplier of the LMI", "새로 추가된 항. n × n 대칭행렬. LMI의 multiplier이다")], ["F_0, F_i", t("matrices of the LMI", "LMI의 행렬")],
                ["c_i", t("entries of the cost vector", "cost vector의 성분")], ["d^\\star", t("optimal value of the dual problem", "dual problem의 optimal value")],
            ]}/>
            <Theorem title={t("weak and strong duality", "weak duality와 strong duality")}>
                <T en={<p>
                    (a) For feasible x and Z the gap is <M x="c^\top x + \operatorname{tr}(F_0 Z) = \operatorname{tr}(F(x) Z) \ge 0"/>, so <M x="d^\star \le p^\star"/>. (b) If some x satisfies <M x="F(x) \succ 0"/> and p* is finite,
                    then <M x="d^\star = p^\star"/> and the dual optimum is attained. (c) If x and Z are feasible and the gap is zero, both are optimal and <M x="F(x) Z = 0"/>.
                </p>} ko={<p>
                    (a) Feasible인 x와 Z의 gap은 <M x="c^\top x + \operatorname{tr}(F_0 Z) = \operatorname{tr}(F(x) Z) \ge 0"/>이므로 <M x="d^\star \le p^\star"/>이다. (b) <M x="F(x) \succ 0"/>인 x가 있고 p*가 유한하면{" "}
                    <M x="d^\star = p^\star"/>이고 dual optimum이 존재한다. (c) x와 Z가 feasible이고 gap이 0이면 둘 다 optimal이고 <M x="F(x) Z = 0"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        (a) Insert <M x="c_i = \operatorname{tr}(F_i Z)"/> into <M x="c^\top x"/>. The sum is <M x="\operatorname{tr}((F(x) - F_0) Z)"/>, so the gap is <M x="\operatorname{tr}(F(x) Z)"/>, which is nonnegative by self-duality. (c) A zero gap makes both bounds tight, and the previous theorem gives F(x)Z = 0.
                    </p>
                    <p>
                        (b) The proof follows the one for scalar constraints on the <Link to={to("/algo/duality")}>duality page</Link>. Let 𝒜 contain all pairs (U, s) of a symmetric matrix and a number for which some x satisfies{" "}
                        <M x="-F(x) \preceq U"/> and <M x="c^\top x \le s"/>. Let ℬ contain (0, s) for all s &lt; p*. Both sets are convex, and they are disjoint by the definition of p*. A separating hyperplane gives (Λ, μ) ≠ 0 and α with{" "}
                        <M x="\operatorname{tr}(\Lambda U) + \mu s \ge \alpha"/> on 𝒜 and <M x="\mu s \le \alpha"/> on ℬ. In 𝒜 the matrix U may grow by any positive semidefinite matrix and s by any positive number, so <M x="\Lambda \succeq 0"/> and μ ≥ 0. The second
                        inequality yields <M x="\mu p^\star \le \alpha"/>. Choosing <M x="U = -F(x)"/> and <M x="s = c^\top x"/> leads to <M x="\mu c^\top x - \operatorname{tr}(\Lambda F(x)) \ge \mu p^\star"/> for all x.
                    </p>
                    <p>
                        If μ = 0, then <M x="\operatorname{tr}(\Lambda F(x)) \le 0"/> for all x with Λ ≠ 0, which contradicts the last statement of the previous theorem at the point with <M x="F(x) \succ 0"/>. So μ &gt; 0. With <M x="Z = \Lambda/\mu"/> the affine function{" "}
                        <M x="c^\top x - \operatorname{tr}(F(x) Z)"/> is bounded below by p*. It is therefore constant, which means that <M x="\operatorname{tr}(F_i Z) = c_i"/>, and its value is <M x="-\operatorname{tr}(F_0 Z) \ge p^\star"/>. By (a) equality holds. ∎
                    </p>
                </>} ko={<>
                    <p>
                        (a) <M x="c^\top x"/>에 <M x="c_i = \operatorname{tr}(F_i Z)"/>를 대입하면 <M x="\operatorname{tr}((F(x) - F_0) Z)"/>이므로 gap은 <M x="\operatorname{tr}(F(x) Z)"/>이다. Self-duality에 의해 이 값은 0 이상이다. (c) Gap이 0이면 두 bound가 등호로 성립하고, 앞의
                        정리에서 F(x)Z = 0을 얻는다.
                    </p>
                    <p>
                        (b) <Link to={to("/algo/duality")}>Duality 페이지</Link>에서 scalar 제약에 대해 한 증명과 같은 순서를 따른다. 어떤 x가 <M x="-F(x) \preceq U"/>와 <M x="c^\top x \le s"/>를 만족하는 대칭행렬과 수의 쌍 (U, s)를 모은
                        집합을 𝒜라고 하고, s &lt; p*인 (0, s)의 집합을 ℬ라고 하자. 두 집합은 convex이고 p*의 정의에 의해 서로 겹치지 않는다. Separating hyperplane에서 (Λ, μ) ≠ 0과 α를 얻으며, 𝒜에서{" "}
                        <M x="\operatorname{tr}(\Lambda U) + \mu s \ge \alpha"/>이고 ℬ에서 <M x="\mu s \le \alpha"/>이다. 𝒜에서 U에는 임의의 positive semidefinite matrix를, s에는 임의의 양수를 더할 수 있으므로 <M x="\Lambda \succeq 0"/>, μ ≥ 0이다. 둘째
                        부등식에서 <M x="\mu p^\star \le \alpha"/>이다. <M x="U = -F(x)"/>, <M x="s = c^\top x"/>로 두면 모든 x에 대해 <M x="\mu c^\top x - \operatorname{tr}(\Lambda F(x)) \ge \mu p^\star"/>이다.
                    </p>
                    <p>
                        μ = 0이면 Λ ≠ 0이고 모든 x에서 <M x="\operatorname{tr}(\Lambda F(x)) \le 0"/>이다. 이는 <M x="F(x) \succ 0"/>인 점에서 앞 정리의 마지막 성질과 모순이다. 따라서 μ &gt; 0이다. <M x="Z = \Lambda/\mu"/>로 두면 affine 함수{" "}
                        <M x="c^\top x - \operatorname{tr}(F(x) Z)"/>는 p* 이상이다. 아래로 유계인 affine 함수는 상수이므로 <M x="\operatorname{tr}(F_i Z) = c_i"/>이고, 그 값은 <M x="-\operatorname{tr}(F_0 Z) \ge p^\star"/>이다. (a)와 함께 등호를 얻는다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                The condition <M x="F(x) Z = 0"/> replaces complementary slackness. The ranges of the two matrices are orthogonal, so <M x="\operatorname{rank} F(x) + \operatorname{rank} Z \le n"/>. In Figure 1 the optimum X and the dual matrix Z lie on opposite sides of the surface and
                are perpendicular.
            </p>} ko={<p>
                <M x="F(x) Z = 0"/>은 complementary slackness에 해당한다. 두 행렬의 range가 서로 수직이므로 <M x="\operatorname{rank} F(x) + \operatorname{rank} Z \le n"/>이다. 그림 1에서 optimum X와 dual matrix Z는 표면의 서로 반대쪽에 있고
                수직이다.
            </p>}/>
            <Example title={t("largest eigenvalue", "가장 큰 eigenvalue")}>
                <T en={<p>
                    The matrix tI − A is positive semidefinite if and only if t is at least the largest eigenvalue of A. So <M x="\lambda_{\max}(A)"/> is the value of the SDP that minimizes t subject to <M x="tI - A \succeq 0"/>. Here <M x="F_0 = -A"/> and{" "}
                    <M x="F_1 = I"/>, and the dual problem maximizes <M x="\operatorname{tr}(AZ)"/> subject to tr Z = 1, <M x="Z \succeq 0"/>. For A with the rows (2, 1) and (1, 1/2) the eigenvalues are 0 and 5/2. The unit eigenvector for 5/2 is{" "}
                    <M x="v = (2, 1)/\sqrt5"/>, the dual solution is <M x="Z = vv^\top"/>, and <M x="\operatorname{tr}(AZ) = v^\top A v = (8 + 4 + \tfrac12)/5 = \tfrac52"/>. The value of the SDP is thus the maximum of the Rayleigh quotient. The largest eigenvalue is a convex function of
                    A, and the same constraint with a matrix A(x) that is affine in x minimizes it over x.
                </p>} ko={<p>
                    tI − A가 positive semidefinite일 필요충분조건은 t가 A의 가장 큰 eigenvalue 이상인 것이다. 따라서 <M x="tI - A \succeq 0"/>을 지키며 t를 최소화하는 SDP의 값이 <M x="\lambda_{\max}(A)"/>이다. 이때{" "}
                    <M x="F_0 = -A"/>, <M x="F_1 = I"/>이고, dual problem은 tr Z = 1, <M x="Z \succeq 0"/> 아래에서 <M x="\operatorname{tr}(AZ)"/>를 최대화한다. 행이 (2, 1)과 (1, 1/2)인 A의 eigenvalue는 0과 5/2이다. 5/2의 unit eigenvector는{" "}
                    <M x="v = (2, 1)/\sqrt5"/>이고 dual solution은 <M x="Z = vv^\top"/>이며 <M x="\operatorname{tr}(AZ) = v^\top A v = (8 + 4 + \tfrac12)/5 = \tfrac52"/>이다. SDP의 값은 Rayleigh quotient의 최댓값과 같다. 가장 큰 eigenvalue는 A의
                    convex function이며, x에 affine인 A(x)에 같은 제약을 쓰면 x에 대해 이 값을 최소화할 수 있다.
                </p>}/>
            </Example>

            <h2>{t("Duality Gap and Unattained Optima", "Duality gap과 존재하지 않는 optimum")}</h2>
            <T en={<p>
                A linear program with a finite value always has a zero gap and an optimal solution. For an SDP both can fail if no x with <M x="F(x) \succ 0"/> exists. The following example is due to Vandenberghe and Boyd (1996). Minimize <M x="x_1"/> subject to
            </p>} ko={<p>
                값이 유한한 linear program에서는 gap이 항상 0이고 optimal solution이 존재한다. SDP에서는 <M x="F(x) \succ 0"/>인 x가 없으면 둘 다 성립하지 않을 수 있다. 다음은 Vandenberghe와 Boyd(1996)의 예이다. 아래 제약에서{" "}
                <M x="x_1"/>을 최소화한다.
            </p>}/>
            <Equation x="F(x) = \begin{bmatrix} 0 & x_1 & 0 \\ x_1 & x_2 & 0 \\ 0 & 0 & x_1 + 1 \end{bmatrix} \succeq 0" terms={[
                ["x_1", t("objective and entry of the matrix", "objective이며 행렬의 성분")], ["x_2", t("free diagonal entry", "대각 성분")], ["F(x)", t("matrix that has to be positive semidefinite", "positive semidefinite이어야 하는 행렬")],
            ]}/>
            <T en={<p>
                A positive semidefinite matrix with a zero on the diagonal has zeros in the whole row, since the 2 × 2 minor <M x="0 \cdot x_2 - x_1^2"/> must be nonnegative. So <M x="x_1 = 0"/> and p* = 0. The dual constraints are <M x="\operatorname{tr}(F_1 Z) = 2z_{12} + z_{33} = 1"/> and{" "}
                <M x="\operatorname{tr}(F_2 Z) = z_{22} = 0"/>. The second one forces <M x="z_{12} = 0"/> for the same reason, so <M x="z_{33} = 1"/>, and the dual value is <M x="-\operatorname{tr}(F_0 Z) = -z_{33} = -1"/>. The gap is 1.
            </p>} ko={<p>
                Positive semidefinite matrix의 대각 성분이 0이면 그 행이 모두 0이다. 2 × 2 minor <M x="0 \cdot x_2 - x_1^2"/>이 0 이상이어야 하기 때문이다. 따라서 <M x="x_1 = 0"/>이고 p* = 0이다. Dual의 제약은{" "}
                <M x="\operatorname{tr}(F_1 Z) = 2z_{12} + z_{33} = 1"/>과 <M x="\operatorname{tr}(F_2 Z) = z_{22} = 0"/>이다. 같은 이유로 둘째 식에서 <M x="z_{12} = 0"/>이므로 <M x="z_{33} = 1"/>이고, dual의 값은{" "}
                <M x="-\operatorname{tr}(F_0 Z) = -z_{33} = -1"/>이다. Gap은 1이다.
            </p>}/>
            <T en={<p>
                The gap has a practical consequence. Replace the zeros by a small perturbation, <M x="F_0 + \delta I"/>. The first minor becomes <M x="\delta (x_2 + \delta) \ge x_1^2"/>, which a large <M x="x_2"/> satisfies, and only <M x="x_1 \ge -1 - \delta"/> remains.
                The optimal value jumps to −1 − δ for every δ &gt; 0. Rounding errors act like such a perturbation, so the computed value of a problem without a strictly feasible point can be far from the exact one (Table 1).
            </p>} ko={<p>
                이 gap은 계산에도 영향을 준다. <M x="F_0 + \delta I"/>로 조금 바꾸면 첫째 minor의 조건은 <M x="\delta (x_2 + \delta) \ge x_1^2"/>이 된다. 큰 <M x="x_2"/>가 이 조건을 만족하므로 <M x="x_1 \ge -1 - \delta"/>만 남는다. 따라서 모든
                δ &gt; 0에서 optimal value는 −1 − δ로 뛴다. Rounding error도 이런 perturbation과 같은 작용을 하므로, strictly feasible point가 없는 문제에서는 계산한 값이 정확한 값과 크게 다를 수 있다(표 1).
            </p>}/>
            <table>
                <caption>{t("Table 1. Solver of this page on the example with F₀ + δI, tolerance 10⁻⁸", "표 1. F₀ + δI로 바꾼 예제를 이 페이지의 solver로 푼 결과, tolerance 10⁻⁸")}</caption>
                <thead><tr><th>δ</th><th>{t("status", "상태")}</th><th>{t("iterations", "반복 수")}</th><th>x<sub>1</sub></th><th>x<sub>2</sub></th></tr></thead>
                <tbody>
                    <tr><td>10⁻¹</td><td>{t("solved", "해를 구함")}</td><td>12</td><td>−1.100000</td><td>12.5</td></tr>
                    <tr><td>10⁻²</td><td>{t("solved", "해를 구함")}</td><td>15</td><td>−1.010000</td><td>105</td></tr>
                    <tr><td>10⁻⁴</td><td>{t("solved", "해를 구함")}</td><td>18</td><td>−1.000100</td><td>3.3·10⁴</td></tr>
                    <tr><td>10⁻⁶</td><td>{t("solved", "해를 구함")}</td><td>31</td><td>−1.000001</td><td>1.1·10⁶</td></tr>
                    <tr><td>0</td><td>{t("stopped, iterates diverge", "iterate가 발산하여 멈춤")}</td><td>{t("depends on rounding", "rounding에 따라 다름")}</td><td>{t("−1.00 to 0.04", "−1.00 ~ 0.04")}</td><td>{t("above 10⁶", "10⁶ 이상")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For δ = 0 the multiplier and <M x="x_2"/> grow until the solver stops, and the reported <M x="x_1"/> has no relation to p* = 0. It is decided by rounding errors: the data were changed 200 times by relative amounts of at most 5·10⁻¹⁶, the solver never converged, and the last row gives the 5% and 95% quantiles
                of <M x="x_1"/>. A second effect appears if the dual problem has no positive definite feasible point: the infimum may not be attained. Minimize <M x="x_1"/> subject
                to <M x="x_1 x_2 \ge 1"/>, <M x="x_1 \ge 0"/>, which is the LMI with diagonal <M x="x_1, x_2"/> and off-diagonal entry 1. The value 0 is approached for <M x="x_2 \to \infty"/> but not reached.
            </p>} ko={<p>
                δ = 0이면 multiplier와 <M x="x_2"/>가 solver가 멈출 때까지 커지고, 출력된 <M x="x_1"/>은 p* = 0과 무관하다. 이 값은 rounding error가 정한다. 데이터를 상대적으로 5·10⁻¹⁶ 이하만큼 200번 바꾸어 풀면 한 번도 수렴하지 않았고, 표의 마지막 줄은
                그때 <M x="x_1"/>의 5% quantile과 95% quantile이다. Dual problem에 positive definite인 feasible point가 없을 때에는 다른 현상이 나타난다. Infimum에 도달하는 점이 없을 수 있다.
                대각 성분이 <M x="x_1, x_2"/>이고 비대각 성분이 1인 LMI, 곧 <M x="x_1 x_2 \ge 1"/>, <M x="x_1 \ge 0"/>에서 <M x="x_1"/>을 최소화하자. <M x="x_2 \to \infty"/>이면 값이 0에 가까워지지만 0이 되는 점은 없다.
            </p>}/>

            <h2>{t("Schur Complement", "Schur complement")}</h2>
            <T en={<p>
                Many conditions are nonlinear in the variables but become LMIs in a larger matrix. The tool is block elimination.
            </p>} ko={<p>
                변수에 대해 비선형인 조건도 더 큰 행렬로 쓰면 LMI가 되는 경우가 많다. 이때 block elimination을 쓴다.
            </p>}/>
            <Theorem title="Schur complement">
                <T en={<p>Let A be positive definite. Then</p>} ko={<p>A가 positive definite이면 다음이 성립한다.</p>}/>
                <Equation x="\begin{bmatrix} A & B \\ B^\top & C \end{bmatrix} \succeq 0 \quad\Longleftrightarrow\quad C - B^\top A^{-1} B \succeq 0" terms={[
                    ["A, C", t("symmetric diagonal blocks", "대칭인 대각 block")], ["B", t("off-diagonal block", "비대각 block")],
                    ["C - B^\\top A^{-1} B", t("new term: Schur complement of A", "새로 추가된 항. A의 Schur complement")],
                ]}/>
                <T en={<p>The same equivalence holds with ≻ on both sides.</p>} ko={<p>양변을 모두 ≻로 바꾸어도 성립한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Eliminate the off-diagonal block with the invertible matrix T that has the rows <M x="(I, -A^{-1}B)"/> and (0, I). Multiplying out gives
                </p>} ko={<p>
                    행이 <M x="(I, -A^{-1}B)"/>와 (0, I)인 invertible matrix T로 비대각 block을 소거한다. 곱하면 다음과 같다.
                </p>}/>
                <Equation x="T^\top \begin{bmatrix} A & B \\ B^\top & C \end{bmatrix} T = \begin{bmatrix} A & 0 \\ 0 & C - B^\top A^{-1} B \end{bmatrix}" terms={[
                    ["T", t("block elimination, invertible because its diagonal is I", "block elimination 행렬. 대각이 I이므로 invertible이다")], ["A, B, C", t("blocks of the theorem", "정리의 block")],
                ]}/>
                <T en={<p>
                    For an invertible T the matrices M and <M x="T^\top M T"/> are positive semidefinite together, since <M x="v^\top T^\top M T v = (Tv)^\top M (Tv)"/> and Tv takes every value. A block-diagonal matrix is positive semidefinite if and only if each block is, and{" "}
                    <M x="A \succ 0"/> is given. The strict case is the same. ∎
                </p>} ko={<p>
                    <M x="v^\top T^\top M T v = (Tv)^\top M (Tv)"/>이고 T가 invertible이면 Tv는 모든 값을 취한다. 따라서 M과 <M x="T^\top M T"/> 가운데 하나가 positive semidefinite이면 다른 하나도 그렇다. Block-diagonal matrix가 positive semidefinite일 필요충분조건은
                    각 block이 positive semidefinite인 것이고, <M x="A \succ 0"/>은 가정이다. ≻의 경우도 같다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Three uses recur. (1) The quadratic constraint <M x="\lVert Ax + b \rVert^2 \le t"/> is the LMI with the blocks I, Ax + b and t. (2) The norm bound <M x="\lVert M \rVert \le t"/> for t &gt; 0 means <M x="M^\top M \preceq t^2 I"/>, which is
                the LMI with the blocks tI, M and tI. It is affine in M and t. (3) The bound <M x="a^\top P^{-1} a \le \gamma"/>, which contains an inverse of the variable P, is the LMI with the blocks P, a and γ.
            </p>} ko={<p>
                자주 쓰는 경우는 세 가지이다. (1) Quadratic constraint <M x="\lVert Ax + b \rVert^2 \le t"/>는 block이 I, Ax + b, t인 LMI이다. (2) t &gt; 0일 때 norm 조건 <M x="\lVert M \rVert \le t"/>는{" "}
                <M x="M^\top M \preceq t^2 I"/>이고, block이 tI, M, tI인 LMI와 같다. 이 LMI는 M과 t에 대해 affine이다. (3) 변수 P의 역행렬이 있는 조건 <M x="a^\top P^{-1} a \le \gamma"/>는 block이 P, a, γ인 LMI이다.
            </p>}/>

            <h2>{t("S-Procedure", "S-procedure")}</h2>
            <T en={<p>
                In control a condition is often needed only on a part of the state space: one quadratic function has to be nonnegative wherever another one is. Write <M x="q_i(x) = x^\top A_i x + 2 b_i^\top x + c_i"/> as{" "}
                <M x="q_i(x) = y^\top M_i y"/> with y = (x, 1). If some λ ≥ 0 satisfies <M x="M_0 - \lambda M_1 \succeq 0"/>, then <M x="q_0(x) \ge \lambda q_1(x) \ge 0"/> wherever <M x="q_1(x) \ge 0"/>. The remarkable fact is that nothing is lost, although neither
                function needs to be convex.
            </p>} ko={<p>
                제어에서는 state space의 일부에서만 조건이 필요한 경우가 많다. 한 quadratic function이 0 이상인 곳에서 다른 quadratic function도 0 이상이어야 한다는 조건이다. y = (x, 1)로 두고{" "}
                <M x="q_i(x) = x^\top A_i x + 2 b_i^\top x + c_i"/>를 <M x="q_i(x) = y^\top M_i y"/>로 쓰자. <M x="M_0 - \lambda M_1 \succeq 0"/>인 λ ≥ 0이 있으면 <M x="q_1(x) \ge 0"/>인 곳에서{" "}
                <M x="q_0(x) \ge \lambda q_1(x) \ge 0"/>이다. 두 함수가 convex가 아니어도 그 역이 성립한다.
            </p>}/>
            <Theorem title="S-lemma">
                <T en={<p>Let <M x="q_1(\hat x) > 0"/> for some <M x="\hat x"/>. Then the following statements are equivalent.</p>} ko={<p>어떤 <M x="\hat x"/>에서 <M x="q_1(\hat x) > 0"/>이라고 하자. 다음 두 명제는 동치이다.</p>}/>
                <Equation x="\big( q_1(x) \ge 0 \;\Rightarrow\; q_0(x) \ge 0 \big) \quad\Longleftrightarrow\quad \exists \lambda \ge 0 : \; M_0 - \lambda M_1 \succeq 0, \qquad M_i = \begin{bmatrix} A_i & b_i \\ b_i^\top & c_i \end{bmatrix}" terms={[
                    ["q_0, q_1", t("quadratic functions, not necessarily convex", "quadratic function. Convex가 아니어도 된다")], ["M_i", t("new term: matrix of the function in the variable (x, 1)", "새로 추가된 항. 변수 (x, 1)로 쓴 함수의 행렬")],
                    ["\\lambda", t("new term: multiplier", "새로 추가된 항. multiplier")], ["A_i, b_i, c_i", t("coefficients of the functions", "함수의 계수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        The direction ⇐ was shown above. For ⇒, the first step is to extend the implication to all vectors: <M x="y^\top M_1 y \ge 0"/> implies <M x="y^\top M_0 y \ge 0"/>. For y = (x, τ) with τ ≠ 0 divide by τ². For y = (d, 0) with <M x="d^\top A_1 d \ge 0"/>,
                        choose the sign of d such that the linear term of <M x="q_1(\hat x + sd)"/> in s is nonnegative. Then <M x="q_1(\hat x + sd) > 0"/> for all s ≥ 0, so <M x="q_0(\hat x + sd) \ge 0"/>. Dividing by s² and letting s grow gives <M x="d^\top A_0 d \ge 0"/>.
                    </p>
                    <p>
                        <b>Rank-one decomposition</b> (Sturm and Zhang, 2003). Let <M x="X \succeq 0"/> have rank r and <M x="\operatorname{tr}(M_1 X) \ge 0"/>. Then <M x="X = \sum_i y_i y_i^\top"/> with <M x="y_i^\top M_1 y_i \ge 0"/> for all i. Start with any decomposition into r
                        terms and let a be the mean of the values <M x="y_i^\top M_1 y_i"/>, which is <M x="\operatorname{tr}(M_1 X)/r \ge 0"/>. If one value is below a, another one is above it, say for <M x="y_1"/> and <M x="y_2"/>. Replace them by{" "}
                        <M x="(y_1 + s y_2)/\sqrt{1 + s^2}"/> and <M x="(y_2 - s y_1)/\sqrt{1 + s^2}"/>. The sum of the two rank-one matrices does not change for any s. The value of the first vector is below a at s = 0 and tends to the value of <M x="y_2"/>, above a, so for
                        some s it equals a. The mean stays the same, and at most r − 1 such steps make all values equal to a.
                    </p>
                    <p>
                        Now minimize <M x="\operatorname{tr}(M_0 X)"/> over <M x="X \succeq 0"/> with tr X = 1 and <M x="\operatorname{tr}(M_1 X) \ge 0"/>. By the decomposition and the first step, <M x="\operatorname{tr}(M_0 X) = \sum_i y_i^\top M_0 y_i \ge 0"/>, so the value p* is
                        nonnegative, and it is finite because the set is bounded. A strictly feasible point is a mixture of <M x="(\hat x, 1)(\hat x, 1)^\top"/>, scaled to trace 1, with a small multiple of I. By strong duality the dual problem, which maximizes ν subject to{" "}
                        <M x="M_0 - \lambda M_1 - \nu I \succeq 0"/> and λ ≥ 0, has a solution with ν = p* ≥ 0. Its λ satisfies <M x="M_0 - \lambda M_1 \succeq \nu I \succeq 0"/>. ∎
                    </p>
                </>} ko={<>
                    <p>
                        ⇐는 위에서 보였다. ⇒를 보이기 위해 먼저 이 조건을 모든 vector로 확장한다. 곧 <M x="y^\top M_1 y \ge 0"/>이면 <M x="y^\top M_0 y \ge 0"/>임을 보인다. y = (x, τ)이고 τ ≠ 0이면 τ²으로 나눈다. y = (d, 0)이고{" "}
                        <M x="d^\top A_1 d \ge 0"/>이면 <M x="q_1(\hat x + sd)"/>에서 s의 1차 항이 0 이상이 되도록 d의 부호를 고른다. 그러면 모든 s ≥ 0에서 <M x="q_1(\hat x + sd) > 0"/>이므로 <M x="q_0(\hat x + sd) \ge 0"/>이다. s²으로 나누고 s를 키우면{" "}
                        <M x="d^\top A_0 d \ge 0"/>을 얻는다.
                    </p>
                    <p>
                        <b>Rank-one decomposition</b>(Sturm and Zhang, 2003). <M x="X \succeq 0"/>의 rank가 r이고 <M x="\operatorname{tr}(M_1 X) \ge 0"/>이면, 모든 i에서 <M x="y_i^\top M_1 y_i \ge 0"/>인 <M x="X = \sum_i y_i y_i^\top"/>가 있다. 임의의 r개 항으로 분해하고{" "}
                        <M x="y_i^\top M_1 y_i"/>의 평균을 a라고 하면 <M x="a = \operatorname{tr}(M_1 X)/r \ge 0"/>이다. a보다 작은 값이 있으면 a보다 큰 값도 있다. 각각 <M x="y_1"/>, <M x="y_2"/>의 값이라고 하고, 두 vector를{" "}
                        <M x="(y_1 + s y_2)/\sqrt{1 + s^2}"/>와 <M x="(y_2 - s y_1)/\sqrt{1 + s^2}"/>로 바꾼다. 어떤 s에서도 두 rank-one matrix의 합은 변하지 않는다. 첫째 vector의 값은 s = 0에서 a보다 작고, s가 커지면 a보다 큰 <M x="y_2"/>의 값에 가까워지므로 a와 같아지는
                        s가 있다. 평균은 그대로이고, 이 과정을 r − 1번 이하로 반복하면 모든 값이 a가 된다.
                    </p>
                    <p>
                        이제 <M x="X \succeq 0"/>, tr X = 1, <M x="\operatorname{tr}(M_1 X) \ge 0"/>에서 <M x="\operatorname{tr}(M_0 X)"/>를 최소화한다. 위의 분해와 첫 단계에 의해 <M x="\operatorname{tr}(M_0 X) = \sum_i y_i^\top M_0 y_i \ge 0"/>이므로 p*는 0 이상이고, 집합이
                        유계이므로 유한하다. Trace가 1이 되게 한 <M x="(\hat x, 1)(\hat x, 1)^\top"/>에 I를 조금 섞으면 strictly feasible point가 된다. Dual problem은 <M x="M_0 - \lambda M_1 - \nu I \succeq 0"/>과 λ ≥ 0에서 ν를 최대화하는 문제이다. Strong duality에 의해 ν = p* ≥ 0인 해가
                        있고, 그 λ는 <M x="M_0 - \lambda M_1 \succeq \nu I \succeq 0"/>을 만족한다. ∎
                    </p>
                </>}/>
            </Proof>
            <Example title={t("maximum of a nonconvex problem", "nonconvex problem의 최댓값")}>
                <T en={<p>
                    The largest value of <M x="x_1^2 + x_2"/> on the unit disc is the smallest t for which <M x="q_1 = 1 - x_1^2 - x_2^2 \ge 0"/> implies <M x="q_0 = t - x_1^2 - x_2 \ge 0"/>. Maximizing a convex function is not a convex problem, but the S-lemma turns it into an SDP in (t, λ):
                </p>} ko={<p>
                    단위원판에서 <M x="x_1^2 + x_2"/>의 최댓값은 <M x="q_1 = 1 - x_1^2 - x_2^2 \ge 0"/>이면 <M x="q_0 = t - x_1^2 - x_2 \ge 0"/>인 가장 작은 t이다. Convex function을 최대화하는 것은 convex problem이 아니지만, S-lemma를 쓰면 (t, λ)에 대한 SDP가 된다.
                </p>}/>
                <Equation x="\min_{t, \lambda \ge 0} \; t \quad \text{subject to} \quad \begin{bmatrix} \lambda - 1 & 0 & 0 \\ 0 & \lambda & -\tfrac12 \\ 0 & -\tfrac12 & t - \lambda \end{bmatrix} \succeq 0" terms={[
                    ["t", t("upper bound of the objective on the disc", "원판에서 objective의 upper bound")], ["\\lambda", t("multiplier of the disc constraint", "원판 제약의 multiplier")],
                ]}/>
                <T en={<p>
                    The first entry requires λ ≥ 1. By the Schur complement the lower block requires <M x="t \ge \lambda + 1/(4\lambda)"/>, which increases for λ ≥ 1/2. So λ = 1 and t = 5/4. A direct calculation agrees: on the circle <M x="x_1^2 + x_2 = 1 - x_2^2 + x_2"/>, with the maximum 5/4
                    at <M x="x_2 = 1/2"/>.
                </p>} ko={<p>
                    첫째 성분에서 λ ≥ 1이다. 아래 block에서는 Schur complement에 의해 <M x="t \ge \lambda + 1/(4\lambda)"/>이고, 이 값은 λ ≥ 1/2에서 증가한다. 따라서 λ = 1, t = 5/4이다. 직접 계산해도 같다. 원 위에서{" "}
                    <M x="x_1^2 + x_2 = 1 - x_2^2 + x_2"/>이고, <M x="x_2 = 1/2"/>에서 최댓값 5/4를 갖는다.
                </p>}/>
            </Example>
            <T en={<p>
                With several functions <M x="q_1, \dots, q_k"/> the condition <M x="M_0 - \sum_i \lambda_i M_i \succeq 0"/>, <M x="\lambda_i \ge 0"/>, is still sufficient but in general no longer necessary. This use as a sufficient condition is called the S-procedure (Boyd et al., 1994; Pólik and Terlaky, 2007).
            </p>} ko={<p>
                함수가 <M x="q_1, \dots, q_k"/>로 여러 개이면 <M x="M_0 - \sum_i \lambda_i M_i \succeq 0"/>, <M x="\lambda_i \ge 0"/>은 여전히 충분조건이지만 일반적으로 필요조건은 아니다. 이렇게 충분조건으로 쓰는 방법을 S-procedure라고 한다(Boyd et al., 1994; Pólik and Terlaky, 2007).
            </p>}/>

            <h2>{t("Interior-Point Method for SDPs", "SDP를 위한 interior-point method")}</h2>
            <T en={<p>
                The page on <Link to={to("/algo/interior-point")}>interior-point methods</Link> treats scalar inequalities with the barrier −log s. For an LMI the barrier is the sum of −log over the eigenvalues, <M x="\phi(x) = -\log\det F(x)"/>. With{" "}
                <M x="F(x + \Delta x) = F^{1/2}(I + F^{-1/2} \Delta F F^{-1/2}) F^{1/2}"/> and the expansion <M x="\log(1 + \lambda) = \lambda - \tfrac12 \lambda^2 + \cdots"/> for each eigenvalue of the inner matrix, the derivatives are
            </p>} ko={<p>
                <Link to={to("/algo/interior-point")}>Interior-point method</Link> 페이지에서는 scalar 부등식에 barrier −log s를 쓴다. LMI의 barrier는 eigenvalue마다 −log를 취해 더한 <M x="\phi(x) = -\log\det F(x)"/>이다.{" "}
                <M x="F(x + \Delta x) = F^{1/2}(I + F^{-1/2} \Delta F F^{-1/2}) F^{1/2}"/>로 쓰고 가운데 행렬의 eigenvalue마다 <M x="\log(1 + \lambda) = \lambda - \tfrac12 \lambda^2 + \cdots"/>을 적용하면 도함수는 다음과 같다.
            </p>}/>
            <Equation x="\frac{\partial \phi}{\partial x_i} = -\operatorname{tr}(F^{-1} F_i), \qquad \frac{\partial^2 \phi}{\partial x_i \partial x_j} = \operatorname{tr}(F^{-1} F_i F^{-1} F_j)" terms={[
                ["\\phi", t("new term: barrier −log det F(x), finite for F(x) ≻ 0", "새로 추가된 항. barrier −log det F(x). F(x) ≻ 0에서 유한하다")], ["F", t("the matrix F(x), positive definite", "행렬 F(x). positive definite")], ["F_i, F_j", t("matrices of the LMI", "LMI의 행렬")],
            ]}/>
            <T en={<p>
                The minimizer of <M x="t\,c^\top x + \phi(x)"/> satisfies <M x="c_i = \operatorname{tr}(F_i Z)"/> with <M x="Z = F(x)^{-1}/t"/>. This Z is dual feasible, and the gap is <M x="\operatorname{tr}(F(x) Z) = n/t"/>. A primal-dual method treats Z as a variable. With the slack
                matrix S it solves
            </p>} ko={<p>
                <M x="t\,c^\top x + \phi(x)"/>를 최소화하는 점은 <M x="Z = F(x)^{-1}/t"/>에 대해 <M x="c_i = \operatorname{tr}(F_i Z)"/>를 만족한다. 이 Z는 dual feasible이고 gap은 <M x="\operatorname{tr}(F(x) Z) = n/t"/>이다. Primal-dual method는 Z도 변수로 둔다. Slack matrix S를 도입하면
                풀어야 할 식은 다음과 같다.
            </p>}/>
            <Equation x="F(x) = S, \qquad \operatorname{tr}(F_i Z) = c_i, \qquad S Z = \mu I, \qquad S \succ 0, \; Z \succ 0" terms={[
                ["S", t("new term: slack matrix, equal to F(x) at the solution", "새로 추가된 항. slack matrix. 해에서 F(x)와 같다")], ["Z", t("dual matrix", "dual matrix")], ["\\mu", t("new term: gap tr(SZ)/n, driven to zero", "새로 추가된 항. gap tr(SZ)/n. 0으로 줄인다")],
                ["F_i, c_i", t("data of the problem", "문제의 데이터")],
            ]}/>
            <T en={<p>
                Newton&apos;s method linearizes these equations. Let <M x="R = F(x) - S"/>. The first equation gives <M x="\Delta S = R + \sum_i \Delta x_i F_i"/>. The third gives <M x="\Delta Z = \mu S^{-1} - Z - S^{-1} \Delta S Z"/>. This matrix is not symmetric, since S and Z do not commute away
                from the central path. The solver keeps its symmetric part, which is the direction proposed by Helmberg et al. (1996). As the <M x="F_i"/> are symmetric, the second equation does not notice the difference, and inserting ΔZ leaves m equations for Δx:
            </p>} ko={<p>
                Newton&apos;s method는 이 식들을 linearize한다. <M x="R = F(x) - S"/>라고 하면 첫째 식에서 <M x="\Delta S = R + \sum_i \Delta x_i F_i"/>이고, 셋째 식에서 <M x="\Delta Z = \mu S^{-1} - Z - S^{-1} \Delta S Z"/>이다. Central path 밖에서는 S와 Z가 commute하지 않으므로 이 행렬은
                대칭이 아니다. Solver는 대칭 부분만 쓰며, 이는 Helmberg et al.(1996)이 제안한 방향이다. <M x="F_i"/>가 대칭이므로 둘째 식은 대칭 부분만 써도 변하지 않는다. ΔZ를 대입하면 Δx에 대한 m개의 식이 남는다.
            </p>}/>
            <Equation x="\sum_{j=1}^{m} \operatorname{tr}(F_i S^{-1} F_j Z)\, \Delta x_j = \mu \operatorname{tr}(F_i S^{-1}) - \operatorname{tr}(F_i S^{-1} R Z) - c_i" terms={[
                ["\\Delta x_j", t("step of the variables", "변수의 step")], ["R", t("residual F(x) − S", "residual F(x) − S")], ["S, Z", t("current slack and dual matrix", "현재의 slack matrix와 dual matrix")],
                ["\\mu", t("target value of the gap per dimension", "차원당 gap의 목표값")], ["F_i, F_j, c_i", t("data of the problem", "문제의 데이터")],
            ]}/>
            <T en={<p>
                The matrix on the left is symmetric, and for <M x="G = \sum_i y_i F_i"/> its quadratic form is <M x="\operatorname{tr}(G S^{-1} G Z) = \lVert S^{-1/2} G Z^{1/2} \rVert_F^2"/>. It is positive definite if the <M x="F_i"/> are linearly independent.
            </p>} ko={<p>
                왼쪽의 행렬은 대칭이고, <M x="G = \sum_i y_i F_i"/>에 대한 quadratic form은 <M x="\operatorname{tr}(G S^{-1} G Z) = \lVert S^{-1/2} G Z^{1/2} \rVert_F^2"/>이다. 따라서 <M x="F_i"/>들이 linearly independent이면 positive definite이다.
            </p>}/>
            <Algorithm code={`def solve_sdp(c, F₀, …, Fₘ):
    x ← 0,  S ← ζI,  Z ← ηI                              # 1
    while the residuals or tr(SZ) are above the tolerance:
        if x or Z is a certificate: return it            # 2
        M ← [tr(Fᵢ S⁻¹ Fⱼ Z)]
        Δ ← step for μ = 0                               # 3
        μ ← (gap after Δ / gap)³ · tr(SZ)/n
        Δ ← step for μ, corrected by ΔS ΔZ
        α ← 0.95 · largest step with S + αΔS ⪰ 0         # 4
        β ← 0.95 · largest step with Z + βΔZ ⪰ 0
        x, S, Z ← x + αΔx, S + αΔS, Z + βΔZ
    return x, Z`} steps={[
                {
                    en: "The start need not be feasible. ζ and η are the largest entries of F₀ and c, at least 1.",
                    ko: "시작점은 feasible이 아니어도 된다. ζ와 η는 F₀와 c에서 가장 큰 성분의 크기이며, 1보다 작으면 1로 둔다.",
                },
                {
                    en: "A matrix Z ⪰ 0 with tr(FᵢZ) = 0 and tr(F₀Z) < 0 proves that no x is feasible, since tr(F(x)Z) would be negative. A direction x with cᵀx < 0 and x₁F₁ + … + xₘFₘ ⪰ 0 proves that a feasible problem has no lower bound.",
                    ko: "tr(FᵢZ) = 0이고 tr(F₀Z) < 0인 Z ⪰ 0이 있으면 모든 x에서 tr(F(x)Z)가 음수이므로 feasible x가 없다. cᵀx < 0이고 x₁F₁ + … + xₘFₘ ⪰ 0인 방향 x가 있으면 feasible problem의 값에 lower bound가 없다.",
                },
                {
                    en: "The predictor step measures how far the gap can fall. As in the QP solver, its cube sets the target for μ (Mehrotra, 1992).",
                    ko: "Predictor step으로 gap을 얼마나 줄일 수 있는지 잰다. QP solver와 같이 그 비율의 세제곱으로 μ의 목표값을 정한다(Mehrotra, 1992).",
                },
                {
                    en: "Let W be the inverse of the square root of S. S + αΔS ⪰ 0 means I + αWΔSW ⪰ 0, so α is at most −1/λ for the smallest eigenvalue λ < 0 of the scaled step. A step is never longer than 1.",
                    ko: "W를 S의 제곱근의 역행렬이라 하면 S + αΔS ⪰ 0은 I + αWΔSW ⪰ 0과 같다. 따라서 scaling한 step의 가장 작은 eigenvalue λ가 음수이면 α는 −1/λ 이하이다. Step의 길이는 1을 넘지 않는다.",
                },
            ]}/>
            <T en={<p>
                Building M costs <M x="O(mn^3 + m^2 n^2)"/> operations and solving with it <M x="O(m^3)"/>. The number of iterations hardly depends on the size. For random symmetric matrices of order 2, 4, 8 and 16, three of each, the largest-eigenvalue problem took 7 to 9 iterations, and the relative error against
                the Jacobi method was at most 9·10⁻⁹. The first cost is the limit in practice: a symmetric matrix variable of order k has <M x="m = k(k + 1)/2"/> entries, so <M x="m^2 n^2"/> grows with the sixth power of the order.
            </p>} ko={<p>
                M을 만드는 데 <M x="O(mn^3 + m^2 n^2)"/>, 이를 푸는 데 <M x="O(m^3)"/>의 연산이 든다. 반복 수는 크기에 거의 의존하지 않는다. 2차, 4차, 8차, 16차의 random 대칭행렬 세 개씩에 대해 가장 큰 eigenvalue를 구하는 SDP를 풀면 반복 수가 7회 이상 9회 이하였고, Jacobi method로 구한 값에 대한 상대
                오차는 9·10⁻⁹ 이하였다. 실제 한계는 첫째 비용에서 온다. k차 대칭행렬 변수의 성분은 <M x="m = k(k + 1)/2"/>개이므로 <M x="m^2 n^2"/>은 차수의 여섯제곱으로 커진다.
            </p>}/>
            <h3>{t("Symmetric Eigenvalue Problem", "대칭행렬의 eigenvalue 계산")}</h3>
            <T en={<p>
                The solver needs <M x="S^{-1}"/>, <M x="S^{-1/2}"/> and the smallest eigenvalue of a symmetric matrix. All of them follow from the decomposition <M x="A = V \operatorname{diag}(\lambda) V^\top"/>. The cyclic Jacobi method computes it with plane rotations, the same ones that the{" "}
                <Link to={to("/algo/least-squares")}>singular value decomposition</Link> uses. A rotation in the plane (i, j) is chosen such that the entry <M x="a_{ij}"/> becomes zero. Rotations do not change the sum of the squares of all entries. Within the 2 × 2 block the
                squares of the diagonal grow by <M x="2a_{ij}^2"/>, and no other diagonal entry changes. So every rotation reduces the sum of the squared off-diagonal entries by exactly <M x="2a_{ij}^2"/>. The method repeats sweeps over all pairs until the off-diagonal part is at the level of rounding errors.
            </p>} ko={<p>
                Solver에는 <M x="S^{-1}"/>, <M x="S^{-1/2}"/>, 대칭행렬의 가장 작은 eigenvalue가 필요하다. 모두 <M x="A = V \operatorname{diag}(\lambda) V^\top"/>에서 얻는다. Cyclic Jacobi method는 <Link to={to("/algo/least-squares")}>singular value decomposition</Link>에서 쓴
                평면 회전으로 이 분해를 계산한다. (i, j) 평면의 회전은 성분 <M x="a_{ij}"/>가 0이 되도록 고른다. 회전은 모든 성분의 제곱합을 바꾸지 않는다. 2 × 2 block 안에서 대각 성분의 제곱합은 <M x="2a_{ij}^2"/>만큼 커지고 나머지 대각 성분은 그대로이다. 따라서 회전마다 비대각 성분의
                제곱합이 정확히 <M x="2a_{ij}^2"/>만큼 줄어든다. 비대각 성분이 rounding error 수준이 될 때까지 모든 쌍을 차례로 도는 sweep을 반복한다.
            </p>}/>

            <h2>{t("Lyapunov Inequalities", "Lyapunov inequality")}</h2>
            <T en={<p>
                The page on <Link to={to("/algo/stability")}>Lyapunov stability</Link> shows that <M x="\dot x = Ax"/> is asymptotically stable if and only if some <M x="P \succ 0"/> satisfies <M x="A^\top P + PA \prec 0"/>. For one matrix A the linear Lyapunov equation finds P without any optimization. The inequality becomes
                useful when it has to hold for many matrices with the same P. Let A be uncertain, or vary with time in any way, within the convex hull of known vertices:
            </p>} ko={<p>
                <Link to={to("/algo/stability")}>Lyapunov stability</Link> 페이지에서 보이듯이 <M x="\dot x = Ax"/>가 asymptotically stable일 필요충분조건은 <M x="A^\top P + PA \prec 0"/>인 <M x="P \succ 0"/>이 존재하는 것이다. A가 하나이면 optimization 없이 Lyapunov equation을 풀어 P를 구할 수 있다.
                같은 P로 여러 행렬에서 부등식이 성립해야 할 때 LMI가 필요하다. A를 정확히 모르거나 A가 시간에 따라 임의로 변하지만, 값은 vertex를 아는 convex hull 안에 있다고 하자.
            </p>}/>
            <Equation x="\dot x = A(t) x, \qquad A(t) = \sum_{i=1}^{N} \alpha_i(t) A_i, \qquad \alpha_i(t) \ge 0, \quad \sum_{i=1}^{N} \alpha_i(t) = 1" terms={[
                ["x", t("state", "상태")], ["A(t)", t("system matrix, unknown within the hull", "system matrix. Convex hull 안에서 어떤 값인지 모른다")], ["A_i, N", t("new term: vertices and their number", "새로 추가된 항. vertex와 그 수")],
                ["\\alpha_i(t)", t("new term: unknown weights", "새로 추가된 항. 값을 모르는 weight")],
            ]}/>
            <Theorem title="common Lyapunov function">
                <T en={<p>
                    If one matrix <M x="P \succ 0"/> satisfies <M x="A_i^\top P + P A_i \prec 0"/> for i = 1, …, N, then the origin is exponentially stable for every A(t) in the hull, however fast it varies.
                </p>} ko={<p>
                    <M x="P \succ 0"/> 하나가 i = 1, …, N에서 <M x="A_i^\top P + P A_i \prec 0"/>을 만족하면, convex hull 안의 모든 A(t)에 대해 원점이 exponentially stable이다. A(t)가 변하는 속도에는 제한이 없다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let ε &gt; 0 satisfy <M x="A_i^\top P + P A_i \preceq -\varepsilon I"/> for all i. For <M x="V(x) = x^\top P x"/>, <M x="\dot V = x^\top (A(t)^\top P + P A(t)) x = \sum_i \alpha_i(t)\, x^\top (A_i^\top P + P A_i) x \le -\varepsilon \lVert x \rVert^2"/>. Since{" "}
                    <M x="V \le \lambda_{\max}(P) \lVert x \rVert^2"/>, it follows that <M x="\dot V \le -(\varepsilon/\lambda_{\max}(P)) V"/>, so V decays at least exponentially at this rate. P does not depend on time, so no derivative of <M x="\alpha_i"/> appears. ∎
                </p>} ko={<p>
                    모든 i에서 <M x="A_i^\top P + P A_i \preceq -\varepsilon I"/>인 ε &gt; 0을 잡는다. <M x="V(x) = x^\top P x"/>에 대해 <M x="\dot V = x^\top (A(t)^\top P + P A(t)) x = \sum_i \alpha_i(t)\, x^\top (A_i^\top P + P A_i) x \le -\varepsilon \lVert x \rVert^2"/>이다.{" "}
                    <M x="V \le \lambda_{\max}(P) \lVert x \rVert^2"/>이므로 <M x="\dot V \le -(\varepsilon/\lambda_{\max}(P)) V"/>이고, V는 이 rate 이상으로 exponential하게 감소한다. P가 시간에 의존하지 않으므로 <M x="\alpha_i"/>의 도함수는 나타나지 않는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The inequalities are homogeneous: if P satisfies them, so does every positive multiple. The scale is fixed by tr P = 1, and the strict inequality is handled by minimizing its largest eigenvalue. The result is an SDP with an optimal value that decides the question:
            </p>} ko={<p>
                P가 이 부등식을 만족하면 P의 양수 배도 만족한다. 그래서 tr P = 1로 크기를 고정한다. 등호가 없는 부등식은 가장 큰 eigenvalue를 최소화하는 문제로 바꾼다. 다음 SDP의 optimal value로 common Lyapunov function이 있는지 판정할 수 있다.
            </p>}/>
            <Equation x="\begin{aligned} t^\star = \;\min_{P,\, t} \;\; & t \\ \text{subject to} \;\; & A_i^\top P + P A_i \preceq t I, \quad i = 1, \dots, N, \\ & P \succeq 0, \quad \operatorname{tr} P = 1 \end{aligned}" terms={[
                ["P", t("matrix of the Lyapunov function", "Lyapunov function의 행렬")], ["t", t("new term: bound on the largest eigenvalue of all Lyapunov inequalities", "새로 추가된 항. 모든 Lyapunov inequality의 가장 큰 eigenvalue에 대한 bound")],
                ["A_i, N", t("vertices and their number", "vertex와 그 수")], ["t^\\star", t("optimal value, negative if and only if a common Lyapunov function exists", "optimal value. 음수일 필요충분조건은 common Lyapunov function이 존재하는 것이다")],
            ]}/>
            <T en={<p>
                If t* &lt; 0, the optimal P is positive definite: Px = 0 with x ≠ 0 would give <M x="x^\top (A_i^\top P + PA_i) x = 0"/>, which contradicts <M x="A_i^\top P + PA_i \preceq t^\star I"/>. The point P = I/n with a large t is strictly feasible, so strong duality holds. The dual problem maximizes ν subject to
            </p>} ko={<p>
                t* &lt; 0이면 optimal P는 positive definite이다. x ≠ 0이고 Px = 0이면 <M x="x^\top (A_i^\top P + PA_i) x = 0"/>이 되어 <M x="A_i^\top P + PA_i \preceq t^\star I"/>와 모순이기 때문이다. P = I/n과 큰 t는 strictly feasible이므로 strong duality가 성립한다. Dual problem은 다음 제약에서 ν를 최대화한다.
            </p>}/>
            <Equation x="\sum_{i=1}^{N} (A_i Z_i + Z_i A_i^\top) \succeq \nu I, \qquad \sum_{i=1}^{N} \operatorname{tr} Z_i = 1, \qquad Z_i \succeq 0" terms={[
                ["Z_i", t("multipliers of the Lyapunov inequalities", "Lyapunov inequality의 multiplier")], ["\\nu", t("multiplier of tr P = 1, equal to t* at the optimum", "tr P = 1의 multiplier. Optimum에서 t*와 같다")], ["A_i, N", t("vertices and their number", "vertex와 그 수")],
            ]}/>
            <T en={<p>
                If the optimal ν is nonnegative, the matrices <M x="Z_i"/> prove that no common Lyapunov function exists. For any <M x="P \succ 0"/> the trace of P times the sum is nonnegative, but it equals <M x="\sum_i \operatorname{tr}(Z_i (A_i^\top P + P A_i))"/>, which would be negative.
            </p>} ko={<p>
                ν의 optimal value가 0 이상이면 <M x="Z_i"/>들은 common Lyapunov function이 없다는 증거이다. 모든 <M x="P \succ 0"/>에 대해 P와 위의 합을 곱한 행렬의 trace는 0 이상이다. 그런데 이 값은 <M x="\sum_i \operatorname{tr}(Z_i (A_i^\top P + P A_i))"/>와 같으므로, P가 common Lyapunov
                function이라면 음수여야 한다.
            </p>}/>
            <Example title={t("two stable matrices without a common Lyapunov function", "각각 안정하지만 common Lyapunov function이 없는 두 행렬")}>
                <T en={<p>
                    Let <M x="A_1"/> have the rows (−1, a) and (0, −1), and let <M x="A_2 = A_1^\top"/>. Both have the eigenvalue −1 twice and are stable for every a. With P = I both inequalities ask that the matrix with diagonal −2 and off-diagonal entry a is negative definite, which holds for |a| &lt; 2.
                    For a ≥ 2 no P exists: the mean <M x="\tfrac12 (A_1 + A_2)"/> belongs to the hull and has the eigenvalue −1 + a/2 ≥ 0. At a = 2 the solver returns t* = 3·10⁻¹¹.
                </p>} ko={<p>
                    <M x="A_1"/>의 행이 (−1, a), (0, −1)이고 <M x="A_2 = A_1^\top"/>이라고 하자. 두 행렬 모두 eigenvalue가 −1(중근)이므로 모든 a에서 안정하다. P = I이면 두 부등식은 모두 대각 성분이 −2이고 비대각 성분이 a인 행렬이 negative definite이라는 조건이며, |a| &lt; 2이면 성립한다. a ≥ 2이면
                    P가 존재하지 않는다. 평균 <M x="\tfrac12 (A_1 + A_2)"/>가 convex hull에 속하고 eigenvalue −1 + a/2 ≥ 0을 갖기 때문이다. a = 2에서 solver가 구한 값은 t* = 3·10⁻¹¹이다.
                </p>}/>
            </Example>

            <h2>{t("Pendulum of Uncertain Length", "길이가 불확실한 pendulum")}</h2>
            <T en={<p>
                An inverted pendulum of mass 1 kg is held by the torque <M x="u = -k_p \theta - k_d \omega"/>. Its length l is known only to lie in an interval, and it may change during the motion, as for an arm that extends while it carries a load. The state is chosen as the angle and the angular momentum <M x="p = l^2 \omega"/>.
                A change of the length along the rod exerts no torque, so p is continuous even if l jumps, and no derivative of l enters:
            </p>} ko={<p>
                질량이 1 kg인 inverted pendulum을 torque <M x="u = -k_p \theta - k_d \omega"/>로 세운다. 길이 l은 어떤 구간 안에 있다는 것만 알고, 짐을 든 팔을 뻗을 때처럼 움직이는 동안 변할 수도 있다. 상태는 각도와 angular momentum <M x="p = l^2 \omega"/>로 둔다. 막대 방향으로 길이를 바꾸는 힘은 torque를
                만들지 않으므로, l이 불연속으로 변해도 p는 연속이고 식에 l의 도함수가 나타나지 않는다.
            </p>}/>
            <Equation x="\begin{bmatrix} \dot\theta \\ \dot p \end{bmatrix} = \begin{bmatrix} 0 & \beta \\ g \rho - k_p & -k_d \beta \end{bmatrix} \begin{bmatrix} \theta \\ p \end{bmatrix}, \qquad \beta = \frac{1}{l^2}, \quad \rho = l\, \frac{\sin\theta}{\theta}" terms={[
                ["\\theta, p", t("angle from the upright position and angular momentum", "위로 선 자세에서 잰 각도와 angular momentum")], ["l, g", t("length and gravitational acceleration", "길이와 중력가속도")], ["k_p, k_d", t("feedback gains", "feedback gain")],
                ["\\beta", t("new term: inverse of the moment of inertia", "새로 추가된 항. moment of inertia의 역수")], ["\\rho", t("new term: effective lever arm of gravity", "새로 추가된 항. 중력의 effective lever arm")],
            ]}/>
            <T en={<p>
                The equation is exact, including the sine, and the matrix is affine in the pair (ρ, β). It remains to enclose all possible pairs in a polygon. For θ = 0 they lie on the curve <M x="\beta = 1/\rho^2"/> between the shortest length a and the longest length b. The curve is convex, so it lies below its chord and above
                its tangents. The end points and the intersection of the two end tangents form a triangle that contains it. For |θ| ≤ 0.6 rad the factor sin θ/θ lies between 0.941 and 1, which adds the same triangle with ρ scaled by 0.941. The hull of the six points contains every pair.
            </p>} ko={<p>
                이 식은 sine을 근사하지 않았으므로 정확하며, 행렬은 (ρ, β)에 대해 affine이다. 이제 가능한 모든 (ρ, β)를 포함하는 다각형을 구한다. θ = 0이면 (ρ, β)는 가장 짧은 길이 a와 가장 긴 길이 b 사이에서 곡선 <M x="\beta = 1/\rho^2"/> 위에 있다. 이 곡선은 convex이므로 양 끝을 잇는 선분 아래, 접선 위에 있다. 따라서 두 끝점과, 두 끝점에서
                그은 접선의 교점을 꼭짓점으로 하는 삼각형이 곡선을 포함한다. |θ| ≤ 0.6 rad이면 sin θ/θ는 0.941 이상 1 이하이므로 ρ에 0.941을 곱한 삼각형을 추가한다. 여섯 점의 convex hull은 가능한 모든 (ρ, β)를 포함한다.
            </p>}/>
            <Example title={t("vertices for lengths between 0.7 m and 1.1 m", "길이가 0.7 m 이상 1.1 m 이하일 때의 vertex")}>
                <T en={<p>
                    The end points are (0.7, 2.041) and (1.1, 0.826), and the slopes there are <M x="-2/a^3 = -5.831"/> and <M x="-2/b^3 = -1.503"/>. The tangents meet at <M x="\rho = (3/a^2 - 3/b^2)/(5.831 - 1.503) = 3.643/4.328 = 0.842"/> and β = 1.215. For <M x="k_p = 20"/> and{" "}
                    <M x="k_d = 6"/> the first vertex gives the matrix with the rows (0, 2.041) and (−13.13, −12.24). The SDP with all six vertices has the value t* = −0.572 and the solution <M x="P_{11} = 0.933"/>, <M x="P_{12} = 0.036"/>, <M x="P_{22} = 0.067"/>. One quadratic function therefore proves
                    stability for all lengths in the interval.
                </p>} ko={<p>
                    두 끝점은 (0.7, 2.041)과 (1.1, 0.826)이고, 그곳의 기울기는 <M x="-2/a^3 = -5.831"/>과 <M x="-2/b^3 = -1.503"/>이다. 두 접선은 <M x="\rho = (3/a^2 - 3/b^2)/(5.831 - 1.503) = 3.643/4.328 = 0.842"/>, β = 1.215에서 만난다. <M x="k_p = 20"/>, <M x="k_d = 6"/>이면 첫째 vertex의
                    행렬은 행이 (0, 2.041), (−13.13, −12.24)이다. 여섯 vertex를 모두 쓴 SDP의 값은 t* = −0.572이고 해는 <M x="P_{11} = 0.933"/>, <M x="P_{12} = 0.036"/>, <M x="P_{22} = 0.067"/>이다. 따라서 quadratic function 하나로 구간 안의 모든 길이에서 안정하다는 것을 보일 수 있다.
                </p>}/>
            </Example>
            <T en={<p>
                The bound on θ limits the region of the statement. V decreases as long as |θ| ≤ 0.6 rad, so the largest ellipse <M x="x^\top P x \le c"/> within this strip is positively invariant and belongs to the region of attraction. By the Schur complement, <M x="\theta^2 \le 0.6^2"/> on the ellipse is
                equivalent to <M x="c\, (P^{-1})_{11} \le 0.6^2"/>, which gives c = 0.329 for the example.
            </p>} ko={<p>
                θ의 제한은 이 결론이 성립하는 영역을 정한다. V는 |θ| ≤ 0.6 rad인 동안 감소하므로, 이 띠 안에 들어가는 가장 큰 타원 <M x="x^\top P x \le c"/>는 positively invariant이고 region of attraction에 속한다. Schur complement에 의해 타원에서 <M x="\theta^2 \le 0.6^2"/>이라는 조건은{" "}
                <M x="c\, (P^{-1})_{11} \le 0.6^2"/>과 같다. 예제에서는 c = 0.329이다.
            </p>}/>
            <DemoBoundary><LengthLab/></DemoBoundary>
            <T en={<p>
                With the first option in Figure 2 the length switches at every step to the value for which V grows fastest. Reduce <M x="k_d"/> to 0.5, raise <M x="k_p"/> to 30 and widen the interval to [0.6, 1.2]. Each constant length is still stable, but the switching pumps energy into the motion, and the pendulum falls. Table 2 lists such cases.
            </p>} ko={<p>
                그림 2의 첫째 선택지에서는 매 step V가 가장 빨리 커지는 길이로 바꾼다. <M x="k_d"/>를 0.5로 줄이고 <M x="k_p"/>를 30으로 키우고 구간을 [0.6, 1.2]로 넓히면, 길이가 일정할 때에는 여전히 안정하지만 길이를 바꾸면서 운동에 에너지가 들어가 pendulum이 넘어진다. 표 2는 이런 경우를 정리한 것이다.
            </p>}/>
            <table>
                <caption>{t(
                    "Table 2. Common Lyapunov function and simulation of the nonlinear pendulum. Pole: largest real part over all constant lengths. Simulation: 15 s with 0.01 s steps from θ = 0.15 rad at rest, with the length that increases V fastest",
                    "표 2. Common Lyapunov function과 비선형 pendulum의 simulation. Pole은 모든 일정한 길이에 대한 실수부의 최댓값이다. Simulation은 정지 상태 θ = 0.15 rad에서 시작하여 0.01 s step으로 15 s 동안, V가 가장 빨리 커지는 길이를 쓴 결과이다")}</caption>
                <thead><tr><th>k<sub>p</sub></th><th>k<sub>d</sub></th><th>{t("lengths (m)", "길이(m)")}</th><th>pole</th><th>t*</th><th>{t("|θ| in the last second (rad)", "마지막 1 s의 |θ|(rad)")}</th></tr></thead>
                <tbody>
                    <tr><td>20</td><td>6</td><td>0.7–1.1</td><td>−2.48</td><td>−0.572</td><td>{t("below 10⁻¹⁵", "10⁻¹⁵ 미만")}</td></tr>
                    <tr><td>20</td><td>2</td><td>0.7–1.1</td><td>−0.83</td><td>−0.177</td><td>1.6·10⁻⁶</td></tr>
                    <tr><td>20</td><td>1</td><td>0.7–1.1</td><td>−0.41</td><td>−0.017</td><td>2.1·10⁻³</td></tr>
                    <tr><td>20</td><td>2</td><td>0.6–1.2</td><td>−0.69</td><td>−0.102</td><td>1.2·10⁻⁵</td></tr>
                    <tr><td>20</td><td>1</td><td>0.6–1.2</td><td>−0.35</td><td>0.066</td><td>1.6·10⁻²</td></tr>
                    <tr><td>20</td><td>0.5</td><td>0.6–1.2</td><td>−0.17</td><td>0.199</td><td>{t("falls, 14.5 s", "14.5 s에 넘어짐")}</td></tr>
                    <tr><td>30</td><td>0.5</td><td>0.6–1.2</td><td>−0.17</td><td>0.276</td><td>{t("falls, 4.2 s", "4.2 s에 넘어짐")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The poles at constant length do not reveal the danger: they are the same in the last two rows and negative everywhere. The fifth row shows the limit of the method. No common quadratic function exists, but the simulated pendulum still converges. The condition is sufficient for stability, not necessary, and a simulation with one switching rule does
                not prove stability either. The last comparison concerns the damping. For <M x="k_p = 20"/> and a shortest length of 0.7 m, the largest length for which a common Lyapunov function exists is 0.88 m with <M x="k_d = 0.5"/>, 1.16 m with 1 and 1.86 m with 2. With 6 it is 2.039 m, which is the static limit <M x="k_p/g"/>.
            </p>} ko={<p>
                길이가 일정할 때의 pole만 보아서는 위험을 알 수 없다. Pole은 모든 행에서 음수이고 마지막 두 행에서는 같다. 다섯째 행은 이 방법의 한계를 보여 준다. Common Lyapunov function이 없지만 simulation에서는 수렴한다. 이 조건은 안정성의 충분조건이며 필요조건이 아니다. 한 가지 switching 규칙으로 한 simulation도 안정성을 증명하지 못한다. Damping의 영향도
                크다. <M x="k_p = 20"/>이고 가장 짧은 길이가 0.7 m일 때, common Lyapunov function이 존재하는 가장 긴 길이는 <M x="k_d = 0.5"/>이면 0.88 m, 1이면 1.16 m, 2이면 1.86 m이다. 6이면 정적인 한계 <M x="k_p/g"/>인 2.039 m에 이른다.
            </p>}/>

            <h2>{t("Computing a Feedback Gain", "Feedback gain의 계산")}</h2>
            <T en={<p>
                If the gain K of u = −Kx is also unknown, the inequality <M x="(A_i - B_i K)^\top P + P (A_i - B_i K) \prec 0"/> contains products of P and K and is not an LMI. Multiply it by <M x="Q = P^{-1}"/> from both sides and set Y = KQ:
            </p>} ko={<p>
                u = −Kx의 gain K도 구해야 한다면 부등식 <M x="(A_i - B_i K)^\top P + P (A_i - B_i K) \prec 0"/>에 P와 K의 곱이 있으므로 LMI가 아니다. 양쪽에 <M x="Q = P^{-1}"/>을 곱하고 Y = KQ로 두면 다음과 같다.
            </p>}/>
            <Equation x="Q A_i^\top + A_i Q - Y^\top B_i^\top - B_i Y \prec 0, \qquad \begin{bmatrix} Q & Y^\top \\ Y & u_{\max}^2 \end{bmatrix} \succeq 0, \qquad K = Y Q^{-1}" terms={[
                ["Q", t("new term: inverse of P, positive definite", "새로 추가된 항. P의 역행렬. positive definite")], ["Y", t("new term: product KQ, which replaces the gain", "새로 추가된 항. gain을 대신하는 곱 KQ")], ["A_i, B_i", t("vertices of the plant", "plant의 vertex")],
                ["u_{\\max}", t("limit of a scalar input", "scalar 입력의 제한")], ["K", t("feedback gain, recovered from the solution", "feedback gain. 해에서 다시 구한다")],
            ]}/>
            <T en={<p>
                Multiplication by the invertible Q does not change the sign, so the first inequality is equivalent to the original one and is linear in (Q, Y). The second one enforces |Kx| ≤ <M x="u_{\max}"/> on the ellipse <M x="x^\top Q^{-1} x \le 1"/>. By the Cauchy–Schwarz inequality the maximum of |Kx| on the ellipse
                is <M x="\sqrt{K Q K^\top}"/>, and <M x="K Q K^\top = Y Q^{-1} Y^\top \le u_{\max}^2"/> is the third use of the Schur complement above. One convex problem thus yields a gain, a Lyapunov function and a region in which the input limit is respected (Boyd et al., 1994).
            </p>} ko={<p>
                Invertible matrix Q를 양쪽에 곱해도 부호는 바뀌지 않으므로 첫째 부등식은 원래 부등식과 동치이고 (Q, Y)에 대해 선형이다. 둘째 부등식은 타원 <M x="x^\top Q^{-1} x \le 1"/>에서 |Kx| ≤ <M x="u_{\max}"/>가 되게 한다. Cauchy–Schwarz 부등식에 의해 타원에서 |Kx|의 최댓값은{" "}
                <M x="\sqrt{K Q K^\top}"/>이고, <M x="K Q K^\top = Y Q^{-1} Y^\top \le u_{\max}^2"/>은 위에서 본 Schur complement의 셋째 용도이다. 따라서 convex problem 하나로 gain, Lyapunov function, 입력 제한을 지키는 영역을 함께 구한다(Boyd et al., 1994).
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                A quadratic Lyapunov function is one choice among many, and the enclosure of the uncertainty by a polygon adds pairs that do not occur. Both make the answer conservative. Polynomial Lyapunov functions lead to larger SDPs through sums of squares (Parrilo, 2000). The number of vertices grows exponentially with the number of independent uncertain
                parameters, and the cost with a high power of the state dimension, so problems with more than some tens of states need solvers that exploit structure.
            </p>} ko={<p>
                Quadratic Lyapunov function은 여러 선택지 가운데 하나이고, 불확실한 parameter를 다각형으로 감싸면 실제로 나타나지 않는 값도 포함된다. 두 이유로 결과는 conservative하다. Polynomial Lyapunov function을 쓰면 sum of squares를 통해 더 큰 SDP가 된다(Parrilo, 2000). Vertex의 수는 서로 독립인 불확실한 parameter의
                수에 따라 exponential하게 늘고, 계산량은 상태 차원의 높은 거듭제곱에 비례한다. 상태가 수십 개를 넘으면 구조를 이용하는 solver가 필요하다.
            </p>}/>
            <T en={<p>
                An SDP solver returns a P that satisfies the inequalities up to its tolerance. A value of t* close to zero decides nothing. For an unstable matrix with one stable eigenvalue, t* = 0 is attained by the singular matrix <M x="P = ww^\top"/>, where w is the left eigenvector of the stable eigenvalue, and rounding may produce −10⁻⁷. The implementation therefore
                accepts only t* &lt; −10⁻⁶, and the eigenvalues of P and of the inequalities should be checked afterward. Problems without a strictly feasible point need a reformulation, because Table 1 shows that the solver cannot be trusted there.
            </p>} ko={<p>
                SDP solver가 구한 P는 tolerance 안에서만 부등식을 만족한다. t*가 0에 가까우면 아무 결론도 내릴 수 없다. 안정한 eigenvalue가 하나 있는 불안정한 행렬에서는, 그 eigenvalue의 left eigenvector w로 만든 singular matrix <M x="P = ww^\top"/>에서 t* = 0이 되고 rounding error 때문에 −10⁻⁷이 나오기도 한다. 그래서 구현에서는 t* &lt; −10⁻⁶일
                때에만 존재한다고 판정한다. 구한 P와 부등식의 eigenvalue는 따로 확인하는 것이 좋다. 표 1에서 보듯 strictly feasible point가 없는 문제에서는 solver의 결과를 믿을 수 없으므로 문제를 다시 세워야 한다.
            </p>}/>
            <T en={<p>
                The terminal set of a model predictive controller can be computed in a similar way as an ellipse. The page on <Link to={to("/algo/mpc-invariant-sets")}>invariant sets</Link> compares it with a polyhedral one.
            </p>} ko={<p>
                Model predictive control의 terminal set도 비슷한 방법으로 타원으로 구할 수 있다. <Link to={to("/algo/mpc-invariant-sets")}>Invariant set</Link> 페이지에서 다면체로 구한 집합과 비교한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/convex/sdp.py", code: python}, {path: "python/copt/convex/symmetric.py", code: symmetric},
                {path: "python/copt/control/common_lyapunov.py", code: lyapunov}, {path: "document/src/engine/sdp.ts", code: typescript},
            ]}/>
            <References works={["semidefinite", "lmi", "boyd", "helmberg", "slemma", "sturmzhang", "mehrotra", "parrilo"]}/>
        </>
    )
}

export default SemidefiniteProgramming
