import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import DescentLab from "../views/DescentLab"
import python from "../../../python/copt/convex/descent.py?raw"
import typescript from "../engine/descent.ts?raw"

const Descent = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Without constraints, minimising a smooth convex function means solving ∇f(x) = 0. This page analyses gradient descent and Newton's
                method (Boyd and Vandenberghe, 2004, chapter 9) and measures both on the functions of the earlier page.
            </p>} ko={<p>
                제약이 없을 때 매끄러운 convex function을 최소화하는 것은 ∇f(x) = 0을 푸는 것과 같다. 이 페이지에서는 gradient descent와 Newton's
                method를 분석하고(Boyd와 Vandenberghe, 2004, 9장), 앞에서 다룬 함수로 두 방법을 측정한다.
            </p>}/>

            <h2>{t("Descent Methods", "Descent method")}</h2>
            <Equation x="x \leftarrow x + t \, \Delta x, \qquad \nabla f(x)^\top \Delta x < 0" terms={[
                ["x", t("current iterate", "현재 iterate")], ["\\Delta x", t("search direction, along which f decreases at first", "search direction. 처음에는 이 방향으로 f가 감소한다")],
                ["t", t("step size", "step size")], ["\\nabla f(x)", t("gradient at x", "x에서의 gradient")],
            ]}/>
            <T en={<p>
                The step size comes from backtracking (Armijo, 1966). Starting at t = 1, t is multiplied by β until the decrease reaches the
                fraction α of the linear prediction:
            </p>} ko={<p>
                Step size는 backtracking으로 정한다(Armijo, 1966). t = 1에서 시작하여, 감소량이 선형 예측의 α배에 이를 때까지 t에 β를 곱한다.
            </p>}/>
            <Equation x="f(x + t \Delta x) \;\le\; f(x) + \alpha \, t \, \nabla f(x)^\top \Delta x" terms={[
                ["\\alpha", t("new term: required fraction of the predicted decrease, between 0 and 0.5", "새로 추가된 항. 예측 감소량 가운데 요구하는 비율. 0과 0.5 사이")],
                ["t", t("step size, reduced by the factor β until the inequality holds", "step size. 부등식이 성립할 때까지 β배로 줄인다")],
                ["\\Delta x", t("search direction", "search direction")],
            ]}/>

            <h2>Gradient descent</h2>
            <T en={<p>
                The direction is <M x="\Delta x = -\nabla f(x)"/>. If the eigenvalues of the Hessian lie between m &gt; 0 and M, the error decreases
                by a constant factor per iteration:
            </p>} ko={<p>
                Search direction은 <M x="\Delta x = -\nabla f(x)"/>이다. Hessian의 eigenvalue가 m &gt; 0과 M 사이에 있으면 오차는 반복마다 일정한 비율로
                줄어든다.
            </p>}/>
            <Equation x="f(x^{(k)}) - p^\star \;\le\; c^k \big( f(x^{(0)}) - p^\star \big), \qquad c = 1 - \min\{ 2 m \alpha, \; 2 \beta \alpha m / M \}" terms={[
                ["x^{(k)}", t("iterate after k steps", "k번째 iterate")], ["p^\\star", t("minimum of f", "f의 최솟값")],
                ["m, M", t("bounds on the eigenvalues of the Hessian", "Hessian eigenvalue의 하한과 상한")],
                ["\\alpha, \\beta", t("parameters of the line search", "line search의 매개변수")], ["c", t("new term: contraction factor", "새로 추가된 항. 한 반복에서 오차가 줄어드는 비율의 상한")],
            ]}/>
            <T en={<p>The number of iterations grows roughly in proportion to the condition number M/m.</p>}
               ko={<p>반복 수는 대략 condition number M/m에 비례하여 늘어난다.</p>}/>

            <h2>Newton's method</h2>
            <T en={<p>Newton's method minimises the second-order model of f around x:</p>} ko={<p>Newton's method는 x 주변에서 f의 2차 모델을 최소화한다.</p>}/>
            <Equation x="\Delta x_{\text{nt}} = -\nabla^2 f(x)^{-1} \nabla f(x), \qquad \lambda(x)^2 = \nabla f(x)^\top \nabla^2 f(x)^{-1} \nabla f(x)" terms={[
                ["\\Delta x_{\\text{nt}}", t("new term: Newton step", "새로 추가된 항. Newton step")], ["\\nabla^2 f(x)", t("Hessian at x", "x에서의 Hessian")],
                ["\\lambda(x)", t("new term: Newton decrement. λ²/2 estimates f(x) − p*", "새로 추가된 항. Newton decrement. λ²/2는 f(x) − p*의 추정값이다")],
            ]}/>
            <T en={<p>
                The step is invariant under affine changes of coordinates, so the conditioning of the Hessian does not matter. Convergence has two
                phases. In the damped phase f decreases by at least a constant per step. Once the gradient is small, full steps are accepted and the
                error is roughly squared in every iteration.
            </p>} ko={<p>
                이 step은 좌표의 affine 변환에 대해 불변이므로 Hessian의 condition number에 영향을 받지 않는다. 수렴은 두 단계로 나뉜다. Damped
                phase에서는 반복마다 f가 적어도 일정한 양만큼 감소한다. Gradient가 충분히 작아지면 t = 1이 그대로 받아들여지고 오차는 반복마다 대략
                제곱으로 줄어든다.
            </p>}/>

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
                    en: "Backtracking shortens the step until the decrease reaches the fraction α of the linear prediction.",
                    ko: "감소량이 선형 근사로 예측한 값의 α배에 이를 때까지 backtracking으로 step size를 줄인다.",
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
                <caption>{t("Table 1. Iterations from (2, 1) until the predicted decrease is below 1e-10, with α = 0.1 and β = 0.5", "표 1. (2, 1)에서 시작하여 예측 감소량이 1e-10보다 작아질 때까지의 반복 수(α = 0.1, β = 0.5)")}</caption>
                <thead><tr><th>f</th><th>gradient descent</th><th>Newton</th></tr></thead>
                <tbody>
                    <tr><th>quadratic, γ = 1</th><td>1</td><td>1</td></tr><tr><th>quadratic, γ = 10</th><td>43</td><td>1</td></tr>
                    <tr><th>quadratic, γ = 100</th><td>546</td><td>1</td></tr><tr><th>log-sum-exp</th><td>13</td><td>6</td></tr>
                    <tr><th>√(1+‖x‖²)</th><td>5</td><td>4</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For the quadratic <M x="\tfrac12(x_1^2 + \gamma x_2^2)"/> the condition number is γ, and the count of gradient descent follows it.
                Newton's method solves any quadratic in one step. For √(1+‖x‖²) the line search is essential. Pure Newton steps from any ‖x‖ &gt; 1
                overshoot and diverge, which can be checked by switching the line search off.
            </p>} ko={<p>
                Quadratic <M x="\tfrac12(x_1^2 + \gamma x_2^2)"/>의 condition number는 γ이며 gradient descent의 반복 수가 이를 따라 늘어난다.
                Newton's method는 어떤 quadratic도 한 번에 푼다. √(1+‖x‖²)에서는 line search가 반드시 필요하다. ‖x‖ &gt; 1에서 시작하는 순수한 Newton
                step은 지나치게 멀리 가서 발산하며, line search를 끄면 이를 확인할 수 있다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                A Newton step requires the Hessian and the solution of a linear system, which costs O(n³) for a dense problem. For large n, as in
                neural networks, first-order methods are preferred. If f is not convex the Hessian may be indefinite and the Newton direction may
                point uphill. The implementation then falls back to the negative gradient.
            </p>} ko={<p>
                Newton step에는 Hessian과 선형 방정식의 풀이가 필요하며, dense한 문제에서 비용은 O(n³)이다. 신경망처럼 n이 큰 문제에서는 1차 방법을
                주로 쓴다. f가 convex가 아니면 Hessian이 indefinite일 수 있고 Newton 방향이 오르막을 향할 수도 있다. 구현에서는 이 경우 음의
                gradient를 쓴다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/descent.py", code: python}, {path: "document/src/engine/descent.ts", code: typescript}]}/>
            <References works={["boyd", "armijo"]}/>
        </>
    )
}

export default Descent
