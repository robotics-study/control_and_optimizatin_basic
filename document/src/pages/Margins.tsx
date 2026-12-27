import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import MarginLab from "../views/MarginLab"
import python from "../../../python/copt/control/margins.py?raw"
import typescript from "../engine/margins.ts?raw"

const Margins = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A stable loop may become unstable when the actual plant differs from the model. Stability margins state how much gain error, phase
                lag or time delay the loop tolerates. They follow from the Nyquist criterion (Nyquist, 1932), which decides closed-loop stability from
                the frequency response of the open loop.
            </p>} ko={<p>
                Loop가 안정하더라도 실제 plant가 모델과 다르면 불안정해질 수 있다. Stability margin은 loop가 견딜 수 있는 gain의 오차, phase lag,
                time delay의 크기이다. 이 값은 open loop의 frequency response로 closed loop의 안정성을 판별하는 Nyquist criterion(Nyquist,
                1932)에서 나온다.
            </p>}/>

            <h2>Loop transfer function</h2>
            <T en={<p>
                The loop transfer function L is the product of controller and plant. For the altitude loop with a time delay T in the
                measurement or in the actuator,
            </p>} ko={<p>
                Loop transfer function L은 제어기와 plant의 곱이다. 측정이나 actuator에 time delay T가 있는 고도 제어 loop에서는 다음과 같다.
            </p>}/>
            <Equation x="L(s) = \frac{K_d s^2 + K_p s + K_i}{m s^3 (\tau_m s + 1)} \, e^{-sT}, \qquad S(s) = \frac{1}{1 + L(s)}" terms={[
                ["L", t("new term: loop transfer function", "새로 추가된 항. loop transfer function")], ["S", t("new term: sensitivity function", "새로 추가된 항. sensitivity function")],
                ["K_p, K_i, K_d", t("PID gains", "PID gain")], ["m, \\tau_m", t("mass 1 kg and motor time constant 0.05 s", "질량 1 kg, 모터의 time constant 0.05 s")], ["T", t("new term: time delay", "새로 추가된 항. time delay")],
            ]}/>
            <T en={<p>
                The closed-loop poles are the solutions of 1 + L(s) = 0. The loop is on the boundary of stability if L(jω) = −1 for some
                frequency ω, so −1 is called the critical point.
            </p>} ko={<p>
                Closed-loop pole은 1 + L(s) = 0의 해이다. 어떤 주파수 ω에서 L(jω) = −1이면 안정과 불안정의 경계에 있으므로, −1을 critical
                point라고 한다.
            </p>}/>

            <h2>Nyquist criterion</h2>
            <Equation x="Z = N + P" terms={[
                ["Z", t("number of closed-loop poles in the right half-plane, zero for a stable loop", "right half-plane에 있는 closed-loop pole의 수. 안정한 loop에서는 0")],
                ["N", t("number of clockwise encirclements of −1 by L along the Nyquist contour", "Nyquist contour를 따라 L이 −1을 시계 방향으로 감는 횟수")],
                ["P", t("number of poles of L in the right half-plane", "right half-plane에 있는 L의 pole의 수")],
            ]}/>
            <T en={<p>
                The criterion is an application of the argument principle to 1 + L. The poles of L at the origin are avoided by a small indentation
                of the contour, and P = 0 here. Unlike the Routh–Hurwitz criterion it remains valid with a time delay, and it can be applied to a
                measured frequency response without a model.
            </p>} ko={<p>
                이 criterion은 1 + L에 argument principle을 적용한 것이다. 원점에 있는 L의 pole은 contour를 작게 우회시켜 피하며, 여기서는
                P = 0이다. Routh–Hurwitz criterion과 달리 time delay가 있어도 성립하고, 모델 없이 측정한 frequency response에도 적용할 수 있다.
            </p>}/>

            <h2>Stability margins</h2>
            <Equation x="\varphi_m = \pi + \arg L(j\omega_{gc}), \quad |L(j\omega_{gc})| = 1, \qquad g_m = \frac{1}{|L(j\omega_{pc})|}, \quad \arg L(j\omega_{pc}) = -\pi" terms={[
                ["\\varphi_m", t("new term: phase margin", "새로 추가된 항. phase margin")], ["g_m", t("new term: gain margin", "새로 추가된 항. gain margin")],
                ["\\omega_{gc}", t("gain crossover frequency", "gain crossover frequency")], ["\\omega_{pc}", t("phase crossover frequency", "phase crossover frequency")], ["L", t("loop transfer function", "loop transfer function")],
            ]}/>
            <T en={<p>
                A delay lowers the phase by ωT and leaves the magnitude unchanged. The delay margin is the delay that uses up the phase margin. The
                maximum sensitivity <M x="M_S"/> is the inverse of the smallest distance between L(jω) and −1, and it bounds the other margins from
                below:
            </p>} ko={<p>
                Time delay는 크기를 바꾸지 않고 phase를 ωT만큼 낮춘다. Delay margin은 phase margin이 0이 되는 delay이다. Maximum sensitivity
                <M x="M_S"/>는 L(jω)와 −1 사이의 최소 거리의 역수이며, 다른 margin의 하한을 준다.
            </p>}/>
            <Equation x="T_m = \frac{\varphi_m}{\omega_{gc}}, \qquad M_S = \max_\omega |S(j\omega)|, \qquad g_m \ge \frac{M_S}{M_S - 1}, \quad \varphi_m \ge 2 \arcsin \frac{1}{2 M_S}" terms={[
                ["T_m", t("new term: delay margin", "새로 추가된 항. delay margin")], ["M_S", t("new term: maximum sensitivity", "새로 추가된 항. maximum sensitivity")],
                ["\\varphi_m, g_m", t("phase margin and gain margin", "phase margin과 gain margin")], ["\\omega_{gc}", t("gain crossover frequency", "gain crossover frequency")], ["S", t("sensitivity function", "sensitivity function")],
            ]}/>
            <T en={<p>
                If the magnitude of L equals one at several frequencies, the delay margin is the smallest of the values φ/ω. For a conditionally
                stable loop there is also a lower limit of the gain, which the table lists together with the upper one.
            </p>} ko={<p>
                L의 크기가 1이 되는 주파수가 여러 개이면 φ/ω 가운데 가장 작은 값이 delay margin이다. Conditionally stable인 loop에는 gain의
                하한도 있으며, 표에 상한과 함께 적었다.
            </p>}/>

            <Algorithm code={`def stability_margins(L):
    evaluate |L(jω)| and the continuous phase φ(ω) on a grid
    for each ω with |L(jω)| = 1:                        # 1
        T_m ← min(T_m, (π + φ(ω)) / ω)                  # 2
    for each ω with φ(ω) = −π − 2πk:                    # 3
        g ← 1 / |L(jω)|
        upper ← min(upper, g) if g > 1
        lower ← max(lower, g) if g < 1
    M_S ← max |1 / (1 + L(jω))| over the grid           # 4`} steps={[
                {
                    en: "Sign changes on a logarithmic frequency grid locate the crossings, and bisection refines them.",
                    ko: "로그 간격의 주파수 격자에서 부호가 바뀌는 구간을 찾고 bisection으로 정밀하게 구한다.",
                },
                {
                    en: "The delay margin is the smallest over all gain crossover frequencies. The phase margin is reported at the same frequency.",
                    ko: "Delay margin은 모든 gain crossover frequency에서 구한 값 가운데 가장 작은 값이다. Phase margin은 같은 주파수에서 구한다.",
                },
                {
                    en: "With a time delay the phase decreases without bound, so the curve can cross the negative real axis several times.",
                    ko: "Time delay가 있으면 phase가 한없이 감소하므로 곡선이 negative real axis를 여러 번 지날 수 있다.",
                },
                {
                    en: "The maximum sensitivity is the inverse of the smallest distance between L(jω) and −1.",
                    ko: "Maximum sensitivity는 L(jω)와 −1 사이 거리의 최솟값의 역수이다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><MarginLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en={<>Table 1. Stability margins of the altitude loop (<M x="K_p = 6, K_d = 4"/>). The gain range is the factor on L for which the loop stays stable.</>} ko={<>표 1. 고도 제어 loop의 stability margin(<M x="K_p = 6, K_d = 4"/>). Gain 범위는 loop가 안정한 동안 L에 곱할 수 있는 배수이다.</>}/></caption>
                <thead><tr><th>Kᵢ</th><th>T (s)</th><th>φₘ</th><th>Tₘ (s)</th><th>{t("gain range", "gain 범위")}</th><th>M<sub>S</sub></th></tr></thead>
                <tbody>
                    <tr><th>0</th><td>0</td><td>58.4°</td><td>0.245</td><td>0 – ∞</td><td>1.18</td></tr>
                    <tr><th>4</th><td>0</td><td>56.8°</td><td>0.250</td><td>0.18 – ∞</td><td>1.18</td></tr>
                    <tr><th>4</th><td>0.05</td><td>45.4°</td><td>0.200</td><td>0.20 – 5.13</td><td>1.50</td></tr>
                    <tr><th>4</th><td>0.1</td><td>34.1°</td><td>0.150</td><td>0.21 – 2.68</td><td>2.03</td></tr>
                    <tr><th>20</th><td>0</td><td>11.9°</td><td>0.082</td><td>0.90 – ∞</td><td>10.52</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The tests of the repository simulate the loop with a delay 0.02 s below and above the delay margin. The oscillation decays in the
                first case and grows in the second. For Kᵢ = 20 the poles are in the left half-plane, but the phase margin of 11.9° and
                <M x="M_S"/> = 10.5 show that the loop is not robust. Åström and Murray (2021) recommend a phase margin of 30° to 60° and a stability margin <M x="1/M_S"/> of 0.5 to 0.8.
            </p>} ko={<p>
                저장소의 테스트에서는 delay margin보다 0.02 s 작은 delay와 0.02 s 큰 delay로 loop를 시뮬레이션한다. 앞의 경우에는 진동이
                줄어들고 뒤의 경우에는 커진다. Kᵢ = 20이면 pole은 모두 left half-plane에 있지만, phase margin이 11.9°이고 <M x="M_S"/>가 10.5이므로
                robustness가 부족하다. Åström and Murray(2021)는 phase margin 30°–60°, stability margin <M x="1/M_S"/> 0.5–0.8을 권장한다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Gain margin and phase margin each vary one quantity alone. A loop can have large values of both and still come close to −1 for a
                simultaneous change, which <M x="M_S"/> detects. For systems with several inputs the margins of the individual loops do not guarantee
                robustness. LQR has guaranteed margins, and an observer in the loop removes the guarantee (Doyle, 1978). Actuator saturation
                is outside this linear analysis.
            </p>} ko={<p>
                Gain margin과 phase margin은 각각 한 가지만 변하는 경우를 다룬다. 두 값이 모두 커도 gain과 phase가 함께 변하면 L이 −1에 가까워질 수
                있으며, 이는 <M x="M_S"/>로 확인한다. 입력이 여러 개인 시스템에서는 loop별 margin이 robustness를 보장하지 않는다. LQR에는 보장된 margin이
                있지만, observer를 함께 쓰면 이 보장이 사라진다(Doyle, 1978). Actuator saturation은 이 선형 분석으로 다룰 수 없다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/margins.py", code: python}, {path: "document/src/engine/margins.ts", code: typescript}]}/>
            <References works={["nyquist", "murray", "doyle"]}/>
        </>
    )
}

export default Margins
