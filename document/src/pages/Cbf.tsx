import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import CbfLab from "../views/CbfLab"
import python from "../../../python/copt/control/cbf.py?raw"
import typescript from "../engine/cbf.ts?raw"

const Cbf = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A control barrier function (CBF) turns the requirement that a state never leaves a safe set into a linear constraint on the input. A
                small QP then changes the command of any controller as little as possible to satisfy it (Ames et al., 2017). This page derives the
                constraint and applies the filter to a differential-drive robot among obstacles.
            </p>} ko={<p>
                CBF(control barrier function)는 상태가 safe set를 벗어나지 않아야 한다는 요구를 입력에 대한 선형 제약으로 바꾼다. 그다음 작은 QP로
                임의의 제어기의 명령을 이 제약에 맞게 최소한으로 수정한다(Ames et al., 2017). 이 페이지에서는 제약을 유도하고, 장애물 사이를 달리는
                differential-drive 로봇에 filter를 적용한다.
            </p>}/>

            <T en={<p>
                MPC can also keep a state within limits, but it needs a prediction over a horizon, and the free space around obstacles is not convex, so the
                problem is no longer a QP. A CBF looks at the current state only. It limits how fast the state may approach the boundary of the
                safe set, and this limit is linear in the input.
            </p>} ko={<p>
                MPC로도 상태를 제한 안에 둘 수 있지만 horizon 전체의 예측이 필요하다. 또한 장애물 주변의 free space는 convex가 아니므로 문제가 더 이상 QP가 아니다. CBF에서는 현재 상태만 본다. 상태가 safe set의 경계에
                다가가는 속도를 제한하며, 이 제한은 입력에 대해 선형이다.
            </p>}/>

            <h2>{t("Safe Set", "Safe set")}</h2>
            <T en={<p>
                Consider a control-affine system <M x="\dot x = f(x) + g(x)u"/> with locally Lipschitz f and g. The class covers mechanical systems driven by forces or
                torques as well as velocity-controlled robots. The safe set is described by a continuously differentiable function h that is nonnegative inside:
            </p>} ko={<p>
                f와 g가 locally Lipschitz인 control-affine system <M x="\dot x = f(x) + g(x)u"/>를 생각한다. 힘이나 torque로 움직이는 기계 시스템과 속도로 제어하는 로봇이 여기에 속한다. Safe set는 안에서 0 이상인 연속 미분 가능한 함수
                h로 나타낸다.
            </p>}/>
            <Equation x="\begin{gathered} \mathcal{S} = \{ x : h(x) \ge 0 \}, \qquad \partial\mathcal{S} = \{ x : h(x) = 0 \}, \\ \dot h(x, u) = \nabla h(x)^\top \big( f(x) + g(x) u \big) = L_f h(x) + L_g h(x)\, u \end{gathered}" terms={[
                ["\\mathcal{S}, \\partial\\mathcal{S}", t("safe set and its boundary", "safe set와 그 경계")], ["h", t("new term: barrier function", "새로 추가된 항. barrier function")], ["\\dot h", t("time derivative of h along the motion", "h의 time derivative")],
                ["f, g", t("drift and input matrix of the dynamics", "dynamics의 drift와 입력 행렬")], ["x, u", t("state and input", "상태와 입력")],
                ["L_f h, L_g h", t("new term: Lie derivatives ∇hᵀf and ∇hᵀg", "새로 추가된 항. Lie derivative ∇hᵀf와 ∇hᵀg")],
            ]}/>
            <Definition title="forward invariance">
                <T en={<p>
                    The set S is <b>forward invariant</b> if x(0) ∈ S implies x(t) ∈ S for all t ≥ 0. A controller that makes S forward invariant is called safe with respect to S.
                </p>} ko={<p>
                    x(0) ∈ S이면 모든 t ≥ 0에서 x(t) ∈ S인 집합 S를 <b>forward invariant</b>라고 한다. S를 forward invariant로 만드는 제어기를 S에 대해 safe하다고 한다.
                </p>}/>
            </Definition>
            <T en={<p>In this page the state is the position p of a point whose velocity is the input, so f = 0 and g = I. For a round obstacle the barrier function is</p>}
               ko={<p>이 페이지에서 상태는 속도를 입력으로 받는 점의 위치 p이므로 f = 0, g = I이다. 둥근 장애물에서 barrier function은 다음과 같다.</p>}/>
            <Equation x="h(p) = \lVert p - o \rVert^2 - r^2, \qquad \dot h = 2 (p - o)^\top u" terms={[
                ["p", t("position of the look-ahead point", "look-ahead point의 위치")], ["h, \\dot h", t("barrier function and its derivative for an obstacle at rest", "barrier function과, 정지한 장애물에서 그 미분")],
                ["o", t("centre of the obstacle", "장애물의 중심")], ["r", t("sum of the radii of obstacle and robot, plus the offset of the look-ahead point", "장애물의 반지름, 로봇의 반지름, 축과 look-ahead point 사이의 거리를 더한 값")], ["u", t("velocity of the point", "look-ahead point의 속도")],
            ]}/>

            <h2>{t("Nagumo's Condition", "Nagumo의 조건")}</h2>
            <T en={<p>
                Nagumo (1942) characterised invariance by a condition on the boundary alone. If the closed-loop vector field is locally Lipschitz and ∇h does not vanish on the boundary, S is forward invariant exactly
                if <M x="\dot h \ge 0"/> at every point with h = 0 (Blanchini, 1999). The condition is clearly necessary: if <M x="\dot h"/> were negative at a boundary point, h would be negative a
                moment later on the trajectory that starts there.
            </p>} ko={<p>
                Nagumo(1942)는 invariance를 경계에서의 조건만으로 나타냈다. Closed loop의 vector field가 locally Lipschitz이고 경계에서 ∇h가 0이 아니면, S가 forward invariant인 것은 h = 0인 모든 점에서{" "}
                <M x="\dot h \ge 0"/>인 것과 동치이다(Blanchini, 1999). 필요조건이라는 것은 바로 알 수 있다. 경계의 한 점에서 <M x="\dot h"/>가 음수이면, 그 점에서 출발한 trajectory에서 h가 곧바로 음수가 되기 때문이다.
            </p>}/>
            <T en={<p>
                The condition is difficult to use as a controller. It says nothing for h &gt; 0, so the nominal command would remain unchanged up to the boundary and would have to be switched there. A small delay or model error then leads out of S,
                where the condition says nothing either. Requiring <M x="\dot h \ge 0"/> everywhere would forbid any approach to the obstacle. The CBF condition lies between the two and restricts the approach only in
                proportion to the remaining margin.
            </p>} ko={<p>
                이 조건을 제어기로 쓰기는 어렵다. h &gt; 0에서는 아무 제한이 없으므로 nominal 명령은 경계에 닿을 때까지 그대로이고, 경계에서 갑자기 바뀌어야 한다. 이때 작은 delay나 모델 오차만 있어도 S를 벗어나며, S의 밖에서도
                이 조건은 아무것도 요구하지 않는다. 반대로 모든 곳에서 <M x="\dot h \ge 0"/>을 요구하면 장애물에 다가가는 것 자체가 금지된다. CBF 조건은 그 중간으로, 남은 margin에 비례하여 접근 속도를
                제한한다.
            </p>}/>

            <h2>{t("Barrier Condition", "Barrier condition")}</h2>
            <Definition title={t("extended class K∞ function and control barrier function", "extended class K∞ function과 control barrier function")}>
                <T en={<p>
                    A continuous function <M x="\alpha: \mathbb{R} \to \mathbb{R}"/> is an <b>extended class <M x="\mathcal{K}_\infty"/> function</b> if it is strictly increasing, α(0) = 0 and α(s) → ±∞ for s → ±∞. The function h is a{" "}
                    <b>control barrier function</b> if such an α exists and, at every state considered, some admissible input satisfies <M x="L_f h(x) + L_g h(x) u \ge -\alpha(h(x))"/> (Ames et al., 2019).
                </p>} ko={<p>
                    연속 함수 <M x="\alpha: \mathbb{R} \to \mathbb{R}"/>가 strictly increasing이고 α(0) = 0이며, s → ±∞일 때 α(s) → ±∞이면 이를 <b>extended class <M x="\mathcal{K}_\infty"/> function</b>이라고 한다. 이러한 α가 있고, 다루는 모든 상태에서{" "}
                    <M x="L_f h(x) + L_g h(x) u \ge -\alpha(h(x))"/>를 만족하는 입력이 있으면 h를 <b>control barrier function</b>이라고 한다(Ames et al., 2019).
                </p>}/>
            </Definition>
            <Theorem title={t("safety", "safety")}>
                <T en={<p>
                    Let the input be chosen such that <M x="\dot h(x(t), u(t)) \ge -\alpha(h(x(t)))"/> holds along the trajectory. If h(x(0)) ≥ 0, then h(x(t)) ≥ 0 for all later times. If h(x(0)) &lt; 0, then h increases as long as it is negative.
                </p>} ko={<p>
                    Trajectory를 따라 <M x="\dot h(x(t), u(t)) \ge -\alpha(h(x(t)))"/>가 성립하도록 입력을 정한다고 하자. h(x(0)) ≥ 0이면 이후의 모든 시각에서 h(x(t)) ≥ 0이다. h(x(0)) &lt; 0이면 h는 음수인 동안 증가한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Write h(t) for h(x(t)). Wherever h(t) &lt; 0, monotonicity and α(0) = 0 give α(h(t)) &lt; 0 and therefore <M x="\dot h(t) \ge -\alpha(h(t)) > 0"/>. This is the second statement. For the first, assume that h(0) ≥ 0 but{" "}
                    <M x="h(t_1) < 0"/> for some <M x="t_1 > 0"/>. By continuity there is a last time <M x="t_0 < t_1"/> with <M x="h(t_0) = 0"/>, and h is negative on{" "}
                    <M x="(t_0, t_1]"/>. There h is strictly increasing, so <M x="h(t_1) > h(t_0) = 0"/>, a contradiction. ∎
                </p>} ko={<p>
                    h(x(t))를 h(t)로 적는다. h(t) &lt; 0이면 α가 증가 함수이고 α(0) = 0이므로 α(h(t)) &lt; 0이고, 따라서 <M x="\dot h(t) \ge -\alpha(h(t)) > 0"/>이다. 이것이 둘째 주장이다. 첫째 주장을 보이기 위해 h(0) ≥ 0이지만 어떤{" "}
                    <M x="t_1 > 0"/>에서 <M x="h(t_1) < 0"/>이라고 가정하자. 연속성에 의해 <M x="h(t_0) = 0"/>인 마지막 시각 <M x="t_0 < t_1"/>이 있고, <M x="(t_0, t_1]"/>에서 h는 음수이다. 이 구간에서 h는 strictly increasing이므로{" "}
                    <M x="h(t_1) > h(t_0) = 0"/>이 되어 모순이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The argument does not depend on the controller that proposed the command. The second statement means that a robot pushed out of S by a disturbance is driven back towards it, which the condition on the boundary alone does not provide. This page uses the linear function α(h) = αh,
                for which the margin can be bounded explicitly:
            </p>} ko={<p>
                이 결과는 어떤 nominal controller를 쓰는지와 무관하다. 둘째 주장은 disturbance로 S를 벗어난 로봇이 다시 S 쪽으로 돌아온다는 뜻이며, 경계에서의 조건만으로는 얻을 수 없는 성질이다. 이 페이지에서는 선형 함수 α(h) = αh를 쓴다. 이때는 margin의
                하한을 식으로 쓸 수 있다.
            </p>}/>
            <Equation x="\dot h(p, u) \ge -\alpha h(p) \quad\Longrightarrow\quad h(p(t)) \ge h(p(0)) \, e^{-\alpha t}" terms={[
                ["\\dot h", t("time derivative of h along the motion", "h의 time derivative")], ["u", t("input, here the velocity of the point", "입력. 여기서는 look-ahead point의 속도")], ["p", t("position of the look-ahead point", "look-ahead point의 위치")],
                ["\\alpha", t("new term: constant that bounds how fast h may approach zero, in 1/s", "새로 추가된 항. h가 0에 가까워질 수 있는 속도를 정하는 상수(1/s)")],
            ]}/>
            <Proof title="comparison lemma">
                <T en={<p>
                    Multiply the condition by <M x="e^{\alpha t} > 0"/>. The product rule gives <M x="\frac{d}{dt}\big(e^{\alpha t} h\big) = e^{\alpha t}(\dot h + \alpha h) \ge 0"/>. The function{" "}
                    <M x="e^{\alpha t} h(t)"/> is therefore nondecreasing and at least h(0). Division by <M x="e^{\alpha t}"/> gives the bound. It is the solution of the differential equation <M x="\dot y = -\alpha y"/> with the
                    same initial value. The general comparison lemma makes the same statement for any <M x="\dot y = -\alpha(y)"/> with locally Lipschitz α (Khalil, 2002). ∎
                </p>} ko={<p>
                    조건의 양변에 <M x="e^{\alpha t} > 0"/>을 곱한다. 곱의 미분법에 의해 <M x="\frac{d}{dt}\big(e^{\alpha t} h\big) = e^{\alpha t}(\dot h + \alpha h) \ge 0"/>이다. 따라서{" "}
                    <M x="e^{\alpha t} h(t)"/>는 감소하지 않으며 h(0) 이상이다. 양변을 <M x="e^{\alpha t}"/>로 나누면 하한을 얻는다. 이 하한은 초기값이 같은 미분방정식 <M x="\dot y = -\alpha y"/>의 해이다. 일반적인 comparison lemma는 α가 locally Lipschitz인{" "}
                    <M x="\dot y = -\alpha(y)"/>에 대해서도 같은 결과를 준다(Khalil, 2002). ∎
                </p>}/>
            </Proof>
            <Example title={t("approaching a wall", "벽으로 다가가는 점")}>
                <T en={<p>
                    A point on a line moves with <M x="\dot x = u"/>, and a wall stands at x = 2. With h = 2 − x the condition <M x="-u \ge -\alpha(2 - x)"/> is the speed limit <M x="u \le \alpha(2 - x)"/>. Let α = 1, x(0) = 0 and the nominal speed 1. While
                    h &gt; 1 the limit exceeds 1 and nothing changes. At t = 1 the point reaches x = 1, and from then on <M x="\dot x = 2 - x"/> gives <M x="x(t) = 2 - e^{-(t - 1)}"/>. At t = 2 the
                    distance is 0.37 and at t = 4 it is 0.05. The wall is approached but not reached in finite time. For α = 5 the speed is reduced only within 0.2 of the wall.
                </p>} ko={<p>
                    직선 위의 점이 <M x="\dot x = u"/>로 움직이고 x = 2에 벽이 있다. h = 2 − x로 두면 조건 <M x="-u \ge -\alpha(2 - x)"/>는 속도 제한 <M x="u \le \alpha(2 - x)"/>가 된다. α = 1, x(0) = 0이고 nominal 속도가 1이라고 하자.
                    h &gt; 1인 동안에는 제한이 1보다 크므로 명령이 바뀌지 않는다. t = 1에 x = 1에 도달하고, 그 뒤에는 <M x="\dot x = 2 - x"/>에서 <M x="x(t) = 2 - e^{-(t - 1)}"/>이다. 남은 거리는 t = 2에 0.37, t = 4에 0.05이다. 점은 벽에 가까워지지만
                    유한한 시간에 닿지는 않는다. α = 5이면 벽에서 0.2 이내에 들어와야 속도가 줄어든다.
                </p>}/>
            </Example>

            <h2>CBF-QP</h2>
            <T en={<p>For a point that moves with velocity u and obstacles that move with velocity w, the derivative of h is affine in u:</p>}
               ko={<p>속도 u로 움직이는 점과 속도 w로 움직이는 장애물에서 h의 미분은 u에 대해 affine이다.</p>}/>
            <Equation x="\begin{aligned} u^\star = \operatorname*{arg\,min}_u \quad & \tfrac12 \lVert u - u_{\text{des}} \rVert^2 \\ \text{s.t.} \quad & 2 (p - o_j)^\top (u - w_j) \ge -\alpha h_j(p), \quad j = 1, \dots, J \\ & \lVert u \rVert_\infty \le v_{\max} \end{aligned}" terms={[
                ["u^\\star", t("filtered command", "filter를 지난 명령")], ["u_{\\text{des}}", t("command of the nominal controller", "nominal controller의 명령")],
                ["o_j, w_j", t("centre and velocity of obstacle j", "j번째 장애물의 중심과 속도")], ["h_j", t("barrier function of obstacle j", "j번째 장애물의 barrier function")],
                ["v_{\\max}", t("speed limit per axis, 1 m/s", "축별 속도 제한. 1 m/s")], ["p, \\alpha", t("look-ahead point and rate, as above", "위에서 정의한 look-ahead point와 α")],
            ]}/>
            <T en={<p>
                The motion of the obstacle enters because h depends on time through <M x="o_j(t)"/>. The derivative of <M x="\lVert p - o_j \rVert^2"/> is <M x="2(p - o_j)^\top(\dot p - \dot o_j)"/>. If the velocity of
                the obstacle were left out, the filter would guarantee nothing for moving obstacles.
            </p>} ko={<p>
                h는 <M x="o_j(t)"/>를 통해 시간에도 의존하므로 장애물의 속도가 식에 들어간다. <M x="\lVert p - o_j \rVert^2"/>의 미분은 <M x="2(p - o_j)^\top(\dot p - \dot o_j)"/>이다. 장애물의 속도를 빼면 움직이는 장애물에 대해서는
                아무것도 보장되지 않는다.
            </p>}/>
            <Theorem title={t("closed-form solution for one constraint", "제약이 하나일 때의 closed-form solution")}>
                <T en={<p>For one constraint <M x="a^\top u \ge b"/> with a ≠ 0 and no speed limit the filtered command is</p>}
                   ko={<p>속도 제한이 없고 제약이 <M x="a^\top u \ge b"/>(a ≠ 0) 하나이면 filter를 지난 명령은 다음과 같다.</p>}/>
                <Equation x="u^\star = u_{\text{des}} + \frac{\max(0,\; b - a^\top u_{\text{des}})}{\lVert a \rVert^2}\, a, \qquad a = L_g h^\top, \quad b = -\alpha h - L_f h" terms={[
                    ["a", t("new term: gradient of the constraint, 2(p − o) for the round obstacle", "새로 추가된 항. 제약의 gradient. 둥근 장애물에서는 2(p − o)")], ["b", t("new term: right side of the constraint, −αh + 2(p − o)ᵀw for an obstacle with velocity w", "새로 추가된 항. 제약의 우변. 속도가 w인 장애물에서는 −αh + 2(p − o)ᵀw")],
                    ["u^\\star, u_{\\text{des}}", t("filtered and nominal command", "filter를 지난 명령과 nominal 명령")], ["L_f h, L_g h", t("Lie derivatives of h", "h의 Lie derivative")], ["\\alpha, h", t("rate and barrier function as above", "위에서 정의한 α와 barrier function")],
                ]}/>
            </Theorem>
            <Proof title="KKT">
                <T en={<p>
                    The Lagrangian is <M x="\tfrac12\lVert u - u_{\text{des}}\rVert^2 + \lambda(b - a^\top u)"/>. Stationarity gives <M x="u = u_{\text{des}} + \lambda a"/>. Complementary slackness leaves two cases. If λ = 0, then{" "}
                    <M x="u = u_{\text{des}}"/>, which is feasible exactly if <M x="a^\top u_{\text{des}} \ge b"/>. If the constraint is active, <M x="a^\top u_{\text{des}} + \lambda\lVert a\rVert^2 = b"/>, so{" "}
                    <M x="\lambda = (b - a^\top u_{\text{des}})/\lVert a\rVert^2"/>, which is nonnegative exactly if <M x="a^\top u_{\text{des}} \le b"/>. Both cases are contained in{" "}
                    <M x="\lambda = \max(0, b - a^\top u_{\text{des}})/\lVert a\rVert^2"/>. The problem is convex, so the KKT conditions are sufficient. ∎
                </p>} ko={<p>
                    Lagrangian은 <M x="\tfrac12\lVert u - u_{\text{des}}\rVert^2 + \lambda(b - a^\top u)"/>이고, stationarity에서 <M x="u = u_{\text{des}} + \lambda a"/>를 얻는다. Complementary slackness에 따라 두 경우가 있다. λ = 0이면{" "}
                    <M x="u = u_{\text{des}}"/>이고, 이는 <M x="a^\top u_{\text{des}} \ge b"/>일 때만 feasible이다. 제약이 등호가 되면 <M x="a^\top u_{\text{des}} + \lambda\lVert a\rVert^2 = b"/>이므로{" "}
                    <M x="\lambda = (b - a^\top u_{\text{des}})/\lVert a\rVert^2"/>이고, 이 값은 <M x="a^\top u_{\text{des}} \le b"/>일 때만 0 이상이다. 두 경우를 합치면{" "}
                    <M x="\lambda = \max(0, b - a^\top u_{\text{des}})/\lVert a\rVert^2"/>이다. Convex problem이므로 KKT 조건은 충분조건이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("one obstacle", "장애물 하나")}>
                <T en={<p>
                    An obstacle of radius 0.5 m rests at the origin, so r = 0.5 + 0.25 + 0.15 = 0.9 m. The look-ahead point is at p = (−1, 0.5), the nominal command is <M x="u_{\text{des}} = (1, 0)"/> m/s and α = 1. Then h = 1.25 − 0.81 = 0.44, a = (−2, 1)
                    and b = −0.44. The nominal command gives <M x="a^\top u_{\text{des}} = -2 < b"/> and violates the condition by 1.56. With <M x="\lVert a\rVert^2 = 5"/> the multiplier is λ = 0.312 and{" "}
                    <M x="u^\star = (1, 0) + 0.312\,(-2, 1) = (0.376, 0.312)"/>. Check: −0.752 + 0.312 = −0.44. The filter slows the approach down and adds a sideways component. The speed limit is not active, and the QP solver of the implementation returns the
                    same command.
                </p>} ko={<p>
                    반지름이 0.5 m인 장애물이 원점에 정지해 있다. r = 0.5 + 0.25 + 0.15 = 0.9 m이다. Look-ahead point는 p = (−1, 0.5), nominal 명령은 <M x="u_{\text{des}} = (1, 0)"/> m/s, α = 1이다. 그러면 h = 1.25 − 0.81 = 0.44, a = (−2, 1),
                    b = −0.44이다. Nominal 명령은 <M x="a^\top u_{\text{des}} = -2 < b"/>이므로 조건에 1.56만큼 못 미친다. <M x="\lVert a\rVert^2 = 5"/>이므로 λ = 0.312이고{" "}
                    <M x="u^\star = (1, 0) + 0.312\,(-2, 1) = (0.376, 0.312)"/>이다. 확인해 보면 −0.752 + 0.312 = −0.44이다. Filter는 접근 속도를 줄이고 옆으로 움직이는 성분을 더한다. 속도 제한은 등호가 되지 않으며, 구현의 QP solver에서도 같은 명령을
                    얻는다.
                </p>}/>
            </Example>
            <T en={<p>
                For a single obstacle without speed limit the solution is the projection of <M x="u_{\text{des}}"/> onto a halfspace, the operation of the convex sets
                page. It is a continuous function of the state as long as a ≠ 0, because it is composed of continuous functions. At the boundary the filter does not switch abruptly. The free space is not convex, but the constraint on u at a fixed state is. This is what makes the filter a QP.
            </p>} ko={<p>
                장애물이 하나이고 속도 제한이 없으면 해는 <M x="u_{\text{des}}"/>를 halfspace로 투영한 것이며, convex set 페이지에서 다룬 연산이다. 이 해는 연속 함수를 조합한 것이므로 a ≠ 0이면 상태의 연속 함수이고, 따라서 경계에서 명령이 갑자기 바뀌지 않는다. Free space는
                convex가 아니지만, 고정된 상태에서 u에 대한 제약은 convex이다. 그래서 filter가 QP가 된다.
            </p>}/>

            <h2>CLF-CBF-QP</h2>
            <T en={<p>
                The nominal controller can be replaced by a second constraint. A control Lyapunov function (CLF) is a positive definite function V for which some input achieves <M x="\dot V \le -\gamma(V)"/>, where γ is a class K function, that is, continuous and strictly increasing on [0, ∞) with
                γ(0) = 0. Stabilisation and safety then enter one QP (Ames et al., 2017):
            </p>} ko={<p>
                Nominal controller 대신 두 번째 제약을 쓸 수도 있다. Control Lyapunov function(CLF)은 <M x="\dot V \le -\gamma(V)"/>를 만족하는 입력이 있는 positive definite function V이다. γ는 class K function, 즉 [0, ∞)에서 연속이고 strictly increasing이며
                γ(0) = 0인 함수이다. 그러면 안정화와 safety를 하나의 QP로 나타낼 수 있다(Ames et al., 2017).
            </p>}/>
            <Equation x="\min_{u, \delta} \; \tfrac12 \lVert u \rVert^2 + \tfrac{q}{2} \delta^2 \quad \text{s.t.} \quad L_f V + L_g V u \le -\gamma(V) + \delta, \quad L_f h + L_g h\, u \ge -\alpha(h)" terms={[
                ["V, \\gamma", t("new term: control Lyapunov function and its rate of decrease", "새로 추가된 항. control Lyapunov function과 그 감소율")], ["\\delta, q", t("new term: relaxation variable of the stability constraint and its weight", "새로 추가된 항. 안정성 제약의 relaxation variable과 그 가중치")],
                ["h, \\alpha", t("barrier function and class K∞ function", "barrier function과 class K∞ function")], ["L_f, L_g", t("Lie derivatives along f and g", "f와 g를 따르는 Lie derivative")], ["u", t("input", "입력")],
            ]}/>
            <T en={<p>
                Only the stability constraint is relaxed. If both cannot be met, safety has priority. Take again <M x="\dot x = u"/> with the wall at x = 2, and the goal x = 3 behind it. With <M x="V = \tfrac12 (x - 3)^2"/> and γ(V) = 2V the state x = 2 gives the constraints −u ≤ −1 + δ and u ≤ 0. Without δ they contradict each
                other. With δ the solution is u = 0, δ = 1: the point rests at the wall and the relaxation variable shows by how much the stability condition is violated.
            </p>} ko={<p>
                안정성에 대한 제약만 완화한다. 둘을 함께 만족할 수 없으면 safety가 우선한다. 벽이 x = 2에 있는 <M x="\dot x = u"/>에서 목표가 벽 너머의 x = 3이라고 하자. <M x="V = \tfrac12 (x - 3)^2"/>, γ(V) = 2V이면 x = 2에서 제약은 −u ≤ −1 + δ와 u ≤ 0이다.
                δ가 없으면 두 제약은 모순이다. δ가 있으면 해는 u = 0, δ = 1이다. 점은 벽 앞에 정지하고, relaxation variable은 안정성 조건이 얼마나 어긋났는지를 나타낸다.
            </p>}/>

            <h2>{t("Differential Drive", "Differential drive")}</h2>
            <T en={<p>
                The axle of a differential-drive robot cannot move sideways, so its position does not respond directly to the turn rate. The look-ahead point is therefore placed ℓ = 0.15 m ahead of the axle, where any velocity can be produced. Differentiating <M x="p = (x, y) + \ell(\cos\theta, \sin\theta)"/> gives <M x="\dot p = v(\cos\theta, \sin\theta) + \ell\omega(-\sin\theta, \cos\theta)"/>. The two
                directions are orthonormal, so projecting the desired velocity u onto them yields v and ℓω:
            </p>} ko={<p>
                Differential-drive 로봇의 바퀴 축은 옆으로 움직일 수 없으므로 축의 위치는 회전 속도에 직접 반응하지 않는다. 따라서 look-ahead point를 축에서
                ℓ = 0.15 m 앞에 둔다. 이 점에서는 임의의 속도를 낼 수 있다. <M x="p = (x, y) + \ell(\cos\theta, \sin\theta)"/>를 미분하면{" "}
                <M x="\dot p = v(\cos\theta, \sin\theta) + \ell\omega(-\sin\theta, \cos\theta)"/>이다. 두 방향은 orthonormal이므로 목표 속도 u를 각 방향으로 투영하면 v와 ℓω를 얻는다.
            </p>}/>
            <Equation x="\begin{bmatrix} v \\ \omega \end{bmatrix} = \begin{bmatrix} \cos\theta & \sin\theta \\ -\tfrac{1}{\ell}\sin\theta & \tfrac{1}{\ell}\cos\theta \end{bmatrix} u" terms={[
                ["v, \\omega", t("forward speed and turn rate", "전진 속도와 회전 속도")], ["\\theta", t("heading", "로봇의 방향")], ["\\ell", t("new term: distance of the point from the axle", "새로 추가된 항. 축에서 look-ahead point까지의 거리")],
                ["u", t("desired velocity of the point", "look-ahead point의 목표 속도")],
            ]}/>

            <T en={<p>
                The guarantee concerns the point p. Every point of the robot lies within 0.25 m of the axle and the axle within ℓ of p, which is why r contains both lengths. A small ℓ keeps r small but requires high turn rates, since ω contains the factor 1/ℓ.
            </p>} ko={<p>
                보장의 대상은 점 p이다. 로봇의 모든 점은 축의 중심에서 0.25 m 이내에 있고 축의 중심은 p에서 ℓ만큼 떨어져 있으므로 r에 두 길이를 모두 더한다. ℓ이 작으면 r도 작아지지만 ω에 1/ℓ이 곱해지므로 회전 속도가 커진다.
            </p>}/>

            <Algorithm code={`def cbf_qp(state, obstacles, α):
    p ← point at distance ℓ in front of the axle          # 1
    u_des ← proportional controller towards the goal      # 2
    for each obstacle j:
        add constraint 2(p − oⱼ)ᵀ(u − wⱼ) ≥ −α hⱼ(p)      # 3
    u ← argmin ½‖u − u_des‖² subject to the constraints   # 4
    v, ω ← wheel command that moves p with velocity u     # 5`} steps={[
                {
                    en: "The velocity of this point can be chosen freely, whereas the axle cannot move sideways.",
                    ko: "차축은 옆으로 움직일 수 없지만 이 점의 속도는 자유롭게 정할 수 있다.",
                },
                {
                    en: "The nominal controller ignores the obstacles.",
                    ko: "Nominal controller는 장애물을 고려하지 않는다.",
                },
                {
                    en: "The barrier condition is linear in u because h depends on the position only and the point is velocity-controlled.",
                    ko: "h는 위치에만 의존하고 이 점은 속도로 제어되므로 barrier condition은 u에 대해 선형이다.",
                },
                {
                    en: "The QP has two variables. If it is infeasible, the robot is commanded to stop.",
                    ko: "변수가 두 개인 QP이다. Infeasible이면 로봇에 정지 명령을 보낸다.",
                },
                {
                    en: "The transformation is invertible for ℓ > 0.",
                    ko: "이 변환은 ℓ > 0이면 invertible이다.",
                },
            ]}/>

            <T en={<p>
                With J obstacles the QP has two variables and J + 4 inequalities. The filter needs the position and velocity of the obstacles and no prediction, which makes it suitable as the last
                stage before the actuators.
            </p>} ko={<p>
                장애물이 J개이면 QP의 변수는 2개, 부등식은 J + 4개이다. Filter에는 장애물의 위치와 속도만 있으면 되고 예측은 필요 없으므로, actuator 바로 앞의 마지막 단계로 쓰기에 알맞다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><CbfLab/></DemoBoundary>

            <h2>{t("Effect of α", "α의 영향")}</h2>
            <table>
                <caption>{t("Table 1. Scene with three obstacles, control period 0.02 s. Clearance is the smallest value of ‖p − o‖ − r over the obstacles.", "표 1. 장애물이 셋인 장면, 제어 주기 0.02초. Clearance는 위에서 정의한 r을 기준으로 한 look-ahead point와 가장 가까운 장애물 사이의 거리이다.")}</caption>
                <thead><tr><th>α (1/s)</th><th>{t("time to goal (s)", "목표까지의 시간(s)")}</th><th>{t("minimum clearance (m)", "minimum clearance(m)")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("no filter", "filter 없음")}</th><td>6.86</td><td>−0.700</td></tr><tr><th>0.5</th><td>12.24</td><td>0.024</td></tr>
                    <tr><th>1</th><td>10.54</td><td>0.010</td></tr><tr><th>3</th><td>10.24</td><td>0.000</td></tr><tr><th>10</th><td>10.24</td><td>0.000</td></tr>
                </tbody>
            </table>
            <T en={<p>
                A small α starts to brake early and keeps a larger distance. A large α acts only close to the boundary and leaves no margin for model errors, and from 3 to 10 per second the time no longer improves. The moving obstacle accounts for 1.9 s at α = 10: with only the two
                static obstacles the robot needs 8.34 s.
            </p>} ko={<p>
                α가 작으면 일찍 감속하고 더 큰 거리를 유지한다. α가 크면 경계 가까이에서만 작동하며 모델 오차에 대한 margin이 없다. α를 3에서 10으로
                키워도 시간은 줄지 않는다. α = 10에서 움직이는 장애물 때문에 늘어난 시간은 1.9초이다. 정지한 장애물 둘만 있으면 8.34초가
                걸린다.
            </p>}/>

            <h2>{t("Sampled Control", "Sampled control")}</h2>
            <T en={<p>
                The theorem assumes that the condition holds at every instant, whereas a digital controller holds the input for a period T. For the wall example the held input gives{" "}
                <M x="h_{k+1} = h_k - T u_k \ge (1 - \alpha T) h_k"/>. The distance stays nonnegative only if αT ≤ 1. With T = 0.02 s this allows α up to 50 per second. For the round obstacle the sampled step adds the term{" "}
                <M x="T^2 \lVert u \rVert^2 \ge 0"/> to h, because h is convex, and the straight step errs on the safe side. In general the error has either sign, and a margin in r has to cover it. The discrete-time counterpart imposes the condition on the next
                state directly (Agrawal and Sreenath, 2017):
            </p>} ko={<p>
                위의 정리는 조건이 매 순간 성립한다고 가정하지만, 디지털 제어기는 입력을 주기 T 동안 유지한다. 벽 예제에서 입력을 유지하면 <M x="h_{k+1} = h_k - T u_k \ge (1 - \alpha T) h_k"/>이다. 거리가 0 이상으로 유지되려면 αT ≤ 1이어야 한다.
                T = 0.02 s이면 α는 50/s까지 허용된다. 둥근 장애물에서는 h가 convex이므로 한 step 직선으로 움직이면 h에 <M x="T^2 \lVert u \rVert^2 \ge 0"/>이 더해지고, 오차는 안전한 쪽으로 생긴다. 일반적으로는 오차의 부호가 정해져 있지 않으므로 r에 margin을
                두어 보완해야 한다. Discrete-time CBF에서는 다음 상태에 직접 조건을 건다(Agrawal and Sreenath, 2017).
            </p>}/>
            <Equation x="h(x_{k+1}) \ge (1 - \gamma_d)\, h(x_k), \quad 0 < \gamma_d \le 1 \qquad\Longrightarrow\qquad h(x_k) \ge (1 - \gamma_d)^k h(x_0)" terms={[
                ["x_k", t("state at step k", "step k의 상태")], ["\\gamma_d", t("new term: largest relative decrease of h per step, which corresponds to αT", "새로 추가된 항. step마다 허용하는 h의 최대 상대 감소량. αT에 대응한다")], ["h", t("barrier function", "barrier function")],
            ]}/>
            <T en={<p>
                The implication follows by applying the inequality k times. The price is that h at the next state is in general a nonlinear function of u. For the round obstacle the condition is{" "}
                <M x="\lVert p + Tu - o \rVert^2 \ge \text{const}"/>, the outside of a disk, which is not convex. The problem is then no QP.
            </p>} ko={<p>
                이 결과는 부등식을 k번 적용하면 나온다. 그 대신 다음 상태에서의 h는 일반적으로 u의 비선형 함수이다. 둥근 장애물에서 조건은 <M x="\lVert p + Tu - o \rVert^2 \ge \text{const}"/>, 즉 원판의 바깥이므로 convex가 아니다. 따라서 문제는 더 이상 QP가 아니다.
            </p>}/>

            <h2>{t("Higher Relative Degree", "Higher relative degree")}</h2>
            <T en={<p>
                If the input is a force, it changes the velocity and not directly the position. For the wall example with <M x="\ddot x = u"/> and h = 2 − x the derivative <M x="\dot h = -\dot x"/> does not contain u, and the CBF condition cannot be influenced by the input. The relative
                degree of h is the number of differentiations after which u appears, here two. High-order CBFs apply the barrier condition repeatedly (Xiao and Belta, 2022):
            </p>} ko={<p>
                입력이 힘이면 입력은 속도를 바꿀 뿐 위치를 직접 바꾸지 못한다. <M x="\ddot x = u"/>이고 h = 2 − x인 벽 예제에서 <M x="\dot h = -\dot x"/>에는 u가 없으므로 입력으로 CBF 조건을 만족시킬 수 없다. h의 relative degree는 u가 나타날 때까지 미분하는
                횟수이며 여기서는 2이다. High-order CBF에서는 barrier condition을 반복하여 적용한다(Xiao and Belta, 2022).
            </p>}/>
            <Equation x="\psi_0 = h, \qquad \psi_1 = \dot\psi_0 + \alpha_1 \psi_0, \qquad \dot\psi_1 + \alpha_2 \psi_1 \ge 0" terms={[
                ["\\psi_0, \\psi_1", t("new term: sequence of functions built from h", "새로 추가된 항. h에서 차례로 만든 함수")], ["\\alpha_1, \\alpha_2", t("new term: positive constants, in general class K functions", "새로 추가된 항. 양의 상수. 일반적으로는 class K function")], ["h", t("barrier function with relative degree two", "relative degree가 2인 barrier function")],
            ]}/>
            <T en={<p>
                If <M x="\psi_1 \ge 0"/> and <M x="\psi_0 \ge 0"/> hold initially, the comparison lemma applied to the last inequality gives <M x="\psi_1 \ge 0"/> for all times. This means{" "}
                <M x="\dot h \ge -\alpha_1 h"/>, and a second application gives h ≥ 0. For the wall with the speed <M x="v = \dot x"/> and the distance h the condition is again linear in the input:
            </p>} ko={<p>
                처음에 <M x="\psi_1 \ge 0"/>이고 <M x="\psi_0 \ge 0"/>이면, 마지막 부등식에 comparison lemma를 적용하여 모든 시각에서 <M x="\psi_1 \ge 0"/>을 얻는다. 이는 <M x="\dot h \ge -\alpha_1 h"/>라는 뜻이므로 lemma를 한 번 더 적용하면
                h ≥ 0이다. 속도가 <M x="v = \dot x"/>, 벽까지의 거리가 h인 벽 예제에서 이 조건은 입력에 대해 다시 선형이 된다.
            </p>}/>
            <Equation x="u \le -(\alpha_1 + \alpha_2)\, v + \alpha_1 \alpha_2\, h" terms={[
                ["u", t("acceleration towards the wall", "벽 쪽 방향의 가속도")], ["v", t("speed towards the wall", "벽 쪽 방향의 속도")], ["h", t("distance to the wall", "벽까지의 거리")], ["\\alpha_1, \\alpha_2", t("constants as above", "위에서 정의한 상수")],
            ]}/>
            <T en={<p>
                The initial condition on <M x="\psi_1"/> is essential. Let <M x="\alpha_1 = \alpha_2 = 1"/>, h = 1 and v = 3, so <M x="\psi_1 = -3 + 1 = -2"/>. Applying the largest allowed input gives{" "}
                <M x="\ddot h + 2\dot h + h = 0"/> with the solution <M x="h(t) = (1 - 2t)e^{-t}"/>. It becomes negative at t = 0.5 and reaches −0.45, although the condition on u is satisfied at every instant.
            </p>} ko={<p>
                <M x="\psi_1"/>의 초기 조건은 반드시 필요하다. <M x="\alpha_1 = \alpha_2 = 1"/>, h = 1, v = 3이면 <M x="\psi_1 = -3 + 1 = -2"/>이다. 허용된 가장 큰 입력을 주면 <M x="\ddot h + 2\dot h + h = 0"/>이고 해는{" "}
                <M x="h(t) = (1 - 2t)e^{-t}"/>이다. u에 대한 조건은 매 순간 성립하지만 h는 t = 0.5에서 0이 된 뒤 음수가 되며 최솟값은 −0.45이다.
            </p>}/>

            <h2>{t("Input Limits and Feasibility", "입력 제한과 feasibility")}</h2>
            <T en={<p>
                The guarantee holds only while the QP has a solution. For obstacles at rest and a velocity input this is always the case, because u = 0 satisfies every constraint with h ≥ 0. For moving obstacles it is not: an obstacle that approaches at 2 m/s and touches the
                boundary requires the point to retreat at 2 m/s, which exceeds the limit of 1 m/s. Several constraints together with the speed limit can also contradict each other. This implementation then stops the robot, which does not guarantee safety.
            </p>} ko={<p>
                보장은 QP에 해가 있는 동안에만 유효하다. 장애물이 정지해 있고 입력이 속도이면, h ≥ 0일 때 u = 0이 모든 제약을 만족하므로 해가 항상 있다. 움직이는 장애물에서는 그렇지 않다. 2 m/s로 다가오는 장애물이 경계에 닿으면 점은 2 m/s로 물러나야 하는데 이는
                제한 1 m/s를 넘는다. 제약 여러 개와 속도 제한이 서로 모순될 수도 있다. 이 구현은 이때 로봇을 세우며, 정지한다고 해서 safety가 보장되는 것은 아니다.
            </p>}/>
            <T en={<p>
                With limited acceleration <M x="u \ge -a_{\max}"/> the choice of h has to account for the braking distance. On the boundary <M x="\psi_1 = 0"/>, where <M x="h = v/\alpha_1"/>, the high-order condition demands the deceleration <M x="\alpha_1 v"/>, which is
                available only for <M x="v \le a_{\max}/\alpha_1"/>. Let <M x="\alpha_1 = 2"/>, <M x="a_{\max} = 1"/>, v = 1.6 and h = 0.8. Then <M x="\psi_1 = 0"/>, so the state counts as safe, but full braking takes <M x="v^2/(2a_{\max}) = 1.28"/> and ends 0.48 behind the wall. A barrier
                function that contains the braking distance avoids this:
            </p>} ko={<p>
                가속도가 <M x="u \ge -a_{\max}"/>로 제한되면 h를 정할 때 braking distance를 고려해야 한다. <M x="h = v/\alpha_1"/>인 경계 <M x="\psi_1 = 0"/>에서 high-order 조건은 감속도 <M x="\alpha_1 v"/>를 요구하며, 이는{" "}
                <M x="v \le a_{\max}/\alpha_1"/>일 때만 낼 수 있다. <M x="\alpha_1 = 2"/>, <M x="a_{\max} = 1"/>, v = 1.6, h = 0.8이라고 하자. <M x="\psi_1 = 0"/>이므로 안전한 상태로 분류되지만, 최대로 감속해도 멈추기까지{" "}
                <M x="v^2/(2a_{\max}) = 1.28"/>이 필요하므로 벽을 0.48만큼 넘어선다. Barrier function에 braking distance를 넣으면 이 문제를 피할 수 있다.
            </p>}/>
            <Equation x="h_b = h - \frac{v^2}{2 a_{\max}} \;\; (v \ge 0), \qquad \dot h_b = -v \Big( 1 + \frac{u}{a_{\max}} \Big)" terms={[
                ["h_b", t("new term: distance that remains after full braking", "새로 추가된 항. 최대로 감속하여 멈춘 뒤에 남는 거리")], ["h, v", t("distance and speed towards the wall", "벽까지의 거리와 벽 쪽 방향의 속도")], ["a_{\\max}", t("largest deceleration", "최대 감속도")], ["u", t("acceleration towards the wall", "벽 쪽 방향의 가속도")],
            ]}/>
            <T en={<p>
                For <M x="u = -a_{\max}"/> the derivative is zero, so the condition <M x="\dot h_b \ge -\alpha h_b"/> can be met by an admissible input at every state with <M x="h_b \ge 0"/>. In addition{" "}
                <M x="h_b \ge 0"/> implies h ≥ 0, so the original limit is respected.
            </p>} ko={<p>
                <M x="u = -a_{\max}"/>이면 미분이 0이므로, <M x="h_b \ge 0"/>인 모든 상태에서 제한을 지키는 입력으로 조건 <M x="\dot h_b \ge -\alpha h_b"/>를 만족할 수 있다. 또한 <M x="h_b \ge 0"/>이면 h ≥ 0이므로 원래의 제한도 지켜진다.
            </p>}/>

            <h2>{t("Undesired Equilibria", "Undesired equilibrium")}</h2>
            <T en={<p>
                Safety does not imply progress. With an obstacle exactly between robot and goal the filtered velocity vanishes at the boundary and the
                robot stalls. This is a known property of CBF-QPs, which can create additional equilibria that may be asymptotically stable (Reis et al., 2021). The closed form shows where they lie. With{" "}
                <M x="u_{\text{des}} = k_p (g - p)"/> and an active constraint, u* = 0 requires <M x="u_{\text{des}} = -\lambda a"/> with λ &gt; 0 and b = 0, hence h = 0. The equilibria are the points of the boundary at which the
                direction to the goal g is perpendicular to the boundary and points into the obstacle.
            </p>} ko={<p>
                Safety가 목표 도달을 뜻하지는 않는다. 장애물이 로봇과 목표 사이에 정확히 놓이면 경계에서 filter를 지난 속도가 0이 되어 로봇이 멈춘다.
                이는 CBF-QP의 알려진 성질로, 원래 없던 equilibrium point가 생기고 그것이 asymptotically stable일 수도 있다(Reis et al., 2021). 그 위치는 closed-form solution에서 알 수 있다.{" "}
                <M x="u_{\text{des}} = k_p (g - p)"/>이고 제약이 등호가 될 때 u* = 0이려면 λ &gt; 0인 <M x="u_{\text{des}} = -\lambda a"/>이고 b = 0, 즉 h = 0이어야 한다. 따라서 equilibrium은 목표 g를 향하는 방향이 경계에 수직이고 장애물의 안쪽을 향하는 경계
                위의 점이다.
            </p>}/>
            <T en={<p>
                Whether the robot actually stays there depends on the curvature of the boundary. Let the goal lie at the distance L from the equilibrium and let ϱ be the radius of curvature of the obstacle there. After a small sideways displacement s along the boundary the inward normal turns by s/ϱ
                and the direction to the goal by s/L, both towards the original line. The tangential part of the command is therefore <M x="k_p L (s/\varrho - s/L)"/>. It increases s if L &gt; ϱ and decreases s if L &lt; ϱ.
            </p>} ko={<p>
                로봇이 실제로 그 자리에 머무는지는 경계의 곡률에 따라 달라진다. Equilibrium에서 목표까지의 거리를 L, 그 점에서 장애물 경계의 곡률 반지름을 ϱ라고 하자. 경계를 따라 옆으로 s만큼 조금 움직이면 안쪽을 향하는 normal은 s/ϱ만큼, 목표를 향하는
                방향은 s/L만큼 원래의 직선 쪽으로 돌아간다. 따라서 명령의 접선 성분은 <M x="k_p L (s/\varrho - s/L)"/>이다. L &gt; ϱ이면 s가 커지고 L &lt; ϱ이면 s가 작아진다.
            </p>}/>
            <T en={<p>
                For a round obstacle and a goal behind it L always exceeds ϱ = r. The equilibrium is unstable in the tangential direction, and only an exactly symmetric start leads into it. For a wide obstacle this changes. An ellipse with the semi-axes 0.5 along the line of
                motion and 2 across it has ϱ = 2²/0.5 = 8 at its front. A goal 3 m from this point, 2 m behind the ellipse, gives L &lt; ϱ, and in a simulation with <M x="k_p = \alpha = 1"/> a point that starts 0.2 m beside the axis ends at rest at the front. No
                choice of α changes this, since α does not enter at h = 0. A planner has to resolve such cases.
            </p>} ko={<p>
                둥근 장애물의 뒤에 목표가 있으면 L은 항상 ϱ = r보다 크다. 이 equilibrium은 접선 방향으로 불안정하며, 정확히 대칭인 위치에서 출발할 때만 도달한다. 넓은 장애물에서는 다르다. 진행 방향의 semi-axis가 0.5, 그에 수직인 semi-axis가 2인
                ellipse의 앞면에서는 ϱ = 2²/0.5 = 8이다. 목표가 이 점에서 3 m, 즉 ellipse의 2 m 뒤에 있으면 L &lt; ϱ이다. <M x="k_p = \alpha = 1"/>로 시뮬레이션하면 축에서 옆으로 0.2 m 떨어져 출발한 점이 앞면에서 정지한다. h = 0에서는 α가
                식에 나타나지 않으므로 α를 바꾸어도 달라지지 않는다. 이런 경우는 planner로 해결해야 한다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The guarantee assumes continuous time, an exact model, known positions and velocities of the obstacles, and a feasible QP. None of these holds exactly on a robot, so r should contain a margin for the errors of
                localisation and tracking. The filter is also short-sighted. It modifies the command only as much as the current state requires and may lead into a situation in which braking is the only option left. MPC with the barrier
                condition as constraint, or a planner above the filter, addresses this at a higher computational cost.
            </p>} ko={<p>
                보장은 연속 시간, 정확한 모델, 장애물의 정확한 위치와 속도, feasible한 QP를 가정한다. 실제 로봇에서는 어느 것도 정확히 성립하지 않으므로 r에 localization과 tracking의 오차에 대한 margin을 포함해야 한다. 또한 filter는 앞을 내다보지
                않는다. 현재 상태에 필요한 만큼만 명령을 바꾸므로, 감속하는 것 외에는 방법이 없는 상황에 들어갈 수 있다. Barrier condition을 제약으로 넣은 MPC나 filter 위의 planner로 이를 보완할 수 있지만 계산량이 늘어난다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/cbf.py", code: python}, {path: "document/src/engine/cbf.ts", code: typescript}]}/>
            <References works={["ames", "theory", "blanchini", "khalil", "hocbf", "dcbf", "reis"]}/>
        </>
    )
}

export default Cbf
