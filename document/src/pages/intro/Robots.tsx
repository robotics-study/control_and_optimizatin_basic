import {Link} from "react-router-dom"
import {T, useTr} from "../../i18n"
import {Equation} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {useTo} from "../../ui/Shell"
import {Example} from "../../ui/Statement"

const Robots = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The previous sections derive controllers for a general plant. This section applies them to complete robots, whose equations of motion have many joints, contacts with the environment and limits on every motor. The controllers are QPs, and the main question is which model of the robot makes them convex, small enough and still accurate.
            </p>} ko={<p>
                앞의 대분류에서는 일반적인 plant에 대한 제어기를 유도하였다. 이 대분류에서는 이를 실제 로봇 전체에 적용한다. 로봇의 equations of motion에는 많은 관절, 환경과의 접촉, 모터마다의 한계가 포함된다. 제어기는 QP이며, 로봇의 어떤 모델을 쓰면 문제가 convex이고 충분히 작으면서도 정확한지가 핵심이다.
            </p>}/>

            <h2>{t("Contact Forces as Inputs", "입력으로서의 contact force")}</h2>
            <T en={<p>
                A robot that is not fixed to the ground moves its center of mass only through external forces. The motors act on this motion indirectly, through the contact forces they produce at the feet.
            </p>} ko={<p>
                지면에 고정되지 않은 로봇의 center of mass는 외력으로만 움직인다. 모터는 발에서 contact force를 만들어 이 움직임에 간접적으로 영향을 준다.
            </p>}/>
            <Equation x="m\,\ddot c = m g + \sum_i f_i, \qquad f_i \in \mathcal K_\mu" terms={[
                ["m", t("mass of the robot", "로봇의 질량")], ["c", t("position of the center of mass", "center of mass의 위치")], ["g", t("gravitational acceleration, a vector that points down", "gravitational acceleration. 아래를 향하는 벡터이다")], ["f_i", t("new term: force of the ground on foot i", "새로 추가된 항. 지면이 발 i에 주는 힘")],
                ["\\mathcal K_\\mu", t("friction cone with the coefficient μ", "friction coefficient가 μ인 friction cone")],
            ]}/>
            <Example title={t("largest horizontal acceleration", "수평 가속도의 최댓값")}>
                <T en={<p>
                    If the height of the center of mass is constant, the normal forces add up to mg and the horizontal force is at most μmg. The horizontal acceleration is thus limited to μg, 5.9 m/s² for μ = 0.6, independent of the mass and of the motors.
                </p>} ko={<p>
                    Center of mass의 높이가 일정하면 normal force의 합은 mg이고, 수평 방향의 힘은 최대 μmg이다. 따라서 수평 가속도는 질량이나 모터와 상관없이 μg로 제한되며, μ = 0.6이면 5.9 m/s²이다.
                </p>}/>
            </Example>

            <h2>{t("Two Models, Two Time Scales", "두 모델과 두 time scale")}</h2>
            <T en={<p>
                Both pages of this section treat the quadruped robot Go2. The first one uses the full equations of motion and optimizes a single instant. The second one uses a single rigid body and optimizes a horizon of several steps. The simulation is the same in both cases and contains all bodies of the robot.
            </p>} ko={<p>
                이 대분류의 두 페이지는 모두 quadruped robot인 Go2를 다룬다. 첫 페이지에서는 전체 equations of motion을 쓰되 한 순간만 최적화한다. 둘째 페이지에서는 로봇을 single rigid body로 보고 여러 step의 horizon을 최적화한다. 두 경우 모두 로봇의 모든 body를 포함하는 같은 simulation을 쓴다.
            </p>}/>
            <table>
                <thead><tr><th/><th>Whole-body control</th><th>Convex MPC</th></tr></thead>
                <tbody>
                    <tr><th>{t("Model", "모델")}</th><td>{t("13 bodies, 18 velocities", "body 13개, 속도 성분 18개")}</td><td>{t("one rigid body, 12 states", "강체 하나, 상태 12개")}</td></tr>
                    <tr><th>{t("Unknowns", "미지수")}</th><td>{t("accelerations and contact forces", "가속도와 contact force")}</td><td>{t("contact forces over the horizon", "horizon 전체의 contact force")}</td></tr>
                    <tr><th>{t("Horizon", "Horizon")}</th><td>{t("one instant", "한 순간")}</td><td>0.4 s</td></tr>
                    <tr><th>{t("Rate in the demos", "데모에서의 주기")}</th><td>{t("every 0.01 s", "0.01 s마다")}</td><td>{t("every 0.04 s", "0.04 s마다")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The pages assume the QP of the page about <Link to={to("/algo/convex-problems")}>convex problems</Link> and, for the second one, <Link to={to("/algo/mpc")}>MPC</Link>.
            </p>} ko={<p>
                두 페이지를 읽으려면 <Link to={to("/algo/convex-problems")}>convex problem 페이지</Link>의 QP를 알아야 하고, 둘째 페이지에는 <Link to={to("/algo/mpc")}>MPC</Link>도 필요하다.
            </p>}/>

            <PageTable section="robots" questions={{
                "whole-body-control": {en: "Which joint torques let a robot perform several tasks at once under contact and friction constraints?", ko: "접촉과 friction의 제약 아래에서 여러 task를 동시에 수행하는 관절 torque는 무엇인가?"},
                "legged-mpc": {en: "Which contact forces keep a trotting robot upright, and what does a convex formulation neglect?", ko: "Trot으로 걷는 로봇이 넘어지지 않게 하는 contact force는 무엇이며, convex 문제로 만들 때 무엇을 무시하는가?"},
            }}/>
            <References works={["legged", "cheetah"]}/>
        </>
    )
}

export default Robots
