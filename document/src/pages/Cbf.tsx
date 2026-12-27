import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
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

            <h2>{t("Safe Set", "safe set")}</h2>
            <T en={<p>The safe set is described by a function h that is nonnegative inside. For a round obstacle</p>}
               ko={<p>Safe set는 안에서 0 이상인 함수 h로 나타낸다. 둥근 장애물에서는 다음과 같다.</p>}/>
            <Equation x="\mathcal{S} = \{ p : h(p) \ge 0 \}, \qquad h(p) = \lVert p - o \rVert^2 - r^2" terms={[
                ["\\mathcal{S}", t("safe set", "safe set")], ["h", t("new term: barrier function", "새로 추가된 항. barrier function")], ["p", t("position of the look-ahead point", "look-ahead point의 위치")],
                ["o", t("centre of the obstacle", "장애물의 중심")], ["r", t("sum of the radii of obstacle and robot, plus the offset of the look-ahead point", "장애물의 반지름, 로봇의 반지름, 축과 look-ahead point 사이의 거리를 더한 값")],
            ]}/>

            <h2>{t("Barrier Condition", "Barrier condition")}</h2>
            <T en={<p>
                Requiring <M x="\dot h \ge 0"/> everywhere would forbid any approach to the obstacle. The CBF condition restricts the approach only in
                proportion to the remaining margin:
            </p>} ko={<p>
                모든 곳에서 <M x="\dot h \ge 0"/>을 요구하면 장애물에 다가가는 것 자체가 금지된다. CBF 조건은 남은 margin에 비례하여 접근 속도를
                제한한다.
            </p>}/>
            <Equation x="\dot h(p, u) \ge -\alpha h(p) \quad\Longrightarrow\quad h(p(t)) \ge h(p(0)) \, e^{-\alpha t}" terms={[
                ["\\dot h", t("time derivative of h along the motion", "h의 time derivative")], ["u", t("input, here the velocity of the point", "입력. 여기서는 look-ahead point의 속도")],
                ["\\alpha", t("new term: constant that bounds how fast h may approach zero, in 1/s", "새로 추가된 항. h가 0에 가까워질 수 있는 속도를 정하는 상수(1/s)")],
            ]}/>
            <T en={<p>
                The implication is the comparison lemma. A robot that starts with h ≥ 0 therefore keeps h ≥ 0 for all time. The argument does not
                depend on the controller that proposed the command.
            </p>} ko={<p>
                이 결과는 comparison lemma에서 나온다. 따라서 h ≥ 0에서 출발한 로봇은 항상 h ≥ 0을 유지한다. 이 결과는 어떤 nominal controller를 쓰는지와 무관하다.
            </p>}/>

            <h2>CBF-QP</h2>
            <T en={<p>For a point that moves with velocity u and obstacles that move with velocity w, the derivative of h is affine in u:</p>}
               ko={<p>속도 u로 움직이는 점과 속도 w로 움직이는 장애물에서 h의 미분은 u에 대해 affine이다.</p>}/>
            <Equation x="\begin{aligned} u^\star = \operatorname*{arg\,min}_u \quad & \tfrac12 \lVert u - u_{\text{des}} \rVert^2 \\ \text{s.t.} \quad & 2 (p - o_j)^\top (u - w_j) \ge -\alpha h_j(p), \quad j = 1, \dots, J \\ & \lVert u \rVert_\infty \le v_{\max} \end{aligned}" terms={[
                ["u^\\star", t("filtered command", "filter를 지난 명령")], ["u_{\\text{des}}", t("command of the nominal controller", "nominal controller의 명령")],
                ["o_j, w_j", t("centre and velocity of obstacle j", "j번째 장애물의 중심과 속도")], ["h_j", t("barrier function of obstacle j", "j번째 장애물의 barrier function")],
                ["v_{\\max}", t("speed limit per axis, 1 m/s", "축별 속도 제한. 1 m/s")], ["p, \\alpha", t("look-ahead point and rate, as above", "위에서 정의한 look-ahead point와 α")],
            ]}/>
            <T en={<p>
                For a single obstacle without speed limit the solution is the projection of <M x="u_{\text{des}}"/> onto a halfspace, the operation of the convex sets
                page. The free space is not convex, but the constraint on u at a fixed state is. This is what makes the filter a QP.
            </p>} ko={<p>
                장애물이 하나이고 속도 제한이 없으면 해는 <M x="u_{\text{des}}"/>를 halfspace로 투영한 것이며, convex set 페이지에서 다룬 연산이다. Free space는
                convex가 아니지만, 고정된 상태에서 u에 대한 제약은 convex이다. 그래서 filter가 QP가 된다.
            </p>}/>

            <h2>{t("Differential Drive", "Differential drive")}</h2>
            <T en={<p>
                The axle of a differential-drive robot cannot move sideways, so its position does not respond directly to the turn rate. The look-ahead point is therefore placed ℓ = 0.15 m ahead of the axle, where any velocity can be produced:
            </p>} ko={<p>
                Differential-drive 로봇의 바퀴 축은 옆으로 움직일 수 없으므로 축의 위치는 회전 속도에 직접 반응하지 않는다. 따라서 look-ahead point를 축에서
                ℓ = 0.15 m 앞에 둔다. 이 점에서는 임의의 속도를 낼 수 있다.
            </p>}/>
            <Equation x="\begin{bmatrix} v \\ \omega \end{bmatrix} = \begin{bmatrix} \cos\theta & \sin\theta \\ -\tfrac{1}{\ell}\sin\theta & \tfrac{1}{\ell}\cos\theta \end{bmatrix} u" terms={[
                ["v, \\omega", t("forward speed and turn rate", "전진 속도와 회전 속도")], ["\\theta", t("heading", "로봇의 방향")], ["\\ell", t("new term: distance of the point from the axle", "새로 추가된 항. 축에서 look-ahead point까지의 거리")],
                ["u", t("desired velocity of the point", "look-ahead point의 목표 속도")],
            ]}/>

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

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Safety does not imply progress. With an obstacle exactly between robot and goal the filtered velocity vanishes at the boundary and the
                robot stalls. This is a known property of CBF-QPs, which can create additional stable equilibria (Reis et al., 2021), and a planner
                has to resolve it. The guarantee also assumes continuous time, an exact model and a feasible QP. Several constraints together with
                the speed limit can be infeasible, in which case this implementation stops. If the input acts on acceleration, h has relative
                degree two and a higher-order CBF is required (Ames et al., 2019).
            </p>} ko={<p>
                Safety가 목표 도달을 뜻하지는 않는다. 장애물이 로봇과 목표 사이에 정확히 놓이면 경계에서 filter를 지난 속도가 0이 되어 로봇이 멈춘다.
                이는 CBF-QP의 알려진 성질로, 원래 없던 asymptotically stable equilibrium point가 생길 수 있으며(Reis et al., 2021) planner로 해결해야 한다. Safety 보장은
                연속 시간, 정확한 모델, feasible한 QP를 가정한다. 제약 여러 개와 속도 제한이 겹치면 infeasible이 될 수 있고, 이 구현은 이때
                로봇을 세운다. 입력이 가속도에 작용하면 h의 relative degree가 2가 되므로 higher-order CBF가 필요하다(Ames et al., 2019).
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/cbf.py", code: python}, {path: "document/src/engine/cbf.ts", code: typescript}]}/>
            <References works={["ames", "theory", "reis"]}/>
        </>
    )
}

export default Cbf
