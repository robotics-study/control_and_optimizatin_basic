import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import RegressionLab from "../views/RegressionLab"
import python from "../../../python/copt/convex/regression.py?raw"
import typescript from "../engine/regression.ts?raw"

const LeastSquares = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Parameters of a robot are usually obtained from more measurements than there are unknowns. The equations then contradict each other, and an estimate minimises a
                function of the residuals. The <Link to={to("/algo/convex-problems")}>previous page</Link> classified such problems as QPs or LPs. This page treats the sum of squares,
                which has a solution in closed form, and answers three questions: how the solution is computed accurately, how uncertain it is, and what to change when the data determine
                it poorly or contain outliers.
            </p>} ko={<p>
                로봇의 parameter는 대개 미지수보다 많은 측정값으로 구한다. 이때 방정식을 모두 만족하는 해는 없으므로 residual의 함수를 최소화하는 값을 추정값으로 삼는다.{" "}
                <Link to={to("/algo/convex-problems")}>앞 페이지</Link>에서는 이런 문제를 QP와 LP로 분류했다. 이 페이지에서는 해를 closed form으로 쓸 수 있는 제곱합을 다룬다. 해를 정확하게
                계산하는 방법, 추정값의 불확실성, 데이터가 parameter를 잘 결정하지 못하거나 outlier를 포함할 때의 대처를 차례로 설명한다.
            </p>}/>

            <h2>{t("The Problem", "문제")}</h2>
            <T en={<p>
                Given are a matrix A with one row per measurement and one column per parameter, and the vector y of measured values. Sought is the parameter vector x for which Ax is
                closest to y.
            </p>} ko={<p>
                측정마다 행이 하나, parameter마다 열이 하나인 행렬 A와 측정값 벡터 y가 주어진다. Ax가 y에 가장 가까워지는 parameter 벡터 x를 구한다.
            </p>}/>
            <Equation x="\min_x \; \lVert A x - y \rVert_2^2 = \sum_{i=1}^m r_i^2, \qquad r = Ax - y" terms={[
                ["x", t("unknown parameters, n of them", "미지 parameter. n개이다")], ["y", t("measured values, m of them", "측정값. m개이다")],
                ["A", t("new term: matrix of regressors, m × n, known without error", "새로 추가된 항. regressor의 행렬. m × n이고 오차 없이 안다고 가정한다")],
                ["r_i", t("new term: residual of measurement i", "새로 추가된 항. i번째 측정의 residual")],
            ]}/>
            <T en={<p>
                The running example is the friction of a robot joint. A motor turns a pendulum at a constant speed ω &gt; 0. The torque averaged over whole turns contains no gravity
                contribution, because the integral of sin θ over a turn is zero, and no inertial contribution, because the speed is constant. What remains is Coulomb friction c and
                viscous friction bω:
            </p>} ko={<p>
                로봇 관절의 마찰을 예로 든다. 모터가 pendulum을 일정한 속도 ω &gt; 0으로 돌린다. sin θ를 한 바퀴에 걸쳐 적분하면 0이므로, 정수 바퀴에 걸쳐 평균한 torque에는 중력의 영향이 남지 않는다.
                속도가 일정하므로 관성의 영향도 없다. 남는 것은 Coulomb friction c와 viscous friction bω이다.
            </p>}/>
            <Equation x="\tau_i = c + b \, \omega_i + \varepsilon_i, \qquad A = \begin{bmatrix} 1 & \omega_1 \\ \vdots & \vdots \\ 1 & \omega_m \end{bmatrix}, \quad x = \begin{bmatrix} c \\ b \end{bmatrix}" terms={[
                ["\\tau_i", t("measured mean torque of experiment i, the entry yᵢ", "i번째 실험에서 측정한 평균 torque. yᵢ에 해당한다")], ["\\omega_i", t("speed of experiment i", "i번째 실험의 속도")],
                ["c, b", t("Coulomb friction (N·m) and viscous friction (N·m·s/rad)", "Coulomb friction(N·m)과 viscous friction(N·m·s/rad)")],
                ["\\varepsilon_i", t("new term: measurement error", "새로 추가된 항. 측정 오차")],
            ]}/>
            <T en={<p>
                The regressors may be nonlinear functions of physical quantities such as the speed. The method only requires that the model is linear in x.
            </p>} ko={<p>
                Regressor는 속도 같은 물리량의 비선형 함수여도 된다. 이 방법에 필요한 것은 모델이 x에 대해 선형이라는 조건뿐이다.
            </p>}/>

            <h2>{t("Normal Equations and Projection", "Normal equation과 projection")}</h2>
            <Theorem title={t("projection theorem", "projection theorem")}>
                <T en={<p>
                    x minimises <M x="\lVert Ax - y \rVert_2"/> if and only if its residual is orthogonal to every column of A. A minimiser always exists, the vector Ax is the same for all
                    minimisers, and x is unique exactly when the columns of A are linearly independent.
                </p>} ko={<p>
                    x가 <M x="\lVert Ax - y \rVert_2"/>를 최소화할 필요충분조건은 residual이 A의 모든 열과 직교하는 것이다. 최소점은 항상 존재하고 Ax는 모든 최소점에서 같다. x가 유일할 필요충분조건은 A의 열이 선형
                    독립인 것이다.
                </p>}/>
                <Equation x="A^\top (A x - y) = 0 \quad \Longleftrightarrow \quad A^\top A \, x = A^\top y" terms={[
                    ["A^\\top A", t("n × n matrix of inner products of the columns, positive semidefinite", "열끼리의 내적으로 이루어진 n × n 행렬. Positive semidefinite이다")],
                    ["A^\\top y", t("inner products of the columns with the measurements", "각 열과 측정값의 내적")], ["x", t("least-squares solution", "least-squares solution")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    Let x satisfy the equation and let z be any vector. Then <M x="Az - y = (Ax - y) + A(z - x)"/>, and the inner product of the two parts is{" "}
                    <M x="(z-x)^\top A^\top (Ax - y) = 0"/>. Hence <M x="\lVert Az - y \rVert^2 = \lVert Ax - y \rVert^2 + \lVert A(z-x) \rVert^2"/>. No z is better, and z is equally good only if
                    Az = Ax. If the columns are independent, this implies z = x. Otherwise any vector of the null space can be added to x.
                </p><p>
                    Conversely, if <M x="g = A^\top(Ax - y) \ne 0"/>, then <M x="\lVert A(x - sg) - y \rVert^2 = \lVert Ax - y \rVert^2 - 2s \lVert g \rVert^2 + s^2 \lVert Ag \rVert^2"/> is smaller than at s = 0
                    for small s &gt; 0, so x is no minimiser. A minimiser exists because the range of A is a closed convex set, onto which every point has a{" "}
                    <Link to={to("/algo/convex-sets")}>projection</Link>. ∎
                </p></>} ko={<><p>
                    x가 식을 만족하고 z가 임의의 벡터라고 하자. <M x="Az - y = (Ax - y) + A(z - x)"/>이고 두 부분의 내적은 <M x="(z-x)^\top A^\top (Ax - y) = 0"/>이다. 따라서{" "}
                    <M x="\lVert Az - y \rVert^2 = \lVert Ax - y \rVert^2 + \lVert A(z-x) \rVert^2"/>이다. 더 좋은 z는 없고, Az = Ax일 때만 값이 같다. 열이 독립이면 z = x이다. 독립이 아니면 x에 null space의
                    벡터를 더해도 값이 같다.
                </p><p>
                    반대로 <M x="g = A^\top(Ax - y) \ne 0"/>이면 <M x="\lVert A(x - sg) - y \rVert^2 = \lVert Ax - y \rVert^2 - 2s \lVert g \rVert^2 + s^2 \lVert Ag \rVert^2"/>은 작은 s &gt; 0에서 s = 0일 때보다 작으므로
                    x는 최소점이 아니다. A의 range는 닫힌 convex set이므로 모든 점의 <Link to={to("/algo/convex-sets")}>projection</Link>이 존재하고, 따라서 최소점이 존재한다. ∎
                </p></>}/>
            </Proof>
            <T en={<p>
                Geometrically, Ax is the orthogonal projection of y onto the subspace spanned by the columns. The equation is also the optimality condition of the QP with{" "}
                <M x="P = 2A^\top A"/>, whose gradient is <M x="2A^\top(Ax - y)"/>.
            </p>} ko={<p>
                기하학적으로 Ax는 열이 생성하는 부분공간에 y를 orthogonal projection한 점이다. 같은 식은 <M x="P = 2A^\top A"/>인 QP의 optimality condition이기도 하다. 이 QP의 gradient는{" "}
                <M x="2A^\top(Ax - y)"/>이다.
            </p>}/>
            <Example title={t("three experiments", "실험 세 번")}>
                <T en={<p>
                    At the speeds 1, 2 and 3 rad/s the torques 0.7, 0.8 and 1.2 N·m are measured. The products are
                </p>} ko={<p>
                    속도 1, 2, 3 rad/s에서 torque 0.7, 0.8, 1.2 N·m를 측정했다. 필요한 곱은 다음과 같다.
                </p>}/>
                <Equation x="\begin{gathered} A^\top A = \begin{bmatrix} 3 & 6 \\ 6 & 14 \end{bmatrix}, \quad A^\top y = \begin{bmatrix} 2.7 \\ 5.9 \end{bmatrix}, \quad \det = 6, \\ c = \frac{14 \cdot 2.7 - 6 \cdot 5.9}{6} = 0.4, \qquad b = \frac{3 \cdot 5.9 - 6 \cdot 2.7}{6} = 0.25 \end{gathered}" terms={[
                    ["A^\\top A", t("number of measurements, sum of the speeds, and sum of their squares", "측정 횟수, 속도의 합, 속도 제곱의 합")], ["A^\\top y", t("sum of the torques, and sum of speed times torque", "torque의 합, 속도와 torque를 곱한 값의 합")],
                    ["\\det", t("determinant of AᵀA", "AᵀA의 determinant")], ["c, b", t("estimated friction", "추정한 마찰")],
                ]}/>
                <T en={<p>
                    The residuals are −0.05, 0.1 and −0.05. Their sum is zero, and so is their inner product with the speeds, −0.05 + 0.2 − 0.15, as the theorem requires. The sum of squares
                    is 0.015.
                </p>} ko={<p>
                    Residual은 −0.05, 0.1, −0.05이다. 합이 0이고, 속도와의 내적 −0.05 + 0.2 − 0.15도 0이므로 정리의 조건을 만족한다. 제곱합은 0.015이다.
                </p>}/>
            </Example>

            <h2>{t("Solution by QR Factorisation", "QR factorization으로 푸는 방법")}</h2>
            <T en={<p>
                Solving the normal equations is cheap but loses accuracy, as shown below. An orthogonal transformation avoids forming <M x="A^\top A"/> (Golub, 1965). It uses{" "}
                <M x="\lVert Q^\top v \rVert = \lVert v \rVert"/> for an orthogonal matrix Q, so the problem can be rotated without changing its solution.
            </p>} ko={<p>
                Normal equation을 그대로 풀면 계산량은 적지만 아래에서 보이듯 정확도가 떨어진다. Orthogonal transformation을 쓰면 <M x="A^\top A"/>를 만들지 않아도 된다(Golub, 1965). Orthogonal matrix Q에 대해{" "}
                <M x="\lVert Q^\top v \rVert = \lVert v \rVert"/>이므로, 문제에 <M x="Q^\top"/>를 곱해도 해가 바뀌지 않는다.
            </p>}/>
            <Equation x="A = Q \begin{bmatrix} R \\ 0 \end{bmatrix}, \quad Q^\top y = \begin{bmatrix} d_1 \\ d_2 \end{bmatrix} \;\Rightarrow\; \lVert Ax - y \rVert^2 = \lVert Rx - d_1 \rVert^2 + \lVert d_2 \rVert^2" terms={[
                ["Q", t("new term: orthogonal m × m matrix, QᵀQ = I", "새로 추가된 항. Orthogonal m × m 행렬. QᵀQ = I")], ["R", t("new term: upper triangular n × n matrix", "새로 추가된 항. Upper triangular n × n 행렬")],
                ["d_1, d_2", t("first n and last m − n entries of Qᵀy", "Qᵀy의 앞 n개 성분과 뒤 m − n개 성분")],
            ]}/>
            <T en={<p>
                Only the first term depends on x, and it vanishes for <M x="Rx = d_1"/>, which back substitution solves. The remaining <M x="\lVert d_2 \rVert^2"/> is the minimum. The matrix Q is a product of
                Householder reflections <M x="H = I - 2vv^\top"/> with a unit vector v. H is symmetric and <M x="H^2 = I - 4vv^\top + 4v(v^\top v)v^\top = I"/>, hence orthogonal. The choice{" "}
                <M x="v \propto a + \operatorname{sign}(a_1) \lVert a \rVert e_1"/> maps a column a to a multiple of the first unit vector and so creates the zeros below the diagonal.
            </p>} ko={<p>
                첫째 항만 x에 따라 달라지고, <M x="Rx = d_1"/>이면 0이 된다. 이 식은 back substitution으로 푼다. 남은 <M x="\lVert d_2 \rVert^2"/>이 최솟값이다. Q는 단위 벡터 v로 만드는 Householder reflection{" "}
                <M x="H = I - 2vv^\top"/>를 여러 번 곱한 것이다. H는 대칭이고 <M x="H^2 = I - 4vv^\top + 4v(v^\top v)v^\top = I"/>이므로 orthogonal이다.{" "}
                <M x="v \propto a + \operatorname{sign}(a_1) \lVert a \rVert e_1"/>로 정하면 열 a가 첫 단위 벡터의 상수배로 옮겨져 대각선 아래가 0이 된다.
            </p>}/>
            <Example title={t("the same three experiments", "같은 실험 세 번")}>
                <T en={<p>
                    Two reflections give <M x="R = \begin{bmatrix} -1.7321 & -3.4641 \\ 0 & -1.4142 \end{bmatrix}"/> and <M x="Q^\top y = (-1.5588, -0.3536, 0.1225)"/>. Back substitution yields{" "}
                    <M x="b = 0.3536/1.4142 = 0.25"/> and <M x="c = (1.5588 - 3.4641 \cdot 0.25)/1.7321 = 0.4"/>. The last entry gives the sum of squares <M x="0.1225^2 = 0.015"/> without
                    computing a residual.
                </p>} ko={<p>
                    Reflection 두 번으로 <M x="R = \begin{bmatrix} -1.7321 & -3.4641 \\ 0 & -1.4142 \end{bmatrix}"/>, <M x="Q^\top y = (-1.5588, -0.3536, 0.1225)"/>를 얻는다. Back substitution을 하면{" "}
                    <M x="b = 0.3536/1.4142 = 0.25"/>, <M x="c = (1.5588 - 3.4641 \cdot 0.25)/1.7321 = 0.4"/>이다. 마지막 성분에서 residual을 계산하지 않고도 제곱합 <M x="0.1225^2 = 0.015"/>를 얻는다.
                </p>}/>
            </Example>

            <h2>{t("Singular Values and Conditioning", "Singular value와 conditioning")}</h2>
            <Definition title="singular value decomposition">
                <Equation x="A = U \Sigma V^\top = \sum_{i=1}^{r} \sigma_i \, u_i v_i^\top, \qquad \sigma_1 \ge \dots \ge \sigma_r > 0" terms={[
                    ["\\sigma_i", t("new term: singular values, the square roots of the nonzero eigenvalues of AᵀA", "새로 추가된 항. Singular value. AᵀA의 0이 아닌 eigenvalue의 제곱근이다")],
                    ["u_i, v_i", t("new terms: orthonormal left and right singular vectors", "새로 추가된 항. Orthonormal인 left singular vector와 right singular vector")], ["r", t("rank of A", "A의 rank")],
                    ["U, \\Sigma, V", t("matrices that collect these quantities", "이 값들을 모은 행렬")],
                ]}/>
            </Definition>
            <T en={<p>
                In the coordinates <M x="z = V^\top x"/> the normal equations separate into <M x="\sigma_i^2 z_i = \sigma_i u_i^\top y"/>. This solves the remaining case of dependent columns as well.
            </p>} ko={<p>
                좌표 <M x="z = V^\top x"/>에서 normal equation은 <M x="\sigma_i^2 z_i = \sigma_i u_i^\top y"/>로 분리된다. 따라서 열이 독립이 아닌 경우도 풀 수 있다.
            </p>}/>
            <Theorem title={t("minimum-norm solution", "minimum-norm solution")}>
                <T en={<p>Among all minimisers of <M x="\lVert Ax - y \rVert"/> the shortest one is</p>} ko={<p><M x="\lVert Ax - y \rVert"/>의 최소점 가운데 길이가 가장 짧은 것은 다음과 같다.</p>}/>
                <Equation x="x = A^+ y = \sum_{i=1}^{r} \frac{u_i^\top y}{\sigma_i} \, v_i" terms={[
                    ["A^+", t("new term: pseudoinverse of A", "새로 추가된 항. A의 pseudoinverse")], ["u_i, v_i, \\sigma_i", t("singular vectors and singular values", "singular vector와 singular value")],
                    ["r", t("rank of A", "A의 rank")], ["y", t("measured values", "측정값")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The separated equations fix <M x="z_i = u_i^\top y / \sigma_i"/> for i ≤ r and leave the other components free. Since V is orthogonal, <M x="\lVert x \rVert^2 = \sum z_i^2"/>, which is
                    smallest when the free components are zero. ∎
                </p>} ko={<p>
                    분리한 식에서 i ≤ r인 성분은 <M x="z_i = u_i^\top y / \sigma_i"/>로 정해지고 나머지 성분은 자유롭다. V가 orthogonal이므로 <M x="\lVert x \rVert^2 = \sum z_i^2"/>이고, 자유로운 성분이 모두 0일 때
                    가장 작다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                If A has independent rows, <M x="A^+ = A^\top (AA^\top)^{-1}"/>, the least-norm solution that the <Link to={to("/algo/convex-problems")}>problems page</Link> derived for contact forces. If it has
                independent columns, <M x="A^+ = (A^\top A)^{-1} A^\top"/>.
            </p>} ko={<p>
                A의 행이 독립이면 <M x="A^+ = A^\top (AA^\top)^{-1}"/>이며, <Link to={to("/algo/convex-problems")}>앞 페이지</Link>에서 contact force에 대해 유도한 least-norm solution과 같다. 열이 독립이면{" "}
                <M x="A^+ = (A^\top A)^{-1} A^\top"/>이다.
            </p>}/>
            <T en={<p>
                An error δ in y changes the solution by <M x="A^+ \delta"/>. Its component along <M x="v_i"/> is divided by <M x="\sigma_i"/>, so <M x="\lVert A^+ \delta \rVert \le \lVert \delta \rVert / \sigma_n"/>. A
                small singular value belongs to a combination of parameters that hardly changes the predictions, and the data determine this combination poorly. The ratio{" "}
                <M x="\kappa(A) = \sigma_1/\sigma_n"/> is the condition number. Rounding acts like a relative error of about 10⁻¹⁶, and the normal equations amplify it by{" "}
                <M x="\kappa(A^\top A) = \kappa(A)^2"/>.
            </p>} ko={<p>
                y에 오차 δ가 있으면 해는 <M x="A^+ \delta"/>만큼 바뀐다. <M x="v_i"/> 방향의 성분은 <M x="\sigma_i"/>로 나누어지므로 <M x="\lVert A^+ \delta \rVert \le \lVert \delta \rVert / \sigma_n"/>이다. 작은 singular value에
                대응하는 parameter 조합은 예측값을 거의 바꾸지 않으며, 데이터로 잘 결정되지 않는다. 비율 <M x="\kappa(A) = \sigma_1/\sigma_n"/>이 condition number이다. 반올림 오차는 크기가 약 10⁻¹⁶인 상대 오차와 같은
                영향을 주고, normal equation은 이를 <M x="\kappa(A^\top A) = \kappa(A)^2"/>배로 키운다.
            </p>}/>
            <Example title={t("failure of the normal equations", "normal equation의 실패")}>
                <T en={<p>
                    Take the columns <M x="(1, \epsilon, 0)"/> and <M x="(1, 0, \epsilon)"/> with ε = 10⁻⁸. The exact product is{" "}
                    <M x="A^\top A = \begin{bmatrix} 1 + \epsilon^2 & 1 \\ 1 & 1 + \epsilon^2 \end{bmatrix}"/>, but 1 + 10⁻¹⁶ is rounded to 1 in double precision. The computed matrix is singular, although{" "}
                    <M x="\kappa(A) = \sqrt{2 + \epsilon^2}/\epsilon \approx 1.4 \times 10^8"/> is far below 10¹⁶. For y = (2, ε, ε) the QR factorisation returns the solution (1, 1).
                </p>} ko={<p>
                    ε = 10⁻⁸이고 두 열이 <M x="(1, \epsilon, 0)"/>, <M x="(1, 0, \epsilon)"/>이라고 하자. 정확한 곱은{" "}
                    <M x="A^\top A = \begin{bmatrix} 1 + \epsilon^2 & 1 \\ 1 & 1 + \epsilon^2 \end{bmatrix}"/>이지만 double precision에서는 1 + 10⁻¹⁶이 1로 반올림된다.{" "}
                    <M x="\kappa(A) = \sqrt{2 + \epsilon^2}/\epsilon \approx 1.4 \times 10^8"/>은 10¹⁶보다 훨씬 작은데도 계산한 행렬은 singular이다. y = (2, ε, ε)일 때 QR factorization으로는 해 (1, 1)을 얻는다.
                </p>}/>
            </Example>

            <h2>{t("Statistical Interpretation", "통계적 해석")}</h2>
            <T en={<p>
                Suppose <M x="y = A x_\circ + \varepsilon"/>, where the errors have zero mean, are uncorrelated and have the same standard deviation s. For independent columns the
                estimate is <M x="\hat x = x_\circ + A^+ \varepsilon"/>, so its mean is <M x="x_\circ"/> and its covariance follows from <M x="A^+ (A^+)^\top = (A^\top A)^{-1}"/>:
            </p>} ko={<p>
                <M x="y = A x_\circ + \varepsilon"/>이고, 오차는 평균이 0이고 서로 상관이 없으며 표준 편차가 모두 s라고 하자. 열이 독립이면 추정값은 <M x="\hat x = x_\circ + A^+ \varepsilon"/>이다. 따라서 평균은{" "}
                <M x="x_\circ"/>이고, covariance는 <M x="A^+ (A^+)^\top = (A^\top A)^{-1}"/>에서 얻는다.
            </p>}/>
            <Equation x="\operatorname{cov}(\hat x) = s^2 (A^\top A)^{-1} = s^2 \sum_{i=1}^n \frac{1}{\sigma_i^2} v_i v_i^\top" terms={[
                ["\\hat x", t("least-squares estimate", "least-squares estimate")], ["s", t("new term: standard deviation of the measurement error", "새로 추가된 항. 측정 오차의 표준 편차")],
                ["\\sigma_i, v_i", t("singular values and right singular vectors of A", "A의 singular value와 right singular vector")], ["n", t("number of parameters", "parameter의 수")],
            ]}/>
            <Theorem title="Gauss–Markov">
                <T en={<p>
                    Under these assumptions every other linear unbiased estimate <M x="Cy"/> has a covariance that is at least as large, in the sense that the difference is positive semidefinite.
                </p>} ko={<p>
                    이 가정에서 다른 어떤 linear unbiased estimate <M x="Cy"/>도 covariance가 이보다 작지 않다. 두 covariance의 차가 positive semidefinite이라는 뜻이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Unbiased for every <M x="x_\circ"/> means CA = I. Write <M x="C = A^+ + D"/>. Since <M x="A^+ A = I"/>, it follows that DA = 0, hence{" "}
                    <M x="D (A^+)^\top = DA (A^\top A)^{-1} = 0"/>. The covariance is <M x="s^2 CC^\top = s^2 (A^\top A)^{-1} + s^2 DD^\top"/>. ∎
                </p>} ko={<p>
                    모든 <M x="x_\circ"/>에 대해 unbiased이면 CA = I이다. <M x="C = A^+ + D"/>로 쓰면 <M x="A^+ A = I"/>이므로 DA = 0이고, 따라서 <M x="D (A^+)^\top = DA (A^\top A)^{-1} = 0"/>이다. Covariance는{" "}
                    <M x="s^2 CC^\top = s^2 (A^\top A)^{-1} + s^2 DD^\top"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                In the example, <M x="s^2"/> is estimated by the sum of squares divided by m − n, that is 0.015/1. The standard deviations of c and b are{" "}
                <M x="\sqrt{0.015 \cdot 14/6} = 0.19"/> and <M x="\sqrt{0.015 \cdot 3/6} = 0.087"/>. Three measurements are thus not enough to distinguish c from 0 with confidence.
            </p>} ko={<p>
                앞의 예제에서 <M x="s^2"/>은 제곱합을 m − n으로 나눈 0.015/1로 추정한다. c와 b의 표준 편차는 <M x="\sqrt{0.015 \cdot 14/6} = 0.19"/>, <M x="\sqrt{0.015 \cdot 3/6} = 0.087"/>이다. 측정 세 번으로는 c가 0이
                아니라고 확신하기 어렵다.
            </p>}/>
            <T en={<p>
                If the errors are Gaussian with different standard deviations <M x="s_i"/>, the negative logarithm of the likelihood is a constant plus{" "}
                <M x="\tfrac12 \sum_i r_i^2 / s_i^2"/>. The maximum-likelihood estimate is therefore a weighted least-squares problem, which becomes an ordinary one when row i of A and y is divided by{" "}
                <M x="s_i"/>. The <Link to={to("/algo/kalman-filter")}>Kalman filter</Link> applies this rule recursively to a state that moves.
            </p>} ko={<p>
                오차가 표준 편차 <M x="s_i"/>가 서로 다른 Gaussian이면, likelihood의 로그에 음의 부호를 붙인 값은 상수와 <M x="\tfrac12 \sum_i r_i^2 / s_i^2"/>의 합이다. 따라서 maximum-likelihood estimate는 weighted least
                squares의 해이다. A와 y의 i번째 행을 <M x="s_i"/>로 나누면 보통의 least squares가 된다. <Link to={to("/algo/kalman-filter")}>Kalman filter</Link>는 움직이는 상태에 이 규칙을 재귀적으로 적용한다.
            </p>}/>

            <h2>Ridge Regression</h2>
            <T en={<p>
                When all experiments use nearly the same speed, the two columns are almost parallel and <M x="\sigma_n"/> is small. Ridge regression adds a cost on the size of the parameters
                (Hoerl and Kennard, 1970). The problem is again a least-squares problem, with n additional rows, and has a unique solution for every A:
            </p>} ko={<p>
                모든 실험의 속도가 비슷하면 두 열이 거의 평행하고 <M x="\sigma_n"/>이 작다. Ridge regression은 parameter의 크기에 대한 비용을 더한다(Hoerl과 Kennard, 1970). 이 문제는 행 n개를 추가한 least squares와 같고,
                어떤 A에 대해서도 해가 유일하다.
            </p>}/>
            <Equation x="\begin{gathered} \min_x \; \lVert Ax - y \rVert^2 + \lambda \lVert x \rVert^2 = \left\lVert \begin{bmatrix} A \\ \sqrt\lambda \, I \end{bmatrix} x - \begin{bmatrix} y \\ 0 \end{bmatrix} \right\rVert^2, \\ x_\lambda = (A^\top A + \lambda I)^{-1} A^\top y = \sum_{i} \frac{\sigma_i^2}{\sigma_i^2 + \lambda} \cdot \frac{u_i^\top y}{\sigma_i} \, v_i \end{gathered}" terms={[
                ["\\lambda", t("new term: weight of the regularisation, λ > 0", "새로 추가된 항. Regularization의 가중치. λ > 0")], ["x_\\lambda", t("ridge estimate", "ridge estimate")],
                ["\\tfrac{\\sigma_i^2}{\\sigma_i^2 + \\lambda}", t("factor between 0 and 1 that multiplies the component of the least-squares solution", "least-squares solution의 각 성분에 곱하는 0과 1 사이의 값")],
                ["u_i, v_i, \\sigma_i", t("singular vectors and singular values of A", "A의 singular vector와 singular value")], ["I", t("identity matrix", "단위 행렬")],
            ]}/>
            <T en={<p>
                Components with <M x="\sigma_i^2 \gg \lambda"/> remain almost unchanged. Components with <M x="\sigma_i^2 \ll \lambda"/>, which the data hardly determine, are pulled to zero. As λ → 0 the estimate tends to
                the minimum-norm solution, and as λ → ∞ to zero. If a previous estimate <M x="\bar x"/> is known, <M x="\lambda \lVert x - \bar x \rVert^2"/> pulls towards it instead. This is the
                maximum-a-posteriori estimate for a Gaussian prior with standard deviation <M x="s/\sqrt\lambda"/>.
            </p>} ko={<p>
                <M x="\sigma_i^2 \gg \lambda"/>인 성분은 거의 바뀌지 않고, 데이터로 거의 결정되지 않는 <M x="\sigma_i^2 \ll \lambda"/>인 성분은 0에 가까워진다. λ → 0이면 minimum-norm solution으로, λ → ∞이면 0으로 간다. 이전 추정값{" "}
                <M x="\bar x"/>를 알면 <M x="\lambda \lVert x - \bar x \rVert^2"/>를 써서 0 대신 그 값에 가까워지게 한다. 이는 표준 편차가 <M x="s/\sqrt\lambda"/>인 Gaussian prior에 대한 maximum-a-posteriori estimate이다.
            </p>}/>
            <Theorem title={t("some regularisation always reduces the error", "작은 λ는 항상 오차를 줄인다")}>
                <T en={<p>
                    Let the columns be independent, <M x="x_\circ \ne 0"/> and <M x="\alpha_i = v_i^\top x_\circ"/>. The mean square error of the ridge estimate is
                </p>} ko={<p>
                    열이 독립이고 <M x="x_\circ \ne 0"/>이라고 하자. <M x="\alpha_i = v_i^\top x_\circ"/>로 쓰면 ridge estimate의 mean square error는 다음과 같다.
                </p>}/>
                <Equation x="E \lVert x_\lambda - x_\circ \rVert^2 = \sum_{i=1}^n \frac{s^2 \sigma_i^2 + \lambda^2 \alpha_i^2}{(\sigma_i^2 + \lambda)^2}" terms={[
                    ["E", t("expected value over the measurement errors", "측정 오차에 대한 기댓값")], ["x_\\circ", t("new term: true parameters", "새로 추가된 항. 실제 parameter")],
                    ["\\alpha_i", t("new term: component of the true parameters along vᵢ", "새로 추가된 항. 실제 parameter의 vᵢ 방향 성분")], ["s", t("standard deviation of the measurement error", "측정 오차의 표준 편차")],
                    ["\\sigma_i, \\lambda", t("singular values and regularisation weight", "singular value와 regularization 가중치")],
                ]}/>
                <T en={<p>
                    and it is smaller than the error of least squares for every <M x="0 < \lambda \le s^2/\lVert x_\circ \rVert^2"/>.
                </p>} ko={<p>
                    <M x="0 < \lambda \le s^2/\lVert x_\circ \rVert^2"/>인 모든 λ에서 이 값은 least squares의 오차보다 작다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Since <M x="u_i^\top y = \sigma_i \alpha_i + u_i^\top \varepsilon"/>, the error along <M x="v_i"/> is{" "}
                    <M x="(-\lambda \alpha_i + \sigma_i u_i^\top \varepsilon)/(\sigma_i^2 + \lambda)"/>. Its square has the stated mean, a squared bias plus a variance. The derivative of term i is{" "}
                    <M x="2\sigma_i^2 (\lambda \alpha_i^2 - s^2)/(\sigma_i^2 + \lambda)^3"/>, which is negative for <M x="\lambda \alpha_i^2 < s^2"/>. Because{" "}
                    <M x="\alpha_i^2 \le \lVert x_\circ \rVert^2"/>, no term increases on the given interval, and all of them decrease in its interior. ∎
                </p>} ko={<p>
                    <M x="u_i^\top y = \sigma_i \alpha_i + u_i^\top \varepsilon"/>이므로 <M x="v_i"/> 방향의 오차는 <M x="(-\lambda \alpha_i + \sigma_i u_i^\top \varepsilon)/(\sigma_i^2 + \lambda)"/>이다. 이를 제곱하여 평균하면 bias의
                    제곱과 variance의 합인 위의 식이 된다. i번째 항의 도함수는 <M x="2\sigma_i^2 (\lambda \alpha_i^2 - s^2)/(\sigma_i^2 + \lambda)^3"/>이고 <M x="\lambda \alpha_i^2 < s^2"/>이면 음수이다.{" "}
                    <M x="\alpha_i^2 \le \lVert x_\circ \rVert^2"/>이므로 주어진 구간에서 증가하는 항은 없고, 구간 내부에서는 모든 항이 감소한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The bound contains the unknown <M x="x_\circ"/>, so λ is chosen in practice by cross-validation: the estimate is computed on one part of the data and λ is judged by the residuals on the
                rest. For the three experiments and λ = 1, the matrix becomes <M x="\begin{bmatrix} 4 & 6 \\ 6 & 15 \end{bmatrix}"/> with determinant 24, and the estimate is c = 5.1/24 = 0.2125 and b = 7.4/24 = 0.308.
                The size of the parameters depends on their units, so columns are scaled to comparable size before a common λ is used.
            </p>} ko={<p>
                구간의 상한에는 알 수 없는 <M x="x_\circ"/>가 있다. 실제로는 cross-validation으로 λ를 정한다. 데이터의 일부로 추정값을 구하고 나머지 데이터의 residual로 λ를 평가하는 방법이다. 앞의 실험 세 번에 λ = 1을 쓰면 행렬은{" "}
                <M x="\begin{bmatrix} 4 & 6 \\ 6 & 15 \end{bmatrix}"/>, determinant는 24이고, 추정값은 c = 5.1/24 = 0.2125, b = 7.4/24 = 0.308이다. Parameter의 크기는 단위에 따라 달라지므로, λ 하나를 함께 쓰려면 먼저 각 열의 크기를
                비슷하게 맞춘다.
            </p>}/>

            <h2>{t("Outliers and the Huber Penalty", "Outlier와 Huber penalty")}</h2>
            <T en={<p>
                Squaring gives a large residual a large influence. The <Link to={to("/algo/convex-problems")}>example with three distances</Link> on the previous page showed that the mean follows a single wrong
                value without limit, whereas the median, the minimiser of the absolute values, does not. The absolute value, however, uses the small errors of the good measurements less efficiently.
                Huber (1964) combined the two:
            </p>} ko={<p>
                제곱을 하면 큰 residual의 영향이 커진다. 앞 페이지의 <Link to={to("/algo/convex-problems")}>거리를 세 번 측정한 예제</Link>에서 평균은 잘못된 값 하나를 끝없이 따라가지만, 절댓값의 합을 최소화하는 median은 그렇지
                않았다. 대신 절댓값은 정상적인 측정값의 작은 오차를 덜 효율적으로 이용한다. Huber(1964)는 두 함수를 결합했다.
            </p>}/>
            <Equation x="\min_x \sum_{i=1}^m \phi(r_i), \qquad \phi(r) = \begin{cases} \tfrac12 r^2 & |r| \le M \\ M \big( |r| - \tfrac12 M \big) & |r| > M \end{cases}" terms={[
                ["\\phi", t("new term: Huber penalty, convex and continuously differentiable", "새로 추가된 항. Huber penalty. Convex이고 연속적으로 미분 가능하다")], ["M", t("new term: threshold, in the unit of the residual", "새로 추가된 항. Threshold. 단위는 residual과 같다")],
                ["r_i", t("residual i, the i-th entry of Ax − y", "i번째 residual. Ax − y의 i번째 성분")], ["m", t("number of measurements", "측정 횟수")],
            ]}/>
            <T en={<p>
                Its derivative is r inside the threshold and ±M outside. A measurement therefore enters the optimality condition <M x="\sum_i \phi'(r_i) \, a_i = 0"/> with a force of at most M, however wrong
                it is. For M → ∞ the problem is least squares, and for M → 0 the minimisation of <M x="\sum |r_i|"/>. The problem is convex and can be written as a QP. A shorter method uses
                weighted least squares:
            </p>} ko={<p>
                도함수는 threshold 안에서 r, 밖에서 ±M이다. 따라서 측정값이 아무리 잘못되어도 optimality condition <M x="\sum_i \phi'(r_i) \, a_i = 0"/>에 들어가는 계수의 크기는 M을 넘지 않는다. M → ∞이면 least squares가 되고, M →
                0이면 <M x="\sum |r_i|"/>를 최소화하는 문제가 된다. 이 문제는 convex이며 QP로 쓸 수 있다. 다음과 같이 weighted least squares를 반복하면 더 간단하다.
            </p>}/>
            <Theorem title={t("iteratively reweighted least squares", "iteratively reweighted least squares")}>
                <Equation x="w_i = \min\Big\{ 1, \frac{M}{|r_i(x^{(k)})|} \Big\}, \qquad x^{(k+1)} = \arg\min_x \sum_{i=1}^m w_i \, r_i(x)^2" terms={[
                    ["w_i", t("new term: weight of measurement i", "새로 추가된 항. i번째 측정의 가중치")], ["x^{(k)}", t("iterate k", "k번째 iterate")], ["r_i(x)", t("residual i at x", "x에서의 i번째 residual")], ["M", "threshold"],
                ]}/>
                <T en={<p>The Huber cost never increases, and it decreases strictly unless <M x="x^{(k)}"/> is already optimal.</p>}
                   ko={<p>Huber 비용은 증가하지 않으며, <M x="x^{(k)}"/>가 이미 optimal인 경우를 제외하면 반드시 감소한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    As a function of <M x="q = r^2"/> the penalty is q/2 up to M² and <M x="M\sqrt q - M^2/2"/> beyond. Its slope is 1/2 and then <M x="M/(2\sqrt q)"/>, which does not increase, so the
                    function is concave in q and lies below its tangent at <M x="q_i = r_i(x^{(k)})^2"/>. The slope of this tangent is <M x="w_i/2"/>, hence{" "}
                    <M x="\phi(r) \le \phi(r_i^{(k)}) + \tfrac{w_i}{2} (r^2 - (r_i^{(k)})^2)"/> with equality at <M x="r = r_i^{(k)}"/>. The next iterate minimises the sum of the right-hand
                    sides, so the sum of the left-hand sides does not exceed its old value. If the iterate does not move, the weighted normal equations hold at{" "}
                    <M x="x^{(k)}"/>. Because <M x="w_i r_i = \phi'(r_i)"/>, they are the optimality condition of the convex Huber problem. ∎
                </p>} ko={<p>
                    Penalty를 <M x="q = r^2"/>의 함수로 보면 M² 이하에서 q/2, 그보다 크면 <M x="M\sqrt q - M^2/2"/>이다. 기울기는 1/2이다가 <M x="M/(2\sqrt q)"/>가 되며 증가하지 않으므로 q에 대해 concave이다. 따라서{" "}
                    <M x="q_i = r_i(x^{(k)})^2"/>에서 그은 접선보다 위에 있지 않다. 접선의 기울기는 <M x="w_i/2"/>이므로 <M x="\phi(r) \le \phi(r_i^{(k)}) + \tfrac{w_i}{2} (r^2 - (r_i^{(k)})^2)"/>이고{" "}
                    <M x="r = r_i^{(k)}"/>에서 등호가 성립한다. 다음 iterate는 우변의 합을 최소화하므로 좌변의 합은 이전 값보다 커지지 않는다. Iterate가 움직이지 않으면 <M x="x^{(k)}"/>에서 가중치를 넣은 normal equation이
                    성립한다. <M x="w_i r_i = \phi'(r_i)"/>이므로 이 식은 convex인 Huber 문제의 optimality condition과 같다. ∎
                </p>}/>
            </Proof>
            <Example title={t("distances 1, 2 and 6 m with M = 1", "거리 1, 2, 6 m, M = 1")}>
                <T en={<p>
                    The start is the mean x = 3 with the residuals 2, 1, −3 and the weights ½, 1, ⅓. The weighted mean is <M x="(0.5 + 2 + 2)/(11/6) = 2.4545"/>. The following iterates are 2.224, 2.116 and 2.062, and the
                    limit is 2. There the residuals are 1, 0, −4, and the derivatives 1 + 0 − 1 cancel. With 60 m in place of 6 m the mean is 21, but the Huber estimate is still 2.
                </p>} ko={<p>
                    평균 x = 3에서 시작하면 residual은 2, 1, −3이고 가중치는 ½, 1, ⅓이다. 가중 평균은 <M x="(0.5 + 2 + 2)/(11/6) = 2.4545"/>이다. 이후의 iterate는 2.224, 2.116, 2.062이며 2로 수렴한다. x = 2에서 residual은 1, 0,
                    −4이고 도함수의 합 1 + 0 − 1은 0이다. 6 m가 60 m로 바뀌면 평균은 21이 되지만 Huber estimate는 그대로 2이다.
                </p>}/>
            </Example>
            <T en={<p>
                The threshold should be a multiple of the standard deviation s of the good measurements. For a constant that is estimated from many Gaussian errors, the variance of the least-squares estimate divided
                by that of the Huber estimate is <M x="E[\phi'']^2 / (E[\phi'^2]/s^2)"/>. This gives 0.95 for M = 1.345 s and 0.90 for M = s, so the protection costs 5 to 10% of efficiency when no
                outliers are present. An outlier also inflates the usual estimate of s. The median of the absolute residuals of a preliminary fit, multiplied by 1.483, stays bounded as long as fewer than half of the
                measurements are wrong.
            </p>} ko={<p>
                Threshold는 정상적인 측정값의 표준 편차 s의 배수로 정한다. Gaussian 오차를 가진 많은 측정값으로 상수 하나를 추정할 때, least-squares estimate의 variance를 Huber estimate의 variance로 나눈 값은{" "}
                <M x="E[\phi'']^2 / (E[\phi'^2]/s^2)"/>이다. M = 1.345 s이면 0.95, M = s이면 0.90이다. 즉 outlier가 없을 때 5~10%의 efficiency를 잃는다. Outlier가 있으면 residual의 제곱합으로 구한 s도 커진다. 이때는 먼저 구한
                추정값에서 residual 절댓값의 median을 구해 1.483을 곱한다. 이 값은 잘못된 측정값이 절반보다 적으면 끝없이 커지지 않는다.
            </p>}/>

            <h2>{t("Choice of the Penalty", "Penalty의 선택")}</h2>
            <table>
                <caption>{t("Table 1. Penalties on the residuals", "표 1. Residual에 대한 penalty")}</caption>
                <thead><tr><th>penalty</th><th>{t("problem", "문제")}</th><th>{t("suited errors", "알맞은 오차")}</th><th>{t("largest influence of one residual", "residual 하나의 최대 영향")}</th></tr></thead>
                <tbody>
                    <tr><th><M x="\sum r_i^2"/></th><td>{t("linear equations", "선형 방정식")}</td><td>Gaussian</td><td>{t("unlimited", "제한 없음")}</td></tr>
                    <tr><th>Huber</th><td>{t("QP, or repeated linear equations", "QP 또는 선형 방정식의 반복")}</td><td>{t("Gaussian with some outliers", "outlier가 섞인 Gaussian")}</td><td>M</td></tr>
                    <tr><th><M x="\sum |r_i|"/></th><td>LP</td><td>Laplace</td><td>1</td></tr>
                    <tr><th><M x="\max |r_i|"/></th><td>LP</td><td>{t("bounded, no outliers", "크기가 제한되고 outlier가 없는 오차")}</td><td>{t("the largest residuals decide alone", "가장 큰 residual만으로 결정된다")}</td></tr>
                </tbody>
            </table>

            <Algorithm code={`def least_squares(A, y):
    R, reflections = householder(A)      # 1
    d = reflections applied to y
    return back_substitution(R, d[:n])   # 2

def ridge(A, y, weight):                 # 3
    return least_squares([A; sqrt(weight) I], [y; 0])

def huber(A, y, M):
    x = least_squares(A, y)
    repeat until x changes by less than 1e-10:
        r = A x - y
        w = M / max(|r|, M)              # 4
        x = least_squares(sqrt(w) A, sqrt(w) y)   # 5
    return x`} steps={[
                {en: <>Householder QR costs about <M x="2mn^2 - \tfrac23 n^3"/> operations, twice as many as the normal equations for m ≫ n. The accuracy depends on κ(A) instead of κ(A)² as long as the residual is
                    small. For a large residual a term proportional to κ(A)² ‖r‖ remains in the sensitivity of the problem itself.</>,
                    ko: <>Householder QR에는 약 <M x="2mn^2 - \tfrac23 n^3"/>번의 연산이 필요하며, m ≫ n이면 normal equation의 두 배이다. Residual이 작으면 정확도가 κ(A)²이 아니라 κ(A)에 좌우된다. Residual이 크면 문제 자체의 sensitivity에
                        κ(A)² ‖r‖에 비례하는 항이 남는다.</>},
                {en: "A diagonal entry of R below 10⁻¹³ times the largest one is treated as zero, and the function reports dependent columns. The SVD then gives the minimum-norm solution.",
                    ko: "R의 대각 성분이 가장 큰 성분의 10⁻¹³배보다 작으면 0으로 보고 열이 독립이 아니라고 알린다. 이때는 SVD로 minimum-norm solution을 구한다."},
                {en: <>The stacked form never computes <M x="A^\top A"/>.</>, ko: <>행을 쌓은 형태를 쓰면 <M x="A^\top A"/>를 계산하지 않아도 된다.</>},
                {en: "The maximum in the denominator avoids a division by zero for a residual that vanishes.", ko: "분모에 max를 쓰면 residual이 0이어도 0으로 나누지 않는다."},
                {en: "Each iteration is one weighted problem. The convergence is linear, and the cost decreases at every step, so no line search is needed.", ko: "반복마다 weighted least squares를 한 번 푼다. 수렴은 linear이고 비용이 매번 감소하므로 line search가 필요 없다."},
            ]}/>
            <T en={<p>
                The SVD in the implementation uses one-sided Jacobi rotations (Hestenes, 1958): pairs of columns of A are rotated until all are orthogonal. The column lengths are then the singular values.
                Standard libraries first reduce A to bidiagonal form (Golub and Reinsch, 1970), which is faster for larger n.
            </p>} ko={<p>
                구현의 SVD는 one-sided Jacobi rotation을 쓴다(Hestenes, 1958). A의 열을 둘씩 회전하여 모든 열을 직교하게 만들면 열의 길이가 singular value가 된다. 일반적인 library는 먼저 A를 bidiagonal form으로 바꾸며(Golub과
                Reinsch, 1970), n이 클 때 더 빠르다.
            </p>}/>

            <h2>{t("Demo", "데모")}</h2>
            <DemoBoundary><RegressionLab/></DemoBoundary>
            <T en={<p>
                With widely spread speeds the cost surface is a bowl. When Δ is small it becomes a long valley: an increase of c by 2 N·m can be compensated by a decrease of b by 1 N·m·s/rad, because all
                speeds are close to 2 rad/s. The least-squares estimate then moves far along the valley when the noise sample changes, while the ridge weight limits this motion. Outliers shift the least-squares line and the
                ridge line. The Huber line stays close to the true friction until the threshold is of the size of the outliers.
            </p>} ko={<p>
                속도의 범위가 넓으면 비용의 곡면은 그릇 모양이다. Δ가 작으면 길고 좁은 골이 생긴다. 모든 속도가 2 rad/s에 가까우므로, c가 2 N·m 커져도 b가 1 N·m·s/rad 작아지면 예측이 거의 같기 때문이다. 이때 noise 표본을 바꾸면
                least-squares estimate가 골을 따라 크게 움직이고, ridge 가중치는 이 움직임을 제한한다. Outlier가 있으면 least squares와 ridge의 직선이 이동한다. Huber의 직선은 threshold가 outlier의 크기에 가까워지기 전에는 실제
                마찰에서 크게 벗어나지 않는다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <T en={<p>
                Table 2 repeats the experiment of the demo with 300 different noise samples. Each data set has 24 equally spaced speeds, Gaussian noise of 0.05 N·m, and 0 or 4 randomly chosen outliers of +1.5 N·m. The true
                values are c = 0.4 N·m and b = 0.25 N·m·s/rad. The ridge weight is 0.02 and the Huber threshold 0.067 N·m, which is 1.345 times the standard deviation.
            </p>} ko={<p>
                표 2는 데모의 실험을 noise 표본 300개로 반복한 결과이다. 데이터마다 속도 24개를 같은 간격으로 정하고, 0.05 N·m의 Gaussian noise와 임의로 고른 +1.5 N·m의 outlier 0개 또는 4개를 더했다. 실제 값은 c = 0.4 N·m, b = 0.25
                N·m·s/rad이다. Ridge의 가중치는 0.02, Huber의 threshold는 표준 편차의 1.345배인 0.067 N·m이다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Root-mean-square error of c (N·m) and b (N·m·s/rad), 300 data sets per row", "표 2. c(N·m)와 b(N·m·s/rad)의 RMS 오차. 행마다 데이터 300개")}</caption>
                <thead><tr><th>{t("speeds (rad/s)", "속도(rad/s)")}</th><th>κ(A)</th><th>outlier</th><th>least squares</th><th>ridge</th><th>Huber</th></tr></thead>
                <tbody>
                    <tr><th>0.2–3.8</th><td>5.5</td><td>0</td><td>0.022, 0.009</td><td>0.022, 0.010</td><td>0.022, 0.010</td></tr>
                    <tr><th>0.2–3.8</th><td>5.5</td><td>4</td><td>0.327, 0.102</td><td>0.325, 0.101</td><td>0.033, 0.013</td></tr>
                    <tr><th>1.8–2.2</th><td>41.6</td><td>0</td><td>0.171, 0.085</td><td>0.147, 0.073</td><td>0.174, 0.087</td></tr>
                    <tr><th>1.8–2.2</th><td>41.6</td><td>4</td><td>1.853, 0.915</td><td>1.433, 0.711</td><td>0.241, 0.121</td></tr>
                    <tr><th>1.95–2.05</th><td>166.2</td><td>0</td><td>0.684, 0.342</td><td>0.229, 0.114</td><td>0.694, 0.347</td></tr>
                    <tr><th>1.95–2.05</th><td>166.2</td><td>4</td><td>7.329, 3.659</td><td>1.307, 0.671</td><td>0.965, 0.483</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The two remedies address different defects. Without outliers, narrowing the speeds from ±1.8 to ±0.05 rad/s multiplies the errors of least squares by more than 30, and ridge regression removes two thirds of the error
                in the last case. It does not help against outliers in the first case, where the data determine both parameters well. The Huber estimate reduces the error caused by outliers by factors between 7 and 10, but
                has no advantage without them. A better experiment is more effective than either method: with the wide speed range the error of b is at most 0.013 for the Huber estimate.
            </p>} ko={<p>
                두 방법은 서로 다른 결함에 대응한다. Outlier가 없을 때 속도의 범위를 ±1.8에서 ±0.05 rad/s로 좁히면 least squares의 오차가 30배 넘게 커지고, 이때 ridge regression은 오차를 3분의 1로 줄인다. 데이터가 두 parameter를 잘 결정하는
                첫 경우에는 ridge가 outlier의 영향을 줄이지 못한다. Huber estimate는 outlier로 생기는 오차를 7분의 1에서 10분의 1로 줄이지만 outlier가 없으면 이점이 없다. 두 방법보다 실험을 개선하는 편이 더 효과적이다. 속도의 범위가 넓으면 Huber
                estimate에서 b의 오차는 0.013 이하이다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Outliers in the regressors.</b> The influence of a measurement is <M x="\phi'(r_i) \, a_i"/>. The Huber penalty bounds the first factor only. For the speeds 1, 2, 3, 4 and 20 rad/s with exact torques except the
                    last, which reads 2.0 instead of 5.4 N·m, least squares gives b = 0.060 and Huber (M = 0.067) gives 0.059 instead of 0.25. The distant point pulls the line so close to itself that its residual stays small.</li>
                <li><b>Errors in the regressors.</b> The derivation assumes that A is exact. If the measured speed contains an independent error of variance η², the slope tends to{" "}
                    <M x="b \operatorname{var}(\omega)/(\operatorname{var}(\omega) + \eta^2)"/> for many measurements, a value that is too small. More data do not remove this bias.</li>
                <li><b>Wrong model.</b> Friction near zero speed does not follow c + bω, and c changes its sign with the direction of motion. Residuals that show a pattern when plotted against the speed indicate a missing regressor.</li>
                <li><b>Nonlinear parameters.</b> If the parameters enter nonlinearly, the residual is linearised repeatedly, and each step is a least-squares problem of this page. See <Link to={to("/algo/nonlinear-least-squares")}>Nonlinear Least Squares and Trust Regions</Link>.</li>
            </ul>} ko={<ul>
                <li><b>Regressor의 outlier.</b> 측정 하나의 영향은 <M x="\phi'(r_i) \, a_i"/>이다. Huber penalty는 첫째 인수만 제한한다. 속도 1, 2, 3, 4, 20 rad/s에서 마지막 torque만 5.4 대신 2.0 N·m로 잘못 측정하면, b는 0.25가 아니라
                    least squares에서 0.060, Huber(M = 0.067)에서 0.059가 된다. 멀리 떨어진 점이 직선을 끌어당겨 그 점의 residual이 작아지기 때문이다.</li>
                <li><b>Regressor의 오차.</b> 유도 과정에서는 A가 정확하다고 가정했다. 측정한 속도에 분산이 η²인 독립적인 오차가 있으면, 측정 횟수가 많을 때 기울기는{" "}
                    <M x="b \operatorname{var}(\omega)/(\operatorname{var}(\omega) + \eta^2)"/>에 가까워져 실제보다 작다. 데이터를 늘려도 이 bias는 없어지지 않는다.</li>
                <li><b>잘못된 모델.</b> 속도가 0에 가까우면 마찰은 c + bω를 따르지 않고, c의 부호는 회전 방향에 따라 바뀐다. Residual을 속도에 대해 그렸을 때 규칙적인 모양이 보이면 빠진 regressor가 있다는 뜻이다.</li>
                <li><b>비선형 parameter.</b> Parameter가 비선형으로 들어가면 residual을 반복하여 선형화한다. 이때 각 step이 이 페이지의 least squares가 된다. <Link to={to("/algo/nonlinear-least-squares")}>Nonlinear Least Squares and Trust Regions</Link>에서 다룬다.</li>
            </ul>}/>

            <h2>{t("Implementation", "구현")}</h2>
            <Source files={[{path: "python/copt/convex/regression.py", code: python}, {path: "document/src/engine/regression.ts", code: typescript}]}/>
            <References works={["boyd", "nocedal", "golub", "reinsch", "hestenes", "hoerl", "huber"]}/>
        </>
    )
}

export default LeastSquares
