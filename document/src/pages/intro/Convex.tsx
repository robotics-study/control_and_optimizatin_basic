import {T, useTr} from "../../i18n"
import {Equation} from "../../ui/math"
import PageTable from "../../ui/PageTable"

const Convex = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                An optimization problem asks for the point that minimises an objective among all points that satisfy the constraints. Such problems are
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
                The section first defines convex sets and convex functions, then combines them into problem classes such as LP, QP and SOCP. Duality
                provides lower bounds on the optimal value and the KKT conditions, which the solvers of the next section use to test optimality.
            </p>} ko={<p>
                이 대분류에서는 convex set과 convex function을 정의하고, 이를 결합하여 LP, QP, SOCP 등의 problem class를 다룬다. Duality에서는 optimal
                value의 lower bound와 KKT 조건을 얻는다. 다음 대분류의 solver는 이 조건으로 optimality를 판정한다.
            </p>}/>

            <PageTable section="convex" questions={{
                "convex-sets": {en: "Which constraint sets are convex, and how is a point projected onto them?", ko: "어떤 constraint set이 convex이고, 점을 그 집합에 어떻게 projection하는가?"},
                "convex-functions": {en: "How is the convexity of a function verified?", ko: "함수의 convexity를 어떻게 판정하는가?"},
                "convex-problems": {en: "Which problem classes exist, and how are contact forces computed as a QP?", ko: "Problem class에는 무엇이 있으며, contact force를 QP로 어떻게 구하는가?"},
                "duality": {en: "How is a lower bound on the optimal value obtained, and when is a point optimal?", ko: "Optimal value의 lower bound를 어떻게 구하며, 어떤 점이 optimal인가?"},
            }}/>
        </>
    )
}

export default Convex
