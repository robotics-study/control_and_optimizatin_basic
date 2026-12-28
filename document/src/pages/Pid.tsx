import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {Example, Proof, Theorem} from "../ui/Statement"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import PidLab from "../views/PidLab"
import python from "../../../python/copt/control/pid.py?raw"
import typescript from "../engine/pid.ts?raw"

const Pid = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The page on Lyapunov stability analysed a given feedback law. This page designs one. The height z of a multirotor is measured, a target height is
                given, and the thrust is to be chosen such that z reaches the target although the mass is known only approximately. The PID controller computes the
                input from the present error, its integral and its derivative. It needs no model of the plant beyond a few gains. The page derives the role of each
                term, the steady-state error and a choice of gains, and treats actuator saturation, which the textbook form ignores.
            </p>} ko={<p>
                Lyapunov stability 페이지에서는 주어진 제어 법칙을 분석했다. 이 페이지에서는 제어 법칙을 설계한다. Multirotor의 높이 z를 측정하고 목표 높이가
                주어질 때, 질량을 대략만 알더라도 z가 목표에 도달하도록 추력을 정해야 한다. PID 제어기는 현재 오차와 그 적분, 미분으로 입력을 계산한다. Gain 몇
                개 외에는 plant의 모델이 필요 없다. 각 항의 역할과 steady-state error, gain을 정하는 방법을 유도하고, 교과서의 기본형이 다루지 않는 actuator
                saturation을 함께 다룬다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="u(t) = u_0 + K_p e(t) + K_i \int_0^t e(\tau) \, d\tau - K_d \dot z(t), \qquad e = z_{\text{ref}} - z" terms={[
                ["u", t("commanded thrust", "명령 추력")], ["u_0", t("feedforward, here the weight without payload", "feedforward. 여기서는 payload가 없을 때의 무게")],
                ["e", t("height error", "높이 오차")], ["z, z_{\\text{ref}}", t("height and target height", "높이와 목표 높이")],
                ["K_p, K_i, K_d", t("proportional, integral and derivative gains", "비례, 적분, 미분 gain")],
            ]}/>
            <T en={<p>
                The derivative acts on the measurement and not on the error. The two differ only when the target changes, as the section on the derivative
                explains. The same controller is often written as <M x="K_p \big( e + \tfrac{1}{T_i}\int e \, d\tau + T_d \dot e \big)"/> with the integral time{" "}
                <M x="T_i = K_p/K_i"/> and the derivative time <M x="T_d = K_d/K_p"/>. The plant is a mass with motor lag:
            </p>} ko={<p>
                미분은 오차가 아니라 측정값에 적용한다. 둘은 목표가 바뀔 때만 다르며, 그 이유는 derivative 항을 다루는 절에서 설명한다. 같은 제어기를 integral time{" "}
                <M x="T_i = K_p/K_i"/>와 derivative time <M x="T_d = K_d/K_p"/>를 써서{" "}
                <M x="K_p \big( e + \tfrac{1}{T_i}\int e \, d\tau + T_d \dot e \big)"/>로 쓰기도 한다. Plant는 motor lag가 있는 point mass이다.
            </p>}/>
            <Equation x="(m + m_\ell) \, \ddot z = T - (m + m_\ell) g, \qquad \tau_m \dot T = \operatorname{sat}(u) - T" terms={[
                ["m", t("mass of the vehicle, 1 kg", "기체의 질량. 1 kg")], ["m_\\ell", t("unknown payload", "제어기가 모르는 payload의 질량")], ["T", t("actual thrust", "실제 추력")],
                ["\\tau_m", t("time constant of the motors, 0.05 s", "모터의 time constant. 0.05초")], ["\\operatorname{sat}", t("limits of 0 and 20 N", "0 N과 20 N의 제한")],
                ["g", t("gravitational acceleration", "중력 가속도")],
            ]}/>

            <h2>{t("Role of the Three Terms", "세 항의 역할")}</h2>
            <T en={<p>
                Without motor lag and saturation the thrust equals the command. The feedforward cancels the weight, and a force d that the controller does not know
                remains, for example <M x="d = -m_\ell g"/>. Inserting the PD law (<M x="K_i = 0"/>) into the equation of motion gives a mass with a spring and a damper:
            </p>} ko={<p>
                Motor lag와 saturation이 없으면 추력은 명령과 같다. Feedforward가 무게를 상쇄하고 나면 제어기가 모르는 힘 d가 남으며, 그 예가{" "}
                <M x="d = -m_\ell g"/>이다. 운동 방정식에 PD 제어 법칙(<M x="K_i = 0"/>)을 대입하면 스프링과 damper를 단 질량의 식이 된다.
            </p>}/>
            <Equation x="m \ddot z + K_d \dot z + K_p (z - z_{\text{ref}}) = d, \qquad \omega_n = \sqrt{K_p / m}, \quad \zeta = \frac{K_d}{2\sqrt{m K_p}}" terms={[
                ["d", t("new term: unknown disturbance force", "새로 추가된 항. 제어기가 모르는 disturbance force")], ["\\omega_n", t("new term: natural frequency", "새로 추가된 항. natural frequency")], ["\\zeta", t("new term: damping ratio", "새로 추가된 항. damping ratio")],
                ["m", t("mass", "질량")], ["K_p, K_d", t("proportional and derivative gains", "비례, 미분 gain")], ["z, z_{\\text{ref}}", t("height and target height", "높이와 목표 높이")],
            ]}/>
            <T en={<ul>
                <li><b>P.</b> Kₚ is a stiffness. It sets the natural frequency, hence the speed of the response. A larger Kₚ alone lowers ζ, so the response oscillates more.</li>
                <li><b>D.</b> K<sub>d</sub> is a damping coefficient. The mass has no damping of its own, so without the derivative term ζ = 0 and the oscillation does not decay.</li>
                <li><b>I.</b> The spring holds a constant force only if it is displaced. In equilibrium Kₚe = −d, which is a steady-state error. The integral term supplies the missing constant force, because it changes until the error is zero.</li>
            </ul>} ko={<ul>
                <li><b>P.</b> Kₚ는 stiffness이다. Natural frequency, 즉 응답의 속도를 정한다. Kₚ만 키우면 ζ가 작아지므로 진동이 심해진다.</li>
                <li><b>D.</b> K<sub>d</sub>는 damping coefficient이다. Point mass에는 자체 damping이 없으므로 derivative 항이 없으면 ζ = 0이고 진동이 줄어들지 않는다.</li>
                <li><b>I.</b> 스프링은 변위가 있어야 일정한 힘을 버틴다. 평형에서 Kₚe = −d이므로 steady-state error가 남는다. Integral 항은 오차가 0이 될 때까지 변하므로, 부족한 일정한 힘을 대신 공급한다.</li>
            </ul>}/>
            <T en={<p>
                For the gains (6, 0, 4) of the demo, ωₙ = √6 = 2.45 rad/s and ζ = 4/(2√6) = 0.82. With the integral term the Laplace transform of the closed loop is
            </p>} ko={<p>
                Demo의 gain (6, 0, 4)에서는 ωₙ = √6 = 2.45 rad/s이고 ζ = 4/(2√6) = 0.82이다. Integral 항까지 넣은 closed loop를 Laplace transform하면 다음과 같다.
            </p>}/>
            <Equation x="Z(s) = \frac{K_p s + K_i}{m s^3 + K_d s^2 + K_p s + K_i} \, R(s) + \frac{s}{m s^3 + K_d s^2 + K_p s + K_i} \, D(s)" terms={[
                ["Z, R, D", t("Laplace transforms of the height, the target and the disturbance force", "높이, 목표, disturbance force의 Laplace transform")], ["s", t("Laplace variable", "Laplace 변수")],
                ["m", t("mass", "질량")], ["K_p, K_i, K_d", t("gains", "gain")],
            ]}/>
            <T en={<p>
                The factor s in front of D is the effect of the integral: at s = 0, that is for a constant force, the response vanishes.
            </p>} ko={<p>
                D 앞의 분자 s가 integral 항의 효과이다. s = 0, 즉 일정한 힘에 대해서는 응답이 0이 된다.
            </p>}/>

            <h2>Steady-state error</h2>
            <Theorem title="final value theorem">
                <T en={<p>
                    Let F(s) be the Laplace transform of f(t), rational, and let all poles of sF(s) lie in the open left half-plane. Then f(t) converges as t → ∞ and{" "}
                    <M x="\lim_{t\to\infty} f(t) = \lim_{s\to 0} s F(s)"/>.
                </p>} ko={<p>
                    F(s)가 f(t)의 Laplace transform이고 rational function이며, sF(s)의 모든 pole이 open left half-plane에 있다고 하자. 그러면 t → ∞일 때 f(t)는 수렴하고{" "}
                    <M x="\lim_{t\to\infty} f(t) = \lim_{s\to 0} s F(s)"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Under the assumption F has at most a simple pole at 0. Partial fractions give F(s) = c/s + G(s), where all poles of G lie in the open left half-plane.
                    The first term belongs to the constant c. The second belongs to a sum of decaying exponentials, possibly multiplied by powers of t, and tends to
                    zero. Hence f(t) → c. On the other side, sF(s) = c + sG(s) → c for s → 0, because G is finite at 0.
                </p>} ko={<p>
                    가정에 따라 F는 0에서 많아야 simple pole 하나를 갖는다. Partial fraction으로 나누면 F(s) = c/s + G(s)이고 G의 모든 pole은 open left half-plane에
                    있다. 첫 항은 상수 c에 해당한다. 둘째 항은 줄어드는 지수 함수의 합(t의 거듭제곱이 곱해질 수 있다)이므로 0으로 수렴한다. 따라서 f(t) → c이다. 한편 G는
                    0에서 유한하므로 s → 0일 때 sF(s) = c + sG(s) → c이다.
                </p>}/>
            </Proof>
            <T en={<p>
                The condition on the poles must be checked first. For f(t) = sin t, sF(s) = s/(s² + 1) tends to 0, although f does not converge. For the PID loop the
                theorem is applied to the error E = R − Z:
            </p>} ko={<p>
                Pole에 대한 조건을 먼저 확인해야 한다. f(t) = sin t이면 sF(s) = s/(s² + 1)이 0으로 가지만 f는 수렴하지 않는다. PID 제어의 오차 E = R − Z에 이
                정리를 적용한다.
            </p>}/>
            <Equation x="E(s) = \frac{(m s^3 + K_d s^2) \, R(s) - s \, D(s)}{m s^3 + K_d s^2 + K_p s + K_i}, \qquad e_\infty = \lim_{s \to 0} s E(s)" terms={[
                ["E", t("Laplace transform of the error", "오차의 Laplace transform")], ["e_\\infty", t("new term: steady-state error", "새로 추가된 항. steady-state error")], ["R, D", t("transforms of the target and the disturbance force", "목표와 disturbance force의 transform")],
                ["m", t("mass", "질량")], ["K_p, K_i, K_d", t("gains", "gain")],
            ]}/>
            <T en={<p>
                A step of height r has the transform r/s and a ramp vt has v/s². For PD control numerator and denominator are divided by s after setting{" "}
                <M x="K_i = 0"/>.
            </p>} ko={<p>
                크기가 r인 step의 transform은 r/s이고 ramp vt의 transform은 v/s²이다. PD 제어에서는 <M x="K_i = 0"/>으로 두고 분자와 분모를 s로 나눈다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Steady-state error of the stable loop, derivative on the measurement", "표 1. 안정한 loop의 steady-state error. 미분은 측정값에 적용")}</caption>
                <thead><tr><th>{t("signal", "신호")}</th><th>PD</th><th>PID</th></tr></thead>
                <tbody>
                    <tr><th>{t("step of the target", "목표의 step")}</th><td>0</td><td>0</td></tr>
                    <tr><th>{t("ramp of the target, v t", "목표의 ramp, v t")}</th><td><M x="K_d v / K_p"/></td><td>0</td></tr>
                    <tr><th>{t("constant force d", "일정한 힘 d")}</th><td><M x="-d / K_p"/></td><td>0</td></tr>
                    <tr><th>{t("ramp force c t", "일정하게 커지는 힘 c t")}</th><td>{t("unbounded", "발산")}</td><td><M x="-c / K_i"/></td></tr>
                </tbody>
            </table>
            <Example>
                <T en={<p>
                    A payload of 0.4 kg gives d = −0.4 · 9.81 = −3.92 N. With Kₚ = 6 the PD loop rests at e = 3.92/6 = 0.654 m below the target. While the target rises at 1 m/s, the
                    PD loop trails by 4 · 1/6 = 0.67 m. This second error is caused by the derivative on the measurement, which brakes the intended motion as well. Applying the
                    derivative to the error, or adding <M x="K_d \dot z_{\text{ref}}"/> as feedforward, removes it. The page on <Link to={to("/algo/cascade-control")}>feedforward</Link> treats this path in general.
                </p>} ko={<p>
                    0.4 kg의 payload는 d = −0.4 · 9.81 = −3.92 N이다. Kₚ = 6이면 PD 제어는 목표보다 e = 3.92/6 = 0.654 m 아래에서 멈춘다. 목표가 1 m/s로 올라가면
                    PD 제어는 4 · 1/6 = 0.67 m 뒤처져 따라간다. 이 오차는 측정값의 미분이 목표를 따라가는 운동까지 감속시키기 때문에 생긴다. 미분을 오차에 적용하거나{" "}
                    <M x="K_d \dot z_{\text{ref}}"/>를 feedforward로 더하면 없어진다. 일반적인 설계 방법은 <Link to={to("/algo/cascade-control")}>feedforward 페이지</Link>에서 다룬다.
                </p>}/>
            </Example>
            <T en={<p>
                The absence of an error with integral action does not depend on the model. If the closed loop converges to any equilibrium without saturation, the
                integral is constant there, so its derivative Kᵢe is zero. This holds for a wrong mass and for a nonlinear plant. What must be ensured separately is
                that the loop is stable.
            </p>} ko={<p>
                Integral 항이 오차를 없애는 성질은 모델에 의존하지 않는다. Closed loop가 saturation 없이 어떤 equilibrium point로 수렴하면 그 점에서 적분은 일정하므로 그
                미분인 Kᵢe가 0이다. 질량을 잘못 알거나 plant가 비선형이어도 마찬가지이다. 다만 loop가 안정하다는 것은 따로 확인해야 한다.
            </p>}/>

            <h2>{t("Stability with Motor Lag", "Motor lag가 있을 때의 안정성")}</h2>
            <T en={<p>
                The motor lag multiplies the acceleration term by <M x="\tau_m s + 1"/>. The characteristic polynomial becomes{" "}
                <M x="m\tau_m s^4 + m s^3 + K_d s^2 + K_p s + K_i"/>. The Routh–Hurwitz criterion, derived on the next page, gives the stability conditions
            </p>} ko={<p>
                Motor lag가 있으면 가속도 항에 <M x="\tau_m s + 1"/>이 곱해진다. Characteristic polynomial은{" "}
                <M x="m\tau_m s^4 + m s^3 + K_d s^2 + K_p s + K_i"/>가 된다. 다음 페이지에서 유도하는 Routh–Hurwitz criterion으로 안정 조건을 얻는다.
            </p>}/>
            <Equation x="K_d > \tau_m K_p, \qquad (K_d - \tau_m K_p) K_p > m K_i > 0" terms={[
                ["\\tau_m", t("time constant of the motors", "모터의 time constant")], ["m", t("mass", "질량")], ["K_p, K_i, K_d", t("gains, with Kₚ > 0", "gain. Kₚ > 0")],
            ]}/>
            <T en={<p>
                With <M x="K_d = 0"/> the first condition fails for every Kₚ &gt; 0. The lag delays the thrust, and the undamped oscillation of the ideal model becomes a growing one.
                Part of the derivative gain is therefore spent on the lag. The second condition limits the integral gain: for Kₚ = 6 and K<sub>d</sub> = 4 it requires Kᵢ &lt; 22.2.
            </p>} ko={<p>
                <M x="K_d = 0"/>이면 어떤 Kₚ &gt; 0에서도 첫 번째 조건이 깨진다. Lag 때문에 추력이 늦게 나오므로, 이상적인 모델에서는 크기가 일정하던 진동이 점점 커진다.
                따라서 derivative gain의 일부는 이 lag를 보상하는 데 쓰인다. 두 번째 조건은 integral gain의 상한을 준다. Kₚ = 6, K<sub>d</sub> = 4이면 Kᵢ &lt; 22.2이어야 한다.
            </p>}/>

            <h2>{t("Choosing the Gains by Pole Placement", "Pole placement로 gain 정하기")}</h2>
            <T en={<p>
                For this plant the three gains determine the three coefficients of the closed-loop polynomial without lag, so its roots can be prescribed. One real root and one
                complex pair with given natural frequency and damping ratio are chosen, and the coefficients are compared:
            </p>} ko={<p>
                이 plant에서는 gain 세 개가 lag가 없는 closed-loop polynomial의 계수 세 개를 정하므로 근을 원하는 자리에 놓을 수 있다. 실근 하나와, natural frequency와 damping
                ratio를 지정한 complex pair 하나를 고른 뒤 계수를 비교한다.
            </p>}/>
            <Equation x="\begin{aligned} & s^3 + \tfrac{K_d}{m} s^2 + \tfrac{K_p}{m} s + \tfrac{K_i}{m} = (s + a)(s^2 + 2\zeta\omega_n s + \omega_n^2) \\ & \Rightarrow \; K_d = m(2\zeta\omega_n + a), \quad K_p = m(\omega_n^2 + 2\zeta\omega_n a), \quad K_i = m a \omega_n^2 \end{aligned}" terms={[
                ["a", t("new term: magnitude of the real pole, a > 0", "새로 추가된 항. 실수 pole의 크기. a > 0")], ["\\omega_n, \\zeta", t("wanted natural frequency and damping ratio", "원하는 natural frequency와 damping ratio")], ["m", t("mass", "질량")], ["K_p, K_i, K_d", t("gains", "gain")],
            ]}/>
            <Example title={t("design for ωₙ = 2 rad/s, ζ = 0.75, a = 1 s⁻¹", "ωₙ = 2 rad/s, ζ = 0.75, a = 1 s⁻¹로 설계")}>
                <T en={<ol>
                    <li>K<sub>d</sub> = 2 · 0.75 · 2 + 1 = 4, Kₚ = 4 + 3 · 1 = 7, Kᵢ = 1 · 4 = 4.</li>
                    <li>Check with the lag of 0.05 s: 4 &gt; 0.05 · 7 = 0.35 and (4 − 0.35) · 7 = 25.6 &gt; 4, so the loop is stable. The poles are −1.03, −1.80 ± 1.35j and −15.4, near the prescribed −1 and −1.5 ± 1.32j. The approximation works because ωₙτₘ = 0.1 is small.</li>
                    <li>The step response overshoots by 29.7%, although ζ = 0.75. The poles do not explain this. The cause is the numerator Kₚs + Kᵢ.</li>
                </ol>} ko={<ol>
                    <li>K<sub>d</sub> = 2 · 0.75 · 2 + 1 = 4, Kₚ = 4 + 3 · 1 = 7, Kᵢ = 1 · 4 = 4이다.</li>
                    <li>0.05 s의 lag를 넣고 확인한다. 4 &gt; 0.05 · 7 = 0.35이고 (4 − 0.35) · 7 = 25.6 &gt; 4이므로 loop는 안정하다. Pole은 −1.03, −1.80 ± 1.35j, −15.4로, 지정한 −1과 −1.5 ± 1.32j에 가깝다. ωₙτₘ = 0.1이 작아서 lag를 생략한 근사가 맞는다.</li>
                    <li>ζ = 0.75인데도 step 응답의 overshoot는 29.7%이다. Pole로는 설명되지 않으며, 원인은 분자 Kₚs + Kᵢ에 있다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                The overshoot is unavoidable in this form. After a unit step, <M x="\int_0^\infty e \, dt = E(0) = \lim_{s\to0} (m s^2 + K_d s)/(m s^3 + \dots + K_i) = 0"/>. An error that
                starts at 1 and has zero integral must become negative. The reason is physical: no constant force is needed at the new height, so the integral has to return to zero.
                Setpoint weighting gives the target its own coefficient in the proportional term:
            </p>} ko={<p>
                이 형태에서는 overshoot를 피할 수 없다. 단위 step 뒤에{" "}
                <M x="\int_0^\infty e \, dt = E(0) = \lim_{s\to0} (m s^2 + K_d s)/(m s^3 + \dots + K_i) = 0"/>이다. 1에서 시작한 오차의 적분이 0이 되려면 오차가 음수가 되는 구간이 있어야
                한다. 새 높이에서도 추가로 필요한 일정한 힘이 없으므로 쌓인 적분이 0으로 돌아와야 하기 때문이다. Setpoint weighting에서는 proportional 항의 목표에 별도의 계수를
                곱한다.
            </p>}/>
            <Equation x="u = u_0 + K_p (b \, z_{\text{ref}} - z) + K_i \int e \, d\tau - K_d \dot z, \qquad \int_0^\infty e \, dt = (1 - b) \frac{K_p}{K_i} \;\text{ (unit step)}" terms={[
                ["b", t("new term: setpoint weight, between 0 and 1", "새로 추가된 항. setpoint weight. 0과 1 사이의 값")], ["u, u_0", t("commanded thrust and feedforward", "명령 추력과 feedforward")], ["z, z_{\\text{ref}}", t("height and target height", "높이와 목표 높이")], ["e", t("error, target minus height, unchanged in the integral", "목표 높이에서 높이를 뺀 오차. 적분에서는 그대로 쓴다")], ["K_p, K_i, K_d", t("gains", "gain")],
            ]}/>
            <T en={<p>
                The poles and the response to disturbances do not depend on b, because b multiplies only the target. It moves the zero of the response to the target to{" "}
                <M x="-K_i/(bK_p)"/>. Table 2 lists the result for the design above.
            </p>} ko={<p>
                b는 목표에만 곱해지므로 pole과 disturbance에 대한 응답은 b에 따라 변하지 않는다. b는 목표에 대한 응답의 zero를 <M x="-K_i/(bK_p)"/>로 옮긴다. 표 2는 위 설계에서의
                결과이다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Unit step of the linear loop with gains (7, 4, 4) and motor lag 0.05 s", "표 2. Gain (7, 4, 4), motor lag 0.05 s인 선형 loop의 단위 step 응답")}</caption>
                <thead><tr><th>b</th><th>overshoot</th><th>{t("2% settling time (s)", "2% settling time (s)")}</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>29.7%</td><td>4.35</td></tr>
                    <tr><th>0.5</th><td>0.0%</td><td>2.10</td></tr>
                    <tr><th>0</th><td>0.0%</td><td>4.58</td></tr>
                </tbody>
            </table>

            <h2>{t("Derivative on the Measurement and Filtering", "측정값의 미분과 filter")}</h2>
            <T en={<p>
                An ideal derivative has two problems. If it acts on the error, a jump of the target gives an impulse, called derivative kick. Differentiating −z instead leaves the
                poles and the response to disturbances unchanged and avoids the impulse, because a mass cannot jump. The second problem is noise. The magnitude of <M x="K_d s"/> at a
                frequency ω is K<sub>d</sub>ω and grows without bound. The controller therefore uses a low-pass filtered derivative:
            </p>} ko={<p>
                이상적인 미분에는 두 가지 문제가 있다. 미분을 오차에 적용하면 목표가 갑자기 바뀔 때 impulse가 나오며, 이를 derivative kick이라고 한다. 대신 −z를 미분하면 pole과
                disturbance에 대한 응답은 그대로이고, 높이는 갑자기 변할 수 없으므로 impulse도 생기지 않는다. 두 번째 문제는 noise이다. 주파수 ω에서 <M x="K_d s"/>의
                크기는 K<sub>d</sub>ω이므로 한없이 커진다. 그래서 제어기에서는 low-pass filter를 거친 미분을 쓴다.
            </p>}/>
            <Equation x="D(s) = -\frac{K_d s}{T_f s + 1} Z(s), \qquad d_k = d_{k-1} + \frac{h}{T_f + h} \Big( -\frac{z_k - z_{k-1}}{h} - d_{k-1} \Big)" terms={[
                ["D(s)", t("derivative term of the thrust, here not the disturbance", "추력의 derivative 항. 여기서는 disturbance가 아니다")], ["T_f", t("new term: time constant of the derivative filter, 0.02 s", "새로 추가된 항. derivative filter의 time constant. 0.02 s")],
                ["d_k", t("new term: filtered rate at sample k, multiplied by the derivative gain afterwards", "새로 추가된 항. sample k에서 filter를 거친 속도의 음수. 뒤에 derivative gain을 곱한다")], ["h", t("sampling period", "sampling period")], ["z_k, Z(s)", t("measured height and its transform", "측정한 높이와 그 transform")],
            ]}/>
            <T en={<p>
                The recursion follows from <M x="T_f \dot d + d = v"/> with the raw rate v, when the derivative is replaced by the backward difference:{" "}
                <M x="T_f (d_k - d_{k-1})/h + d_k = v_k"/>, solved for d<sub>k</sub>. At high frequency the magnitude stays below K<sub>d</sub>/T<sub>f</sub> = 4/0.02 = 200 N per metre. A filtered
                derivative of the error would still react to a step of 3 m with 600 N, while the motors supply at most 20 N. The filter also delays the useful signal. Its phase lag
                arctan(ωT<sub>f</sub>) is 4.8° at 4.2 rad/s, where the loop gain of the PD controller crosses one. A larger T<sub>f</sub> rejects more noise and reduces the phase margin.
            </p>} ko={<p>
                이 recursion은 filter의 식 <M x="T_f \dot d + d = v"/>에서 미분을 backward difference로 바꾸어 얻는다. v는 filter를 거치지 않은 속도이며,{" "}
                <M x="T_f (d_k - d_{k-1})/h + d_k = v_k"/>를 d<sub>k</sub>에 대해 풀면 된다. 높은 주파수에서도 크기는 K<sub>d</sub>/T<sub>f</sub> = 4/0.02 = 200 N/m를 넘지 않는다. 그래도 오차를 미분하면 3 m
                step에 600 N으로 반응하는데, 모터는 20 N까지만 낼 수 있다. Filter는 필요한 신호도 늦춘다. PD 제어기의 loop gain이 1이 되는 4.2 rad/s에서 phase lag
                arctan(ωT<sub>f</sub>)는 4.8°이다. T<sub>f</sub>를 키우면 noise는 더 줄지만 phase margin이 작아진다.
            </p>}/>

            <h2>Integral windup</h2>
            <T en={<p>
                While the thrust is saturated, a larger command has no effect, but the integral keeps growing. The excess must be unwound by an error
                of the opposite sign, which appears as overshoot. For the step of 3 m with gains (6, 4, 4), the first command is 9.81 + 6 · 3 = 27.8 N, above the limit of 20 N, and
                the integral term grows by 4 · 3 = 12 N per second although the actuator can give no more. Åström and Rundqwist (1989) compare several remedies. Two of them are common:
            </p>} ko={<p>
                Actuator saturation이 일어나는 동안에는 명령을 키워도 효과가 없지만 적분은 계속 커진다. 쌓인 적분은 반대 부호의 오차로만 줄어들므로 overshoot가 생긴다.
                Gain (6, 4, 4)로 3 m step을 주면 첫 명령이 9.81 + 6 · 3 = 27.8 N이어서 20 N의 제한을 넘는다. 이때 actuator는 더 낼 힘이 없는데도 integral 항은 1초에 4 ·
                3 = 12 N씩 커진다. Åström과 Rundqwist(1989)는 여러 anti-windup 방법을 비교한다. 자주 쓰는 방법은 두 가지이다.
            </p>}/>
            <T en={<ul>
                <li><b>Conditional integration</b> freezes the integral whenever it would push further into saturation. The implementation uses this method. It has no parameter.</li>
                <li><b>Back-calculation</b> feeds the difference between the actual and the commanded thrust back to the integrator, <M x="\dot I = K_i e + \tfrac{1}{T_t}(T - u)"/>. During saturation with a constant error the integral settles where <M x="u - T = T_t K_i e"/>, so the command stays close to the limit. The tracking time constant T<sub>t</sub> determines how fast it does so.</li>
            </ul>} ko={<ul>
                <li><b>Conditional integration</b>은 적분이 saturation을 심화시키는 방향이면 적분을 멈춘다. 이 페이지의 구현이 쓰는 방법이며 정할 parameter가 없다.</li>
                <li><b>Back-calculation</b>은 실제 추력과 명령한 추력의 차이를 integrator의 입력에 더한다. 식은 <M x="\dot I = K_i e + \tfrac{1}{T_t}(T - u)"/>이다. 오차가 일정한 채로 saturation이 이어지면 적분은 <M x="u - T = T_t K_i e"/>인 값에 머물므로 명령이 제한값 근처를 유지한다. Tracking time constant T<sub>t</sub>는 이 값에 도달하는 속도를 정한다.</li>
            </ul>}/>

            <Algorithm code={`def pid_step(z_ref, z):
    e ← z_ref − z
    d ← low-pass filter of −(z − z_prev) / Δt          # 1
    I_new ← I + K_i e Δt
    u ← u₀ + K_p e + I_new + K_d d                     # 2
    T ← clip(u, 0, T_max)                              # 3
    if T = u or (u − T) e < 0:                         # 4
        I ← I_new
    return T`} steps={[
                {
                    en: "The derivative is taken from the measurement, so a step in the reference causes no impulse. The filter limits the amplification of noise.",
                    ko: "측정값을 미분하므로 reference가 계단처럼 바뀌어도 impulse가 생기지 않는다. Filter는 noise의 증폭을 제한한다.",
                },
                {
                    en: "The feedforward u₀ is the hover thrust of the nominal mass.",
                    ko: "Feedforward u₀는 nominal mass의 hover thrust이다.",
                },
                {
                    en: "The thrust is limited by the actuator.",
                    ko: "Thrust는 actuator의 범위로 제한된다.",
                },
                {
                    en: "The integral is updated only if the thrust is not saturated or the error drives it out of saturation. This is conditional integration, an anti-windup method.",
                    ko: "Thrust에 saturation이 없거나 오차가 saturation에서 벗어나는 방향일 때만 적분을 갱신한다. 이 anti-windup 방법을 conditional integration이라고 한다.",
                },
            ]}/>

            <T en={<p>
                Each step costs a few multiplications and stores three numbers. Two details of the discrete form matter. The integral is stored as the sum of Kᵢe Δt and not
                of e Δt, so a change of Kᵢ during operation causes no jump of the thrust. The product of gain and sampling period must stay small. Holding the output for a
                period Δt acts like a delay of about Δt/2, and the next page determines the period at which the loop becomes unstable.
            </p>} ko={<p>
                한 step의 계산은 곱셈 몇 번이고 저장하는 값은 세 개이다. 이산화한 형태에서는 두 가지를 주의해야 한다. 적분은 e Δt의 합이 아니라 Kᵢe Δt의 합으로 저장한다. 그러면
                동작 중에 Kᵢ를 바꾸어도 추력이 갑자기 변하지 않는다. 또한 sampling period는 충분히 짧아야 한다. 출력을 Δt 동안 유지하면 약 Δt/2의 delay와 같은 효과가 있으며, loop가
                불안정해지는 주기는 다음 페이지에서 구한다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><PidLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 3. Step of 3 m, payload of 0.4 kg attached at 5 s, simulation step 0.01 s", "표 3. 3 m step, 5초에 0.4 kg payload, 시뮬레이션 간격 0.01초")}</caption>
                <thead><tr><th><M x="(K_p, K_i, K_d)"/></th><th>overshoot</th><th>{t("error at 5 s (m)", "5초의 오차(m)")}</th><th>{t("error at 10 s (m)", "10초의 오차(m)")}</th></tr></thead>
                <tbody>
                    <tr><th>P (6, 0, 0)</th><td colSpan={3}>{t("unstable", "불안정")}</td></tr>
                    <tr><th>PD (6, 0, 4)</th><td>0.1%</td><td>0.000</td><td>−0.654</td></tr>
                    <tr><th>PID (6, 4, 4)</th><td>23.9%</td><td>−0.007</td><td>0.015</td></tr>
                    <tr><th>{t("PID without anti-windup", "anti-windup 없는 PID")}</th><td>34.4%</td><td>−0.015</td><td>0.015</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The steady-state error of PD equals the prediction 0.4 × 9.81 / 6 = 0.654 m. The integral removes it at the price of overshoot, since
                the step itself also charges the integral.
            </p>} ko={<p>
                PD의 steady-state error는 예측값 0.4 × 9.81 / 6 = 0.654 m와 같다. Integral 항은 이 오차를 없애지만, step 응답 중에도 적분이 쌓이므로
                overshoot가 늘어난다.
            </p>}/>

            <T en={<p>
                Table 4 shows the gains of the pole placement example in the same simulation. For a step of 0.5 m the thrust does not saturate, and the overshoot of 27.2% is close to the
                29.7% of the linear loop. The filter accounts for most of the difference. With the filter included, the linear loop gives 27.8%. For 3 m the integral is frozen during the initial
                saturation, so conditional integration even lowers the overshoot.
            </p>} ko={<p>
                표 4는 pole placement 예제의 gain을 같은 시뮬레이션에 넣은 결과이다. 0.5 m step에서는 saturation이 일어나지 않으며, overshoot 27.2%는 선형 loop의 29.7%에 가깝다.
                차이는 대부분 filter에서 온다. Filter까지 넣은 선형 loop의 값은 27.8%이다. 3 m step에서는 처음에 saturation이 일어나는 동안 적분이 멈추므로, conditional
                integration을 쓴 쪽의 overshoot가 0.5 m일 때보다도 작다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Gains (7, 4, 4), no payload, simulated for 10 s with a step of 0.01 s", "표 4. Gain (7, 4, 4), payload 없음. 0.01 s 간격으로 10 s 동안 시뮬레이션")}</caption>
                <thead><tr><th>{t("step (m)", "step (m)")}</th><th>anti-windup</th><th>overshoot</th><th>{t("time at a thrust limit (s)", "추력 제한에 걸린 시간(s)")}</th><th>{t("largest integral term (N)", "integral 항의 최댓값(N)")}</th></tr></thead>
                <tbody>
                    <tr><th>0.5</th><td>{t("yes", "사용")}</td><td>27.2%</td><td>0</td><td>1.00</td></tr>
                    <tr><th>3</th><td>{t("yes", "사용")}</td><td>19.2%</td><td>0.28</td><td>4.20</td></tr>
                    <tr><th>3</th><td>{t("no", "사용 안 함")}</td><td>31.6%</td><td>0.34</td><td>7.06</td></tr>
                </tbody>
            </table>

            <h2>{t("Tuning without a Model", "모델 없이 하는 tuning")}</h2>
            <T en={<p>
                Pole placement needs m. Ziegler and Nichols (1942) tuned a controller from an experiment. In their closed-loop method only the proportional term is used, and its
                gain is raised until the output oscillates with constant amplitude. This gain is the ultimate gain K<sub>u</sub>, and the period of the oscillation is the ultimate period T<sub>u</sub>. The PID
                settings are
            </p>} ko={<p>
                Pole placement에는 m의 값이 필요하다. Ziegler와 Nichols(1942)는 실험으로 제어기를 tuning하는 방법을 제시했다. Closed-loop 방법에서는 proportional 항만 쓰고 gain을 키워
                출력이 일정한 진폭으로 진동하게 한다. 이때의 gain을 ultimate gain K<sub>u</sub>, 진동의 주기를 ultimate period T<sub>u</sub>라고 한다. PID의 설정값은 다음과 같다.
            </p>}/>
            <Equation x="K_p = 0.6 K_u, \qquad T_i = \frac{T_u}{2}, \qquad T_d = \frac{T_u}{8}" terms={[
                ["K_u, T_u", t("new terms: ultimate gain and ultimate period", "새로 추가된 항. ultimate gain과 ultimate period")], ["K_p", t("proportional gain", "proportional gain")], ["T_i, T_d", t("integral time and derivative time", "integral time과 derivative time")],
            ]}/>
            <Example title={<M x="G(s) = 1/(s+1)^3"/>}>
                <T en={<ol>
                    <li>With proportional control the closed-loop poles satisfy (s + 1)³ + K = 0. At the limit s = jω, the imaginary part 3ω − ω³ = 0 gives ω = √3, and the real part 1 − 3ω² + K = 0 gives K<sub>u</sub> = 8. The period is T<sub>u</sub> = 2π/√3 = 3.63 s.</li>
                    <li>The settings are Kₚ = 4.8, T<sub>i</sub> = 1.81 s, T<sub>d</sub> = 0.453 s.</li>
                    <li>The resulting closed loop has the poles −0.40 ± 1.43j, with damping ratio 0.27, and a pair near −1.10. With the derivative on the error the step response overshoots by 40.6% and settles to 2% in 9.4 s. The maximum sensitivity, defined on the page on stability margins, is 2.13.</li>
                </ol>} ko={<ol>
                    <li>Proportional 제어만 쓰면 closed-loop pole은 (s + 1)³ + K = 0의 근이다. 한계인 s = jω에서 허수부 3ω − ω³ = 0으로 ω = √3을 얻고, 실수부 1 − 3ω² + K = 0으로 K<sub>u</sub> = 8을 얻는다. 주기는 T<sub>u</sub> = 2π/√3 = 3.63 s이다.</li>
                    <li>설정값은 Kₚ = 4.8, T<sub>i</sub> = 1.81 s, T<sub>d</sub> = 0.453 s이다.</li>
                    <li>이 closed loop의 pole은 damping ratio가 0.27인 −0.40 ± 1.43j와 −1.10 근처의 한 쌍이다. 미분을 오차에 적용하면 step 응답의 overshoot는 40.6%이고 2% settling time은 9.4 s이다. Stability margin 페이지에서 정의하는 maximum sensitivity는 2.13이다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                The strong oscillation is intended by the rule, which aims at an amplitude ratio of 1/4 between successive peaks. For a second-order response this corresponds to{" "}
                <M x="e^{-2\pi\zeta/\sqrt{1-\zeta^2}} = 1/4"/>, that is ζ = 0.22, which is low for most robots. The settings are therefore starting values. The experiment also needs a finite
                ultimate gain. The altitude loop has none, because proportional control alone is unstable for every Kₚ &gt; 0, as shown above. For such a plant the gains are chosen from a
                model, or the derivative gain is raised first until the loop is well damped, then Kₚ, and Kᵢ last and only as far as the disturbances require.
            </p>} ko={<p>
                진동이 큰 것은 이 규칙의 목표 때문이다. 규칙은 이웃한 peak의 amplitude ratio가 1/4이 되도록 만들어졌다. 2차 응답에서 이는{" "}
                <M x="e^{-2\pi\zeta/\sqrt{1-\zeta^2}} = 1/4"/>, 즉 ζ = 0.22에 해당하며 대부분의 로봇에는 너무 작다. 따라서 이 설정값은 시작값으로만 쓴다. 또한 유한한 ultimate gain이
                있어야 실험을 할 수 있다. 앞에서 본 것처럼 고도 제어 loop는 proportional 제어만으로는 모든 Kₚ &gt; 0에서 불안정하므로 ultimate gain이 없다. 이런 plant에서는 모델로 gain을
                정하거나, 먼저 derivative gain을 키워 damping을 충분히 확보한 다음 Kₚ를 키우고, Kᵢ는 마지막에 disturbance를 없애는 데 필요한 만큼만 키운다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Three gains cannot express coupled dynamics with several inputs, and three gains place at most three poles. A plant with a flexible mode or a long time delay needs a
                controller of higher order. The limits of the system enter only through heuristics such as anti-windup, and nothing in the design prevents the height from passing a
                ceiling. Tuning rules (Ang et al., 2005, give a survey) provide starting values and no optimality. LQR replaces the gains by a cost function, and MPC adds the constraints.
                The integral term removes the effect of a constant disturbance only. <Link to={to("/algo/sliding-mode")}>Sliding mode control</Link> treats a varying disturbance with a known bound.
            </p>} ko={<p>
                Gain 세 개로는 입력이 여러 개인 결합된 dynamics를 표현할 수 없고, 원하는 자리에 놓을 수 있는 pole도 세 개까지이다. Flexible mode나 긴 time delay가 있는 plant에는
                차수가 더 높은 제어기가 필요하다. 시스템의 제한은 anti-windup과 같은 경험적 방법으로만 반영되며, 높이가 천장을 넘지 않게 하는 조건은 설계에 들어 있지 않다. Tuning
                rule(Ang et al., 2005에 정리되어 있다)은 시작값을 줄 뿐 optimality를 보장하지 않는다. LQR은 gain 대신 비용 함수를 정하게 하고, MPC는 여기에 제약을 더한다.
                Integral term은 상수 disturbance의 영향만 없앤다. 변하지만 bound를 아는 disturbance는 <Link to={to("/algo/sliding-mode")}>sliding mode control</Link>로 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/pid.py", code: python}, {path: "document/src/engine/pid.ts", code: typescript}]}/>
            <References works={["murray", "franklin", "rundqwist", "ziegler", "ang"]}/>
        </>
    )
}

export default Pid
