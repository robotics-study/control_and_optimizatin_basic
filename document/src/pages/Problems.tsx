import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import ForceLab from "../views/ForceLab"
import python from "../../../python/copt/convex/forces.py?raw"
import typescript from "../engine/forces.ts?raw"

const Problems = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A convex optimisation problem minimises a convex function over a convex set. This page gives the standard form and the classes LP, QP
                and SOCP (Boyd and Vandenberghe, 2004, chapter 4), and formulates the contact forces of a standing quadruped as a QP.
            </p>} ko={<p>
                Convex optimisation problem은 convex set 위에서 convex function을 최소화하는 문제이다. 이 페이지에서는 standard form과 LP, QP, SOCP를
                정의하고(Boyd와 Vandenberghe, 2004, 4장), 서 있는 quadruped robot의 contact force를 QP로 나타낸다.
            </p>}/>

            <h2>{t("Standard Form", "standard form")}</h2>
            <Equation x="\begin{aligned} \text{minimise} \quad & f_0(x) \\ \text{subject to} \quad & f_i(x) \le 0, \quad i = 1, \dots, m \\ & Ax = b \end{aligned}" terms={[
                ["x", t("optimisation variable", "최적화 변수")], ["f_0", t("convex objective", "convex objective function")],
                ["f_i", t("convex inequality constraint functions", "convex 부등식 제약 함수")],
                ["A, b", t("affine equality constraints", "affine 등식 제약")],
            ]}/>
            <T en={<p>
                The inequality functions must be convex so that their sublevel sets are convex, and the equalities must be affine. Every locally
                optimal point of such a problem is globally optimal. If x is feasible and a better feasible y exists, the segment towards y stays
                feasible, and along it the objective is at most the chord, so it decreases immediately from x.
            </p>} ko={<p>
                부등식 제약 함수가 convex이면 그 sublevel set이 convex가 된다. 등식 제약은 affine이어야 한다. 이러한 문제에서는 모든 local
                optimum이 global optimum이다. x보다 좋은 feasible point y가 있다면, y로 향하는 선분은 feasible set 안에 있고 그 위에서 목적
                함수는 chord보다 크지 않으므로 x에서 곧바로 감소한다.
            </p>}/>

            <h2>{t("Problem Classes", "문제의 종류")}</h2>
            <table>
                <caption>{t("Table 1. Classes used on this site. Each class contains the previous one.", "표 1. 이 사이트에서 쓰는 문제의 종류. 아래 종류는 위 종류를 포함한다.")}</caption>
                <thead><tr><th/><th>{t("objective", "objective function")}</th><th>{t("constraints", "제약")}</th><th>{t("use in robotics", "로봇공학에서의 예")}</th></tr></thead>
                <tbody>
                    <tr><th>LP</th><td><M x="c^\top x"/></td><td><M x="Gx \le h"/></td><td>{t("force closure tests", "force closure 판정")}</td></tr>
                    <tr><th>QP</th><td><M x="\tfrac12 x^\top P x + q^\top x"/></td><td><M x="Gx \le h"/></td><td>{t("MPC, CBF filters, whole-body control", "MPC, CBF filter, whole-body control")}</td></tr>
                    <tr><th>SOCP</th><td><M x="c^\top x"/></td><td><M x="\lVert A_i x + b_i \rVert \le c_i^\top x + d_i"/></td><td>{t("exact friction cones", "정확한 friction cone")}</td></tr>
                </tbody>
            </table>

            <h2>{t("Contact Forces of a Quadruped", "Quadruped Robot의 Contact Force")}</h2>
            <T en={<p>
                A robot that stands still has to choose the force at each foot. With four feet there are twelve force components and only six
                equations of static equilibrium. The remaining freedom is resolved by minimising the squared forces:
            </p>} ko={<p>
                정지해 서 있는 로봇은 발마다 힘을 정해야 한다. 발이 네 개이면 힘의 성분은 12개이고 정적 평형식은 6개뿐이다. 남는 자유도는 힘의
                제곱합을 최소화하여 정한다.
            </p>}/>
            <Equation x="\begin{aligned} \text{minimise} \quad & \tfrac12 \sum_i \lVert f_i \rVert^2 \\ \text{subject to} \quad & \sum_i f_i + f_{\text{push}} + m g = 0, \qquad \sum_i (r_i - c) \times f_i = 0 \\ & |f_{i,x}|, |f_{i,y}| \le \tfrac{\mu}{\sqrt2} f_{i,z}, \qquad f_{i,z} \le f_{\max} \end{aligned}" terms={[
                ["f_i", t("force of the ground on foot i", "지면이 i번째 발에 주는 힘")], ["r_i", t("position of foot i", "i번째 발의 위치")],
                ["c", t("centre of mass, where the push acts", "center of mass. 미는 힘의 작용점")], ["f_{\\text{push}}", t("external push", "외부에서 미는 힘")],
                ["m g", t("gravity, 15 kg × 9.81 m/s² downwards", "중력. 15 kg × 9.81 m/s², 아래 방향")], ["\\mu", t("friction coefficient", "마찰 계수")],
                ["f_{\\max}", t("largest normal force of a foot, 150 N", "발 하나의 최대 normal force, 150 N")],
            ]}/>
            <T en={<p>
                The last line replaces each friction cone by a pyramid inside it, which turns an SOCP into a QP. The replacement is conservative.
                Along the x or y axis the pyramid admits only 1/√2 of the true friction. For a horizontal push F at the centre of mass the QP
                therefore needs <M x="\mu \ge \sqrt2 F / (mg)"/> instead of <M x="F / (mg)"/>. Table 2 confirms this. The same formulation, extended
                over a prediction horizon, was used for locomotion on the MIT Cheetah 3 (Di Carlo et al., 2018).
            </p>} ko={<p>
                마지막 줄은 friction cone을 그 안에 들어가는 pyramid로 바꾼 것이며, 이로써 SOCP가 QP가 된다. 이 근사는 보수적이다. x축이나 y축
                방향에서는 실제 마찰의 1/√2만 허용한다. 따라서 center of mass에 수평으로 힘 F가 작용하면 <M x="F / (mg)"/>가 아니라{" "}
                <M x="\mu \ge \sqrt2 F / (mg)"/>이 필요하다. 표 2의 값이 이와 일치한다. 같은 문제를 prediction horizon으로 확장한 제어기가 MIT
                Cheetah 3의 보행에 쓰였다(Di Carlo et al., 2018).
            </p>}/>
            <table>
                <caption>{t("Table 2. Smallest μ for which the QP is feasible (four feet, centre of mass 0.3 m above their centre, μ searched in steps of 0.01)", "표 2. QP가 feasible인 가장 작은 μ(네 발, center of mass는 발 중앙의 0.3 m 위, μ를 0.01 간격으로 탐색)")}</caption>
                <thead><tr><th>{t("push along x (N)", "x 방향으로 미는 힘(N)")}</th><th>20</th><th>40</th><th>60</th></tr></thead>
                <tbody>
                    <tr><th>{t("measured", "측정값")}</th><td>0.20</td><td>0.39</td><td>0.58</td></tr>
                    <tr><th>√2 F / (mg)</th><td>0.192</td><td>0.384</td><td>0.577</td></tr>
                </tbody>
            </table>

            <h2>Demo</h2>
            <DemoBoundary><ForceLab/></DemoBoundary>
            <T en={<p>
                The problem becomes infeasible when the required force cannot be produced: when the centre of mass leaves the support polygon, when a
                push exceeds the friction, or when only two diagonal feet remain and the centre of mass is not above the line between them.
            </p>} ko={<p>
                필요한 힘을 낼 수 없으면 문제가 infeasible이 된다. Center of mass가 support polygon을 벗어난 경우, 미는 힘이 마찰을 넘는 경우, 대각선의 두
                발만 남았는데 center of mass가 두 발을 잇는 선 위에 있지 않은 경우이다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The model treats the robot as one rigid body in static equilibrium with point feet. It ignores joint torque limits and leg inertia.
                Minimising the squared forces is a modelling choice, and a different cost distributes the load differently.
            </p>} ko={<p>
                이 모델은 로봇을 정적 평형에 있는 강체 하나로 보고 발을 점으로 취급한다. 관절 torque 제한과 다리의 관성은 무시한다. 힘의 제곱합을
                최소화하는 것은 모델링에서의 선택이며, 비용을 바꾸면 하중의 분배도 달라진다.
            </p>}/>

            <h2>Implementation</h2>
            <T en={<p>The QP is solved by the interior-point method derived on the interior-point page.</p>}
               ko={<p>QP는 interior-point method 페이지에서 유도하는 solver로 푼다.</p>}/>
            <Source files={[{path: "python/copt/convex/forces.py", code: python}, {path: "document/src/engine/forces.ts", code: typescript}]}/>
            <References works={["boyd", "lobo", "cheetah"]}/>
        </>
    )
}

export default Problems
