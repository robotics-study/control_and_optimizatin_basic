import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import SlidingLab from "../views/SlidingLab"
import python from "../../../python/copt/control/sliding.py?raw"
import typescript from "../engine/sliding.ts?raw"

const SlidingMode = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                <Link to={to("/algo/feedback-linearization")}>Feedback linearization</Link> requires an exact model, and a linear controller only bounds the effect of a disturbance. Sliding mode control (Utkin, 1977) uses a bound on the disturbance and removes its effect completely in the ideal case. The input is discontinuous on a surface in the state space. It drives the state
                to this surface in finite time and keeps it there, and the motion on the surface does not depend on the disturbance. The price is an input that switches at a high frequency. This page derives the method, the error caused by sampling, and two modifications that avoid the switching.
            </p>} ko={<p>
                <Link to={to("/algo/feedback-linearization")}>Feedback linearization</Link>에는 정확한 모델이 필요하고, 선형 제어기는 disturbance의 영향을 일정한 크기 이하로 제한할 뿐이다. Sliding mode control(Utkin, 1977)은 disturbance의 bound만 알면 되고, 이상적인 경우에는 그 영향을 완전히 없앤다. 입력은 state space의 한 surface에서 불연속이다.
                이 입력은 상태를 유한한 시간 안에 surface로 보내고 그 위에 유지하며, surface 위의 운동은 disturbance와 무관하다. 대신 입력이 높은 주파수로 전환된다. 이 페이지에서는 이 방법과 sampling에 의한 오차, 그리고 입력의 전환을 피하는 두 가지 변형을 유도한다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <Equation x="\dot x = f(x) + g(x)\,\big(u + d(t)\big), \qquad |d(t)| \le D" terms={[
                ["x, u", t("state and input", "상태와 입력")], ["f, g", t("known vector fields", "알려진 vector field")], ["d", t("new term: matched disturbance, unknown", "새로 추가된 항. matched disturbance. 값을 모른다")], ["D", t("new term: known bound on the disturbance", "새로 추가된 항. 알고 있는 disturbance의 bound")],
            ]}/>
            <T en={<p>
                A disturbance is called matched if it enters through the same vector field as the input, so that the input could cancel it if it were known. The external torque on a joint, friction in the motor and an error of the gravity model are matched. The example is the pendulum of unit mass and length with a motor at the pivot, to be stabilised at θ = 0:
            </p>} ko={<p>
                Disturbance가 입력과 같은 vector field를 통해 들어오면 matched라고 한다. 값을 안다면 입력으로 상쇄할 수 있는 disturbance이다. 관절에 가해지는 외부 torque, 모터의 마찰, 중력 모델의 오차가 여기에 해당한다. 예제는 질량과 길이가 1이고 회전축에 모터가 있는 pendulum이며, θ = 0에서 안정화하는 것이 목표이다.
            </p>}/>
            <Equation x="\dot\theta = \omega, \qquad \dot\omega = g\sin\theta + u + d(t)" terms={[
                ["\\theta, \\omega", t("angle from the upright position and angular velocity", "upright position에서 잰 각도와 각속도")], ["g", t("here the gravitational acceleration, 9.81 m/s²", "여기서는 중력 가속도. 9.81 m/s²")], ["u, d", t("motor torque and disturbance torque", "모터 torque와 disturbance torque")],
            ]}/>
            <T en={<p>
                With <M x="u = -g\sin\theta - k_p\theta - k_d\omega"/> a constant disturbance leaves the error <M x="d/k_p"/>. It decreases with the gain but never vanishes. Integral action removes it for a constant d only.
            </p>} ko={<p>
                <M x="u = -g\sin\theta - k_p\theta - k_d\omega"/>를 쓰면 상수 disturbance에서 오차 <M x="d/k_p"/>가 남는다. Gain을 키우면 줄어들지만 0이 되지는 않는다. Integral action으로 이 오차를 없앨 수 있는 것은 d가 상수일 때뿐이다.
            </p>}/>

            <h2>Sliding surface</h2>
            <Equation x="s(x) = \omega + \lambda\theta, \qquad s = 0 \;\Rightarrow\; \dot\theta = -\lambda\theta" terms={[
                ["s", t("new term: sliding variable. The set s = 0 is the sliding surface", "새로 추가된 항. sliding variable. s = 0인 집합이 sliding surface이다")], ["\\lambda", t("new term: positive design parameter, the decay rate on the surface", "새로 추가된 항. 양수인 설계 변수. surface 위에서의 감쇠 속도이다")], ["\\theta, \\omega", t("angle and angular velocity", "각도와 각속도")],
            ]}/>
            <T en={<p>
                The surface is chosen so that the motion on it converges. On s = 0 the pendulum follows a first-order equation in which neither d nor g occurs, and <M x="\theta(t) = \theta(t_r)e^{-\lambda(t - t_r)}"/> after the time <M x="t_r"/> at which the surface is reached. For a system of order n with the output error e, a common choice is{" "}
                <M x="s = e^{(n-1)} + \dots + c_1\dot e + c_0e"/> with a stable polynomial. In the terms of the previous page, s is an output of relative degree 1 with stable zero dynamics.
            </p>} ko={<p>
                Surface는 그 위의 운동이 수렴하도록 고른다. s = 0에서 pendulum은 d와 g가 모두 나타나지 않는 1차 방정식을 따르며, surface에 도달한 시각 <M x="t_r"/> 이후에는 <M x="\theta(t) = \theta(t_r)e^{-\lambda(t - t_r)}"/>이다. 출력 오차가 e인 n차 시스템에서는 흔히 안정한 다항식의 계수를 써서{" "}
                <M x="s = e^{(n-1)} + \dots + c_1\dot e + c_0e"/>로 둔다. 앞 페이지의 용어로 말하면 s는 relative degree가 1이고 zero dynamics가 안정한 출력이다.
            </p>}/>

            <h2>{t("Reaching Condition", "Reaching condition")}</h2>
            <T en={<p>The input has to make |s| decrease for every admissible disturbance. The derivative of s is <M x="\dot s = g\sin\theta + \lambda\omega + u + d"/>. The known terms are cancelled and a switching term is added:</p>}
               ko={<p>허용된 모든 disturbance에서 |s|가 감소하도록 입력을 정해야 한다. s의 미분은 <M x="\dot s = g\sin\theta + \lambda\omega + u + d"/>이다. 알려진 항을 상쇄하고 부호에 따라 전환되는 항을 더한다.</p>}/>
            <Equation x="u = -g\sin\theta - \lambda\omega - K\operatorname{sgn}(s) \quad\Rightarrow\quad \dot s = -K\operatorname{sgn}(s) + d(t)" terms={[
                ["K", t("new term: gain of the switching term, K > D", "새로 추가된 항. 전환되는 항의 gain. K > D")], ["\\operatorname{sgn}(s)", t("sign of s, +1 or −1", "s의 부호. +1 또는 −1")], ["d", t("matched disturbance, |d| ≤ D", "matched disturbance. |d| ≤ D")], ["g, \\lambda", t("gravitational acceleration and slope of the surface", "중력 가속도와 surface의 기울기")],
            ]}/>
            <Theorem title={t("reaching in finite time", "유한 시간 도달")}>
                <T en={<p>
                    For K &gt; D the reaching condition <M x="s\dot s \le -(K - D)|s|"/> holds. The solution reaches s = 0 at a time <M x="t_r"/> between |s(0)|/(K + D) and |s(0)|/(K − D) and stays there. The origin is then approached with the rate λ for every disturbance with |d| ≤ D.
                </p>} ko={<p>
                    K &gt; D이면 reaching condition <M x="s\dot s \le -(K - D)|s|"/>가 성립한다. 해는 |s(0)|/(K + D)와 |s(0)|/(K − D) 사이의 시각 <M x="t_r"/>에 s = 0에 도달하고 그 위에 머문다. 이후 |d| ≤ D인 모든 disturbance에서 λ의 속도로 원점에 수렴한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>For s ≠ 0, <M x="s\dot s = -K|s| + sd"/>, and −D|s| ≤ sd ≤ D|s|. Hence <M x="-(K + D)|s| \le s\dot s \le -(K - D)|s|"/>.</li>
                    <li>Since <M x="s\dot s = |s|\,\tfrac{d}{dt}|s|"/>, division by |s| gives <M x="-(K + D) \le \tfrac{d}{dt}|s| \le -(K - D)"/>. Integration gives the two bounds on <M x="t_r"/>.</li>
                    <li>If the solution left the surface, |s| would have to increase from zero, which contradicts step 2. On the surface the first-order equation of the preceding section holds. ∎</li>
                </ol>} ko={<ol>
                    <li>s ≠ 0이면 <M x="s\dot s = -K|s| + sd"/>이고 −D|s| ≤ sd ≤ D|s|이다. 따라서 <M x="-(K + D)|s| \le s\dot s \le -(K - D)|s|"/>이다.</li>
                    <li><M x="s\dot s = |s|\,\tfrac{d}{dt}|s|"/>이므로 |s|로 나누면 <M x="-(K + D) \le \tfrac{d}{dt}|s| \le -(K - D)"/>이다. 이를 적분하면 <M x="t_r"/>의 두 bound를 얻는다.</li>
                    <li>해가 surface를 떠나려면 |s|가 0에서 커져야 하는데 이는 2와 모순이다. Surface 위에서는 앞 절의 1차 방정식이 성립한다. ∎</li>
                </ol>}/>
            </Proof>
            <Example title={t("reaching time of the pendulum", "Pendulum의 도달 시간")}>
                <T en={<ol>
                    <li>Let λ = 3 s⁻¹, K = 5 N·m, D = 3 N·m and the start θ = 0.8 rad, ω = 0. Then s(0) = 2.4 rad/s.</li>
                    <li>The reaching time lies between 2.4/8 = 0.3 s and 2.4/2 = 1.2 s.</li>
                    <li>For d = 3 sin(πt), s(t) = 2.4 − 5t + (3/π)(1 − cos πt) as long as s &gt; 0. This is zero at t = 0.84 s.</li>
                    <li>After that θ decreases by the factor e⁻³ ≈ 0.05 in each second, whatever d does.</li>
                </ol>} ko={<ol>
                    <li>λ = 3 s⁻¹, K = 5 N·m, D = 3 N·m이고 θ = 0.8 rad, ω = 0에서 시작한다고 하자. 그러면 s(0) = 2.4 rad/s이다.</li>
                    <li>도달 시간은 2.4/8 = 0.3 s와 2.4/2 = 1.2 s 사이이다.</li>
                    <li>d = 3 sin(πt)이면 s &gt; 0인 동안 s(t) = 2.4 − 5t + (3/π)(1 − cos πt)이고, 이 값은 t = 0.84 s에서 0이 된다.</li>
                    <li>그 뒤에는 d와 관계없이 θ가 1 s마다 e⁻³ ≈ 0.05배로 줄어든다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                <b>State-dependent bounds.</b> If f is known only as <M x="\hat f"/> with an error, the error enters <M x="\dot s"/> like the disturbance, and the gain may depend on the state: K(x) ≥ D + (bound on the model error at x) + η with η &gt; 0. For a pendulum with the mass known to ±20 percent, the uncertain gravity term adds up to 0.2 g|sin θ| for unit nominal mass. The
                uncertain mass also scales the input, which requires a further increase of K. Slotine and Sastry (1983) apply this to robot arms.
            </p>} ko={<p>
                <b>상태에 의존하는 bound.</b> f 대신 오차가 있는 <M x="\hat f"/>만 알면 이 오차가 disturbance처럼 <M x="\dot s"/>에 들어간다. 이때 gain은 상태에 따라 K(x) ≥ D + (x에서 모델 오차의 bound) + η로 정한다. 여기서 η &gt; 0이다. 질량을 ±20% 오차로 아는 pendulum에서는 기준 질량이 1일 때 중력 항의 오차가 최대 0.2 g|sin θ|이다. 질량 오차는 입력의
                크기도 바꾸므로 K를 더 키워야 한다. Slotine과 Sastry(1983)는 이 방법을 로봇 팔에 적용하였다.
            </p>}/>

            <h2>{t("Motion on the Surface and Equivalent Control", "Surface 위의 운동과 equivalent control")}</h2>
            <T en={<p>
                At s = 0 the right-hand side is discontinuous, and a solution in the usual sense does not exist. Filippov (1988) defines the solution by the condition that <M x="\dot x"/> lies in the convex hull of the limits of the right-hand side from both sides. On the surface there is exactly one element of this hull that is tangent to it. The input that produces it is called equivalent control:
            </p>} ko={<p>
                s = 0에서는 우변이 불연속이므로 보통의 의미로는 해가 존재하지 않는다. Filippov(1988)는 <M x="\dot x"/>이 양쪽에서 구한 우변의 극한의 convex hull에 속한다는 조건으로 해를 정의한다. Surface 위에서는 이 convex hull의 원소 중 surface에 접하는 것이 하나뿐이다. 이 원소에 해당하는 입력을 equivalent control이라고 한다.
            </p>}/>
            <Equation x="\dot s = 0 \;\Rightarrow\; u_{eq} = -g\sin\theta - \lambda\omega - d(t)" terms={[
                ["u_{eq}", t("new term: equivalent control, the continuous input that keeps the state on the surface", "새로 추가된 항. equivalent control. 상태를 surface 위에 유지하는 연속 입력이다")], ["d", t("actual value of the disturbance", "disturbance의 실제 값")], ["g, \\lambda, \\theta, \\omega", t("gravitational acceleration, slope of the surface, angle and angular velocity", "중력 가속도, surface의 기울기, 각도, 각속도")],
            ]}/>
            <T en={<p>
                The controller does not compute <M x="u_{eq}"/>, since d is unknown. It appears as the average of the switching input. If the share a of the time is spent at −K and 1 − a at +K, the average −(2a − 1)K has to equal −d, so a = (1 + d/K)/2. For d = 3 and K = 5 the input is −K for 80 percent of the time. This share exists only for |d| ≤ K, which is again the condition on the gain.
                A low-pass filter applied to the switching term therefore gives an estimate of the disturbance.
            </p>} ko={<p>
                d를 모르므로 제어기는 <M x="u_{eq}"/>를 계산하지 않는다. 이 값은 전환되는 입력의 평균으로 나타난다. 전체 시간 중 a의 비율로 −K, 1 − a의 비율로 +K를 가하면 평균 −(2a − 1)K가 −d와 같아야 하므로 a = (1 + d/K)/2이다. d = 3, K = 5이면 80%의 시간 동안 −K를 가한다. 이런 비율은 |d| ≤ K일 때만 존재하며, 이는 gain에 대한 조건과
                같다. 따라서 전환되는 항에 low-pass filter를 적용하면 disturbance의 추정값을 얻는다.
            </p>}/>
            <T en={<p>
                <b>Unmatched disturbances.</b> If a disturbance enters the first equation, <M x="\dot\theta = \omega + d_1"/>, the motion on the surface becomes <M x="\dot\theta = -\lambda\theta + d_1"/>. No choice of u changes this equation. The angle is <Link to={to("/algo/iss-passivity")}>input-to-state stable</Link> with respect to d₁ and stays within |d₁|/λ, but does not converge to zero. An error
                of the velocity measurement has the same effect.
            </p>} ko={<p>
                <b>Unmatched disturbance.</b> Disturbance가 첫 식에 들어가 <M x="\dot\theta = \omega + d_1"/>이면 surface 위의 운동은 <M x="\dot\theta = -\lambda\theta + d_1"/>이 된다. u를 어떻게 정해도 이 식은 바뀌지 않는다. 각도는 d₁에 대해 <Link to={to("/algo/iss-passivity")}>input-to-state stable</Link>이고 |d₁|/λ 안에 머물지만 0으로 수렴하지는
                않는다. 속도 측정에 오차가 있어도 같은 결과가 된다.
            </p>}/>

            <h2>Chattering</h2>
            <Definition title="chattering">
                <T en={<p>
                    Chattering is the oscillation of finite frequency and amplitude about the sliding surface that occurs when the input cannot switch infinitely fast. Its causes are the sampling of the controller and dynamics that the model omits, such as the lag of the motor (Young, Utkin and Özgüner, 1999).
                </p>} ko={<p>
                    입력이 무한히 빠르게 전환될 수 없을 때 sliding surface 주위에서 유한한 주파수와 진폭으로 일어나는 진동을 chattering이라고 한다. 원인은 제어기의 sampling과 모터의 lag처럼 모델에서 빠진 dynamics이다(Young, Utkin, Özgüner, 1999).
                </p>}/>
            </Definition>
            <T en={<p>
                With the sampling period T the switching term is constant during a period. Neglecting the change of the cancelled terms within the period, s changes by at most (K + D)T. If s &gt; 0 at a sampling instant, it decreases and can end no lower than −(K + D)T. The state therefore remains in the band
            </p>} ko={<p>
                Sampling period가 T이면 전환되는 항은 한 주기 동안 일정하다. 상쇄한 항이 주기 안에서 변하는 것을 무시하면 s는 최대 (K + D)T만큼 변한다. 어떤 sampling 시각에 s &gt; 0이면 s는 감소하며 −(K + D)T보다 작아지지 않는다. 따라서 상태는 다음 범위에 머문다.
            </p>}/>
            <Equation x="|s| \;\lesssim\; (K + D)\,T, \qquad |\theta| \;\lesssim\; \frac{(K + D)\,T}{\lambda}" terms={[
                ["T", t("new term: sampling period", "새로 추가된 항. sampling period")], ["K, D", t("switching gain and disturbance bound", "전환되는 항의 gain과 disturbance의 bound")], ["\\lambda", t("slope of the surface. The second bound follows from dθ/dt = −λθ + s", "surface의 기울기. 둘째 부등식은 dθ/dt = −λθ + s에서 나온다")],
            ]}/>
            <T en={<p>
                For K = 5, D = 3 and T = 10 ms the band is 0.08 rad/s. The error is small and proportional to T, but the torque jumps by 2K = 10 N·m, up to once per period. This wears gears, heats the motor and excites the elastic modes of the structure. Fast sampling reduces the amplitude of s and makes the switching more frequent.
            </p>} ko={<p>
                K = 5, D = 3, T = 10 ms이면 이 범위는 0.08 rad/s이다. 오차는 작고 T에 비례하지만 torque는 많게는 주기마다 한 번씩 2K = 10 N·m만큼 불연속으로 바뀐다. 이 때문에 기어가 마모되고 모터가 가열되며 구조물의 탄성 mode가 가진된다. Sampling을 빠르게 하면 s의 진폭은 줄지만 전환은 더 잦아진다.
            </p>}/>

            <h2>Boundary layer</h2>
            <T en={<p>
                The first remedy replaces the sign by a saturation function. The surface is surrounded by a boundary layer |s| ≤ Φ in which the input is continuous (Slotine and Sastry, 1983):
            </p>} ko={<p>
                첫 번째 방법은 부호 함수를 saturation function으로 바꾸는 것이다. Surface 주위에 입력이 연속인 boundary layer |s| ≤ Φ를 둔다(Slotine과 Sastry, 1983).
            </p>}/>
            <Equation x="u = -g\sin\theta - \lambda\omega - K\operatorname{sat}(s/\Phi), \qquad |s| \le \Phi:\;\; \dot s = -\frac{K}{\Phi}\,s + d" terms={[
                ["\\Phi", t("new term: half-width of the boundary layer in rad/s", "새로 추가된 항. boundary layer의 반폭(rad/s)")], ["\\operatorname{sat}", t("identity on [−1, 1], ±1 outside", "[−1, 1]에서는 입력과 같고 바깥에서는 ±1인 함수")], ["K, \\lambda, g", t("switching gain, slope of the surface, gravitational acceleration", "전환되는 항의 gain, surface의 기울기, 중력 가속도")], ["d", t("matched disturbance", "matched disturbance")],
            ]}/>
            <T en={<ul>
                <li><b>Accuracy.</b> Outside the layer the reaching condition is unchanged, so the state enters the layer in finite time. Inside, s follows a stable linear equation. In the limit |s| ≤ ΦD/K and |θ| ≤ ΦD/(Kλ). The state is confined to a neighbourhood of the origin and no longer converges to it.</li>
                <li><b>Relation to PD control.</b> Inside the layer <M x="u = -g\sin\theta - (\lambda + K/\Phi)\,\omega - (\lambda K/\Phi)\,\theta"/>. This is gravity compensation with <M x="k_p = \lambda K/\Phi"/> and <M x="k_d = \lambda + K/\Phi"/>. For λ = 3, K = 5 and Φ = 0.5 the gains are 30 and 13. A thin layer is a high gain.</li>
                <li><b>Lower limit of Φ.</b> With a held input, <M x="s_{k+1} \approx (1 - KT/\Phi)\,s_k + Td_k"/>. This recursion is stable if and only if KT/Φ &lt; 2, that is Φ &gt; KT/2. A thinner layer chatters like the sign function. At T = 10 ms and K = 5 the limit is 0.025 rad/s, and at 1 ms it is 0.0025 rad/s. For KT/Φ ≤ 1 s approaches its limit without alternating in sign.</li>
            </ul>} ko={<ul>
                <li><b>정확도.</b> Layer 밖에서는 reaching condition이 그대로이므로 상태는 유한한 시간 안에 layer로 들어간다. 안에서는 s가 안정한 선형 방정식을 따르며, 시간이 지나면 |s| ≤ ΦD/K, |θ| ≤ ΦD/(Kλ)이다. 상태는 원점 근처에 머물지만 더 이상 원점으로 수렴하지는 않는다.</li>
                <li><b>PD 제어와의 관계.</b> Layer 안에서 <M x="u = -g\sin\theta - (\lambda + K/\Phi)\,\omega - (\lambda K/\Phi)\,\theta"/>이다. 이는 <M x="k_p = \lambda K/\Phi"/>, <M x="k_d = \lambda + K/\Phi"/>인 PD 제어에 중력 보상을 더한 것이다. λ = 3, K = 5, Φ = 0.5이면 gain은 30과 13이다. Layer가 얇을수록 gain이 크다.</li>
                <li><b>Φ의 하한.</b> 입력을 한 주기 동안 유지하면 <M x="s_{k+1} \approx (1 - KT/\Phi)\,s_k + Td_k"/>이다. 이 점화식은 KT/Φ &lt; 2, 즉 Φ &gt; KT/2일 때만 안정하다. Layer가 이보다 얇으면 부호 함수처럼 chattering이 일어난다. K = 5일 때 하한은 T = 10 ms에서 0.025 rad/s, 1 ms에서 0.0025 rad/s이다. KT/Φ ≤ 1이면 s의 부호가 번갈아 바뀌지 않고 극한에 접근한다.</li>
            </ul>}/>

            <h2>Super-twisting algorithm</h2>
            <T en={<p>
                The second remedy keeps the exact rejection of the disturbance and moves the discontinuity into the derivative of the input. The super-twisting algorithm (Levant, 1993) needs a bound on the rate of change of the disturbance instead of its size:
            </p>} ko={<p>
                두 번째 방법은 disturbance를 정확히 제거하는 성질을 유지하면서 불연속을 입력의 미분으로 옮긴다. Super-twisting algorithm(Levant, 1993)에는 disturbance의 크기 대신 변화율의 bound가 필요하다.
            </p>}/>
            <Equation x="\begin{gathered} u = -g\sin\theta - \lambda\omega - k_1|s|^{1/2}\operatorname{sgn}(s) + z, \qquad \dot z = -k_2\operatorname{sgn}(s), \\ q := z + d: \quad \dot s = -k_1|s|^{1/2}\operatorname{sgn}(s) + q, \quad \dot q = -k_2\operatorname{sgn}(s) + \dot d, \quad |\dot d| \le L \end{gathered}" terms={[
                ["k_1, k_2", t("new terms: gains, here k₁ = 2√L and k₂ = 2L", "새로 추가된 항. gain. 여기서는 k₁ = 2√L, k₂ = 2L이다")], ["z", t("new term: integral of the switching term, tends to −d", "새로 추가된 항. 전환되는 항의 적분. −d에 수렴한다")], ["q", t("new term: remaining disturbance", "새로 추가된 항. 상쇄되지 않고 남은 disturbance")], ["L", t("new term: bound on the rate of change of d", "새로 추가된 항. d의 변화율의 bound")], ["g, \\lambda, s", t("gravitational acceleration, slope of the surface, sliding variable", "중력 가속도, surface의 기울기, sliding variable")],
            ]}/>
            <Theorem title={t("finite-time convergence of super-twisting", "super-twisting의 유한 시간 수렴")}>
                <T en={<p>For k₁ = 2√L, k₂ = 2L and <M x="|\dot d| \le L"/>, s and q reach zero in finite time and stay there. Then <M x="\dot s = 0"/> as well.</p>}
                   ko={<p>k₁ = 2√L, k₂ = 2L이고 <M x="|\dot d| \le L"/>이면 s와 q는 유한한 시간 안에 0에 도달하여 그 값을 유지한다. 이때 <M x="\dot s = 0"/>이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>With s = Lσ and q = Lp the equations become <M x="\dot\sigma = -2|\sigma|^{1/2}\operatorname{sgn}\sigma + p"/> and <M x="\dot p = -\kappa\operatorname{sgn}\sigma"/>, where <M x="\kappa = 2 - (\dot d/L)\operatorname{sgn}\sigma"/> lies in [1, 3].</li>
                    <li>In the variables <M x="\zeta = (|\sigma|^{1/2}\operatorname{sgn}\sigma,\; p)"/> the system is linear up to a positive factor: <M x="\dot\zeta = \tfrac{1}{2|\zeta_1|}A(\kappa)\zeta"/> with A = [−2 1; −2κ 0].</li>
                    <li>Take <M x="V = \zeta^\top P\zeta"/> with P = [6 −1; −1 2] ≻ 0. The matrix <M x="M(\kappa) = A^\top P + PA"/> has the entries −24 + 4κ, 8 − 4κ and −2. For κ = 1 it is [−20 4; 4 −2] with the determinant 24, and for κ = 3 it is [−12 −4; −4 −2] with the determinant 8. Both are negative definite. M is affine in κ, so its largest eigenvalue is a convex function of κ and is at most the larger of the two end values, −0.597.</li>
                    <li>Hence <M x="\dot V \le -\tfrac{0.597}{2|\zeta_1|}|\zeta|^2 \le -0.298\,|\zeta| \le -c\sqrt V"/> with <M x="c = 0.298/\sqrt{\lambda_{\max}(P)} = 0.119"/>, because |ζ₁| ≤ |ζ| and <M x="V \le \lambda_{\max}(P)|\zeta|^2"/>.</li>
                    <li>Therefore <M x="\tfrac{d}{dt}\sqrt V \le -c/2"/>, and V is zero after at most <M x="2\sqrt{V(0)}/c"/>. V is not differentiable at σ = 0. It is absolutely continuous along the solutions, and the estimate holds for almost every time, which is sufficient (Moreno and Osorio, 2012). ∎</li>
                </ol>} ko={<ol>
                    <li>s = Lσ, q = Lp로 두면 식은 <M x="\dot\sigma = -2|\sigma|^{1/2}\operatorname{sgn}\sigma + p"/>, <M x="\dot p = -\kappa\operatorname{sgn}\sigma"/>가 되고, <M x="\kappa = 2 - (\dot d/L)\operatorname{sgn}\sigma"/>는 [1, 3]에 속한다.</li>
                    <li>변수 <M x="\zeta = (|\sigma|^{1/2}\operatorname{sgn}\sigma,\; p)"/>를 쓰면 양의 계수를 제외하고 선형이 된다. <M x="\dot\zeta = \tfrac{1}{2|\zeta_1|}A(\kappa)\zeta"/>, A = [−2 1; −2κ 0]이다.</li>
                    <li>P = [6 −1; −1 2] ≻ 0으로 <M x="V = \zeta^\top P\zeta"/>를 정의한다. 행렬 <M x="M(\kappa) = A^\top P + PA"/>의 성분은 −24 + 4κ, 8 − 4κ, −2이다. κ = 1이면 [−20 4; 4 −2]이고 determinant는 24, κ = 3이면 [−12 −4; −4 −2]이고 determinant는 8이다. 둘 다 negative definite이다. M은 κ에 대해 affine이므로 가장 큰 eigenvalue는 κ의 convex function이다. 따라서 그 값은 양 끝 값 중 큰 쪽인 −0.597을 넘지 않는다.</li>
                    <li>|ζ₁| ≤ |ζ|이고 <M x="V \le \lambda_{\max}(P)|\zeta|^2"/>이므로 <M x="\dot V \le -\tfrac{0.597}{2|\zeta_1|}|\zeta|^2 \le -0.298\,|\zeta| \le -c\sqrt V"/>이고 <M x="c = 0.298/\sqrt{\lambda_{\max}(P)} = 0.119"/>이다.</li>
                    <li>따라서 <M x="\tfrac{d}{dt}\sqrt V \le -c/2"/>이고, 늦어도 <M x="2\sqrt{V(0)}/c"/> 뒤에는 V가 0이 된다. V는 σ = 0에서 미분 가능하지 않다. 그러나 해를 따라 absolutely continuous이고 거의 모든 시각에서 위 부등식이 성립하므로 결론을 얻는 데 충분하다(Moreno와 Osorio, 2012). ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The torque is continuous because the square root vanishes at s = 0 and z is an integral. After convergence z = −d, so the algorithm contains an exact estimate of the disturbance. Levant (1993) shows that with a sampling period T the error of s is of the order T², compared with T for the sign function. The proof covers a quadratic form with these gains. Smaller gains such as{" "}
                <M x="k_1 = 1.5\sqrt L"/> and <M x="k_2 = 1.1L"/> are common in practice, and their convergence is shown by other arguments.
            </p>} ko={<p>
                제곱근은 s = 0에서 0이고 z는 적분값이므로 torque가 연속이다. 수렴한 뒤에는 z = −d이므로 이 알고리즘 안에는 disturbance의 정확한 추정값이 들어 있다. Levant(1993)는 sampling period가 T일 때 s의 오차가 T²의 차수임을 보였다. 부호 함수에서는 T의 차수이다. 위 증명은 이 gain에 대한 quadratic form을 쓴 것이다. 실제로는{" "}
                <M x="k_1 = 1.5\sqrt L"/>, <M x="k_2 = 1.1L"/>처럼 더 작은 gain도 흔히 쓰며, 그 수렴성은 다른 방법으로 증명한다.
            </p>}/>

            <Algorithm code={`def sliding_mode_control(x, z):          # every T seconds
    s ← ω + λ θ                                   # 1
    u_known ← −g sin θ − λ ω
    sign:           u ← u_known − K sgn(s)        # 2
    boundary layer: u ← u_known − K sat(s / Φ)    # 3
    super-twisting: u ← u_known − k₁ √|s| sgn(s) + z
                    z ← z − T k₂ sgn(s)           # 4
    return u, z`} steps={[
                {en: "The cost is a few operations. The difficulty lies in the velocity, whose noise enters s directly.", ko: "계산량은 연산 몇 번뿐이다. 어려운 부분은 속도이다. 속도의 noise가 s에 그대로 들어간다."},
                {en: "K must exceed the bound D. A larger K shortens the reaching phase and increases the chattering in the same proportion.", ko: "K는 bound D보다 커야 한다. K를 키우면 surface에 도달하는 시간이 짧아지지만 chattering도 같은 비율로 커진다."},
                {en: "Φ > KT/2 is required for stability inside the layer. Φ ≥ KT avoids an alternating s.", ko: "Layer 안에서 안정하려면 Φ > KT/2이어야 한다. Φ ≥ KT이면 s의 부호가 번갈아 바뀌지 않는다."},
                {en: "z is an integrator. With a torque limit it needs the same protection against windup as the integral term of a PID controller.", ko: "z는 integrator이다. Torque 제한이 있으면 PID의 integral term처럼 windup을 막아야 한다."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><SlidingLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <T en={<p>
                All runs start at θ = 0.8 rad at rest with λ = 3 s⁻¹, K = 5 N·m and d = D sin(πt), D = 3 N·m unless stated otherwise. Super-twisting uses L = πK = 15.7 N·m/s, the largest slope of a disturbance with the amplitude K. The values are maxima over the last 4 s of 8 s. The last quantity is the sum of |u<sub>k+1</sub> − u<sub>k</sub>| per second.
            </p>} ko={<p>
                모든 시뮬레이션은 θ = 0.8 rad에서 정지 상태로 시작하며 λ = 3 s⁻¹, K = 5 N·m이다. Disturbance는 d = D sin(πt)이고 따로 적지 않으면 D = 3 N·m이다. Super-twisting에는 진폭이 K인 disturbance의 최대 기울기 L = πK = 15.7 N·m/s를 쓴다. 표의 값은 8 s 중 마지막 4 s의 최댓값이다. 마지막 양은 1초 동안 |u<sub>k+1</sub> − u<sub>k</sub>|의 합이다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Largest |s| in rad/s and change of the torque in N·m per second for different sampling periods, Φ = 0.5 rad/s", "표 1. Sampling period에 따른 최대 |s|(rad/s)와 1초 동안 torque의 변화량(N·m). Φ = 0.5 rad/s")}</caption>
                <thead>
                    <tr><th rowSpan={2}>T (ms)</th><th colSpan={2}>sign function</th><th colSpan={2}>boundary layer</th><th colSpan={2}>super-twisting</th></tr>
                    <tr><th>|s|</th><th>{t("change", "변화량")}</th><th>|s|</th><th>{t("change", "변화량")}</th><th>|s|</th><th>{t("change", "변화량")}</th></tr>
                </thead>
                <tbody>
                    <tr><th>20</th><td>0.15</td><td>320</td><td>0.29</td><td>8</td><td>0.022</td><td>27</td></tr>
                    <tr><th>10</th><td>0.081</td><td>630</td><td>0.29</td><td>8</td><td>0.0052</td><td>27</td></tr>
                    <tr><th>5</th><td>0.040</td><td>1250</td><td>0.29</td><td>8</td><td>0.0016</td><td>28</td></tr>
                    <tr><th>2</th><td>0.016</td><td>3100</td><td>0.29</td><td>8</td><td>0.00024</td><td>27</td></tr>
                    <tr><th>1</th><td>0.0080</td><td>6190</td><td>0.29</td><td>8</td><td>0.000064</td><td>27</td></tr>
                </tbody>
            </table>
            <T en={<p>
                With the sign function |s| agrees with (K + D)T = 8T and the switching increases as 1/T. The layer gives the value ΦD/K = 0.3 predicted for a slowly varying disturbance, independent of T. With super-twisting |s| decreases by a factor of about 340 when T decreases by 20, close to the factor 400 of a quadratic law, and the torque changes no faster at a higher sampling rate.
            </p>} ko={<p>
                부호 함수에서는 |s|가 (K + D)T = 8T와 맞고 전환은 1/T에 비례하여 늘어난다. Boundary layer에서는 천천히 변하는 disturbance에 대해 예측한 ΦD/K = 0.3에 가까운 값이 T와 관계없이 나온다. Super-twisting에서는 T가 1/20이 될 때 |s|가 약 1/340이 되어 T²에 비례할 때의 1/400에 가깝고, sampling이 빨라져도 torque의 변화량은 늘지 않는다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Effect of the width of the boundary layer. Largest |θ| in rad and change of the torque in N·m per second", "표 2. Boundary layer의 폭에 따른 결과. 최대 |θ|(rad)와 1초 동안 torque의 변화량(N·m)")}</caption>
                <thead>
                    <tr><th rowSpan={2}>Φ (rad/s)</th><th colSpan={3}>T = 10 ms</th><th colSpan={3}>T = 1 ms</th></tr>
                    <tr><th>KT/Φ</th><th>|θ|</th><th>{t("change", "변화량")}</th><th>KT/Φ</th><th>|θ|</th><th>{t("change", "변화량")}</th></tr>
                </thead>
                <tbody>
                    <tr><th>0.002</th><td>25</td><td>0.0075</td><td>627</td><td>2.5</td><td>0.00034</td><td>5772</td></tr>
                    <tr><th>0.003</th><td>16.7</td><td>0.0079</td><td>625</td><td>1.67</td><td>0.00042</td><td>6</td></tr>
                    <tr><th>0.02</th><td>2.5</td><td>0.0035</td><td>568</td><td>0.25</td><td>0.0028</td><td>6</td></tr>
                    <tr><th>0.03</th><td>1.67</td><td>0.0041</td><td>6</td><td>0.17</td><td>0.0041</td><td>6</td></tr>
                    <tr><th>0.1</th><td>0.5</td><td>0.014</td><td>6</td><td>0.05</td><td>0.014</td><td>6</td></tr>
                    <tr><th>0.5</th><td>0.1</td><td>0.066</td><td>8</td><td>0.01</td><td>0.066</td><td>8</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The chattering starts between KT/Φ = 1.67 and 2.5 at both sampling periods, as the limit 2 predicts. Below the limit the error is proportional to Φ. The sampling period therefore determines the smallest error that can be reached without chattering.
            </p>} ko={<p>
                두 sampling period 모두에서 KT/Φ가 1.67과 2.5 사이일 때 chattering이 시작되며, 이는 한계값 2와 일치한다. 한계보다 작으면 오차는 Φ에 비례한다. 따라서 chattering 없이 얻을 수 있는 가장 작은 오차는 sampling period로 정해진다.
            </p>}/>

            <h2>{t("Violated Assumptions", "가정이 성립하지 않을 때")}</h2>
            <table>
                <caption>{t("Table 3. Largest |θ| in rad and, in parentheses, change of the torque in N·m per second. T = 2 ms, Φ = 0.5 rad/s, K = 5 N·m", "표 3. 최대 |θ|(rad). 괄호 안은 1초 동안 torque의 변화량(N·m)이다. T = 2 ms, Φ = 0.5 rad/s, K = 5 N·m")}</caption>
                <thead><tr><th>D (N·m)</th><th>{t("motor lag (ms)", "motor lag(ms)")}</th><th>sign function</th><th>boundary layer</th><th>super-twisting</th></tr></thead>
                <tbody>
                    <tr><th>3</th><td>0</td><td>0.0015 (3100)</td><td>0.066 (8)</td><td>0.000018 (27)</td></tr>
                    <tr><th>6</th><td>0</td><td>0.048 (1184)</td><td>0.16 (14)</td><td>0.000018 (24)</td></tr>
                    <tr><th>8</th><td>0</td><td>0.25 (158)</td><td>0.34 (19)</td><td>0.000022 (25)</td></tr>
                    <tr><th>3</th><td>20</td><td>0.0012 (660)</td><td>0.068 (8)</td><td>0.0013 (44)</td></tr>
                    <tr><th>3</th><td>50</td><td>0.0016 (414)</td><td>0.071 (8)</td><td>0.011 (47)</td></tr>
                </tbody>
            </table>
            <T en={<ul>
                <li><b>Disturbance larger than the gain.</b> For D &gt; K the first two laws lose the surface whenever |d| &gt; K. The gain of super-twisting limits the slope of the disturbance and not its size. For D = 8 the largest slope 8π = 25.1 N·m/s lies outside the range L = 15.7 of the proof but below k₂ = 31.4, and the simulation still converges. The torque is unlimited in these runs.</li>
                <li><b>Unknown motor lag.</b> The torque follows the command with a first-order lag. Super-twisting loses most of its accuracy, by a factor of about 70 at 20 ms and 600 at 50 ms. The error of the sign function hardly changes, because a first-order lag together with the integrator from u to s has a phase above −180° at every frequency, and the amplitude is still set by the sampling.
                    Further omitted dynamics, such as an elastic transmission, lower the phase and produce larger oscillations.</li>
                <li><b>Measurement noise.</b> Noise in ω moves s by the same amount. The sign function then switches at random when |s| is smaller than the noise, and the layer should be at least as wide as the noise.</li>
            </ul>} ko={<ul>
                <li><b>Gain보다 큰 disturbance.</b> D &gt; K이면 앞의 두 제어기에서는 |d| &gt; K일 때마다 상태가 surface를 벗어난다. Super-twisting의 gain이 제한하는 것은 disturbance의 크기가 아니라 기울기이다. D = 8이면 최대 기울기 8π = 25.1 N·m/s가 증명의 범위 L = 15.7을 벗어나지만 k₂ = 31.4보다는 작으며, 시뮬레이션에서는 여전히 수렴한다. 이 실험에는 torque 제한이 없다.</li>
                <li><b>모델에 없는 motor lag.</b> 실제 torque가 1차 lag로 명령을 따라간다. Super-twisting의 오차는 20 ms에서 약 70배, 50 ms에서 약 600배로 커진다. 부호 함수의 오차는 거의 변하지 않는다. 1차 lag와 u에서 s로의 integrator를 합쳐도 모든 주파수에서 phase가 −180°보다 크므로, 진폭이 여전히 sampling으로 정해지기 때문이다. 탄성이 있는 동력 전달 장치처럼 모델에서 빠진 dynamics가 더 있으면
                    phase가 더 낮아져 진동이 커진다.</li>
                <li><b>측정 noise.</b> ω의 noise는 s를 같은 크기만큼 바꾼다. |s|가 noise보다 작으면 부호 함수가 무작위로 전환되므로, layer의 폭은 noise의 크기 이상이어야 한다.</li>
            </ul>}/>

            <h2>{t("Limitations and Related Methods", "한계와 관련 방법")}</h2>
            <T en={<p>
                The rejection applies only to matched disturbances and only after the surface has been reached. During the reaching phase the state still depends on d. The bound D has to be known, and a bound chosen with a large margin leads to a large switching torque. The method uses the full state, and the derivative of a measured angle is often the limiting factor. Input constraints and state constraints are not
                considered. <Link to={to("/algo/mpc")}>MPC</Link> and <Link to={to("/algo/cbf")}>control barrier functions</Link> treat these directly.
            </p>} ko={<p>
                이 방법으로 제거할 수 있는 것은 matched disturbance뿐이며, surface에 도달한 뒤에만 제거된다. 도달하기 전에는 상태가 d의 영향을 받는다. Bound D를 알아야 하고, 여유를 크게 두고 정하면 전환되는 torque도 커진다. 상태 전체가 필요하며, 측정한 각도를 미분하여 얻는 속도의 품질이 성능을 제한하는 경우가 많다. 입력 제약과 상태 제약은 고려하지 않는다. 이런 제약은{" "}
                <Link to={to("/algo/mpc")}>MPC</Link>와 <Link to={to("/algo/cbf")}>control barrier function</Link>에서 직접 다룬다.
            </p>}/>
            <T en={<p>
                If the disturbance is constant or varies slowly, the integral term of a <Link to={to("/algo/pid")}>PID controller</Link> or an observer that estimates the disturbance achieves a similar accuracy with a smoother input. Sliding mode control is suited to fast disturbances with a known bound and to actuators that switch by design, such as power converters.
            </p>} ko={<p>
                Disturbance가 상수이거나 천천히 변하면 <Link to={to("/algo/pid")}>PID 제어기</Link>의 integral term이나 disturbance를 추정하는 observer로도 더 부드러운 입력으로 비슷한 정확도를 얻을 수 있다. Sliding mode control은 빠르게 변하지만 bound를 아는 disturbance와, power converter처럼 원래 전환 방식으로 동작하는 actuator에 적합하다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/sliding.py", code: python}, {path: "document/src/engine/sliding.ts", code: typescript}]}/>
            <References works={["utkin", "slotine", "young", "levant", "moreno", "filippov", "khalil"]}/>
        </>
    )
}

export default SlidingMode
