import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import FitLab from "../views/FitLab"
import python from "../../../python/copt/convex/nonlinear.py?raw"
import identify from "../../../python/copt/control/identify.py?raw"
import typescript from "../engine/leastSquares.ts?raw"

const SLAM = "https://robotics-study.github.io/slam_basic"

const NonlinearLeastSquares = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The <Link to={to("/algo/least-squares")}>least-squares problem</Link> has a closed-form solution when the residual is linear in the unknowns. Calibration, parameter identification, <a href={`${SLAM}/algo/icp`}>scan matching</a> and{" "}
                <a href={`${SLAM}/algo/nonlinear_least_squares`}>pose graph optimization</a> lead to residuals that are nonlinear. The cost is then nonconvex in general, and <Link to={to("/algo/descent")}>Newton&apos;s method</Link> would
                need second derivatives of every residual. This page derives the methods that use only the Jacobian: Gauss-Newton, Levenberg-Marquardt and the trust-region method. It characterizes the trust-region step exactly and shows how
                the size of the residual at the solution determines the rate of convergence.
            </p>} ko={<p>
                <Link to={to("/algo/least-squares")}>Least squares</Link>는 residual이 미지수의 선형 함수일 때 closed-form solution을 가진다. Calibration, parameter identification, <a href={`${SLAM}/algo/icp`}>scan matching</a>,{" "}
                <a href={`${SLAM}/algo/nonlinear_least_squares`}>pose graph optimization</a>에서는 residual이 nonlinear이다. 이때 비용은 일반적으로 convex가 아니며, <Link to={to("/algo/descent")}>Newton&apos;s method</Link>를 쓰려면 모든 residual의
                2차 미분이 필요하다. 이 페이지에서는 Jacobian만 쓰는 방법인 Gauss-Newton, Levenberg-Marquardt, trust-region method를 유도한다. Trust-region step이 만족하는 필요충분조건을 증명하고, 해에서의 residual 크기가 convergence rate를 어떻게 결정하는지 분석한다.
            </p>}/>

            <h2>{t("Problem and Derivatives", "문제와 도함수")}</h2>
            <T en={<p>
                Given are m functions <M x="r_i"/> of n variables, m ≥ n, for instance the differences between a model and m measurements, each divided by its standard deviation. Sought is a local minimizer of half the sum of squares.
            </p>} ko={<p>
                변수 n개의 함수 <M x="r_i"/>가 m개(m ≥ n) 주어진다. 모델과 측정값 m개의 차이를 각각 표준편차로 나눈 것이 대표적인 예이다. 제곱합의 절반을 최소로 하는 local minimum을 구한다.
            </p>}/>
            <Equation x="\begin{gathered} \min_x \; f(x) = \tfrac12 \lVert r(x) \rVert^2 = \tfrac12 \sum_{i=1}^m r_i(x)^2, \\ \nabla f = J^\top r, \qquad \nabla^2 f = J^\top J + S, \qquad S = \sum_{i=1}^m r_i \nabla^2 r_i \end{gathered}" terms={[
                ["x", t("n unknowns", "미지수 n개")], ["r(x)", t("new term: residual vector with m entries", "새로 추가된 항. 성분이 m개인 residual vector")],
                ["J", t("new term: m × n Jacobian of r at x, row i is the gradient of rᵢ", "새로 추가된 항. x에서 r의 m × n Jacobian. i번째 행은 rᵢ의 gradient이다")],
                ["S", t("new term: second-order part of the Hessian", "새로 추가된 항. Hessian에서 residual의 2차 미분이 들어 있는 부분")], ["f", t("cost", "비용")],
            ]}/>
            <T en={<p>
                The gradient follows from the chain rule. Differentiating <M x="\sum_i r_i \nabla r_i"/> once more gives the two parts of the Hessian. The first part needs only J and is positive semidefinite. The second is small if the residuals are
                small or nearly linear. All methods of this page drop S from the model and differ in how they limit the step.
            </p>} ko={<p>
                Gradient는 chain rule로 얻는다. <M x="\sum_i r_i \nabla r_i"/>를 한 번 더 미분하면 Hessian의 두 부분이 나온다. 첫째 부분은 J만으로 계산할 수 있고 positive semidefinite이다. 둘째 부분은 residual이 작거나 선형에 가까우면 작다. 이 페이지의
                방법은 모두 모델에서 S를 생략하며, step을 제한하는 방식이 서로 다르다.
            </p>}/>

            <h2>Gauss-Newton Method</h2>
            <T en={<p>
                Replacing the residual by its first-order expansion <M x="r(x + p) \approx r + Jp"/> turns every iteration into a linear least-squares problem:
            </p>} ko={<p>
                Residual을 1차 전개 <M x="r(x + p) \approx r + Jp"/>로 바꾸면 iteration마다 linear least squares를 풀게 된다.
            </p>}/>
            <Equation x="p_{GN} = \arg\min_p \; \tfrac12 \lVert J p + r \rVert^2 \quad \Longleftrightarrow \quad J^\top J \, p_{GN} = -J^\top r, \qquad x^+ = x + p_{GN}" terms={[
                ["p_{GN}", t("new term: Gauss-Newton step", "새로 추가된 항. Gauss-Newton step")], ["J, r", t("Jacobian and residual at x", "x에서의 Jacobian과 residual")], ["x^+", t("next iterate", "다음 iterate")],
            ]}/>
            <T en={<p>
                This is Newton&apos;s method with <M x="J^\top J"/> in place of the Hessian. The equation determines the step uniquely if J has rank n. The step is then a descent direction, since{" "}
                <M x="\nabla f^\top p_{GN} = -r^\top J (J^\top J)^{-1} J^\top r < 0"/> whenever the gradient is nonzero. The step itself is computed from a QR factorization of J and not from <M x="J^\top J"/>, whose condition number is the square of that of J. The{" "}
                <Link to={to("/algo/ilqr")}>iLQR</Link> drops the second derivatives of the dynamics for the same reason, and the update of the <Link to={to("/algo/kalman-filter")}>extended Kalman filter</Link> is one Gauss-Newton step.
            </p>} ko={<p>
                이는 Hessian 대신 <M x="J^\top J"/>를 쓰는 Newton&apos;s method이다. J의 rank가 n이면 step이 유일하게 정해진다. 이때 gradient가 0이 아니면{" "}
                <M x="\nabla f^\top p_{GN} = -r^\top J (J^\top J)^{-1} J^\top r < 0"/>이므로 step은 descent direction이다. <M x="J^\top J"/>의 condition number는 J의 condition number의 제곱이므로, 실제 계산에서는 <M x="J^\top J"/> 대신 J의 QR factorization을 쓴다.{" "}
                <Link to={to("/algo/ilqr")}>iLQR</Link>도 같은 이유로 dynamics의 2차 미분을 생략하며, <Link to={to("/algo/kalman-filter")}>extended Kalman filter</Link>의 update는 Gauss-Newton step 한 번과 같다.
            </p>}/>
            <T en={<p>
                A descent direction does not guarantee that the full step reduces f. The linear model is accurate only near x, and if J is nearly rank deficient the step becomes very long. For r(x) = ln x with the start x = 5 the step is −x ln x = −8.05, which leads
                to x = −3.05, where the residual is not defined.
            </p>} ko={<p>
                Descent direction이라고 해서 step 전체를 쓸 때 f가 줄어드는 것은 아니다. 선형 모델은 x 근처에서만 정확하고, J의 열이 linearly dependent에 가까우면 step이 매우 길어진다. r(x) = ln x이고 x = 5에서 시작하면 step은 −x ln x = −8.05이다. 다음 점
                x = −3.05에서는 residual이 정의되지 않는다.
            </p>}/>

            <h2>{t("Levenberg-Marquardt Method", "Levenberg-Marquardt method")}</h2>
            <T en={<p>
                Levenberg and Marquardt add a penalty on the length of the step, which is <Link to={to("/algo/least-squares")}>ridge regression</Link> for p:
            </p>} ko={<p>
                Levenberg와 Marquardt는 step의 길이에 penalty를 더했다. 이는 p에 대한 <Link to={to("/algo/least-squares")}>ridge regression</Link>이다.
            </p>}/>
            <Equation x="p(\lambda) = \arg\min_p \; \tfrac12 \lVert Jp + r \rVert^2 + \tfrac{\lambda}{2} \lVert D p \rVert^2, \qquad (J^\top J + \lambda D^2) \, p(\lambda) = -J^\top r" terms={[
                ["\\lambda", t("new term: damping parameter, λ ≥ 0", "새로 추가된 항. damping parameter. λ ≥ 0")], ["D", t("new term: positive diagonal scaling matrix", "새로 추가된 항. 대각 성분이 양수인 scaling matrix")],
                ["J, r", t("Jacobian and residual at x", "x에서의 Jacobian과 residual")],
            ]}/>
            <T en={<p>
                For λ = 0 this is the Gauss-Newton step. For large λ it approaches <M x="-D^{-2} \nabla f / \lambda"/>, a short step along the scaled negative gradient. The matrix is positive definite for every λ &gt; 0, even if J is rank deficient. Marquardt divides λ by 10 after a
                successful step and multiplies it by 10 after a failed one. The rule works well in practice, but λ has no direct geometric meaning, and its suitable size differs from problem to problem.
            </p>} ko={<p>
                λ = 0이면 Gauss-Newton step이다. λ가 크면 <M x="-D^{-2} \nabla f / \lambda"/>에 가까워지며, 이는 scaling한 negative gradient 방향의 짧은 step이다. λ &gt; 0이면 J의 rank가 부족해도 행렬은 positive definite이다. Marquardt는 비용이 줄면 λ를 10으로
                나누고, 줄지 않으면 10을 곱했다. 실제로 잘 동작하는 규칙이지만 λ의 크기 자체는 기하학적으로 해석하기 어렵고, 알맞은 값도 문제마다 다르다.
            </p>}/>
            <T en={<p>
                The scaling removes the dependence on the units of x. With <M x="D_{jj}"/> equal to the norm of column j of J, a change of the unit of <M x="x_j"/> multiplies column j and <M x="D_{jj}"/> by the same factor, so the iterates describe the same
                points as before. The implementation keeps the largest norm seen so far, which prevents a variable from being released when its column becomes small (Moré 1978).
            </p>} ko={<p>
                Scaling을 하면 결과가 x의 단위에 의존하지 않는다. <M x="D_{jj}"/>를 J의 j번째 열의 norm으로 정하면, <M x="x_j"/>의 단위를 바꿀 때 j번째 열과 <M x="D_{jj}"/>에 같은 수가 곱해지므로 iterate는 이전과 같은 점을 나타낸다. 구현에서는 지금까지 나온 norm 가운데
                가장 큰 값을 쓴다. 열이 작아졌을 때 해당 변수의 step이 갑자기 길어지는 것을 막기 위해서이다(Moré 1978).
            </p>}/>

            <h2>{t("The Trust-Region Step", "Trust-region step")}</h2>
            <T en={<p>
                A trust-region method limits the length of the step directly. The radius has the units of the scaled variables and can be compared with the step. In this section the scaling has been absorbed into the variables, <M x="Dp \to p"/> and <M x="JD^{-1} \to J"/>. The result holds for any
                symmetric matrix B, which will be needed for Newton&apos;s method as well.
            </p>} ko={<p>
                Trust-region method에서는 step의 길이를 직접 제한한다. Radius는 scaling한 변수의 단위를 가지므로 step의 길이와 바로 비교할 수 있다. 이 절에서는 변수를 이미 scaling했다고 하고 <M x="Dp"/>를 p로, <M x="JD^{-1}"/>를 J로 쓴다. 아래 결과는 임의의 대칭 행렬 B에 대해
                성립하므로 Newton&apos;s method에도 쓸 수 있다.
            </p>}/>
            <Definition title={t("trust-region subproblem", "trust-region subproblem")}>
                <Equation x="\min_p \; m(p) = f + g^\top p + \tfrac12 p^\top B p \quad \text{s.t.} \quad \lVert p \rVert \le \Delta" terms={[
                    ["m", t("new term: quadratic model of f around x", "새로 추가된 항. x 근처에서 f를 근사하는 quadratic model")], ["g", t("gradient of f at x, here Jᵀr", "x에서 f의 gradient. 여기서는 Jᵀr이다")],
                    ["B", t("symmetric matrix, here JᵀJ", "대칭 행렬. 여기서는 JᵀJ이다")], ["\\Delta", t("new term: trust-region radius", "새로 추가된 항. trust-region radius")], ["f", t("cost at x", "x에서의 비용")],
                ]}/>
            </Definition>
            <Theorem title="Moré and Sorensen 1983">
                <T en={<p>A point p with ‖p‖ ≤ Δ is a global minimizer of the subproblem if and only if there is a λ ≥ 0 such that</p>} ko={<p>‖p‖ ≤ Δ인 점 p가 subproblem의 global minimum일 필요충분조건은 다음을 만족하는 λ ≥ 0이 존재하는 것이다.</p>}/>
                <Equation x="(B + \lambda I)\, p = -g, \qquad \lambda (\Delta - \lVert p \rVert) = 0, \qquad B + \lambda I \succeq 0" terms={[
                    ["\\lambda", t("multiplier of the constraint on the length", "길이 제약의 multiplier")], ["p", t("trust-region step", "trust-region step")], ["B, g", t("matrix and gradient of the model", "모델의 행렬과 gradient")], ["\\Delta", t("radius", "radius")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    <b>Sufficiency.</b> Let p and λ satisfy the conditions. Since <M x="g = -(B + \lambda I)p"/>, expanding the model at any other point w gives
                </p></>} ko={<><p>
                    <b>충분조건.</b> p와 λ가 조건을 만족한다고 하자. <M x="g = -(B + \lambda I)p"/>이므로 임의의 점 w에서 모델을 전개하면 다음과 같다.
                </p></>}/>
                <Equation x="m(w) - m(p) = \tfrac12 (w - p)^\top (B + \lambda I)(w - p) + \tfrac{\lambda}{2} \left( \lVert p \rVert^2 - \lVert w \rVert^2 \right)" terms={[
                    ["w", t("any point of the trust region", "trust region 안의 임의의 점")], ["p, \\lambda", t("step and multiplier of the theorem", "정리의 step과 multiplier")], ["m, B", t("model and its matrix", "모델과 그 행렬")],
                ]}/>
                <T en={<><p>
                    The first term is nonnegative because the matrix is positive semidefinite. The second is zero for λ = 0, and for λ &gt; 0 it equals <M x="\tfrac{\lambda}{2}(\Delta^2 - \lVert w \rVert^2) \ge 0"/>.
                </p><p>
                    <b>Necessity.</b> Let p be a global minimizer. If ‖p‖ &lt; Δ, p is an unconstrained local minimizer of m, so Bp = −g and B ⪰ 0, and λ = 0 satisfies the conditions. If ‖p‖ = Δ, the constraint <M x="\tfrac12(\lVert p \rVert^2 - \Delta^2) \le 0"/> has the
                    nonzero gradient p, so the <Link to={to("/algo/duality")}>KKT conditions</Link> hold: g + Bp + λp = 0 with λ ≥ 0. Then the identity above holds as well. For every w with ‖w‖ = Δ its second term vanishes, hence{" "}
                    <M x="(w - p)^\top (B + \lambda I)(w - p) \ge 0"/>. Every direction d with <M x="d^\top p \ne 0"/> is a multiple of such a difference, because the line p + td meets the sphere in a second point <M x="t = -2 d^\top p / \lVert d \rVert^2"/>. By continuity the inequality
                    holds for the remaining directions, so B + λI ⪰ 0. ∎
                </p></>} ko={<><p>
                    행렬이 positive semidefinite이므로 첫째 항은 음수가 아니다. 둘째 항은 λ = 0이면 0이고, λ &gt; 0이면 <M x="\tfrac{\lambda}{2}(\Delta^2 - \lVert w \rVert^2) \ge 0"/>이다.
                </p><p>
                    <b>필요조건.</b> p가 global minimum이라고 하자. ‖p‖ &lt; Δ이면 p는 제약이 없는 m의 local minimum이므로 Bp = −g이고 B ⪰ 0이며, λ = 0이 조건을 만족한다. ‖p‖ = Δ이면 제약 <M x="\tfrac12(\lVert p \rVert^2 - \Delta^2) \le 0"/>의 gradient p가 0이 아니므로{" "}
                    <Link to={to("/algo/duality")}>KKT condition</Link>이 성립한다. 즉 λ ≥ 0에 대해 g + Bp + λp = 0이다. 따라서 위의 항등식도 성립한다. ‖w‖ = Δ인 모든 w에서 둘째 항이 0이므로{" "}
                    <M x="(w - p)^\top (B + \lambda I)(w - p) \ge 0"/>이다. <M x="d^\top p \ne 0"/>인 방향 d는 모두 이런 차이의 상수배이다. 직선 p + td가 <M x="t = -2 d^\top p / \lVert d \rVert^2"/>에서 구면과 다시 만나기 때문이다. 나머지 방향에서도 연속성에 의해
                    부등식이 성립하므로 B + λI ⪰ 0이다. ∎
                </p></>}/>
            </Proof>
            <T en={<p>
                With <M x="B = J^\top J"/> the equation is that of the Levenberg-Marquardt step. Damping and trust region produce the same family of steps, p(λ) and p(Δ). The trust region chooses the member by its length, which is a quantity that can be interpreted, and computes λ from it. The third condition holds automatically here, since{" "}
                <M x="J^\top J \succeq 0"/>.
            </p>} ko={<p>
                <M x="B = J^\top J"/>이면 이 식은 Levenberg-Marquardt step의 식과 같다. 즉 damping과 trust region은 같은 step의 집합을 λ와 Δ라는 서로 다른 변수로 나타낸다. Trust-region method에서는 해석하기 쉬운 양인 길이로 step을 고르고, 그 길이에 맞는 λ를 계산한다. 여기서는{" "}
                <M x="J^\top J \succeq 0"/>이므로 셋째 조건은 항상 성립한다.
            </p>}/>
            <Example title={t("indefinite B and the hard case", "indefinite인 B와 hard case")}>
                <T en={<p>
                    For Newton&apos;s method B may be indefinite. Let B = diag(−2, 1), g = (0, 1) and Δ = 1. The third condition requires λ ≥ 2. For λ &gt; 2 the equation gives p = (0, −1/(1 + λ)), which is shorter than 1/3, so no λ &gt; 2 satisfies the second condition. For λ = 2 the matrix diag(0, 3) is singular and the equation leaves{" "}
                    <M x="p_1"/> free: p = (<M x="p_1"/>, −1/3). The length 1 requires <M x="p_1 = \pm\sqrt{8}/3 = \pm 0.943"/>, and both points are global minimizers. This situation, in which g is orthogonal to the eigenvectors of the smallest eigenvalue, is called the hard case. It cannot occur with λ &gt; 0 in least-squares
                    problems, because the smallest eigenvalue of <M x="J^\top J"/> is not negative.
                </p>} ko={<p>
                    Newton&apos;s method에서는 B가 indefinite일 수 있다. B = diag(−2, 1), g = (0, 1), Δ = 1이라고 하자. 셋째 조건에서 λ ≥ 2이다. λ &gt; 2이면 p = (0, −1/(1 + λ))의 길이가 1/3보다 작으므로 둘째 조건을 만족하는 λ가 없다. λ = 2이면 행렬 diag(0, 3)이 singular이고{" "}
                    <M x="p_1"/>은 식으로 정해지지 않아 p = (<M x="p_1"/>, −1/3)이 된다. 길이가 1이려면 <M x="p_1 = \pm\sqrt{8}/3 = \pm 0.943"/>이어야 하며, 두 점이 모두 global minimum이다. 이처럼 g가 가장 작은 eigenvalue의 eigenvector와 직교하는 경우를 hard case라고 한다. Least-squares
                    문제에서는 <M x="J^\top J"/>의 가장 작은 eigenvalue가 음수가 아니므로 λ &gt; 0인 hard case가 생기지 않는다.
                </p>}/>
            </Example>

            <h2>{t("Computing the Multiplier", "Multiplier의 계산")}</h2>
            <T en={<p>
                If the Gauss-Newton step is longer than Δ, the multiplier is the root of ‖p(λ)‖ = Δ. With the <Link to={to("/algo/least-squares")}>singular value decomposition</Link> of J the length is an explicit function:
            </p>} ko={<p>
                Gauss-Newton step이 Δ보다 길면 multiplier는 ‖p(λ)‖ = Δ의 근이다. J의 <Link to={to("/algo/least-squares")}>singular value decomposition</Link>을 쓰면 길이를 λ의 함수로 직접 쓸 수 있다.
            </p>}/>
            <Equation x="J = U \Sigma V^\top, \quad \gamma_i = \sigma_i u_i^\top r: \qquad p(\lambda) = -\sum_i \frac{\gamma_i}{\sigma_i^2 + \lambda} v_i, \qquad \lVert p(\lambda) \rVert^2 = \sum_i \frac{\gamma_i^2}{(\sigma_i^2 + \lambda)^2}" terms={[
                ["\\sigma_i, u_i, v_i", t("singular values and vectors of J", "J의 singular value와 singular vector")], ["\\gamma_i", t("new term: component of the gradient Jᵀr along vᵢ", "새로 추가된 항. gradient Jᵀr의 vᵢ 방향 성분")],
                ["r", t("residual at x", "x에서의 residual")], ["\\lambda", t("multiplier", "multiplier")],
            ]}/>
            <T en={<p>
                The length decreases strictly with λ, so the root is unique. Newton&apos;s method applied to ‖p(λ)‖ − Δ converges slowly from λ = 0, because this function is far from linear. Its reciprocal is nearly linear. For a single term, 1/‖p‖ = (σ² + λ)/|γ| is exactly linear. The equation solved is therefore
            </p>} ko={<p>
                길이는 λ에 대해 strictly decreasing이므로 근은 하나뿐이다. ‖p(λ)‖ − Δ는 선형과 거리가 멀어서 여기에 Newton&apos;s method를 적용하면 λ = 0에서 느리게 수렴한다. 역수는 선형에 가깝다. 항이 하나뿐이면 1/‖p‖ = (σ² + λ)/|γ|로 정확히 선형이다. 그래서 다음 방정식을 푼다.
            </p>}/>
            <Equation x="\begin{gathered} \varphi(\lambda) = \frac1\Delta - \frac{1}{\lVert p(\lambda) \rVert} = 0, \\ \lambda^+ = \lambda - \frac{\varphi}{\varphi'} = \lambda + \frac{\lVert p \rVert^2}{\sum_i \gamma_i^2 / (\sigma_i^2 + \lambda)^3} \cdot \frac{\lVert p \rVert - \Delta}{\Delta} \end{gathered}" terms={[
                ["\\varphi", t("new term: function whose root is the multiplier, called the secular equation", "새로 추가된 항. 근이 multiplier인 함수. φ = 0을 secular equation이라고 한다")], ["\\lambda^+", t("next estimate of the multiplier", "multiplier의 다음 추정값")],
                ["\\gamma_i, \\sigma_i", t("gradient components and singular values", "gradient의 성분과 singular value")], ["\\Delta", t("radius", "radius")],
            ]}/>
            <Theorem>
                <T en={<p>
                    φ is convex and strictly decreasing for λ ≥ 0. Started at λ = 0 with ‖p(0)‖ &gt; Δ, Newton&apos;s method produces an increasing sequence that converges to the root and never passes it.
                </p>} ko={<p>
                    λ ≥ 0에서 φ는 convex이고 strictly decreasing이다. ‖p(0)‖ &gt; Δ일 때 λ = 0에서 시작한 Newton&apos;s method는 근을 넘지 않으면서 증가하여 근으로 수렴한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let <M x="u_i = 1/(\sigma_i^2 + \lambda)"/> and <M x="s(\lambda) = \lVert p \rVert^2 = \sum \gamma_i^2 u_i^2"/>. Since <M x="u_i' = -u_i^2"/>, the derivatives are <M x="s' = -2\sum \gamma_i^2 u_i^3"/> and <M x="s'' = 6 \sum \gamma_i^2 u_i^4"/>. The reciprocal length is <M x="s^{-1/2}"/>, with
                </p>} ko={<p>
                    <M x="u_i = 1/(\sigma_i^2 + \lambda)"/>, <M x="s(\lambda) = \lVert p \rVert^2 = \sum \gamma_i^2 u_i^2"/>이라고 하자. <M x="u_i' = -u_i^2"/>이므로 <M x="s' = -2\sum \gamma_i^2 u_i^3"/>, <M x="s'' = 6 \sum \gamma_i^2 u_i^4"/>이다. 길이의 역수는 <M x="s^{-1/2}"/>이고 2차 도함수는 다음과 같다.
                </p>}/>
                <Equation x="\left( s^{-1/2} \right)'' = \tfrac14 s^{-5/2} \left( 3 s'^2 - 2 s s'' \right) = 3 s^{-5/2} \Big[ \big( \textstyle\sum \gamma_i^2 u_i^3 \big)^2 - \sum \gamma_i^2 u_i^2 \sum \gamma_i^2 u_i^4 \Big] \le 0" terms={[
                    ["s", t("squared length of the step", "step 길이의 제곱")], ["u_i", t("abbreviation 1/(σᵢ² + λ)", "1/(σᵢ² + λ)를 줄여 쓴 것")], ["\\gamma_i", t("component of the gradient", "gradient의 성분")],
                ]}/>
                <T en={<p>
                    The bracket is not positive by the Cauchy-Schwarz inequality for the vectors <M x="(\gamma_i u_i)"/> and <M x="(\gamma_i u_i^2)"/>. So 1/‖p‖ is concave and φ is convex. It decreases because 1/‖p‖ increases. A tangent of a convex function lies below it, hence φ ≥ 0 at every Newton
                    iterate, which places the iterate to the left of the root. As long as φ &gt; 0 the step −φ/φ′ is positive. The sequence is increasing and bounded by the root, so it converges, and its limit satisfies φ = 0. ∎
                </p>} ko={<p>
                    두 벡터 <M x="(\gamma_i u_i)"/>와 <M x="(\gamma_i u_i^2)"/>에 Cauchy-Schwarz inequality를 적용하면 대괄호 안은 양수가 아니다. 따라서 1/‖p‖는 concave이고 φ는 convex이다. 1/‖p‖가 증가하므로 φ는 감소한다. Convex function의 접선은 함수보다 위에 있지
                    않으므로 Newton iterate에서 항상 φ ≥ 0이고, iterate는 근의 왼쪽에 있다. φ &gt; 0인 동안 step −φ/φ′은 양수이다. 수열은 증가하면서 근을 넘지 않으므로 수렴하고, 극한에서 φ = 0이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("J = diag(2, 1), r = (−4, −2), Δ = 1", "J = diag(2, 1), r = (−4, −2), Δ = 1")}>
                <T en={<p>
                    The gradient is <M x="J^\top r = (-8, -2)"/>, and p(λ) = (8/(4 + λ), 2/(1 + λ)). The Gauss-Newton step (2, 2) has the length 2.828. In the first step the sum is <M x="64/4^3 + 4/1^3 = 5"/>, so λ = 8 · 1.828/5 = 2.925. The step also turns: the ratio of its components changes from 1 to 2.6, towards the ratio 4 of the
                    negative gradient.
                </p>} ko={<p>
                    Gradient는 <M x="J^\top r = (-8, -2)"/>이고 p(λ) = (8/(4 + λ), 2/(1 + λ))이다. Gauss-Newton step (2, 2)의 길이는 2.828이다. 첫 반복에서 분모의 합은 <M x="64/4^3 + 4/1^3 = 5"/>이므로 λ = 8 · 1.828/5 = 2.925이다. Step의 방향도 달라진다. 두 성분의 비는 1에서 2.6으로 바뀌어
                    negative gradient의 비 4에 가까워진다.
                </p>}/>
                <table>
                    <caption>{t("Table 1. Newton's method for the multiplier", "표 1. Multiplier를 구하는 Newton's method")}</caption>
                    <thead><tr><th>{t("iteration", "반복")}</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead>
                    <tbody>
                        <tr><th>λ</th><td>0</td><td>2.9255</td><td>4.5423</td><td>4.5713</td></tr>
                        <tr><th>p₁</th><td>2</td><td>1.1552</td><td>0.9365</td><td>0.9333</td></tr>
                        <tr><th>p₂</th><td>2</td><td>0.5095</td><td>0.3609</td><td>0.3590</td></tr>
                        <tr><th>‖p‖</th><td>2.8284</td><td>1.2625</td><td>1.0036</td><td>1.0000006</td></tr>
                    </tbody>
                </table>
            </Example>
            <T en={<p>
                The radius is adapted by comparing the actual decrease of the cost with the decrease that the model predicts:
            </p>} ko={<p>
                Radius는 비용의 실제 감소량과 모델이 예측한 감소량을 비교해서 조정한다.
            </p>}/>
            <Equation x="\rho = \frac{f(x) - f(x + p)}{m(0) - m(p)}, \qquad m(0) - m(p) = \tfrac12 \lVert Jp \rVert^2 + \lambda \lVert p \rVert^2" terms={[
                ["\\rho", t("new term: ratio of actual to predicted decrease", "새로 추가된 항. 예측한 감소량에 대한 실제 감소량의 비")], ["m", t("model with B = JᵀJ", "B = JᵀJ인 모델")], ["p, \\lambda", t("trust-region step and its multiplier", "trust-region step과 multiplier")],
                ["J", t("scaled Jacobian", "scaling한 Jacobian")],
            ]}/>
            <T en={<p>
                The second formula follows from <M x="J^\top r = -(J^\top J + \lambda I)p"/> and shows that the denominator is positive. The step is accepted if ρ &gt; 10⁻⁴. The radius becomes ‖p‖/4 if ρ &lt; 1/4, and it is doubled if ρ &gt; 3/4 and the step reached the boundary. Every trial costs one evaluation of r. A rejected step
                needs no new Jacobian, and with the decomposition of J at hand the new multiplier costs O(n) per Newton step.
            </p>} ko={<p>
                둘째 식은 <M x="J^\top r = -(J^\top J + \lambda I)p"/>에서 나오며, 분모가 양수임을 보여 준다. ρ &gt; 10⁻⁴이면 step을 받아들인다. ρ &lt; 1/4이면 radius를 ‖p‖/4로 줄이고, ρ &gt; 3/4이면서 step이 경계에 닿았으면 두 배로 늘린다. 한 번 시도할 때마다 r을 한 번 계산한다.
                Step이 거부되면 Jacobian을 다시 계산하지 않으며, J의 분해를 저장해 두면 새 multiplier는 Newton step마다 O(n)으로 구할 수 있다.
            </p>}/>

            <h2>{t("Local Convergence and the Size of the Residual", "Local convergence와 residual의 크기")}</h2>
            <Theorem>
                <T en={<p>
                    Let x* be a stationary point of f at which J has rank n, and let r be twice continuously differentiable with Lipschitz continuous second derivatives. For x close to x* the Gauss-Newton step satisfies
                </p>} ko={<p>
                    x*가 f의 stationary point이고 그곳에서 J의 rank가 n이며, r의 2차 도함수가 Lipschitz continuous라고 하자. x*에 가까운 x에서 Gauss-Newton step은 다음을 만족한다.
                </p>}/>
                <Equation x="x^+ - x^\star = -(J_\star^\top J_\star)^{-1} S_\star \, (x - x^\star) + O\!\left( \lVert x - x^\star \rVert^2 \right)" terms={[
                    ["x^\\star", t("stationary point", "stationary point")], ["J_\\star", t("Jacobian at x*", "x*에서의 Jacobian")], ["S_\\star", t("second-order part Σ rᵢ∇²rᵢ of the Hessian at x*", "x*에서 Hessian의 Σ rᵢ∇²rᵢ 부분")], ["x^+", t("next iterate", "다음 iterate")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let e = x − x*. Since the gradient vanishes at x*, <M x="\nabla f(x) = (J_\star^\top J_\star + S_\star) e + O(\lVert e \rVert^2)"/>. The matrix <M x="J^\top J"/> is continuously differentiable in x and invertible near x*, so{" "}
                    <M x="(J^\top J)^{-1} = (J_\star^\top J_\star)^{-1} + O(\lVert e \rVert)"/>. Hence <M x="x^+ - x^\star = e - (J^\top J)^{-1} \nabla f(x) = e - (J_\star^\top J_\star)^{-1} (J_\star^\top J_\star + S_\star) e + O(\lVert e \rVert^2)"/>, and the two terms e cancel. ∎
                </p>} ko={<p>
                    e = x − x*라고 하자. x*에서 gradient가 0이므로 <M x="\nabla f(x) = (J_\star^\top J_\star + S_\star) e + O(\lVert e \rVert^2)"/>이다. <M x="J^\top J"/>는 x에 대해 연속적으로 미분 가능하고 x* 근처에서 역행렬을 가지므로{" "}
                    <M x="(J^\top J)^{-1} = (J_\star^\top J_\star)^{-1} + O(\lVert e \rVert)"/>이다. 따라서 <M x="x^+ - x^\star = e - (J^\top J)^{-1} \nabla f(x) = e - (J_\star^\top J_\star)^{-1} (J_\star^\top J_\star + S_\star) e + O(\lVert e \rVert^2)"/>이고 e끼리 상쇄된다. ∎
                </p>}/>
            </Proof>
            <T en={<ul>
                <li><b>Zero residual.</b> If r(x*) = 0, then <M x="S_\star = 0"/> and the convergence is quadratic, as for Newton&apos;s method.</li>
                <li><b>Small residual.</b> If the spectral radius of <M x="(J_\star^\top J_\star)^{-1} S_\star"/> is below 1, the convergence is linear with this factor.</li>
                <li><b>Large residual.</b> If the spectral radius exceeds 1, the iteration moves away from x*, even if x* is a minimizer.</li>
            </ul>} ko={<ul>
                <li><b>Zero residual.</b> r(x*) = 0이면 <M x="S_\star = 0"/>이고 Newton&apos;s method처럼 quadratic convergence를 보인다.</li>
                <li><b>Small residual.</b> <M x="(J_\star^\top J_\star)^{-1} S_\star"/>의 spectral radius가 1보다 작으면 그 비율로 linear convergence를 보인다.</li>
                <li><b>Large residual.</b> Spectral radius가 1보다 크면 x*가 minimum이어도 iterate가 x*에서 멀어진다.</li>
            </ul>}/>
            <T en={<p>
                Near a minimizer the damped methods accept almost undamped steps, so in the second case they converge at the same linear rate. In the third case the full step increases f, the ratio ρ becomes small and the radius shrinks until the step decreases f. The methods still converge to stationary points, but slowly.
            </p>} ko={<p>
                Minimum 근처에서는 λ가 거의 0이 되므로, 둘째 경우에는 Levenberg-Marquardt와 trust-region method도 같은 비율로 linear convergence를 보인다. 셋째 경우에는 step 전체를 쓰면 f가 커지고 ρ가 작아지므로, f가 줄어들 때까지 radius가 작아진다. 이때도 stationary point로 수렴하지만 느리다.
            </p>}/>
            <Example title="r(x) = (x + 1, βx² + x − 1)">
                <T en={<p>
                    At x = 0 the residual is (1, −1), J = (1, 1)ᵀ and ∇f = 0. Here <M x="J^\top J = 2"/> and <M x="S = -1 \cdot 2\beta"/>, so <M x="f'' = 2 - 2\beta"/> and the theorem predicts <M x="e^+ \approx \beta e"/>. For β = −2 the point is a strict minimizer with f″ = 6, but the Gauss-Newton error doubles in every
                    iteration and changes its sign.
                </p>} ko={<p>
                    x = 0에서 residual은 (1, −1), J = (1, 1)ᵀ, ∇f = 0이다. <M x="J^\top J = 2"/>, <M x="S = -1 \cdot 2\beta"/>이므로 <M x="f'' = 2 - 2\beta"/>이고, 정리에 따르면 <M x="e^+ \approx \beta e"/>이다. β = −2이면 f″ = 6이므로 x = 0은 strict minimum이지만, Gauss-Newton의 오차는 iteration마다
                    부호가 바뀌면서 두 배가 된다.
                </p>}/>
                <table>
                    <caption>{t("Table 2. Steps until |x| < 10⁻⁶ from the start x = 0.1 (first radius 0.3 ‖Dx‖)", "표 2. x = 0.1에서 시작해 |x| < 10⁻⁶이 될 때까지의 시도 횟수(첫 radius는 0.3 ‖Dx‖)")}</caption>
                    <thead><tr><th>β</th><th>{t("measured e⁺/e at 10⁻⁴", "10⁻⁴에서 잰 e⁺/e")}</th><th>Gauss-Newton</th><th>Levenberg-Marquardt</th><th>trust region</th></tr></thead>
                    <tbody>
                        <tr><td>0</td><td>0.000</td><td>1</td><td>2</td><td>3</td></tr><tr><td>0.25</td><td>0.250</td><td>9</td><td>9</td><td>10</td></tr>
                        <tr><td>0.5</td><td>0.500</td><td>17</td><td>17</td><td>17</td></tr><tr><td>0.9</td><td>0.900</td><td>102</td><td>102</td><td>102</td></tr>
                        <tr><td>−2</td><td>−2.001</td><td>{t("not reached", "도달하지 못함")}</td><td>28</td><td>16</td></tr>
                    </tbody>
                </table>
            </Example>

            <Algorithm code={`def trust_region(r, J, x, radius):
    D = norms of the columns of J(x)                 # 1
    repeat:
        if |D^-1 J' r| < tolerance * max(1, |r|): return x      # 2
        U, S, V = svd(J D^-1)
        p, lam = step of length <= radius            # 3
        ratio = (f(x) - f(x + D^-1 p)) / (|J D^-1 p|^2 / 2 + lam |p|^2)
        if not ratio >= 1/4: radius = |p| / 4        # 4
        elif ratio > 3/4 and |p| = radius: radius = 2 radius
        if ratio > 1e-4:
            x = x + D^-1 p
            D = max(D, norms of the columns of J(x))`} steps={[
                {en: "The first radius is a multiple of ‖Dx‖, by default 1, so the first step can change the variables by about their own size.", ko: "첫 radius는 ‖Dx‖의 상수배이며 기본값은 1배이다. 첫 step에서 변수를 자기 크기 정도까지 바꿀 수 있다는 뜻이다."},
                {en: "The test is relative to ‖r‖, because rounding errors in Jᵀr grow with the residual.", ko: "Jᵀr의 반올림 오차는 residual에 비례하므로 ‖r‖에 대한 상대적인 크기로 판정한다."},
                {en: "If the Gauss-Newton step fits into the region, it is used with λ = 0. Otherwise three or four Newton steps on φ give λ. Singular values below 10⁻¹²σ₁ are omitted, which yields the shortest step if J is rank deficient.", ko: "Gauss-Newton step이 영역 안에 있으면 λ = 0으로 그대로 쓴다. 그렇지 않으면 φ에 Newton step을 서너 번 적용해 λ를 구한다. 10⁻¹²σ₁보다 작은 singular value는 제외하므로, J의 rank가 부족하면 가장 짧은 step을 얻는다."},
                {en: "The comparison is written so that NaN counts as a failed step. A trial point outside the domain of r therefore only shrinks the radius.", ko: "비교 결과가 NaN이면 실패한 step으로 처리되도록 조건을 쓴다. 따라서 시도한 점이 r의 정의역 밖이면 radius만 줄어든다."},
            ]}/>
            <T en={<p>
                The cost of an iteration is one Jacobian and one factorization of an m × n matrix, O(mn²). For sparse problems with many variables the decomposition is replaced by a sparse Cholesky or QR factorization of the damped system for each λ, and two or three values of λ are sufficient, since the
                length need not match Δ exactly.
            </p>} ko={<p>
                Iteration마다 Jacobian을 한 번 계산하고 m × n 행렬을 한 번 분해하며, 분해에는 O(mn²)이 든다. 변수가 많고 sparse한 문제에서는 SVD 대신 λ마다 damping한 연립 방정식을 sparse Cholesky나 QR로 분해한다. 길이가 Δ와 정확히 같을 필요는 없으므로 λ를 두세 번만 계산하면 충분하다.
            </p>}/>

            <h2>{t("Demo", "데모")}</h2>
            <T en={<p>
                The masses and the pole length of a cart-pole are identified from a recorded motion. The record is simulated: the pole is released at rest, 1.2 rad from the hanging position, a known force A sin(4t) acts on the cart for 2 s, and the position and the angle are sampled every 0.04 s with Gaussian noise of 5 mm
                and 0.01 rad. The unknowns are x = (M, m, L). For a trial x the model is integrated from the same start, and the residual contains the 100 differences divided by the standard deviations. Nonpositive parameters are outside the domain.
            </p>} ko={<p>
                기록한 움직임에서 cart-pole의 두 질량과 막대 길이를 추정한다. 기록은 simulation으로 만들었다. 매달린 위치에서 1.2 rad 떨어진 곳에서 막대를 정지 상태로 놓고, 카트에 알려진 힘 A sin(4t)를 2 s 동안 가하며, 위치와 각도를 0.04 s마다 표준편차가 5 mm와 0.01 rad인 Gaussian noise와 함께
                측정한다. 미지수는 x = (M, m, L)이다. 시도할 x가 정해지면 같은 초기 상태에서 모델을 적분하고, 차이 100개를 표준편차로 나눈 것을 residual로 한다. 양수가 아닌 parameter는 정의역 밖으로 처리한다.
            </p>}/>
            <DemoBoundary><FitLab/></DemoBoundary>
            <T en={<p>
                From the default start (1.5, 0.5, 1) the first Gauss-Newton step leaves the domain, while the other two methods converge to (0.998, 0.203, 0.600). The final cost is 47.8. This is consistent with the noise model, in which 2f has the mean 100 − 3 = 97. If the force amplitude is set to zero, dividing
                the equations of motion by M + m shows that only the ratio m/M and the length L act on the motion. J then has rank 2: its singular values at the true parameters, scaled by these, are 1.4 × 10³, 1.9 × 10² and 1.9 × 10⁻⁸. The methods find L = 0.600 m and the ratio 0.203, but the masses themselves
                depend on the start.
            </p>} ko={<p>
                기본 초깃값 (1.5, 0.5, 1)에서 Gauss-Newton은 첫 step에 정의역을 벗어나고, 나머지 두 방법은 (0.998, 0.203, 0.600)으로 수렴한다. 이때 비용은 47.8이다. Noise model에서 2f의 평균은 100 − 3 = 97이므로 이 값은 noise의 크기와 맞는다. 힘의 진폭을 0으로 두고 운동 방정식을 M + m으로 나누면,
                움직임에 영향을 주는 것은 비 m/M과 길이 L뿐이다. 따라서 J의 rank는 2가 된다. 참값에서 parameter의 크기로 scaling한 J의 singular value는 1.4 × 10³, 1.9 × 10², 1.9 × 10⁻⁸이다. 이때도 L = 0.600 m와 비 0.203은 구할 수 있지만 두 질량의 값은 초깃값에 따라 달라진다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 3. Twelve starts M ∈ {0.5, 1.5, 3}, m ∈ {0.1, 0.5}, L ∈ {0.4, 0.9}, force amplitude 4 N, noise 1, at most 100 trials", "표 3. 초깃값 12개 M ∈ {0.5, 1.5, 3}, m ∈ {0.1, 0.5}, L ∈ {0.4, 0.9}. 힘의 진폭 4 N, noise 1, 최대 100번 시도")}</caption>
                <thead><tr><th>{t("method", "방법")}</th><th>{t("reach the best fit", "최적의 fit에 도달")}</th><th>{t("trials: median, largest", "시도 횟수: 중앙값, 최댓값")}</th><th>{t("other runs", "나머지")}</th></tr></thead>
                <tbody>
                    <tr><th>Gauss-Newton</th><td>6</td><td>6, 7</td><td>{t("6 leave the domain", "6개는 정의역을 벗어남")}</td></tr>
                    <tr><th>Levenberg-Marquardt</th><td>9</td><td>6, 9</td><td>{t("3 not converged, m → 0", "3개는 수렴하지 않음, m → 0")}</td></tr>
                    <tr><th>trust region</th><td>9</td><td>6, 9</td><td>{t("3 stop without further decrease, m → 0", "3개는 더 줄지 않고 멈춤, m → 0")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Damping removes the failures that are caused by long steps. It does not make the problem convex: three starts lead to a boundary point with m → 0 and a cost above 3 × 10⁵. Where Gauss-Newton converges, the damped methods need about as many trials.
            </p>} ko={<p>
                Step을 제한하면 긴 step 때문에 생기는 실패는 없어진다. 그러나 문제가 convex로 바뀌는 것은 아니어서, 초깃값 3개에서는 비용이 3 × 10⁵보다 큰 채로 m → 0인 경계로 간다. Gauss-Newton이 수렴하는 초깃값에서는 세 방법의 시도 횟수가 비슷하다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Fit from the start (1.2, 0.3, 0.7) for different records of 2 s", "표 4. 초깃값 (1.2, 0.3, 0.7)에서 2 s 동안의 기록에 맞춘 결과")}</caption>
                <thead><tr><th>{t("record", "기록")}</th><th>M, m (kg), L (m)</th><th>½‖r‖²</th><th>{t("trials: Gauss-Newton, trust region", "시도 횟수: Gauss-Newton, trust region")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("no noise", "noise 없음")}</th><td>1.000, 0.200, 0.600</td><td>0.0</td><td>5, 5</td></tr>
                    <tr><th>noise</th><td>0.998, 0.203, 0.600</td><td>47.8</td><td>5, 5</td></tr>
                    <tr><th>{t("noise and drag 0.5 N s/m", "noise와 drag 0.5 N s/m")}</th><td>1.275, 0.408, 0.627</td><td>6709</td><td>10, 10</td></tr>
                    <tr><th>{t("noise, no force", "noise, 힘 없음")}</th><td>312, 63.1, 0.600</td><td>48.5</td><td>{t("not converged, 19", "수렴하지 않음, 19")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In the third row the plant has a drag on the cart that the model lacks. The residual at the solution is then large, the number of iterations doubles, and the masses absorb the missing force: m is wrong by a factor of two although the iteration has converged. The cost of 6709 instead of about 49 shows that the model does
                not explain the data.
            </p>} ko={<p>
                셋째 행의 plant에는 모델에 없는 drag가 카트에 작용한다. 해에서의 residual이 커져 시도 횟수가 두 배로 늘고, 빠진 힘의 효과가 질량에 반영된다. Iteration은 수렴했지만 m은 참값의 두 배이다. 비용이 약 49가 아니라 6709라는 점에서 모델이 데이터를 설명하지 못한다는 것을 알 수 있다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Local minima.</b> All methods find stationary points that depend on the start. For motions over a longer time the cost has more local minima, because small parameter errors shift the phase of the oscillation.</li>
                <li><b>Large residuals.</b> When S is not negligible, a method with second derivatives or a quasi-Newton estimate of S converges faster. Outliers are a frequent cause of large residuals and are handled with a <Link to={to("/algo/least-squares")}>robust penalty</Link>.</li>
                <li><b>Constraints.</b> Bounds and equations between the unknowns are not part of the method. They lead to <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian methods</Link> and <Link to={to("/algo/sqp")}>sequential quadratic programming</Link>.</li>
                <li><b>Rotations.</b> The update x + p assumes a vector space. For poses the step is computed in a tangent space and applied to the manifold, as derived on the page <a href={`${SLAM}/algo/nonlinear_least_squares`}>Nonlinear Least Squares</a> of the SLAM site.</li>
            </ul>} ko={<ul>
                <li><b>Local minimum.</b> 어느 방법이든 초깃값에 따라 다른 stationary point로 수렴할 수 있다. 움직임이 길면 parameter의 작은 오차로도 진동의 위상이 어긋나므로 local minimum이 많아진다.</li>
                <li><b>큰 residual.</b> S를 무시할 수 없으면 2차 미분을 쓰는 방법이나 S를 quasi-Newton으로 추정하는 방법이 더 빨리 수렴한다. 큰 residual은 outlier 때문에 생기는 경우가 많으며, 이때는 <Link to={to("/algo/least-squares")}>robust penalty</Link>를 쓴다.</li>
                <li><b>제약.</b> 미지수의 범위나 미지수 사이의 등식은 이 방법으로 다루지 못한다. 제약이 있으면 <Link to={to("/algo/augmented-lagrangian")}>augmented Lagrangian method</Link>나 <Link to={to("/algo/sqp")}>sequential quadratic programming</Link>을 쓴다.</li>
                <li><b>회전.</b> x + p라는 update는 벡터 공간을 가정한다. Pose에서는 tangent space에서 step을 계산해 manifold에 적용한다. 유도는 SLAM 사이트의 <a href={`${SLAM}/algo/nonlinear_least_squares`}>Nonlinear Least Squares</a> 페이지에 있다.</li>
            </ul>}/>

            <h2>{t("Implementation", "구현")}</h2>
            <Source files={[
                {path: "python/copt/convex/nonlinear.py", code: python}, {path: "python/copt/control/identify.py", code: identify}, {path: "document/src/engine/leastSquares.ts", code: typescript},
            ]}/>
            <References works={["levenberg", "marquardt", "more", "region", "nocedal", "bell", "gauss"]}/>
        </>
    )
}

export default NonlinearLeastSquares
