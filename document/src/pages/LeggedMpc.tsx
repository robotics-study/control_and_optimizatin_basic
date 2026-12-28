import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import TrotLab from "../views/TrotLab"
import python from "../../../python/copt/control/trot.py?raw"
import typescript from "../engine/trot.ts?raw"

const POLICY = "https://robotics-study.github.io/reinforce_learning_basic/algo/go2_walk"

const LeggedMpc = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                In a trot, a quadruped robot stands on two diagonal feet at a time. It is not in static equilibrium and has to plan its contact forces over several steps. Di Carlo et al. (2018) reduce the robot to a single rigid body whose dynamics are linear in the contact forces. The model predictive controller for this model is a convex QP. This page derives the QP, applies
                it to the full model of the Go2 from the page on <Link to={to("/algo/whole-body-control")}>whole-body control</Link>, and measures where its simplifications fail.
            </p>} ko={<p>
                Trot으로 걷는 quadruped robot은 한 번에 대각선 위의 두 발로만 지면을 딛는다. 이때 로봇은 정적 평형 상태가 아니므로 contact force를 여러 step에 걸쳐 계획해야 한다. Di Carlo et al. (2018)은 로봇을 single rigid body로 단순화하고, 그 dynamics를 contact force에 대해 선형으로 만든다. 이 모델에 대한 model predictive controller는 convex QP이다. 이 페이지에서는 이 QP를
                유도하고, <Link to={to("/algo/whole-body-control")}>whole-body control 페이지</Link>에서 다룬 Go2의 전체 모델에 적용하여 단순화가 어디에서 실패하는지 측정한다.
            </p>}/>

            <h2>{t("Why a Prediction Is Needed", "예측이 필요한 이유")}</h2>
            <T en={<p>
                The force distribution on the page about <Link to={to("/algo/convex-problems")}>convex problems</Link> prescribes the total force and the total moment at one instant. With four feet, or with three feet that are not collinear, every force and moment is possible apart from the friction limits. With two feet this is no longer true.
            </p>} ko={<p>
                <Link to={to("/algo/convex-problems")}>Convex problem 페이지</Link>의 force distribution에서는 한 순간의 힘의 합과 moment의 합을 지정한다. 네 발, 또는 한 직선 위에 있지 않은 세 발로 딛고 있으면 friction의 한계 안에서 모든 힘과 moment를 낼 수 있다. 두 발로 딛고 있으면 그렇지 않다.
            </p>}/>
            <Theorem title={t("two point contacts", "두 점에서의 접촉")}>
                <T en={<p>
                    Let forces act at two distinct points <M x="r_1"/> and <M x="r_2"/>. The map from the two forces to the total force and moment has rank 5. The moment about the line through both points is zero for all forces.
                </p>} ko={<p>
                    서로 다른 두 점 <M x="r_1"/>과 <M x="r_2"/>에 힘이 작용한다고 하자. 두 힘을 전체 힘과 moment로 보내는 선형 사상의 rank는 5이다. 두 점을 잇는 직선에 대한 moment는 힘과 상관없이 항상 0이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The moment about the line with the direction <M x="d = r_2 - r_1"/> is <M x="d^\top \sum_i (r_i - r_1) \times f_i = d^\top (d \times f_2) = 0"/>, so the rank is at most 5. The kernel consists of the pairs with <M x="f_1 + f_2 = 0"/> and <M x="d \times f_2 = 0"/>. These are the opposite forces along the line, a space of dimension 1. The rank is
                    therefore 6 − 1 = 5.
                </p>} ko={<p>
                    방향이 <M x="d = r_2 - r_1"/>인 직선에 대한 moment는 <M x="d^\top \sum_i (r_i - r_1) \times f_i = d^\top (d \times f_2) = 0"/>이므로 rank는 5 이하이다. Kernel은 <M x="f_1 + f_2 = 0"/>이고 <M x="d \times f_2 = 0"/>인 힘의 쌍으로 이루어진다. 이는 직선 방향으로 서로 반대인 두 힘이며, 이 공간의 차원은 1이다. 따라서 rank는 6 − 1 =
                    5이다.
                </p>}/>
            </Proof>
            <Example title={t("tipping about the diagonal", "대각선을 축으로 하는 회전")}>
                <T en={<p>
                    During a stance the Go2 falls about the diagonal through its two feet like an inverted pendulum. For a point mass at the height h = 0.245 m, a small horizontal distance between the center of mass and the diagonal grows by the factor cosh(T/√(h/g)). With T = 0.2 s and √(h/g) = 0.158 s, the factor is 1.9 per stance. No choice of the two forces prevents this. The next pair of feet has a
                    different diagonal and can correct the error, which a controller has to plan ahead.
                </p>} ko={<p>
                    두 발로 딛고 있는 동안 Go2는 두 발을 잇는 대각선을 축으로 inverted pendulum처럼 넘어진다. 높이가 h = 0.245 m인 질점이라면, center of mass와 대각선 사이의 작은 수평 거리가 cosh(T/√(h/g))배로 커진다. T = 0.2 s, √(h/g) = 0.158 s이면 한 번 딛는 동안 1.9배가 된다. 두 힘을 어떻게 고르더라도 이를 막을 수 없다. 다음에 딛는 두 발은 다른 대각선 위에
                    있으므로 오차를 바로잡을 수 있으며, 이를 위해서는 제어기가 앞을 내다보고 계획해야 한다.
                </p>}/>
            </Example>

            <h2>{t("Single Rigid Body Model", "Single rigid body model")}</h2>
            <T en={<p>
                The momentum equations on the page about whole-body control are exact, but the angular momentum k depends on all joint velocities. The single rigid body model replaces k by the angular momentum of one rigid body, which corresponds to legs without mass.
            </p>} ko={<p>
                Whole-body control 페이지에서 유도한 momentum의 식은 정확하지만, angular momentum k는 모든 관절의 속도에 의존한다. Single rigid body model에서는 k를 강체 하나의 angular momentum으로 바꾼다. 이는 다리에 질량이 없다고 가정하는 것과 같다.
            </p>}/>
            <Equation x="\begin{aligned} m\,\ddot p &= \sum_i f_i + m g, \\ \tfrac{d}{dt}(I \omega) &= \sum_i (r_i - p) \times f_i, \\ \dot R &= [\omega]_\times R, \qquad I = R\, I_B\, R^\top \end{aligned}" terms={[
                ["p", t("position of the center of mass", "center of mass의 위치")], ["R, \\; \\omega", t("orientation of the body and its angular velocity in the world frame", "강체의 자세와 월드 좌표계에서 나타낸 angular velocity")], ["I_B", t("new term: inertia about the center of mass in the body frame, constant", "새로 추가된 항. 몸통 좌표계에서 나타낸 center of mass에 대한 inertia. 상수이다")],
                ["I", t("inertia in the world frame", "월드 좌표계의 inertia")], ["r_i, \\; f_i", t("position of foot i and the force on it, only feet in contact", "발 i의 위치와 그 발에 작용하는 힘. 접촉한 발만 센다")], ["m, \\; g", t("mass and gravitational acceleration vector", "질량과 gravitational acceleration 벡터")], ["[\\omega]_\\times", t("matrix of the cross product with ω", "ω와의 cross product를 나타내는 행렬")],
            ]}/>

            <h3>{t("Linearization", "Linearization")}</h3>
            <T en={<p>
                Three approximations turn this model into a linear one. They follow Di Carlo et al. (2018).
            </p>} ko={<p>
                세 가지 근사를 쓰면 이 모델은 선형이 된다. 근사는 Di Carlo et al. (2018)을 따른다.
            </p>}/>
            <T en={<ol>
                <li>Roll φ and pitch θ are small, and the yaw is replaced by its reference ψ. Then <M x="\dot\Theta \approx R_z(\psi)^\top \omega"/> and <M x="I \approx R_z(\psi)\, I_B\, R_z(\psi)^\top"/>.</li>
                <li>The product of angular velocities <M x="\omega \times I \omega"/> is neglected.</li>
                <li>The lever arms <M x="r_i - p"/> are evaluated at the reference of p instead of the predicted p. This removes the product of the unknown position and the unknown force.</li>
            </ol>} ko={<ol>
                <li>Roll φ와 pitch θ가 작다고 보고, yaw는 reference ψ로 바꾼다. 그러면 <M x="\dot\Theta \approx R_z(\psi)^\top \omega"/>이고 <M x="I \approx R_z(\psi)\, I_B\, R_z(\psi)^\top"/>이다.</li>
                <li>Angular velocity의 곱으로 된 항 <M x="\omega \times I \omega"/>를 무시한다.</li>
                <li>Lever arm <M x="r_i - p"/>를 예측한 p가 아니라 p의 reference에서 계산한다. 이렇게 하면 미지수인 위치와 힘의 곱이 없어진다.</li>
            </ol>}/>
            <Equation x="\frac{d}{dt} \begin{bmatrix} \Theta \\ p \\ \omega \\ \dot p \end{bmatrix} = \underbrace{\begin{bmatrix} 0 & 0 & R_z^\top & 0 \\ 0 & 0 & 0 & 1 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 \end{bmatrix}}_{A_c} \begin{bmatrix} \Theta \\ p \\ \omega \\ \dot p \end{bmatrix} + \sum_i \begin{bmatrix} 0 \\ 0 \\ I^{-1} [r_i - p^{\text{ref}}]_\times \\ 1/m \end{bmatrix} f_i + \begin{bmatrix} 0 \\ 0 \\ 0 \\ g \end{bmatrix}" terms={[
                ["\\Theta = (\\varphi, \\theta, \\psi)", t("roll, pitch and yaw", "roll, pitch, yaw")], ["R_z", t("rotation about the vertical axis by the reference of the yaw", "yaw의 reference만큼 수직축을 중심으로 한 회전")], ["A_c", t("new term: system matrix in continuous time, 12 × 12 with blocks of size 3", "새로 추가된 항. continuous-time 시스템 행렬. 12 × 12이며 block의 크기는 3이다")],
                ["p^{\\text{ref}}", t("reference of the center of mass", "center of mass의 reference")], ["I, \\; m, \\; g", t("inertia, mass, gravitational acceleration", "inertia, 질량, gravitational acceleration")], ["r_i, \\; f_i", t("position of foot i and force on it", "발 i의 위치와 그 발에 작용하는 힘")],
            ]}/>
            <T en={<p>
                The product <M x="A_c^2"/> is zero, so the exponential series ends after the linear term. For forces and a yaw that are constant during a step, the discrete-time model is exact.
            </p>} ko={<p>
                <M x="A_c^2 = 0"/>이므로 행렬 exponential의 급수는 1차 항에서 끝난다. 따라서 한 step 동안 힘과 yaw가 일정하면 다음 discrete-time 모델은 정확하다.
            </p>}/>
            <Equation x="\begin{aligned} x_{k+1} &= A_k\,x_k + B_k\,f_k + d, \qquad A_k = 1 + \delta A_c, \\ B_k &= \left(\delta + \tfrac{\delta^2}{2} A_c\right) B_c, \qquad d = \left(\delta + \tfrac{\delta^2}{2} A_c\right) d_c \end{aligned}" terms={[
                ["x_k", t("state of the model at step k", "step k에서 모델의 상태")], ["f_k", t("forces of all feet in contact during step k", "step k 동안 접촉한 모든 발의 힘")], ["\\delta", t("step of the prediction, 0.04 s", "예측의 step, 0.04 s")], ["B_c, \\; d_c", t("input matrix and gravity term of the continuous-time model", "continuous-time 모델의 입력 행렬과 중력 항")],
                ["A_k, \\; B_k, \\; d", t("matrices of the discrete-time model. They depend on k through the yaw and the feet in contact", "discrete-time 모델의 행렬. yaw와 접촉한 발에 따라 k마다 달라진다")],
            ]}/>
            <table>
                <caption>{t("Table 1. Roll after 0.2 s on one pair of feet. Initial roll as given, initial pitch half of it, all velocities zero, forces from the QP. Error: linear prediction minus the nonlinear single rigid body with the same forces.",
                    "표 1. 두 발로 0.2 s 동안 디딘 뒤의 roll. 초기 roll은 표의 값, 초기 pitch는 그 절반, 속도는 모두 0이고 힘은 QP의 해이다. 오차는 선형 모델의 예측에서, 같은 힘을 준 nonlinear single rigid body의 값을 뺀 것이다.")}</caption>
                <thead><tr><th>{t("Initial roll", "초기 roll")}</th><th>{t("Predicted roll", "예측한 roll")}</th><th>{t("Error", "오차")}</th><th>{t("Error with the reference lever arms in both models", "두 모델 모두 reference의 lever arm을 쓸 때의 오차")}</th></tr></thead>
                <tbody>
                    <tr><th>5°</th><td>0.60°</td><td>−2.29°</td><td>0.00°</td></tr>
                    <tr><th>10°</th><td>1.19°</td><td>−4.60°</td><td>−0.01°</td></tr>
                    <tr><th>20°</th><td>2.38°</td><td>−9.31°</td><td>−0.23°</td></tr>
                    <tr><th>40°</th><td>4.78°</td><td>−18.21°</td><td>−4.36°</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The approximation of the angles contributes little up to 20°. Almost the whole error comes from the lever arms. The forces that correct the roll also move the center of mass, and the moment arm changes with it. The controller tolerates this error because it measures the state again after 0.04 s.
            </p>} ko={<p>
                각도의 근사로 생기는 오차는 20°까지 작다. 오차의 대부분은 lever arm에서 생긴다. Roll을 바로잡는 힘은 center of mass도 움직이며, 그에 따라 lever arm이 변하기 때문이다. 0.04 s 뒤에 상태를 다시 측정하므로 제어기는 이 오차를 견딜 수 있다.
            </p>}/>

            <h2>{t("Contact Schedule and Footholds", "Contact schedule과 foothold")}</h2>
            <T en={<p>
                The gait is prescribed. The pairs FL–RR and FR–RL alternate with a period of 0.4 s, and each pair is on the ground for 0.2 s. The average vertical force must equal the weight, so each foot in contact carries mg/2 = 74.6 N on average. The next foothold follows the heuristic of Raibert (1986).
            </p>} ko={<p>
                Gait는 미리 정한다. FL–RR과 FR–RL이 0.4 s의 주기로 번갈아 지면을 딛고, 각 쌍은 0.2 s 동안 접촉한다. 수직 방향의 힘은 평균적으로 무게와 같아야 하므로, 접촉한 발 하나가 평균 mg/2 = 74.6 N을 받는다. 다음 foothold는 Raibert (1986)의 heuristic으로 정한다.
            </p>}/>
            <Equation x="r_i^{\text{next}} = r_i^{\text{hip}} + \frac{T_s}{2}\,\dot p + \sqrt{\frac{h}{\lVert g \rVert}}\,\left(\dot p - \dot p^{\text{ref}}\right)" terms={[
                ["r_i^{\\text{next}}", t("new term: point of touchdown of foot i", "새로 추가된 항. 발 i가 닿을 위치")], ["r_i^{\\text{hip}}", t("point on the ground below the hip at touchdown", "발이 닿는 순간 hip 아래의 지면 위 점")], ["T_s", t("duration of a stance, 0.2 s", "발이 지면을 딛는 시간, 0.2 s")], ["h", t("height of the center of mass", "center of mass의 높이")],
                ["\\dot p, \\; \\dot p^{\\text{ref}}", t("horizontal velocity and its reference", "수평 속도와 그 reference")], ["g", "gravitational acceleration"],
            ]}/>
            <T en={<p>
                The second term places the foot such that the body passes symmetrically over it at constant speed. The third moves the foot in the direction of a velocity error. With the gain √(h/‖g‖), a linear inverted pendulum that starts at the point <M x="r^{\text{hip}}"/> above the ground comes to rest over the foot.
            </p>} ko={<p>
                둘째 항은 일정한 속도로 걸을 때 몸통이 발 위를 대칭으로 지나가도록 발을 놓는다. 셋째 항은 속도 오차의 방향으로 발을 옮긴다. Gain이 √(h/‖g‖)이면, <M x="r^{\text{hip}}"/> 위에서 출발한 linear inverted pendulum이 발 바로 위에서 멈춘다.
            </p>}/>

            <h2>{t("The QP over the Contact Forces", "Contact force에 대한 QP")}</h2>
            <T en={<p>
                With the schedule, the footholds and the reference fixed, all matrices are known before the optimization. The states are eliminated as on the page about <Link to={to("/algo/mpc")}>MPC</Link>, here for matrices that change from step to step.
            </p>} ko={<p>
                Schedule, foothold, reference를 고정하면 최적화하기 전에 모든 행렬이 정해진다. 상태는 <Link to={to("/algo/mpc")}>MPC 페이지</Link>에서와 같이 소거하며, 여기에서는 행렬이 step마다 달라진다.
            </p>}/>
            <Equation x="\begin{aligned} \min_{f_0, \dots, f_{N-1}} \quad & \tfrac12 \sum_{k=1}^{N} \lVert x_k - x_k^{\text{ref}} \rVert_Q^2 + \tfrac12 \sum_{k=0}^{N-1} \rho\, \lVert f_k \rVert^2 \\ \text{s.t.} \quad & x_{k+1} = A_k\,x_k + B_k\,f_k + d, \\ & F f_{k,i} \le 0, \quad f_{k,i}^z \le f_{\max} \;\; \text{for every foot in contact} \end{aligned}" terms={[
                ["N", t("horizon, 10 steps or 0.4 s in the demo", "horizon. 데모에서는 10 step, 즉 0.4 s")], ["x_k^{\\text{ref}}", t("reference: level trunk, constant height, commanded velocity and yaw rate", "reference. 수평인 몸통, 일정한 높이, 지정한 속도와 yaw rate")], ["Q", t("diagonal weights of the states", "상태의 가중치. diagonal이다")],
                ["\\rho", t("weight of the forces, 2 · 10⁻⁵", "힘의 가중치, 2 · 10⁻⁵")], ["F", t("rows of the friction pyramid", "friction pyramid를 나타내는 행렬")], ["f_{\\max}", t("largest normal force, 150 N", "normal force의 최댓값, 150 N")], ["f_{k,i}", t("force of foot i during step k", "step k 동안 발 i의 힘")],
                ["A_k, \\; B_k, \\; d", t("matrices of the prediction", "예측에 쓰는 행렬")],
            ]}/>
            <T en={<p>
                Feet in the air do not appear in the program. Two feet are always in contact, so the condensed QP has 6N variables and 10N inequalities, 60 and 100 for N = 10. It is always feasible, because f = 0 satisfies all constraints. As in whole-body control, a feasible program does not imply that the robot stays upright.
            </p>} ko={<p>
                공중에 있는 발은 QP에 나타나지 않는다. 항상 두 발이 접촉하므로 condensed QP의 변수는 6N개, 부등식은 10N개이며, N = 10이면 60개와 100개이다. f = 0이 모든 제약을 만족하므로 이 QP는 항상 feasible하다. Whole-body control과 마찬가지로, QP가 feasible하다고 해서 로봇이 넘어지지 않는 것은 아니다.
            </p>}/>

            <h2>{t("What the Convexity Costs", "Convexity를 얻기 위해 포기하는 것")}</h2>
            <T en={<p>
                The program is convex because everything that multiplies a force is fixed beforehand. If the footholds were variables as well, the moment <M x="r \times f"/> would be a product of unknowns.
            </p>} ko={<p>
                이 QP가 convex인 것은 힘에 곱해지는 모든 양을 미리 고정했기 때문이다. Foothold도 변수로 두면 moment <M x="r \times f"/>가 미지수끼리의 곱이 된다.
            </p>}/>
            <Example title={t("moment with a free foothold", "Foothold가 변수일 때의 moment")}>
                <T en={<p>
                    In the plane, consider the set of all (r, f, n) with n = r f. It contains (1, 0, 0) and (0, 1, 0). Their midpoint (½, ½, 0) would require n = ¼ and is not in the set. The set is not convex, and a program with this equality constraint can have several local minima.
                </p>} ko={<p>
                    평면에서 n = r f를 만족하는 모든 (r, f, n)의 집합을 생각하자. (1, 0, 0)과 (0, 1, 0)은 이 집합에 속한다. 두 점의 중점 (½, ½, 0)이 집합에 속하려면 n = ¼이어야 하므로, 중점은 집합에 속하지 않는다. 따라서 이 집합은 convex가 아니며, 이 등식 제약이 있는 문제에는 local minimum이 여러 개 있을 수 있다.
                </p>}/>
            </Example>
            <table>
                <thead><tr><th>{t("Fixed or approximated", "고정하거나 근사한 것")}</th><th>{t("Consequence", "결과")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("footholds", "foothold")}</th><td>{t("A separate heuristic chooses them. The program cannot move a foot to recover from a push.", "별도의 heuristic으로 정한다. QP는 외란에 대응하려고 발의 위치를 바꿀 수 없다.")}</td></tr>
                    <tr><th>{t("contact schedule", "contact schedule")}</th><td>{t("The program cannot take an additional step or change the gait.", "발을 한 번 더 딛거나 gait를 바꿀 수 없다.")}</td></tr>
                    <tr><th>{t("small roll and pitch", "작은 roll과 pitch")}</th><td>{t("Motions with a large tilt, such as a flip, are excluded.", "공중제비처럼 크게 기우는 움직임은 다룰 수 없다.")}</td></tr>
                    <tr><th>{t("massless legs", "질량이 없는 다리")}</th><td>{t("The moments needed to swing the legs act as a disturbance.", "다리를 흔드는 데 필요한 moment가 외란으로 작용한다.")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Nonlinear trajectory optimization can treat the footholds and the timing as variables (Winkler et al., 2018). It takes longer, depends on the initial guess, and is usually computed offline or at a low rate.
            </p>} ko={<p>
                Nonlinear trajectory optimization에서는 foothold와 접촉 시간도 변수로 둘 수 있다(Winkler et al., 2018). 대신 계산이 오래 걸리고 initial guess에 의존하며, 보통 offline이나 낮은 주기로 계산한다.
            </p>}/>

            <h3>{t("Inertia of a Robot with Heavy Legs", "다리가 무거운 로봇의 inertia")}</h3>
            <T en={<p>
                The four legs of the Go2 weigh 8.3 kg of 15.2 kg in total, so the assumption of massless legs is poor. The value of <M x="I_B"/> is then ambiguous. Two definitions are compared, both for a rotation of the trunk about the center of mass in the standing pose.
            </p>} ko={<p>
                Go2의 전체 질량 15.2 kg 가운데 네 다리가 8.3 kg이므로, 다리에 질량이 없다는 가정은 잘 맞지 않는다. 이때는 <M x="I_B"/>의 값도 하나로 정해지지 않는다. 서 있는 자세에서 몸통이 center of mass를 중심으로 회전한다고 하고 두 정의를 비교한다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Diagonal of the inertia in kg m² and result of a trot over 3 s, N = 10, μ = 0.6.", "표 2. Inertia의 대각 성분(kg m²)과 3 s 동안 trot으로 걸은 결과. N = 10, μ = 0.6.")}</caption>
                <thead><tr><th>{t("Definition", "정의")}</th><th>roll</th><th>pitch</th><th>yaw</th><th>0 m/s</th><th>0.5 m/s</th><th>1 m/s</th></tr></thead>
                <tbody>
                    <tr><th>{t("joints locked, the legs rotate with the trunk", "관절을 고정하여 다리가 몸통과 함께 회전")}</th><td>0.170</td><td>0.484</td><td>0.535</td><td>{t("falls at 0.37 s", "0.37 s에 넘어짐")}</td><td>{t("falls at 0.38 s", "0.38 s에 넘어짐")}</td><td>{t("falls at 0.61 s", "0.61 s에 넘어짐")}</td></tr>
                    <tr><th>{t("feet in place, the legs follow the trunk", "발을 고정하고 다리가 몸통을 따라 움직임")}</th><td>0.061</td><td>0.370</td><td>0.473</td><td>{t("walks", "걸음")}</td><td>{t("walks", "걸음")}</td><td>{t("walks", "걸음")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                With locked joints the feet would have to swing sideways when the trunk rolls. The feet in contact cannot do this, and the actual resistance to roll is smaller by a factor of 2.8. A controller with the larger inertia requests moments that are too large by about this factor, and the roll oscillates with a growing amplitude. The second definition is used in the following tables.
            </p>} ko={<p>
                관절을 고정했다고 보면 몸통이 roll 방향으로 회전할 때 발도 옆으로 움직여야 한다. 지면을 디딘 발은 그렇게 움직일 수 없으며, 실제로 roll에 저항하는 inertia는 이보다 2.8배 작다. 큰 inertia를 쓰는 제어기는 필요한 것보다 그 비율만큼 큰 moment를 요구하고, roll의 진동이 점점 커진다. 이후의 표에서는 둘째 정의를 사용한다.
            </p>}/>

            <Algorithm code={`every 0.04 s:
    x = roll, pitch, yaw, p, omega, dp           # 1
    x_ref, footholds = extrapolate(command)      # 2
    for k in range(N):
        A[k], B[k], d = model(yaw_ref[k], feet_in_contact(k))
    f = qp(condense(A, B, d), pyramid, f_max)    # 3
every 0.0025 s:
    for leg in legs:
        if in_contact(leg):
            tau = h_leg - J_leg.T @ f[0][leg]    # 4
        else:
            tau = h_leg + M_leg @ inv(J_leg) @ (a_swing - drift_leg)  # 5`} steps={[
                {en: <>The full state is measured and reduced to 12 numbers.</>, ko: <>전체 상태를 측정하여 12개의 값으로 줄인다.</>},
                {en: <>The reference starts at the current position. Feet in contact stay in place, and later footholds follow from the reference.</>, ko: <>Reference는 현재 위치에서 시작한다. 접촉한 발은 제자리에 있고, 그 뒤의 foothold는 reference에서 정해진다.</>},
                {en: <>The condensed QP is solved with the <Link to={to("/algo/interior-point")}>interior-point method</Link>.</>, ko: <>Condensed QP를 <Link to={to("/algo/interior-point")}>interior-point method</Link>로 푼다.</>},
                {en: <>The forces of the first step are converted to torques. The acceleration of the leg is neglected.</>, ko: <>첫 step의 힘을 torque로 바꾼다. 다리의 가속도는 무시한다.</>},
                {en: <>A foot in the air follows a smooth curve of 7 cm height to its next foothold, with a PD law on its position.</>, ko: <>공중에 있는 발은 PD law로 높이 7 cm의 매끄러운 곡선을 따라 다음 foothold로 움직인다.</>},
            ]}/>

            <h2>Demo</h2>
            <T en={<p>
                The controller acts on the full model with 18 velocities, not on the single rigid body. The contact forces of the simulation come from the scheme described on the page about whole-body control. The push acts on the trunk for 0.05 s, and its impulse divided by the mass is the change of velocity it causes.
            </p>} ko={<p>
                제어기는 single rigid body가 아니라 속도 성분이 18개인 전체 모델에 적용한다. Simulation의 contact force는 whole-body control 페이지에서 설명한 방법으로 계산한다. 미는 힘은 0.05 s 동안 몸통에 작용하며, impulse를 질량으로 나눈 값이 이로 인한 속도 변화이다.
            </p>}/>
            <DemoBoundary><TrotLab/></DemoBoundary>

            <h2>{t("Measured Limits", "측정한 한계")}</h2>
            <table>
                <caption>{t("Table 3. Trot for 3 s without a push, N = 10, μ = 0.6. Mean speed over the second half.", "표 3. 밀지 않고 3 s 동안 trot으로 걸은 결과. N = 10, μ = 0.6. 평균 속도는 후반부의 값이다.")}</caption>
                <thead><tr><th>{t("Commanded speed", "목표 속도")}</th><th>{t("Mean speed", "평균 속도")}</th><th>{t("Largest tilt", "최대 기울기")}</th></tr></thead>
                <tbody>
                    <tr><th>0 m/s</th><td>−0.02 m/s</td><td>1.0°</td></tr>
                    <tr><th>0.5 m/s</th><td>0.50 m/s</td><td>2.3°</td></tr>
                    <tr><th>1.0 m/s</th><td>1.02 m/s</td><td>4.1°</td></tr>
                    <tr><th>1.5 m/s</th><td>1.55 m/s</td><td>17.8°</td></tr>
                    <tr><th>2.0 m/s</th><td>–</td><td>{t("falls at 2.58 s", "2.58 s에 넘어짐")}</td></tr>
                </tbody>
            </table>
            <table>
                <caption>{t("Table 4. Largest impulse up to which the robot stays upright for 2 s after a push at t = 1 s, in N s. Impulses were increased in steps of 2 N s until the first fall. N = 10, μ = 0.6.",
                    "표 4. t = 1 s에 민 뒤 2 s 동안 넘어지지 않은 최대 impulse(N s). 처음 넘어질 때까지 impulse를 2 N s씩 키웠다. N = 10, μ = 0.6.")}</caption>
                <thead><tr><th>{t("Speed", "속도")}</th><th>{t("forward", "앞")}</th><th>{t("backward", "뒤")}</th><th>{t("left", "왼쪽")}</th><th>{t("right", "오른쪽")}</th></tr></thead>
                <tbody>
                    <tr><th>0 m/s</th><td>20</td><td>14</td><td>8</td><td>8</td></tr>
                    <tr><th>0.5 m/s</th><td>16</td><td>12</td><td>14</td><td>8</td></tr>
                    <tr><th>1.0 m/s</th><td>14</td><td>10</td><td>12</td><td>6</td></tr>
                </tbody>
            </table>
            <T en={<p>
                An impulse of 8 N s changes the velocity by 0.53 m/s. At rest the robot withstands smaller pushes to the side than forward or backward, which is consistent with the distance of the feet, 0.28 m sideways and 0.39 m lengthwise. The difference between left and right depends on the pair of feet that is in contact at the time of the push. The push at t = 1 s coincides with the touchdown of the pair FR–RL. The slider for the time of the push changes this phase.
            </p>} ko={<p>
                8 N s의 impulse는 속도를 0.53 m/s 바꾼다. 제자리에서 걸을 때는 앞뒤보다 옆으로 밀 때 더 작은 impulse에 넘어진다. 이는 발 사이의 간격이 앞뒤로 0.39 m, 좌우로 0.28 m인 것과 부합한다. 왼쪽과 오른쪽의 차이는 미는 순간 어느 두 발이 접촉하고 있는지에 따라 달라진다. t = 1 s는 FR과 RL이 지면에 닿는 순간이며, 데모의 슬라이더로 미는 시각을 바꿀 수 있다.
            </p>}/>
            <table>
                <caption>{t("Table 5. Influence of the horizon at 0.5 m/s, μ = 0.6. Second column: trot for 3 s without a push. Third column: largest impulse to the left, measured as in table 4.",
                    "표 5. Horizon의 영향. 0.5 m/s, μ = 0.6. 둘째 열은 밀지 않고 3 s 동안 걸은 결과이고, 셋째 열은 표 4와 같은 방법으로 잰, 왼쪽으로 미는 최대 impulse이다.")}</caption>
                <thead><tr><th>N</th><th>{t("Without a push", "밀지 않을 때")}</th><th>{t("Largest impulse", "최대 impulse")}</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>{t("falls at 0.21 s", "0.21 s에 넘어짐")}</td><td>–</td></tr>
                    <tr><th>2</th><td>{t("falls at 1.48 s", "1.48 s에 넘어짐")}</td><td>–</td></tr>
                    <tr><th>3</th><td>{t("walks", "걸음")}</td><td>8 N s</td></tr>
                    <tr><th>5</th><td>{t("walks", "걸음")}</td><td>18 N s</td></tr>
                    <tr><th>10</th><td>{t("walks", "걸음")}</td><td>14 N s</td></tr>
                    <tr><th>15</th><td>{t("walks", "걸음")}</td><td>12 N s</td></tr>
                </tbody>
            </table>
            <T en={<p>
                A horizon of one or two steps is too short for the trot, in agreement with the first section. A longer horizon does not improve the recovery monotonically. The largest impulse is reached with N = 5. A possible reason is the assumption about later footholds. The prediction places them according to the reference, whereas the feet are actually placed according to the measured velocity, so the later part of a long prediction is wrong after a push. The table contains one push time only
                and does not show that N = 5 is best in general.
            </p>} ko={<p>
                Horizon이 한두 step이면 trot에는 너무 짧다. 이는 첫 절의 분석과 일치한다. 그러나 horizon을 늘린다고 해서 외란에 견디는 능력이 계속 좋아지지는 않으며, N = 5일 때 가장 큰 impulse를 견뎠다. 가능한 원인은 이후의 foothold에 대한 가정이다. 예측에서는 foothold가 reference를 따른다고 보지만 실제로는 측정한 속도에 따라 발을 놓으므로, 민 직후에는 긴 예측의 뒷부분이 틀린다. 이 표는 미는 시각이
                하나인 결과이므로, N = 5가 일반적으로 가장 좋다는 뜻은 아니다.
            </p>}/>
            <table>
                <caption>{t("Table 6. Friction coefficient of the ground and the value assumed in the QP. Trot for 3 s, N = 10.", "표 6. 바닥의 friction coefficient와 QP에서 가정한 값. 3 s 동안의 trot, N = 10.")}</caption>
                <thead><tr><th>{t("Ground", "바닥")}</th><th>QP</th><th>0.5 m/s</th><th>1 m/s</th></tr></thead>
                <tbody>
                    <tr><th>0.6</th><td>0.6</td><td>{t("walks", "걸음")}</td><td>{t("walks", "걸음")}</td></tr>
                    <tr><th>0.4</th><td>0.6</td><td>{t("walks", "걸음")}</td><td>{t("falls at 2.57 s", "2.57 s에 넘어짐")}</td></tr>
                    <tr><th>0.3</th><td>0.6</td><td>{t("walks", "걸음")}</td><td>{t("falls at 0.61 s", "0.61 s에 넘어짐")}</td></tr>
                    <tr><th>0.3</th><td>0.3</td><td>{t("walks", "걸음")}</td><td>{t("walks", "걸음")}</td></tr>
                    <tr><th>0.2</th><td>0.2</td><td>{t("walks", "걸음")}</td><td>{t("falls at 1.93 s", "1.93 s에 넘어짐")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                At 1 m/s on a ground with μ = 0.3, the robot falls if the QP assumes 0.6 and walks if it assumes the correct value. The constraint thus has a practical effect, but only if the friction coefficient is estimated from below.
            </p>} ko={<p>
                μ = 0.3인 바닥에서 1 m/s로 걸을 때, QP에서 0.6을 가정하면 넘어지고 올바른 값을 쓰면 넘어지지 않는다. 따라서 friction 제약은 실제로 효과가 있지만, 이는 friction coefficient를 실제보다 크지 않게 추정한 경우에 한한다.
            </p>}/>

            <h2>{t("Relation to Other Controllers", "다른 제어기와의 관계")}</h2>
            <table>
                <thead><tr><th/><th>{t("Whole-body QP", "Whole-body QP")}</th><th>Convex MPC</th><th>{t("Learned policy", "학습한 policy")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("Model", "모델")}</th><td>{t("all bodies", "모든 body")}</td><td>single rigid body</td><td>{t("simulator during training", "학습할 때의 simulator")}</td></tr>
                    <tr><th>{t("Prediction", "예측")}</th><td>{t("none", "없음")}</td><td>{t("0.4 s", "0.4 s")}</td><td>{t("implicit in the value function", "value function에 포함")}</td></tr>
                    <tr><th>{t("Constraints", "제약")}</th><td>{t("friction and torque", "friction과 torque")}</td><td>friction</td><td>{t("through the reward", "reward로 반영")}</td></tr>
                    <tr><th>{t("Footholds and timing", "Foothold와 접촉 시간")}</th><td>{t("given", "주어짐")}</td><td>{t("given", "주어짐")}</td><td>{t("chosen by the policy", "policy가 정함")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Convex MPC and whole-body control complement each other. Kim et al. (2019) use the forces of the MPC as references for a whole-body controller that runs at a higher rate and accounts for the mass of the legs. The controller on this page converts the forces to torques directly. A policy for the same robot that is trained without a model of this kind is described on the page about <a href={POLICY} target="_blank" rel="noopener noreferrer">walking
                with the Go2</a> of the Reinforcement Learning site.
            </p>} ko={<p>
                Convex MPC와 whole-body control은 서로를 보완한다. Kim et al. (2019)에서는 MPC가 구한 힘을, 더 높은 주기로 실행되며 다리의 질량을 고려하는 whole-body controller의 reference로 쓴다. 이 페이지의 제어기는 힘을 바로 torque로 바꾼다. 같은 로봇의 policy를 이런 모델 없이 학습하는 방법은 Reinforcement Learning 사이트의 <a href={POLICY} target="_blank"
                rel="noopener noreferrer">Go2 보행 페이지</a>에서 다룬다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li>The torque limits are not part of the program. Torques beyond the limits are cut off, and the actual forces then differ from the planned ones.</li>
                <li>The ground is flat and its height is known. A foot that lands early or late is not detected.</li>
                <li>The QP has neither a terminal cost nor a terminal constraint, so the stability proof of the <Link to={to("/algo/mpc")}>MPC page</Link> does not apply. Stability is only observed in simulation.</li>
                <li>The weights and the inertia were chosen for this gait. The measured limits hold for this controller and simulation and are not limits of the robot.</li>
            </ul>} ko={<ul>
                <li>Torque limit은 QP에 포함되지 않는다. Limit을 넘는 torque는 잘라 내며, 이때 실제 힘은 계획한 힘과 달라진다.</li>
                <li>지면은 평평하고 그 높이를 안다고 가정한다. 발이 예정보다 일찍 또는 늦게 닿는 것을 감지하지 않는다.</li>
                <li>이 QP에는 terminal cost도 terminal constraint도 없으므로 <Link to={to("/algo/mpc")}>MPC 페이지</Link>의 안정성 증명을 적용할 수 없다. 안정성은 simulation에서 관찰한 결과일 뿐이다.</li>
                <li>가중치와 inertia는 이 gait에 맞추어 정했다. 측정한 한계는 이 제어기와 simulation의 한계이며, 로봇의 한계가 아니다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/trot.py", code: python}, {path: "document/src/engine/trot.ts", code: typescript}]}/>
            <References works={["cheetah", "centroidal", "raibert", "impulse", "winkler", "legged", "anitescu"]}/>
        </>
    )
}

export default LeggedMpc
