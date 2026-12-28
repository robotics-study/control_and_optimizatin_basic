import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import KktLab from "../views/KktLab"
import python from "../../../python/copt/convex/kkt.py?raw"
import typescript from "../engine/kkt.ts?raw"

const KktSystems = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Newton&apos;s method of the <Link to={to("/algo/descent")}>previous page</Link> assumes that every point is admissible. In control problems the variables are coupled by
                linear equations, above all by the dynamics. This page extends Newton&apos;s method to equality constraints. Every step then solves one symmetric linear system, the KKT system. The page examines when this
                system has a unique solution, how it is factorized, and why the order of elimination determines the cost for a problem over a horizon. The{" "}
                <Link to={to("/algo/interior-point")}>interior-point methods</Link> and <Link to={to("/algo/mpc")}>MPC</Link> spend most of their time in this factorization.
            </p>} ko={<p>
                <Link to={to("/algo/descent")}>앞 페이지</Link>의 Newton&apos;s method에서는 모든 점이 허용된다고 가정했다. 제어 문제의 변수는 선형 등식, 특히 dynamics로 서로 묶여 있다. 이 페이지에서는 Newton&apos;s method를 등식 제약이 있는 문제로
                확장한다. 이때 step마다 KKT system이라는 대칭 선형 연립 방정식을 하나 푼다. 이 방정식의 해가 유일할 조건, 행렬을 분해하는 방법, horizon이 있는 문제에서 소거 순서가 계산량을 결정하는 이유를 차례로 다룬다.{" "}
                <Link to={to("/algo/interior-point")}>Interior-point method</Link>와 <Link to={to("/algo/mpc")}>MPC</Link>는 계산 시간의 대부분을 이 분해에 쓴다.
            </p>}/>

            <h2>{t("The KKT System of a Quadratic Program", "QP의 KKT system")}</h2>
            <T en={<p>
                Given are a symmetric matrix P, a vector q, and p linear equations whose rows are independent. Sought is the minimizer of the quadratic function on the solution set of the equations.
            </p>} ko={<p>
                대칭 행렬 P, 벡터 q, 그리고 행이 독립인 선형 방정식 p개가 주어진다. 방정식을 만족하는 점 가운데 quadratic function을 최소로 하는 점을 구한다.
            </p>}/>
            <Equation x="\min_x \; \tfrac12 x^\top P x + q^\top x \quad \text{s.t.} \quad Ax = b" terms={[
                ["x", t("n variables", "변수 n개")], ["P", t("symmetric n × n matrix", "대칭인 n × n 행렬")], ["q", t("linear cost", "1차 비용의 계수")],
                ["A, b", t("p × n matrix of rank p and right-hand side of the constraints", "rank가 p인 p × n 행렬과 제약의 우변")],
            ]}/>
            <T en={<p>
                The <Link to={to("/algo/duality")}>optimality conditions</Link> are that the gradient of the cost is a combination of the rows of A and that the constraints hold. Both are linear, so they form
                one system:
            </p>} ko={<p>
                <Link to={to("/algo/duality")}>Optimality condition</Link>은 비용의 gradient가 A의 행의 선형 결합이고 제약이 성립하는 것이다. 둘 다 선형이므로 하나의 연립 방정식이 된다.
            </p>}/>
            <Equation x="\underbrace{\begin{bmatrix} P & A^\top \\ A & 0 \end{bmatrix}}_{K} \begin{bmatrix} x \\ \nu \end{bmatrix} = \begin{bmatrix} -q \\ b \end{bmatrix}" terms={[
                ["\\nu", t("Lagrange multipliers of the p constraints", "제약 p개의 Lagrange multiplier")], ["K", t("new term: KKT matrix, symmetric of size n + p", "새로 추가된 항. KKT matrix. 크기가 n + p인 대칭 행렬이다")],
                ["P, q, A, b", t("data of the problem", "문제의 데이터")],
            ]}/>
            <Theorem title={t("unique solution and inertia", "해의 유일성과 inertia")}>
                <T en={<p>
                    Let A have rank p, and let <M x="x^\top P x > 0"/> for all x ≠ 0 with Ax = 0. Then K is invertible, the x-part of its solution is the only global minimizer, and K has exactly n positive
                    and p negative eigenvalues.
                </p>} ko={<p>
                    A의 rank가 p이고, Ax = 0인 모든 x ≠ 0에 대해 <M x="x^\top P x > 0"/>이라고 하자. 그러면 K는 역행렬을 가지고, 해의 x 부분은 유일한 global minimum이며, K의 eigenvalue는 양수가 정확히 n개, 음수가 정확히 p개이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    <b>Minimizer.</b> Let (x, ν) solve the system and let x + d be another feasible point, so Ad = 0. The cost changes by{" "}
                    <M x="d^\top (Px + q) + \tfrac12 d^\top P d = -d^\top A^\top \nu + \tfrac12 d^\top P d = \tfrac12 d^\top P d > 0"/>.
                </p><p>
                    <b>Inertia.</b> Let the columns of Z form a basis of the null space of A and choose W with AW = I. The columns of [Z W] form a basis of the whole space. In this basis, with the multipliers unchanged,
                    K becomes the congruent matrix
                </p></>} ko={<><p>
                    <b>최소점.</b> (x, ν)가 연립 방정식의 해이고 x + d가 다른 feasible point이면 Ad = 0이다. 비용의 변화는{" "}
                    <M x="d^\top (Px + q) + \tfrac12 d^\top P d = -d^\top A^\top \nu + \tfrac12 d^\top P d = \tfrac12 d^\top P d > 0"/>이다.
                </p><p>
                    <b>Inertia.</b> Z의 열이 A의 null space의 기저를 이룬다고 하고, AW = I인 W를 고른다. [Z W]의 열은 전체 공간의 기저이다. Multiplier는 그대로 두고 이 기저로 바꾸면 K는 다음의 congruent한 행렬이 된다.
                </p></>}/>
                <Equation x="\begin{bmatrix} Z^\top P Z & S & 0 \\ S^\top & W^\top P W & I \\ 0 & I & 0 \end{bmatrix}, \qquad S = Z^\top P W" terms={[
                    ["Z", t("n × (n − p) matrix with AZ = 0", "AZ = 0인 n × (n − p) 행렬")], ["W", t("n × p matrix with AW = I", "AW = I인 n × p 행렬")], ["S", t("coupling block", "두 부분을 잇는 block")], ["P", t("matrix of the quadratic cost", "2차 비용의 행렬")],
                ]}/>
                <T en={<p>
                    The lower right 2 × 2 block <M x="\begin{bmatrix} W^\top P W & I \\ I & 0 \end{bmatrix}"/> has the inverse <M x="\begin{bmatrix} 0 & I \\ I & -W^\top P W \end{bmatrix}"/>. Its Schur complement is therefore{" "}
                    <M x="Z^\top P Z - S \cdot 0 \cdot S^\top = Z^\top P Z"/>, which is positive definite by assumption and contributes n − p positive eigenvalues. The 2 × 2 block stays invertible when{" "}
                    <M x="W^\top P W"/> is scaled continuously to zero, so no eigenvalue crosses zero. At zero its eigenvalues are +1 and −1, p times each. By Sylvester&apos;s law of inertia, congruence preserves the signs, and
                    the totals are (n − p) + p = n and p. No eigenvalue is zero, so K is invertible. ∎
                </p>} ko={<p>
                    오른쪽 아래의 2 × 2 block <M x="\begin{bmatrix} W^\top P W & I \\ I & 0 \end{bmatrix}"/>의 역행렬은 <M x="\begin{bmatrix} 0 & I \\ I & -W^\top P W \end{bmatrix}"/>이다. 따라서 이 block에 대한 Schur
                    complement는 <M x="Z^\top P Z - S \cdot 0 \cdot S^\top = Z^\top P Z"/>이다. 가정에 의해 positive definite이므로 양의 eigenvalue가 n − p개 나온다. <M x="W^\top P W"/>를 연속적으로 0까지 줄여도 2 × 2 block은 계속
                    역행렬을 가지므로 eigenvalue가 0을 지나지 않는다. 0에서 이 block의 eigenvalue는 +1과 −1이 각각 p개이다. Sylvester&apos;s law of inertia에 의해 congruence는 eigenvalue의 부호별 개수를 보존하므로, 양수는 (n − p) + p =
                    n개, 음수는 p개이다. 0인 eigenvalue가 없으므로 K는 역행렬을 가진다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                P itself may be singular or even indefinite. Only its curvature along the feasible directions matters. K is always indefinite when p &gt; 0, so the Cholesky factorization cannot be used. The signs provide a
                useful test: solvers for nonconvex problems count the negative pivots, and any number other than p shows that the point found is not a minimum on the constraint set.
            </p>} ko={<p>
                P 자체는 singular이거나 indefinite이어도 된다. Feasible direction으로의 curvature만 중요하기 때문이다. p &gt; 0이면 K는 항상 indefinite이므로 Cholesky factorization을 쓸 수 없다. 부호의 개수는 판정에도 쓴다. Convex가 아닌
                문제의 solver는 음수 pivot의 수를 세며, 그 수가 p와 다르면 구한 점은 제약 위에서의 최소점이 아니다.
            </p>}/>
            <Example title={t("two variables, one constraint", "변수 두 개와 제약 하나")}>
                <T en={<p>
                    Minimize <M x="\tfrac12 (x_1^2 + 2x_2^2)"/> subject to <M x="x_1 + x_2 = 3"/>. The system is
                </p>} ko={<p>
                    <M x="x_1 + x_2 = 3"/>을 지키면서 <M x="\tfrac12 (x_1^2 + 2x_2^2)"/>을 최소화한다. 연립 방정식은 다음과 같다.
                </p>}/>
                <Equation x="\begin{bmatrix} 1 & 0 & 1 \\ 0 & 2 & 1 \\ 1 & 1 & 0 \end{bmatrix} \begin{bmatrix} x_1 \\ x_2 \\ \nu \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ 3 \end{bmatrix} \;\Rightarrow\; x = (2, 1), \quad \nu = -2" terms={[
                    ["x_1, x_2", t("variables", "변수")], ["\\nu", t("multiplier of the constraint", "제약의 multiplier")],
                ]}/>
                <T en={<p>
                    The eigenvalues of the matrix are −0.879, 1.347 and 2.532, two positive and one negative. For a general right-hand side b the optimal cost is b²/3 with the derivative 2b/3 = 2 at b = 3. This is −ν, the{" "}
                    <Link to={to("/algo/duality")}>sensitivity</Link> of the optimal value to the constraint.
                </p>} ko={<p>
                    행렬의 eigenvalue는 −0.879, 1.347, 2.532로 양수가 두 개, 음수가 한 개이다. 우변이 b이면 optimal cost는 b²/3이고, b = 3에서 도함수는 2b/3 = 2이다. 이 값은 −ν이며, 제약에 대한 optimal value의{" "}
                    <Link to={to("/algo/duality")}>sensitivity</Link>이다.
                </p>}/>
            </Example>

            <h2>{t("Three Ways to Solve the System", "연립 방정식을 푸는 세 가지 방법")}</h2>
            <h3>{t("Null-space method", "Null-space method")}</h3>
            <T en={<p>
                Every feasible point has the form <M x="x = \hat x + Zw"/> with one solution <M x="\hat x"/> of the constraints and a basis Z of the null space. Inserting it removes the constraints and leaves a problem in
                n − p variables:
            </p>} ko={<p>
                제약을 만족하는 해 <M x="\hat x"/> 하나와 null space의 기저 Z를 알면 모든 feasible point를 <M x="x = \hat x + Zw"/>로 쓸 수 있다. 이를 대입하면 제약이 없어지고 변수가 n − p개인 문제가 남는다.
            </p>}/>
            <Equation x="(Z^\top P Z) \, w = -Z^\top (P \hat x + q)" terms={[
                ["w", t("new term: coordinates in the null space, n − p of them", "새로 추가된 항. Null space 안의 좌표. n − p개이다")], ["Z", t("basis of the null space, AZ = 0", "null space의 기저. AZ = 0")],
                ["\\hat x", t("any solution of Ax = b", "Ax = b의 임의의 해")], ["P, q", t("quadratic and linear cost", "2차 비용과 1차 비용")],
            ]}/>
            <T en={<p>
                The <Link to={to("/algo/least-squares")}>QR factorization</Link> of <M x="A^\top"/> supplies both: the last n − p columns of Q are an orthonormal Z. In the example,{" "}
                <M x="\hat x = (3, 0)"/> and <M x="Z = (1, -1)"/> give 3w = −3, so w = −1 and x = (2, 1). The method needs positive curvature on the null space only and is suitable when n − p is small. Its disadvantage is that
                Z is generally dense even if A is sparse.
            </p>} ko={<p>
                <M x="A^\top"/>의 <Link to={to("/algo/least-squares")}>QR factorization</Link>에서 둘 다 얻는다. Q의 마지막 n − p개 열이 orthonormal인 Z이다. 예제에서는 <M x="\hat x = (3, 0)"/>,{" "}
                <M x="Z = (1, -1)"/>이고 3w = −3이므로 w = −1, x = (2, 1)이다. 이 방법은 null space에서 curvature가 양수이기만 하면 쓸 수 있고 n − p가 작을 때 알맞다. A가 sparse여도 Z는 일반적으로 dense하다는 단점이 있다.
            </p>}/>
            <h3>{t("Block elimination", "Block elimination")}</h3>
            <T en={<p>
                If P is invertible, the first block row gives <M x="x = -P^{-1}(q + A^\top \nu)"/>. Inserting this into the second leaves p equations:
            </p>} ko={<p>
                P가 역행렬을 가지면 첫째 block row에서 <M x="x = -P^{-1}(q + A^\top \nu)"/>이다. 이를 둘째 식에 대입하면 방정식 p개가 남는다.
            </p>}/>
            <Equation x="(A P^{-1} A^\top) \, \nu = -(b + A P^{-1} q)" terms={[
                ["A P^{-1} A^\\top", t("new term: negative of the Schur complement of P in K, p × p", "새로 추가된 항. K에서 P에 대한 Schur complement에 음의 부호를 붙인 p × p 행렬")], ["\\nu", "Lagrange multiplier"],
                ["b, q", t("right-hand side of the constraints, linear cost", "제약의 우변, 1차 비용의 계수")],
            ]}/>
            <T en={<p>
                In the example (1 + ½)ν = −3 yields ν = −2 and x = (2, 2/2) = (2, 1). For a positive definite P the matrix is positive definite, and both factorizations are Cholesky factorizations. The method is efficient
                when P is diagonal or block diagonal. It loses accuracy when P is nearly singular, even if K itself is well conditioned:
            </p>} ko={<p>
                예제에서는 (1 + ½)ν = −3이므로 ν = −2, x = (2, 2/2) = (2, 1)이다. P가 positive definite이면 이 행렬도 positive definite이므로 두 번 모두 Cholesky factorization을 쓸 수 있다. P가 diagonal이거나 block diagonal이면 효율적이다.
                P가 singular에 가까우면 K의 condition number가 작아도 정확도가 떨어진다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest error of x for a problem with n = 6, p = 2. P has five eigenvalues 1 and one small eigenvalue", "표 1. n = 6, p = 2인 문제에서 x의 최대 오차. P의 eigenvalue는 다섯 개가 1이고 하나가 작다")}</caption>
                <thead><tr><th>{t("smallest eigenvalue of P", "P의 가장 작은 eigenvalue")}</th><th>κ(K)</th><th>null-space method</th><th>block elimination</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>3</td><td>7 × 10⁻¹⁶</td><td>4 × 10⁻¹⁶</td></tr>
                    <tr><th>10⁻⁴</th><td>37</td><td>9 × 10⁻¹⁶</td><td>9 × 10⁻¹³</td></tr>
                    <tr><th>10⁻⁸</th><td>37</td><td>5 × 10⁻¹⁵</td><td>7 × 10⁻⁹</td></tr>
                    <tr><th>10⁻¹²</th><td>37</td><td>4 × 10⁻¹⁵</td><td>3 × 10⁻⁵</td></tr>
                </tbody>
            </table>
            <h3>{t("LDLᵀ factorization", "LDLᵀ factorization")}</h3>
            <T en={<p>
                A general sparse solver treats K as one symmetric matrix and eliminates its unknowns one after another. After the rows and columns are permuted by a matrix Π, the result is
            </p>} ko={<p>
                일반적인 sparse solver는 K를 하나의 대칭 행렬로 보고 미지수를 하나씩 소거한다. 행렬 Π로 행과 열을 재배열한 뒤의 결과는 다음과 같다.
            </p>}/>
            <Equation x="\Pi K \Pi^\top = L D L^\top" terms={[
                ["\\Pi", t("new term: permutation matrix, the elimination order", "새로 추가된 항. Permutation matrix. 소거 순서를 나타낸다")], ["L", t("new term: lower triangular matrix with unit diagonal", "새로 추가된 항. 대각 성분이 1인 lower triangular 행렬")],
                ["D", t("new term: diagonal matrix of the pivots", "새로 추가된 항. Pivot으로 이루어진 diagonal matrix")], ["K", "KKT matrix"],
            ]}/>
            <T en={<p>
                In the example, in the order x₁, x₂, ν, the pivots are 1, 2 and 0 − 1 − ½ = −3/2, and the last row of L is (1, ½, 1). Forward substitution of (0, 0, 3), division by D and back substitution give ν = 3/(−3/2) = −2, x₂ = 0 − ½(−2)
                = 1 and x₁ = 0 − 1·(−2) = 2. By Sylvester&apos;s law the signs of the pivots show the inertia. If ν comes first, its pivot is the zero on the diagonal and the elimination fails. There are two remedies.
                Bunch and Kaufman (1977) choose the pivots during the elimination and allow 2 × 2 blocks in D. The choice depends on the values, so the pattern of L is not known in advance. The other remedy changes the matrix slightly:
            </p>} ko={<p>
                예제를 x₁, x₂, ν 순서로 소거하면 pivot은 1, 2, 0 − 1 − ½ = −3/2이고 L의 마지막 행은 (1, ½, 1)이다. (0, 0, 3)에 forward substitution을 하고 D로 나눈 다음 back substitution을 하면 ν = 3/(−3/2) = −2, x₂ = 0 −
                ½(−2) = 1, x₁ = 0 − 1·(−2) = 2이다. Sylvester&apos;s law에 의해 pivot의 부호에서 inertia를 읽을 수 있다. ν를 먼저 소거하면 대각 성분 0이 pivot이 되어 소거할 수 없다. 해결하는 방법은 두 가지이다. Bunch와 Kaufman(1977)의
                방법은 소거하면서 pivot을 고르고 D에 2 × 2 block을 허용한다. 이 선택은 값에 따라 달라지므로 L의 pattern을 미리 알 수 없다. 다른 방법은 행렬을 조금 바꾸는 것이다.
            </p>}/>
            <Definition title="quasidefinite matrix">
                <T en={<p>A symmetric matrix is quasidefinite if it has, possibly after a symmetric permutation, the form</p>} ko={<p>대칭 행렬이 다음 형태이면 quasidefinite라고 한다. 행과 열을 같은 순서로 재배열하여 이 형태가 되는 경우도 포함한다.</p>}/>
                <Equation x="\begin{bmatrix} H & A^\top \\ A & -G \end{bmatrix}, \qquad H \succ 0, \;\; G \succ 0" terms={[
                    ["H, G", t("symmetric positive definite matrices", "대칭인 positive definite 행렬")], ["A", t("arbitrary matrix, not necessarily of full rank", "임의의 행렬. Full rank가 아니어도 된다")],
                ]}/>
            </Definition>
            <Theorem title="Vanderbei, 1995">
                <T en={<p>For a quasidefinite matrix the factorization LDLᵀ with a diagonal D exists for every elimination order.</p>}
                   ko={<p>Quasidefinite 행렬은 어떤 순서로 소거해도 D가 diagonal인 LDLᵀ factorization이 존재한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The factorization exists if all leading principal submatrices of the permuted matrix are invertible. Each of them consists of selected rows and the same columns, so it is again quasidefinite. A quasidefinite matrix is
                    invertible: if <M x="Hu + A^\top v = 0"/> and <M x="Au - Gv = 0"/>, multiplying the first by <M x="u^\top"/>, the second by <M x="v^\top"/> and subtracting gives{" "}
                    <M x="u^\top H u + v^\top G v = 0"/>, hence u = 0 and v = 0. ∎
                </p>} ko={<p>
                    재배열한 행렬의 leading principal submatrix가 모두 역행렬을 가지면 이 factorization이 존재한다. 이 submatrix는 몇 개의 행과 같은 번호의 열을 고른 것이므로 역시 quasidefinite이다. Quasidefinite 행렬은 역행렬을 가진다.{" "}
                    <M x="Hu + A^\top v = 0"/>, <M x="Au - Gv = 0"/>일 때 첫 식에 <M x="u^\top"/>, 둘째 식에 <M x="v^\top"/>을 곱하고 빼면 <M x="u^\top H u + v^\top G v = 0"/>이므로 u = 0, v = 0이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                K becomes quasidefinite when δI is added to P ⪰ 0 and −δI to the zero block. The order can then be chosen in advance for sparsity alone. The solution of the perturbed matrix <M x="K_\delta"/> is corrected by iterative refinement,{" "}
                <M x="z \leftarrow z + K_\delta^{-1} (r - Kz)"/>, where z = (x, ν) and r is the right-hand side. The error is multiplied by <M x="K_\delta^{-1}(K_\delta - K)"/>, whose norm is at most{" "}
                <M x="\delta \lVert K_\delta^{-1} \rVert"/>, and thus shrinks when δ is smaller than the absolute value of every eigenvalue of <M x="K_\delta"/>. In the example with δ = 0.01 the largest error is 0.017 after the first solution, then
                1.4 × 10⁻⁴ and 9.3 × 10⁻⁷. The QP solver of this site inserts −10⁻¹⁰ I and corrects the error in the following interior-point iterations.
            </p>} ko={<p>
                P ⪰ 0에 δI를 더하고 0인 block에 −δI를 더하면 K는 quasidefinite가 된다. 그러면 sparsity만 고려하여 소거 순서를 미리 정할 수 있다. 바뀐 행렬 <M x="K_\delta"/>로 구한 해는 iterative refinement{" "}
                <M x="z \leftarrow z + K_\delta^{-1} (r - Kz)"/>로 보정한다. 여기서 z = (x, ν)이고 r은 우변이다. 오차에는 매번 <M x="K_\delta^{-1}(K_\delta - K)"/>가 곱해진다. 이 행렬의 norm은{" "}
                <M x="\delta \lVert K_\delta^{-1} \rVert"/> 이하이므로, δ가 <M x="K_\delta"/>의 모든 eigenvalue의 절댓값보다 작으면 오차가 줄어든다. 예제에서 δ = 0.01이면 최대 오차는 처음에 0.017이고 이후 1.4 × 10⁻⁴, 9.3 × 10⁻⁷이 된다. 이 사이트의 QP
                solver는 −10⁻¹⁰ I를 넣고, 이로 인한 오차는 이어지는 interior-point iteration에서 보정한다.
            </p>}/>

            <h2>{t("Newton's Method with Equality Constraints", "등식 제약이 있는 Newton's method")}</h2>
            <T en={<p>
                Now let f be a twice differentiable convex function. Replacing f by its quadratic model at x and requiring that <M x="x + \Delta x"/> satisfies the constraints yields a QP of the form above:
            </p>} ko={<p>
                이제 f가 두 번 미분 가능한 convex function이라고 하자. x에서 f를 2차 근사로 바꾸고 <M x="x + \Delta x"/>가 제약을 만족하도록 하면 앞에서 다룬 형태의 QP가 된다.
            </p>}/>
            <Equation x="\begin{bmatrix} \nabla^2 f(x) & A^\top \\ A & 0 \end{bmatrix} \begin{bmatrix} \Delta x \\ \nu^+ \end{bmatrix} = -\begin{bmatrix} \nabla f(x) \\ Ax - b \end{bmatrix}" terms={[
                ["\\Delta x", "Newton step"], ["\\nu^+", t("new term: multipliers after a full step", "새로 추가된 항. Full step 후의 multiplier")], ["\\nabla f, \\nabla^2 f", t("gradient and Hessian of f", "f의 gradient와 Hessian")],
                ["Ax - b", t("violation of the constraints at x", "x에서 제약을 어긴 정도")],
            ]}/>
            <Theorem title={t("elimination does not change the iterates", "변수를 소거해도 iterate는 같다")}>
                <T en={<p>
                    If the start is feasible, the iterates equal <M x="\hat x + Z w^{(k)}"/>, where <M x="w^{(k)}"/> are the iterates of Newton&apos;s method without constraints for{" "}
                    <M x="g(w) = f(\hat x + Zw)"/>.
                </p>} ko={<p>
                    시작점이 feasible이면 iterate는 <M x="\hat x + Z w^{(k)}"/>와 같다. <M x="w^{(k)}"/>는 <M x="g(w) = f(\hat x + Zw)"/>에 제약 없는 Newton&apos;s method를 쓴 iterate이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Feasibility gives <M x="A \Delta x = 0"/>, so <M x="\Delta x = Z \Delta w"/>. Multiplying the first block row by <M x="Z^\top"/> removes the multipliers, because <M x="Z^\top A^\top = 0"/>, and leaves{" "}
                    <M x="Z^\top \nabla^2 f \, Z \, \Delta w = -Z^\top \nabla f"/>. These are the Hessian and gradient of g by the chain rule. The values of f and g agree, hence the line search accepts the same step size. ∎
                </p>} ko={<p>
                    Feasible이므로 <M x="A \Delta x = 0"/>이고 <M x="\Delta x = Z \Delta w"/>로 쓸 수 있다. 첫째 block row에 <M x="Z^\top"/>를 곱하면 <M x="Z^\top A^\top = 0"/>이므로 multiplier가 없어지고{" "}
                    <M x="Z^\top \nabla^2 f \, Z \, \Delta w = -Z^\top \nabla f"/>가 남는다. Chain rule에 의해 이는 g의 Hessian과 gradient이다. f와 g의 값이 같으므로 line search도 같은 step size를 고른다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The convergence theorem of the <Link to={to("/algo/descent")}>previous page</Link> therefore applies to g, including the quadratic convergence near the solution. A feasible start is not required, however. The same system is
                Newton&apos;s method for the nonlinear equations r(x, ν) = 0 with the residual
            </p>} ko={<p>
                따라서 <Link to={to("/algo/descent")}>앞 페이지</Link>의 수렴 정리를 g에 그대로 적용할 수 있고, 해 근처에서 quadratic convergence를 보인다. 시작점이 feasible이 아니어도 된다. 위의 연립 방정식은 다음 residual에 대한 비선형 방정식 r(x, ν)
                = 0을 푸는 Newton&apos;s method와 같기 때문이다.
            </p>}/>
            <Equation x="r(x, \nu) = \begin{bmatrix} \nabla f(x) + A^\top \nu \\ Ax - b \end{bmatrix}, \qquad \frac{d}{dt} \lVert r(x + t \Delta x, \nu + t \Delta \nu) \rVert_2 \Big|_{t=0} = -\lVert r(x, \nu) \rVert_2" terms={[
                ["r", t("new term: residual, with a dual and a primal part", "새로 추가된 항. Residual. Dual 부분과 primal 부분으로 이루어진다")], ["\\Delta \\nu", t("change of the multipliers, ν⁺ − ν", "multiplier의 변화량. ν⁺ − ν")],
                ["t", t("step size", "step size")], ["x, \\Delta x, \\nu", t("iterate, Newton step, multipliers", "iterate, Newton step, multiplier")],
            ]}/>
            <T en={<p>
                The derivative follows from the definition of the step, <M x="Dr \, \Delta = -r"/>, because <M x="\tfrac{d}{dt} \tfrac12 \lVert r \rVert^2 = r^\top Dr \, \Delta = -\lVert r \rVert^2"/>. The step may increase f, so the
                line search of this <i>infeasible start Newton method</i> tests ‖r‖ instead. The primal part is linear, and a step of size t multiplies it exactly by 1 − t. After the first full step all later iterates satisfy the constraints.
            </p>} ko={<p>
                Newton step의 정의 <M x="Dr \, \Delta = -r"/>에서 <M x="\tfrac{d}{dt} \tfrac12 \lVert r \rVert^2 = r^\top Dr \, \Delta = -\lVert r \rVert^2"/>이므로 이 도함수를 얻는다. 이 step으로 f가 커질 수도 있으므로, <i>infeasible start
                Newton method</i>의 line search는 f 대신 ‖r‖을 검사한다. Primal 부분은 선형이므로 크기 t인 step에서 정확히 1 − t배가 된다. Full step을 한 번 거친 뒤의 iterate는 모두 제약을 만족한다.
            </p>}/>
            <Example title={t("analytic center", "analytic center")}>
                <T en={<p>
                    Minimize <M x="-\ln x_1 - \ln x_2"/> subject to <M x="x_1 + 2x_2 = 4"/>, starting at the infeasible point (1, 3). The gradient is (−1, −1/3), the Hessian diag(1, 1/9) and the violation 3. Block
                    elimination gives <M x="A H^{-1} A^\top = 1 + 4 \cdot 9 = 37"/> and <M x="37 \nu^+ = 3 - A H^{-1} \nabla f = 3 + 7 = 10"/>, so ν⁺ = 0.2703. Then{" "}
                    <M x="\Delta x = -H^{-1}(\nabla f + A^\top \nu^+) = (0.7297, -1.8649)"/>.
                </p>} ko={<p>
                    <M x="x_1 + 2x_2 = 4"/>를 지키면서 <M x="-\ln x_1 - \ln x_2"/>를 최소화한다. 시작점 (1, 3)은 feasible이 아니다. Gradient는 (−1, −1/3), Hessian은 diag(1, 1/9)이고 제약을 3만큼 어긴다. Block elimination을 하면{" "}
                    <M x="A H^{-1} A^\top = 1 + 4 \cdot 9 = 37"/>, <M x="37 \nu^+ = 3 - A H^{-1} \nabla f = 3 + 7 = 10"/>이므로 ν⁺ = 0.2703이다. 따라서{" "}
                    <M x="\Delta x = -H^{-1}(\nabla f + A^\top \nu^+) = (0.7297, -1.8649)"/>이다.
                </p>}/>
                <table>
                    <caption>{t("Table 2. Iterates, all with step size 1", "표 2. Iterate. Step size는 모두 1이다")}</caption>
                    <thead><tr><th>k</th><th>x₁</th><th>x₂</th><th>ν</th><th>{t("dual residual", "dual residual")}</th><th>{t("primal residual", "primal residual")}</th></tr></thead>
                    <tbody>
                        <tr><th>0</th><td>1</td><td>3</td><td>0</td><td>1.1</td><td>3</td></tr>
                        <tr><th>1</th><td>1.7297</td><td>1.1351</td><td>0.2703</td><td>0.46</td><td>0</td></tr>
                        <tr><th>2</th><td>1.9903</td><td>1.0048</td><td>0.4910</td><td>0.017</td><td>0</td></tr>
                        <tr><th>3</th><td>2.0000</td><td>1.0000</td><td>0.5000</td><td>2.6 × 10⁻⁵</td><td>0</td></tr>
                        <tr><th>4</th><td>2</td><td>1</td><td>0.5</td><td>5.8 × 10⁻¹⁴</td><td>0</td></tr>
                    </tbody>
                </table>
            </Example>

            <h2>{t("Problems over a Horizon", "Horizon이 있는 문제")}</h2>
            <T en={<p>
                The most important KKT system in control is that of a linear plant with a quadratic cost over N steps. The dynamics are the equality constraints, and the matrix consists mostly of zeros:
            </p>} ko={<p>
                제어에서 가장 자주 나오는 KKT system은 선형 plant와 quadratic cost를 N step에 걸쳐 다루는 문제에서 생긴다. Dynamics가 등식 제약이고, 행렬의 성분은 대부분 0이다.
            </p>}/>
            <Equation x="\begin{gathered} \min \; \tfrac12 \sum_{k=0}^{N-1} \big( x_k^\top Q x_k + u_k^\top R u_k \big) + \tfrac12 x_N^\top P_N x_N \\ \text{s.t.} \quad x_{k+1} - A x_k - B u_k = 0, \quad k = 0, \dots, N-1 \end{gathered}" terms={[
                ["x_k, u_k", t("state (n entries) and input (m entries) at step k, x₀ given", "step k의 상태(n개)와 입력(m개). x₀는 주어진다")], ["A, B", t("matrices of the discrete-time plant", "discrete-time plant의 행렬")],
                ["Q, R, P_N", t("weights of the states, of the inputs and of the final state", "상태, 입력, 마지막 상태의 가중치")], ["N", t("horizon", "horizon")],
            ]}/>
            <T en={<p>
                With the multiplier <M x="\nu_{k+1}"/> of the equation for <M x="x_{k+1}"/>, the block rows of K for the last stage are
            </p>} ko={<p>
                <M x="x_{k+1}"/>에 대한 식의 multiplier를 <M x="\nu_{k+1}"/>이라고 하면, 마지막 stage에 해당하는 K의 block row는 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} P_N x_N + \nu_N &= 0 \\ R u_{N-1} - B^\top \nu_N &= 0 \\ Q x_{N-1} + \nu_{N-1} - A^\top \nu_N &= 0 \end{aligned}" terms={[
                ["\\nu_k", t("new term: multiplier of the dynamics that determine xₖ", "새로 추가된 항. xₖ를 결정하는 dynamics의 multiplier")], ["x_N, x_{N-1}, u_{N-1}", t("states and input of the last stage", "마지막 stage의 상태와 입력")],
                ["Q, R, P_N, A, B", t("weights and plant", "가중치와 plant")],
            ]}/>
            <Theorem title={t("elimination by stages is the Riccati recursion", "stage별 소거와 Riccati recursion")}>
                <T en={<p>
                    Eliminating <M x="x_N"/>, <M x="\nu_N"/> and <M x="u_{N-1}"/> leaves the KKT system of the same problem with horizon N − 1 and the final weight
                </p>} ko={<p>
                    <M x="x_N"/>, <M x="\nu_N"/>, <M x="u_{N-1}"/>을 소거하면, horizon이 N − 1이고 마지막 가중치가 다음과 같은 문제의 KKT system이 남는다.
                </p>}/>
                <Equation x="\begin{gathered} P_{N-1} = Q + A^\top P_N A - A^\top P_N B \, (R + B^\top P_N B)^{-1} B^\top P_N A, \\ u_{N-1} = -(R + B^\top P_N B)^{-1} B^\top P_N A \; x_{N-1} \end{gathered}" terms={[
                    ["P_{N-1}", t("weight of the final state after the elimination", "소거한 뒤 마지막 상태의 가중치")], ["R + B^\\top P_N B", <T en={<>pivot block of the input, positive definite for R ≻ 0 and P<sub>N</sub> ⪰ 0</>} ko={<>입력의 pivot block. R ≻ 0, P<sub>N</sub> ⪰ 0이면 positive definite이다</>}/>],
                    ["Q, R, A, B", t("weights and plant", "가중치와 plant")], ["u_{N-1}, x_{N-1}", t("last input and the state in which it is applied", "마지막 입력과 그 입력을 가할 때의 상태")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The first row and the dynamics give <M x="\nu_N = -P_N (A x_{N-1} + B u_{N-1})"/>. In the second row this yields <M x="(R + B^\top P_N B) u_{N-1} + B^\top P_N A x_{N-1} = 0"/>, the stated input. In
                    the third row it yields <M x="(Q + A^\top P_N A) x_{N-1} + A^\top P_N B u_{N-1} + \nu_{N-1} = 0"/>, and after inserting the input <M x="P_{N-1} x_{N-1} + \nu_{N-1} = 0"/>. This has the form of the first row for the horizon
                    N − 1. The other rows do not contain the eliminated variables. ∎
                </p>} ko={<p>
                    첫째 행과 dynamics에서 <M x="\nu_N = -P_N (A x_{N-1} + B u_{N-1})"/>이다. 둘째 행에 대입하면 <M x="(R + B^\top P_N B) u_{N-1} + B^\top P_N A x_{N-1} = 0"/>이고, 여기서 위의 입력을 얻는다. 셋째 행에 대입하면{" "}
                    <M x="(Q + A^\top P_N A) x_{N-1} + A^\top P_N B u_{N-1} + \nu_{N-1} = 0"/>이고, 입력까지 대입하면 <M x="P_{N-1} x_{N-1} + \nu_{N-1} = 0"/>이다. 이는 horizon이 N − 1일 때의 첫째 행과 같은 형태이다. 나머지 행에는 소거한
                    변수가 없다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The <Link to={to("/algo/lqr")}>LQR page</Link> derives the same recursion by dynamic programming. The multiplier has a meaning there: <M x="\nu_k = -P_k x_k"/> is the negative gradient of the cost-to-go. Every
                stage costs O((n + m)³) operations, so the whole elimination costs O(N(n + m)³), whereas a dense factorization of K needs O(N³(2n + m)³). Rao, Wright and Rawlings (1998) use this recursion inside an interior-point method, where the
                inequalities only change Q and R from stage to stage.
            </p>} ko={<p>
                <Link to={to("/algo/lqr")}>LQR 페이지</Link>에서는 같은 recursion을 dynamic programming으로 유도한다. 그 관점에서 multiplier <M x="\nu_k = -P_k x_k"/>는 cost-to-go의 gradient에 음의 부호를 붙인 것이다. Stage마다 O((n + m)³)의 연산이
                들므로 전체 소거에는 O(N(n + m)³)이 든다. K를 dense 행렬로 분해하면 O(N³(2n + m)³)이다. Rao, Wright, Rawlings(1998)는 interior-point method 안에서 이 recursion을 쓴다. 이때 부등식은 stage마다 Q와 R을 바꿀 뿐이다.
            </p>}/>

            <h2>{t("Fill-in and the Elimination Order", "Fill-in과 소거 순서")}</h2>
            <T en={<p>
                Eliminating unknown j subtracts <M x="\ell_{ij} d_j \ell_{kj}"/> from every entry (i, k) for which both factors are nonzero. If K has a zero there, a new nonzero appears in L, called fill-in. The pattern of L is thus
                determined by the order, not by the values, except for accidental cancellation. A matrix with nonzeros only on the diagonal and in the first row and column shows the range: eliminating the first unknown at the beginning fills the
                whole matrix, eliminating it at the end creates no fill-in. If column j of L has <M x="c_j"/> nonzeros below the diagonal, its elimination costs <M x="c_j (c_j + 3)/2"/> multiplications and divisions.
            </p>} ko={<p>
                미지수 j를 소거하면 두 인수가 모두 0이 아닌 자리 (i, k)마다 <M x="\ell_{ij} d_j \ell_{kj}"/>를 뺀다. K에서 0이던 자리에는 L의 새로운 nonzero가 생기며, 이를 fill-in이라고 한다. 우연히 상쇄되는 경우를 제외하면 L의 pattern은 값이
                아니라 순서로 결정된다. 대각 성분과 첫 행, 첫 열만 0이 아닌 행렬에서 그 차이가 뚜렷하다. 첫 미지수를 처음에 소거하면 행렬 전체가 채워지고, 마지막에 소거하면 fill-in이 생기지 않는다. L의 j번째 열에서 대각선 아래의 nonzero가{" "}
                <M x="c_j"/>개이면 이 열의 소거에는 곱셈과 나눗셈이 <M x="c_j (c_j + 3)/2"/>번 든다.
            </p>}/>
            <T en={<ul>
                <li><b>Variables, then multipliers.</b> This is block elimination with <M x="A P^{-1} A^\top"/>, which is block tridiagonal here, since each equation shares variables only with its neighbors. It needs an invertible
                    Q.</li>
                <li><b>Stage by stage, last first.</b> This is the Riccati recursion of the theorem.</li>
                <li><b>States first, inputs last.</b> Eliminating all states through the dynamics leaves a dense matrix for the inputs, the Hessian of the condensed form of the <Link to={to("/algo/mpc")}>MPC page</Link>. The cost grows with
                    N³.</li>
            </ul>} ko={<ul>
                <li><b>변수 다음에 multiplier.</b> <M x="A P^{-1} A^\top"/>를 쓰는 block elimination이다. 각 방정식은 이웃한 방정식하고만 변수를 공유하므로 이 행렬은 block tridiagonal이다. Q가 역행렬을 가져야 한다.</li>
                <li><b>마지막 stage의 변수부터.</b> 위 정리의 Riccati recursion이다.</li>
                <li><b>상태 먼저, 입력 나중.</b> Dynamics로 상태를 모두 소거하면 입력에 대한 dense 행렬이 남는다. 이 행렬은 <Link to={to("/algo/mpc")}>MPC 페이지</Link>에 있는 condensed form의 Hessian이다. 계산량은 N³에 비례하여 커진다.</li>
            </ul>}/>

            <Algorithm code={`def newton(f, A, b, x):                      # x may violate A x = b
    nu = 0
    repeat:
        r = [grad f(x) + A' nu,  A x - b]    # 1
        if |r| < tolerance: return x, nu
        factorize K = [[hess f(x), A'], [A, 0]]   # 2
        dx, dnu = solve K [dx, dnu] = -r     # 3
        t = 1
        while |r(x + t dx, nu + t dnu)| > (1 - 0.1 t) |r|:   # 4
            t = t / 2
        x, nu = x + t dx, nu + t dnu`} steps={[
                {en: "Both parts of the residual are tested. A small gradient of f alone means nothing, because it does not vanish at a constrained minimum.", ko: "Residual의 두 부분을 모두 검사한다. 제약이 있는 최소점에서는 f의 gradient가 0이 아니므로 gradient만으로는 판정할 수 없다."},
                {en: "The elimination order is fixed before the first iteration, since the pattern of K does not change. Only the numbers are recomputed.", ko: "K의 pattern은 바뀌지 않으므로 소거 순서를 첫 반복 전에 정한다. 이후에는 값만 다시 계산한다."},
                {en: "One factorization serves several right-hand sides. Each costs only the two triangular solves, which is used for iterative refinement and for predictor-corrector steps.", ko: "한 번 분해하면 여러 우변에 다시 쓸 수 있다. 우변마다 삼각 연립 방정식 두 개만 풀면 되므로 iterative refinement와 predictor-corrector step에 이용한다."},
                {en: "Outside the domain of f the residual is NaN. The implementation writes the test so that a comparison with NaN rejects the step.", ko: "f의 정의역 밖에서는 residual이 NaN이다. 구현에서는 NaN과 비교하면 step이 거부되도록 조건을 쓴다."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><KktLab/></DemoBoundary>
            <T en={<p>
                The number of blue entries is the same in all three orders, since only their positions differ. In the first two orders each elimination changes entries of the same or a neighboring stage. In the third order the inputs are
                coupled more and more strongly, until their block in the last corner is full. The number of positive and negative pivots is always 5N and 4N, as the inertia theorem states for n + m = 5 variables and 4 equations per stage.
            </p>} ko={<p>
                세 순서에서 파란 성분은 위치만 다르고 개수는 같다. 처음 두 순서에서는 소거할 때마다 같은 stage나 이웃한 stage의 성분만 바뀐다. 셋째 순서에서는 소거가 진행될수록 입력들이 서로 연결되어, 마지막 모서리의 입력 block이 모두 채워진다. 양수
                pivot과 음수 pivot은 항상 5N개와 4N개이다. Stage마다 변수가 n + m = 5개, 방정식이 4개이므로 inertia 정리와 일치한다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 3. Factorization of the KKT matrix of the cart-pole (n = 4, m = 1, diagonal Q)", "표 3. Cart-pole의 KKT matrix 분해(n = 4, m = 1, diagonal Q)")}</caption>
                <thead><tr><th>{t("order", "순서")}</th><th>N</th><th>{t("nonzeros of K", "K의 nonzero")}</th><th>{t("nonzeros of L", "L의 nonzero")}</th><th>{t("multiplications", "곱셈 횟수")}</th></tr></thead>
                <tbody>
                    <tr><th rowSpan={3}>{t("variables, then multipliers", "변수 다음에 multiplier")}</th><td>10</td><td>185</td><td>368</td><td>1373</td></tr>
                    <tr><td>20</td><td>375</td><td>748</td><td>2803</td></tr><tr><td>40</td><td>755</td><td>1508</td><td>5663</td></tr>
                    <tr><th rowSpan={3}>{t("stage by stage", "stage별")}</th><td>10</td><td>185</td><td>440</td><td>1850</td></tr>
                    <tr><td>20</td><td>375</td><td>900</td><td>3810</td></tr><tr><td>40</td><td>755</td><td>1820</td><td>7730</td></tr>
                    <tr><th rowSpan={3}>{t("states first, inputs last", "상태 먼저, 입력 나중")}</th><td>10</td><td>185</td><td>585</td><td>3410</td></tr>
                    <tr><td>20</td><td>375</td><td>1690</td><td>14725</td></tr><tr><td>40</td><td>755</td><td>5400</td><td>80755</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Nonzeros are counted below the diagonal, and multiplications include divisions. In the first two orders the work doubles with the horizon. In the third it grows by factors of 4.3 and 5.5, on the way to the factor 8 of a cubic
                term. The first order is the cheapest here because Q is diagonal, so the elimination of the states creates no fill-in within a stage. A dense factorization at N = 40 would need about 360³/6 ≈ 7.8 million multiplications. All
                orders return the same first input, 9.0426 N for the state (0.3, 0.2, 0, 0). This is the input of the LQR, since the final weight is the solution of the Riccati equation.
            </p>} ko={<p>
                Nonzero는 대각선 아래만 세었고 곱셈 횟수에는 나눗셈이 포함된다. 처음 두 순서에서는 horizon이 두 배가 되면 계산량도 두 배가 된다. 셋째 순서에서는 4.3배, 5.5배로 늘며, N³ 항이 지배하면 8배에 가까워진다. 여기서 첫째 순서의 계산량이 가장 적은 이유는
                Q가 diagonal이어서 상태를 소거할 때 stage 안에 fill-in이 생기지 않기 때문이다. N = 40에서 dense 행렬로 분해하면 곱셈이 약 360³/6 ≈ 780만 번 필요하다. 상태 (0.3, 0.2, 0, 0)에서 구한 첫 입력은 모든 순서에서 9.0426 N으로 같다. 마지막
                가중치가 Riccati equation의 해이므로 이 값은 LQR의 입력과 같다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Dependent constraints.</b> If two rows of A are equal, K is singular although the problem may have a solution. The multipliers are then not unique. Such rows are removed beforehand, for example with a QR factorization of <M x="A^\top"/>, or
                    regularized with −δI.</li>
                <li><b>No curvature on the null space.</b> If <M x="Z^\top P Z"/> is singular, the minimizer is not unique or does not exist. An input without a cost in an MPC problem can cause this.</li>
                <li><b>Small pivots.</b> A fixed order does not prevent small pivots. They produce large entries in L and rounding errors, which refinement can correct only while <M x="\delta \lVert K_\delta^{-1} \rVert < 1"/>.</li>
                <li><b>Inequalities.</b> The method cannot decide which inequalities are active. An active-set method solves a sequence of KKT systems with changing rows, and an <Link to={to("/algo/interior-point")}>interior-point method</Link> one
                    with a fixed pattern and changing weights.</li>
            </ul>} ko={<ul>
                <li><b>종속인 제약.</b> A의 두 행이 같으면 문제에 해가 있어도 K는 singular이고 multiplier는 유일하지 않다. <M x="A^\top"/>의 QR factorization 등으로 이런 행을 미리 없애거나 −δI로 regularization한다.</li>
                <li><b>Null space에서 curvature가 0인 경우.</b> <M x="Z^\top P Z"/>가 singular이면 최소점이 유일하지 않거나 존재하지 않는다. MPC 문제에서 비용이 없는 입력이 있으면 이런 일이 생길 수 있다.</li>
                <li><b>작은 pivot.</b> 순서를 미리 정하면 작은 pivot을 피할 수 없다. 이때 L의 성분이 커지고 반올림 오차가 늘어난다. Iterative refinement는 <M x="\delta \lVert K_\delta^{-1} \rVert < 1"/>인 동안에만 이를 보정한다.</li>
                <li><b>부등식.</b> 이 방법으로는 어떤 부등식이 active인지 정할 수 없다. Active-set method는 행이 바뀌는 KKT system을 차례로 풀고, <Link to={to("/algo/interior-point")}>interior-point method</Link>는 pattern이 고정되고 가중치만 바뀌는
                    KKT system을 차례로 푼다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <T en={<p>
                The code predicts the pattern but stores dense matrices. A solver for production use would store only the nonzeros of L.
            </p>} ko={<p>
                이 코드는 pattern을 계산하지만 행렬은 dense로 저장한다. 실제 solver에서는 L의 nonzero만 저장한다.
            </p>}/>
            <Source files={[{path: "python/copt/convex/kkt.py", code: python}, {path: "document/src/engine/kkt.ts", code: typescript}]}/>
            <References works={["boyd", "nocedal", "bunch", "vanderbei", "rao", "fast"]}/>
        </>
    )
}

export default KktSystems
