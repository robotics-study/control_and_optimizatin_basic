import {Link} from "react-router-dom"
import {response} from "../engine/margins"
import {Loop} from "../engine/poles"
import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import Chart from "../ui/Chart"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {Example, Proof, Theorem} from "../ui/Statement"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import MarginLab from "../views/MarginLab"
import python from "../../../python/copt/control/margins.py?raw"
import typescript from "../engine/margins.ts?raw"

const BAND = Array.from({length: 600}, (_, i) => (i + 1) / 20)      // rad/s

const logSensitivity = (k: Loop) => BAND.map((w) => {
    const [re, im] = response(k, 0, w)
    return -Math.log(Math.hypot(1 + re, im))
})

const Margins = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The poles tell whether a loop is stable for the model. They do not tell how much the plant may differ from the model before stability is lost, and with a time delay the
                characteristic equation is no longer a polynomial. This page starts from the frequency response of the open loop, which may be computed or measured. It asks whether the closed
                loop is stable, and how much gain error, phase lag or time delay it tolerates. The first question is answered by the Nyquist criterion (Nyquist, 1932), the second by the distance of
                the same curve from one point.
            </p>} ko={<p>
                Pole을 보면 모델에서 loop가 안정한지 알 수 있다. 그러나 plant가 모델과 얼마나 달라도 안정성이 유지되는지는 알 수 없고, time delay가 있으면 characteristic equation이
                다항식이 아니어서 pole을 구하기도 어렵다. 이 페이지에서는 계산하거나 측정한 open loop의 frequency response를 출발점으로 삼는다. 이로부터 closed loop가 안정한지, gain의
                오차와 phase lag, time delay를 얼마나 견디는지를 구한다. 첫 번째 문제에는 Nyquist criterion(Nyquist, 1932)이 답하고, 두 번째 문제의 답은 같은 곡선과 한 점 사이의
                거리에서 나온다.
            </p>}/>

            <h2>Loop transfer function</h2>
            <T en={<p>
                The loop transfer function L is the product of controller and plant. For the altitude loop with a time delay T in the
                measurement or in the actuator,
            </p>} ko={<p>
                Loop transfer function L은 제어기와 plant의 곱이다. 측정이나 actuator에 time delay T가 있는 고도 제어 loop에서는 다음과 같다.
            </p>}/>
            <Equation x="L(s) = \frac{K_d s^2 + K_p s + K_i}{m s^3 (\tau_m s + 1)} \, e^{-sT}, \qquad S(s) = \frac{1}{1 + L(s)}, \qquad \mathcal{T}(s) = \frac{L(s)}{1 + L(s)}" terms={[
                ["L", t("new term: loop transfer function", "새로 추가된 항. loop transfer function")], ["S", t("new term: sensitivity function", "새로 추가된 항. sensitivity function")], ["\\mathcal{T}", t("new term: complementary sensitivity function, not the delay T", "새로 추가된 항. complementary sensitivity function. Delay T와 다르다")],
                ["K_p, K_i, K_d", t("PID gains", "PID gain")], ["m, \\tau_m", t("mass 1 kg and motor time constant 0.05 s", "질량 1 kg, 모터의 time constant 0.05 s")], ["T", t("new term: time delay", "새로 추가된 항. time delay")],
            ]}/>
            <T en={<p>
                Both functions describe what feedback does. Let the plant P be driven by the controller output and a disturbance d, and let the controller C receive r − y − n with the measurement
                noise n. Then y = P(C(r − y − n) + d), and solving for y gives the error
            </p>} ko={<p>
                두 함수는 feedback의 효과를 나타낸다. Plant P에는 제어기의 출력과 disturbance d가 들어가고, 제어기 C는 measurement noise n이 섞인 r − y − n을 받는다고 하자. 그러면 y =
                P(C(r − y − n) + d)이고, y에 대해 풀어 오차를 구하면 다음과 같다.
            </p>}/>
            <Equation x="r - y = S\,r - S P\,d + \mathcal{T} n, \qquad S + \mathcal{T} = 1, \qquad \frac{d\mathcal{T}}{\mathcal{T}} = S \, \frac{dL}{L}" terms={[
                ["r, y, d, n", t("reference, output, disturbance at the plant input and measurement noise", "reference, 출력, plant 입력에 더해지는 disturbance, measurement noise")], ["P", t("plant, with L = PC", "plant. L = PC")], ["S, \\mathcal{T}", t("sensitivity and complementary sensitivity function", "sensitivity function과 complementary sensitivity function")], ["L", t("loop transfer function", "loop transfer function")],
            ]}/>
            <T en={<p>
                Feedback multiplies the effect of a disturbance by S, compared with the open loop. The last relation follows from <M x="d\mathcal{T}/dL = 1/(1+L)^2"/>, and it explains the name: S is
                the factor by which a relative error of the plant appears in the closed loop. A large L makes S small, which is wanted at low frequency. The identity S + 𝒯 = 1 shows the price. Where S is
                small, 𝒯 is close to 1 and the measurement noise passes to the output. At high frequency, where noise and model errors dominate, |L| must be small. The loop is
                critical in between, near |L| = 1, where L may come close to −1.
            </p>} ko={<p>
                Feedback을 쓰면 disturbance의 영향이 open loop에 비해 S배가 된다. 마지막 식은 <M x="d\mathcal{T}/dL = 1/(1+L)^2"/>에서 나오며, sensitivity라는 이름을 설명해 준다. S는 plant의
                상대 오차가 closed loop에 나타나는 비율이다. L이 크면 S가 작아지므로 낮은 주파수에서는 L을 크게 한다. 그 대가는 S + 𝒯 = 1에서 알 수 있다. S가 작은 곳에서는 𝒯가 1에 가까우므로
                measurement noise가 출력에 그대로 나타난다. Noise와 model error가 큰 높은 주파수에서는 |L|이 작아야 한다. 그 사이의 |L| = 1 근처에서는 L이 −1에 가까워질 수 있어 이 구간이
                안정성을 좌우한다.
            </p>}/>
            <T en={<p>
                The closed-loop poles are the solutions of 1 + L(s) = 0. The loop is on the boundary of stability if L(jω) = −1 for some
                frequency ω, so −1 is called the critical point.
            </p>} ko={<p>
                Closed-loop pole은 1 + L(s) = 0의 해이다. 어떤 주파수 ω에서 L(jω) = −1이면 안정과 불안정의 경계에 있으므로, −1을 critical
                point라고 한다.
            </p>}/>

            <h2>Nyquist criterion</h2>
            <T en={<p>
                The closed loop is stable if 1 + L has no zero in the right half-plane. The number of zeros of a function inside a closed curve can be read from its values on the curve:
            </p>} ko={<p>
                1 + L의 zero가 right half-plane에 없으면 closed loop는 안정하다. 닫힌 곡선 안에 있는 zero의 수는 곡선 위에서의 함숫값만으로 알 수 있다.
            </p>}/>
            <Theorem title="argument principle">
                <T en={<p>
                    Let F be analytic inside and on a simple closed curve Γ except for finitely many poles inside, and let F have no zeros or poles on Γ. As s traverses Γ once clockwise, F(s) encircles the origin
                    clockwise Z − P times, where Z and P are the numbers of zeros and poles of F inside Γ, counted with multiplicity.
                </p>} ko={<p>
                    함수 F가 단순 닫힌 곡선 Γ의 위와 내부에서, 내부에 있는 유한개의 pole을 제외하고 해석적이며, Γ 위에는 zero와 pole이 없다고 하자. s가 Γ를 시계 방향으로 한 바퀴 돌면
                    F(s)는 원점을 시계 방향으로 Z − P번 감는다. Z와 P는 Γ 내부에 있는 F의 zero와 pole의 수이며 중복도까지 센다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Near a zero of multiplicity k, F = (s − z₀)<sup>k</sup>g(s) with g(z₀) ≠ 0, so F′/F = k/(s − z₀) + g′/g, and the residue is k. At a pole of multiplicity k the residue is −k in the same way. The
                    residue theorem for the clockwise direction gives <M x="\oint F'/F \, ds = -2\pi j (Z - P)"/>. On the other hand F′/F is the derivative of ln F = ln|F| + j arg F. Over a closed
                    curve ln|F| returns to its value, so the integral equals j times the change of arg F. The argument changes by −2π(Z − P), which is Z − P clockwise turns.
                </p>} ko={<p>
                    중복도가 k인 zero 근처에서 g(z₀) ≠ 0인 g를 써서 F = (s − z₀)<sup>k</sup>g(s)로 쓰면 F′/F = k/(s − z₀) + g′/g이므로 residue는 k이다. 같은 방법으로 중복도가 k인
                    pole에서는 residue가 −k이다. 시계 방향으로 residue theorem을 적용하면 <M x="\oint F'/F \, ds = -2\pi j (Z - P)"/>이다. 한편 F′/F는 ln F = ln|F| + j arg F의 미분이다.
                    닫힌 곡선을 돌면 ln|F|는 원래 값으로 돌아오므로 적분은 arg F의 변화량에 j를 곱한 값이다. 따라서 argument는 −2π(Z − P)만큼 변하며, 이는 시계 방향으로 Z − P바퀴이다.
                </p>}/>
            </Proof>
            <T en={<p>
                The Nyquist contour runs up the imaginary axis and returns on a semicircle of very large radius through the right half-plane, so it encloses the right half-plane clockwise. The function is F = 1 + L. Its
                zeros are the closed-loop poles, and its poles are those of L. An encirclement of 0 by 1 + L is an encirclement of −1 by L. This gives the criterion
            </p>} ko={<p>
                Nyquist contour는 허수축을 따라 올라간 뒤 right half-plane에서 반지름이 매우 큰 반원을 그리며 돌아온다. 따라서 right half-plane을 시계 방향으로 둘러싼다. F = 1 + L로 두면
                F의 zero는 closed-loop pole이고 F의 pole은 L의 pole이다. 1 + L이 0을 감는 것은 L이 −1을 감는 것과 같으므로 다음 criterion을 얻는다.
            </p>}/>
            <Equation x="Z = N + P" terms={[
                ["Z", t("number of closed-loop poles in the right half-plane, zero for a stable loop", "right half-plane에 있는 closed-loop pole의 수. 안정한 loop에서는 0")],
                ["N", t("number of clockwise encirclements of −1 by L along the Nyquist contour", "Nyquist contour를 따라 L이 −1을 시계 방향으로 감는 횟수")],
                ["P", t("number of poles of L in the right half-plane", "right half-plane에 있는 L의 pole의 수")],
            ]}/>
            <T en={<p>
                On the large semicircle L is close to zero if it decays at high frequency, also with a delay, since <M x="|e^{-sT}| \le 1"/> there. The curve is therefore given by L(jω) for ω &gt; 0
                and its mirror image for ω &lt; 0. N is counted at the ray from −1 to −∞: each clockwise crossing adds 1 and each counterclockwise crossing subtracts 1. No unstable factor may
                have been cancelled in L. Unlike the Routh–Hurwitz criterion, the result remains valid with a time delay, and it can be applied to a measured frequency response without a model.
            </p>} ko={<p>
                높은 주파수에서 L이 줄어들면 큰 반원 위에서 L은 0에 가깝다. 그곳에서는 <M x="|e^{-sT}| \le 1"/>이므로 delay가 있어도 마찬가지이다. 따라서 곡선은 ω &gt; 0에서의 L(jω)와, ω
                &lt; 0에 해당하는 그 대칭상으로 이루어진다. N은 −1에서 −∞로 뻗은 반직선을 지나는 횟수로 센다. 시계 방향으로 지나면 1을 더하고 반시계 방향으로 지나면 1을 뺀다. L을 만들 때 약분된 불안정한
                인수가 없어야 한다. 이 criterion은 Routh–Hurwitz criterion과 달리 time delay가 있어도 성립하고, 모델 없이 측정한 frequency response에도 적용할 수 있다.
            </p>}/>
            <Example title={<M x="L = K/(s+1)^3"/>}>
                <T en={<p>
                    P = 0. The phase −3 arctan ω falls from 0 to −270° and passes −180° at ω = √3, where |L| = K/(1 + 3)<sup>3/2</sup> = K/8. For K = 4 the curve crosses the real axis at −0.5, to the right
                    of −1. Then N = 0 and the loop is stable. For K = 12 it crosses at −1.5 with falling phase, that is clockwise. The mirror image adds a second crossing, so N = 2 and two
                    closed-loop poles are in the right half-plane. The roots of (s + 1)³ + 12 = 0 confirm this: −3.29 and 0.14 ± 1.98j.
                </p>} ko={<p>
                    P = 0이다. Phase −3 arctan ω는 0에서 −270°까지 감소하며 ω = √3에서 −180°를 지난다. 이때 |L| = K/(1 + 3)<sup>3/2</sup> = K/8이다. K = 4이면 곡선이 −1의 오른쪽인 −0.5에서
                    실수축을 지나므로 N = 0이고 loop는 안정하다. K = 12이면 −1.5에서 phase가 감소하는 방향, 즉 시계 방향으로 지난다. 대칭상에서도 한 번 지나므로 N = 2이고, right
                    half-plane에 closed-loop pole이 두 개 있다. (s + 1)³ + 12 = 0의 근 −3.29와 0.14 ± 1.98j가 이 결과와 일치한다.
                </p>}/>
            </Example>
            <Example title={t("altitude loop with integral term, T = 0", "integral 항이 있는 고도 제어 loop, T = 0")}>
                <T en={<ol>
                    <li>L has three poles at the origin, which lie on the contour. The contour avoids them by a small semicircle to the right, s = εe<sup>jα</sup> with α from −90° to 90°, so P = 0.</li>
                    <li>On this semicircle L ≈ Kᵢ/(mε³) e<sup>−3jα</sup>. The image is a very large arc that turns clockwise from +270° to −270°. It crosses the negative real axis at +180° and −180°, which contributes +2.</li>
                    <li>For ω &gt; 0 the phase starts at −270° and approaches −180° from above for large ω. It therefore crosses −180° upwards once. For the gains (6, 4, 4) this happens at ω = 1.04 rad/s with |L| = 5.55. The crossing is counterclockwise and to the left of −1. With its mirror image it contributes −2.</li>
                    <li>N = 2 − 2 = 0, so the loop is stable. If all gains are multiplied by a factor below 1/5.55 = 0.180, the crossing in step 3 lies to the right of −1, N = 2 and the loop is unstable. This is the limit found with the root locus.</li>
                </ol>} ko={<ol>
                    <li>L은 원점에 pole이 세 개 있고 이 점은 contour 위에 있다. 오른쪽으로 작은 반원 s = εe<sup>jα</sup>(α는 −90°에서 90°로 증가)를 그려 피하면 P = 0이다.</li>
                    <li>이 반원 위에서 L ≈ Kᵢ/(mε³) e<sup>−3jα</sup>이므로, 상은 +270°에서 −270°로 시계 방향으로 도는 매우 큰 호이다. +180°와 −180°에서 음의 실수축을 지나므로 +2가 된다.</li>
                    <li>ω &gt; 0에서 phase는 −270°에서 시작하고, ω가 커지면 위쪽에서 −180°에 가까워진다. 따라서 −180°를 커지는 방향으로 한 번 지난다. Gain (6, 4, 4)에서는 ω = 1.04 rad/s이고 |L| = 5.55이다. −1의 왼쪽을 반시계 방향으로 지나며, 대칭상까지 합하면 −2가 된다.</li>
                    <li>N = 2 − 2 = 0이므로 loop는 안정하다. 모든 gain에 1/5.55 = 0.180보다 작은 배수를 곱하면 3의 교차점이 −1의 오른쪽으로 옮겨 가서 N = 2가 되고 loop는 불안정하다. Root locus로 구한 한계와 같다.</li>
                </ol>}/>
            </Example>
            <T en={<p>
                If the plant itself is unstable, P &gt; 0 and the curve must encircle −1 counterclockwise P times. For the inverted pendulum with P = 1 this requires |L(0)| &gt; 1, that is a
                proportional gain above the gradient of gravity, which agrees with the page on Lyapunov stability. Such a loop has a lower limit of the gain.
            </p>} ko={<p>
                Plant 자체가 불안정하면 P &gt; 0이므로 곡선이 −1을 반시계 방향으로 P번 감아야 한다. P = 1인 inverted pendulum에서는 |L(0)| &gt; 1, 즉 proportional gain이 중력의 기울기보다
                커야 하며, 이는 Lyapunov stability 페이지의 결과와 같다. 이런 loop에는 gain의 하한이 있다.
            </p>}/>

            <h2>Stability margins</h2>
            <T en={<p>
                For a stable loop the margins measure how far the curve can be changed before it passes through −1. The gain margin allows only a change of the gain, the phase margin only a rotation:
            </p>} ko={<p>
                안정한 loop에서 stability margin은 곡선을 얼마나 바꾸면 −1을 지나는지를 나타낸다. Gain margin은 크기만 변하는 경우, phase margin은 회전만 하는 경우의 값이다.
            </p>}/>
            <Equation x="\varphi_m = \pi + \arg L(j\omega_{gc}), \quad |L(j\omega_{gc})| = 1, \qquad g_m = \frac{1}{|L(j\omega_{pc})|}, \quad \arg L(j\omega_{pc}) = -\pi" terms={[
                ["\\varphi_m", t("new term: phase margin", "새로 추가된 항. phase margin")], ["g_m", t("new term: gain margin", "새로 추가된 항. gain margin")],
                ["\\omega_{gc}", t("gain crossover frequency", "gain crossover frequency")], ["\\omega_{pc}", t("phase crossover frequency", "phase crossover frequency")], ["L", t("loop transfer function", "loop transfer function")],
            ]}/>
            <T en={<p>
                A delay lowers the phase by ωT and leaves the magnitude unchanged. The delay margin is the delay that uses up the phase margin. The
                maximum sensitivity <M x="M_S"/> is the inverse of the smallest distance between L(jω) and −1, because |S| = 1/|1 + L|:
            </p>} ko={<p>
                Time delay는 크기를 바꾸지 않고 phase를 ωT만큼 낮춘다. Delay margin은 phase margin이 0이 되는 delay이다. |S| = 1/|1 + L|이므로 maximum sensitivity{" "}
                <M x="M_S"/>는 L(jω)와 −1 사이의 최소 거리의 역수이다.
            </p>}/>
            <Equation x="T_m = \frac{\varphi_m}{\omega_{gc}}, \qquad M_S = \max_\omega |S(j\omega)|, \qquad g_m \ge \frac{M_S}{M_S - 1}, \quad \varphi_m \ge 2 \arcsin \frac{1}{2 M_S}" terms={[
                ["T_m", t("new term: delay margin", "새로 추가된 항. delay margin")], ["M_S", t("new term: maximum sensitivity", "새로 추가된 항. maximum sensitivity")],
                ["\\varphi_m, g_m", t("phase margin in radians and gain margin", "phase margin(radian)과 gain margin")], ["\\omega_{gc}", t("gain crossover frequency", "gain crossover frequency")], ["S", t("sensitivity function", "sensitivity function")],
            ]}/>
            <Proof title={t("bounds from the maximum sensitivity", "maximum sensitivity에서 나오는 하한")}>
                <T en={<p>
                    L(jω) never enters the open disk of radius 1/M<sub>S</sub> about −1. At the phase crossover L = −1/g<sub>m</sub>, so 1 − 1/g<sub>m</sub> ≥ 1/M<sub>S</sub>, which gives the first bound. At the gain crossover L lies
                    on the unit circle at the angle φ<sub>m</sub> from −1, and the chord has the length 2 sin(φ<sub>m</sub>/2) ≥ 1/M<sub>S</sub>, which gives the second. A crossing at −1/g with g &lt; 1, the lower gain limit, gives
                    1/g − 1 ≥ 1/M<sub>S</sub>, that is g ≤ M<sub>S</sub>/(M<sub>S</sub> + 1).
                </p>} ko={<p>
                    L(jω)는 −1을 중심으로 하고 반지름이 1/M<sub>S</sub>인 원의 내부에 들어가지 않는다. Phase crossover에서 L = −1/g<sub>m</sub>이므로 1 − 1/g<sub>m</sub> ≥ 1/M<sub>S</sub>이고, 여기서 첫 번째 부등식을 얻는다. Gain crossover에서
                    L은 단위원 위에 있고 −1과 이루는 각도가 φ<sub>m</sub>이므로 chord의 길이는 2 sin(φ<sub>m</sub>/2) ≥ 1/M<sub>S</sub>이며, 여기서 두 번째 부등식을 얻는다. Gain의 하한인 g &lt; 1에서는 L = −1/g이므로 1/g −
                    1 ≥ 1/M<sub>S</sub>, 즉 g ≤ M<sub>S</sub>/(M<sub>S</sub> + 1)이다.
                </p>}/>
            </Proof>
            <T en={<p>
                M<sub>S</sub> ≤ 2 therefore guarantees a gain margin of at least 2 and a phase margin of at least 29°. The converse does not hold, as an example below shows. If the magnitude of L equals one at
                several frequencies, the delay margin is the smallest of the values φ/ω. A conditionally stable loop also has a lower limit of the gain, which the table lists together with the
                upper one.
            </p>} ko={<p>
                따라서 M<sub>S</sub> ≤ 2이면 gain margin은 2 이상, phase margin은 29° 이상이다. 역은 성립하지 않으며 아래에 예를 든다. L의 크기가 1이 되는 주파수가 여러 개이면 φ/ω 가운데 가장 작은
                값이 delay margin이다. Conditionally stable인 loop에는 gain의 하한도 있으며, 표에 상한과 함께 적었다.
            </p>}/>
            <Example title={t("margins of the PD altitude loop (6, 0, 4) by hand", "PD 고도 제어 loop (6, 0, 4)의 margin을 손으로 계산")}>
                <T en={<ol>
                    <li>L = (4s + 6)/(s²(0.05s + 1)), so |L|² = (16ω² + 36)/(ω⁴(1 + 0.0025ω²)). At ω = 4 this is 1.097 and at ω = 4.2 it is 0.980. Interpolation and refinement give ω<sub>gc</sub> = 4.16 rad/s.</li>
                    <li>arg L = −180° + arctan(4 · 4.16/6) − arctan(0.05 · 4.16) = −180° + 70.2° − 11.8°, so φ<sub>m</sub> = 58.4° = 1.02 rad. The zero of the PD controller supplies 70.2° of phase, and the motor lag takes 11.8°.</li>
                    <li>T<sub>m</sub> = 1.02/4.16 = 0.245 s.</li>
                    <li>The phase stays above −180° for all ω, because 4ω/6 &gt; 0.05ω. There is no phase crossover, and the gain margin is infinite without delay.</li>
                </ol>} ko={<ol>
                    <li>L = (4s + 6)/(s²(0.05s + 1))이므로 |L|² = (16ω² + 36)/(ω⁴(1 + 0.0025ω²))이다. ω = 4에서 1.097, ω = 4.2에서 0.980이고, 그 사이를 좁혀 가면 ω<sub>gc</sub> = 4.16 rad/s이다.</li>
                    <li>arg L = −180° + arctan(4 · 4.16/6) − arctan(0.05 · 4.16) = −180° + 70.2° − 11.8°이므로 φ<sub>m</sub> = 58.4° = 1.02 rad이다. PD 제어기의 zero가 phase를 70.2° 높이고 motor lag가 11.8° 낮춘다.</li>
                    <li>T<sub>m</sub> = 1.02/4.16 = 0.245 s이다.</li>
                    <li>4ω/6 &gt; 0.05ω이므로 phase는 모든 ω에서 −180°보다 크다. Phase crossover가 없으므로 delay가 없을 때 gain margin은 무한대이다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Robust Stability", "Robust stability")}</h2>
            <T en={<p>
                The margins describe particular changes of L. A more general description of the model error is a relative error Δ that may depend on frequency, so the actual loop is L(1 + Δ).
            </p>} ko={<p>
                Margin은 L이 특정한 방식으로 변하는 경우를 다룬다. Model error를 더 일반적으로 나타내려면 주파수에 따라 달라지는 상대 오차 Δ를 쓴다. 이때 실제 loop는 L(1 + Δ)이다.
            </p>}/>
            <Theorem>
                <T en={<p>
                    Let the closed loop be stable for L, and let Δ be stable. If <M x="|\Delta(j\omega)|\,|\mathcal{T}(j\omega)| < 1"/> for all ω, the closed loop with L(1 + Δ) is stable.
                </p>} ko={<p>
                    L에서 closed loop가 안정하고 Δ도 안정하다고 하자. 모든 ω에서 <M x="|\Delta(j\omega)|\,|\mathcal{T}(j\omega)| < 1"/>이면 L(1 + Δ)에서도 closed loop가 안정하다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Replace Δ by κΔ with κ from 0 to 1. Then <M x="|1 + L + \kappa L\Delta| \ge |1 + L| - |L|\,|\Delta| = |1 + L|\,(1 - |\mathcal{T}|\,|\Delta|) > 0"/>. The curve is deformed continuously and never
                    passes through −1, so N does not change. P does not change either, because Δ is stable. Hence Z remains 0.
                </p>} ko={<p>
                    Δ 대신 κΔ를 쓰고 κ를 0에서 1까지 키운다. 이때 <M x="|1 + L + \kappa L\Delta| \ge |1 + L| - |L|\,|\Delta| = |1 + L|\,(1 - |\mathcal{T}|\,|\Delta|) > 0"/>이다. 곡선은 연속적으로 변하면서
                    −1을 지나지 않으므로 N이 변하지 않는다. Δ가 안정하므로 P도 변하지 않는다. 따라서 Z는 0으로 유지된다.
                </p>}/>
            </Proof>
            <T en={<p>
                A delay T corresponds to Δ = e<sup>−jωT</sup> − 1 with |Δ| ≤ ωT. For the PD loop above the largest value of ω|𝒯| is 4.53 rad/s, so the theorem guarantees stability up to T = 1/4.53 = 0.22 s. The
                exact limit is 0.245 s. The theorem uses only the magnitude of the error and is therefore conservative, but it covers every error of that size. It also states the design rule: |𝒯| must be
                small where the relative error of the model exceeds one. The page on <Link to={to("/algo/model-uncertainty")}>model uncertainty</Link> extends the theorem to sets of plants and to performance.
            </p>} ko={<p>
                Delay T는 Δ = e<sup>−jωT</sup> − 1에 해당하고 |Δ| ≤ ωT이다. 위의 PD loop에서 ω|𝒯|의 최댓값은 4.53 rad/s이므로 이 정리로 T = 1/4.53 = 0.22 s까지 안정함을 보장할 수 있다. 정확한
                한계는 0.245 s이다. 정리는 오차의 크기만 사용하므로 보수적이지만, 그 크기 이하의 모든 오차에 대해 성립한다. 설계 규칙도 여기에서 나온다. 모델의 상대 오차가 1을 넘는 주파수에서는 |𝒯|가
                작아야 한다. 이 정리를 plant의 집합과 성능에 대한 조건으로 확장하는 내용은 <Link to={to("/algo/model-uncertainty")}>model uncertainty 페이지</Link>에서 다룬다.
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

            <T en={<p>
                The cost is one evaluation of L per grid point, here 200 points per decade. The grid must resolve the narrowest peak of the response. A resonance between two grid points is missed, and
                the maximum of |S| on the grid is a lower estimate. The phase must be computed as a continuous function, as the sum of the phases of the factors, since the principal value of the
                argument jumps by 360°.
            </p>} ko={<p>
                연산량은 격자점마다 L을 한 번 계산하는 것이며, 여기서는 decade마다 200개의 점을 쓴다. 격자는 응답의 가장 좁은 peak보다 촘촘해야 한다. 두 격자점 사이의 resonance는 놓치게 되고,
                격자에서 구한 |S|의 최댓값은 실제보다 작다. Argument의 principal value는 360°씩 불연속으로 변하므로, phase는 각 인수의 phase를 더하여 연속 함수로 계산해야 한다.
            </p>}/>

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
                first case and grows in the second. For Kᵢ = 20 the poles are in the left half-plane, but the phase margin of 11.9° and{" "}
                <M x="M_S"/> = 10.5 show that the loop is not robust. Åström and Murray (2021) recommend a phase margin of 30° to 60° and a stability margin <M x="1/M_S"/> of 0.5 to 0.8.
            </p>} ko={<p>
                저장소의 테스트에서는 delay margin보다 0.02 s 작은 delay와 0.02 s 큰 delay로 loop를 시뮬레이션한다. 앞의 경우에는 진동이
                줄어들고 뒤의 경우에는 커진다. Kᵢ = 20이면 pole은 모두 left half-plane에 있지만, phase margin이 11.9°이고 <M x="M_S"/>가 10.5이므로
                robustness가 부족하다. Åström and Murray(2021)는 phase margin 30°–60°, stability margin <M x="1/M_S"/> 0.5–0.8을 권장한다.
            </p>}/>
            <T en={<p>
                <M x="M_S"/> in the table is the maximum on the grid of the algorithm. For Kᵢ = 20 a finer grid gives 10.60 instead of 10.52, because the peak is narrow.
            </p>} ko={<p>
                표의 <M x="M_S"/>는 알고리즘의 격자에서 구한 최댓값이다. Kᵢ = 20에서는 peak가 좁아서, 더 촘촘한 격자를 쓰면 10.52가 아니라 10.60이 된다.
            </p>}/>
            <Example title={t("large gain and phase margins with a small stability margin", "gain margin과 phase margin은 크지만 stability margin이 작은 loop")}>
                <Equation x="L(s) = \frac{0.5\,(s^2 + 0.1 s + 1.05)}{s(s + 1)(s^2 + 0.05 s + 1)}" terms={[
                    ["L", t("loop transfer function with a lightly damped resonance near 1 rad/s", "1 rad/s 근처에 damping이 작은 resonance가 있는 loop transfer function")], ["s", t("Laplace variable", "Laplace 변수")],
                ]}/>
                <T en={<p>
                    The phase margin is 65.9° at 0.48 rad/s and the gain margin 2.05, both acceptable. At 1.005 rad/s, however, the resonance brings the curve to L = −0.72 − 0.14j, at the distance 0.31
                    from −1, so M<sub>S</sub> = 3.18. A gain increase of 36% together with an additional phase lag of 11.3° at this frequency reaches −1, although each change alone is far from its
                    margin. The closed-loop poles −0.010 ± 1.005j, which are barely damped, confirm the poor robustness.
                </p>} ko={<p>
                    Phase margin은 0.48 rad/s에서 65.9°이고 gain margin은 2.05이므로 둘 다 충분해 보인다. 그러나 1.005 rad/s에서는 resonance 때문에 곡선이 L = −0.72 − 0.14j를 지난다. 이 점은 −1에서
                    0.31만큼 떨어져 있으므로 M<sub>S</sub> = 3.18이다. 이 주파수에서 gain이 36% 커지고 phase lag가 11.3° 늘면 −1에 도달한다. 각각의 변화는 margin에 훨씬 못 미치는데도 그렇다.
                    Closed-loop pole −0.010 ± 1.005j의 damping이 거의 없다는 사실도 robustness가 부족함을 보여 준다.
                </p>}/>
            </Example>

            <h2>{t("Bode's Sensitivity Integral", "Bode's sensitivity integral")}</h2>
            <T en={<p>
                Feedback cannot reduce the sensitivity at all frequencies. The following constraint holds for every controller, however it was designed.
            </p>} ko={<p>
                Feedback으로 모든 주파수에서 sensitivity를 줄일 수는 없다. 다음 제약은 설계 방법과 관계없이 모든 제어기에 적용된다.
            </p>}/>
            <Theorem title="Bode, Freudenberg–Looze">
                <T en={<p>
                    Let the closed loop be stable and let L be rational, possibly multiplied by a delay, with at least two more poles than zeros. Let p₁, …, p<sub>q</sub> be the poles of L in the open right
                    half-plane. Then
                </p>} ko={<p>
                    Closed loop가 안정하고, L이 rational function이거나 여기에 delay를 곱한 것이며, pole이 zero보다 두 개 이상 많다고 하자. Open right half-plane에 있는 L의 pole을
                    p₁, …, p<sub>q</sub>라고 하면 다음이 성립한다.
                </p>}/>
                <Equation x="\int_0^\infty \ln |S(j\omega)| \, d\omega = \pi \sum_{i=1}^{q} \operatorname{Re} p_i" terms={[
                    ["S", t("sensitivity function", "sensitivity function")], ["p_i", t("new term: poles of L with positive real part", "새로 추가된 항. 실수부가 양수인 L의 pole")], ["q", t("number of these poles, zero for a stable plant", "그 pole의 수. plant가 안정하면 0")], ["\\omega", t("frequency in rad/s", "주파수(rad/s)")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>S = 1/(1 + L) has no poles in the closed right half-plane, because the loop is stable. Its zeros there are the poles p<sub>i</sub> of L. Poles of L on the imaginary axis give logarithmic singularities, which are integrable and do not contribute.</li>
                    <li>Define <M x="\tilde S(s) = S(s) \prod_i \frac{s + \bar p_i}{s - p_i}"/>. The factors remove the zeros of S and have magnitude 1 on the imaginary axis. So <M x="\ln\tilde S"/> is analytic in the open right half-plane, and its integral over the Nyquist contour is zero by Cauchy's theorem.</li>
                    <li>On the large semicircle with radius R, ln S ≈ −L is of order 1/R² since L has two more poles than zeros. The length of the semicircle is πR, so this part vanishes. In addition <M x="\ln \prod_i \frac{s + \bar p_i}{s - p_i} \approx \frac{2\sum_i \operatorname{Re} p_i}{s}"/>, and the clockwise integral of 1/s over the semicircle is −jπ. The semicircle contributes −2πj Σ Re p<sub>i</sub>.</li>
                    <li>On the imaginary axis the integral is <M x="j\int_{-\infty}^{\infty} \ln \tilde S \, d\omega"/>. The imaginary part of the logarithm is odd in ω and cancels. The real part ln|S| is even, which leaves <M x="2j\int_0^\infty \ln|S| \, d\omega"/>. The sum of both parts is zero.</li>
                </ol>} ko={<ol>
                    <li>Loop가 안정하므로 S = 1/(1 + L)은 closed right half-plane에 pole이 없다. 그 안에 있는 S의 zero는 L의 pole p<sub>i</sub>이다. 허수축 위에 있는 L의 pole은 logarithm의 singularity를 만들지만, 적분 가능하고 적분값에 기여하지 않는다.</li>
                    <li><M x="\tilde S(s) = S(s) \prod_i \frac{s + \bar p_i}{s - p_i}"/>로 정의한다. 곱한 인수는 S의 zero를 없애며 허수축 위에서 크기가 1이다. 따라서 <M x="\ln\tilde S"/>는 open right half-plane에서 해석적이고, Cauchy's theorem에 따라 Nyquist contour를 따라 적분하면 0이다.</li>
                    <li>반지름이 R인 큰 반원 위에서 L의 pole이 zero보다 두 개 이상 많으므로 ln S ≈ −L은 1/R²에 비례하는 크기이다. 반원의 길이는 πR이므로 이 부분은 0으로 간다. 한편 <M x="\ln \prod_i \frac{s + \bar p_i}{s - p_i} \approx \frac{2\sum_i \operatorname{Re} p_i}{s}"/>이고 반원을 따라 시계 방향으로 1/s을 적분하면 −jπ이다. 따라서 반원의 기여는 −2πj Σ Re p<sub>i</sub>이다.</li>
                    <li>허수축에서의 적분은 <M x="j\int_{-\infty}^{\infty} \ln \tilde S \, d\omega"/>이다. Logarithm의 허수부는 ω에 대해 odd이므로 상쇄되고, 실수부 ln|S|는 even이므로 <M x="2j\int_0^\infty \ln|S| \, d\omega"/>가 남는다. 두 부분의 합은 0이다.</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                For the altitude loop q = 0, so the area with ln|S| &lt; 0, where feedback reduces the disturbance, equals the area with ln|S| &gt; 0, where it amplifies it. Figure 2 shows both areas. Numerical
                integration of the PD loop and of the PID loops with Kᵢ = 4 and Kᵢ = 20 gives 0.000 in each case. A larger integral gain improves the rejection at low frequency, and the
                area reappears as the peak of M<sub>S</sub> = 10.6 near 2.5 rad/s.
            </p>} ko={<p>
                고도 제어 loop에서는 q = 0이다. 따라서 feedback이 disturbance를 줄이는 ln|S| &lt; 0인 부분의 넓이와, 오히려 키우는 ln|S| &gt; 0인 부분의 넓이가 같다. 그림 2는 두 부분을 보여
                준다. PD loop와 Kᵢ = 4, Kᵢ = 20인 PID loop에서 수치 적분한 값은 모두 0.000이다. Integral gain을 키우면 낮은 주파수에서 disturbance가 더 줄지만, 그 넓이는 2.5 rad/s 근처에서 M<sub>S</sub> =
                10.6인 peak로 나타난다.
            </p>}/>
            <Chart x={BAND} xLabel={t("frequency (rad/s)", "주파수(rad/s)")} yLabel="ln|S|" range={[-4, 4]} limits={[{y: 0, name: ""}]} series={[
                {name: "PD (6, 0, 4)", slot: 1, values: logSensitivity({kp: 6, ki: 0, kd: 4})}, {name: "PID (6, 20, 4)", slot: 2, values: logSensitivity({kp: 6, ki: 20, kd: 4})}]}/>
            <p className="hint">{t(
                "Figure 2. ln|S| without delay on a linear frequency axis, clipped at −4. The areas above and below zero are equal for each curve when they are taken over all frequencies.",
                "그림 2. Delay가 없을 때의 ln|S|. 주파수축은 선형이고 −4 아래는 잘라 냈다. 전체 주파수에서 보면 각 곡선의 0 위쪽 넓이와 아래쪽 넓이가 같다.")}</p>
            <T en={<p>
                The assumption of two excess poles matters. For L = 1/s, |S| = ω/√(1 + ω²) &lt; 1 at every frequency. Every real loop eventually has the additional poles of its
                actuator and sensor. If the plant is unstable, the right side is positive and more amplification than reduction is needed only to stabilise it. The available bandwidth makes this
                quantitative. If |S| ≈ 1 above a frequency Ω, because actuator and sensors do not respond there, the area must fit below Ω, which requires
            </p>} ko={<p>
                Pole이 두 개 이상 많다는 가정은 꼭 필요하다. L = 1/s이면 모든 주파수에서 |S| = ω/√(1 + ω²) &lt; 1이다. 그러나 실제 loop에는 actuator와 sensor의 pole이 더 있다. Plant가
                불안정하면 우변이 양수이므로, 안정화만 하더라도 줄이는 것보다 키우는 넓이가 더 커야 한다. 이 영향은 사용할 수 있는 bandwidth로 계산할 수 있다. Actuator와 sensor가 반응하지 못하여 어떤
                주파수 Ω 위에서 |S| ≈ 1이면, 넓이가 모두 Ω 아래에 들어가야 하므로 다음이 성립해야 한다.
            </p>}/>
            <Equation x="\ln M_S \;\ge\; \frac{1}{\Omega} \, \pi \sum_i \operatorname{Re} p_i" terms={[
                ["\\Omega", t("new term: frequency above which |S| = 1 is assumed", "새로 추가된 항. 이 주파수 위에서는 |S| = 1이라고 가정한다")], ["M_S", t("maximum sensitivity", "maximum sensitivity")], ["p_i", t("unstable poles of the plant", "plant의 불안정한 pole")],
            ]}/>
            <T en={<p>
                For the inverted pendulum of 1 m, p = √9.81 = 3.13 rad/s and the integral is 9.84. With Ω = 20 rad/s, M<sub>S</sub> ≥ 1.64, and with Ω = 10 rad/s, M<sub>S</sub> ≥ 2.68, whatever the controller. Stein (2003)
                discusses this limit with the X-29 aircraft as an example. A faster actuator or a longer pendulum improves the bound, and a better control law cannot.
            </p>} ko={<p>
                길이가 1 m인 inverted pendulum에서는 p = √9.81 = 3.13 rad/s이고 적분값은 9.84이다. 어떤 제어기를 쓰더라도 Ω = 20 rad/s이면 M<sub>S</sub> ≥ 1.64이고, Ω = 10 rad/s이면 M<sub>S</sub> ≥
                2.68이다. Stein(2003)은 X-29 항공기를 예로 들어 이 한계를 설명한다. 이 하한을 낮추려면 더 빠른 actuator를 쓰거나 pendulum을 길게 해야 하며, 제어 법칙을 바꾸는 것으로는 낮출 수 없다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Gain margin and phase margin each vary one quantity alone, and <M x="M_S"/> detects a simultaneous change, as the example above shows. For systems with several inputs the margins of the
                individual loops do not guarantee robustness, because errors in several channels may act together. LQR has guaranteed margins, and an observer in the loop removes the guarantee
                (Doyle, 1978). The page on controllability gives numbers for the inverted pendulum. Actuator saturation is outside this linear analysis. It acts like a reduction of the gain, so the
                lower gain limit of a conditionally stable loop deserves particular attention.
            </p>} ko={<p>
                Gain margin과 phase margin은 각각 한 가지만 변하는 경우를 다루며, 둘이 함께 변하는 경우는 위의 예제처럼 <M x="M_S"/>로 확인한다. 입력이 여러 개인 시스템에서는 여러 channel의 오차가
                동시에 작용할 수 있으므로 loop별 margin이 robustness를 보장하지 않는다. LQR에는 보장된 margin이 있지만, observer를 함께 쓰면 이 보장이 사라진다(Doyle, 1978). Inverted pendulum에서의
                수치는 controllability 페이지에 있다. Actuator saturation은 이 선형 분석으로 다룰 수 없다. Saturation은 gain이 줄어드는 것과 비슷하게 작용하므로, conditionally stable인
                loop에서는 gain의 하한을 특히 확인해야 한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/margins.py", code: python}, {path: "document/src/engine/margins.ts", code: typescript}]}/>
            <References works={["nyquist", "murray", "freudenberg", "stein", "doyle"]}/>
        </>
    )
}

export default Margins
