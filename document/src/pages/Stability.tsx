import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import StabilityLab from "../views/StabilityLab"
import python from "../../../python/copt/control/stability.py?raw"
import plants from "../../../python/copt/control/plants.py?raw"
import typescript from "../engine/stability.ts?raw"

const Stability = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A controller must first of all keep the system near the desired state. The question of this page is the following. The closed loop{" "}
                <M x="\dot x = f(x)"/> and a state at which it can rest are given. It is to be decided whether every solution that starts nearby stays
                nearby, whether it converges, and from how far away it still converges. The solution is known in closed form only for <Link to={to("/algo/linear-systems")}>linear systems</Link> and
                a few nonlinear ones, and a simulation covers one initial state at a time. Lyapunov's methods answer the question from f
                alone. The example is a pendulum held upright by a motor with limited torque.
            </p>} ko={<p>
                제어기는 무엇보다 시스템을 원하는 상태 근처에 유지해야 한다. 이 페이지에서 다루는 문제는 다음과 같다. Closed loop{" "}
                <M x="\dot x = f(x)"/>와 시스템이 정지해 있을 수 있는 상태가 주어진다. 근처에서 시작한 해가 계속 근처에 머무는지, 그 상태로 수렴하는지,
                얼마나 먼 곳에서 시작해도 수렴하는지를 판별해야 한다. 해를 식으로 구할 수 있는 것은 <Link to={to("/algo/linear-systems")}>선형 시스템</Link>과 일부 비선형 시스템뿐이고, 시뮬레이션은 한 번에 초기 상태
                하나만 확인한다. Lyapunov의 방법은 해를 구하지 않고 f만으로 이 문제에 답한다. 예제는 torque가 제한된 모터로 세운 pendulum이다.
            </p>}/>

            <h2>{t("State-Space Model", "State-space model")}</h2>
            <T en={<p>
                The state collects the variables whose present values, together with the future input, determine the future. An equation of motion
                of second order becomes a first-order system when the velocity is added to the state.
            </p>} ko={<p>
                상태는 현재 값과 앞으로의 입력만으로 이후의 운동이 정해지도록 모은 변수이다. 2차 운동 방정식은 속도를 상태에 넣으면 1차 시스템이 된다.
            </p>}/>
            <Equation x="\dot x = f(x, u), \qquad u = \pi(x)" terms={[
                ["x", t("state, here the angle θ and the rate ω", "상태. 여기서는 각도 θ와 각속도 ω")], ["u", t("input, here the motor torque", "입력. 여기서는 모터 torque")],
                ["f", t("dynamics", "dynamics")], ["\\pi", t("feedback law", "feedback 제어 법칙")],
            ]}/>
            <T en={<p>For a pendulum of unit mass and length with θ measured from the upright position, and a saturated linear feedback,</p>}
               ko={<p>질량과 길이가 1이고 θ를 upright position에서 재는 pendulum에, saturation이 있는 선형 feedback을 적용하면 다음과 같다.</p>}/>
            <Equation x="\begin{bmatrix} \dot\theta \\ \dot\omega \end{bmatrix} = \begin{bmatrix} \omega \\ g \sin\theta + u \end{bmatrix}, \qquad u = \operatorname{sat}_{u_{\max}}\!\big(-k_p \theta - k_d \omega\big)" terms={[
                ["\\theta", t("angle from the upright position", "upright position에서 잰 각도")], ["\\omega", t("angular velocity", "각속도")], ["g", t("gravitational acceleration, 9.81 m/s²", "중력 가속도. 9.81 m/s²")],
                ["k_p, k_d", t("feedback gains, 20 and 5 in the examples", "feedback gain. 예제에서는 20과 5")], ["\\operatorname{sat}", t("clipping to the torque limit ±uₘₐₓ", "torque 제한 ±uₘₐₓ로 자르는 함수")],
            ]}/>
            <T en={<p>
                Inserting the feedback law gives an autonomous system <M x="\dot x = f(x)"/>, with the input no longer visible. The page assumes that f is
                locally Lipschitz, so that a unique solution exists for every initial state. The saturation is not differentiable at its corners, but it is
                Lipschitz, and near the origin it is inactive.
            </p>} ko={<p>
                제어 법칙을 대입하면 입력이 드러나지 않는 autonomous system <M x="\dot x = f(x)"/>가 된다. 이 페이지에서는 f가 locally Lipschitz라고
                가정한다. 그러면 초기 상태마다 해가 하나씩 존재한다. Saturation은 꺾이는 점에서 미분할 수 없지만 Lipschitz 조건은 만족하며, 원점 근처에서는 작동하지
                않는다.
            </p>}/>

            <h2>{t("Equilibrium Points", "Equilibrium point")}</h2>
            <Definition title="equilibrium point">
                <T en={<p>A state x<sub>e</sub> with f(x<sub>e</sub>) = 0 is an equilibrium point. A solution that starts there stays there.</p>}
                   ko={<p>f(x<sub>e</sub>) = 0인 상태 x<sub>e</sub>를 equilibrium point라고 한다. 이 점에서 시작한 해는 그 점에 머문다.</p>}/>
            </Definition>
            <T en={<p>
                It is enough to study the origin, because the variable x − x<sub>e</sub> moves any equilibrium point there. For the pendulum, ω = 0 and{" "}
                <M x="g\sin\theta + u = 0"/> are required. Without saturation this reads <M x="g \sin\theta = k_p\theta"/>, whose only solution is θ = 0 if{" "}
                <M x="k_p > g"/>, since <M x="|\sin\theta| \le |\theta|"/>. With saturation, <M x="\sin\theta = \pm u_{\max}/g"/> gives further
                equilibrium points if <M x="u_{\max} < g"/>. For 8 N·m the nearest ones lie at ±54.6°. The feedback is saturated there, since{" "}
                <M x="k_p\theta = 19.1"/> exceeds 8, which confirms that they are equilibrium points of the closed loop.
            </p>} ko={<p>
                변수를 x − x<sub>e</sub>로 바꾸면 어떤 equilibrium point도 원점으로 옮길 수 있으므로 원점만 분석하면 된다. Pendulum에서는 ω = 0이고{" "}
                <M x="g\sin\theta + u = 0"/>이어야 한다. Saturation이 없으면 이 식은 <M x="g \sin\theta = k_p\theta"/>이다.{" "}
                <M x="|\sin\theta| \le |\theta|"/>이므로 <M x="k_p > g"/>이면 해는 θ = 0뿐이다. Saturation이 있고 <M x="u_{\max} < g"/>이면{" "}
                <M x="\sin\theta = \pm u_{\max}/g"/>에서 equilibrium point가 더 생긴다. 8 N·m에서 가장 가까운 것은 ±54.6°이다. 이 각도에서는{" "}
                <M x="k_p\theta = 19.1"/>이 8보다 커서 실제로 saturation 상태이므로, closed loop의 equilibrium point가 맞다.
            </p>}/>

            <h2>{t("Definitions of Stability", "안정성의 정의")}</h2>
            <T en={<p>Let x = 0 be an equilibrium point of ẋ = f(x). Khalil (2002) distinguishes the following properties.</p>}
               ko={<p>x = 0이 ẋ = f(x)의 equilibrium point라고 하자. Khalil(2002)은 다음 성질을 구분한다.</p>}/>
            <Equation x="\forall \varepsilon > 0 \;\; \exists \delta > 0 : \quad \lVert x(0) \rVert < \delta \;\Rightarrow\; \lVert x(t) \rVert < \varepsilon \;\; \forall t \ge 0" terms={[
                ["\\varepsilon", t("allowed distance from the equilibrium point", "equilibrium point에서 허용하는 거리")], ["\\delta", t("bound on the initial state", "초기 상태의 범위")], ["x(t)", t("solution that starts at x(0)", "x(0)에서 시작하는 해")],
            ]}/>
            <T en={<ul>
                <li><b>Stable</b>: the condition above holds. The state stays close but need not converge. An undamped pendulum hanging down is an example.</li>
                <li><b>Asymptotically stable</b>: stable, and x(t) → 0 for all x(0) in a neighborhood. The set of all such x(0) is the <b>region of attraction</b>. If it is the whole state space, the equilibrium point is <b>globally asymptotically stable</b>.</li>
                <li><b>Exponentially stable</b>: ‖x(t)‖ ≤ k‖x(0)‖e<sup>−λt</sup> in a neighborhood for some k, λ &gt; 0. For linear systems asymptotic and exponential stability coincide.</li>
            </ul>} ko={<ul>
                <li><b>Stable</b>: 위 조건이 성립한다. 상태가 가까이 머물지만 수렴할 필요는 없다. 마찰 없이 아래로 매달린 pendulum이 그 예이다.</li>
                <li><b>Asymptotically stable</b>: stable이고, 근방의 모든 x(0)에서 x(t) → 0이다. 이러한 x(0)의 집합이 <b>region of attraction</b>이다. 이 집합이 전체 상태 공간이면 <b>globally asymptotically stable</b>이다.</li>
                <li><b>Exponentially stable</b>: 근방에서 어떤 k, λ &gt; 0에 대해 ‖x(t)‖ ≤ k‖x(0)‖e<sup>−λt</sup>이다. 선형 시스템에서는 asymptotic stability와 exponential stability가 같다.</li>
            </ul>}/>
            <T en={<p>Two scalar examples separate these notions.</p>} ko={<p>상태가 하나인 두 시스템으로 이 정의들의 차이를 확인할 수 있다.</p>}/>
            <Example>
                <T en={<ul>
                    <li>For <M x="\dot x = -x^3"/> the solution is <M x="x(t) = x_0 / \sqrt{1 + 2 x_0^2 t}"/>. It converges, but only like <M x="1/\sqrt{2t}"/>, so the origin is asymptotically and not exponentially stable.</li>
                    <li>For an angle on the circle with <M x="\dot\alpha = 1 - \cos\alpha"/>, every solution converges to α = 0, because α never decreases and can stop only at a multiple of 2π. A start at a small α &gt; 0 nevertheless travels round the whole circle first. Convergence alone therefore does not imply stability, which is why the definition of asymptotic stability asks for both.</li>
                </ul>} ko={<ul>
                    <li><M x="\dot x = -x^3"/>의 해는 <M x="x(t) = x_0 / \sqrt{1 + 2 x_0^2 t}"/>이다. 수렴하지만 <M x="1/\sqrt{2t}"/>의 속도로만 줄어들므로, 원점은 asymptotically stable이지만 exponentially stable은 아니다.</li>
                    <li>원 위의 각도 α가 <M x="\dot\alpha = 1 - \cos\alpha"/>를 따른다고 하자. α는 줄어들지 않고 2π의 배수에서만 멈출 수 있으므로 모든 해가 α = 0으로 수렴한다. 그러나 작은 α &gt; 0에서 시작한 해는 원을 한 바퀴 돈 뒤에야 돌아온다. 수렴한다고 해서 stable인 것은 아니므로, asymptotic stability의 정의에는 두 조건이 모두 들어 있다.</li>
                </ul>}/>
            </Example>

            <h2>{t("Lyapunov's Direct Method", "Lyapunov's direct method")}</h2>
            <T en={<p>
                In a mechanical system with friction the energy decreases until the system rests. The direct method keeps this argument and drops the
                requirement that the function be an energy. Along a solution, the chain rule gives the rate of change of a function V without knowledge of the
                solution itself:
            </p>} ko={<p>
                마찰이 있는 기계 시스템에서는 정지할 때까지 energy가 줄어든다. Direct method는 이 논리를 그대로 쓰되, 함수가 실제 energy일 것을 요구하지
                않는다. 함수 V가 해를 따라 변하는 속도는 chain rule로 구하며, 이때 해를 알 필요가 없다.
            </p>}/>
            <Equation x="\dot V(x) = \frac{d}{dt} V(x(t)) = \nabla V(x)^\top f(x)" terms={[
                ["V", t("new term: Lyapunov function candidate, continuously differentiable", "새로 추가된 항. Lyapunov function의 후보. 연속 미분 가능한 함수")], ["\\dot V", t("new term: derivative of V along the solutions", "새로 추가된 항. 해를 따라 계산한 V의 미분")],
                ["f", t("right side of the closed loop ẋ = f(x)", "closed loop ẋ = f(x)의 우변")],
            ]}/>
            <T en={<p>
                V is positive definite on a set D if V(0) = 0 and V(x) &gt; 0 for every other x in D, and positive semidefinite if V(x) ≥ 0. Negative
                definite and semidefinite are defined with the opposite sign.
            </p>} ko={<p>
                집합 D에서 V(0) = 0이고 나머지 모든 x에서 V(x) &gt; 0이면 V가 positive definite라고 하고, V(x) ≥ 0이면 positive semidefinite라고 한다.
                부호가 반대이면 negative definite, negative semidefinite라고 한다.
            </p>}/>
            <Theorem title={t("Lyapunov", "Lyapunov")}>
                <T en={<p>
                    Let D be an open set that contains x = 0, and let V be positive definite on D. If <M x="\dot V \le 0"/> on D, the origin is stable. If{" "}
                    <M x="\dot V < 0"/> on D except at 0, it is asymptotically stable. If in addition D is the whole space and V(x) → ∞ as ‖x‖ → ∞
                    (V is radially unbounded), it is globally asymptotically stable.
                </p>} ko={<p>
                    D가 x = 0을 포함하는 열린 집합이고 V가 D에서 positive definite라고 하자. D에서 <M x="\dot V \le 0"/>이면 원점은 stable이다. 0을 제외한 D에서{" "}
                    <M x="\dot V < 0"/>이면 asymptotically stable이다. 여기에 더해 D가 전체 공간이고 ‖x‖ → ∞일 때 V(x) → ∞이면(radially unbounded)
                    globally asymptotically stable이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li><b>Stability.</b> Given ε, choose r ≤ ε such that the closed ball of radius r lies in D. On its boundary the continuous function V attains a minimum α, and α &gt; 0. Choose β with 0 &lt; β &lt; α. The part of {"{V ≤ β}"} inside the ball does not touch the boundary. A solution that starts in it cannot leave, because it would have to cross ‖x‖ = r, where V ≥ α, although V never increases. Since V is continuous and V(0) = 0, there is a δ with V(x) &lt; β for ‖x‖ &lt; δ. Every start within δ therefore remains within r ≤ ε.</li>
                    <li><b>Convergence.</b> V(x(t)) decreases and is bounded below, so it has a limit c ≥ 0. Suppose c &gt; 0. By continuity V &lt; c on some ball of radius d, so the solution stays in d ≤ ‖x‖ ≤ r. On this compact set V̇ has a maximum −γ &lt; 0, hence V(x(t)) ≤ V(x(0)) − γt, which becomes negative. This contradicts V ≥ 0, so c = 0. Because V has a positive minimum on every shell e ≤ ‖x‖ ≤ r, V → 0 implies x → 0.</li>
                    <li><b>Global result.</b> If V is radially unbounded, every sublevel set is bounded. For any start, r can be taken so large that α &gt; V(x(0)), and steps 1 and 2 apply.</li>
                </ol>} ko={<ol>
                    <li><b>Stability.</b> ε이 주어지면 반지름 r의 닫힌 공이 D에 들어가도록 r ≤ ε을 고른다. 연속 함수 V는 이 공의 경계에서 최솟값 α를 가지며 α &gt; 0이다. 0 &lt; β &lt; α인 β를 고르면, 공 안에서 {"{V ≤ β}"}인 부분은 경계에 닿지 않는다. 여기에서 시작한 해가 밖으로 나가려면 V ≥ α인 ‖x‖ = r을 지나야 하는데, V는 증가하지 않으므로 나갈 수 없다. V가 연속이고 V(0) = 0이므로 ‖x‖ &lt; δ에서 V(x) &lt; β인 δ가 있다. 따라서 δ 안에서 시작한 해는 r ≤ ε 안에 머문다.</li>
                    <li><b>수렴.</b> V(x(t))는 감소하고 아래로 유계이므로 극한 c ≥ 0을 갖는다. c &gt; 0이라고 가정하자. V의 연속성에 따라 반지름 d인 어떤 공에서 V &lt; c이므로 해는 d ≤ ‖x‖ ≤ r에 머문다. 이 compact set에서 V̇의 최댓값을 −γ &lt; 0이라고 하면 V(x(t)) ≤ V(x(0)) − γt이고, 시간이 지나면 우변이 음수가 된다. 이는 V ≥ 0에 모순이므로 c = 0이다. V는 모든 e에 대해 e ≤ ‖x‖ ≤ r에서 양의 최솟값을 가지므로 V → 0이면 x → 0이다.</li>
                    <li><b>Global.</b> V가 radially unbounded이면 모든 sublevel set이 유계이다. 어떤 초기 상태에서도 α &gt; V(x(0))가 되도록 r을 크게 잡을 수 있으므로 1과 2가 그대로 적용된다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The theorem is a sufficient condition. A candidate that fails says nothing about the system, only about the candidate. Converse theorems
                state that an asymptotically stable equilibrium point always has some Lyapunov function (Khalil, 2002), but they give no practical
                construction. If V is bounded by quadratic functions, the theorem also yields a rate:
            </p>} ko={<p>
                이 정리는 충분조건이다. 어떤 후보 V가 조건을 만족하지 못해도 그 후보가 맞지 않을 뿐 시스템이 unstable이라는 뜻은 아니다. Converse theorem에 따르면
                asymptotically stable인 equilibrium point에는 Lyapunov function이 항상 존재하지만(Khalil, 2002), 실제로 구하는 방법은 알려 주지 않는다. V의
                위아래를 2차 함수로 제한할 수 있으면 수렴 속도도 얻는다.
            </p>}/>
            <Equation x="c_1 \lVert x \rVert^2 \le V \le c_2 \lVert x \rVert^2, \;\; \dot V \le -c_3 \lVert x \rVert^2 \quad\Longrightarrow\quad \lVert x(t) \rVert \le \sqrt{c_2 / c_1} \; e^{-\frac{c_3}{2 c_2} t} \, \lVert x(0) \rVert" terms={[
                ["c_1, c_2", t("new terms: constants of the quadratic bounds on V", "새로 추가된 항. V를 위아래로 제한하는 2차 함수의 계수")], ["c_3", t("new term: constant of the bound on V̇", "새로 추가된 항. V̇을 제한하는 계수")],
                ["V, \\dot V", t("Lyapunov function and its derivative along the solutions", "Lyapunov function과 해를 따라 계산한 미분")], ["x(t)", t("solution that starts at x(0)", "x(0)에서 시작하는 해")],
            ]}/>
            <T en={<p>
                The bounds give <M x="\dot V \le -(c_3/c_2) V"/>, so <M x="V e^{(c_3/c_2) t}"/> does not increase and{" "}
                <M x="V(x(t)) \le V(x(0)) \, e^{-(c_3/c_2)t}"/>. Inserting the lower bound on the left and the upper bound on the right and taking the square
                root gives the result.
            </p>} ko={<p>
                세 부등식에서 <M x="\dot V \le -(c_3/c_2) V"/>이므로 <M x="V e^{(c_3/c_2) t}"/>는 증가하지 않고{" "}
                <M x="V(x(t)) \le V(x(0)) \, e^{-(c_3/c_2)t}"/>이다. 좌변에는 V의 하한, 우변에는 상한을 대입하고 제곱근을 취하면 위의 결과를 얻는다.
            </p>}/>

            <h2>{t("The Lyapunov Equation", "Lyapunov equation")}</h2>
            <T en={<p>
                For a linear system <M x="\dot x = Ax"/> the search for V is a linear problem. With the quadratic candidate <M x="V = x^\top P x"/> and
                symmetric P, <M x="\dot V = \dot x^\top P x + x^\top P \dot x = x^\top (A^\top P + P A) x"/>. Prescribing the right side gives an equation for P:
            </p>} ko={<p>
                선형 시스템 <M x="\dot x = Ax"/>에서는 V를 찾는 문제가 선형 방정식으로 바뀐다. 대칭 행렬 P를 쓴 2차 함수 <M x="V = x^\top P x"/>를 후보로 하면{" "}
                <M x="\dot V = \dot x^\top P x + x^\top P \dot x = x^\top (A^\top P + P A) x"/>이다. 우변을 미리 정하면 P에 대한 방정식을 얻는다.
            </p>}/>
            <Equation x="V(x) = x^\top P x, \qquad A^\top P + P A = -Q \quad\Longrightarrow\quad \dot V = -x^\top Q x" terms={[
                ["V", t("Lyapunov function", "Lyapunov function")], ["P", t("new term: symmetric solution of the Lyapunov equation", "새로 추가된 항. Lyapunov equation의 대칭인 해")],
                ["Q", t("new term: chosen positive definite matrix, here the identity", "새로 추가된 항. 직접 정하는 positive definite 행렬. 여기서는 identity matrix")], ["A", t("matrix of the closed loop", "closed loop의 행렬")],
            ]}/>
            <Theorem title={t("Lyapunov equation", "Lyapunov equation")}>
                <T en={<p>
                    Let Q be positive definite. All eigenvalues of A have negative real parts if and only if the Lyapunov equation has a positive definite solution
                    P. The solution is then unique and equals <M x="P = \int_0^\infty e^{A^\top t} Q e^{At} dt"/>.
                </p>} ko={<p>
                    Q가 positive definite라고 하자. A의 모든 eigenvalue의 실수부가 음수일 필요충분조건은 Lyapunov equation이 positive definite인 해 P를 갖는 것이다. 이때 해는
                    유일하며 <M x="P = \int_0^\infty e^{A^\top t} Q e^{At} dt"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li><b>P exists ⇒ eigenvalues in the left half-plane.</b> Let Av = λv. Multiplying the equation by v* and v gives 2 Re(λ) v*Pv = −v*Qv. Since v*Pv &gt; 0 and v*Qv &gt; 0, Re λ &lt; 0.</li>
                    <li><b>Eigenvalues in the left half-plane ⇒ P exists.</b> The integrand decays exponentially, so the integral converges. It is positive definite because x<sup>⊤</sup>Px is the integral of the positive function x(t)<sup>⊤</sup>Qx(t). Inserting it gives <M x="A^\top P + PA = \int_0^\infty \frac{d}{dt}\big(e^{A^\top t} Q e^{At}\big) dt = 0 - Q"/>.</li>
                    <li><b>Uniqueness.</b> The difference Δ of two solutions satisfies <M x="A^\top \Delta + \Delta A = 0"/>. Then <M x="e^{A^\top t} \Delta e^{At}"/> has zero derivative and keeps its value Δ, but it tends to zero, so Δ = 0.</li>
                </ol>} ko={<ol>
                    <li><b>P가 있으면 eigenvalue의 실수부가 음수이다.</b> Av = λv라고 하고 방정식의 양쪽에 v*와 v를 곱하면 2 Re(λ) v*Pv = −v*Qv이다. v*Pv &gt; 0이고 v*Qv &gt; 0이므로 Re λ &lt; 0이다.</li>
                    <li><b>Eigenvalue의 실수부가 음수이면 P가 있다.</b> 피적분 함수가 지수적으로 줄어들므로 적분이 수렴한다. x<sup>⊤</sup>Px는 양수인 함수 x(t)<sup>⊤</sup>Qx(t)의 적분이므로 P는 positive definite이다. 이를 대입하면 <M x="A^\top P + PA = \int_0^\infty \frac{d}{dt}\big(e^{A^\top t} Q e^{At}\big) dt = 0 - Q"/>이다.</li>
                    <li><b>유일성.</b> 두 해의 차 Δ는 <M x="A^\top \Delta + \Delta A = 0"/>을 만족한다. 그러면 <M x="e^{A^\top t} \Delta e^{At}"/>의 미분이 0이므로 값이 Δ로 일정하다. 그런데 이 식은 0으로 수렴하므로 Δ = 0이다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The integral also interprets V. x<sup>⊤</sup>Px is the total cost <M x="\int_0^\infty x(t)^\top Q x(t)\,dt"/> that the closed loop accumulates
                from x. LQR minimizes a cost of this form over the feedback gain.
            </p>} ko={<p>
                이 적분은 V의 의미도 보여 준다. x<sup>⊤</sup>Px는 x에서 시작한 closed loop가 누적하는 비용 <M x="\int_0^\infty x(t)^\top Q x(t)\,dt"/>이다.
                LQR은 이런 형태의 비용을 최소로 하는 feedback gain을 구한다.
            </p>}/>
            <Example title={t("the upright pendulum", "upright pendulum")}>
                <T en={<p>
                    Near θ = 0, sin θ ≈ θ, and with <M x="k_p = 20"/>, <M x="k_d = 5"/> the closed loop is
                </p>} ko={<p>
                    θ = 0 근처에서 sin θ ≈ θ이고 <M x="k_p = 20"/>, <M x="k_d = 5"/>이면 closed loop는 다음과 같다.
                </p>}/>
                <Equation x="A = \begin{bmatrix} 0 & 1 \\ g - k_p & -k_d \end{bmatrix} = \begin{bmatrix} 0 & 1 \\ -10.19 & -5 \end{bmatrix}, \qquad P = \begin{bmatrix} p_{11} & p_{12} \\ p_{12} & p_{22} \end{bmatrix}" terms={[
                    ["A", t("Jacobian of the closed loop at x = 0", "x = 0에서 closed loop의 Jacobian")], ["g", t("gravitational acceleration", "중력 가속도")], ["k_p, k_d", t("feedback gains", "feedback gain")], ["P", t("unknown solution of the Lyapunov equation", "Lyapunov equation의 미지의 해")],
                ]}/>
                <T en={<p>With Q = I, the three distinct entries of the equation are solved one after the other:</p>}
                   ko={<p>Q = I이면 방정식의 서로 다른 원소 세 개를 차례로 풀 수 있다.</p>}/>
                <Equation x="\begin{aligned} (1,1):&\;\; 2 (-10.19)\, p_{12} = -1 &&\Rightarrow p_{12} = 0.0491 \\ (2,2):&\;\; 2 (p_{12} - 5 p_{22}) = -1 &&\Rightarrow p_{22} = (0.5 + 0.0491)/5 = 0.1098 \\ (1,2):&\;\; p_{11} - 5 p_{12} - 10.19\, p_{22} = 0 &&\Rightarrow p_{11} = 0.2453 + 1.1190 = 1.3643 \end{aligned}" terms={[
                    ["p_{11}, p_{12}, p_{22}", t("entries of P", "P의 원소")], ["(i,j)", t("entry of AᵀP + PA = −I that is used", "AᵀP + PA = −I에서 사용한 원소의 자리")],
                ]}/>
                <T en={<p>
                    P is positive definite, since <M x="p_{11} > 0"/> and <M x="\det P = 0.1474 > 0"/>. Its eigenvalues are 0.108 and 1.366, so the rate guaranteed
                    by V is <M x="c_3/(2c_2) = 1/(2 \cdot 1.366) = 0.37\ \mathrm{s}^{-1}"/>. The eigenvalues of A are −2.5 ± 1.98j. The guaranteed rate is thus much
                    smaller than the actual rate of 2.5 s⁻¹. Such a bound depends on Q and is conservative.
                </p>} ko={<p>
                    <M x="p_{11} > 0"/>이고 <M x="\det P = 0.1474 > 0"/>이므로 P는 positive definite이다. P의 eigenvalue는 0.108과 1.366이므로 V로 보장되는
                    수렴 속도는 <M x="c_3/(2c_2) = 1/(2 \cdot 1.366) = 0.37\ \mathrm{s}^{-1}"/>이다. A의 eigenvalue는 −2.5 ± 1.98j이므로 실제 속도는
                    2.5 s⁻¹이며, 보장된 값은 이보다 훨씬 작다. 이 bound는 Q에 따라 달라지고 보수적이다.
                </p>}/>
            </Example>

            <h2>{t("Linearization (Lyapunov's Indirect Method)", "Linearization (Lyapunov's indirect method)")}</h2>
            <T en={<p>
                The quadratic function of the linear system also works for the nonlinear system close to the equilibrium point, because the
                neglected terms are small compared with the linear ones.
            </p>} ko={<p>
                Equilibrium point 가까이에서는 생략한 항이 선형 항보다 훨씬 작다. 따라서 선형 시스템에서 구한 2차 함수를 비선형 시스템에도 쓸 수 있다.
            </p>}/>
            <Theorem title={t("Lyapunov's indirect method", "Lyapunov's indirect method")}>
                <T en={<p>
                    Let f be continuously differentiable near 0 with f(0) = 0, and let A be its Jacobian at 0. If all eigenvalues of A have negative real parts, the
                    origin is asymptotically stable for <M x="\dot x = f(x)"/>, and in fact exponentially stable. If some eigenvalue has a positive real part, the origin is unstable.
                </p>} ko={<p>
                    f가 0 근처에서 연속 미분 가능하고 f(0) = 0이며, A가 0에서의 Jacobian이라고 하자. A의 모든 eigenvalue의 실수부가 음수이면 원점은{" "}
                    <M x="\dot x = f(x)"/>에서 asymptotically stable이며, exponentially stable이기도 하다. 실수부가 양수인 eigenvalue가 하나라도 있으면 원점은 unstable이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>Write f(x) = Ax + r(x). Differentiability at 0 means ‖r(x)‖/‖x‖ → 0 as x → 0.</li>
                    <li><b>Stable case.</b> Take P from <M x="A^\top P + PA = -I"/>. Then <M x="\dot V = -\lVert x \rVert^2 + 2 x^\top P r(x)"/>. On a ball where <M x="\lVert r(x) \rVert \le \lVert x \rVert / (4 \lVert P \rVert)"/>, the last term is at most ½‖x‖², so V̇ ≤ −½‖x‖². The direct method and its rate estimate apply.</li>
                    <li><b>Unstable case.</b> Choose δ &gt; 0 smaller than the largest real part and such that 2δ is no sum of two eigenvalues of A. Then the linear equation <M x="(A - \delta I)^\top P + P(A - \delta I) = I"/> has a unique symmetric solution P. For an eigenvector v with Re λ &gt; δ, 2(Re λ − δ) v*Pv = ‖v‖², so P takes positive values in some direction, and V = x<sup>⊤</sup>Px is positive at points arbitrarily close to 0.</li>
                    <li>Along the solutions, <M x="\dot V = 2\delta V + \lVert x \rVert^2 + 2x^\top P r(x)"/>, which is at least 2δV on a small ball by the estimate of step 2. From a start with V &gt; 0, V grows at least like e<sup>2δt</sup> as long as the solution is in the ball. V is bounded there, so the solution leaves the ball however close to 0 it started.</li>
                </ol>} ko={<ol>
                    <li>f(x) = Ax + r(x)로 쓴다. 0에서 미분 가능하므로 x → 0일 때 ‖r(x)‖/‖x‖ → 0이다.</li>
                    <li><b>Stable인 경우.</b> <M x="A^\top P + PA = -I"/>의 해 P를 쓰면 <M x="\dot V = -\lVert x \rVert^2 + 2 x^\top P r(x)"/>이다. <M x="\lVert r(x) \rVert \le \lVert x \rVert / (4 \lVert P \rVert)"/>인 공에서는 마지막 항이 ½‖x‖² 이하이므로 V̇ ≤ −½‖x‖²이다. 따라서 direct method와 수렴 속도의 식을 적용할 수 있다.</li>
                    <li><b>Unstable인 경우.</b> 실수부의 최댓값보다 작은 δ &gt; 0을 고르되, 2δ가 A의 두 eigenvalue의 합과 같지 않게 한다. 그러면 선형 방정식 <M x="(A - \delta I)^\top P + P(A - \delta I) = I"/>는 유일한 대칭 해 P를 갖는다. Re λ &gt; δ인 eigenvector v에서 2(Re λ − δ) v*Pv = ‖v‖²이므로 P가 양의 값을 갖는 방향이 있다. 따라서 0에 아무리 가까운 곳에도 V = x<sup>⊤</sup>Px가 양수인 점이 있다.</li>
                    <li>해를 따라 <M x="\dot V = 2\delta V + \lVert x \rVert^2 + 2x^\top P r(x)"/>이며, 2의 추정에 따라 작은 공 안에서는 2δV 이상이다. V &gt; 0인 점에서 시작하면 해가 공 안에 있는 동안 V가 e<sup>2δt</sup> 이상으로 커진다. 공 안에서 V는 유계이므로, 0에 아무리 가까이에서 시작해도 해는 공을 벗어난다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                For the pendulum the characteristic polynomial is <M x="\lambda^2 + k_d\lambda + (k_p - g)"/>. A polynomial of degree two has both roots in the open
                left half-plane if and only if its coefficients have the same sign, which gives
            </p>} ko={<p>
                Pendulum의 characteristic polynomial은 <M x="\lambda^2 + k_d\lambda + (k_p - g)"/>이다. 2차 다항식의 두 근이 모두 open left half-plane에 있을
                필요충분조건은 계수의 부호가 모두 같은 것이므로 다음 조건을 얻는다.
            </p>}/>
            <Equation x="\operatorname{Re}\lambda_{1,2}(A) < 0 \iff k_p > g, \quad k_d > 0" terms={[
                ["\\lambda_{1,2}(A)", t("eigenvalues of the Jacobian", "Jacobian의 eigenvalue")], ["g", t("gravitational acceleration", "중력 가속도")], ["k_p, k_d", t("feedback gains", "feedback gain")],
            ]}/>
            <T en={<p>
                The proportional gain must exceed the gradient of the gravity torque, and any positive derivative gain then suffices. Two limits of the
                method remain. The result is local and does not state how far from upright the pendulum may start. If the largest real part is zero, the
                linearization is inconclusive: x = 0 is unstable for ẋ = x³ and asymptotically stable for ẋ = −x³, and both have the linearization ẋ = 0.
            </p>} ko={<p>
                Proportional gain은 중력 torque의 기울기보다 커야 하며, 그러면 derivative gain은 양수이기만 하면 된다. 이 방법에는 두 가지 한계가 있다. 결과가
                국소적이므로 pendulum이 얼마나 기운 상태에서 시작해도 되는지는 알 수 없다. 또한 실수부의 최댓값이 0이면 linearization으로 판별할 수 없다. ẋ = x³에서 x = 0은
                unstable이고 ẋ = −x³에서는 asymptotically stable이지만, 둘의 linearization은 모두 ẋ = 0이다.
            </p>}/>

            <h2>{"LaSalle's invariance principle"}</h2>
            <T en={<p>
                The mechanical energy of a damped pendulum decreases only while it moves, so its derivative is negative semidefinite and the direct method
                gives stability but not convergence. LaSalle's invariance principle (LaSalle, 1960) closes this gap. A set is positively invariant if a solution
                that starts in it stays in it for t ≥ 0, and invariant if this also holds backwards in time.
            </p>} ko={<p>
                Damping이 있는 pendulum의 mechanical energy는 움직이는 동안에만 감소한다. 따라서 그 미분은 negative semidefinite이고, direct method로는 stable이라는
                결론만 얻고 수렴은 보일 수 없다. 이 경우에는 LaSalle's invariance principle(LaSalle, 1960)을 쓴다. 어떤 집합에서 시작한 해가 t ≥ 0에서 그 집합에
                머물면 그 집합을 positively invariant라고 하고, 과거 방향으로도 머물면 invariant라고 한다.
            </p>}/>
            <Theorem title="LaSalle">
                <T en={<p>
                    Let Ω be a compact positively invariant set and V a continuously differentiable function with <M x="\dot V \le 0"/> on Ω. Let E be the set of points
                    of Ω with <M x="\dot V = 0"/>, and M the largest invariant set in E. Every solution that starts in Ω approaches M as t → ∞. V need not be positive definite.
                </p>} ko={<p>
                    Ω가 compact이고 positively invariant인 집합이며, 연속 미분 가능한 함수 V가 Ω에서 <M x="\dot V \le 0"/>을 만족한다고 하자. Ω에서{" "}
                    <M x="\dot V = 0"/>인 점의 집합을 E, E 안의 largest invariant set을 M이라고 하면, Ω에서 시작한 모든 해는 t → ∞일 때 M에 가까워진다. V가 positive
                    definite일 필요는 없다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>V(x(t)) does not increase and is bounded below on the compact set Ω, so it has a limit a.</li>
                    <li>Let L be the set of all limits of x(t<sub>k</sub>) for sequences t<sub>k</sub> → ∞. The solution remains in a compact set, so L is not empty and x(t) approaches L. Solutions depend continuously on the initial state, so a solution that starts in L stays in L, and L is invariant.</li>
                    <li>By continuity V = a on all of L. A solution in L therefore has constant V, that is V̇ = 0, so L ⊂ E. Since L is invariant, L ⊂ M.</li>
                </ol>} ko={<ol>
                    <li>V(x(t))는 증가하지 않고 compact set Ω에서 아래로 유계이므로 극한 a를 갖는다.</li>
                    <li>t<sub>k</sub> → ∞인 수열에 대한 x(t<sub>k</sub>)의 극한을 모두 모은 집합을 L이라고 하자. 해가 compact set 안에 머물므로 L은 공집합이 아니고 x(t)는 L에 가까워진다. 해는 초기 상태에 대해 연속이므로 L에서 시작한 해는 L에 머물며, L은 invariant이다.</li>
                    <li>V의 연속성에 따라 L 전체에서 V = a이다. L 안의 해에서는 V가 일정하므로 V̇ = 0이고 L ⊂ E이다. L이 invariant이므로 L ⊂ M이다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>For the pendulum hanging down without a motor, with φ measured from that position,</p>}
               ko={<p>모터 없이 아래로 매달린 pendulum에서 그 자세에서 잰 각도를 φ라고 하면 다음과 같다.</p>}/>
            <Equation x="\ddot\varphi = -g \sin\varphi - d\dot\varphi, \qquad V = \tfrac12 \dot\varphi^2 + g(1 - \cos\varphi), \qquad \dot V = \dot\varphi\ddot\varphi + g\dot\varphi\sin\varphi = -d \dot\varphi^2 \le 0" terms={[
                ["\\varphi", t("angle from the hanging position", "아래로 매달린 자세에서 잰 각도")], ["d", t("damping coefficient", "damping coefficient")], ["V", t("mechanical energy for unit mass and length", "질량과 길이가 1일 때의 mechanical energy")], ["g", t("gravitational acceleration", "중력 가속도")],
            ]}/>
            <T en={<p>
                Take Ω = {"{V ≤ c, |φ| < π}"} with c &lt; 2g. The energy at φ = ±π is at least 2g, so Ω is compact and no solution leaves it. E is the set φ̇ = 0. A solution that
                remains in E also has φ̈ = −g sin φ = 0, and φ = 0 is the only such angle with |φ| &lt; π. Hence M = {"{0}"}, and every start in Ω converges to the
                hanging position. The argument also shows a common pattern: friction acts on the velocity only, and the dynamics transmit its effect to the position.
            </p>} ko={<p>
                c &lt; 2g에 대해 Ω = {"{V ≤ c, |φ| < π}"}로 둔다. φ = ±π에서 energy는 2g 이상이므로 Ω는 compact이고 해가 밖으로 나가지 못한다. E는 φ̇ = 0인
                집합이다. E에 계속 머무는 해는 φ̈ = −g sin φ = 0도 만족해야 하며, |φ| &lt; π에서 그런 각도는 φ = 0뿐이다. 따라서 M = {"{0}"}이고, Ω에서 시작한 해는
                모두 매달린 자세로 수렴한다. 마찰은 속도에만 직접 작용하지만 dynamics를 통해 위치에도 영향을 준다. 기계 시스템의 안정성을 보일 때 이 논리를 자주 쓴다.
            </p>}/>

            <h2>{t("Estimating the Region of Attraction", "Region of attraction의 추정")}</h2>
            <T en={<p>
                For the nonlinear closed loop the function <M x="V = x^\top P x"/> from the linearization is a candidate on a larger set. The set to look for is a
                sublevel set, because V̇ &lt; 0 on a region of another shape does not prevent a solution from leaving that region.
            </p>} ko={<p>
                비선형 closed loop에서는 linearization으로 구한 <M x="V = x^\top P x"/>를 더 넓은 집합에서 후보로 쓴다. 이때 sublevel set을 찾아야 한다. 다른 모양의
                영역에서는 V̇ &lt; 0이더라도 해가 그 영역을 벗어날 수 있기 때문이다.
            </p>}/>
            <Theorem title={t("inner approximation", "inner approximation")}>
                <T en={<p>
                    If <M x="\Omega_c = \{x : V(x) \le c\}"/> is bounded and <M x="\dot V < 0"/> on Ω<sub>c</sub> except at the origin, then Ω<sub>c</sub> is contained in the
                    region of attraction.
                </p>} ko={<p>
                    <M x="\Omega_c = \{x : V(x) \le c\}"/>가 유계이고 원점을 제외한 Ω<sub>c</sub>에서 <M x="\dot V < 0"/>이면 Ω<sub>c</sub>는 region of
                    attraction에 포함된다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    To leave Ω<sub>c</sub>, V would have to exceed c, but V decreases on Ω<sub>c</sub>. The solution stays in this compact set, and step 2 of the proof of
                    the direct method gives V → 0 and x → 0.
                </p>} ko={<p>
                    Ω<sub>c</sub>를 벗어나려면 V가 c보다 커져야 하지만 Ω<sub>c</sub>에서 V는 감소한다. 따라서 해는 이 compact set에 머물고, direct method의 증명
                    2에 따라 V → 0이고 x → 0이다.
                </p>}/>
            </Proof>
            <Example title={t("a proved bound for 8 N·m", "8 N·m에서 증명할 수 있는 값")}>
                <T en={<p>
                    As long as the torque is not saturated, the closed loop is <M x="\dot x = Ax + e_2 \, g(\sin\theta - \theta)"/> with <M x="e_2 = (0, 1)^\top"/>, and
                </p>} ko={<p>
                    Torque에 saturation이 없는 동안 closed loop는 <M x="\dot x = Ax + e_2 \, g(\sin\theta - \theta)"/>이고 <M x="e_2 = (0, 1)^\top"/>이다. 따라서 다음이
                    성립한다.
                </p>}/>
                <Equation x="\dot V = -\lVert x \rVert^2 + 2\, (x^\top P e_2)\, g (\sin\theta - \theta) \;\le\; -\lVert x \rVert^2 \Big( 1 - \tfrac{g}{3} \lVert P e_2 \rVert \, \theta^2 \Big)" terms={[
                    ["P", t("solution of the Lyapunov equation from the example above", "위 예제에서 구한 Lyapunov equation의 해")], ["e_2", t("direction in which the torque acts, so that Pe₂ is the second column of P with norm 0.1203", "torque가 작용하는 방향. Pe₂는 P의 둘째 열이고 크기는 0.1203")],
                    ["\\theta", t("angle; |sin θ − θ| ≤ |θ|³/6 is used", "각도. |sin θ − θ| ≤ |θ|³/6을 사용한다")], ["g", t("gravitational acceleration", "중력 가속도")], ["V, \\dot V", t("Lyapunov function and its derivative along the solutions", "Lyapunov function과 해를 따라 계산한 미분")],
                ]}/>
                <T en={<ol>
                    <li>By the Cauchy–Schwarz inequality the largest value of |Kx| on Ω<sub>c</sub> with K = (20, 5) is <M x="\sqrt{c\, K P^{-1} K^\top}"/>. Here <M x="K P^{-1} K^\top = (400 \cdot 0.1098 - 200 \cdot 0.0491 + 25 \cdot 1.3643)/0.1474 = 462.8"/>.</li>
                    <li>The torque stays within 8 N·m if <M x="c \le 8^2/462.8 = 0.138"/>.</li>
                    <li>On this set <M x="\theta^2 \le c\, p_{22}/\det P = 0.103"/>. The bracket is at least 1 − 9.81 · 0.1203 · 0.103/3 = 0.96, so V̇ ≤ −0.96‖x‖².</li>
                    <li>At rest, V = p₁₁θ², so every start at rest with <M x="|\theta| \le \sqrt{0.138/1.364} = 0.318"/> rad, or 18.2°, converges. This is a proof.</li>
                </ol>} ko={<ol>
                    <li>K = (20, 5)라고 하면 Cauchy–Schwarz inequality에 따라 Ω<sub>c</sub>에서 |Kx|의 최댓값은 <M x="\sqrt{c\, K P^{-1} K^\top}"/>이다. 여기서 <M x="K P^{-1} K^\top = (400 \cdot 0.1098 - 200 \cdot 0.0491 + 25 \cdot 1.3643)/0.1474 = 462.8"/>이다.</li>
                    <li><M x="c \le 8^2/462.8 = 0.138"/>이면 torque가 8 N·m을 넘지 않는다.</li>
                    <li>이 집합에서 <M x="\theta^2 \le c\, p_{22}/\det P = 0.103"/>이다. 괄호 안의 값은 1 − 9.81 · 0.1203 · 0.103/3 = 0.96 이상이므로 V̇ ≤ −0.96‖x‖²이다.</li>
                    <li>정지 상태에서 V = p₁₁θ²이므로 <M x="|\theta| \le \sqrt{0.138/1.364} = 0.318"/> rad, 즉 18.2° 이내에서 정지 상태로 시작한 해는 모두 수렴한다. 이 값은 증명된 결과이다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                Saturation does not immediately make V̇ positive, so the largest admissible c is greater. The page finds it by evaluating <M x="\dot V"/> on 180 directions and
                level sets spaced by 0.05 in <M x="\sqrt{c}"/>. For 8 N·m this gives c = 0.250 and 24.5° at rest.
            </p>} ko={<p>
                Saturation이 일어나도 V̇이 바로 양수가 되지는 않으므로 허용할 수 있는 c는 이보다 크다. 이 페이지에서는 180개 방향과 <M x="\sqrt{c}"/> 간격 0.05의 level
                set에서 <M x="\dot V"/>을 계산하여 가장 큰 c를 찾는다. 8 N·m에서는 c = 0.250이고, 정지 상태의 각도로는 24.5°이다.
            </p>}/>

            <Algorithm code={`def region_of_attraction(f, π, Q):
    A ← Jacobian of f(x, π(x)) at the equilibrium      # 1
    P ← solution of AᵀP + PA = −Q                      # 2
    for c in increasing levels:                        # 3
        for x in samples of {xᵀPx = c}:
            if 2 xᵀP f(x, π(x)) ≥ 0:                   # 4
                return the previous level`} steps={[
                {
                    en: "The closed loop is linearized at the upright equilibrium, where the torque limit is not active.",
                    ko: "Torque 제한에 걸리지 않는 upright equilibrium point에서 closed loop를 linearization한다.",
                },
                {
                    en: "The Lyapunov equation is linear in the entries of P. P is positive definite if all eigenvalues of A have negative real parts.",
                    ko: "Lyapunov equation은 P의 원소에 대해 선형이다. A의 모든 eigenvalue의 실수부가 음수이면 P는 positive definite이다.",
                },
                {
                    en: "The sublevel sets of V are examined from the inside outwards.",
                    ko: "V의 sublevel set을 안쪽에서 바깥쪽으로 조사한다.",
                },
                {
                    en: "The derivative of V is evaluated along the nonlinear closed loop. The level is found by sampling, so it is an estimate and not a proof.",
                    ko: "비선형 closed loop를 따라 V의 미분을 계산한다. Level은 sampling으로 구하므로 증명이 아니라 추정값이다.",
                },
            ]}/>

            <T en={<p>
                The implementation writes the Lyapunov equation as one linear system for the n² entries of P. Gaussian elimination then costs O(n⁶) operations, which is
                negligible for two states and prohibitive for hundreds. The method of Bartels and Stewart (1972) transforms A to Schur form and needs O(n³). The
                sampled test costs one evaluation of f per point. The number of points of a grid of fixed spacing grows exponentially with the number of states, which
                limits sampling to low dimensions.
            </p>} ko={<p>
                구현에서는 Lyapunov equation을 P의 원소 n²개에 대한 선형 방정식 하나로 쓴다. Gaussian elimination의 연산량은 O(n⁶)이므로 상태가 두 개이면 문제가 없지만
                수백 개이면 쓸 수 없다. Bartels와 Stewart(1972)의 방법은 A를 Schur form으로 바꾸어 O(n³)에 푼다. Sample 검사에서는 점마다 f를 한 번 계산한다.
                간격이 일정한 격자의 점 수는 상태의 수에 따라 지수적으로 늘어나므로 sampling은 상태가 적은 시스템에만 쓸 수 있다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><StabilityLab/></DemoBoundary>

            <h2>{t("Effect of the Torque Limit", "Torque 제한의 영향")}</h2>
            <T en={<p>
                At rest the motor must overcome gravity. Beyond the equilibrium point at <M x="\sin\theta = u_{\max}/g"/> even the full torque gives{" "}
                <M x="\ddot\theta = g\sin\theta - u_{\max} > 0"/>, and the pendulum moves away from upright. A smaller starting angle is thus necessary for
                recovery. Table 1 compares this necessary bound with the angle obtained from V and with simulations from rest at 1% inside and 1% outside the bound.
            </p>} ko={<p>
                정지 상태에서 모터는 중력을 이겨야 한다. <M x="\sin\theta = u_{\max}/g"/>인 equilibrium point를 넘으면 torque를 최대로 내도{" "}
                <M x="\ddot\theta = g\sin\theta - u_{\max} > 0"/>이어서 pendulum이 upright position에서 멀어진다. 따라서 이보다 작은 각도에서 시작하는 것이 회복의
                필요조건이다. 표 1은 이 필요조건을 V로 구한 각도와 비교하고, 필요조건의 각도보다 1% 작은 곳과 1% 큰 곳에서 정지 상태로 시작한 시뮬레이션의 결과도 함께
                보인다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest starting angle at rest", "표 1. 정지 상태에서 시작할 수 있는 최대 각도")} (<M x="k_p = 20, k_d = 5, Q = I"/>{t("; simulated for 15 s with a step of 0.01 s)", ". 시뮬레이션은 0.01 s 간격으로 15 s 동안 수행)")}</caption>
                <thead><tr><th>{t("torque limit (N·m)", "torque 제한(N·m)")}</th><th>c</th><th>{t("from V, sampled", "V로 계산(sampling)")}</th><th>{t("necessary bound", "필요조건")}</th><th>{t("simulation", "시뮬레이션")}</th></tr></thead>
                <tbody>
                    <tr><th>4</th><td>0.063</td><td>12.3°</td><td>24.1°</td><td>{t("23.8° recovers, 24.3° does not", "23.8° 회복, 24.3° 회복 못 함")}</td></tr>
                    <tr><th>8</th><td>0.250</td><td>24.5°</td><td>54.6°</td><td>{t("54.1° recovers, 55.2° does not", "54.1° 회복, 55.2° 회복 못 함")}</td></tr>
                    <tr><th>15</th><td>1.103</td><td>51.5°</td><td>{t("none", "없음")}</td><td>{t("90.9° recovers", "90.9° 회복")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In these runs the pendulum recovers from rest almost up to the necessary bound, while V accounts for about half of that angle. The gap belongs to the
                quadratic V and not to the controller. For 15 N·m the motor exceeds gravity at every angle and there is no further equilibrium point.
            </p>} ko={<p>
                이 시뮬레이션에서 pendulum은 필요조건에 가까운 각도에서도 회복하지만, V로 구한 각도는 그 절반 정도이다. 이 차이는 제어기가 아니라 2차 함수 V의 한계에서 온다.
                15 N·m에서는 모든 각도에서 모터가 중력을 이기므로 다른 equilibrium point가 없다.
            </p>}/>

            <h2>{t("Discrete-Time Systems", "Discrete-time system")}</h2>
            <T en={<p>
                A digital controller and a simulation both produce a sequence <M x="x_{k+1} = f(x_k)"/>. The theory carries over with the derivative replaced by the
                difference: if V is positive definite and <M x="V(f(x)) - V(x) < 0"/> away from the origin, the origin is asymptotically stable. For linear
                systems the counterparts are
            </p>} ko={<p>
                디지털 제어기와 시뮬레이션은 모두 수열 <M x="x_{k+1} = f(x_k)"/>를 만든다. 이때도 미분을 차분으로 바꾸면 같은 이론이 성립한다. V가 positive definite이고 원점 밖에서{" "}
                <M x="V(f(x)) - V(x) < 0"/>이면 원점은 asymptotically stable이다. 선형 시스템에서는 다음과 같다.
            </p>}/>
            <Equation x="x_{k+1} = A x_k, \qquad A^\top P A - P = -Q, \; P \succ 0 \iff \rho(A) < 1, \qquad P = \sum_{k=0}^{\infty} (A^\top)^k Q A^k" terms={[
                ["A", t("matrix of the discrete-time system, not the A above", "discrete-time system의 행렬. 위의 A와 다르다")], ["\\rho(A)", t("new term: spectral radius, the largest eigenvalue magnitude", "새로 추가된 항. spectral radius. eigenvalue 절댓값의 최댓값")],
                ["P, Q", t("solution and chosen positive definite matrix of the discrete Lyapunov equation", "discrete Lyapunov equation의 해와 직접 정하는 positive definite 행렬")], ["x_k", t("state at step k", "step k의 상태")],
            ]}/>
            <Proof>
                <T en={<p>
                    For Av = λv the equation gives (|λ|² − 1) v*Pv = −v*Qv, so |λ| &lt; 1. Conversely, for ρ(A) &lt; 1 the series converges, is positive definite because its first
                    term is Q, and satisfies <M x="A^\top P A = P - Q"/>, since multiplication by A shifts the sum by one term.
                </p>} ko={<p>
                    Av = λv이면 방정식에서 (|λ|² − 1) v*Pv = −v*Qv이므로 |λ| &lt; 1이다. 반대로 ρ(A) &lt; 1이면 급수가 수렴하고, 첫 항이 Q이므로 positive
                    definite이다. 양쪽에 A를 곱하면 합이 한 항씩 밀리므로 <M x="A^\top P A = P - Q"/>를 만족한다.
                </p>}/>
            </Proof>
            <Example title={t("step size of a simulation", "시뮬레이션의 step 크기")}>
                <T en={<p>
                    Explicit Euler with step h replaces <M x="\dot x = Ax"/> by <M x="x_{k+1} = (I + hA)x_k"/>, whose eigenvalues are 1 + hλ. The condition{" "}
                    <M x="|1 + h\lambda|^2 = 1 + 2h \operatorname{Re}\lambda + h^2 |\lambda|^2 < 1"/> requires <M x="h < -2\operatorname{Re}\lambda / |\lambda|^2"/>. For the pendulum,
                    Re λ = −2.5 and |λ|² = det A = 10.19, so h &lt; 5/10.19 = 0.491 s. With h = 0.5 s the spectral radius is 1.023, and the simulation of a stable
                    system diverges. The divergence is a property of the integrator and not of the pendulum.
                </p>} ko={<p>
                    Step이 h인 explicit Euler는 <M x="\dot x = Ax"/>를 <M x="x_{k+1} = (I + hA)x_k"/>로 바꾸며, 그 eigenvalue는 1 + hλ이다.{" "}
                    <M x="|1 + h\lambda|^2 = 1 + 2h \operatorname{Re}\lambda + h^2 |\lambda|^2 < 1"/>이려면 <M x="h < -2\operatorname{Re}\lambda / |\lambda|^2"/>이어야 한다. Pendulum에서는
                    Re λ = −2.5, |λ|² = det A = 10.19이므로 h &lt; 5/10.19 = 0.491 s이다. h = 0.5 s이면 spectral radius가 1.023이어서 stable인 시스템의 시뮬레이션이
                    발산한다. 이 발산은 pendulum이 아니라 integrator의 성질이다.
                </p>}/>
            </Example>

            <h2>{t("Methods of Stability Analysis", "안정성 분석 방법")}</h2>
            <table>
                <caption>{t("Table 2. Methods used on this site", "표 2. 이 사이트에서 쓰는 방법")}</caption>
                <thead><tr><th>{t("system", "시스템")}</th><th>{t("method", "방법")}</th><th>{t("condition", "조건")}</th><th>{t("page", "페이지")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("linear, continuous-time", "선형, continuous-time")}</th><td>{t("eigenvalues, Routh–Hurwitz criterion", "eigenvalue, Routh–Hurwitz criterion")}</td><td>Re λ &lt; 0</td><td><Link to={to("/algo/poles")}>Poles</Link></td></tr>
                    <tr><th>{t("linear, discrete-time", "선형, discrete-time")}</th><td>spectral radius</td><td>ρ(A) &lt; 1</td><td><Link to={to("/algo/poles")}>Poles</Link></td></tr>
                    <tr><th>{t("linear with time delay, or measured response", "time delay가 있는 선형 시스템, 측정한 frequency response")}</th><td>Nyquist criterion</td><td>Z = N + P = 0</td><td><Link to={to("/algo/margins")}>Stability Margins</Link></td></tr>
                    <tr><th>{t("nonlinear, local", "비선형, 국소")}</th><td>{t("Lyapunov's indirect method", "Lyapunov's indirect method")}</td><td>{t("Re λ < 0 for the Jacobian", "Jacobian의 Re λ < 0")}</td><td>{t("this page", "이 페이지")}</td></tr>
                    <tr><th>{t("nonlinear, region of attraction", "비선형, region of attraction")}</th><td>{t("Lyapunov's direct method, LaSalle", "Lyapunov's direct method, LaSalle")}</td><td>V &gt; 0, V̇ &lt; 0</td><td>{t("this page", "이 페이지")}</td></tr>
                    <tr><th>{t("nonlinear, with a disturbance", "비선형, disturbance가 있을 때")}</th><td>ISS-Lyapunov function</td><td>V̇ ≤ −α(|x|) + σ(|w|)</td><td><Link to={to("/algo/iss-passivity")}>ISS</Link></td></tr>
                    <tr><th>{t("nonlinear, linearized by feedback", "비선형, feedback으로 선형화")}</th><td>zero dynamics</td><td>{t("minimum phase", "minimum phase")}</td><td><Link to={to("/algo/feedback-linearization")}>Feedback Linearization</Link></td></tr>
                    <tr><th>{t("existence of a stabilizing gain", "안정화하는 gain의 존재")}</th><td>PBH test</td><td>stabilizable</td><td><Link to={to("/algo/controllability")}>Controllability</Link></td></tr>
                    <tr><th>MPC</th><td>{t("terminal cost and terminal set", "terminal cost, terminal set")}</td><td>{t("optimal cost decreases", "optimal cost가 감소")}</td><td><Link to={to("/algo/mpc-invariant-sets")}>{t("stability of MPC", "MPC의 안정성")}</Link></td></tr>
                    <tr><th>{t("safety instead of convergence", "수렴이 아닌 safety")}</th><td>control barrier function</td><td>ḣ ≥ −αh</td><td><Link to={to("/algo/cbf")}>CBF</Link></td></tr>
                </tbody>
            </table>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The size of the certified region depends on the choice of Q, and a quadratic V is a poor fit far from the equilibrium. The check on
                samples is numerical evidence and not a proof between the samples. For polynomial dynamics, sum-of-squares programming (Parrilo, 2000) replaces
                the sign condition on V̇ by the condition that a polynomial is a sum of squares, which is a convex problem and holds at every point. If the system matrix is uncertain or varies in time, one V for
                all matrices is found by <Link to={to("/algo/semidefinite-programming")}>semidefinite programming</Link>. All
                statements concern the model. An unmodeled motor lag or time delay changes f, and a system that is stable for the model may then be unstable. The pages on
                poles and stability margins quantify this for linear systems.
            </p>} ko={<p>
                이렇게 구한 region of attraction의 크기는 Q의 선택에 달려 있으며, equilibrium point에서 멀어지면 2차 함수 V는 잘 맞지 않는다. Sample에서의 검사는 수치적 근거일 뿐
                sample 사이에 대한 증명은 아니다. Dynamics가 polynomial이면 sum-of-squares programming(Parrilo, 2000)을 쓸 수 있다. V̇의 부호 조건을 polynomial이
                sum of squares라는 조건으로 바꾸면 convex problem이 되고, 결과가 모든 점에서 성립한다. System matrix가 불확실하거나 시간에 따라 변하면 모든 행렬에 공통인 V를{" "}
                <Link to={to("/algo/semidefinite-programming")}>semidefinite programming</Link>으로 구한다. 또한 여기의 결론은 모두 모델에 대한 것이다. 모델에 없는 motor lag나 time
                delay가 있으면 f가 달라지므로, 모델에서 stable인 시스템도 실제로는 unstable일 수 있다. 선형 시스템에서 그 영향의 크기는 pole과 stability margin 페이지에서
                다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/control/stability.py", code: python}, {path: "python/copt/control/plants.py", code: plants},
                {path: "document/src/engine/stability.ts", code: typescript},
            ]}/>
            <References works={["khalil", "lasalle", "bartels", "parrilo", "murray"]}/>
        </>
    )
}

export default Stability
