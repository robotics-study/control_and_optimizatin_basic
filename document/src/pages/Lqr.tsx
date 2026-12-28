import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import LqrLab from "../views/LqrLab"
import python from "../../../python/copt/control/lqr.py?raw"
import typescript from "../engine/lqr.ts?raw"

const Lqr = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The linear quadratic regulator (LQR) is the optimal controller for linear dynamics and a quadratic cost (Kalman, 1960). The solution is
                a constant feedback gain, computed once offline. It balances the cart-pole on this page, and its cost matrix reappears as the
                terminal cost of MPC.
            </p>} ko={<p>
                LQR(linear quadratic regulator)은 선형 dynamics와 2차 비용에 대한 최적 제어기이다(Kalman, 1960). 해는 상수 feedback gain이며 미리
                한 번만 계산한다. 이 페이지에서는 LQR로 cart-pole의 균형을 잡는다. 여기서 구한 비용 행렬은 MPC의 terminal cost로 다시 쓰인다.
            </p>}/>
            <T en={<p>
                A controllable linear system can be given any closed-loop poles by state feedback. The poles, however, do not say how large the
                input becomes, and with several inputs many gains produce the same poles. LQR replaces the choice of poles by the choice of a cost.
                The designer states how undesirable each state and input is, and the gain follows from the minimisation. This page first
                solves the problem with a finite horizon, then lets the horizon grow, and finally examines what the resulting gain guarantees.
            </p>} ko={<p>
                Controllable한 선형 시스템은 state feedback으로 closed-loop pole을 원하는 곳에 둘 수 있다. 그러나 pole만 보아서는 입력이 얼마나 커지는지
                알 수 없고, 입력이 여러 개이면 같은 pole을 만드는 gain도 여러 개이다. LQR에서는 pole 대신 비용을 정한다. 설계자가 상태와 입력의 크기에
                각각 얼마의 비용을 매길지 정하면 최소화 문제의 해로 gain이 나온다. 이 페이지에서는 먼저 유한한 horizon의 문제를 풀고, horizon을 무한히 늘린 다음,
                이렇게 얻은 gain이 무엇을 보장하는지 살펴본다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="\min_{u_0, u_1, \dots} \; \sum_{k=0}^{\infty} \big( x_k^\top Q x_k + u_k^\top R u_k \big) \quad \text{s.t.} \quad x_{k+1} = A x_k + B u_k" terms={[
                ["x_k", t("state at step k: cart position, pole angle and their rates", "step k의 상태. 카트의 위치, 막대의 각도와 각각의 속도")], ["u_k", t("force on the cart", "카트에 가하는 힘")],
                ["A, B", t("dynamics linearised at the upright state, exactly discretised with 0.05 s", "upright position에서 선형화하고 0.05초로 정확히 이산화한 dynamics")],
                ["Q", t("positive semidefinite state cost", "positive semidefinite인 상태 비용")], ["R", t("positive definite input cost", "positive definite인 입력 비용")],
            ]}/>
            <T en={<p>
                Given are A, B, Q, R and the initial state x₀, which is measured without error. Sought is the input sequence with the smallest cost.
                No limit is placed on inputs or states. Two properties of the data decide whether the problem has a useful solution.
            </p>} ko={<p>
                A, B, Q, R과 오차 없이 측정한 초기 상태 x₀이 주어지고, 비용이 가장 작은 입력 sequence를 구한다. 입력과 상태에는 제한이 없다. 이 문제에 쓸모
                있는 해가 있는지는 다음 두 성질로 결정된다.
            </p>}/>
            <Definition title={t("stabilisable and detectable", "stabilizable과 detectable")}>
                <T en={<p>
                    A matrix is called Schur if all its eigenvalues lie strictly inside the unit circle. The pair (A, B) is <b>stabilisable</b> if a matrix F
                    exists for which A − BF is Schur. With a factorisation <M x="Q = C^\top C"/>, the pair (A, C) is <b>detectable</b> if a matrix G exists for
                    which A − GC is Schur. The first property says that the input can act on every mode that does not decay by itself. The second says that every such mode
                    appears in the cost.
                </p>} ko={<p>
                    모든 eigenvalue가 단위원의 내부에 있는 행렬을 Schur라고 한다. A − BF가 Schur인 행렬 F가 있으면 (A, B)는 <b>stabilizable</b>이다.{" "}
                    <M x="Q = C^\top C"/>로 분해했을 때 A − GC가 Schur인 행렬 G가 있으면 (A, C)는 <b>detectable</b>이다. 첫째 성질은 스스로 감쇠하지 않는 모든 mode에
                    입력이 작용할 수 있다는 뜻이고, 둘째 성질은 그러한 mode가 모두 비용에 나타난다는 뜻이다.
                </p>}/>
            </Definition>

            <h2>{t("Finite Horizon and Dynamic Programming", "Finite horizon과 dynamic programming")}</h2>
            <T en={<p>
                Consider first N steps with a cost on the final state. The cost-to-go <M x="V_k(x)"/> is the smallest cost that can still be
                achieved from state x at step k. Whatever input is chosen at step k, the remaining inputs must be optimal for the state it leads to, because otherwise
                they could be replaced by better ones. This principle of optimality gives a recursion that runs backwards in time:
            </p>} ko={<p>
                먼저 step이 N개이고 마지막 상태에 비용이 붙는 문제를 생각한다. Cost-to-go <M x="V_k(x)"/>는 step k의 상태 x에서 앞으로 얻을 수 있는 가장 작은 비용이다.
                Step k에서 어떤 입력을 고르든, 나머지 입력은 그 결과로 도달한 상태에서 최적이어야 한다. 그렇지 않다면 더 나은 입력으로 바꿀 수 있기 때문이다.
                이를 principle of optimality라고 하며, 여기서 시간을 거슬러 계산하는 재귀식이 나온다.
            </p>}/>
            <Equation x="V_N(x) = x^\top Q_f x, \qquad V_k(x) = \min_u \; \big[ x^\top Q x + u^\top R u + V_{k+1}(Ax + Bu) \big]" terms={[
                ["V_k", t("new term: cost-to-go at step k", "새로 추가된 항. step k의 cost-to-go")], ["Q_f", t("new term: positive semidefinite cost of the final state", "새로 추가된 항. positive semidefinite인 마지막 상태의 비용")],
                ["N", t("number of steps", "step 수")], ["x, u", t("state and input at step k", "step k의 상태와 입력")], ["A, B, Q, R", t("dynamics and costs as above", "위에서 정의한 dynamics와 비용")],
            ]}/>
            <Theorem title={t("finite-horizon LQR", "finite-horizon LQR")}>
                <T en={<p>For every k the cost-to-go is quadratic, <M x="V_k(x) = x^\top P_k x"/> with <M x="P_k \succeq 0"/>. Starting from <M x="P_N = Q_f"/>, the matrices and the unique optimal inputs are</p>}
                   ko={<p>모든 k에서 cost-to-go는 2차 함수 <M x="V_k(x) = x^\top P_k x"/>이고 <M x="P_k \succeq 0"/>이다. <M x="P_N = Q_f"/>에서 시작하여 이 행렬과 유일한 최적 입력은 다음과 같다.</p>}/>
                <Equation x="\begin{aligned} u_k &= -K_k x_k, \qquad K_k = (R + B^\top P_{k+1} B)^{-1} B^\top P_{k+1} A \\ P_k &= Q + A^\top P_{k+1} (A - B K_k) \end{aligned}" terms={[
                    ["K_k", t("new term: optimal feedback gain at step k", "새로 추가된 항. step k의 최적 feedback gain")], ["P_k", t("new term: cost-to-go matrix at step k", "새로 추가된 항. step k의 cost-to-go 행렬")],
                    ["A, B, Q, R", t("dynamics and costs as above", "위에서 정의한 dynamics와 비용")],
                ]}/>
            </Theorem>
            <Proof title={t("backward induction and completion of the square", "backward induction과 completing the square")}>
                <T en={<p>
                    The claim holds at k = N by definition. Assume that it holds at k + 1 and write P for <M x="P_{k+1}"/> and <M x="S = R + B^\top P B"/>. S is
                    positive definite, because R is and <M x="B^\top P B \succeq 0"/>, and therefore invertible. Expanding the terms of the Bellman recursion that contain u and using <M x="B^\top P A = S K"/>, which is the
                    definition of K, gives
                </p>} ko={<p>
                    k = N에서는 정의에 의해 성립한다. k + 1에서 성립한다고 가정하고 <M x="P_{k+1}"/>을 P로, <M x="R + B^\top P B"/>를 S로 적는다. R이 positive definite이고{" "}
                    <M x="B^\top P B \succeq 0"/>이므로 S도 positive definite이고 역행렬이 있다. 재귀식에서 u가 들어 있는 항을 전개하고 K의 정의인{" "}
                    <M x="B^\top P A = S K"/>를 쓰면 다음을 얻는다.
                </p>}/>
                <Equation x="\begin{aligned} & u^\top R u + (Ax + Bu)^\top P (Ax + Bu) \\ &= u^\top S u + 2 u^\top S K x + x^\top A^\top P A x \\ &= (u + Kx)^\top S (u + Kx) + x^\top (A^\top P A - K^\top S K) x \end{aligned}" terms={[
                    ["S", t("new term: Hessian factor R + BᵀPB of the one-step problem", "새로 추가된 항. 한 step 문제의 Hessian에 해당하는 R + BᵀPB")], ["K", t("gain Kₖ", "gain Kₖ")], ["P", t("cost-to-go matrix of step k + 1", "step k + 1의 cost-to-go 행렬")],
                    ["x, u", t("state and input at step k", "step k의 상태와 입력")], ["A, B, R", t("dynamics and input cost", "dynamics와 입력 비용")],
                ]}/>
                <T en={<p>
                    Only the first term depends on u. It is nonnegative and vanishes exactly for u = −Kx, which is therefore the unique minimiser. The
                    remaining terms give <M x="P_k = Q + A^\top P A - K^\top S K"/>. Since <M x="K^\top S K = A^\top P B K"/>, this equals <M x="Q + A^\top P (A - BK)"/>.
                    Finally <M x="V_k"/> is a minimum of nonnegative costs, so <M x="P_k \succeq 0"/>. ∎
                </p>} ko={<p>
                    u에 의존하는 항은 첫째 항뿐이다. 이 항은 0 이상이고 u = −Kx에서만 0이 되므로 u = −Kx가 유일한 minimizer이다. 나머지 항에서{" "}
                    <M x="P_k = Q + A^\top P A - K^\top S K"/>를 얻는다. <M x="K^\top S K = A^\top P B K"/>이므로 이는 <M x="Q + A^\top P (A - BK)"/>와 같다. 또한{" "}
                    <M x="V_k"/>는 0 이상인 비용의 최솟값이므로 <M x="P_k \succeq 0"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The gains depend on the step but not on the state. They can be computed before the system moves, and the result is a feedback law
                although the problem asked only for an input sequence. The term <M x="A^\top P_{k+1} A"/> is the cost of applying no input at step k, and{" "}
                <M x="K_k^\top S K_k"/> is the amount by which the optimal input reduces it.
            </p>} ko={<p>
                Gain은 step에 따라 다르지만 상태에는 의존하지 않는다. 따라서 시스템이 움직이기 전에 계산해 둘 수 있으며, 문제에서는 입력 sequence를 구했지만 해는
                feedback law로 나온다. <M x="A^\top P_{k+1} A"/>는 step k에서 입력을 주지 않을 때의 비용이고, <M x="K_k^\top S K_k"/>는 최적 입력으로 줄어드는
                비용이다.
            </p>}/>
            <Example title={t("an unstable scalar system", "불안정한 scalar 시스템")}>
                <T en={<p>
                    Let <M x="x_{k+1} = 2 x_k + u_k"/> with <M x="Q = R = Q_f = 1"/>. For scalars the recursion is <M x="K = 2p/(1 + p)"/> and{" "}
                    <M x="p_{\text{new}} = 1 + 2p(2 - K) = 1 + 4p/(1 + p)"/>, where p is the value of the following step.
                </p>} ko={<p>
                    <M x="x_{k+1} = 2 x_k + u_k"/>이고 <M x="Q = R = Q_f = 1"/>이라고 하자. Scalar에서 재귀식은 <M x="K = 2p/(1 + p)"/>와{" "}
                    <M x="p_{\text{new}} = 1 + 2p(2 - K) = 1 + 4p/(1 + p)"/>이다. p는 다음 step의 값이다.
                </p>}/>
                <table>
                    <caption>{t("Backward recursion. The row j uses the cost matrix with j steps to go after the input is applied.", "Backward recursion. 행 j에서는 입력을 적용한 뒤 j step이 남았을 때의 비용 p를 쓴다.")}</caption>
                    <thead><tr><th>j</th><th>p</th><th>K = 2p/(1+p)</th><th>2 − K</th><th>{t("next p", "다음 p")}</th></tr></thead>
                    <tbody>
                        <tr><th>0</th><td>1</td><td>1</td><td>1</td><td>1 + 4/2 = 3</td></tr>
                        <tr><th>1</th><td>3</td><td>1.5</td><td>0.5</td><td>1 + 12/4 = 4</td></tr>
                        <tr><th>2</th><td>4</td><td>1.6</td><td>0.4</td><td>1 + 16/5 = 4.2</td></tr>
                        <tr><th>3</th><td>4.2</td><td>1.6154</td><td>0.3846</td><td>4.2308</td></tr>
                        <tr><th>∞</th><td>4.2361</td><td>1.6180</td><td>0.3820</td><td>4.2361</td></tr>
                    </tbody>
                </table>
                <T en={<p>
                    For N = 3 the gains are applied in the order 1.6, 1.5, 1. From x₀ = 1 they give the inputs −1.6, −0.6, −0.2 and the states 0.4,
                    0.2, 0.2. The cost is (1 + 2.56) + (0.16 + 0.36) + (0.04 + 0.04) + 0.04 = 4.2, which is <M x="P_0 x_0^2"/>. The gain decreases near the
                    end because a remaining deviation can no longer grow for many steps.
                </p>} ko={<p>
                    N = 3이면 gain은 1.6, 1.5, 1의 순서로 적용된다. x₀ = 1에서 입력은 −1.6, −0.6, −0.2이고 상태는 0.4, 0.2, 0.2가 된다. 비용은 (1 + 2.56) + (0.16 + 0.36)
                    + (0.04 + 0.04) + 0.04 = 4.2로 <M x="P_0 x_0^2"/>과 같다. 마지막에 가까울수록 남은 deviation이 커질 step이 적으므로 gain이 작아진다.
                </p>}/>
                <T en={<p>
                    The last row solves <M x="p = 1 + 4p/(1 + p)"/>, that is <M x="p^2 - 4p - 1 = 0"/>. Its roots are <M x="2 \pm \sqrt 5"/>, and only{" "}
                    <M x="2 + \sqrt 5"/> is nonnegative. The distance to it falls by a factor of about <M x="0.382^2 = 0.146"/> per row.
                </p>} ko={<p>
                    마지막 행은 <M x="p = 1 + 4p/(1 + p)"/>, 즉 <M x="p^2 - 4p - 1 = 0"/>의 해이다. 근은 <M x="2 \pm \sqrt 5"/>이고 0 이상인 것은{" "}
                    <M x="2 + \sqrt 5"/>뿐이다. 이 값과의 차이는 한 행마다 약 <M x="0.382^2 = 0.146"/>배로 줄어든다.
                </p>}/>
            </Example>

            <h2>{t("Riccati Equation", "Riccati equation")}</h2>
            <T en={<p>
                The table suggests that the gain far from the end no longer depends on the step. For the infinite horizon the cost-to-go is then the same function{" "}
                <M x="V(x) = x^\top P x"/> at every step, and the recursion becomes an equation for P, the discrete algebraic Riccati equation:
            </p>} ko={<p>
                위의 표를 보면 마지막에서 먼 step의 gain은 step에 의존하지 않게 된다. Horizon이 무한하면 cost-to-go는 모든 step에서 같은 함수{" "}
                <M x="V(x) = x^\top P x"/>이고, 재귀식은 P에 대한 방정식이 된다. 이를 discrete algebraic Riccati equation이라고 한다.
            </p>}/>
            <Equation x="u = -Kx, \quad K = (R + B^\top P B)^{-1} B^\top P A, \qquad P = Q + A^\top P (A - BK)" terms={[
                ["K", t("new term: constant optimal feedback gain", "새로 추가된 항. 상수인 최적 feedback gain")], ["P", t("new term: cost-to-go matrix of the infinite horizon", "새로 추가된 항. infinite horizon의 cost-to-go 행렬")],
                ["A, B, Q, R", t("dynamics and costs as above", "위에서 정의한 dynamics와 비용")],
            ]}/>
            <Theorem title={t("infinite-horizon LQR", "infinite-horizon LQR")}>
                <T en={<p>
                    Let <M x="Q = C^\top C \succeq 0"/>, <M x="R \succ 0"/>, (A, B) stabilisable and (A, C) detectable. Then the Riccati equation has exactly one positive semidefinite
                    solution P. The recursion converges to it for every start <M x="P_N = Q_f \succeq 0"/>. The feedback u = −Kx attains the smallest possible cost{" "}
                    <M x="x_0^\top P x_0"/>, and A − BK is Schur.
                </p>} ko={<p>
                    <M x="Q = C^\top C \succeq 0"/>, <M x="R \succ 0"/>이고 (A, B)가 stabilizable, (A, C)가 detectable이라고 하자. 그러면 Riccati equation의 positive
                    semidefinite인 해 P는 정확히 하나이다. 재귀식은 모든 <M x="P_N = Q_f \succeq 0"/>에서 이 해로 수렴한다. Feedback u = −Kx의 비용은 가능한 최솟값{" "}
                    <M x="x_0^\top P x_0"/>이고, A − BK는 Schur이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>1. A limit exists.</b> Let <M x="x^\top P^{(N)} x"/> be the optimal cost of N steps with <M x="Q_f = 0"/>. A problem with one more step has an additional
                        nonnegative term, so <M x="x^\top P^{(N)} x"/> does not decrease with N. By stabilisability some F makes A − BF Schur. With u = −Fx the
                        state decays geometrically, the infinite sum is finite and it bounds all <M x="x^\top P^{(N)} x"/>. A nondecreasing bounded sequence
                        converges. This holds for every x, hence for every entry of the symmetric matrix. Call the limit P. Both sides of the recursion are continuous
                        in P because S is positive definite, so P satisfies the Riccati equation.
                    </p>
                    <p>
                        <b>2. Optimality.</b> For any input sequence the infinite cost is at least the cost of its first N steps, hence at least{" "}
                        <M x="x_0^\top P^{(N)} x_0"/>, and with N → ∞ at least <M x="x_0^\top P x_0"/>. For u = −Kx the Riccati equation says that one step costs{" "}
                        <M x="x_k^\top P x_k - x_{k+1}^\top P x_{k+1}"/>. The sum over N steps is <M x="x_0^\top P x_0 - x_N^\top P x_N \le x_0^\top P x_0"/>. The bound is attained.
                    </p>
                    <p>
                        <b>3. Stability.</b> Since the sum of the terms <M x="\lVert C x_k \rVert^2 + u_k^\top R u_k"/> is finite, <M x="C x_k \to 0"/> and <M x="u_k \to 0"/>. By
                        detectability some G makes A − GC Schur, and <M x="x_{k+1} = (A - GC) x_k + G C x_k + B u_k"/>. This is a stable linear system driven by inputs that vanish, so <M x="x_k \to 0"/>.
                        This holds from every x₀, so A − BK is Schur.
                    </p>
                    <p>
                        <b>4. Every start and uniqueness.</b> Let the horizon problem end with the cost <M x="Q_f \succeq 0"/>. Its optimal cost is at least{" "}
                        <M x="x^\top P^{(N)} x"/>. It is at most the cost of u = −Kx, which is <M x="x^\top P x + x_N^\top (Q_f - P) x_N"/> by step 2. Because{" "}
                        <M x="x_N \to 0"/>, both bounds converge to <M x="x^\top P x"/>. If <M x="\hat P"/> is another positive semidefinite solution, the recursion started at <M x="\hat P"/> stays there and
                        also converges to P, so <M x="\hat P"/> = P. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <b>1. 극한의 존재.</b> <M x="Q_f = 0"/>인 N step 문제의 최적 비용을 <M x="x^\top P^{(N)} x"/>라고 하자. Step이 하나 더 있으면 0 이상인 항이 더해지므로
                        이 값은 N에 대해 감소하지 않는다. Stabilizable이므로 A − BF가 Schur인 F가 있다. u = −Fx를 쓰면 상태가 기하급수적으로 감쇠하여 무한합이 유한하고, 이
                        값이 모든 <M x="x^\top P^{(N)} x"/>의 상한이 된다. 감소하지 않고 위로 유계인 수열은 수렴한다. 모든 x에서 그러하므로 symmetric matrix의 모든 성분이
                        수렴한다. 극한을 P라고 하자. S가 positive definite이므로 재귀식의 양변은 P에 대해 연속이고, 따라서 P는 Riccati equation을 만족한다.
                    </p>
                    <p>
                        <b>2. Optimality.</b> 어떤 입력 sequence든 무한합은 처음 N step의 비용 이상이므로 <M x="x_0^\top P^{(N)} x_0"/> 이상이고, N → ∞이면{" "}
                        <M x="x_0^\top P x_0"/> 이상이다. u = −Kx일 때 Riccati equation에 의해 한 step의 비용은 <M x="x_k^\top P x_k - x_{k+1}^\top P x_{k+1}"/>이다. N step을 더하면{" "}
                        <M x="x_0^\top P x_0 - x_N^\top P x_N \le x_0^\top P x_0"/>이므로 하한과 일치한다.
                    </p>
                    <p>
                        <b>3. 안정성.</b> <M x="\lVert C x_k \rVert^2 + u_k^\top R u_k"/>의 합이 유한하므로 <M x="C x_k \to 0"/>이고 <M x="u_k \to 0"/>이다. Detectable이므로 A − GC가
                        Schur인 G가 있고 <M x="x_{k+1} = (A - GC) x_k + G C x_k + B u_k"/>로 쓸 수 있다. 이는 0으로 수렴하는 입력을 받는 안정한 선형 시스템이므로{" "}
                        <M x="x_k \to 0"/>이다. 모든 x₀에서 그러하므로 A − BK는 Schur이다.
                    </p>
                    <p>
                        <b>4. 임의의 초기값과 유일성.</b> 마지막 비용이 <M x="Q_f \succeq 0"/>인 문제의 최적 비용은 <M x="x^\top P^{(N)} x"/> 이상이다. 또한 u = −Kx의 비용 이하이며, 2번에
                        의해 그 값은 <M x="x^\top P x + x_N^\top (Q_f - P) x_N"/>이다. <M x="x_N \to 0"/>이므로 두 값은 모두 <M x="x^\top P x"/>로 수렴한다. Positive
                        semidefinite인 다른 해 <M x="\hat P"/>가 있다면, <M x="\hat P"/>에서 시작한 재귀식은 <M x="\hat P"/>에 머물면서 P로 수렴하므로 <M x="\hat P"/> = P이다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                Detectability cannot be omitted. Set Q = 0 in the scalar example. The recursion started at p = 0 stays at p = 0 and gives K = 0. This is optimal,
                because doing nothing costs nothing, but the closed loop <M x="x_{k+1} = 2x_k"/> diverges. The equation has a second solution p = 3, which gives K = 1.5 and the stable closed loop{" "}
                <M x="x_{k+1} = 0.5 x_k"/>. A growing mode that the cost does not contain is thus left unstable.
            </p>} ko={<p>
                Detectable이라는 조건은 뺄 수 없다. Scalar 예제에서 Q = 0으로 두자. p = 0에서 시작한 재귀식은 p = 0에 머물고 K = 0이 된다. 입력을 주지 않으면
                비용이 0이므로 이는 최적이지만 closed loop <M x="x_{k+1} = 2x_k"/>는 발산한다. 방정식에는 또 다른 해 p = 3이 있으며, 이때 K = 1.5이고 closed loop{" "}
                <M x="x_{k+1} = 0.5 x_k"/>는 안정하다. 이와 같이 비용에 나타나지 않는 불안정한 mode는 불안정한 채로 남을 수 있다.
            </p>}/>

            <h2>{t("Properties", "성질")}</h2>
            <T en={<p>
                V decreases along the closed loop by <M x="x^\top (Q + K^\top R K) x"/> per step, so P is also a Lyapunov matrix. Only the ratio of Q
                to R matters. Scaling both by the same factor changes P but not K. A small R permits large forces and gives a fast response.
            </p>} ko={<p>
                Closed loop에서 V는 step마다 <M x="x^\top (Q + K^\top R K) x"/>만큼 감소하므로 P는 Lyapunov 행렬이기도 하다. 결과는 Q와 R의 비율에만
                의존한다. 둘을 같은 배수로 키우면 P는 변하지만 K는 변하지 않는다. R이 작으면 큰 힘을 허용하여 응답이 빨라진다.
            </p>}/>
            <T en={<p>
                The two limits are visible in the scalar example. For R → 0 the gain tends to 2, and the state reaches zero in one step. For
                R → ∞ the gain does not vanish but tends to 1.5, the smallest effort that keeps an unstable system bounded. The closed-loop pole is then 1/2, the
                reciprocal of the open-loop pole 2. If the open loop is stable instead, the gain tends to zero.
            </p>} ko={<p>
                두 극한은 scalar 예제에서 확인할 수 있다. R → 0이면 gain은 2에 가까워지고 상태는 한 step 만에 0이 된다. R → ∞이면 gain은 0이 아니라 1.5에
                가까워진다. 불안정한 시스템을 안정화하는 데 드는 최소한의 입력이다. 이때 closed-loop pole은 1/2로, open-loop pole 2의 역수이다. Open loop가 안정한 시스템이라면
                gain은 0에 가까워진다.
            </p>}/>

            <h2>{t("Continuous Time", "Continuous time")}</h2>
            <T en={<p>
                Many textbooks state LQR for <M x="\dot x = Ax + Bu"/> and an integral cost. The result can be obtained from the discrete one. Replace A by{" "}
                <M x="I + A\,dt"/>, B by <M x="B\,dt"/>, Q by <M x="Q\,dt"/> and R by <M x="R\,dt"/>, cancel P, divide by dt and let dt → 0. The recursion becomes the continuous-time algebraic Riccati
                equation (CARE):
            </p>} ko={<p>
                많은 교과서에서는 <M x="\dot x = Ax + Bu"/>와 적분으로 나타낸 비용에 대해 LQR을 다룬다. 이 결과는 discrete-time 결과에서 얻을 수 있다. A를{" "}
                <M x="I + A\,dt"/>로, B를 <M x="B\,dt"/>로, Q를 <M x="Q\,dt"/>로, R을 <M x="R\,dt"/>로 바꾸고 양변의 P를 소거한 뒤 dt로 나누어 dt → 0으로 보낸다. 그러면
                재귀식은 continuous-time algebraic Riccati equation(CARE)이 된다.
            </p>}/>
            <Equation x="\begin{gathered} \min_u \int_0^\infty \! \big( x^\top Q x + u^\top R u \big) dt, \qquad u = -Kx, \quad K = R^{-1} B^\top P, \\ A^\top P + P A - P B R^{-1} B^\top P + Q = 0 \end{gathered}" terms={[
                ["A, B", t("matrices of the continuous-time dynamics ẋ = Ax + Bu", "continuous-time dynamics ẋ = Ax + Bu의 행렬")], ["Q, R", t("cost rates of state and input", "상태와 입력에 대한 단위 시간당 비용")],
                ["P", t("cost-to-go matrix", "cost-to-go 행렬")], ["K", t("continuous-time optimal gain", "continuous-time의 최적 gain")], ["x, u", t("state and input as functions of time", "시간의 함수인 상태와 입력")],
            ]}/>
            <Proof title={t("optimality among all inputs that drive the state to zero", "상태를 0으로 보내는 모든 입력 중에서의 optimality")}>
                <T en={<p>
                    Let P solve the CARE and let u be any input with x(t) → 0. Differentiating <M x="x^\top P x"/> along the trajectory gives{" "}
                    <M x="x^\top(A^\top P + PA)x + 2u^\top B^\top P x"/>. Substituting the CARE and <M x="B^\top P = RK"/> turns this into{" "}
                    <M x="-x^\top Q x + x^\top K^\top R K x + 2 u^\top R K x"/>, which equals <M x="-x^\top Q x - u^\top R u + (u + Kx)^\top R (u + Kx)"/>. Integration over time, with{" "}
                    <M x="x(\infty) = 0"/>, shows that the cost is <M x="x_0^\top P x_0 + \int (u + Kx)^\top R (u + Kx)\, dt"/>. The integral is zero only for u = −Kx.
                    If A − BK has all eigenvalues in the open left half-plane, this feedback itself satisfies x(t) → 0 and is optimal. ∎
                </p>} ko={<p>
                    P가 CARE의 해이고 u는 x(t) → 0이 되게 하는 임의의 입력이라고 하자. Trajectory를 따라 <M x="x^\top P x"/>를 미분하면{" "}
                    <M x="x^\top(A^\top P + PA)x + 2u^\top B^\top P x"/>이다. CARE와 <M x="B^\top P = RK"/>를 대입하면{" "}
                    <M x="-x^\top Q x + x^\top K^\top R K x + 2 u^\top R K x"/>이고, 이는 <M x="-x^\top Q x - u^\top R u + (u + Kx)^\top R (u + Kx)"/>와 같다.{" "}
                    <M x="x(\infty) = 0"/>이므로 시간에 대해 적분하면 비용은 <M x="x_0^\top P x_0 + \int (u + Kx)^\top R (u + Kx)\, dt"/>이다. 적분항은 u = −Kx일 때만 0이다. A − BK의 모든
                    eigenvalue가 left half-plane의 내부에 있으면 이 feedback도 x(t) → 0을 만족하므로 최적이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("position control of a unit mass", "단위 질량의 위치 제어")}>
                <T en={<p>
                    Let <M x="\ddot y = u"/> with the cost rate <M x="q y^2 + r u^2"/>. With the entries <M x="p_1, p_2, p_3"/> of P (<M x="p_2"/> off the diagonal), the CARE consists
                    of three scalar equations: <M x="q = p_2^2/r"/>, <M x="p_1 = p_2 p_3/r"/> and <M x="2p_2 = p_3^2/r"/>. Hence <M x="p_2 = \sqrt{qr}"/>,{" "}
                    <M x="p_3 = \sqrt{2 r p_2}"/>, and
                </p>} ko={<p>
                    <M x="\ddot y = u"/>이고 단위 시간당 비용이 <M x="q y^2 + r u^2"/>이라고 하자. P의 성분을 <M x="p_1, p_2, p_3"/>이라고 하면(<M x="p_2"/>는 대각선 밖의
                    성분) CARE는 세 개의 scalar 식 <M x="q = p_2^2/r"/>, <M x="p_1 = p_2 p_3/r"/>, <M x="2p_2 = p_3^2/r"/>이 된다. 따라서 <M x="p_2 = \sqrt{qr}"/>,{" "}
                    <M x="p_3 = \sqrt{2 r p_2}"/>이고 gain은 다음과 같다.
                </p>}/>
                <Equation x="K = \frac{1}{r} \begin{bmatrix} p_2 & p_3 \end{bmatrix} = \begin{bmatrix} \omega_n^2 & \sqrt2\, \omega_n \end{bmatrix}, \qquad \omega_n = \Big(\frac{q}{r}\Big)^{1/4}" terms={[
                    ["K", t("gains on position and velocity", "위치와 속도에 대한 gain")], ["q, r", t("weights of position and input", "위치와 입력의 가중치")], ["p_2, p_3", t("second column of P", "P의 둘째 열")],
                    ["\\omega_n", t("natural frequency of the closed loop", "closed loop의 natural frequency")],
                ]}/>
                <T en={<p>
                    Comparison with <M x="s^2 + 2\zeta\omega_n s + \omega_n^2"/> shows that the damping ratio is <M x="\zeta = 1/\sqrt2"/> for every choice of weights. The
                    ratio q/r sets only the speed. For q = 16 and r = 1 the gains are 4 and 2.83, and <M x="\omega_n = 2"/> rad/s. Doubling the speed requires a ratio that is
                    16 times larger.
                </p>} ko={<p>
                    <M x="s^2 + 2\zeta\omega_n s + \omega_n^2"/>과 비교하면 가중치를 어떻게 정하든 damping ratio는 <M x="\zeta = 1/\sqrt2"/>이다. q/r은 속도만 정한다. q = 16,
                    r = 1이면 gain은 4와 2.83이고 <M x="\omega_n = 2"/> rad/s이다. 응답을 두 배 빠르게 하려면 q/r이 16배가 되어야 한다.
                </p>}/>
            </Example>

            <h2>{t("Choice of the Weights", "가중치의 선택")}</h2>
            <T en={<p>
                States and inputs have different units, so equal weights rarely express equal importance. A common starting point, known as Bryson&apos;s rule, normalises
                each quantity by its largest acceptable value (MIT 16.30 lecture notes, topic 12):
            </p>} ko={<p>
                상태와 입력은 단위가 서로 다르므로 가중치가 같다고 해서 중요도가 같은 것은 아니다. 흔히 쓰는 출발점은 각 값을 허용할 수 있는 최댓값으로 정규화하는 것이며,
                이를 Bryson&apos;s rule이라고 한다(MIT 16.30 강의 노트, topic 12).
            </p>}/>
            <Equation x="Q_{ii} = \frac{1}{x_{i,\max}^2}, \qquad R_{jj} = \frac{1}{u_{j,\max}^2}" terms={[
                ["Q_{ii}, R_{jj}", t("diagonal entries of Q and R, all others are zero", "Q와 R의 대각 성분. 나머지는 0이다")],
                ["x_{i,\\max}, u_{j,\\max}", t("new term: largest acceptable value of state i and input j", "새로 추가된 항. i번째 상태와 j번째 입력에서 허용할 수 있는 최댓값")],
            ]}/>
            <T en={<p>
                Every term then contributes 1 to the cost when its quantity reaches the acceptable value. Read in this way, the weights of this page, Q = diag(1, 10,
                0.1, 0.1) and R = 0.05, treat 1 m, 0.32 rad, 3.2 m/s, 3.2 rad/s and 4.5 N as equally undesirable. The rule does not enforce these
                values. They are only the scale of the penalty, and the response has to be simulated and the weights adjusted. It is practical to change one weight
                at a time by factors of 3 to 10, since the gain depends on roots of the weights, as the example of the unit mass shows.
            </p>} ko={<p>
                그러면 각 값이 허용할 수 있는 최댓값에 이르렀을 때 비용이 1씩 늘어난다. 이 방식으로 보면 이 페이지의 가중치 Q = diag(1, 10, 0.1, 0.1), R = 0.05에서는 1 m, 0.32 rad,
                3.2 m/s, 3.2 rad/s, 4.5 N의 비용이 서로 같다. 이 규칙이 최댓값을 지켜 주는 것은 아니다. 최댓값은 penalty의 척도일 뿐이므로 응답을 시뮬레이션하여 가중치를
                조정해야 한다. 단위 질량의 예제처럼 gain은 가중치의 거듭제곱근에 의존하므로, 가중치는 한 번에 하나씩 3배에서 10배 단위로 바꾸는 편이 실용적이다.
            </p>}/>

            <h2>{t("Set Points and Integral Action", "Set point와 integral action")}</h2>
            <T en={<p>
                The regulator drives the state to zero. To hold another state <M x="x_r"/>, an input <M x="u_r"/> is needed for which <M x="x_r"/> is an equilibrium,{" "}
                <M x="x_r = A x_r + B u_r"/>. Subtracting this from the dynamics shows that the deviations <M x="x - x_r"/> and <M x="u - u_r"/> obey the same linear system, so the
                optimal law is <M x="u = u_r - K(x - x_r)"/>. For the cart-pole every cart position is an equilibrium with <M x="u_r = 0"/>.
            </p>} ko={<p>
                Regulator는 상태를 0으로 보낸다. 다른 상태 <M x="x_r"/>을 유지하려면 <M x="x_r"/>이 equilibrium이 되게 하는 입력 <M x="u_r"/>, 즉{" "}
                <M x="x_r = A x_r + B u_r"/>을 만족하는 입력이 필요하다. 이 식을 dynamics에서 빼면 deviation <M x="x - x_r"/>과 <M x="u - u_r"/>도 같은 선형 시스템을 따른다. 따라서
                최적 제어는 <M x="u = u_r - K(x - x_r)"/>이다. Cart-pole에서는 카트가 어느 위치에 있어도 <M x="u_r = 0"/>인 equilibrium이다.
            </p>}/>
            <T en={<p>
                A constant disturbance d that enters as <M x="x_{k+1} = Ax_k + Bu_k + d"/> leaves the steady-state error <M x="(I - A + BK)^{-1} d"/>, because LQR has no term that accumulates it.
                Integral action adds the sum of the tracking error to the state, and the LQR is computed for the augmented system:
            </p>} ko={<p>
                <M x="x_{k+1} = Ax_k + Bu_k + d"/>로 들어오는 상수 disturbance d가 있으면 steady-state error <M x="(I - A + BK)^{-1} d"/>가 남는다. LQR에는 이 오차를 누적하는
                항이 없기 때문이다. Integral action에서는 tracking error의 합을 상태에 추가하고, 이렇게 확장한 시스템에 대해 LQR을 계산한다.
            </p>}/>
            <Equation x="\begin{bmatrix} x_{k+1} \\ z_{k+1} \end{bmatrix} = \begin{bmatrix} A & 0 \\ -C_y & I \end{bmatrix} \begin{bmatrix} x_k \\ z_k \end{bmatrix} + \begin{bmatrix} B \\ 0 \end{bmatrix} u_k + \begin{bmatrix} d \\ r \end{bmatrix}, \qquad u_k = -K_x x_k - K_z z_k" terms={[
                ["z_k", t("new term: accumulated tracking error", "새로 추가된 항. 누적된 tracking error")], ["C_y", t("new term: matrix that maps the state to the controlled output y", "새로 추가된 항. 상태를 제어할 출력 y로 바꾸는 행렬")],
                ["r", t("constant reference for y", "y의 상수 reference")], ["d", t("constant disturbance", "상수 disturbance")], ["K_x, K_z", t("two parts of the LQR gain of the augmented system", "확장한 시스템에서 구한 LQR gain의 두 부분")],
                ["x_k, u_k, A, B", t("state, input and dynamics as above", "위에서 정의한 상태, 입력, dynamics")], ["I", t("identity matrix", "단위행렬")],
            ]}/>
            <T en={<p>
                If the closed loop is stable, z converges to a constant. Then <M x="z_{k+1} = z_k"/> forces <M x="C_y x = r"/>, whatever the value of d. The augmented pair is stabilisable if (A, B) is
                stabilisable and the matrix with the rows <M x="[A - I \;\; B]"/> and <M x="[C_y \;\; 0]"/> has full row rank. This follows from the PBH test at the eigenvalue 1 of the
                integrator. In particular there must be at least as many inputs as controlled outputs.
            </p>} ko={<p>
                Closed loop가 안정하면 z는 상수로 수렴한다. 그러면 <M x="z_{k+1} = z_k"/>에서 d의 값과 관계없이 <M x="C_y x = r"/>이 된다. (A, B)가 stabilizable이고 두 행{" "}
                <M x="[A - I \;\; B]"/>와 <M x="[C_y \;\; 0]"/>을 쌓은 행렬이 full row rank이면 확장한 시스템도 stabilizable이다. 이는 integrator의 eigenvalue 1에 PBH test를 적용하면
                나온다. 특히 입력의 수는 제어할 출력의 수보다 적을 수 없다.
            </p>}/>
            <T en={<p>
                In the scalar example a disturbance d = 1 leaves the error 1/(1 − 0.382) = 1.618. With an integral state of weight 0.1 the gains are <M x="K_x = 1.814"/> and{" "}
                <M x="K_z = -0.125"/>, the closed-loop poles are 0.391 and 0.795, and the state returns to zero while the input settles at −1, which cancels d. As for PID, a saturated
                input makes z grow without effect, so the accumulation has to be stopped during saturation.
            </p>} ko={<p>
                Scalar 예제에서 d = 1이면 오차 1/(1 − 0.382) = 1.618이 남는다. 가중치가 0.1인 integral 상태를 추가하면 gain은 <M x="K_x = 1.814"/>, <M x="K_z = -0.125"/>이고
                closed-loop pole은 0.391과 0.795이다. 상태는 0으로 돌아오고 입력은 d를 상쇄하는 −1로 수렴한다. PID와 마찬가지로 입력에 saturation이 있으면 z가 효과 없이 계속
                커지므로, saturation 동안에는 누적을 멈추어야 한다.
            </p>}/>

            <h2>{t("Robustness", "Robustness")}</h2>
            <T en={<p>
                For a single input, the continuous-time LQR has a phase margin of at least 60° and stays stable if the loop gain is multiplied by
                any factor above 1/2 (Safonov and Athans, 1977). Both statements follow from an identity for the loop transfer function:
            </p>} ko={<p>
                입력이 하나인 continuous-time LQR은 phase margin이 60° 이상이며, loop gain에 1/2보다 큰 어떤 배수를 곱해도 안정하다(Safonov and
                Athans, 1977). 두 결과는 loop transfer function에 대한 다음 항등식에서 나온다.
            </p>}/>
            <Equation x="r\,\lvert 1 + L(j\omega) \rvert^2 = r + G(j\omega)^* Q\, G(j\omega) \ge r, \qquad L(s) = K G(s), \quad G(s) = (sI - A)^{-1} B" terms={[
                ["L", t("new term: loop transfer function, with the loop opened at the input", "새로 추가된 항. 입력에서 loop를 끊었을 때의 loop transfer function")], ["G", t("transfer function of input to state", "입력에서 상태로의 transfer function")],
                ["r", t("scalar input weight R", "scalar인 입력 가중치 R")], ["\\omega", t("frequency", "주파수")], ["{}^*", t("conjugate transpose", "conjugate transpose")], ["A, B, K, Q", t("dynamics, optimal gain and state weight in continuous time", "continuous-time의 dynamics, 최적 gain, 상태 가중치")],
            ]}/>
            <Proof title={t("identity and margins", "항등식과 margin")}>
                <T en={<>
                    <p>
                        With <M x="PBR^{-1}B^\top P = K^\top r K"/> the CARE can be written as <M x="(-sI - A^\top)P + P(sI - A) + K^\top r K = Q"/>, since the terms with s cancel. Multiply by{" "}
                        <M x="G(-s)^\top = B^\top(-sI - A^\top)^{-1}"/> on the left and by G(s) on the right. With <M x="B^\top P = rK"/> the three terms on the left become{" "}
                        <M x="rL(s)"/>, <M x="rL(-s)"/> and <M x="rL(-s)L(s)"/>. Adding r on both sides gives <M x="r(1 + L(-s))(1 + L(s)) = r + G(-s)^\top Q G(s)"/>. At{" "}
                        <M x="s = j\omega"/> the factors on the left are complex conjugates, which is the identity.
                    </p>
                    <p>
                        Hence <M x="|1 + L| \ge 1"/>, and the Nyquist plot stays outside the open unit disk around −1. If the gain is multiplied by g, stability can only be lost when the plot passes through −1/g.
                        The points −1/g with g &gt; 1/2 lie inside the disk, so this does not happen. A phase shift φ can only destabilise the loop where |L| = 1 and L has the angle φ to the
                        negative real axis. There <M x="|1 + L| = 2\sin(\varphi/2)"/>, which is at least 1 only for φ ≥ 60°. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <M x="PBR^{-1}B^\top P = K^\top r K"/>이고 s가 들어 있는 항은 서로 상쇄되므로 CARE를 <M x="(-sI - A^\top)P + P(sI - A) + K^\top r K = Q"/>로 쓸 수 있다. 왼쪽에{" "}
                        <M x="G(-s)^\top = B^\top(-sI - A^\top)^{-1}"/>를, 오른쪽에 G(s)를 곱한다. <M x="B^\top P = rK"/>이므로 좌변의 세 항은 <M x="rL(s)"/>, <M x="rL(-s)"/>,{" "}
                        <M x="rL(-s)L(s)"/>가 된다. 양변에 r을 더하면 <M x="r(1 + L(-s))(1 + L(s)) = r + G(-s)^\top Q G(s)"/>이다. <M x="s = j\omega"/>에서 좌변의 두
                        인수는 서로 켤레 복소수이므로 항등식을 얻는다.
                    </p>
                    <p>
                        따라서 <M x="|1 + L| \ge 1"/>이고 Nyquist plot은 −1을 중심으로 하는 단위 원판의 내부에 들어가지 않는다. Gain에 g를 곱했을 때 안정성을 잃으려면 plot이 −1/g를 지나야
                        한다. g &gt; 1/2이면 점 −1/g는 원판 안에 있으므로 그런 일은 일어나지 않는다. Phase 변화 φ로 불안정해지려면 |L| = 1이고 L과 negative real axis 사이의 각도가 φ인 점이 있어야
                        한다. 이 점에서 <M x="|1 + L| = 2\sin(\varphi/2)"/>이고, 이 값은 φ ≥ 60°일 때만 1 이상이다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                These guarantees do not carry over to the discrete-time LQR. The same calculation with the discrete Riccati equation has <M x="S = R + B^\top P B"/> in place of r on the left
                side but still R on the right side, so only a smaller disk is excluded:
            </p>} ko={<p>
                이 보장은 discrete-time LQR에는 그대로 적용되지 않는다. Discrete Riccati equation으로 같은 계산을 하면 좌변의 r은 <M x="S = R + B^\top P B"/>가 되지만 우변에는 R이 그대로
                남는다. 따라서 Nyquist plot이 들어가지 않는 원판이 더 작다.
            </p>}/>
            <Equation x="\lvert 1 + L(e^{j\omega}) \rvert \ge \varrho = \sqrt{\frac{R}{R + B^\top P B}} \quad\Longrightarrow\quad \text{stable for } \frac{1}{1 + \varrho} < g < \frac{1}{1 - \varrho}" terms={[
                ["\\varrho", t("new term: radius of the disk around −1 that the Nyquist plot avoids", "새로 추가된 항. Nyquist plot이 들어가지 않는, −1을 중심으로 하는 원판의 반지름")], ["g", t("new term: factor that multiplies the gain K", "새로 추가된 항. gain K에 곱하는 배수")],
                ["L", t("discrete loop transfer function K(zI − A)⁻¹B, evaluated on the unit circle", "단위원 위에서 계산한 discrete loop transfer function K(zI − A)⁻¹B")], ["\\omega", t("frequency in radians per sample", "sample당 radian으로 나타낸 주파수")], ["B, P, R", t("discrete dynamics, Riccati solution and input weight of a single input", "입력이 하나인 discrete dynamics, Riccati equation의 해, 입력 가중치")],
            ]}/>
            <T en={<p>
                In the scalar example ϱ = 0.437, which guarantees stability for 0.70 &lt; g &lt; 1.78. The exact range follows from |2 − 1.618g| &lt; 1 and is 0.62 &lt; g &lt; 1.85. For the cart-pole ϱ = 0.727
                and the guaranteed range is 0.58–3.66. Tested in steps of 0.01, the linearised loop is stable for gain factors between 0.48 and 3.68. Table 1 lists the
                spectral radius of the linearised cart-pole for the gain K of this page when the input arrives late.
            </p>} ko={<p>
                Scalar 예제에서는 ϱ = 0.437이므로 0.70 &lt; g &lt; 1.78에서 안정성이 보장된다. 정확한 범위는 |2 − 1.618g| &lt; 1에서 0.62 &lt; g &lt; 1.85이다. Cart-pole에서는 ϱ = 0.727이고 보장되는
                범위는 0.58–3.66이다. 배수를 0.01 간격으로 바꾸어 확인하면 선형화 모델의 loop는 0.48–3.68에서 안정하다. 표 1은 이 페이지의 gain K를 쓰고 입력이 늦게
                적용될 때 선형화 모델의 spectral radius이다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Input delay in sampling periods of 0.05 s", "표 1. Sampling period 0.05 s를 단위로 한 input delay")}</caption>
                <thead><tr><th>{t("delay (samples)", "delay (sample)")}</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead>
                <tbody><tr><th>{t("spectral radius", "spectral radius")}</th><td>0.942</td><td>0.946</td><td>1.080</td><td>1.162</td></tr></tbody>
            </table>
            <T en={<p>A delay of two samples, 0.1 s, makes the loop unstable. If the delay is known, the delayed inputs can be added to the state before the LQR is computed.</p>}
               ko={<p>두 sample, 즉 0.1 s의 delay가 있으면 loop가 불안정해진다. Delay를 알고 있으면 지연된 입력을 상태에 추가하여 LQR을 계산할 수 있다.</p>}/>

            <Algorithm code={`def lqr(A, B, Q, R):
    P ← Q                                               # 1
    repeat:
        K ← (R + BᵀPB)⁻¹ BᵀPA                           # 2
        P_new ← Q + AᵀP(A − BK)                         # 3
        if P_new ≈ P: return K, P_new                   # 4
        P ← P_new`} steps={[
                {
                    en: "The iteration starts from the cost of a horizon with a single state term.",
                    ko: "상태 비용 한 항만 있는 horizon의 비용에서 시작한다.",
                },
                {
                    en: "K minimises the Bellman equation for the current P.",
                    ko: "현재 P에 대해 Bellman equation의 최소화 문제를 풀어 K를 얻는다.",
                },
                {
                    en: "Substituting the minimiser gives the cost matrix of a horizon that is one step longer.",
                    ko: "Minimizer를 대입하면 horizon이 한 step 더 긴 문제의 cost matrix가 된다.",
                },
                {
                    en: "If (A, B) is stabilizable and (A, C) with Q = CᵀC is detectable, P converges to the stabilising solution of the Riccati equation. K is then computed once and used at every step.",
                    ko: "(A, B)가 stabilizable이고 Q = CᵀC인 (A, C)가 detectable이면 P는 Riccati equation의 stabilizing solution으로 수렴한다. K는 한 번만 계산하여 모든 step에서 쓴다.",
                },
            ]}/>
            <T en={<p>
                One iteration costs O(n³) operations for n states, and the controller itself needs only one matrix-vector product per step. By step 4 of the proof the error contracts by about the square of the closed-loop
                spectral radius. For the cart-pole this is 0.942² = 0.89, and the implementation needs 178 iterations for a relative change of 10⁻¹⁰. Slow closed-loop modes therefore make the
                recursion slow. Numerical libraries instead obtain P from an ordered Schur decomposition of a matrix of size 2n, without iterating over the horizon (Laub, 1979). Rounding errors can make P lose its symmetry. The
                equivalent form <M x="P = Q + K^\top R K + (A - BK)^\top P (A - BK)"/>, which is the cost of one step with u = −Kx, is a sum of positive semidefinite matrices and avoids this. The recursion
                diverges if an unstable mode cannot be reached by the input, and the implementation then reports an error.
            </p>} ko={<p>
                상태가 n개이면 iteration 하나의 계산량은 O(n³)이고, 제어기 자체는 step마다 행렬과 벡터를 한 번 곱하면 된다. 증명의 4번에 따르면 오차는 iteration마다 대략 closed-loop spectral radius의
                제곱만큼 줄어든다. Cart-pole에서는 0.942² = 0.89이며, 상대 변화가 10⁻¹⁰ 이하가 되는 데 178번의 iteration이 걸린다. 따라서 closed loop에 느린 mode가 있으면 재귀식도 천천히
                수렴한다. 수치 라이브러리에서는 horizon을 늘리는 대신 크기가 2n인 행렬의 ordered Schur decomposition으로 P를 구한다(Laub, 1979). Rounding error가 쌓이면 P가 symmetric이 아니게
                될 수 있다. u = −Kx일 때의 한 step 비용을 그대로 적은 <M x="P = Q + K^\top R K + (A - BK)^\top P (A - BK)"/>는 같은 값이면서 positive semidefinite인 행렬들의 합이므로 이
                문제를 피할 수 있다. 입력이 작용할 수 없는 불안정한 mode가 있으면 재귀식이 발산하며, 이때 구현은 오류를 낸다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><LqrLab/></DemoBoundary>
            <T en={<p>
                From a tilted start the cart first moves in the direction of the lean and afterwards returns to the origin. To move back it must
                first tilt the pole towards the origin. No gain can avoid this order, which becomes important once the track is bounded.
            </p>} ko={<p>
                막대가 기운 상태에서 시작하면 카트는 먼저 기운 쪽으로 움직이고, 그다음 원점으로 돌아온다. 돌아오려면 먼저 막대를 원점 쪽으로
                기울여야 한다. 어떤 gain을 써도 이 순서를 피할 수 없으며, 트랙의 길이가 제한되면 이 점이 중요해진다.
            </p>}/>

            <h2>{t("Noise and State Estimation", "Noise와 상태 추정")}</h2>
            <T en={<p>
                Suppose the state is disturbed by white noise w with covariance W, and the average cost per step is minimised. Taking the expectation in the Bellman recursion adds the constant tr(PW) to the
                cost of a step, because w has zero mean and is independent of x and u. The minimiser does not change, so the same K remains optimal and only the achievable cost
                increases.
            </p>} ko={<p>
                상태에 covariance가 W인 white noise w가 더해지고, step당 평균 비용을 최소화한다고 하자. w는 평균이 0이고 x, u와 독립이므로 Bellman recursion에서 기댓값을 취하면 step마다 상수 tr(PW)가
                더해질 뿐이다. Minimizer는 바뀌지 않으므로 같은 K가 최적이고, 도달할 수 있는 비용만 커진다.
            </p>}/>
            <T en={<p>
                If only an output y = Hx + v is measured, K is applied to the estimate <M x="\hat x"/> of a Kalman filter. This combination is the LQG (linear quadratic Gaussian) controller. With the
                estimation error e = x − <M x="\hat x"/> and the observer gain L<sub>o</sub>, the state obeys <M x="x_{k+1} = (A - BK)x_k + BK e_k + w_k"/>, while <M x="e_{k+1} = (A - L_o H) e_k + w_k - L_o v_k"/> does not depend on x. The joint system matrix is block triangular, so its eigenvalues are those of A − BK
                together with those of <M x="A - L_o H"/>. The two gains can be designed separately, and the loop is stable if both parts are. Robustness, in contrast, is lost: the
                margins above assume that the full state is measured, and Doyle (1978) showed that LQG has no guaranteed margins.
            </p>} ko={<p>
                출력 y = Hx + v만 측정할 수 있으면 Kalman filter로 구한 추정값 <M x="\hat x"/>에 K를 적용한다. 이 조합이 LQG(linear quadratic Gaussian) 제어기이다. 추정 오차를 e = x − <M x="\hat x"/>, observer gain을
                L<sub>o</sub>라고 하면 상태는 <M x="x_{k+1} = (A - BK)x_k + BK e_k + w_k"/>를 따르고, <M x="e_{k+1} = (A - L_o H) e_k + w_k - L_o v_k"/>는 x에 의존하지 않는다. 전체 시스템의 행렬이 block triangular이므로
                eigenvalue는 A − BK의 eigenvalue와 <M x="A - L_o H"/>의 eigenvalue를 합한 것이다. 따라서 두 gain을 따로 설계할 수 있고, 둘 다 안정하면 전체도 안정하다. 그러나 robustness는
                유지되지 않는다. 위의 margin은 전체 상태를 측정한다고 가정한 것이며, Doyle(1978)은 LQG에 보장된 margin이 없음을 보였다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Optimality holds for the linear model and without constraints. Far from the upright state the linearisation is wrong, and input saturation removes both optimality and the stability guarantee. Table 2 shows how much of the state space is lost.
                At 0.39 rad the gain requests 15.7 N, more than twice the limit of 6 N. Beyond this angle the saturated LQR lets the pole fall, although the linear theory promises
                stability from every state.
            </p>} ko={<p>
                Optimality는 선형 모델에서 제약이 없을 때만 성립한다. Upright position에서 멀어지면 linearization이 맞지 않으며, 입력에 saturation이 있으면 optimality와 안정성이 모두 보장되지 않는다.
                표 2는 이 때문에 균형을 회복할 수 있는 범위가 얼마나 줄어드는지 보여 준다. 0.39 rad에서 gain이 요구하는 힘은 15.7 N으로 제한 6 N의 두 배가 넘는다. 선형 이론에서는 모든 상태에서
                안정하지만, 실제로 이보다 큰 각도에서는 saturated LQR이 막대가 넘어지는 것을 막지 못한다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Largest start angle at rest, p = 0, from which the saturated LQR balances the nonlinear cart-pole. Angles in steps of 0.01 rad, 10 s.", "표 2. p = 0에서 정지한 막대를 saturated LQR이 비선형 cart-pole에서 세울 수 있는 가장 큰 시작 각도. 각도 간격 0.01 rad, 10초.")}</caption>
                <thead><tr><th>{t("force limit", "힘 제한")}</th><th>6 N</th><th>12 N</th><th>{t("none", "없음")}</th></tr></thead>
                <tbody><tr><th>{t("largest angle (rad)", "가장 큰 각도(rad)")}</th><td>0.39</td><td>0.66</td><td>1.00</td></tr></tbody>
            </table>
            <T en={<p>
                MPC treats limits explicitly, and iLQR treats the nonlinear dynamics.
            </p>} ko={<p>
                MPC는 제한을 직접 다루고, iLQR은 비선형 dynamics를 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/lqr.py", code: python}, {path: "document/src/engine/lqr.ts", code: typescript}]}/>
            <References works={["kalman", "safonov", "doyle", "laub", "bryson", "murray"]}/>
        </>
    )
}

export default Lqr
