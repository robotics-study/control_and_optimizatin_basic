import {T, useTr} from "../../i18n"
import {Equation} from "../../ui/math"
import PageTable from "../../ui/PageTable"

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
                Gradient descent uses first derivatives and depends on the condition number of the problem. Newton&apos;s method also uses second
                derivatives and converges quadratically near the optimum, at the cost of a linear system in every iteration. Interior-point methods
                extend Newton&apos;s method to inequality constraints. The QP solver of this site is an interior-point method, and the MPC and CBF pages
                call it at every sampling instant.
            </p>} ko={<p>
                Gradient descent는 1차 미분만 쓰며 수렴 속도가 문제의 condition number에 좌우된다. Newton&apos;s method는 2차 미분도 쓰고 optimum 근처에서
                quadratic convergence를 보이지만, iteration마다 linear system을 풀어야 한다. Interior-point method는 Newton&apos;s method를 inequality
                constraint가 있는 문제로 확장한다. 이 사이트의 QP solver는 interior-point method이며, MPC와 CBF 페이지는 sampling instant마다 이 solver를
                실행한다.
            </p>}/>

            <PageTable section="algorithms" questions={{
                "descent": {en: "How are the direction and the step size chosen, and how fast is the convergence?", ko: "방향과 step size를 어떻게 정하며, 얼마나 빨리 수렴하는가?"},
                "interior-point": {en: "How are inequality constraints handled with Newton's method?", ko: "Newton's method로 inequality constraint를 어떻게 다루는가?"},
            }}/>
        </>
    )
}

export default Algorithms
