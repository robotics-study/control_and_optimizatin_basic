import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import BarrierLab from "../views/BarrierLab"
import barrier from "../../../python/copt/convex/barrier.py?raw"
import python from "../../../python/copt/convex/qp.py?raw"
import typescript from "../engine/qp.ts?raw"

const InteriorPoint = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Interior-point methods reduce a problem with inequality constraints to a sequence of Newton steps. This page derives the barrier
                method (Boyd and Vandenberghe, 2004, chapter 11) and a primal-dual method for quadratic programs. The latter is the solver used by
                the contact force, MPC and CBF pages.
            </p>} ko={<p>
                Interior-point method는 부등식 제약이 있는 문제를 Newton step의 연속으로 바꾼다. 이 페이지에서는 barrier method(Boyd와
                Vandenberghe, 2004, 11장)와 quadratic program을 위한 primal-dual method를 유도한다. 후자가 contact force, MPC, CBF 페이지에서 쓰는
                solver이다.
            </p>}/>

            <h2>Logarithmic barrier</h2>
            <T en={<p>The constraints are moved into the objective through a function that grows without bound at the boundary:</p>}
               ko={<p>경계에서 무한히 커지는 barrier function을 써서 제약을 objective function으로 옮긴다.</p>}/>
            <Equation x="x^\star(t) = \operatorname*{arg\,min}_x \; t f_0(x) - \sum_{i=1}^{m} \log(-f_i(x))" terms={[
                ["f_0", t("convex objective", "convex objective function")], ["f_i", t("constraint functions, negative inside", "제약 함수. 안쪽에서 음수")],
                ["m", t("number of inequalities", "부등식의 수")], ["t", t("new term: weight of the objective against the barrier", "새로 추가된 항. barrier에 대한 objective function의 가중치")],
                ["x^\\star(t)", t("new term: central point. The central path is the curve of these points for t > 0", "새로 추가된 항. central point. t > 0에 대한 이 점들의 곡선이 central path이다")],
            ]}/>
            <T en={<p>
                Setting the gradient to zero shows that <M x="\lambda_i = -1 / (t f_i(x^\star(t)))"/> satisfies the first KKT condition. This λ is
                dual feasible, and inserting it into the dual function gives a certified gap:
            </p>} ko={<p>
                Gradient를 0으로 두면 <M x="\lambda_i = -1 / (t f_i(x^\star(t)))"/>이 첫 번째 KKT 조건을 만족함을 알 수 있다. 이 λ는 dual
                feasible이며, dual function에 대입하면 gap의 상한이 보장된다.
            </p>}/>
            <Equation x="f_0(x^\star(t)) - p^\star \;\le\; \frac{m}{t}" terms={[
                ["p^\\star", t("optimal value", "optimal value")], ["m / t", t("duality gap at the central point", "central point에서의 duality gap")],
            ]}/>
            <T en={<p>
                The barrier method increases t by a factor μ and re-centres with Newton's method from the previous point. The number of centring
                steps after the first is
            </p>} ko={<p>
                Barrier method는 t를 μ배로 키우고, 직전의 점에서 시작하는 Newton's method로 다시 central point를 구한다. 처음 이후의 centering 횟수는
                다음과 같다.
            </p>}/>
            <Equation x="\left\lceil \frac{\log\big(m / (\epsilon t^{(0)})\big)}{\log \mu} \right\rceil" terms={[
                ["\\epsilon", t("required gap", "요구하는 gap")], ["t^{(0)}", t("initial value of t", "t의 initial value")], ["\\mu", t("new term: growth factor of t", "새로 추가된 항. t의 증가 비율")],
                ["m", t("number of inequalities", "부등식의 수")],
            ]}/>

            <h2>{t("Primal-Dual Method for QPs", "QP를 위한 primal-dual method")}</h2>
            <T en={<p>
                Instead of solving each centring problem exactly, a primal-dual method takes one Newton step on the perturbed KKT conditions and
                updates x, the slacks and the multipliers together:
            </p>} ko={<p>
                Primal-dual method는 centering 문제를 매번 정확히 풀지 않는다. 섭동을 준 KKT 조건에 Newton step을 한 번만 적용하여 x, slack,
                multiplier를 함께 갱신한다.
            </p>}/>
            <Equation x="P x + q + G^\top z + A^\top y = 0, \quad G x + s = h, \quad A x = b, \quad s_i z_i = \sigma \, \tfrac{s^\top z}{m}, \quad s, z > 0" terms={[
                ["P, q", t("quadratic and linear cost", "2차 비용과 1차 비용")], ["G, h", t("inequality constraints Gx ≤ h", "부등식 제약 Gx ≤ h")], ["A, b", t("equality constraints", "등식 제약")],
                ["s", t("new term: slack of the inequalities", "새로 추가된 항. 부등식의 slack")], ["z, y", t("multipliers of the inequalities and equalities", "부등식과 등식의 multiplier")],
                ["\\sigma", t("new term: centring parameter between 0 and 1", "새로 추가된 항. 0과 1 사이의 centering 매개변수")],
            ]}/>
            <T en={<p>
                Eliminating the steps of s and z leaves one symmetric linear system in the steps of x and y, with the matrix{" "}
                <M x="P + G^\top \operatorname{diag}(z/s) \, G"/> in its upper left block. Mehrotra (1992) solves it twice with the same matrix. A
                predictor with σ = 0 measures how much the gap can fall, and the corrector sets σ to the cube of the achieved ratio. The step size keeps s
                and z positive. The start need not be feasible, since the residuals decrease along with the gap.
            </p>} ko={<p>
                s와 z의 step을 소거하면 x와 y의 step에 대한 대칭 선형 방정식 하나가 남고, 그 왼쪽 위 블록은{" "}
                <M x="P + G^\top \operatorname{diag}(z/s) \, G"/>이다. Mehrotra(1992)의 방법은 같은 행렬로 이 식을 두 번 푼다. σ = 0인 predictor로
                gap을 얼마나 줄일 수 있는지 재고, corrector에서는 그 비율의 세제곱을 σ로 쓴다. Step size는 s와 z가 양수로 남도록 정한다. Residual도
                gap과 함께 줄어들므로 시작점이 feasible일 필요는 없다.
            </p>}/>

            <Algorithm code={`def primal_dual(P, q, G, h, A, b):
    x, y ← 0;   z ← 1;   s ← max(h, 1)
    repeat:
        r ← residuals of the KKT conditions
        if r and sᵀz are small: return x, y, z                     # 1
        Δ_aff ← solve the linearised KKT system with σ = 0         # 2
        t_aff ← largest step in (0, 1] that keeps s, z ≥ 0
        σ ← ((s + t_aff Δs_aff)ᵀ(z + t_aff Δz_aff) / sᵀz)³          # 3
        Δ ← solve again with σ and the term Δs_aff ∘ Δz_aff        # 4
        t ← min(1, 0.99 · largest step that keeps s, z ≥ 0)        # 5
        x, y, s, z ← x + tΔx, y + tΔy, s + tΔs, z + tΔz`} steps={[
                {
                    en: "The iteration ends when the residuals and the duality gap fall below the tolerance.",
                    ko: "Residual과 duality gap이 tolerance보다 작아지면 끝낸다.",
                },
                {
                    en: "The predictor is the Newton step towards the optimality conditions without centring.",
                    ko: "Predictor는 centering 없이 optimality condition을 향하는 Newton step이다.",
                },
                {
                    en: "The centring parameter is the cube of the ratio by which the predictor reduces the gap. If the predictor makes little progress, σ is close to one.",
                    ko: "Centering parameter는 predictor가 gap을 줄이는 비율의 세제곱이다. Predictor의 감소량이 작으면 σ가 1에 가까워진다.",
                },
                {
                    en: "The corrector uses the same matrix with a new right-hand side, which adds the centring and the second-order term of s ∘ z.",
                    ko: "Corrector는 같은 행렬에 right-hand side만 바꾸어 푼다. 여기에 centering과 s ∘ z의 2차 항을 더한다.",
                },
                {
                    en: "The factor 0.99 keeps the slacks and multipliers strictly positive.",
                    ko: "계수 0.99는 slack과 multiplier를 양수로 유지한다.",
                },
            ]}/>

            <h2>Demo</h2>
            <T en={<p>The demo solves a linear program over a cube with one corner cut off, with seven inequalities.</p>}
               ko={<p>Demo에서는 모서리 하나를 잘라 낸 정육면체 위의 linear program을 푼다. 부등식은 7개이다.</p>}/>
            <DemoBoundary><BarrierLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 1. Work of the barrier method on the demo problem (t⁽⁰⁾ = 1, gap below 1e-6)", "표 1. Demo 문제에서 barrier method의 계산량(t⁽⁰⁾ = 1, gap 1e-6 미만)")}</caption>
                <thead><tr><th>μ</th><th>2</th><th>5</th><th>20</th><th>100</th></tr></thead>
                <tbody>
                    <tr><th>{t("centring steps", "centering 횟수")}</th><td>24</td><td>11</td><td>7</td><td>5</td></tr>
                    <tr><th>{t("Newton steps in total", "Newton step 합계")}</th><td>51</td><td>63</td><td>37</td><td>34</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The centring counts equal the formula plus the initial step. The total work varies much less than μ does, because a larger μ needs
                more Newton steps per centring. The primal-dual method solves the same problem in 7 iterations, with two solves of one factorisable
                matrix per iteration.
            </p>} ko={<p>
                Centering 횟수는 위 식에 처음 한 번을 더한 값과 일치한다. μ를 키우면 centering 한 번에 필요한 Newton step이 늘어나므로 전체 계산량은
                μ만큼 크게 변하지 않는다. Primal-dual method는 같은 문제를 7회 반복으로 푼다. 반복마다 같은 행렬로 방정식을 두 번 푼다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Interior-point methods are hard to warm start, although consecutive MPC problems are nearly equal. Operator splitting methods such as
                OSQP (Stellato et al., 2020) and active-set methods exploit this better. The solver shown here uses dense matrices and reports
                infeasibility only indirectly, by the divergence of the multipliers or the failure to converge within 40 iterations.
            </p>} ko={<p>
                연속한 MPC 문제는 서로 거의 같지만 interior-point method는 warm start가 어렵다. OSQP(Stellato et al., 2020)와 같은 operator splitting
                방법이나 active-set 방법이 이 점을 더 잘 이용한다. 여기에 보인 solver는 dense matrix를 쓰며, infeasibility는 multiplier의 발산이나
                40회 안에 수렴하지 못한 사실로 간접적으로만 알린다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/convex/qp.py", code: python}, {path: "python/copt/convex/barrier.py", code: barrier},
                {path: "document/src/engine/qp.ts", code: typescript},
            ]}/>
            <References works={["boyd", "nesterov", "mehrotra", "osqp"]}/>
        </>
    )
}

export default InteriorPoint
