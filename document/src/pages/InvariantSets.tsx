import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import InvariantLab from "../views/InvariantLab"
import invariant from "../../../python/copt/control/invariant.py?raw"
import polytope from "../../../python/copt/convex/polytope.py?raw"
import typescript from "../engine/invariant.ts?raw"

const InvariantSets = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The page on <Link to={to("/algo/mpc")}>model predictive control</Link> shows that a problem with hard constraints can be feasible at one sampling instant and infeasible at the next. A terminal cost and a terminal set prevent this. Three questions remain open there: how such a terminal
                set is computed, for which initial states the problem is feasible, and why the closed loop is stable. All three are answered with sets that a system does not leave. For linear dynamics and linear constraints these sets are polytopes and can be computed (Blanchini, 1999). This page
                derives the computations and the full stability proof.
            </p>} ko={<p>
                <Link to={to("/algo/mpc")}>Model predictive control</Link> 페이지에서 보았듯이, hard constraint가 있는 문제는 한 sampling instant에서 feasible이어도 다음 시점에서 infeasible이 될 수 있다. Terminal cost와 terminal set을 쓰면 이를 막을 수 있다. 그런데 terminal set을 어떻게 구하는지, 어떤 초기 상태에서
                문제가 feasible인지, closed loop가 왜 안정한지는 아직 다루지 않았다. 세 질문 모두 시스템이 벗어나지 않는 집합으로 답할 수 있다. Dynamics와 constraint가 선형이면 이 집합은 polytope이고 직접 계산할 수 있다(Blanchini, 1999). 이 페이지에서는 그 계산 방법과 안정성의 전체 증명을 유도한다.
            </p>}/>
            <Equation x="x_{k+1} = A x_k + B u_k, \qquad x_k \in \mathcal{X} = \{x : G_x x \le h_x\}, \qquad u_k \in \mathcal{U} = \{u : G_u u \le h_u\}" terms={[
                ["x_k, u_k", t("state and input at step k", "step k의 상태와 입력")], ["A, B", t("discrete-time model", "discrete-time 모델")],
                ["\\mathcal{X}, \\mathcal{U}", t("polytopes of admissible states and inputs. They are bounded and contain the origin in their interior", "허용하는 상태와 입력의 polytope. 유계이고 원점을 내부에 포함한다")],
                ["G_x, h_x, G_u, h_u", t("one row per linear inequality", "행 하나가 선형 부등식 하나를 나타낸다")],
            ]}/>

            <h2>{t("Invariant Sets", "Invariant set")}</h2>
            <Definition title="predecessor set, positively invariant set, control invariant set">
                <T en={<p>
                    The <b>predecessor set</b> of Ω contains the admissible states from which one admissible input leads into Ω. A set <M x="\Omega \subseteq \mathcal{X}"/> is <b>control invariant</b> if for every x in Ω some <M x="u \in \mathcal{U}"/> gives <M x="Ax + Bu \in \Omega"/>. It is{" "}
                    <b>positively invariant</b> for a fixed closed loop <M x="x_{k+1} = A_K x_k"/> if <M x="A_K x \in \Omega"/> for every x in Ω.
                </p>} ko={<p>
                    허용하는 입력 하나로 Ω에 들어갈 수 있는, 허용하는 상태의 집합을 Ω의 <b>predecessor set</b>이라고 한다. <M x="\Omega \subseteq \mathcal{X}"/>의 모든 x에서 <M x="Ax + Bu \in \Omega"/>인 <M x="u \in \mathcal{U}"/>가 있으면 Ω를 <b>control invariant set</b>이라고 한다. 고정된 closed loop{" "}
                    <M x="x_{k+1} = A_K x_k"/>에서 Ω의 모든 x가 <M x="A_K x \in \Omega"/>이면 <b>positively invariant set</b>이라고 한다.
                </p>}/>
                <Equation x="\operatorname{Pre}(\Omega) = \{ x \in \mathcal{X} : \exists\, u \in \mathcal{U}, \; Ax + Bu \in \Omega \}" terms={[
                    ["\\operatorname{Pre}(\\Omega)", t("new term: predecessor set of Ω", "새로 추가된 항. Ω의 predecessor set")], ["\\Omega", t("target set", "목표 집합")],
                    ["\\mathcal{X}, \\mathcal{U}", t("admissible states and inputs", "허용하는 상태와 입력의 집합")], ["A, B", t("discrete-time model", "discrete-time 모델")],
                ]}/>
            </Definition>
            <T en={<p>
                From the definition, Ω is control invariant if and only if <M x="\Omega \subseteq \operatorname{Pre}(\Omega)"/>. In a control invariant set some input always keeps the constraints satisfied, and in a positively invariant set the given controller does so. The second property is stronger and easier to
                check. The sublevel sets of a <Link to={to("/algo/stability")}>Lyapunov function</Link> are positively invariant, but they are not the largest sets with this property.
            </p>} ko={<p>
                정의에 의해 Ω가 control invariant일 필요충분조건은 <M x="\Omega \subseteq \operatorname{Pre}(\Omega)"/>이다. Control invariant set 안에서는 constraint를 계속 만족하게 하는 입력이 항상 있고, positively invariant set 안에서는 주어진 제어기가 constraint를 계속 만족한다. 둘째 성질이 더 강하지만 확인하기는 더 쉽다.{" "}
                <Link to={to("/algo/stability")}>Lyapunov function</Link>의 sublevel set은 positively invariant이지만, 이런 집합 가운데 가장 큰 것은 아니다.
            </p>}/>

            <h2>{t("Operations on Polytopes", "Polytope의 연산")}</h2>
            <T en={<p>
                With <M x="\Omega = \{x : Gx \le h\}"/> three operations are sufficient. The intersection of two polytopes collects the rows of both. The preimage under a linear map, <M x="\{x : Ax \in \Omega\}"/>, has the rows GA and the same right-hand side, and A need not be invertible. The predecessor set needs in addition a
                projection, because it asks whether some u exists. The pairs (x, u) that satisfy all conditions form a polytope:
            </p>} ko={<p>
                <M x="\Omega = \{x : Gx \le h\}"/>에는 세 연산이면 충분하다. 두 polytope의 intersection은 두 집합의 행을 모은 것이다. 선형 함수의 preimage <M x="\{x : Ax \in \Omega\}"/>는 행이 GA이고 우변은 그대로이며, A가 invertible이 아니어도 된다. Predecessor set은 u의 존재를 묻기 때문에 projection이
                더 필요하다. 모든 조건을 만족하는 (x, u)의 집합은 다음 polytope이다.
            </p>}/>
            <Equation x="\begin{bmatrix} GA & GB \\ 0 & G_u \end{bmatrix} \begin{bmatrix} x \\ u \end{bmatrix} \le \begin{bmatrix} h \\ h_u \end{bmatrix}" terms={[
                ["G, h", t("rows of the target set Ω", "목표 집합 Ω의 행")], ["G_u, h_u", t("rows of the input constraints", "입력 constraint의 행")], ["A, B", t("discrete-time model", "discrete-time 모델")], ["x, u", t("state and input", "상태와 입력")],
            ]}/>
            <T en={<p>
                <b>Fourier–Motzkin elimination</b> removes a scalar u. Divide each row by the magnitude of its coefficient of u. Rows with a positive coefficient become upper bounds <M x="u \le \beta_i - a_i^\top x"/>, rows with a negative coefficient lower bounds <M x="u \ge a_j^\top x - \beta_j"/>. A number u between all of
                them exists if and only if no lower bound exceeds an upper bound:
            </p>} ko={<p>
                <b>Fourier–Motzkin elimination</b>은 scalar u를 소거한다. 각 행을 u의 계수의 크기로 나눈다. 계수가 양수인 행은 upper bound <M x="u \le \beta_i - a_i^\top x"/>가 되고, 음수인 행은 lower bound <M x="u \ge a_j^\top x - \beta_j"/>가 된다. 모든 bound를 만족하는 u가 있을 필요충분조건은 어떤 lower bound도 upper
                bound보다 크지 않은 것이다.
            </p>}/>
            <Equation x="(a_i + a_j)^\top x \le \beta_i + \beta_j \qquad \text{for every upper bound } i \text{ and every lower bound } j" terms={[
                ["a_i, \\beta_i", t("coefficients of x and right-hand side of an upper bound, after the division", "upper bound의 x 계수와 우변. 나눈 뒤의 값이다")], ["a_j, \\beta_j", t("the same for a lower bound", "lower bound의 x 계수와 우변")],
            ]}/>
            <T en={<p>
                Rows without u are kept, and several inputs are eliminated one after the other. The number of rows can grow from r to about <M x="r^2/4"/> in one elimination, and most of them are redundant, which means that the set does not change without them. In the plane a redundant row is found geometrically: a large square is clipped by one half-plane after the other, and
                a row that forms no edge of the final polygon is discarded. In higher dimensions a linear program per row is solved, which maximizes <M x="g_i^\top x"/> over the other rows and compares the result with <M x="h_i"/>. The implementation of this page uses clipping, so its sets are
                planar.
            </p>} ko={<p>
                u가 없는 행은 그대로 두고, 입력이 여러 개이면 하나씩 차례로 소거한다. 한 번 소거할 때 행의 수는 r개에서 약 <M x="r^2/4"/>개까지 늘 수 있으며 대부분은 redundant하다. 곧 그 행을 빼도 집합이 변하지 않는다. 평면에서는 큰 정사각형을 half-plane으로 하나씩 자르고, 마지막 다각형에서 변을 이루지 않는 행을 버리면
                된다. 차원이 더 높으면 행마다 linear program을 푼다. 나머지 행을 지키며 <M x="g_i^\top x"/>를 최대화하고 그 값을 <M x="h_i"/>와 비교한다. 이 페이지의 구현은 다각형을 자르는 방법을 쓰므로 평면의 집합만 다룬다.
            </p>}/>

            <h2>{t("Maximal Admissible Set", "Maximal admissible set")}</h2>
            <T en={<p>
                Fix a stabilizing gain K. Under u = −Kx the state must stay in the set <M x="\mathcal{X}_K = \{x \in \mathcal{X} : -Kx \in \mathcal{U}\}"/>. The <b>maximal admissible set</b> <M x="\mathcal{O}_\infty"/> contains the initial states for which this holds at all times. It is defined by infinitely many inequalities. Impose them
                only up to step t:
            </p>} ko={<p>
                안정화하는 gain K를 고정하자. u = −Kx를 쓰면 상태가 <M x="\mathcal{X}_K = \{x \in \mathcal{X} : -Kx \in \mathcal{U}\}"/>에 머물러야 한다. 모든 시점에서 이 조건을 만족하는 초기 상태의 집합을 <b>maximal admissible set</b> <M x="\mathcal{O}_\infty"/>라고 한다. 이 집합은 무한히 많은 부등식으로 정의된다. 조건을 step t까지만
                적용한 집합은 다음과 같다.
            </p>}/>
            <Equation x="\mathcal{O}_t = \{ x : A_K^i x \in \mathcal{X}_K, \; i = 0, \dots, t \}, \qquad \mathcal{O}_{t+1} = \mathcal{O}_t \cap \{ x : A_K^{t+1} x \in \mathcal{X}_K \}" terms={[
                ["\\mathcal{O}_t", t("new term: states that satisfy the constraints for t steps", "새로 추가된 항. t step 동안 constraint를 만족하는 상태의 집합")], ["A_K", t("closed loop A − BK", "closed loop A − BK")],
                ["\\mathcal{X}_K", t("new term: admissible states with an admissible input −Kx", "새로 추가된 항. 입력 −Kx도 허용되는 상태의 집합")],
            ]}/>
            <Theorem title={t("finite termination", "유한한 step에서의 종료")}>
                <T en={<p>
                    (a) If <M x="\mathcal{O}_{t+1} = \mathcal{O}_t"/>, then <M x="\mathcal{O}_t = \mathcal{O}_\infty"/>. (b) If all eigenvalues of <M x="A_K"/> lie inside the unit circle and <M x="\mathcal{X}_K"/> is bounded and contains the origin in its interior, such a t exists. (c){" "}
                    <M x="\mathcal{O}_\infty"/> is positively invariant and contains every positively invariant subset of <M x="\mathcal{X}_K"/>.
                </p>} ko={<p>
                    (a) <M x="\mathcal{O}_{t+1} = \mathcal{O}_t"/>이면 <M x="\mathcal{O}_t = \mathcal{O}_\infty"/>이다. (b) <M x="A_K"/>의 모든 eigenvalue가 unit circle 안에 있고, <M x="\mathcal{X}_K"/>가 유계이며 원점을 내부에 포함하면 그런 t가 존재한다. (c) <M x="\mathcal{O}_\infty"/>는 positively invariant이고,{" "}
                    <M x="\mathcal{X}_K"/>에 포함되는 모든 positively invariant set을 포함한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        (a) A state x lies in <M x="\mathcal{O}_{t+1}"/> if and only if <M x="x \in \mathcal{X}_K"/> and <M x="A_K x \in \mathcal{O}_t"/>. So <M x="\mathcal{O}_{t+1}"/> is a function of <M x="\mathcal{O}_t"/> alone, and once two consecutive sets agree all later ones do.
                    </p>
                    <p>
                        (b) The interior of <M x="\mathcal{X}_K"/> contains a ball of radius r around the origin, and <M x="\lVert x \rVert \le \rho"/> on the bounded set. As <M x="A_K^i \to 0"/>, there is a t with <M x="\lVert A_K^{t+1} \rVert \rho \le r"/>. For every x in <M x="\mathcal{O}_t \subseteq \mathcal{X}_K"/> the state{" "}
                        <M x="A_K^{t+1} x"/> then lies in the ball, so the new condition holds by itself and <M x="\mathcal{O}_{t+1} = \mathcal{O}_t"/>.
                    </p>
                    <p>
                        (c) If all states <M x="A_K^i x"/> are admissible, so are those that start at <M x="A_K x"/>. A trajectory that starts in a positively invariant subset of <M x="\mathcal{X}_K"/> never leaves it and is admissible, so its start belongs to <M x="\mathcal{O}_\infty"/>. ∎
                    </p>
                </>} ko={<>
                    <p>
                        (a) x가 <M x="\mathcal{O}_{t+1}"/>에 속할 필요충분조건은 <M x="x \in \mathcal{X}_K"/>이고 <M x="A_K x \in \mathcal{O}_t"/>인 것이다. 따라서 <M x="\mathcal{O}_{t+1}"/>은 <M x="\mathcal{O}_t"/>만으로 정해지며, 연속한 두 집합이 같으면 그 뒤의 집합도 모두 같다.
                    </p>
                    <p>
                        (b) <M x="\mathcal{X}_K"/>의 내부에는 원점을 중심으로 하고 반지름이 r인 공이 있고, 집합이 유계이므로 그 안에서 <M x="\lVert x \rVert \le \rho"/>이다. <M x="A_K^i \to 0"/>이므로 <M x="\lVert A_K^{t+1} \rVert \rho \le r"/>인 t가 있다. 그러면 <M x="\mathcal{O}_t \subseteq \mathcal{X}_K"/>의 모든 x에서{" "}
                        <M x="A_K^{t+1} x"/>가 공 안에 있으므로 새 조건은 저절로 성립하고 <M x="\mathcal{O}_{t+1} = \mathcal{O}_t"/>이다.
                    </p>
                    <p>
                        (c) 모든 <M x="A_K^i x"/>가 허용되면 <M x="A_K x"/>에서 시작하는 상태들도 허용된다. <M x="\mathcal{X}_K"/>에 포함되는 positively invariant set에서 시작한 trajectory는 그 집합을 벗어나지 않으므로 허용되고, 그 시작점은 <M x="\mathcal{O}_\infty"/>에 속한다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                The theorem gives the algorithm of Gilbert and Tan (1991), who call the set the maximal output admissible set: add the inequalities of one more step until all of them are redundant. The number of steps grows if the closed loop is slow, that is, if the largest eigenvalue is close to 1.
            </p>} ko={<p>
                이 정리에서 Gilbert와 Tan(1991)의 알고리즘을 얻는다. 원래 논문에서는 이 집합을 maximal output admissible set이라고 부른다. 한 step씩 부등식을 추가하다가 추가한 부등식이 모두 redundant하면 멈춘다. Closed loop가 느릴수록, 곧 가장 큰 eigenvalue가 1에 가까울수록 필요한 step이 늘어난다.
            </p>}/>
            <Example title={t("double integrator with a deadbeat gain", "deadbeat gain을 쓰는 double integrator")}>
                <T en={<><p>
                    A mass of 1 kg with a sampling period of 1 s has the position p⁺ = p + v + u/2 and the velocity v⁺ = v + u. Let |u| ≤ 1, and let the bounds on the state be so wide that they play no role here. The gain K = (1, 3/2) gives <M x="A_K"/> with the rows (1/2, 1/4) and (−1, −1/2), and <M x="A_K^2 = 0"/>. The state reaches
                    zero in two steps.
                </p><p>
                    The condition at step 0 is |p + 1.5v| ≤ 1. At step 1 the input is <M x="-K A_K x = p + \tfrac12 v"/>, so |p + 0.5v| ≤ 1. At step 2 the state is zero and nothing is added. The set <M x="\mathcal{O}_\infty"/> is the parallelogram with the vertices ±(1, 0) and ±(2, −2). Its area is 4.
                </p></>} ko={<><p>
                    질량이 1 kg이고 sampling period가 1 s이면 위치는 p⁺ = p + v + u/2, 속도는 v⁺ = v + u이다. |u| ≤ 1이고 상태의 제한은 여기서 영향을 주지 않을 만큼 넓다고 하자. Gain K = (1, 3/2)를 쓰면 <M x="A_K"/>의 행은 (1/2, 1/4), (−1, −1/2)이고 <M x="A_K^2 = 0"/>이다. 상태는 두 step 만에 0이 된다.
                </p><p>
                    Step 0의 조건은 |p + 1.5v| ≤ 1이다. Step 1의 입력은 <M x="-K A_K x = p + \tfrac12 v"/>이므로 |p + 0.5v| ≤ 1이다. Step 2에서는 상태가 0이므로 추가되는 조건이 없다. 따라서 <M x="\mathcal{O}_\infty"/>는 꼭짓점이 ±(1, 0), ±(2, −2)인 평행사변형이고 넓이는 4이다.
                </p></>}/>
            </Example>

            <h2>{t("N-Step Feasible Sets", "N-step feasible set")}</h2>
            <T en={<p>
                Now the input is free, and the state has to reach a terminal set <M x="\mathcal{X}_f \subseteq \mathcal{X}"/> in N steps without violating a constraint. Working backwards from the terminal set gives
            </p>} ko={<p>
                이제 입력을 자유롭게 고를 수 있고, 상태는 constraint를 만족하면서 N step 안에 terminal set <M x="\mathcal{X}_f \subseteq \mathcal{X}"/>에 도달해야 한다. Terminal set에서 거꾸로 계산하면 다음과 같다.
            </p>}/>
            <Equation x="\mathcal{X}_0 = \mathcal{X}_f, \qquad \mathcal{X}_{j+1} = \operatorname{Pre}(\mathcal{X}_j)" terms={[
                ["\\mathcal{X}_j", t("new term: states from which the terminal set can be reached in j admissible steps", "새로 추가된 항. 허용하는 j step으로 terminal set에 도달할 수 있는 상태의 집합")], ["\\mathcal{X}_f", t("terminal set", "terminal set")],
                ["\\operatorname{Pre}", t("predecessor set, which includes the state and input constraints", "predecessor set. 상태와 입력의 constraint를 포함한다")],
            ]}/>
            <Theorem title={t("feasible sets", "feasible set의 성질")}>
                <T en={<p>
                    (a) The MPC problem with horizon N and terminal constraint <M x="x_N \in \mathcal{X}_f"/> is feasible at x if and only if <M x="x \in \mathcal{X}_N"/>. (b) If <M x="\mathcal{X}_f"/> is control invariant, then <M x="\mathcal{X}_0 \subseteq \mathcal{X}_1 \subseteq \mathcal{X}_2 \subseteq \cdots"/>, and
                    every <M x="\mathcal{X}_j"/> is control invariant.
                </p>} ko={<p>
                    (a) Horizon이 N이고 terminal constraint가 <M x="x_N \in \mathcal{X}_f"/>인 MPC 문제가 x에서 feasible일 필요충분조건은 <M x="x \in \mathcal{X}_N"/>이다. (b) <M x="\mathcal{X}_f"/>가 control invariant이면{" "}
                    <M x="\mathcal{X}_0 \subseteq \mathcal{X}_1 \subseteq \mathcal{X}_2 \subseteq \cdots"/>이고 모든 <M x="\mathcal{X}_j"/>는 control invariant이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    (a) A plan of N steps exists at x if and only if x and some input are admissible and a plan of N − 1 steps exists at the successor. Induction over N gives the claim. (b) Control invariance means <M x="\mathcal{X}_0 \subseteq \operatorname{Pre}(\mathcal{X}_0) = \mathcal{X}_1"/>. A larger target has a larger predecessor set,
                    so <M x="\mathcal{X}_{j-1} \subseteq \mathcal{X}_j"/> implies <M x="\mathcal{X}_j = \operatorname{Pre}(\mathcal{X}_{j-1}) \subseteq \operatorname{Pre}(\mathcal{X}_j) = \mathcal{X}_{j+1}"/>. The last inclusion says that <M x="\mathcal{X}_j"/> is control invariant. ∎
                </p>} ko={<p>
                    (a) x에서 N step 계획이 있을 필요충분조건은, x와 어떤 입력이 허용되고 그 다음 상태에서 N − 1 step 계획이 있는 것이다. N에 대한 induction으로 결론을 얻는다. (b) Control invariant이면 <M x="\mathcal{X}_0 \subseteq \operatorname{Pre}(\mathcal{X}_0) = \mathcal{X}_1"/>이다. 목표 집합이 커지면 predecessor set도
                    커지므로, <M x="\mathcal{X}_{j-1} \subseteq \mathcal{X}_j"/>이면 <M x="\mathcal{X}_j = \operatorname{Pre}(\mathcal{X}_{j-1}) \subseteq \operatorname{Pre}(\mathcal{X}_j) = \mathcal{X}_{j+1}"/>이다. 이 관계는 <M x="\mathcal{X}_j"/>가 control invariant라는 뜻이기도 하다. ∎
                </p>}/>
            </Proof>
            <Example title={t("one step back from the parallelogram", "평행사변형에서 한 step 뒤로")}>
                <T en={<p>
                    Take <M x="\mathcal{X}_f = \mathcal{O}_\infty"/> from the previous example. The next state satisfies p⁺ + 1.5v⁺ = p + 2.5v + 2u and p⁺ + 0.5v⁺ = p + 1.5v + u. The input therefore has the bounds <M x="|u + \tfrac12(p + 2.5v)| \le \tfrac12"/>, <M x="|u + p + 1.5v| \le 1"/> and |u| ≤ 1. Three intervals have a common point if
                    and only if each pair has one, which requires that the distance between the centers is at most the sum of the half-widths:
                </p>} ko={<p>
                    앞의 예제에서 구한 <M x="\mathcal{O}_\infty"/>를 <M x="\mathcal{X}_f"/>로 쓰자. 다음 상태에서 p⁺ + 1.5v⁺ = p + 2.5v + 2u이고 p⁺ + 0.5v⁺ = p + 1.5v + u이다. 따라서 입력은 <M x="|u + \tfrac12(p + 2.5v)| \le \tfrac12"/>, <M x="|u + p + 1.5v| \le 1"/>, |u| ≤ 1을 만족해야 한다. 세 구간에 공통점이 있을
                    필요충분조건은 두 구간마다 공통점이 있는 것이다. 곧 중심 사이의 거리가 반폭의 합 이하이어야 한다.
                </p>}/>
                <Equation x="|p + 2.5 v| \le 3, \qquad |p + 1.5 v| \le 2, \qquad |p + 0.5 v| \le 3" terms={[["p, v", t("position and velocity", "위치와 속도")]]}/>
                <T en={<p>
                    The set <M x="\mathcal{X}_1"/> is a hexagon with the vertices ±(4.5, −3), ±(3.5, −1) and ±(0.5, 1) and the area 16, four times that of <M x="\mathcal{X}_0"/>. The program returns the same vertices.
                </p>} ko={<p>
                    <M x="\mathcal{X}_1"/>은 꼭짓점이 ±(4.5, −3), ±(3.5, −1), ±(0.5, 1)인 육각형이고 넓이는 <M x="\mathcal{X}_0"/>의 네 배인 16이다. 프로그램으로 구한 꼭짓점과 같다.
                </p>}/>
            </Example>
            <h3>{t("The Limit of Long Horizons", "Horizon을 늘릴 때의 극한")}</h3>
            <T en={<p>
                No horizon, however long, makes a state feasible from which every input sequence violates a constraint. The union of all control invariant subsets of 𝒳 is itself control invariant. It is the largest set in which the constraints can be satisfied forever. If the terminal set is control invariant, the sets <M x="\mathcal{X}_N"/> grow inside it. The recursion with <M x="\mathcal{X}_f = \mathcal{X}"/> shrinks toward it from
                outside. In contrast to the maximal admissible set, neither recursion needs to end after finitely many steps.
            </p>} ko={<p>
                어떤 입력을 써도 constraint를 위반하게 되는 상태는 horizon을 아무리 늘려도 feasible이 되지 않는다. 𝒳에 포함되는 모든 control invariant set의 합집합도 control invariant이다. 이는 constraint를 영원히 만족할 수 있는 가장 큰 집합이다. Terminal set이 control invariant이면 <M x="\mathcal{X}_N"/>은 이 집합 안에서 커진다. <M x="\mathcal{X}_f = \mathcal{X}"/>로 두고
                계산하면 바깥에서 이 집합으로 줄어든다. Maximal admissible set과 달리 두 계산 모두 유한한 step에서 끝나지 않을 수 있다.
            </p>}/>
            <Example title={t("an unstable scalar system", "불안정한 1차 시스템")}>
                <T en={<p>
                    For <M x="x_{k+1} = 2x_k + u_k"/> with |u| ≤ 1 and |x| ≤ 2 the predecessor set of |x| ≤ c is <M x="|x| \le \min(2, (c + 1)/2)"/>, because the input can shorten |2x| by at most 1. From outside c takes the values 2, 1.5, 1.25, 1.125 and so on. From inside, the LQR gain 1.618 for Q = R = 1 admits |x| ≤ 1/1.618 = 0.618, and the sets
                    grow to 0.809, 0.905, 0.952. Both sequences halve the distance to 1 in every step and never reach it.
                </p>} ko={<p>
                    |u| ≤ 1, |x| ≤ 2인 <M x="x_{k+1} = 2x_k + u_k"/>에서 입력은 |2x|를 최대 1만큼 줄일 수 있으므로, |x| ≤ c의 predecessor set은 <M x="|x| \le \min(2, (c + 1)/2)"/>이다. 바깥에서 시작하면 c는 2, 1.5, 1.25, 1.125로 줄어든다. 안쪽에서는 Q = R = 1인 LQR의 gain 1.618이 |x| ≤ 1/1.618 = 0.618에서
                    허용되고, 집합은 0.809, 0.905, 0.952로 커진다. 두 수열 모두 1과의 거리가 step마다 절반이 되며 1에 도달하지는 않는다.
                </p>}/>
            </Example>
            <T en={<p>
                The same argument bounds the feasible sets of the pendulum in the demo. Let w be the left eigenvector of the unstable eigenvalue λ = 1.368 of A, with sampling period 0.1 s. The combination <M x="z = w^\top x = \theta + 0.319\,\omega"/> obeys <M x="z_{k+1} = \lambda z_k + w^\top B u_k"/>, so |z| grows for every admissible input
                if it exceeds <M x="|w^\top B| u_{\max}/(\lambda - 1)"/>. This is 0.306 rad for a torque limit of 3 N·m, equal to the angle <M x="u_{\max}/g"/> at which the torque just balances gravity in the linear model. The set <M x="\mathcal{X}_{40}"/> computed by the program reaches |z| = 0.306.
            </p>} ko={<p>
                같은 논리로 demo의 pendulum에서 feasible set의 한계를 구할 수 있다. Sampling period가 0.1 s일 때 A의 불안정한 eigenvalue는 λ = 1.368이다. 그 left eigenvector를 w라고 하면 <M x="z = w^\top x = \theta + 0.319\,\omega"/>는 <M x="z_{k+1} = \lambda z_k + w^\top B u_k"/>를 따른다. 따라서 |z|가{" "}
                <M x="|w^\top B| u_{\max}/(\lambda - 1)"/>보다 크면 허용하는 모든 입력에서 |z|가 커진다. Torque 제한이 3 N·m이면 이 값은 0.306 rad이고, 선형 모델에서 torque가 중력과 겨우 균형을 이루는 각도 <M x="u_{\max}/g"/>와 같다. 프로그램으로 구한 <M x="\mathcal{X}_{40}"/>에서도 |z|의 최댓값은 0.306이다.
            </p>}/>

            <h2>{t("Recursive Feasibility and Stability", "Recursive feasibility와 안정성")}</h2>
            <T en={<p>
                The controller solves the following problem at every sampling instant and applies the first input <M x="u_0^\star"/>:
            </p>} ko={<p>
                제어기는 sampling instant마다 다음 문제를 풀고 첫 입력 <M x="u_0^\star"/>를 적용한다.
            </p>}/>
            <Equation x="\begin{aligned} V_N^\star(x) = \;\min_{u_0, \dots, u_{N-1}} \;\; & \sum_{k=0}^{N-1} \ell(x_k, u_k) + V_f(x_N), \qquad \ell(x, u) = \tfrac12 (x^\top Q x + u^\top R u) \\ \text{subject to} \;\; & x_{k+1} = A x_k + B u_k, \quad x_0 = x, \\ & x_k \in \mathcal{X}, \quad u_k \in \mathcal{U}, \quad x_N \in \mathcal{X}_f \end{aligned}" terms={[
                ["V_N^\\star", t("optimal cost with horizon N, defined for feasible states", "horizon이 N일 때의 optimal cost. feasible인 상태에서 정의된다")], ["\\ell", t("stage cost with positive definite Q and R", "stage cost. Q와 R은 positive definite이다")],
                ["V_f", t("terminal cost ½xᵀPx", "terminal cost ½xᵀPx")], ["\\mathcal{X}_f", t("terminal set", "terminal set")], ["x", t("measured state", "측정한 상태")], ["A, B, \\mathcal{X}, \\mathcal{U}", t("model and constraints as above", "위에서 정의한 모델과 constraint")],
            ]}/>
            <T en={<p>
                Three conditions on the terminal ingredients, collected by Mayne et al. (2000), are sufficient. With a terminal controller u = −Kx and <M x="A_K = A - BK"/>:
            </p>} ko={<p>
                Terminal cost와 terminal set에 대한 다음 세 조건이면 충분하다(Mayne et al., 2000). Terminal controller는 u = −Kx이고 <M x="A_K = A - BK"/>이다.
            </p>}/>
            <T en={<ol>
                <li><M x="\mathcal{X}_f \subseteq \mathcal{X}"/> is closed, contains a neighborhood of the origin, and <M x="-Kx \in \mathcal{U}"/> for all <M x="x \in \mathcal{X}_f"/>.</li>
                <li><M x="A_K x \in \mathcal{X}_f"/> for all <M x="x \in \mathcal{X}_f"/>.</li>
                <li><M x="V_f(A_K x) - V_f(x) \le -\ell(x, -Kx)"/> for all <M x="x \in \mathcal{X}_f"/>, with <M x="P \succ 0"/>.</li>
            </ol>} ko={<ol>
                <li><M x="\mathcal{X}_f \subseteq \mathcal{X}"/>는 closed set이고 원점의 근방을 포함하며, 모든 <M x="x \in \mathcal{X}_f"/>에서 <M x="-Kx \in \mathcal{U}"/>이다.</li>
                <li>모든 <M x="x \in \mathcal{X}_f"/>에서 <M x="A_K x \in \mathcal{X}_f"/>이다.</li>
                <li><M x="P \succ 0"/>이고, 모든 <M x="x \in \mathcal{X}_f"/>에서 <M x="V_f(A_K x) - V_f(x) \le -\ell(x, -Kx)"/>이다.</li>
            </ol>}/>
            <Theorem title={t("stability of MPC", "MPC의 안정성")}>
                <T en={<p>
                    Under these conditions the following holds for every initial state in <M x="\mathcal{X}_N"/>. (a) All later problems are feasible. (b) The optimal cost decreases by at least the stage cost,{" "}
                    <M x="V_N^\star(x_{k+1}) \le V_N^\star(x_k) - \ell(x_k, u_k)"/>. (c) The origin of the closed loop is exponentially stable. (d) <M x="V_{N+1}^\star(x) \le V_N^\star(x)"/>.
                </p>} ko={<p>
                    위의 조건에서 <M x="\mathcal{X}_N"/>의 모든 초기 상태에 대해 다음이 성립한다. (a) 이후의 모든 문제가 feasible이다. (b) Optimal cost는 stage cost 이상 줄어든다. 곧 <M x="V_N^\star(x_{k+1}) \le V_N^\star(x_k) - \ell(x_k, u_k)"/>이다. (c) Closed loop의 원점은 exponentially stable이다. (d){" "}
                    <M x="V_{N+1}^\star(x) \le V_N^\star(x)"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>(a) Feasibility.</b> Let <M x="u_0^\star, \dots, u_{N-1}^\star"/> be optimal at <M x="x_k"/> with the predicted states <M x="x_0^\star = x_k, x_1^\star, \dots, x_N^\star"/>. The model is exact, so <M x="x_{k+1} = x_1^\star"/>. At step k + 1 use the shifted sequence{" "}
                        <M x="u_1^\star, \dots, u_{N-1}^\star, -K x_N^\star"/>. Its first N − 1 inputs lead through <M x="x_2^\star, \dots, x_N^\star"/>, which were admissible in the old plan. By condition 1 the last input and the state <M x="x_N^\star"/> are admissible. By condition 2 the final
                        state <M x="A_K x_N^\star"/> lies in <M x="\mathcal{X}_f"/>.
                    </p>
                    <p>
                        <b>(b) Decrease.</b> Compared with the old plan, the shifted one saves the first stage cost, replaces the terminal cost at <M x="x_N^\star"/> by a stage cost there, and adds the terminal cost at <M x="A_K x_N^\star"/>. Its cost is{" "}
                        <M x="V_N^\star(x_k) - \ell(x_k, u_k) + [V_f(A_K x_N^\star) - V_f(x_N^\star) + \ell(x_N^\star, -K x_N^\star)]"/>. The bracket is not positive by condition 3, and the optimal cost at step k + 1 cannot be larger than the cost of a feasible plan.
                    </p>
                    <p>
                        <b>(c) Bounds and rate.</b> Let <M x="c_1 = \tfrac12 \lambda_{\min}(Q)"/>. Then <M x="V_N^\star(x) \ge \ell(x, u_0^\star) \ge c_1 \lVert x \rVert^2"/>. For an upper bound take first <M x="x \in \mathcal{X}_f"/>. The inputs −Kx are feasible for all N steps, and summing condition 3 shows that they cost at most{" "}
                        <M x="V_f(x) \le \tfrac12 \lambda_{\max}(P) \lVert x \rVert^2"/>. On the rest of <M x="\mathcal{X}_N"/> the cost is at most some number <M x="\bar V"/>, because states and inputs are bounded, and <M x="\lVert x \rVert \ge r"/> for a ball of radius r inside <M x="\mathcal{X}_f"/>, so{" "}
                        <M x="V_N^\star(x) \le (\bar V / r^2) \lVert x \rVert^2"/>. With <M x="c_2"/> as the larger of the two factors, <M x="c_1 \lVert x \rVert^2 \le V_N^\star(x) \le c_2 \lVert x \rVert^2"/> on <M x="\mathcal{X}_N"/>. Then (b) gives{" "}
                        <M x="V_N^\star(x_{k+1}) \le V_N^\star(x_k) - c_1 \lVert x_k \rVert^2 \le (1 - c_1/c_2) V_N^\star(x_k)"/>, and therefore <M x="\lVert x_k \rVert^2 \le (c_2/c_1)(1 - c_1/c_2)^k \lVert x_0 \rVert^2"/>.
                    </p>
                    <p>
                        <b>(d) Longer horizon.</b> Append <M x="-K x_N^\star"/> to the optimal sequence of horizon N. The result is feasible for N + 1 by conditions 1 and 2, and by condition 3 it costs at most <M x="V_N^\star(x)"/>. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <b>(a) Feasibility.</b> <M x="x_k"/>에서 최적인 입력을 <M x="u_0^\star, \dots, u_{N-1}^\star"/>, 예측한 상태를 <M x="x_0^\star = x_k, x_1^\star, \dots, x_N^\star"/>라고 하자. 모델이 정확하므로 <M x="x_{k+1} = x_1^\star"/>이다. Step k + 1에서는 한 step 당긴 sequence{" "}
                        <M x="u_1^\star, \dots, u_{N-1}^\star, -K x_N^\star"/>를 쓴다. 처음 N − 1개의 입력이 지나는 <M x="x_2^\star, \dots, x_N^\star"/>는 이전 계획에서 이미 허용되었다. 조건 1에 의해 마지막 입력과 상태 <M x="x_N^\star"/>가 허용되고, 조건 2에 의해 마지막 상태 <M x="A_K x_N^\star"/>는{" "}
                        <M x="\mathcal{X}_f"/>에 있다.
                    </p>
                    <p>
                        <b>(b) 비용의 감소.</b> 한 step 당긴 계획은 이전 계획에 비해 첫 stage cost가 없고, <M x="x_N^\star"/>의 terminal cost 대신 그 상태의 stage cost와 <M x="A_K x_N^\star"/>의 terminal cost가 들어간다. 따라서 그 비용은{" "}
                        <M x="V_N^\star(x_k) - \ell(x_k, u_k) + [V_f(A_K x_N^\star) - V_f(x_N^\star) + \ell(x_N^\star, -K x_N^\star)]"/>이다. 조건 3에 의해 대괄호 안은 0 이하이고, step k + 1의 optimal cost는 feasible인 계획의 비용보다 클 수 없다.
                    </p>
                    <p>
                        <b>(c) 상한, 하한, 감소율.</b> <M x="c_1 = \tfrac12 \lambda_{\min}(Q)"/>라고 하면 <M x="V_N^\star(x) \ge \ell(x, u_0^\star) \ge c_1 \lVert x \rVert^2"/>이다. 상한은 먼저 <M x="x \in \mathcal{X}_f"/>에서 구한다. 입력 −Kx는 N step 동안 feasible이고, 조건 3을 더하면 그 비용은{" "}
                        <M x="V_f(x) \le \tfrac12 \lambda_{\max}(P) \lVert x \rVert^2"/> 이하이다. <M x="\mathcal{X}_N"/>의 나머지 부분에서는 상태와 입력이 유계이므로 비용이 어떤 수 <M x="\bar V"/> 이하이다. <M x="\mathcal{X}_f"/>에 반지름 r인 공이 들어가면 이 부분에서 <M x="\lVert x \rVert \ge r"/>이므로{" "}
                        <M x="V_N^\star(x) \le (\bar V / r^2) \lVert x \rVert^2"/>이다. 두 계수 가운데 큰 값을 <M x="c_2"/>라고 하면 <M x="\mathcal{X}_N"/>에서 <M x="c_1 \lVert x \rVert^2 \le V_N^\star(x) \le c_2 \lVert x \rVert^2"/>이다. (b)에서{" "}
                        <M x="V_N^\star(x_{k+1}) \le V_N^\star(x_k) - c_1 \lVert x_k \rVert^2 \le (1 - c_1/c_2) V_N^\star(x_k)"/>이므로 <M x="\lVert x_k \rVert^2 \le (c_2/c_1)(1 - c_1/c_2)^k \lVert x_0 \rVert^2"/>이다.
                    </p>
                    <p>
                        <b>(d) 더 긴 horizon.</b> Horizon N의 optimal sequence 끝에 <M x="-K x_N^\star"/>를 붙인다. 조건 1과 2에 의해 이 sequence는 horizon N + 1에서 feasible이고, 조건 3에 의해 비용은 <M x="V_N^\star(x)"/> 이하이다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                The proof uses the optimality of the plan only once, to bound the new cost by that of the shifted plan. A solver may therefore stop early if it returns a feasible plan that is no more expensive than the shifted one. The numbers of the demo illustrate (b). For the mass on a track with N = 9, starting at
                rest 1.5 m from the goal, the optimal cost is 5.937 and the first stage cost 1.130. At the next step the optimal cost is 4.806, below the bound 5.937 − 1.130 = 4.807.
            </p>} ko={<p>
                증명에서 계획의 optimality는 새 비용이 한 step 당긴 계획의 비용보다 크지 않다는 데에만 쓰인다. 따라서 solver가 한 step 당긴 계획보다 비싸지 않은 feasible 계획을 내놓는다면 일찍 끝내도 된다. Demo의 값으로 (b)를 확인할 수 있다. Track 위의 질량이 N = 9이고 목표에서 1.5 m 떨어진 곳에 정지해 있을 때, optimal
                cost는 5.937이고 첫 stage cost는 1.130이다. 다음 step의 optimal cost는 4.806으로 상한 5.937 − 1.130 = 4.807보다 작다.
            </p>}/>

            <h2>{t("Choice of the Terminal Cost and the Terminal Set", "Terminal cost와 terminal set의 선택")}</h2>
            <T en={<p>
                <b>Terminal cost.</b> For the <Link to={to("/algo/lqr")}>LQR gain</Link> and the Riccati matrix P, condition 3 holds with equality in the whole state space. For any other stabilizing gain K the Lyapunov equation <M x="A_K^\top P A_K - P = -(Q + K^\top R K)"/> gives a P with equality. The LQR choice has a further
                advantage.
            </p>} ko={<p>
                <b>Terminal cost.</b> <Link to={to("/algo/lqr")}>LQR의 gain</Link>과 Riccati matrix P를 쓰면 조건 3이 전체 state space에서 등호로 성립한다. 안정화하는 다른 gain K를 쓸 때에는 Lyapunov equation <M x="A_K^\top P A_K - P = -(Q + K^\top R K)"/>을 풀면 등호로 성립하는 P를 얻는다. LQR을 선택하면 다음 이점도 있다.
            </p>}/>
            <Theorem title={t("optimality over the infinite horizon", "infinite horizon에서의 optimality")}>
                <T en={<p>
                    Let P and K be those of the LQR. Solve the problem without the constraint <M x="x_N \in \mathcal{X}_f"/>. If the solution satisfies <M x="x_N^\star \in \mathcal{X}_f"/>, the plan followed by u = −Kx is optimal for the constrained problem with infinite horizon.
                </p>} ko={<p>
                    P와 K가 LQR의 값이라고 하자. Constraint <M x="x_N \in \mathcal{X}_f"/>를 빼고 문제를 푼다. 그 해가 <M x="x_N^\star \in \mathcal{X}_f"/>를 만족하면, 이 계획 뒤에 u = −Kx를 이어 붙인 것은 constraint가 있는 infinite-horizon 문제의 optimum이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    For any admissible infinite sequence, the cost after step N is at least <M x="\tfrac12 x_N^\top P x_N"/>, since this is the smallest cost without constraints. Its first N steps are feasible for the problem without terminal constraint. So the value of that problem is a lower bound on the infinite-horizon cost. The plan followed by
                    −Kx is admissible, because <M x="\mathcal{X}_f"/> is invariant and admissible, and its cost after step N is exactly <M x="\tfrac12 x_N^{\star\top} P x_N^\star"/>. It attains the lower bound. ∎
                </p>} ko={<p>
                    허용하는 임의의 무한 sequence에서 step N 이후의 비용은 constraint가 없을 때의 최소 비용 <M x="\tfrac12 x_N^\top P x_N"/> 이상이다. 처음 N step은 terminal constraint가 없는 문제에서 feasible이다. 따라서 이 문제의 값은 infinite-horizon 비용의 lower bound이다. <M x="\mathcal{X}_f"/>는
                    invariant이고 그 안에서 constraint를 만족하므로, 계획 뒤에 −Kx를 이어 붙인 sequence는 허용된다. Step N 이후의 비용은 정확히 <M x="\tfrac12 x_N^{\star\top} P x_N^\star"/>이므로 lower bound와 같다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The optimal trajectory converges to the origin and enters the terminal set after finitely many steps. For each initial state a sufficiently long horizon therefore makes the terminal constraint inactive, and MPC is the optimal constrained controller (Scokaert and Rawlings, 1998). A horizon beyond this length changes nothing.
            </p>} ko={<p>
                Optimal trajectory는 원점으로 수렴하므로 유한한 step 뒤에 terminal set에 들어간다. 따라서 초기 상태마다 horizon이 충분히 길면 terminal constraint는 inactive이고, MPC는 constraint가 있는 문제의 optimal controller이다(Scokaert and Rawlings, 1998). Horizon을 그보다 늘려도 결과는 변하지 않는다.
            </p>}/>
            <T en={<p>
                <b>Terminal set.</b> Three choices satisfy conditions 1 and 2. The maximal admissible set is the largest one for a given K. The second choice is a sublevel set of the terminal cost. It is invariant, because <M x="x^\top P x"/> decreases under −Kx, and only the level c has to respect the constraints. By the Cauchy–Schwarz inequality the largest value of{" "}
                <M x="g^\top x"/> on <M x="x^\top P x \le c"/> is <M x="\sqrt{c\, g^\top P^{-1} g}"/>, so
            </p>} ko={<p>
                <b>Terminal set.</b> 조건 1과 2를 만족하는 선택은 세 가지이다. 첫째, maximal admissible set은 주어진 K에 대해 가장 큰 집합이다. 둘째는 terminal cost의 sublevel set이다. −Kx를 쓰면 <M x="x^\top P x"/>가 감소하므로 이 집합은 invariant이고, constraint를 만족하도록 level c만 정하면 된다. Cauchy–Schwarz 부등식에 의해{" "}
                <M x="x^\top P x \le c"/>에서 <M x="g^\top x"/>의 최댓값은 <M x="\sqrt{c\, g^\top P^{-1} g}"/>이므로 다음을 얻는다.
            </p>}/>
            <Equation x="\mathcal{X}_f = \{ x : x^\top P x \le c \}, \qquad c = \min_i \frac{h_i^2}{g_i^\top P^{-1} g_i}" terms={[
                ["c", t("new term: level of the ellipsoidal terminal set", "새로 추가된 항. 타원 terminal set의 level")], ["P", t("matrix of the terminal cost", "terminal cost의 행렬")], ["g_i, h_i", t("rows of the state constraints and of the input constraints for −Kx", "상태 constraint와, −Kx에 대한 입력 constraint의 행")],
            ]}/>
            <T en={<p>
                This formula works in any dimension without projections, but the constraint is quadratic, so the problem is no longer a QP. The third choice, <M x="\mathcal{X}_f = \{0\}"/>, needs no computation at all. It requires that the origin is reached within the horizon. (It does not contain a neighborhood of the origin, and the upper bound in the proof
                then needs controllability instead.) Table 1 compares the three.
            </p>} ko={<p>
                이 식은 projection 없이 어떤 차원에서도 쓸 수 있지만, constraint가 2차이므로 문제가 더 이상 QP가 아니다. 셋째 선택인 <M x="\mathcal{X}_f = \{0\}"/>은 계산이 필요 없지만 horizon 안에 원점에 도달해야 한다. (이 집합은 원점의 근방을 포함하지 않으므로 증명의 상한을 구할 때 controllability가 필요하다.) 표 1은 세
                선택을 비교한 것이다.
            </p>}/>
            <table>
                <caption>{t(
                    "Table 1. Areas of terminal and feasible sets in the state plane. Mass on a track: sampling period 0.2 s, −2 m ≤ p ≤ 0.05 m, |v| ≤ 1.5 m/s, |u| ≤ 1 N, Q = diag(1, 0.01), R = 0.01. Pendulum: 0.1 s, |θ| ≤ 0.6 rad, |ω| ≤ 2 rad/s, |u| ≤ 3 N·m, Q = diag(10, 1), R = 0.1. The origin is replaced by a square of side 2·10⁻⁴",
                    "표 1. State plane에서 terminal set과 feasible set의 넓이. Track 위의 질량: sampling period 0.2 s, −2 m ≤ p ≤ 0.05 m, |v| ≤ 1.5 m/s, |u| ≤ 1 N, Q = diag(1, 0.01), R = 0.01. Pendulum: 0.1 s, |θ| ≤ 0.6 rad, |ω| ≤ 2 rad/s, |u| ≤ 3 N·m, Q = diag(10, 1), R = 0.1. 원점은 한 변이 2·10⁻⁴인 정사각형으로 대신했다")}</caption>
                <thead><tr><th/><th>{t("track, unit m²/s", "track, 단위 m²/s")}</th><th>{t("pendulum, unit rad²/s", "pendulum, 단위 rad²/s")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("largest ellipse", "가장 큰 타원")}</th><td>0.021</td><td>0.324</td></tr>
                    <tr><th>maximal admissible set</th><td>0.233</td><td>1.121</td></tr>
                    <tr><th>{t("feasible set, N = 2 / 5 / 10 / 20", "feasible set, N = 2 / 5 / 10 / 20")}</th><td>0.70 / 1.93 / 3.83 / 5.03</td><td>1.58 / 1.89 / 2.04 / 2.07</td></tr>
                    <tr><th>{t("the same with the origin as terminal set", "원점이 terminal set일 때")}</th><td>0.03 / 0.35 / 2.31 / 4.95</td><td>0.04 / 0.81 / 1.85 / 2.07</td></tr>
                </tbody>
            </table>
            <T en={<p>
                On the track the ellipse has less than a tenth of the area of the polytope. The end of the track is only 0.05 m behind the goal, and a set that is symmetric about the origin must be as narrow on the other side. For the pendulum the ratio is 0.29. The advantage of a large terminal set is greatest for short horizons and disappears as N grows, since the feasible sets of both rows approach the same
                limit here.
            </p>} ko={<p>
                Track에서는 타원의 넓이가 polytope의 10분의 1보다 작다. 목표에서 0.05 m만 지나면 track이 끝나는데, 원점에 대해 대칭인 집합은 반대쪽도 그만큼 좁아야 하기 때문이다. Pendulum에서는 비율이 0.29이다. 큰 terminal set의 이점은 horizon이 짧을 때 가장 크고 N이 커지면 사라진다. 이 두 시스템에서는 두 행의 feasible set이 같은
                극한에 가까워지기 때문이다.
            </p>}/>

            <Algorithm code={`def terminal_set(A, B, K, 𝒳, 𝒰):
    A_K ← A − BK
    O ← {x ∈ 𝒳 : −Kx ∈ 𝒰},  S ← O
    repeat:
        S ← {x : A_K x ∈ S}                       # 1
        if O ⊆ S: return O                        # 2
        O ← O ∩ S without redundant rows

def feasible_sets(A, B, 𝒳, 𝒰, X_f, N):
    X₀ ← X_f
    for j = 0, …, N − 1:
        J ← {(x, u) : Ax + Bu ∈ X_j, u ∈ 𝒰}
        X_{j+1} ← 𝒳 ∩ projection of J on x        # 3
    return X₀, …, X_N`} steps={[
                {
                    en: "Rows of S are multiplied by the closed-loop matrix, so S holds the constraints of step t + 1 written in the initial state.",
                    ko: "S의 행에 closed-loop 행렬을 곱하므로, S는 step t + 1의 constraint를 초기 상태로 쓴 것이다.",
                },
                {
                    en: "In the plane the inclusion is tested at the vertices of O, where a linear function takes its maximum. In higher dimensions each row requires a linear program.",
                    ko: "평면에서는 O의 꼭짓점에서 포함 관계를 확인한다. 선형 함수는 꼭짓점에서 최대가 되기 때문이다. 더 높은 차원에서는 행마다 linear program이 필요하다.",
                },
                {
                    en: "The projection is a Fourier–Motzkin elimination, followed by the removal of redundant rows. Without the removal the number of rows would grow with a square in every step.",
                    ko: "Projection은 Fourier–Motzkin elimination으로 계산하고 redundant한 행을 제거한다. 제거하지 않으면 step마다 행의 수가 제곱에 비례하여 늘어난다.",
                },
            ]}/>
            <T en={<p>
                Only the terminal set enters the online problem, as a few more rows of the QP. The sets <M x="\mathcal{X}_1, \dots, \mathcal{X}_N"/> are not needed for control. They are computed offline to find out for which states a design works.
            </p>} ko={<p>
                Online으로 푸는 문제에는 terminal set만 QP의 행 몇 개로 들어간다. <M x="\mathcal{X}_1, \dots, \mathcal{X}_N"/>은 제어할 때 필요하지 않으며, 어떤 상태에서 설계가 동작하는지 알아보려고 offline으로 계산한다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><InvariantLab/></DemoBoundary>
            <T en={<p>
                The mass moves toward a wall that stands 0.05 m behind the goal. With the terminal set, reduce N to 8. The start lies outside <M x="\mathcal{X}_8"/>, and there is no plan. Switch the terminal set off and set N to 5. The first problem is now feasible, and so are the next ones, but after 1.4 s the mass is too fast to stop
                before the wall. Without the terminal set the polygons shrink with j instead of growing.
            </p>} ko={<p>
                질량은 목표에서 0.05 m 뒤에 있는 벽을 향해 움직인다. Terminal set을 켠 상태에서 N을 8로 줄이면 시작 상태가 <M x="\mathcal{X}_8"/> 밖에 있어 계획이 없다. Terminal set을 끄고 N을 5로 두면 첫 문제와 그 뒤의 몇 문제는 feasible이지만, 1.4 s 뒤에는 질량이 너무 빨라 벽 앞에서 멈출 수 없다. Terminal set이 없으면 다각형은 j가
                커질수록 넓어지지 않고 좁아진다.
            </p>}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 2. Mass on a track, start at rest at p = −1.5 m, 60 sampling periods of 0.2 s. The cost is that of the closed loop", "표 2. Track 위의 질량. p = −1.5 m에 정지한 상태에서 시작하여 0.2 s의 sampling period로 60 step. 비용은 closed loop의 값이다")}</caption>
                <thead><tr><th>N</th><th>{t("without terminal set", "terminal set이 없을 때")}</th><th>{t("with terminal set", "terminal set이 있을 때")}</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>{t("infeasible at step 9", "step 9에서 infeasible")}</td><td>{t("start infeasible", "시작부터 infeasible")}</td></tr>
                    <tr><td>2, 3, 4</td><td>{t("infeasible at step 8", "step 8에서 infeasible")}</td><td>{t("start infeasible", "시작부터 infeasible")}</td></tr>
                    <tr><td>5</td><td>{t("infeasible at step 7", "step 7에서 infeasible")}</td><td>{t("start infeasible", "시작부터 infeasible")}</td></tr>
                    <tr><td>6</td><td>5.9303</td><td>{t("start infeasible", "시작부터 infeasible")}</td></tr>
                    <tr><td>8</td><td>5.9293</td><td>{t("start infeasible", "시작부터 infeasible")}</td></tr>
                    <tr><td>9, 12</td><td>5.9293</td><td>5.9293</td></tr>
                </tbody>
            </table>
            <table>
                <caption>{t("Table 3. The same system from a grid of 15 × 15 initial states, −1.95 m ≤ p ≤ 0.05 m, |v| ≤ 1.5 m/s. Number of states with a feasible first problem, and how many of them become infeasible later", "표 3. 같은 시스템에서 15 × 15 격자의 초기 상태, −1.95 m ≤ p ≤ 0.05 m, |v| ≤ 1.5 m/s. 첫 문제가 feasible인 상태의 수와 그 가운데 나중에 infeasible이 되는 수")}</caption>
                <thead><tr><th>N</th><th>{t("without: feasible", "없을 때: feasible")}</th><th>{t("later infeasible", "나중에 infeasible")}</th><th>{t("with: feasible", "있을 때: feasible")}</th><th>{t("later infeasible", "나중에 infeasible")}</th></tr></thead>
                <tbody>
                    <tr><td>2</td><td>194</td><td>141</td><td>25</td><td>0</td></tr><tr><td>5</td><td>178</td><td>92</td><td>66</td><td>0</td></tr>
                    <tr><td>8</td><td>176</td><td>0</td><td>113</td><td>0</td></tr><tr><td>12</td><td>176</td><td>0</td><td>150</td><td>0</td></tr>
                </tbody>
            </table>
            <T en={<p>
                With the terminal set no feasible start is lost, as the theorem states. The price is visible as well. For N = 2 only 25 starts are accepted, although 194 − 141 = 53 succeed without the set, and at N = 8 the controller without terminal set is successful from 176 starts and the one with it from 113. The condition is
                sufficient, not necessary: a long horizon can work without a terminal set, but nothing in the design guarantees it, and the length that is needed must be found by such a computation. From N = 9 the two controllers have the same cost for the start of Table 2, in agreement with the theorem on the infinite horizon.
            </p>} ko={<p>
                정리에서 말한 대로 terminal set이 있으면 feasible인 시작 상태는 끝까지 feasible이다. 대가도 있다. N = 2에서는 시작 상태 25개만 받아들이지만, terminal set이 없으면 194 − 141 = 53개에서 성공한다. N = 8에서는 terminal set이 없는 제어기가 176개, 있는 제어기가 113개에서 성공한다. 이 조건은 충분조건이며 필요조건이
                아니다. Horizon이 길면 terminal set이 없어도 동작할 수 있지만 설계만으로는 보장되지 않고, 필요한 길이는 이런 계산으로 찾아야 한다. 표 2의 시작 상태에서는 N = 9부터 두 제어기의 비용이 같다. Infinite horizon에 대한 정리와 일치하는 결과이다.
            </p>}/>

            <h2>{t("Choice of the Parameters", "파라미터의 선택")}</h2>
            <T en={<p>
                Design K and P by LQR and compute <M x="\mathcal{O}_\infty"/>. A larger R gives a smaller gain, which reaches the input limit later. With R ten times as large as in Table 1, the area of the terminal set grows from 0.233 to 0.709 m²/s for the track and only from 1.121 to 1.248 rad²/s for the pendulum, whose gain cannot
                fall below what stabilization requires. The recursion for the track then needs 11 steps instead of 2. Then increase N until <M x="\mathcal{X}_N"/> contains the states from which the system has to start. In Table 1 the area for the pendulum hardly grows beyond N = 10, so a longer
                horizon would cost computing time without enlarging the set. If the required states are still outside, only a stronger actuator or wider constraints help. State constraints that may be violated in an emergency are better formulated with <Link to={to("/algo/mpc")}>slack variables</Link>, which
                keep the problem feasible but give up the guarantee for the constraint.
            </p>} ko={<p>
                먼저 LQR로 K와 P를 구하고 <M x="\mathcal{O}_\infty"/>를 계산한다. R을 키우면 gain이 작아져 입력 제한에 늦게 도달한다. R이 표 1의 10배이면 terminal set의 넓이는 track에서 0.233에서 0.709 m²/s로 커지지만, pendulum에서는 1.121에서 1.248 rad²/s로 조금만 커진다. Pendulum의 gain은 안정화에 필요한 값보다 작아질 수 없기 때문이다. Track에서는 계산에 필요한 step이
                2에서 11로 늘어난다. 다음으로 시스템이 시작해야 하는 상태가 <M x="\mathcal{X}_N"/>에 들어올 때까지 N을 늘린다. 표 1에서 pendulum의 넓이는 N = 10 이후 거의 늘지 않는다. 이보다 긴 horizon은 계산
                시간만 늘리고 집합을 넓히지 못한다. 필요한 상태가 여전히 밖에 있다면 더 강한 actuator를 쓰거나 constraint를 넓히는 수밖에 없다. 비상시에 어겨도 되는 상태 constraint는 <Link to={to("/algo/mpc")}>slack variable</Link>로 나타내는 편이 낫다. 문제는 항상 feasible이지만 그 constraint에 대한 보장은 없어진다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                First, the proof assumes that the plant follows the model exactly. Table 4 applies the linear controller to the nonlinear pendulum. Without a disturbance no run becomes infeasible, which is plausible here because the true gravity torque g sin θ is smaller than that of the linear model. A constant load torque of 0.1 or 0.3 N·m, which the model does not
                contain, pushes states near the boundary out of the feasible set. Robust MPC therefore tightens the constraints by the possible effect of the disturbance.
            </p>} ko={<p>
                첫째, 증명은 plant가 모델과 정확히 같다고 가정한다. 표 4는 선형 제어기를 비선형 pendulum에 적용한 결과이다. Disturbance가 없으면 infeasible이 되는 경우가 없다. 실제 중력 torque g sin θ가 선형 모델의 값보다 작으므로 예상할 수 있는 결과이다. 모델에 없는 0.1 N·m나 0.3 N·m의 일정한 load torque가 있으면 경계 근처의 상태가 feasible set
                밖으로 밀려난다. 그래서 robust MPC는 disturbance가 미칠 수 있는 영향만큼 constraint를 좁힌다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Runs on the nonlinear pendulum that become infeasible within 4 s, starting at 0.999 times the six vertices of the feasible set", "표 4. 비선형 pendulum에서 4 s 안에 infeasible이 된 횟수. 시작 상태는 feasible set의 꼭짓점 6개에 0.999를 곱한 점이다")}</caption>
                <thead><tr><th>{t("load torque (N·m)", "load torque(N·m)")}</th><th>0</th><th>0.1</th><th>0.3</th></tr></thead>
                <tbody>
                    <tr><th>N = 2</th><td>0</td><td>0</td><td>0</td></tr><tr><th>N = 5</th><td>0</td><td>0</td><td>1</td></tr><tr><th>N = 10</th><td>0</td><td>1</td><td>2</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The larger the feasible set, the closer its boundary is to states that cannot be saved, so N = 10 loses more runs than N = 2. Second, the constraints hold at the sampling instants only. The vertex (−0.55 m, 1.1 m/s) of the largest set of the track belongs to a mass that brakes with 1 N and stops at −0.55 + 1.1²/2 = 0.055 m, which is 5 mm beyond the
                end of the track, between two samples. A margin in the constraint removes this error. Third, the number of rows and the effort of the projection grow quickly with the dimension, so exact N-step feasible sets are practical only for systems with few states. Ellipsoidal sets or long horizons are
                used instead. The ellipse can be optimized with a <Link to={to("/algo/semidefinite-programming")}>semidefinite program</Link>. For nonlinear dynamics the sets are no longer polytopes. The page
                on <Link to={to("/algo/cbf")}>control barrier functions</Link> starts from a given invariant set and enforces it with a single inequality on the input.
            </p>} ko={<p>
                Feasible set이 클수록 그 경계는 더 이상 되돌릴 수 없는 상태에 가깝다. 그래서 N = 10에서 N = 2보다 많이 실패한다. 둘째, constraint는 sampling instant에서만 성립한다. Track에서 구한 가장 큰 집합의 꼭짓점 (−0.55 m, 1.1 m/s)에서 1 N으로 제동하면 질량은 −0.55 + 1.1²/2 = 0.055 m에서 멈춘다. 두 sample 사이에 track의 끝을
                5 mm 넘는 것이다. Constraint에 margin을 두면 이 오차를 없앨 수 있다. 셋째, 행의 수와 projection의 계산량은 차원에 따라 빠르게 늘어난다. 그래서 N-step feasible set을 정확히 구하는 방법은 상태가 적은 시스템에서만 실용적이고, 그 밖에는 타원이나 긴 horizon을
                쓴다. 타원은 <Link to={to("/algo/semidefinite-programming")}>semidefinite program</Link>으로 최적화할 수 있다. Dynamics가 비선형이면 이 집합들은 polytope가 아니다. <Link to={to("/algo/cbf")}>Control barrier function</Link> 페이지에서는 invariant set이 주어졌을 때 입력에 대한 부등식 하나로 그 집합을 벗어나지 않게 한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/control/invariant.py", code: invariant}, {path: "python/copt/convex/polytope.py", code: polytope}, {path: "document/src/engine/invariant.ts", code: typescript},
            ]}/>
            <References works={["blanchini", "gilberttan", "mayne", "rawlings", "scokaert"]}/>
        </>
    )
}

export default InvariantSets
