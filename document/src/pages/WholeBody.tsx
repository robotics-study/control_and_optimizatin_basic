import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import WholeBodyLab from "../views/WholeBodyLab"
import pythonDynamics from "../../../python/copt/control/quadruped.py?raw"
import python from "../../../python/copt/control/whole_body.py?raw"
import typescriptDynamics from "../engine/quadruped.ts?raw"
import typescript from "../engine/wholeBody.ts?raw"

const DYNAMICS = "https://robotics-study.github.io/modern_robotics/chapter/8"

const WholeBody = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                A legged robot has more joints than a single task needs, and the motion of its trunk can only be influenced through the contact forces at its feet. Whole-body control determines the accelerations of all joints together with the contact forces at every sampling instant. The equations of motion, the contact conditions and the torque limits
                are linear in these unknowns, so the controller is a QP (Kuindersma et al., 2016; Wensing et al., 2024). This page derives the QP for the Unitree Go2, shows when it has a solution, and compares two ways to combine several tasks.
            </p>} ko={<p>
                다리 로봇의 관절 수는 작업 하나에 필요한 수보다 많고, 몸통의 움직임은 발의 contact force를 통해서만 바꿀 수 있다. Whole-body control은 sampling instant마다 모든 관절의 가속도와 contact force를 함께 정한다. Equations of motion, 접촉 조건, torque limit은 모두 이 미지수에 대해 선형이므로 제어기는 QP가
                된다(Kuindersma et al., 2016; Wensing et al., 2024). 이 페이지에서는 Unitree Go2에 대해 이 QP를 유도하고, 언제 해가 있는지 보이며, 여러 작업을 결합하는 두 방법을 비교한다.
            </p>}/>

            <h2>{t("Floating-Base Dynamics", "Floating-base dynamics")}</h2>
            <T en={<p>
                The trunk of a legged robot is not attached to the ground. Its pose is part of the configuration, and its six velocities are not driven by any motor. With the twelve joints of the Go2 the velocity vector has 18 components.
            </p>} ko={<p>
                다리 로봇의 몸통은 지면에 고정되어 있지 않다. 몸통의 위치와 자세도 configuration에 포함되며, 몸통의 속도 성분 여섯 개를 직접 구동하는 모터는 없다. Go2의 관절 12개를 더하면 속도 벡터의 성분은 18개이다.
            </p>}/>
            <Equation x="M(q)\,\dot v + h(q, v) = S^\top \tau + J_c(q)^\top f, \qquad S = \begin{bmatrix} 0_{12 \times 6} & I_{12} \end{bmatrix}" terms={[
                ["q", t("configuration: position and orientation of the trunk, and the joint angles", "configuration. 몸통의 위치와 자세, 관절각")],
                ["v \\in \\mathbb{R}^{18}", t("velocity of the trunk, angular velocity of the trunk, joint velocities", "몸통의 속도, 몸통의 angular velocity, 관절 속도")],
                ["M(q)", t("mass matrix, symmetric and positive definite", "mass matrix. symmetric이고 positive definite이다")],
                ["h(q, v)", t("Coriolis, centrifugal and gravity terms", "Coriolis, centrifugal, gravity 항")],
                ["S", t("new term: selection matrix of the actuated joints", "새로 추가된 항. 모터가 있는 관절을 고르는 selection matrix")],
                ["\\tau \\in \\mathbb{R}^{12}", t("joint torques", "관절 torque")],
                ["J_c(q)", t("new term: contact Jacobian, which maps v to the velocities of the feet in contact", "새로 추가된 항. contact Jacobian. v를 접촉한 발의 속도로 바꾼다")],
                ["f", t("contact forces of the ground on the feet, three components per foot", "지면이 발에 주는 contact force. 발마다 성분이 세 개이다")],
            ]}/>
            <T en={<p>
                The derivation of M and h for a chain of rigid bodies is the subject of <a href={DYNAMICS} target="_blank" rel="noopener noreferrer">chapter 8 of the Modern Robotics site</a>. The model on this page contains all 13 bodies of the Go2 with the masses and inertias of its public MuJoCo model, 15.2 kg in total. The inertia of the motor rotors
                and the friction in the joints are left out, and only the feet can touch the ground.
            </p>} ko={<p>
                강체 여러 개가 연결된 시스템에서 M과 h를 유도하는 과정은 <a href={DYNAMICS} target="_blank" rel="noopener noreferrer">Modern Robotics 사이트의 8장</a>에서 다룬다. 이 페이지의 모델은 Go2의 body 13개를 모두 포함하며, 질량과 inertia는 공개된 MuJoCo 모델의 값이다. 전체 질량은 15.2 kg이다. 모터
                rotor의 inertia와 관절 마찰은 생략했고, 지면에 닿을 수 있는 것은 발뿐이라고 가정한다.
            </p>}/>

            <h3>{t("The Rows without Torque", "Torque가 없는 여섯 식")}</h3>
            <T en={<p>
                The first six columns of S are zero, so the first six equations contain no torque. They state how the contact forces change the momentum of the whole robot.
            </p>} ko={<p>
                S의 처음 여섯 열은 0이므로 처음 여섯 식에는 torque가 없다. 이 식들은 contact force가 로봇 전체의 momentum을 어떻게 바꾸는지 나타낸다.
            </p>}/>
            <Equation x="\begin{aligned} m\,(\ddot c - g) &= \sum_i f_i \\ \dot k &= \sum_i (r_i - c) \times f_i \end{aligned}" terms={[
                ["m", t("mass of the robot", "로봇의 질량")], ["c", t("position of the center of mass", "center of mass의 위치")], ["g", t("gravitational acceleration, a vector that points down", "gravitational acceleration. 아래를 향하는 벡터이다")],
                ["k", t("new term: angular momentum of all bodies about the center of mass (centroidal angular momentum)", "새로 추가된 항. center of mass에 대한 모든 body의 angular momentum(centroidal angular momentum)")], ["r_i, \\; f_i", t("position of foot i and force on it", "발 i의 위치와 그 발에 작용하는 힘")],
            ]}/>
            <Proof>
                <T en={<p>
                    By the principle of virtual power, row j of the equation of motion balances the forces with the motion that results from a unit value of the velocity j. For j = 1, 2, 3 all bodies translate with the trunk. Internal forces and joint torques do no work in this motion, so the row equates the rate of change of the total linear momentum, minus gravity, with the sum
                    of the contact forces. For j = 4, 5, 6 the whole robot rotates rigidly about the origin p of the trunk, and the rows equate the moments about p. Subtracting <M x="(c - p) \times"/> the first equation moves the reference point to the center of mass, where gravity has no moment.
                </p>} ko={<p>
                    Virtual power 원리에 따르면 equations of motion의 j번째 행은 j번째 속도 성분만 1일 때의 운동에 대해 힘의 균형을 나타낸다. j = 1, 2, 3이면 모든 body가 몸통과 함께 평행 이동한다. 이 운동에서는 내력과 관절 torque가 일을 하지 않으므로, 이 행은 전체 linear momentum의 변화율에서 중력을 뺀 값이 contact force의 합과 같다는 식이 된다. j = 4, 5, 6이면
                    로봇 전체가 몸통의 원점 p를 중심으로 강체처럼 회전하고, 이 행들은 p에 대한 moment의 식이 된다. 여기에서 첫 식에 <M x="(c - p) \times"/>를 적용한 것을 빼면 기준점이 center of mass로 바뀌며, 이 점에 대한 중력의 moment는 0이다.
                </p>}/>
            </Proof>
            <T en={<p>
                The quantity k and its relation to the joint velocities are studied by Orin et al. (2013). The second equation limits the tasks a robot can perform at the same time, whatever its motors can deliver.
            </p>} ko={<p>
                k와 관절 속도의 관계는 Orin et al. (2013)에서 자세히 다룬다. 모터의 성능과 무관하게, 둘째 식은 로봇이 동시에 수행할 수 있는 작업을 제한한다.
            </p>}/>
            <Example title={t("sideways acceleration with a level trunk", "몸통을 수평으로 유지하는 옆 방향 가속")}>
                <T en={<p>
                    The feet of the standing Go2 are at y = ±0.142 m and its center of mass is h = 0.245 m above them. If k and the height stay constant, the resultant force passes through the center of mass and meets the ground at <M x="y = c_y - h\,\ddot c_y / 9.81"/>. This point lies between the feet, because all normal forces are nonnegative.
                    With <M x="c_y = 0"/>, the acceleration is at most 9.81 · 0.142 / 0.245 = 5.7 m/s². For the sinusoidal motion <M x="c_y = a \sin \omega t"/>, the condition is <M x="a\,(1 + \omega^2 h / 9.81) \le 0.142"/> m, and an amplitude of 5 cm is possible up to 1.37 Hz. Beyond this frequency the robot cannot follow the reference and keep the trunk level, for any friction coefficient.
                </p>} ko={<p>
                    서 있는 Go2의 발은 y = ±0.142 m에 있고, center of mass는 발보다 h = 0.245 m 높다. k와 높이가 일정하면 합력은 center of mass를 지나며, 지면과 만나는 점은 <M x="y = c_y - h\,\ddot c_y / 9.81"/>이다. Normal force는 모두 0 이상이므로 이 점은 두 발 사이에 있어야 한다. <M x="c_y = 0"/>일 때 가속도는 최대 9.81 · 0.142 / 0.245 = 5.7 m/s²이다.{" "}
                    <M x="c_y = a \sin \omega t"/>로 움직일 때의 조건은 <M x="a\,(1 + \omega^2 h / 9.81) \le 0.142"/> m이며, 진폭이 5 cm이면 1.37 Hz까지 가능하다. 주파수가 이보다 높으면 friction coefficient와 상관없이 reference를 따라가면서 몸통을 수평으로 유지할 수 없다.
                </p>}/>
            </Example>

            <h2>{t("Constraints of the QP", "QP의 제약")}</h2>
            <T en={<p>
                A foot in contact does not move. Differentiating <M x="J_c v = 0"/> once in time gives a condition on the acceleration.
            </p>} ko={<p>
                접촉한 발은 움직이지 않는다. <M x="J_c v = 0"/>을 시간으로 한 번 미분하면 가속도에 대한 조건이 된다.
            </p>}/>
            <Equation x="J_c\,\dot v = -\dot J_c\,v - k_d\,J_c\,v" terms={[
                ["\\dot J_c\\,v", t("acceleration of the feet at zero joint and trunk acceleration", "관절과 몸통의 가속도가 0일 때 발의 가속도")], ["k_d", t("new term: gain that removes a remaining velocity of the foot, 20 s⁻¹", "새로 추가된 항. 발에 남은 속도를 없애는 gain, 20 s⁻¹")],
                ["J_c, \\; v, \\; \\dot v", t("contact Jacobian, velocity and acceleration", "contact Jacobian, 속도, 가속도")],
            ]}/>
            <T en={<p>
                Each contact force lies in the friction cone. As on the page about <Link to={to("/algo/convex-problems")}>convex problems</Link>, the cone is replaced by the inscribed pyramid <M x="|f_x|, |f_y| \le \mu f_z / \sqrt 2"/>, which also implies <M x="f_z \ge 0"/>. The torque limits of the Go2 are 24 N m at the hip and thigh joints and 45.4 N m at the calf joints.
            </p>} ko={<p>
                각 발의 contact force는 friction cone 안에 있어야 한다. <Link to={to("/algo/convex-problems")}>Convex problem 페이지</Link>에서와 같이 cone을 이에 내접하는 pyramid <M x="|f_x|, |f_y| \le \mu f_z / \sqrt 2"/>로 바꾼다. 이 조건에는 <M x="f_z \ge 0"/>도 포함된다. Go2의 torque limit은 hip과 thigh 관절이 24 N m, calf 관절이 45.4 N m이다.
            </p>}/>

            <h3>{t("Elimination of the Torques", "Torque의 소거")}</h3>
            <T en={<p>
                Split the equations of motion into the first six rows, with the index b, and the last twelve rows, with the index j. The last twelve define the torques for given accelerations and forces.
            </p>} ko={<p>
                Equations of motion을 첨자 b로 표시하는 처음 여섯 행과 첨자 j로 표시하는 나머지 열두 행으로 나눈다. 가속도와 힘이 정해지면 뒤의 열두 행에서 torque가 정해진다.
            </p>}/>
            <Equation x="\begin{aligned} \tau &= M_j\,\dot v + h_j - J_{c,j}^\top f, \\ |\tau| \le \tau_{\max} \;&\Leftrightarrow\; -\tau_{\max} - h_j \le M_j\,\dot v - J_{c,j}^\top f \le \tau_{\max} - h_j \end{aligned}" terms={[
                ["M_j, \\; h_j", t("last twelve rows of M and h", "M과 h의 마지막 열두 행")], ["J_{c,j}", t("last twelve columns of the contact Jacobian", "contact Jacobian의 마지막 열두 열")], ["\\tau_{\\max}", t("torque limits, compared componentwise", "torque limit. 성분별로 비교한다")],
                ["\\dot v, \\; f, \\; \\tau", t("acceleration, contact forces and joint torques", "가속도, contact force, 관절 torque")],
            ]}/>
            <T en={<p>
                The torques therefore need not be variables. With four feet in contact, this reduces the QP from 42 variables and 30 equations to 30 variables and 18 equations. Both programs have the same solution, which was checked numerically at random states.
            </p>} ko={<p>
                따라서 torque를 변수로 둘 필요가 없다. 네 발이 모두 접촉한 경우 QP의 크기가 변수 42개, 등식 30개에서 변수 30개, 등식 18개로 줄어든다. 두 QP의 해는 같으며, 임의로 고른 상태에서 이를 수치로 확인하였다.
            </p>}/>

            <h2>{t("Tasks", "Task")}</h2>
            <T en={<p>
                A task prescribes the acceleration of some function of the configuration, for example the center of mass, the orientation of the trunk or the position of a foot. The second derivative of such a function is affine in the acceleration. A PD law supplies the desired value, as for the linearized output on the page about <Link to={to("/algo/feedback-linearization")}>feedback linearization</Link>.
            </p>} ko={<p>
                Task는 center of mass, 몸통의 자세, 발의 위치처럼 configuration의 함수로 나타낸 양의 가속도를 정한다. 이런 함수의 2차 미분은 가속도에 대해 affine이다. 목표 가속도는 <Link to={to("/algo/feedback-linearization")}>feedback linearization 페이지</Link>에서 선형화한 출력에 사용한 것과 같은 PD law로 정한다.
            </p>}/>
            <Equation x="\begin{aligned} \ddot y_i &= A_i\,\dot v + \dot A_i\,v, \\ b_i &= \ddot y_i^{\text{ref}} - k_p\,(y_i - y_i^{\text{ref}}) - k_d\,(\dot y_i - \dot y_i^{\text{ref}}) - \dot A_i\,v, \\ e_i(\dot v) &= \tfrac12\,\lVert A_i\,\dot v - b_i \rVert^2 \end{aligned}" terms={[
                ["y_i", t("new term: controlled quantity of task i", "새로 추가된 항. i번째 task가 제어하는 양")], ["A_i", t("Jacobian of the task", "task의 Jacobian")], ["y_i^{\\text{ref}}", t("reference", "reference")], ["b_i", t("wanted value of the part that depends on the acceleration", "가속도에 의존하는 부분의 목표값")],
                ["k_p, \\; k_d", t("feedback gains, 100 s⁻² and 20 s⁻¹ for every task", "feedback gain. 모든 task에서 100 s⁻²와 20 s⁻¹")], ["e_i", t("new term: error of task i", "새로 추가된 항. i번째 task의 오차")],
            ]}/>
            <T en={<p>
                The controller of the demo has four tasks: the position of the center of mass, the orientation of the trunk, the position of a lifted foot, and a posture task that pulls all joints towards the standing pose. The posture task determines the motion that the other tasks leave open.
            </p>} ko={<p>
                데모의 제어기에는 task가 네 개 있다. Center of mass의 위치, 몸통의 자세, 들어 올린 발의 위치, 그리고 모든 관절을 서 있는 자세로 되돌리는 posture task이다. Posture task는 다른 task가 정하지 않은 움직임을 정한다.
            </p>}/>

            <h2>{t("Whole-Body QP with Weights", "가중합을 쓰는 whole-body QP")}</h2>
            <Equation x="\begin{aligned} \min_{\dot v,\, f} \quad & \sum_i w_i\, e_i(\dot v) + \tfrac{\varepsilon}{2} \left( \lVert \dot v \rVert^2 + \lVert f \rVert^2 \right) \\ \text{s.t.} \quad & M_b\,\dot v + h_b = J_{c,b}^\top f, \qquad J_c\,\dot v = -\dot J_c\,v - k_d\,J_c\,v, \\ & F f_i \le 0 \;\; \text{for every foot in contact}, \\ & -\tau_{\max} - h_j \le M_j\,\dot v - J_{c,j}^\top f \le \tau_{\max} - h_j \end{aligned}" terms={[
                ["w_i", t("new term: weight of task i", "새로 추가된 항. i번째 task의 가중치")], ["\\varepsilon", t("new term: small weight, 10⁻⁵, which makes the solution unique", "새로 추가된 항. 해를 유일하게 만드는 작은 가중치, 10⁻⁵")],
                ["M_b, \\; h_b, \\; J_{c,b}^\\top", t("first six rows of M, h and of the transposed contact Jacobian", "M, h, transpose한 contact Jacobian의 처음 여섯 행")], ["F", t("rows of the friction pyramid", "friction pyramid를 나타내는 행렬")],
                ["e_i, \\; J_c, \\; k_d", t("task error, contact Jacobian and damping gain", "task의 오차, contact Jacobian, damping gain")], ["M_j, \\; h_j, \\; J_{c,j}, \\; \\tau_{\\max}", t("rows of the joints and torque limits", "관절에 해당하는 행과 torque limit")],
            ]}/>
            <T en={<p>
                The matrices change at every sampling instant, but the program looks only one instant ahead. The torques follow from the solution and are applied to the robot.
            </p>} ko={<p>
                행렬은 sampling instant마다 바뀌지만, 이 QP는 현재 순간만 고려한다. 해에서 구한 torque를 로봇에 적용한다.
            </p>}/>

            <h3>Feasibility</h3>
            <Theorem title={t("feasibility without torque limits", "torque limit이 없을 때의 feasibility")}>
                <T en={<p>
                    If the matrix that stacks <M x="M_b"/> on <M x="J_c"/> has full row rank, the whole-body QP without torque limits has a feasible point in every state and for every choice of the tasks.
                </p>} ko={<p>
                    <M x="M_b"/> 아래에 <M x="J_c"/>를 쌓은 행렬이 full row rank이면, torque limit이 없는 whole-body QP에는 상태와 task에 상관없이 feasible point가 있다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Take f = 0, which lies in the pyramid. The remaining conditions are <M x="M_b \dot v = -h_b"/> and <M x="J_c \dot v = -\dot J_c v - k_d J_c v"/>. They are solvable for every right-hand side because the stacked matrix has full row rank. Tasks appear only in the objective and cannot remove this point.
                </p>} ko={<p>
                    f = 0으로 둔다. 이 점은 pyramid 안에 있다. 남은 조건은 <M x="M_b \dot v = -h_b"/>와 <M x="J_c \dot v = -\dot J_c v - k_d J_c v"/>이며, 쌓은 행렬이 full row rank이므로 우변과 상관없이 해가 있다. Task는 목적함수에만 나타나므로 이 점을 없애지 못한다.
                </p>}/>
            </Proof>
            <T en={<p>
                The feasible point of the proof is a robot that falls freely while its joints keep the feet in place. A feasible QP therefore does not mean that the robot can balance. When balance is lost, the errors of the tasks grow and no solver reports a failure. For the standing Go2 with four feet in contact, the stacked matrix is square with a condition number of about 670. It becomes singular when a leg is fully stretched.
                With torque limits the program can be infeasible. In the tests this occurs for a trunk that rotates at 40 rad/s, and removing the limits restores feasibility.
            </p>} ko={<p>
                증명에 쓴 feasible point는 관절을 움직여 발을 제자리에 둔 채 자유 낙하하는 로봇에 해당한다. 따라서 QP가 feasible하다고 해서 로봇이 균형을 잡을 수 있는 것은 아니다. 균형을 잃으면 task의 오차가 커질 뿐이며, solver는 실패를 보고하지 않는다. 네 발로 서 있는 Go2에서 쌓은 행렬은 정사각행렬이고 condition number는 약 670이다. 다리가 완전히 펴지면
                이 행렬은 singular가 된다. Torque limit이 있으면 QP가 infeasible할 수 있다. 테스트에서는 몸통이 40 rad/s로 회전하는 상태에서 infeasible하였고, limit을 없애면 다시 feasible하였다.
            </p>}/>

            <h2>{t("Weighted Sum and Strict Hierarchy", "Weighted sum과 strict hierarchy")}</h2>
            <T en={<p>
                Two tasks conflict if no feasible point minimizes both errors. A weighted sum then returns a compromise. Hierarchical quadratic programming (Escande et al., 2014) instead minimizes the errors one after another, and no task may increase the error of a task with a higher priority.
            </p>} ko={<p>
                두 task의 오차를 동시에 최소화하는 feasible point가 없으면 두 task는 충돌한다. 이때 weighted sum의 해는 두 task를 절충한 점이다. Hierarchical quadratic programming(Escande et al., 2014)에서는 오차를 순서대로 최소화하며, 어떤 task도 우선순위가 더 높은 task의 오차를 키울 수 없다.
            </p>}/>
            <Definition title="lexicographic optimum">
                <T en={<p>
                    Let Ω be the feasible set and <M x="\Omega_1"/> the set of the minimizers of <M x="e_1"/> over Ω. A minimizer <M x="x_h"/> of <M x="e_2"/> over <M x="\Omega_1"/> is a lexicographic optimum of <M x="(e_1, e_2)"/>. Further tasks are added in the same way.
                </p>} ko={<p>
                    Ω를 feasible set, <M x="\Omega_1"/>을 Ω에서 <M x="e_1"/>을 최소화하는 점의 집합이라고 하자. <M x="\Omega_1"/>에서 <M x="e_2"/>를 최소화하는 점 <M x="x_h"/>를 <M x="(e_1, e_2)"/>의 lexicographic optimum이라고 한다. 셋째 이후의 task도 같은 방식으로 더한다.
                </p>}/>
            </Definition>
            <Theorem title={t("weights and priorities", "가중치와 우선순위")}>
                <T en={<p>
                    Let Ω be closed and convex, <M x="e_1"/> convex and <M x="e_2"/> strongly convex, both continuous. Let <M x="x_w"/> minimize <M x="w\,e_1 + e_2"/> over Ω with w &gt; 0. Then the inequality below holds, and <M x="x_w \to x_h"/> as w → ∞.
                </p>} ko={<p>
                    Ω가 closed convex set이고, <M x="e_1"/>은 convex, <M x="e_2"/>는 strongly convex이며 둘 다 연속이라고 하자. w &gt; 0일 때 Ω에서 <M x="w\,e_1 + e_2"/>를 최소화하는 점을 <M x="x_w"/>라고 하면 다음 부등식이 성립하고, w → ∞이면 <M x="x_w \to x_h"/>이다.
                </p>}/>
                <Equation x="0 \le e_1(x_w) - e_1(x_h) \le \frac{e_2(x_h) - e_2(x_w)}{w}" terms={[
                    ["x_w", t("solution of the weighted sum", "weighted sum의 해")], ["x_h", "lexicographic optimum"], ["w", t("weight of the first task relative to the second", "둘째 task에 대한 첫째 task의 상대적인 가중치")], ["e_1, \\; e_2", t("errors of the first and the second task", "첫째 task와 둘째 task의 오차")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The left inequality holds because <M x="x_h"/> minimizes <M x="e_1"/> over Ω. Since <M x="x_w"/> minimizes the weighted sum, <M x="w\,e_1(x_w) + e_2(x_w) \le w\,e_1(x_h) + e_2(x_h)"/>, which is the right inequality. Together they give <M x="e_2(x_w) \le e_2(x_h)"/>. The points <M x="x_w"/> thus lie in a sublevel set of a strongly convex function, which is
                    bounded. Let <M x="\bar x"/> be the limit of a convergent subsequence for w → ∞. It lies in Ω, <M x="e_1(\bar x) = e_1(x_h)"/> by the inequality, and <M x="e_2(\bar x) \le e_2(x_h)"/>. Hence <M x="\bar x"/> minimizes <M x="e_2"/> over <M x="\Omega_1"/>. This minimizer is unique, so every subsequence has the limit <M x="x_h"/>.
                </p>} ko={<p>
                    <M x="x_h"/>가 Ω에서 <M x="e_1"/>을 최소화하므로 왼쪽 부등식이 성립한다. <M x="x_w"/>는 weighted sum을 최소화하므로 <M x="w\,e_1(x_w) + e_2(x_w) \le w\,e_1(x_h) + e_2(x_h)"/>이고, 이를 정리하면 오른쪽 부등식이 된다. 두 부등식에서 <M x="e_2(x_w) \le e_2(x_h)"/>이다. 따라서 모든 <M x="x_w"/>는 strongly convex function의
                    sublevel set에 있고, 이 집합은 유계이다. w → ∞일 때 수렴하는 부분수열의 극한을 <M x="\bar x"/>라고 하자. <M x="\bar x"/>는 Ω에 있고, 부등식에 따라 <M x="e_1(\bar x) = e_1(x_h)"/>이며, <M x="e_2(\bar x) \le e_2(x_h)"/>이다. 즉 <M x="\bar x"/>는 <M x="\Omega_1"/>에서 <M x="e_2"/>를 최소화한다. 이런 점은 하나뿐이므로 모든 수렴하는 부분수열의
                    극한은 <M x="x_h"/>이다.
                </p>}/>
            </Proof>
            <Example title={t("a finite weight can be inexact or exact", "유한한 가중치가 정확하지 않은 경우와 정확한 경우")}>
                <T en={<p>
                    Let <M x="e_1 = \tfrac12 x^2"/> and <M x="e_2 = \tfrac12 (x - 1)^2"/> without constraints. The lexicographic optimum is <M x="x_h = 0"/>, but the weighted sum gives <M x="x_w = 1/(1 + w)"/>, which differs from 0 for every finite w. The weight 100 leaves an error of 0.0099. Now let <M x="e_1 = \tfrac12 (x + 1)^2"/> with the constraint 0 ≤ x ≤ 1. Again <M x="x_h = 0"/>, and the
                    weighted sum gives (1 − w)/(1 + w) for w &lt; 1 and exactly 0 for w ≥ 1. The constraint x ≥ 0 has a positive multiplier there and holds the solution at the boundary.
                </p>} ko={<p>
                    제약 없이 <M x="e_1 = \tfrac12 x^2"/>, <M x="e_2 = \tfrac12 (x - 1)^2"/>이라고 하자. Lexicographic optimum은 <M x="x_h = 0"/>이지만 weighted sum의 해는 <M x="x_w = 1/(1 + w)"/>이므로, w가 유한하면 0이 되지 않는다. w = 100이면 오차가 0.0099이다. 이번에는 <M x="e_1 = \tfrac12 (x + 1)^2"/>이고 제약이 0 ≤ x ≤ 1이라고 하자.
                    여전히 <M x="x_h = 0"/>이고, weighted sum의 해는 w &lt; 1이면 (1 − w)/(1 + w), w ≥ 1이면 정확히 0이다. 이때는 제약 x ≥ 0의 multiplier가 양수여서 해가 경계에 머문다.
                </p>}/>
            </Example>
            <T en={<p>
                The table shows the same effect for the Go2. The robot stands at rest, and the first task asks for a sideways acceleration of the center of mass, the second for zero angular acceleration of the trunk. An acceleration of 3 m/s² is compatible with a level trunk, and 8 m/s² exceeds the bound of 5.7 m/s² from the example above.
            </p>} ko={<p>
                다음 표에서 Go2에서도 같은 현상을 확인할 수 있다. 정지해 있는 로봇에 대해 첫째 task는 center of mass의 옆 방향 가속도를, 둘째 task는 몸통의 angular acceleration 0을 요구한다. 3 m/s²는 몸통을 수평으로 둔 채 낼 수 있지만, 8 m/s²는 앞의 예제에서 구한 한계 5.7 m/s²를 넘는다.
            </p>}/>
            <table>
                <caption>{t("Table 1. One QP at the standing pose, μ = 1, w is the weight of the center of mass relative to the orientation. Accelerations of the center of mass and roll accelerations of the trunk.",
                    "표 1. 서 있는 자세에서 푼 QP 하나의 결과. μ = 1이고, w는 orientation에 대한 center of mass의 상대적인 가중치이다. Center of mass의 가속도와 몸통의 roll 가속도를 적었다.")}</caption>
                <thead><tr><th>w</th><th>{t("3 m/s² wanted", "목표 3 m/s²")}</th><th>{t("8 m/s² wanted", "목표 8 m/s²")}</th><th>{t("roll at 8 m/s² wanted", "목표 8 m/s²일 때의 roll 가속도")}</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>2.972</td><td>5.764</td><td>0.02 rad/s²</td></tr>
                    <tr><th>10²</th><td>3.000</td><td>5.825</td><td>2.9 rad/s²</td></tr>
                    <tr><th>10⁴</th><td>3.000</td><td>7.104</td><td>116 rad/s²</td></tr>
                    <tr><th>10⁵</th><td>3.000</td><td>7.283</td><td>128.8 rad/s²</td></tr>
                    <tr><th>{t("hierarchy", "hierarchy")}</th><td>3.000</td><td>7.291</td><td>128.9 rad/s²</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In the conflict, the weight has to reach 10⁵ before the solution is close to that of the hierarchy. The hierarchy in turn accepts a roll acceleration of 129 rad/s² for a gain of 1.5 m/s² in the first task. Strict priority is thus not an advantage in itself. Bouyarmane and Kheddar (2018) analyze how the weights have to be chosen to approach a hierarchy.
            </p>} ko={<p>
                충돌이 있으면 가중치가 10⁵은 되어야 hierarchy의 해에 가까워진다. 한편 hierarchy는 첫째 task의 가속도를 1.5 m/s² 높이려고 129 rad/s²의 roll 가속도를 허용한다. 따라서 엄격한 우선순위가 그 자체로 장점인 것은 아니다. 가중치를 어떻게 골라야 hierarchy에 가까워지는지는 Bouyarmane and Kheddar (2018)에서 분석한다.
            </p>}/>

            <h3>{t("Numerical Solution of the Hierarchy", "Hierarchy의 수치 계산")}</h3>
            <T en={<>
                <p>
                    Level i + 1 must stay in the optimal set of level i. For a convex QP with the solution x* this set consists of the feasible points with <M x="A_i x = A_i x^\star"/> at which every inequality with a positive multiplier stays active. The implementation adds both as equations. Adding only the first condition is also correct, but the feasible set of the next level then
                    has no interior, because some inequalities can hold only with equality. The <Link to={to("/algo/interior-point")}>interior-point method</Link> needs strictly feasible points and fails on such programs.
                </p>
                <p>
                    Large weights are a numerical alternative with a known drawback. The condition number of the Hessian grows in proportion to the largest weight (Van Loan, 1985, for least squares with equality constraints). Accelerations of the order of 10 and forces of the order of 30 are scaled to size one before the program is solved, and each constraint is divided by its norm.
                </p>
            </>} ko={<>
                <p>
                    i + 1번째 단계의 해는 i번째 단계의 optimal set 안에 있어야 한다. 해가 x*인 convex QP에서 이 집합은 <M x="A_i x = A_i x^\star"/>이고 multiplier가 양수인 부등식이 모두 active인 feasible point로 이루어진다. 구현에서는 두 조건을 모두 등식으로 추가한다. 첫 조건만 추가해도 이론적으로는 옳지만, 일부 부등식이 등호로만 성립하게 되어 다음 단계의 feasible
                    set에 내부가 없어진다. <Link to={to("/algo/interior-point")}>Interior-point method</Link>에는 strictly feasible point가 필요하므로 이런 QP는 풀지 못한다.
                </p>
                <p>
                    큰 가중치로 hierarchy를 근사할 수도 있지만, Hessian의 condition number가 가장 큰 가중치에 비례하여 커진다(등식 제약이 있는 least squares에 대해서는 Van Loan, 1985). 구현에서는 QP를 풀기 전에 크기가 10 정도인 가속도와 30 정도인 힘을 1 정도로 scaling하고, 제약마다 그 norm으로 나눈다.
                </p>
            </>}/>

            <Algorithm code={`def whole_body_step(state):
    M, h, J, drift = dynamics(state)                      # 1
    stance = feet_in_contact(time)
    tasks = [center_of_mass, orientation, swing, posture] # 2
    G, h_in, A, b = constraints(M, h, J, drift, stance)   # 3
    if weighted:
        dv, f = qp(sum(w[i] * e[i]), G, h_in, A, b)         # 4
    else:
        for task in tasks:                                # 5
            dv, f, z = qp(e_task, G, h_in, A, b)
            A, b = append(A, b, task.A @ dv, active(z))
    return M[6:] @ dv + h[6:] - J[:, 6:].T @ f            # 6`} steps={[
                {en: <>Mass matrix, bias terms and contact Jacobian of the measured state.</>, ko: <>측정한 상태에서 mass matrix, h, contact Jacobian을 계산한다.</>},
                {en: <>The PD laws give the wanted accelerations b<sub>i</sub>.</>, ko: <>PD law로 목표 가속도 b<sub>i</sub>를 구한다.</>},
                {en: <>First six equations of motion, contact conditions, friction pyramids and torque limits.</>, ko: <>Equations of motion의 처음 여섯 식, 접촉 조건, friction pyramid, torque limit이다.</>},
                {en: <>One QP with 30 variables for four feet in contact.</>, ko: <>네 발이 접촉한 경우 변수가 30개인 QP 하나를 푼다.</>},
                {en: <>One QP per level. The value of the task and its active constraints are fixed for the later levels.</>, ko: <>단계마다 QP를 하나씩 푼다. 그 task의 값과 active constraint를 이후 단계에서 고정한다.</>},
                {en: <>The last twelve equations of motion give the torques.</>, ko: <>Equations of motion의 마지막 열두 식으로 torque를 계산한다.</>},
            ]}/>

            <h2>Demo</h2>
            <T en={<p>
                The controller runs in a loop with a simulation of the full model. In the first motion the center of mass follows a sinusoidal reference sideways. In the second, it is shifted away from the front left foot within 0.8 s, and this foot is then raised by 8 cm. The simulation computes the contact forces from the convex time-stepping scheme of Anitescu (2006) with a step of 2.5 ms. In
                this scheme a sliding foot can separate slightly from the ground, which does not occur in reality.
            </p>} ko={<p>
                전체 모델의 simulation과 제어기를 closed loop로 실행한다. 첫째 움직임에서는 center of mass가 옆 방향의 사인파 reference를 따라간다. 둘째 움직임에서는 0.8 s 동안 center of mass를 앞왼발의 반대쪽으로 옮긴 뒤 그 발을 8 cm 든다. Simulation의 contact force는 Anitescu (2006)의 convex time-stepping scheme으로 2.5 ms마다 계산한다. 이 방법에서는
                미끄러지는 발이 지면에서 조금 뜰 수 있는데, 이는 실제로 일어나지 않는 현상이다.
            </p>}/>
            <DemoBoundary><WholeBodyLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 2. Sideways motion of the center of mass, amplitude 5 cm, 3 s, QP every 0.01 s. Error: largest distance between the center of mass and its reference. Tilt: largest angle between the vertical axis of the trunk and the vertical.",
                    "표 2. Center of mass의 옆 방향 움직임. 진폭 5 cm, 3 s, 0.01 s마다 QP를 푼다. 오차는 center of mass와 reference 사이 거리의 최댓값, 기울기는 몸통의 수직축과 연직선이 이루는 각의 최댓값이다.")}</caption>
                <thead><tr><th>{t("Controller", "제어기")}</th><th>1 Hz, μ = 0.6</th><th>1.5 Hz, μ = 1</th><th>2 Hz, μ = 1</th></tr></thead>
                <tbody>
                    <tr><th>{t("weights, center of mass 10 : 1", "가중치, center of mass 10 : 1")}</th><td>3.9 mm, 0.4°</td><td>5.9 mm, 0.3°</td><td>53 mm, 0.5°</td></tr>
                    <tr><th>{t("weights, center of mass 1000 : 1", "가중치, center of mass 1000 : 1")}</th><td>0.7 mm, 0.4°</td><td>11.0 mm, 8.3°</td><td>53 mm, 41°</td></tr>
                    <tr><th>{t("weights, orientation 10 : 1", "가중치, orientation 10 : 1")}</th><td>23.8 mm, 0.1°</td><td>23.5 mm, 0.1°</td><td>23.5 mm, 0.0°</td></tr>
                    <tr><th>{t("hierarchy, center of mass first", "hierarchy, center of mass 우선")}</th><td>0.7 mm, 0.1°</td><td>1.7 mm, 42°</td><td>{t("falls at 0.43 s", "0.43 s에 넘어짐")}</td></tr>
                    <tr><th>{t("hierarchy, orientation first", "hierarchy, orientation 우선")}</th><td>0.7 mm, 0.1°</td><td>13.6 mm, 0.0°</td><td>78 mm, 0.1°</td></tr>
                </tbody>
            </table>
            <T en={<>
                <p>
                    At 1 Hz the tasks do not conflict, in agreement with the bound of 1.37 Hz, and the order of the hierarchy has no effect. Above the bound, the hierarchy sacrifices the second task completely. With the center of mass first, the trunk tilts by 42° at 1.5 Hz, and the robot falls at 2 Hz. The weights 10 : 1 keep both errors small at 1.5 Hz.
                </p>
                <p>
                    The weighted sum has a different weakness. With the orientation weighted 10 : 1, the center of mass lags by 24 mm even at 1 Hz, where no conflict exists. The error results from the posture task, whose weight 0.01 on twelve joints is not negligible compared with the weight 1 of the center of mass. A hierarchy excludes such an influence of lower levels.
                </p>
            </>} ko={<>
                <p>
                    1 Hz에서는 두 task가 충돌하지 않는다. 이는 앞에서 구한 한계 1.37 Hz와 일치하며, hierarchy의 순서를 바꾸어도 결과가 같다. 한계를 넘으면 hierarchy는 둘째 task를 완전히 포기한다. Center of mass를 우선하면 1.5 Hz에서 몸통이 42° 기울고, 2 Hz에서는 로봇이 넘어진다. 가중치 10 : 1은 1.5 Hz에서 두 오차를 모두 작게 유지한다.
                </p>
                <p>
                    Weighted sum에는 다른 약점이 있다. Orientation의 가중치를 10 : 1로 두면 충돌이 없는 1 Hz에서도 center of mass의 오차가 24 mm이다. 원인은 posture task이다. 관절 12개에 대한 가중치 0.01이 center of mass의 가중치 1에 비해 무시할 만큼 작지 않기 때문이다. Hierarchy에서는 낮은 단계가 이런 영향을 주지 못한다.
                </p>
            </>}/>
            <table>
                <caption>{t("Table 3. Lifting the front left foot, center of mass first, w = 10, μ = 0.6, 2.4 s. Shift: distance by which the center of mass is moved towards the rear right foot. The last two columns give the final height of the foot, for which 80 mm is wanted.",
                    "표 3. 앞왼발 들기. Center of mass 우선, w = 10, μ = 0.6, 2.4 s. 이동은 center of mass를 뒤오른발 쪽으로 옮긴 거리이다. 오른쪽 두 열은 발의 마지막 높이이며, 목표는 80 mm이다.")}</caption>
                <thead><tr><th>{t("Shift", "이동")}</th><th>{t("Weighted sum", "Weighted sum")}</th><th>{t("Hierarchy", "Hierarchy")}</th></tr></thead>
                <tbody>
                    <tr><th>−2 cm</th><td>{t("falls at 1.36 s", "1.36 s에 넘어짐")}</td><td>{t("falls at 2.36 s", "2.36 s에 넘어짐")}</td></tr>
                    <tr><th>−1 cm</th><td>{t("falls at 1.48 s", "1.48 s에 넘어짐")}</td><td>{t("falls at 1.96 s", "1.96 s에 넘어짐")}</td></tr>
                    <tr><th>0 cm</th><td>60 mm</td><td>80 mm</td></tr>
                    <tr><th>3 cm</th><td>64 mm</td><td>80 mm</td></tr>
                    <tr><th>12 cm</th><td>75 mm</td><td>80 mm</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In the standing pose the center of mass is 0.5 mm away from the line through the front right and rear left feet. A shift to the wrong side places it outside the support polygon of the three remaining feet, and no contact force can then balance the moment of gravity. Every program of the weighted controller nevertheless has a solution until the robot has fallen, as the theorem on feasibility
                predicts. The weighted sum raises the foot by less than wanted, again because of the posture task.
            </p>} ko={<p>
                서 있는 자세에서 center of mass는 앞오른발과 뒤왼발을 잇는 직선에서 0.5 mm 떨어져 있다. 반대쪽으로 옮기면 center of mass가 나머지 세 발의 support polygon 밖에 놓이고, 어떤 contact force로도 중력의 moment와 균형을 이룰 수 없다. 그래도 weighted sum을 쓰는 제어기의 QP에는 로봇이 넘어질 때까지 항상 해가 있었으며, 이는 feasibility 정리와 일치한다. Weighted
                sum에서 발이 목표보다 낮은 것도 posture task 때문이다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li>The program considers a single instant. It does not anticipate that a foot will leave the ground or that the center of mass will reach the edge of the support polygon. The page on <Link to={to("/algo/legged-mpc")}>convex MPC for legged robots</Link> adds a prediction.</li>
                <li>The contact state is prescribed. A foot that slips or lands early violates the assumption <M x="J_c v = 0"/>, and the program has no information about it.</li>
                <li>The torques rely on the model. An error of the masses acts like the errors analyzed on the page about <Link to={to("/algo/feedback-linearization")}>feedback linearization</Link>, because the method cancels h in the same way.</li>
                <li>A hierarchy solves one program per level at every sampling instant. With the three levels of the sideways motion, the simulation of the demo took about 2.5 times as long as with the weighted sum. Its solution can also change abruptly when a constraint becomes active in a high level. In the runs of table 2 with 1.5 Hz and μ = 0.6, the solver failed on one of 300 instants for each order of the tasks, although the weighted program had a solution in the same state. The controller then keeps the last torques.</li>
                <li>All states are assumed to be known. On a robot, the velocity of the trunk has to be estimated.</li>
            </ul>} ko={<ul>
                <li>이 QP는 한 순간만 고려한다. 발이 곧 지면에서 떨어진다는 것이나 center of mass가 support polygon의 경계에 다가간다는 것을 미리 반영하지 못한다. <Link to={to("/algo/legged-mpc")}>다리 로봇의 convex MPC 페이지</Link>에서 예측을 추가한다.</li>
                <li>접촉 상태는 미리 정해져 있다. 발이 미끄러지거나 예정보다 일찍 닿으면 <M x="J_c v = 0"/>이라는 가정이 깨지지만, QP에는 이 정보가 없다.</li>
                <li>Torque는 모델에 의존한다. 이 방법도 h를 상쇄하므로, 질량의 오차가 주는 영향은 <Link to={to("/algo/feedback-linearization")}>feedback linearization 페이지</Link>에서 분석한 것과 같다.</li>
                <li>Hierarchy에서는 sampling instant마다 단계의 수만큼 QP를 푼다. 단계가 세 개인 옆 방향 움직임에서는 데모의 simulation을 계산하는 시간이 weighted sum의 약 2.5배였다. 높은 단계에서 새로운 제약이 active가 되면 해가 갑자기 바뀔 수도 있다. 표 2와 같은 조건에서 1.5 Hz, μ = 0.6으로 실행하면 두 순서 모두 300번 가운데 한 번 solver가 실패하였다. 같은 상태에서 weighted sum의 QP에는 해가 있었다. 이때 제어기는 직전의 torque를 유지한다.</li>
                <li>모든 상태를 안다고 가정한다. 실제 로봇에서는 몸통의 속도를 추정해야 한다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <T en={<p>
                The dynamics were compared with MuJoCo at 20 random states with rotor inertia and joint friction set to zero. The largest difference was 2 · 10⁻⁷ in M and 3 · 10⁻⁶ in h. The tests also check the conservation of energy and angular momentum in free flight, the power balance with torques and contact forces, and the momentum balance of the first six equations.
            </p>} ko={<p>
                구현한 dynamics를 임의로 고른 상태 20개에서 MuJoCo와 비교하였다. MuJoCo 모델에서는 rotor의 inertia와 관절 마찰을 0으로 두었다. 차이의 최댓값은 M에서 2 · 10⁻⁷, h에서 3 · 10⁻⁶이었다. 테스트에서는 자유 비행에서 energy와 angular momentum이 보존되는지, torque와 contact force가 하는 일률이 energy의 변화율과 같은지, 처음 여섯 식이 momentum의 균형과 일치하는지도 확인한다.
            </p>}/>
            <Source files={[
                {path: "python/copt/control/whole_body.py", code: python}, {path: "python/copt/control/quadruped.py", code: pythonDynamics},
                {path: "document/src/engine/wholeBody.ts", code: typescript}, {path: "document/src/engine/quadruped.ts", code: typescriptDynamics},
            ]}/>
            <References works={["atlas", "hierarchical", "legged", "centroidal", "weightprioritized", "weighting", "anitescu", "featherstone"]}/>
        </>
    )
}

export default WholeBody
