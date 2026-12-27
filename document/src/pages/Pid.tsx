import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import PidLab from "../views/PidLab"
import python from "../../../python/copt/control/pid.py?raw"
import typescript from "../engine/pid.ts?raw"

const Pid = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The PID controller computes the input from the present error, its integral and its derivative. It needs no model of the plant beyond a
                few gains. This page analyses the role of each term for the altitude of a multirotor and treats actuator saturation, which the
                textbook form ignores.
            </p>} ko={<p>
                PID 제어기는 현재 오차와 그 적분, 미분으로 입력을 계산한다. Gain 몇 개 외에는 plant의 모델이 필요 없다. 이 페이지에서는 multirotor의
                고도 제어에서 각 항의 역할을 분석하고, 교과서의 기본형이 다루지 않는 actuator saturation을 함께 다룬다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="u(t) = u_0 + K_p e(t) + K_i \int_0^t e(\tau) \, d\tau - K_d \dot z(t), \qquad e = z_{\text{ref}} - z" terms={[
                ["u", t("commanded thrust", "명령 추력")], ["u_0", t("feedforward, here the weight without payload", "feedforward. 여기서는 payload가 없을 때의 무게")],
                ["e", t("height error", "높이 오차")], ["z, z_{\\text{ref}}", t("height and target height", "높이와 목표 높이")],
                ["K_p, K_i, K_d", t("proportional, integral and derivative gains", "비례, 적분, 미분 gain")],
            ]}/>
            <T en={<p>
                The derivative acts on the measurement and not on the error, so a jump of the target causes no derivative kick. It is low-pass filtered with a
                time constant of 0.02 s because differentiation amplifies noise. The plant is a mass with motor lag:
            </p>} ko={<p>
                미분은 오차가 아니라 측정값에 적용한다. 그러면 목표가 갑자기 바뀌어도 derivative kick이 생기지 않는다. 미분은 noise를 키우므로 time constant 0.02초의
                low-pass filter를 거친다. Plant는 motor lag가 있는 point mass이다.
            </p>}/>
            <Equation x="(m + m_\ell) \, \ddot z = T - (m + m_\ell) g, \qquad \tau_m \dot T = \operatorname{sat}(u) - T" terms={[
                ["m", t("mass of the vehicle, 1 kg", "기체의 질량. 1 kg")], ["m_\\ell", t("unknown payload", "제어기가 모르는 payload의 질량")], ["T", t("actual thrust", "실제 추력")],
                ["\\tau_m", t("time constant of the motors, 0.05 s", "모터의 time constant. 0.05초")], ["\\operatorname{sat}", t("limits of 0 and 20 N", "0 N과 20 N의 제한")],
                ["g", t("gravitational acceleration", "중력 가속도")],
            ]}/>

            <h2>{t("Analysis", "분석")}</h2>
            <T en={<p>
                Without saturation, filter and payload the closed loop has the characteristic polynomial{" "}
                <M x="m\tau_m s^4 + m s^3 + K_d s^2 + K_p s + K_i"/>. The Routh–Hurwitz criterion gives the stability conditions
            </p>} ko={<p>
                Saturation, filter, payload가 없을 때 closed loop의 characteristic polynomial은 <M x="m\tau_m s^4 + m s^3 + K_d s^2 + K_p s + K_i"/>이다. Routh–Hurwitz criterion으로 안정 조건을 얻는다.
            </p>}/>
            <Equation x="K_d > \tau_m K_p, \qquad (K_d - \tau_m K_p) K_p > m K_i > 0" terms={[
                ["\\tau_m", t("time constant of the motors", "모터의 time constant")], ["m", t("mass", "질량")], ["K_p, K_i, K_d", t("gains, with Kₚ > 0", "gain. Kₚ > 0")],
            ]}/>
            <T en={<ul>
                <li><b>P.</b> With <M x="K_d = 0"/> the first condition fails for every Kₚ &gt; 0. A mass has no damping of its own, and the motor lag turns the undamped oscillation into a growing one.</li>
                <li><b>D.</b> The derivative supplies the damping. Without a payload PD control settles without steady-state error, because u₀ already carries the weight.</li>
                <li><b>I.</b> Under a constant disturbance the PD loop rests where Kₚe balances it, at the error <M x="e = m_\ell g / K_p"/>. The integral grows until the error vanishes.</li>
            </ul>} ko={<ul>
                <li><b>P.</b> <M x="K_d = 0"/>이면 어떤 Kₚ &gt; 0에서도 첫 번째 조건이 깨진다. Point mass에는 자체 damping이 없으며, motor lag 때문에 진동이 점점 커진다.</li>
                <li><b>D.</b> Derivative 항이 damping을 제공한다. Payload가 없으면 u₀이 이미 무게를 지탱하므로 PD 제어도 steady-state error 없이 수렴한다.</li>
                <li><b>I.</b> 일정한 disturbance가 있으면 PD closed loop는 Kₚe가 disturbance와 같아지는 곳, 즉 오차가 <M x="e = m_\ell g / K_p"/>인 곳에서 멈춘다. Integral 항은 이 오차가 없어질 때까지 커진다.</li>
            </ul>}/>

            <h2>Integral windup</h2>
            <T en={<p>
                While the thrust is saturated, a larger command has no effect, but the integral keeps growing. The excess must be unwound by an error
                of the opposite sign, which appears as overshoot. The implementation freezes the integral whenever it would push further into
                saturation (conditional integration).
            </p>} ko={<p>
                Actuator saturation이 일어나는 동안에는 명령을 키워도 효과가 없지만 적분은 계속 커진다. 쌓인 적분은 반대 부호의 오차로만 줄어들므로 overshoot가 생긴다.
                구현에서는 적분이 saturation을 심화시키는 방향이면 적분을 멈춘다(conditional integration).
            </p>}/>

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

            <h2>Demo</h2>
            <DemoBoundary><PidLab/></DemoBoundary>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <caption>{t("Table 1. Step of 3 m, payload of 0.4 kg attached at 5 s, simulation step 0.01 s", "표 1. 3 m step, 5초에 0.4 kg payload, 시뮬레이션 간격 0.01초")}</caption>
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

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Three gains cannot express coupled dynamics with several inputs, and the limits of the system enter only through heuristics such as
                anti-windup. Tuning rules (Ziegler and Nichols, 1942; Ang et al., 2005) give starting values and no optimality. LQR replaces the
                gains by a cost function, and MPC adds the constraints.
            </p>} ko={<p>
                Gain 세 개로는 입력이 여러 개인 결합된 dynamics를 표현할 수 없고, 시스템의 제한은 anti-windup과 같은 경험적 방법으로만 반영된다.
                Tuning rule(Ziegler와 Nichols, 1942; Ang et al., 2005)은 시작값을 줄 뿐 optimality를 보장하지 않는다. LQR은 gain 대신 비용 함수를
                정하게 하고, MPC는 여기에 제약을 더한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/pid.py", code: python}, {path: "document/src/engine/pid.ts", code: typescript}]}/>
            <References works={["murray", "ziegler", "ang"]}/>
        </>
    )
}

export default Pid
