import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"

const Convex = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                An optimization problem asks for the point that minimizes an objective among all points that satisfy the constraints. Such problems are
                hard in general. If the objective and the feasible set are convex, every local minimum is a global minimum, and efficient algorithms
                with a guarantee on the accuracy exist. Many problems in robotics have this form or are solved as a sequence of problems that do.
            </p>} ko={<p>
                Optimization problem은 제약을 만족하는 점 가운데 objective를 최소로 하는 점을 구하는 문제이다. 일반적으로 이 문제는 풀기 어렵다.
                Objective와 feasible set이 convex이면 모든 local minimum이 global minimum이며, 정확도가 보장되는 효율적인 알고리즘이 있다.
                로보틱스의 많은 문제는 이 형태이거나, 이 형태의 문제를 차례로 풀어 해결한다.
            </p>}/>

            <h2>{t("Standard Form", "Standard form")}</h2>
            <Equation x="\min_x \; f_0(x) \quad \text{s.t.} \quad f_i(x) \le 0, \;\; i = 1, \dots, m, \qquad Ax = b" terms={[
                ["x", t("optimization variable, for example the contact forces of a robot", "optimization variable. 예를 들어 로봇의 contact force")],
                ["f_0", t("convex objective function", "convex objective function")],
                ["f_i", t("convex inequality constraint functions", "convex inequality constraint function")],
                ["A, b", t("matrix and vector of the linear equality constraints", "선형 equality constraint의 행렬과 벡터")],
                ["m", t("number of inequality constraints", "inequality constraint의 수")],
            ]}/>
            <T en={<p>
                A small example shows all the parts. A foot pushes with the normal force x₁ and the tangential force x₂. A controller requests (10, 8) N, but the friction
                coefficient is 0.5, so that <M x="|x_2| \le 0.5 \, x_1"/> must hold. The closest admissible force minimizes{" "}
                <M x="f_0(x) = \tfrac12 (x_1 - 10)^2 + \tfrac12 (x_2 - 8)^2"/>. The objective is a convex quadratic, and the constraint consists of the two linear inequalities{" "}
                <M x="\pm x_2 - 0.5 x_1 \le 0"/>. At the solution (11.2, 5.6) only the inequality with the plus sign is active. The gradient of the objective, (1.2, −2.4), is −2.4 times
                the gradient (−0.5, 1) of this constraint. The factor 2.4 is the Lagrange multiplier. Its sign and the active constraint prove that no better point exists, without a comparison with other
                points.
            </p>} ko={<p>
                작은 예로 각 요소를 확인할 수 있다. 발이 normal force x₁과 접선 방향의 힘 x₂를 낸다. 제어기는 (10, 8) N을 요구하지만 마찰 계수가 0.5이므로{" "}
                <M x="|x_2| \le 0.5 \, x_1"/>을 지켜야 한다. 허용되는 힘 가운데 가장 가까운 힘은{" "}
                <M x="f_0(x) = \tfrac12 (x_1 - 10)^2 + \tfrac12 (x_2 - 8)^2"/>을 최소화한다. Objective는 convex quadratic이고 제약은 두 선형 부등식{" "}
                <M x="\pm x_2 - 0.5 x_1 \le 0"/>이다. 해 (11.2, 5.6)에서는 부호가 +인 부등식만 active이다. Objective의 gradient (1.2, −2.4)는 이 제약의 gradient
                (−0.5, 1)의 −2.4배이다. 2.4가 Lagrange multiplier이다. Multiplier의 부호와 active constraint만으로, 다른 점과 비교하지 않고 더 좋은 점이 없음을 증명할 수 있다.
            </p>}/>

            <h2>{t("Consequences of Convexity", "Convexity의 결과")}</h2>
            <T en={<ul>
                <li><b>Local information is sufficient.</b> The tangent plane of a convex function is a global lower bound. An algorithm that follows the gradient cannot
                    be trapped in a local minimum that is not global.</li>
                <li><b>Optimality can be verified.</b> Multipliers provide a lower bound on the optimal value. If it agrees with the value of the current point, that point is optimal, and
                    otherwise the difference bounds the remaining error.</li>
                <li><b>Infeasibility can be verified.</b> For linear constraints there is always either a feasible point or a vector of multipliers which proves that none exists.</li>
                <li><b>The effort is predictable.</b> The iteration counts of the algorithms in the next section have bounds, which matters for a controller that solves a problem in every
                    sampling period.</li>
            </ul>} ko={<ul>
                <li><b>Local information으로 충분하다.</b> Convex function의 tangent plane은 global lower bound이다. Gradient를 따라가는 알고리즘이 global이 아닌 local
                    minimum에 머무는 일이 없다.</li>
                <li><b>Optimality를 확인할 수 있다.</b> Multiplier에서 optimal value의 lower bound를 얻는다. 이 값이 현재 점의 값과 같으면 그 점은 optimal이고, 다르면 그
                    차이가 남은 오차의 상한이다.</li>
                <li><b>Infeasibility를 확인할 수 있다.</b> 선형 제약에서는 feasible point가 있거나, 없음을 증명하는 multiplier 벡터가 있거나 둘 중 하나이다.</li>
                <li><b>계산량을 예측할 수 있다.</b> 다음 대분류의 알고리즘은 반복 수의 상한이 알려져 있다. Sampling period마다 문제를 푸는 제어기에서는 이 점이 중요하다.</li>
            </ul>}/>

            <h2>{t("Use on This Site", "이 사이트에서의 쓰임")}</h2>
            <table>
                <thead><tr><th>{t("problem", "문제")}</th><th>{t("variable", "변수")}</th><th>{t("form", "형태")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("contact forces of a standing robot", "서 있는 로봇의 contact force")}</th><td>{t("forces at the feet", "발의 힘")}</td><td>QP</td></tr>
                    <tr><th>MPC</th><td>{t("inputs over a horizon", "horizon 안의 입력")}</td><td>{t("QP, if the dynamics are linear", "dynamics가 선형이면 QP")}</td></tr>
                    <tr><th>{t("CBF safety filter", "CBF safety filter")}</th><td>{t("current input", "현재 입력")}</td><td>QP</td></tr>
                    <tr><th>LQR</th><td>{t("feedback gain", "feedback gain")}</td><td>{t("QP without inequalities, solved by the Riccati equation", "부등식이 없는 QP. Riccati equation으로 푼다")}</td></tr>
                    <tr><th>iLQR</th><td>{t("inputs of a nonlinear system", "비선형 시스템의 입력")}</td><td>{t("not convex, a sequence of LQR problems", "convex가 아님. LQR 문제를 차례로 푼다")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The section first defines convex sets and convex functions, then combines them into problem classes such as LP, QP and SOCP. Least squares, the most common
                unconstrained QP, is used to estimate parameters from measurements. Duality
                provides lower bounds on the optimal value and the KKT conditions, which the solvers of the next section use to test optimality. Semidefinite programming extends these results to constraints on symmetric matrices. The pages build on each other and are
                meant to be read in order. Linear algebra (eigenvalues, positive definite matrices, projections) and multivariable calculus are assumed. The proofs are collapsed and
                can be skipped on a first reading.
            </p>} ko={<p>
                이 대분류에서는 convex set과 convex function을 정의하고, 이를 결합하여 LP, QP, SOCP 등의 problem class를 다룬다. 제약이 없는 QP 가운데 가장 자주 쓰는 least squares로는 측정값에서 parameter를 추정한다. Duality에서는 optimal
                value의 lower bound와 KKT 조건을 얻는다. 다음 대분류의 solver는 이 조건으로 optimality를 판정한다. Semidefinite programming은 이 결과를 대칭행렬에 대한 제약으로 확장한다. 각 페이지는 앞 페이지의 결과를 이용하므로 순서대로 읽는 것을
                전제로 한다. 선형대수(eigenvalue, positive definite 행렬, projection)와 다변수 미적분은 안다고 가정한다. 증명은 접혀 있으며 처음 읽을 때는 건너뛰어도 된다.
            </p>}/>

            <PageTable section="convex" questions={{
                "convex-sets": {en: "Which constraint sets are convex, and how is a point projected onto them?", ko: "어떤 constraint set이 convex이고, 점을 그 집합에 어떻게 projection하는가?"},
                "convex-functions": {en: "How is the convexity of a function verified?", ko: "함수의 convexity를 어떻게 판정하는가?"},
                "convex-problems": {en: "Which problem classes exist, and how are contact forces computed as a QP?", ko: "Problem class에는 무엇이 있으며, contact force를 QP로 어떻게 구하는가?"},
                "least-squares": {en: "How are parameters estimated from noisy data, and what helps against poor data and outliers?", ko: "Noise가 있는 데이터에서 parameter를 어떻게 추정하며, 데이터가 부족하거나 outlier가 있으면 어떻게 하는가?"},
                "duality": {en: "How is a lower bound on the optimal value obtained, and when is a point optimal?", ko: "Optimal value의 lower bound를 어떻게 구하며, 어떤 점이 optimal인가?"},
                "semidefinite-programming": {en: "How is a matrix found that satisfies matrix inequalities, for example a Lyapunov function for an uncertain system?", ko: "불확실한 시스템의 Lyapunov function처럼 행렬 부등식을 만족하는 행렬을 어떻게 구하는가?"},
            }}/>
        </>
    )
}

export default Convex
