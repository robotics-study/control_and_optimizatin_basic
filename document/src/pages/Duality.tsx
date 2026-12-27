import {T, useTr} from "../i18n"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import DualLab from "../views/DualLab"
import python from "../../../python/copt/convex/duality.py?raw"
import typescript from "../engine/duality.ts?raw"

const Duality = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Duality assigns a price to every constraint. The prices give a lower bound on the optimal value, a test for optimality, and the
                sensitivity of the optimum to the constraints (Boyd and Vandenberghe, 2004, chapter 5). For a robot finger pressed against a wall
                the price is the contact force, which the demo shows.
            </p>} ko={<p>
                Duality는 제약마다 가격을 매긴다. 이 가격으로 최적값의 하한, 최적성 판정, 제약에 대한 최적값의 민감도를 얻는다(Boyd와
                Vandenberghe, 2004, 5장). 벽에 눌린 로봇 손끝에서 이 가격은 접촉력이며, demo에서 이를 확인한다.
            </p>}/>

            <h2>Lagrangian</h2>
            <T en={<p>For the problem of minimising f₀ subject to fᵢ(x) ≤ 0, the Lagrangian adds the weighted constraints to the objective:</p>}
               ko={<p>fᵢ(x) ≤ 0을 지키며 f₀을 최소화하는 문제에서 Lagrangian은 목적 함수에 제약의 가중합을 더한 것이다.</p>}/>
            <Equation x="L(x, \lambda) = f_0(x) + \sum_{i=1}^{m} \lambda_i f_i(x), \qquad g(\lambda) = \inf_x L(x, \lambda), \qquad \lambda \ge 0" terms={[
                ["f_0", t("objective", "목적 함수")], ["f_i", t("constraint functions, feasible when nonpositive", "제약 함수. 0 이하이면 feasible")],
                ["\\lambda_i", t("new term: multiplier of constraint i", "새로 추가된 항. i번째 제약의 multiplier")],
                ["g", t("new term: dual function, concave even if f₀ is not convex", "새로 추가된 항. dual function. f₀이 convex가 아니어도 concave이다")],
            ]}/>

            <h2>{t("Weak and Strong Duality", "Weak duality와 strong duality")}</h2>
            <T en={<p>Let p* be the optimal value and x̃ any feasible point. Since λᵢ ≥ 0 and fᵢ(x̃) ≤ 0,</p>}
               ko={<p>p*를 최적값, x̃를 임의의 feasible point라고 하자. λᵢ ≥ 0이고 fᵢ(x̃) ≤ 0이므로 다음이 성립한다.</p>}/>
            <Equation x="g(\lambda) \;\le\; L(\tilde x, \lambda) \;=\; f_0(\tilde x) + \sum_i \lambda_i f_i(\tilde x) \;\le\; f_0(\tilde x) \quad\Longrightarrow\quad g(\lambda) \le p^\star" terms={[
                ["\\tilde x", t("any feasible point", "임의의 feasible point")], ["p^\\star", t("optimal value of the primal problem", "primal problem의 최적값")],
                ["g(\\lambda)", t("lower bound supplied by λ", "λ가 주는 하한")],
            ]}/>
            <T en={<p>
                This is weak duality and needs no convexity. The dual problem maximises g over λ ≥ 0 and its value is d*. If the problem is convex and
                some point satisfies the non-affine inequalities strictly (Slater's condition), then d* = p*. The difference f₀(x) − g(λ) for a
                feasible pair is the duality gap. It bounds the suboptimality of x without knowing p*, and solvers use it as a stopping criterion.
            </p>} ko={<p>
                이것이 weak duality이며 convexity가 필요 없다. Dual problem은 λ ≥ 0에서 g를 최대화하는 문제이고 그 값을 d*라고 한다. 문제가
                convex이고 affine이 아닌 부등식을 모두 엄격하게 만족하는 점이 있으면(Slater's condition) d* = p*이다. Feasible한 쌍에서
                f₀(x) − g(λ)를 duality gap이라고 한다. p*를 모르는 채로 x가 최적에서 얼마나 떨어졌는지의 상한을 주므로 solver의 종료 조건으로 쓴다.
            </p>}/>

            <h2>{t("KKT Conditions", "KKT 조건")}</h2>
            <T en={<p>For a convex problem with strong duality, x and λ are optimal if and only if</p>}
               ko={<p>Strong duality가 성립하는 convex problem에서 x와 λ가 최적일 필요충분조건은 다음과 같다.</p>}/>
            <Equation x="\nabla f_0(x) + \sum_i \lambda_i \nabla f_i(x) = 0, \qquad f_i(x) \le 0, \qquad \lambda_i \ge 0, \qquad \lambda_i f_i(x) = 0" terms={[
                ["\\nabla f_0, \\nabla f_i", t("gradients at x", "x에서의 gradient")], ["\\lambda_i", t("multiplier of constraint i", "i번째 제약의 multiplier")],
                ["\\lambda_i f_i(x) = 0", t("new term: complementary slackness, an inactive constraint has price zero", "새로 추가된 항. complementary slackness. 등호가 성립하지 않는 제약의 가격은 0이다")],
            ]}/>

            <h2>{t("Contact Force as a Multiplier", "Multiplier로서의 접촉력")}</h2>
            <T en={<p>
                An impedance-controlled fingertip behaves like a spring attached to its commanded position c. If c lies behind a wall, the finger
                comes to rest where the spring energy is minimal among the positions that do not penetrate:
            </p>} ko={<p>
                Impedance control로 움직이는 손끝은 명령 위치 c에 연결된 스프링처럼 행동한다. c가 벽 너머에 있으면, 손끝은 벽을 침투하지 않는
                위치 가운데 스프링 에너지가 가장 작은 곳에서 멈춘다.
            </p>}/>
            <Equation x="\min_x \; \tfrac{k}{2} \lVert x - c \rVert^2 \;\; \text{s.t.} \;\; n_i^\top x \le h_i \qquad\Longrightarrow\qquad k(c - x) = \sum_i \lambda_i n_i" terms={[
                ["x", t("position of the fingertip", "손끝의 위치")], ["c", t("commanded position", "명령 위치")], ["k", t("stiffness, 200 N/m", "강성. 200 N/m")],
                ["n_i, h_i", t("unit normal into wall i, and its offset", "i번째 벽 안쪽을 향하는 단위 법선과 벽의 위치")],
                ["\\lambda_i", t("force that the finger exerts on wall i, in newtons", "손끝이 i번째 벽을 누르는 힘(N)")],
            ]}/>
            <T en={<p>
                The first KKT condition is the balance of forces. The remaining conditions state that the finger does not penetrate, that walls push
                and never pull, and that a wall that is not touched exerts no force. The multiplier is also the sensitivity{" "}
                <M x="\lambda_i = -\partial p^\star / \partial h_i"/>: moving a wall back by a small distance releases energy equal to force times
                distance.
            </p>} ko={<p>
                첫 번째 KKT 조건은 힘의 평형이다. 나머지 조건은 손끝이 벽을 침투하지 않고, 벽은 밀기만 할 뿐 당기지 않으며, 닿지 않은 벽은 힘을 주지
                않는다는 뜻이다. Multiplier는 민감도 <M x="\lambda_i = -\partial p^\star / \partial h_i"/>이기도 하다. 벽을 조금 뒤로 옮기면 힘과
                거리의 곱만큼 에너지가 줄어든다.
            </p>}/>

            <h2>Dual ascent</h2>
            <T en={<p>
                The gradient of the dual function is the constraint violation at the minimiser of the Lagrangian. Projected gradient ascent therefore
                raises the force of a penetrated wall and lowers the force of a wall that is not reached:
            </p>} ko={<p>
                Dual function의 gradient는 Lagrangian을 최소화하는 점에서의 제약 위반량이다. 따라서 projected gradient ascent는 침투한 벽의 힘을
                키우고 닿지 않은 벽의 힘을 줄인다.
            </p>}/>
            <Equation x="x(\lambda) = c - \tfrac1k \sum_i \lambda_i n_i, \qquad \lambda_i \leftarrow \max\!\big(0, \; \lambda_i + \eta \, (n_i^\top x(\lambda) - h_i)\big)" terms={[
                ["x(\\lambda)", t("minimiser of the Lagrangian for fixed λ", "λ를 고정했을 때 Lagrangian을 최소화하는 점")],
                ["\\eta", t("new term: step size in N/m", "새로 추가된 항. step size(N/m)")], ["n_i^\\top x - h_i", t("penetration depth of wall i", "i번째 벽의 침투 깊이")],
            ]}/>

            <h2>Demo</h2>
            <DualLab/>
            <T en={<p>
                The iterates approach the optimum from inside the walls. They are infeasible until convergence, while g(λ) increases towards p* from
                below. A target in free space leaves all multipliers at zero.
            </p>} ko={<p>
                반복점은 벽 안쪽에서 optimum으로 다가간다. 수렴하기 전에는 infeasible이며, 그동안 g(λ)는 아래에서 p*로 증가한다. 목표가 벽에
                막히지 않은 곳에 있으면 multiplier는 모두 0에 머문다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Dual ascent converges only linearly and recovers a feasible x only in the limit. It also requires the inner minimisation to be easy.
                The interior-point method solves the KKT conditions for x and λ together and needs far fewer iterations. For problems that are not
                convex the gap may stay positive, and the KKT conditions are then not sufficient.
            </p>} ko={<p>
                Dual ascent는 선형으로만 수렴하고, feasible한 x는 극한에서야 얻는다. 안쪽 최소화가 쉬워야 한다는 조건도 있다. Interior-point
                method는 KKT 조건을 x와 λ에 대해 함께 풀며 반복 수가 훨씬 적다. Convex가 아닌 문제에서는 gap이 양수로 남을 수 있고, 이때 KKT 조건은
                충분조건이 아니다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/duality.py", code: python}, {path: "document/src/engine/duality.ts", code: typescript}]}/>
            <References works={["boyd"]}/>
        </>
    )
}

export default Duality
