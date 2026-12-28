import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import ShapingLab from "../views/ShapingLab"
import python from "../../../python/copt/control/bode.py?raw"
import typescript from "../engine/bode.ts?raw"

const LoopShaping = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The <Link to={to("/algo/margins")}>Nyquist criterion</Link> judges a given loop. This page treats the design problem. Given are the plant and requirements on tracking, disturbance rejection and robustness. Sought is a
                compensator C. The closed-loop functions S = 1/(1 + L) and <M x="\mathcal{T} = L/(1 + L)"/> depend on C in a nonlinear way, whereas log|L| = log|C| + log|P| is additive. In loop shaping the requirements are therefore
                translated into conditions on |L|, and C is composed of simple factors until |L| satisfies them. The Bode plot is the diagram in which this can be done by hand, and Bode&apos;s gain-phase relation states which shapes of |L| are compatible with stability.
            </p>} ko={<p>
                <Link to={to("/algo/margins")}>Nyquist criterion</Link>은 주어진 loop를 판정한다. 이 페이지에서는 설계 문제를 다룬다. Plant와 함께 추종, disturbance rejection, robustness에 대한 요구 사항이 주어지고, compensator C를 구한다. Closed loop의
                함수 S = 1/(1 + L)과 <M x="\mathcal{T} = L/(1 + L)"/>은 C에 대해 비선형이지만 log|L| = log|C| + log|P|는 덧셈으로 나뉜다. 그래서 loop shaping에서는 요구 사항을 |L|에 대한 조건으로 바꾸고, 이를 만족할 때까지 C에 간단한 인수를 곱해 간다. Bode plot은 이 과정을
                손으로 할 수 있게 해 주는 그림이다. |L|의 어떤 모양이 안정성과 양립하는지는 Bode의 gain-phase relation이 알려 준다.
            </p>}/>

            <h2>{t("Frequency Response and Bode Plot", "Frequency response와 Bode plot")}</h2>
            <T en={<p>
                Let G be a stable rational transfer function and let the input be u(t) = sin ωt, the imaginary part of e<sup>jωt</sup>. The output for the input e<sup>jωt</sup> has the Laplace transform G(s)/(s − jω). In its partial fraction expansion the pole at jω contributes G(jω)e<sup>jωt</sup>, and
                all other terms belong to poles of G and decay. After the transient only the first term remains:
            </p>} ko={<p>
                G가 안정한 rational transfer function이고 입력이 u(t) = sin ωt, 즉 e<sup>jωt</sup>의 허수부라고 하자. 입력 e<sup>jωt</sup>에 대한 출력의 Laplace transform은 G(s)/(s − jω)이다. 부분분수로 전개하면 jω의 pole에서 G(jω)e<sup>jωt</sup>가 나오고,
                나머지 항은 모두 G의 pole에 해당하므로 감쇠한다. Transient가 사라지면 첫째 항만 남는다.
            </p>}/>
            <Equation x="u(t) = \sin \omega t \;\;\Rightarrow\;\; y(t) \to |G(j\omega)| \, \sin\!\big(\omega t + \arg G(j\omega)\big)" terms={[
                ["G", t("stable transfer function", "안정한 transfer function")], ["u, y", t("input and output", "입력과 출력")], ["\\omega", t("frequency in rad/s", "주파수(rad/s)")],
                ["|G(j\\omega)|, \\arg G(j\\omega)", t("gain and phase at the frequency ω", "주파수 ω에서의 gain과 phase")],
            ]}/>
            <Definition title="Bode plot">
                <T en={<p>
                    The Bode plot of L consists of the magnitude plot, which shows |L(jω)| in decibel, 20 log₁₀|L|, over log ω, and the phase plot, which shows arg L(jω) as a continuous function over log ω. A factor of 10 in frequency is called a decade. 20 dB
                    correspond to a factor of 10 in magnitude, 6 dB to a factor of about 2.
                </p>} ko={<p>
                    L의 Bode plot은 두 그림으로 이루어진다. Magnitude plot은 |L(jω)|를 decibel, 즉 20 log₁₀|L|로 log ω에 대해 그린 것이고, phase plot은 arg L(jω)를 연속 함수로 log ω에 대해 그린 것이다. 주파수가 10배가 되는 간격을 decade라고 한다. 20 dB는 크기의
                    10배, 6 dB는 약 2배에 해당한다.
                </p>}/>
            </Definition>
            <T en={<p>
                The loop of this page is the altitude loop of the multirotor. In contrast to the PID page the compensator uses only the measured height, and the vertical velocity is not available:
            </p>} ko={<p>
                이 페이지의 loop는 multirotor의 고도 제어 loop이다. PID 페이지와 달리 compensator는 측정한 높이만 사용하며, 수직 속도는 측정하지 않는다고 가정한다.
            </p>}/>
            <Equation x="\begin{gathered} L(s) = C(s)\, P(s)\, e^{-sT}, \qquad P(s) = \frac{1}{m s^2 (\tau_m s + 1)} \, M(s) \\ M(s) = \frac{1}{(s/\omega_r)^2 + 2\zeta_r (s/\omega_r) + 1} \end{gathered}" terms={[
                ["L, C, P", t("loop transfer function, compensator from the height error to the thrust, plant", "loop transfer function, 높이 오차에서 thrust로 가는 compensator, plant")],
                ["m, \\tau_m", t("mass 1 kg and motor time constant 0.05 s", "질량 1 kg, 모터의 time constant 0.05 s")], ["T", "time delay"],
                ["M", t("new term: elastic suspension of the height sensor. Its reaction on the vehicle is neglected, and M = 1 without a suspension", "새로 추가된 항. 높이 sensor를 매단 elastic suspension. 기체에 미치는 반작용은 무시하며, suspension이 없으면 M = 1이다")],
                ["\\omega_r, \\zeta_r", t("new term: natural frequency 12 rad/s and damping ratio 0.02 of the suspension", "새로 추가된 항. Suspension의 natural frequency 12 rad/s와 damping ratio 0.02")],
            ]}/>

            <h2>{t("Asymptotes", "Asymptote")}</h2>
            <T en={<p>
                Every rational L with real coefficients is a constant times factors of three kinds: powers of s, real factors (1 + s/a) and complex pairs. On logarithmic axes the factors are added, so it suffices to know the plot of each kind.
            </p>} ko={<p>
                계수가 실수인 rational function L은 상수와 세 종류의 인수를 곱한 것이다. s의 거듭제곱, 실수 인수 (1 + s/a), 복소수 쌍이 그것이다. 로그 축에서는 인수들이 더해지므로 종류마다 그림을 알면 된다.
            </p>}/>
            <T en={<ul>
                <li><b>s<sup>±n</sup>.</b> The magnitude ω<sup>±n</sup> is a straight line of slope ±20n dB per decade through 0 dB at ω = 1. The phase is constant, ±90°n.</li>
                <li><b>(1 + s/a)<sup>±1</sup>.</b> For ω ≪ a the factor is about 1, and for ω ≫ a its magnitude is about (ω/a)<sup>±1</sup>. The two straight lines meet at the <b>corner frequency</b> a. There the exact magnitude is √2<sup>±1</sup>, that is ±3.01 dB, and this is the largest error. The phase ±arctan(ω/a) is ±45° at the corner. A straight line between a/10 and 10a approximates it with an error of at most 5.7°.</li>
                <li><b>Complex pair with corner ω<sub>r</sub> and damping ratio ζ.</b> The asymptotes are 0 dB and ±40 dB per decade, and the phase changes by ±180° in total. At x = ω/ω<sub>r</sub> the squared magnitude of the bracket is (1 − x²)² + 4ζ²x². Its derivative with respect to x² vanishes at x² = 1 − 2ζ², so for ζ &lt; 1/√2 a pole pair has the peak 1/(2ζ√(1 − ζ²)). For ζ = 0.02 this is 25, or 28 dB, far above the asymptote.</li>
            </ul>} ko={<ul>
                <li><b>s<sup>±n</sup>.</b> 크기 ω<sup>±n</sup>은 ω = 1에서 0 dB를 지나고 기울기가 decade마다 ±20n dB인 직선이다. Phase는 ±90°n으로 일정하다.</li>
                <li><b>(1 + s/a)<sup>±1</sup>.</b> ω ≪ a이면 인수는 약 1이고, ω ≫ a이면 크기가 약 (ω/a)<sup>±1</sup>이다. 두 직선은 <b>corner frequency</b> a에서 만난다. 이곳의 정확한 크기는 √2<sup>±1</sup>, 즉 ±3.01 dB이며 오차가 가장 큰 곳이다. Phase ±arctan(ω/a)는 corner에서 ±45°이다. a/10과 10a 사이를 직선으로 이으면 오차는 5.7° 이하이다.</li>
                <li><b>Corner가 ω<sub>r</sub>이고 damping ratio가 ζ인 복소수 쌍.</b> Asymptote는 0 dB와 decade마다 ±40 dB인 직선이고, phase는 모두 ±180° 변한다. x = ω/ω<sub>r</sub>일 때 괄호의 크기의 제곱은 (1 − x²)² + 4ζ²x²이다. x²에 대한 미분은 x² = 1 − 2ζ²에서 0이므로, ζ &lt; 1/√2인 pole 쌍에는 크기가 1/(2ζ√(1 − ζ²))인 peak가 있다. ζ = 0.02이면 25배, 즉 28 dB로 asymptote보다 훨씬 높다.</li>
            </ul>}/>
            <T en={<p>
                A plot is drawn by starting with K/ω<sup>n</sup> at low frequency and changing the slope by ±1 (in units of 20 dB per decade) at every corner of a real factor and by ±2 at every corner of a complex pair. In the rest of the page a slope of −1 means |L| ∝ 1/ω.
            </p>} ko={<p>
                그림은 낮은 주파수의 K/ω<sup>n</sup>에서 시작한다. 실수 인수의 corner마다 기울기를 ±1(단위는 decade당 20 dB), 복소수 쌍의 corner마다 ±2만큼 바꾼다. 이하에서 기울기 −1은 |L| ∝ 1/ω를 뜻한다.
            </p>}/>
            <Example title={t("the altitude plant with a constant gain", "gain이 상수인 고도 제어 plant")}>
                <T en={<p>
                    Let C = K = 4.08 N/m, T = 0 and M = 1, so L = 4.08/(s²(0.05s + 1)). The magnitude starts with slope −2 and passes 0 dB at ω = √4.08 = 2.02 rad/s. At the corner 1/0.05 = 20 rad/s the slope becomes −3. The phase is −180° − arctan(0.05ω), below −180° at every frequency. At the crossover it is −185.8°. The phase margin is negative
                    for every K &gt; 0, and the loop is unstable. A compensator has to raise the phase near the crossover.
                </p>} ko={<p>
                    C = K = 4.08 N/m, T = 0, M = 1이라고 하자. L = 4.08/(s²(0.05s + 1))이다. 크기는 기울기 −2로 시작하여 ω = √4.08 = 2.02 rad/s에서 0 dB를 지난다. Corner 1/0.05 = 20 rad/s에서 기울기가 −3이 된다. Phase는 −180° − arctan(0.05ω)로 모든 주파수에서 −180°보다 작고,
                    crossover에서는 −185.8°이다. 어떤 K &gt; 0에서도 phase margin이 음수이므로 loop는 불안정하다. 따라서 crossover 근처에서 phase를 높이는 compensator가 필요하다.
                </p>}/>
            </Example>

            <h2>{t("Bode's Gain-Phase Relation", "Bode의 gain-phase relation")}</h2>
            <T en={<p>
                In the example the slope −2 goes with the phase −180°, and the slope −3 with −270°. This is not a coincidence. For a large class of loops the phase is determined by the magnitude curve.
            </p>} ko={<p>
                위의 예에서 기울기 −2에는 phase −180°가, 기울기 −3에는 −270°가 대응한다. 이는 우연이 아니다. 많은 loop에서 phase는 magnitude 곡선으로 완전히 정해진다.
            </p>}/>
            <Definition title="minimum phase">
                <T en={<p>
                    A rational transfer function L is called minimum phase here if it has no zeros or poles in the open right half-plane, contains no delay, and L(s) &gt; 0 for real s &gt; 0. Zeros and poles on the imaginary axis, such as integrators, are permitted.
                </p>} ko={<p>
                    이 페이지에서는 rational transfer function L이 open right half-plane에 zero와 pole이 없고, delay가 없으며, 실수 s &gt; 0에서 L(s) &gt; 0이면 minimum phase라고 한다. Integrator처럼 허수축 위에 있는 zero와 pole은 허용한다.
                </p>}/>
            </Definition>
            <Theorem title="Bode, 1940">
                <T en={<p>Let L be minimum phase and let ω₀ &gt; 0 not be a zero or pole on the imaginary axis. Then</p>} ko={<p>L이 minimum phase이고, ω₀ &gt; 0이 허수축 위의 zero나 pole이 아니라고 하자. 그러면 다음이 성립한다.</p>}/>
                <Equation x="\arg L(j\omega_0) = \frac{1}{\pi} \int_{-\infty}^{\infty} \frac{d \ln|L|}{du} \, \ln\coth\frac{|u|}{2} \, du, \qquad u = \ln\frac{\omega}{\omega_0}" terms={[
                    ["\\arg L(j\\omega_0)", t("phase in radians at the frequency ω₀", "주파수 ω₀에서의 phase(radian)")], ["u", t("new term: logarithmic distance from ω₀", "새로 추가된 항. ω₀에서 로그 축으로 잰 거리")],
                    ["d\\ln|L|/du", t("slope of the magnitude curve on logarithmic axes, −1 for 20 dB per decade downwards", "로그 축에서 magnitude 곡선의 기울기. decade마다 20 dB 내려가면 −1이다")],
                    ["\\ln\\coth(|u|/2)", t("new term: weight, large near u = 0", "새로 추가된 항. u = 0 근처에서 큰 가중치")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<ol>
                    <li>Write ln L(jω) = a(ω) + jφ(ω). Since L has real coefficients, a is even and φ is odd. Because L has no zeros or poles in the open right half-plane, F(s) = ln L(s) − a(ω₀) is analytic there, and the condition L &gt; 0 on the positive real axis fixes the branch of the logarithm.</li>
                    <li>Consider <M x="F(s)\Big(\frac{1}{s - j\omega_0} - \frac{1}{s + j\omega_0}\Big) = F(s)\frac{2j\omega_0}{s^2 + \omega_0^2}"/> on the contour that runs up the imaginary axis, avoids ±jω₀ by small semicircles to the right and returns on a large semicircle of radius R. By Cauchy&apos;s theorem the integral is zero. On the large semicircle F grows like ln R, the kernel decays like 1/R² and the length is πR, so this part vanishes. Zeros and poles on the imaginary axis give logarithmic singularities, which are integrable.</li>
                    <li>Each small semicircle is half a turn counterclockwise about its pole. At jω₀, where F = jφ(ω₀), it contributes jπ · jφ(ω₀) = −πφ(ω₀). At −jω₀, where F = −jφ(ω₀) and the kernel has the opposite sign, it contributes −πφ(ω₀) as well.</li>
                    <li>On the axis s = jω the kernel is <M x="2j\omega_0/(\omega_0^2 - \omega^2)"/>, which is even in ω. The part with φ cancels, and the part with a is twice the integral over ω &gt; 0. The sum of all parts gives <M x="\varphi(\omega_0) = \frac{2\omega_0}{\pi} \int_0^\infty \frac{a(\omega) - a(\omega_0)}{\omega^2 - \omega_0^2}\, d\omega"/>. The integrand is bounded at ω₀.</li>
                    <li>With ω = ω₀e<sup>u</sup>, <M x="\omega_0 \, d\omega/(\omega^2 - \omega_0^2) = du/(2\sinh u)"/>, so <M x="\varphi(\omega_0) = \frac{1}{\pi}\int_{-\infty}^{\infty} \frac{a - a(\omega_0)}{\sinh u}\, du"/>. An antiderivative of 1/sinh u is −ln coth(|u|/2). Integration by parts gives the claim. The boundary terms vanish because a grows at most linearly in u, while the weight decays like 2e<sup>−|u|</sup>, and near u = 0 the difference a − a(ω₀) is of order u while the weight grows only like ln(1/|u|). ∎</li>
                </ol>} ko={<ol>
                    <li>ln L(jω) = a(ω) + jφ(ω)로 쓴다. L의 계수가 실수이므로 a는 even이고 φ는 odd이다. L은 open right half-plane에 zero와 pole이 없으므로 F(s) = ln L(s) − a(ω₀)는 그곳에서 해석적이다. Logarithm의 branch는 양의 실수축에서 L &gt; 0이라는 조건으로 정한다.</li>
                    <li>허수축을 따라 올라가면서 ±jω₀를 오른쪽의 작은 반원으로 피하고, 반지름이 R인 큰 반원으로 돌아오는 contour에서 <M x="F(s)\Big(\frac{1}{s - j\omega_0} - \frac{1}{s + j\omega_0}\Big) = F(s)\frac{2j\omega_0}{s^2 + \omega_0^2}"/>를 적분한다. Cauchy&apos;s theorem에 의해 적분은 0이다. 큰 반원 위에서 F는 ln R처럼 커지고 kernel은 1/R²처럼 작아지며 길이는 πR이므로, 이 부분은 0으로 간다. 허수축 위의 zero와 pole은 logarithm의 singularity를 만들지만 적분 가능하다.</li>
                    <li>작은 반원은 각각 pole을 반시계 방향으로 반 바퀴 돈다. jω₀에서는 F = jφ(ω₀)이므로 기여는 jπ · jφ(ω₀) = −πφ(ω₀)이다. −jω₀에서는 F = −jφ(ω₀)이고 kernel의 부호도 반대이므로 기여는 역시 −πφ(ω₀)이다.</li>
                    <li>축 위에서 s = jω이면 kernel은 <M x="2j\omega_0/(\omega_0^2 - \omega^2)"/>로 ω에 대해 even이다. φ가 들어 있는 부분은 상쇄되고, a가 들어 있는 부분은 ω &gt; 0에서의 적분의 두 배이다. 모두 더하면 <M x="\varphi(\omega_0) = \frac{2\omega_0}{\pi} \int_0^\infty \frac{a(\omega) - a(\omega_0)}{\omega^2 - \omega_0^2}\, d\omega"/>를 얻는다. 피적분 함수는 ω₀에서 유계이다.</li>
                    <li>ω = ω₀e<sup>u</sup>로 두면 <M x="\omega_0 \, d\omega/(\omega^2 - \omega_0^2) = du/(2\sinh u)"/>이므로 <M x="\varphi(\omega_0) = \frac{1}{\pi}\int_{-\infty}^{\infty} \frac{a - a(\omega_0)}{\sinh u}\, du"/>이다. 1/sinh u의 부정적분은 −ln coth(|u|/2)이고, 부분적분하면 정리의 식이 된다. a는 u에 대해 많아야 선형으로 커지고 가중치는 2e<sup>−|u|</sup>처럼 작아지므로 양 끝의 경계항은 0이다. u = 0 근처에서도 a − a(ω₀)는 u에 비례하고 가중치는 ln(1/|u|)로만 커지므로 경계항이 0이다. ∎</li>
                </ol>}/>
            </Proof>
            <T en={<p>
                The integral of the weight over all u is π²/2. For a constant slope n the phase is therefore n · 90°, which is the rule seen above. The weight is concentrated near ω₀: 58% of it lies within a factor of 2 of ω₀, 84% within a factor of 5 and 92% within one decade on each side. The phase at the crossover thus depends mainly on the
                slope of |L| near the crossover, and the slope has to be about −1 there. If it were constant, the phase margin would be 180° − 90°·|n|: 90° for −1, 30° for −5/3 and 0 for −2.
            </p>} ko={<p>
                가중치를 모든 u에서 적분하면 π²/2이다. 따라서 기울기가 n으로 일정하면 phase는 n · 90°이며, 위에서 본 규칙과 같다. 가중치는 ω₀ 근처에 집중되어 있다. ω₀의 2배 이내에 58%, 5배 이내에 84%, 양쪽 한 decade 이내에 92%가 있다. 그러므로 crossover에서의 phase는 주로
                crossover 근처에서 |L|의 기울기로 정해지며, 이 기울기는 −1 정도여야 한다. 기울기가 일정하다면 phase margin은 180° − 90°·|n|이다. −1이면 90°, −5/3이면 30°, −2이면 0이다.
            </p>}/>
            <T en={<p>
                If L contains a delay or a zero in the right half-plane, it can be written as a minimum-phase function times factors of magnitude 1, such as e<sup>−sT</sup> or (1 − s/z)/(1 + s/z). These factors leave |L| unchanged and lower the phase, by ωT and by 2 arctan(ω/z). The phase from the theorem is therefore the largest one that is possible for a given |L| without poles in the
                right half-plane, which explains the name minimum phase (lag). A delay T restricts the crossover: with ω<sub>c</sub> = 1/T it already costs 57°.
            </p>} ko={<p>
                L에 delay나 right half-plane의 zero가 있으면, minimum phase인 함수에 크기가 1인 인수, 예를 들어 e<sup>−sT</sup>나 (1 − s/z)/(1 + s/z)를 곱한 형태로 쓸 수 있다. 이 인수들은 |L|을 바꾸지 않고 phase만 각각 ωT, 2 arctan(ω/z)만큼 낮춘다. 따라서 right
                half-plane에 pole이 없을 때, 정리에서 구한 phase는 주어진 |L|에서 가능한 가장 큰 값이다. Phase lag가 최소라는 뜻에서 minimum phase라고 부른다. Delay T는 crossover를 제한한다. ω<sub>c</sub> = 1/T이면 이미 57°를 잃는다.
            </p>}/>

            <h2>{t("Sensitivity Specifications", "Sensitivity 사양")}</h2>
            <T en={<p>
                Requirements are stated for the closed loop. They are translated into |L| with the triangle inequality ||L| − 1| ≤ |1 + L| ≤ |L| + 1:
            </p>} ko={<p>
                요구 사항은 closed loop에 대해 주어진다. 이를 |L|에 대한 조건으로 바꾸려면 삼각부등식 ||L| − 1| ≤ |1 + L| ≤ |L| + 1을 쓴다.
            </p>}/>
            <Equation x="\begin{aligned} |L| \ge 1 + \tfrac{1}{\varepsilon} \;&\Rightarrow\; |S| \le \varepsilon & &\text{(low frequency)} \\ |L| \le \tfrac{\delta}{1 + \delta} \;&\Rightarrow\; |\mathcal{T}| \le \delta & &\text{(high frequency)} \\ |1 + L| \ge \tfrac{1}{M_S} \;&\Leftrightarrow\; |S| \le M_S & &\text{(crossover)} \end{aligned}" terms={[
                ["\\varepsilon", t("new term: wanted bound on the sensitivity where references and disturbances have their energy", "새로 추가된 항. Reference와 disturbance의 성분이 있는 주파수에서 원하는 sensitivity의 상한")],
                ["\\delta", t("new term: wanted bound on the complementary sensitivity where noise and model error dominate", "새로 추가된 항. Noise와 model error가 큰 주파수에서 원하는 complementary sensitivity의 상한")],
                ["S, \\mathcal{T}", t("sensitivity 1/(1 + L) and complementary sensitivity L/(1 + L)", "sensitivity 1/(1 + L)과 complementary sensitivity L/(1 + L)")], ["M_S", t("maximum sensitivity", "maximum sensitivity")], ["L", t("loop transfer function", "loop transfer function")],
            ]}/>
            <T en={<p>
                The first two lines are conditions on the magnitude only. The third involves the phase and is a condition on the distance from −1. All requirements can be collected in the form |W(jω)S(jω)| ≤ 1 with a weight W that is large where S has to be small. A steep descent between the low-frequency and the high-frequency region would satisfy the first two lines best, but by the gain-phase relation it
                removes the phase margin. Loop shaping is the search for a compromise between them.
            </p>} ko={<p>
                처음 두 줄은 크기에 대한 조건이다. 셋째 줄은 phase와도 관계가 있으며 −1에서의 거리에 대한 조건이다. S가 작아야 하는 곳에서 큰 가중치 W를 쓰면 요구 사항 전체를 |W(jω)S(jω)| ≤ 1로 적을 수 있다. 낮은 주파수와 높은 주파수 사이에서 |L|이 가파르게 내려가면 처음 두 줄을 만족하기 쉽지만,
                gain-phase relation에 의해 phase margin이 없어진다. Loop shaping은 둘 사이의 절충점을 찾는 과정이다.
            </p>}/>
            <T en={<p>
                For a constant load force d on the vehicle the steady-state error follows from the static gain. Near s = 0, |L| = |PC| → ∞ because of the two integrators of the mass, so y/d = P/(1 + PC) → 1/C(0). C(0) acts as the stiffness of a spring. The specification used below is
            </p>} ko={<p>
                기체에 일정한 힘 d가 작용할 때의 steady-state error는 static gain으로 정해진다. 질량에 해당하는 integrator 두 개 때문에 s → 0에서 |L| = |PC| → ∞이므로 y/d = P/(1 + PC) → 1/C(0)이다. C(0)은 spring의 stiffness와 같은 역할을 한다. 아래에서 쓸 사양은 다음과 같다.
            </p>}/>
            <ul>
                <li>{t("A load of 1 N (about 0.1 kg) displaces the vehicle by at most 3 cm in steady state: C(0) ≥ 33.3 N/m.", "1 N(약 0.1 kg)의 load가 작용할 때 steady state에서 위치의 변화가 3 cm 이하이다. C(0) ≥ 33.3 N/m.")}</li>
                <li>{t("Gain crossover frequency near 4 rad/s.", "Gain crossover frequency는 4 rad/s 근처이다.")}</li>
                <li><M x="M_S \le 2"/>{t(", which guarantees a phase margin of at least 29° and a gain margin of at least 2. The design starts with a phase margin of 45°.", ". 이로부터 phase margin 29° 이상, gain margin 2 이상이 보장된다. 설계는 phase margin 45°를 목표로 시작한다.")}</li>
            </ul>

            <h2>{t("Lead, Lag and Notch Compensators", "Lead, lag, notch compensator")}</h2>
            <h3>Lead</h3>
            <Equation x="C_{\text{lead}}(s) = K\,\frac{1 + s/z}{1 + s/p}, \;\; z < p, \qquad \sin\varphi_{\max} = \frac{\alpha - 1}{\alpha + 1} \;\; \text{at} \;\; \omega = \sqrt{zp}" terms={[
                ["K", t("new term: static gain of the lead compensator in N/m", "새로 추가된 항. Lead compensator의 static gain(N/m)")], ["z, p", t("new term: corner frequencies of the zero and the pole", "새로 추가된 항. Zero와 pole의 corner frequency")],
                ["\\alpha", t("new term: ratio p/z", "새로 추가된 항. 비 p/z")], ["\\varphi_{\\max}", t("new term: largest phase of the compensator", "새로 추가된 항. Compensator의 최대 phase")], ["s, \\omega", t("Laplace variable and frequency", "Laplace 변수와 주파수")],
            ]}/>
            <Proof title={t("largest phase", "최대 phase")}>
                <T en={<p>
                    The phase φ(ω) = arctan(ω/z) − arctan(ω/p) has the derivative <M x="\frac{z}{z^2 + \omega^2} - \frac{p}{p^2 + \omega^2}"/>, which vanishes if z(p² + ω²) = p(z² + ω²), that is ω² = zp. There ω/z = √α and ω/p = 1/√α, and{" "}
                    <M x="\tan\varphi = \frac{\sqrt\alpha - 1/\sqrt\alpha}{1 + 1} = \frac{\alpha - 1}{2\sqrt\alpha}"/>. With (α − 1)² + 4α = (α + 1)² this gives sin φ = (α − 1)/(α + 1). ∎
                </p>} ko={<p>
                    Phase φ(ω) = arctan(ω/z) − arctan(ω/p)의 미분은 <M x="\frac{z}{z^2 + \omega^2} - \frac{p}{p^2 + \omega^2}"/>이고, z(p² + ω²) = p(z² + ω²), 즉 ω² = zp에서 0이다. 이때 ω/z = √α, ω/p = 1/√α이므로{" "}
                    <M x="\tan\varphi = \frac{\sqrt\alpha - 1/\sqrt\alpha}{1 + 1} = \frac{\alpha - 1}{2\sqrt\alpha}"/>이다. (α − 1)² + 4α = (α + 1)²을 쓰면 sin φ = (α − 1)/(α + 1)을 얻는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The lead compensator is a PD controller with a filtered derivative, K + K<sub>d</sub>s/(1 + s/p) with K<sub>d</sub> = K(1/z − 1/p). It changes the slope from −2 to −1 between z and p, in agreement with the gain-phase relation. The magnitude is √α K at the center and αK at high frequency, so a large α amplifies measurement noise. Solving for α gives
                α = (1 + sin φ)/(1 − sin φ): 45° requires 5.8, 60° requires 13.9 and 70° requires 32. More than about 65° from one stage is therefore rarely used.
            </p>} ko={<p>
                Lead compensator는 derivative에 filter를 쓴 PD 제어기 K + K<sub>d</sub>s/(1 + s/p)와 같다. K<sub>d</sub> = K(1/z − 1/p)이다. z와 p 사이에서 기울기를 −2에서 −1로 바꾸며, 이는 gain-phase relation과 일치한다. 크기는 중앙에서 √α K, 높은 주파수에서 αK이므로 α가 크면 measurement noise가 커진다. α에 대해 풀면
                α = (1 + sin φ)/(1 − sin φ)이다. 45°에는 5.8, 60°에는 13.9, 70°에는 32가 필요하다. 그래서 한 단으로 65° 넘게 얻는 경우는 드물다.
            </p>}/>
            <h3>Lag</h3>
            <Equation x="C_{\text{lag}}(s) = \frac{s + z_1}{s + z_1/\beta} = \beta\, \frac{1 + s/z_1}{1 + \beta s/z_1}, \qquad \beta > 1" terms={[
                ["z_1", t("new term: corner frequency of the zero, well below the crossover", "새로 추가된 항. Crossover보다 훨씬 낮은 zero의 corner frequency")], ["\\beta", t("new term: factor by which the gain at low frequency is raised", "새로 추가된 항. 낮은 주파수의 gain을 높이는 배수")], ["s", t("Laplace variable", "Laplace 변수")],
            ]}/>
            <T en={<p>
                At high frequency the magnitude is 1, so the crossover hardly moves, and C(0) grows by β. The price is a phase lag at the crossover of arctan(βω<sub>c</sub>/z₁) − arctan(ω<sub>c</sub>/z₁) ≤ arctan(z₁/ω<sub>c</sub>), which is at most 5.7° for z₁ = ω<sub>c</sub>/10. A small z₁ keeps the phase but makes the correction slow, because a closed-loop pole remains near −z₁. For
                β → ∞ the compensator becomes (s + z₁)/s, the integral term of a <Link to={to("/algo/pid")}>PID controller</Link>, and the steady-state error under a constant load vanishes.
            </p>} ko={<p>
                높은 주파수에서 크기가 1이므로 crossover는 거의 변하지 않고, C(0)은 β배가 된다. 그 대신 crossover에서 arctan(βω<sub>c</sub>/z₁) − arctan(ω<sub>c</sub>/z₁)만큼 phase를 잃는다. 이 값은 arctan(z₁/ω<sub>c</sub>) 이하이므로 z₁ = ω<sub>c</sub>/10이면 5.7° 이하이다. z₁이 작으면 phase 손실이 작지만, closed-loop pole 하나가 −z₁ 근처에
                남아 보정이 느려진다. β → ∞이면 compensator는 (s + z₁)/s, 즉 <Link to={to("/algo/pid")}>PID 제어기</Link>의 integral 항이 되고 일정한 load에 대한 steady-state error가 사라진다.
            </p>}/>
            <Example title={t("lead and lag for the specification, without a suspension", "suspension이 없을 때 사양에 맞춘 lead와 lag")}>
                <T en={<ol>
                    <li>At ω<sub>c</sub> = 4 rad/s the plant has the phase −180° − arctan 0.2 = −191.3°. Allowing 5.7° for the lag compensator, the lead has to supply 45° + 11.3° + 5.7° = 62°. α = (1 + 0.883)/(1 − 0.883) ≈ 16, which gives φ<sub>max</sub> = arcsin(15/17) = 61.9°.</li>
                    <li>The center is placed at the crossover: z = 4/√16 = 1 rad/s and p = 16 rad/s.</li>
                    <li>|C<sub>lead</sub>P| at 4 rad/s is 4K/(16 · √1.04) = K/4.08, so K = 4.08 N/m.</li>
                    <li>C(0) ≥ 33.3 requires β ≥ 8.2. With β = 9, z₁ = 0.4 rad/s and the pole at 0.044 rad/s, C(0) = 36.7 N/m. The phase loss is arctan 90 − arctan 10 = 5.1°.</li>
                    <li>The phase margin is 61.9° − 11.3° − 5.1° = 45.5°. The program returns the same value, M<sub>S</sub> = 1.52 and an error of 2.7 cm under the load.</li>
                </ol>} ko={<ol>
                    <li>ω<sub>c</sub> = 4 rad/s에서 plant의 phase는 −180° − arctan 0.2 = −191.3°이다. Lag compensator의 손실로 5.7°를 잡으면 lead가 45° + 11.3° + 5.7° = 62°를 내야 한다. α = (1 + 0.883)/(1 − 0.883) ≈ 16이고, 이때 φ<sub>max</sub> = arcsin(15/17) = 61.9°이다.</li>
                    <li>중앙을 crossover에 둔다. z = 4/√16 = 1 rad/s, p = 16 rad/s이다.</li>
                    <li>4 rad/s에서 |C<sub>lead</sub>P| = 4K/(16 · √1.04) = K/4.08이므로 K = 4.08 N/m이다.</li>
                    <li>C(0) ≥ 33.3이려면 β ≥ 8.2여야 한다. β = 9, z₁ = 0.4 rad/s로 하면 pole은 0.044 rad/s이고 C(0) = 36.7 N/m이다. Phase 손실은 arctan 90 − arctan 10 = 5.1°이다.</li>
                    <li>Phase margin은 61.9° − 11.3° − 5.1° = 45.5°이다. 프로그램으로 구한 값도 같으며, M<sub>S</sub> = 1.52, load에 의한 오차는 2.7 cm이다.</li>
                </ol>}/>
            </Example>
            <h3>Notch</h3>
            <T en={<p>
                With the elastic suspension the magnitude has a peak at ω<sub>r</sub>. Near ω<sub>r</sub> the factor M(jω) is approximately 1/(2ζ<sub>r</sub>) · 1/(j − δ/ζ<sub>r</sub>) with δ = (ω − ω<sub>r</sub>)/ω<sub>r</sub>. As δ runs through all real values, this is a circle through the origin with the diameter 1/(2ζ<sub>r</sub>) in the direction −j. Let L₀ be the loop
                without M, and let −180° + χ be its phase at ω<sub>r</sub>. The Nyquist curve then contains a circle through the origin whose diameter D = |L₀(jω<sub>r</sub>)|/(2ζ<sub>r</sub>) points in the direction −270° + χ. The angle between this direction and −180° is 90° − χ, so the circle cuts the negative real axis at the distance D sin χ from the origin. The critical point is enclosed if
            </p>} ko={<p>
                Elastic suspension이 있으면 ω<sub>r</sub>에서 크기에 peak가 생긴다. ω<sub>r</sub> 근처에서 δ = (ω − ω<sub>r</sub>)/ω<sub>r</sub>로 두면 M(jω)는 근사적으로 1/(2ζ<sub>r</sub>) · 1/(j − δ/ζ<sub>r</sub>)이다. δ가 모든 실수를 지나는 동안 이 값은 원점을 지나고 지름이 1/(2ζ<sub>r</sub>)이며 지름의 방향이 −j인 원을 그린다.
                M이 없는 loop를 L₀, ω<sub>r</sub>에서 L₀의 phase를 −180° + χ라고 하자. 그러면 Nyquist 곡선에는 원점을 지나는 원이 생기고, 그 지름 D = |L₀(jω<sub>r</sub>)|/(2ζ<sub>r</sub>)는 −270° + χ 방향을 향한다. 이 방향과 −180°의 사이각은 90° − χ이므로 원은 원점에서 D sin χ만큼 떨어진 곳에서 negative real axis를 지난다. 다음이 성립하면 critical point가 원 안에 들어간다.
            </p>}/>
            <Equation x="\frac{|L_0(j\omega_r)|}{2\zeta_r} \, \sin\chi > 1, \qquad \chi = \pi + \arg L_0(j\omega_r)" terms={[
                ["L_0", t("new term: loop transfer function without the suspension", "새로 추가된 항. Suspension이 없는 loop transfer function")], ["\\chi", t("new term: phase of L₀ above −180° at the resonance", "새로 추가된 항. Resonance에서 L₀의 phase가 −180°보다 큰 정도")],
                ["\\omega_r, \\zeta_r", t("natural frequency and damping ratio of the suspension", "suspension의 natural frequency와 damping ratio")],
            ]}/>
            <T en={<p>
                For the design above and ω<sub>r</sub> = 12 rad/s, |L₀| = 0.234 and χ = 15.7°, so D = 5.85 and D sin χ = 1.58. The loop is unstable. For ω<sub>r</sub> = 25 rad/s the peak still exceeds 1, D = 1.38, but χ = −21.8°. The circle lies on the other side of the real axis and the loop stays stable, as the program confirms. A resonance above 0 dB is thus not always harmful, but this
                kind of stability relies on the phase of the model at ω<sub>r</sub>. The notch filter lowers the peak instead:
            </p>} ko={<p>
                위의 설계에서 ω<sub>r</sub> = 12 rad/s이면 |L₀| = 0.234, χ = 15.7°이므로 D = 5.85, D sin χ = 1.58이다. Loop는 불안정하다. ω<sub>r</sub> = 25 rad/s이면 peak는 여전히 1을 넘어 D = 1.38이지만 χ = −21.8°이다. 원이 실수축의 반대쪽에 있으므로 loop는 안정하며, 프로그램으로 확인한 결과도 같다. 이처럼 0 dB를
                넘는 resonance가 항상 문제가 되는 것은 아니다. 다만 이런 안정성은 ω<sub>r</sub>에서 모델의 phase가 정확하다는 전제에 의존한다. Notch filter는 peak 자체를 낮춘다.
            </p>}/>
            <Equation x="C_{\text{notch}}(s) = \frac{(s/\omega_n)^2 + 2\zeta_1 (s/\omega_n) + 1}{(s/\omega_n)^2 + 2\zeta_2 (s/\omega_n) + 1}, \qquad |C_{\text{notch}}(j\omega_n)| = \frac{\zeta_1}{\zeta_2}" terms={[
                ["\\omega_n", t("new term: notch frequency, chosen equal to the resonance", "새로 추가된 항. Notch frequency. Resonance와 같게 정한다")], ["\\zeta_1", t("new term: damping ratio of the zeros, here 0.02 as for the suspension", "새로 추가된 항. Zero의 damping ratio. 여기서는 suspension과 같은 0.02")],
                ["\\zeta_2", t("new term: damping ratio of the poles, here 0.3", "새로 추가된 항. Pole의 damping ratio. 여기서는 0.3")], ["s", t("Laplace variable", "Laplace 변수")],
            ]}/>
            <T en={<p>
                With ω<sub>n</sub> = ω<sub>r</sub> and ζ₁ = ζ<sub>r</sub> the zeros cancel the poles of M, and the well damped poles take their place. This cancellation is admissible because the canceled poles are stable, but the suspension itself remains lightly damped and still oscillates when a disturbance acts on it. Below ω<sub>n</sub> the filter has a phase lag. At 4 rad/s, x = 1/3, notch and suspension
                together take arctan(0.2/0.889) = 12.7°. The phase margin and M<sub>S</sub> of the first design no longer suffice (Table 1), and the crossover has to be lowered.
            </p>} ko={<p>
                ω<sub>n</sub> = ω<sub>r</sub>, ζ₁ = ζ<sub>r</sub>이면 zero가 M의 pole을 상쇄하고, damping이 충분한 pole이 그 자리를 대신한다. 상쇄되는 pole이 안정하므로 이 상쇄는 허용된다. 그러나 suspension 자체의 damping은 여전히 작아서, 여기에 직접 disturbance가 작용하면 계속 진동한다. ω<sub>n</sub>보다 낮은 주파수에서는
                filter가 phase를 낮춘다. 4 rad/s에서는 x = 1/3이고 notch와 suspension을 합하여 arctan(0.2/0.889) = 12.7°를 잃는다. 처음 설계의 phase margin과 M<sub>S</sub>로는 부족하므로(표 1) crossover를 낮추어야 한다.
            </p>}/>
            <Example title={t("second pass with the crossover at 3 rad/s", "crossover를 3 rad/s로 낮춘 두 번째 설계")}>
                <T en={<p>
                    All corners of lead and lag are scaled by 3/4: z = 0.75, p = 12, z₁ = 0.3 rad/s, and ω<sub>n</sub> = 12 rad/s. The phases at 3 rad/s are −180° + 61.9° (lead) − 8.5° (motor) − 5.4° (lag) − 9.1° (notch and suspension) = −141.0°, so the phase margin is 39.0°. |L| = 1 requires K = 2.15 N/m. For the load, β = 16 gives C(0) = 34.4 N/m, an error of 2.9 cm. M<sub>S</sub> = 1.93 satisfies
                    the specification.
                </p>} ko={<p>
                    Lead와 lag의 corner를 모두 3/4배로 한다. z = 0.75, p = 12, z₁ = 0.3 rad/s이고 ω<sub>n</sub> = 12 rad/s이다. 3 rad/s에서 phase는 −180° + 61.9°(lead) − 8.5°(motor) − 5.4°(lag) − 9.1°(notch와 suspension) = −141.0°이므로 phase margin은 39.0°이다. |L| = 1에서 K = 2.15 N/m을 얻는다. Load에 대해서는 β = 16으로 두면 C(0) = 34.4 N/m이고 오차는
                    2.9 cm이다. M<sub>S</sub> = 1.93으로 사양을 만족한다.
                </p>}/>
            </Example>

            <Algorithm code={`def shape(plant, specification):
    ω_c ← wanted crossover, limited by lag, delay and resonances    # 1
    α ← (1 + sin φ) / (1 − sin φ),  φ = φ_m + missing phase         # 2
    z, p ← ω_c / √α, ω_c √α
    β ← C(0) required / K,  z₁ ← ω_c / 10                           # 3
    add a notch at every resonance with |L| near or above 1         # 4
    K ← K / |L(jω_c)|                                               # 5
    if margins(L) or M_S violate the specification:
        lower ω_c or relax a requirement, and repeat                # 6`} steps={[
                {en: "Every lag, every delay and every right half-plane zero of the plant takes phase that increases with frequency. This bounds the useful crossover.", ko: "Plant의 lag, delay, right half-plane zero는 모두 주파수가 높을수록 phase를 더 많이 낮춘다. 이것이 쓸 수 있는 crossover의 상한을 정한다."},
                {en: "The missing phase is what plant, lag and notch take at the crossover beyond −180°.", ko: "Missing phase는 crossover에서 plant, lag, notch가 −180°에서 더 낮추는 phase이다."},
                {en: "The lag compensator is placed a decade below the crossover, so that it costs at most 5.7°.", ko: "Lag compensator는 crossover보다 한 decade 낮은 곳에 두어 phase 손실을 5.7° 이하로 한다."},
                {en: "The width ζ₂ is chosen by the uncertainty of the resonance frequency. A wide notch tolerates more uncertainty and costs more phase.", ko: "폭 ζ₂는 resonance frequency의 불확실성에 맞추어 정한다. 폭이 넓으면 불확실성을 더 견디지만 phase를 더 많이 잃는다."},
                {en: "Since all factors are fixed, one division places the crossover exactly.", ko: <>인수가 모두 정해졌으므로 한 번 나누면 crossover가 정확히 ω<sub>c</sub>가 된다.</>},
                {en: "If the loop fails although each corner is reasonable, the requirements contradict each other for this plant. The sensitivity integral on the page on margins shows why this can occur for every controller.", ko: "Corner를 알맞게 정했는데도 만족하지 못하면 이 plant에서 요구 사항끼리 모순되는 것이다. 어떤 제어기에서도 이런 일이 생길 수 있는 이유는 margin 페이지의 sensitivity integral에서 볼 수 있다."},
            ]}/>
            <T en={<p>
                The cost is negligible: |L| and the phase are sums over a handful of factors at each frequency. Two details matter in the implementation. The phase is computed as the sum of the phases of the factors and not from the principal value of arg L, which jumps by 360°. The frequency grid must resolve the resonance, whose relative width is about 2ζ<sub>r</sub> = 4%. The grid of the program has 200 points per decade, a spacing of 1.2%. If the model
                is available as a state space, the blocks are connected in series one by one. Multiplying out the polynomials would give coefficients of very different size.
            </p>} ko={<p>
                연산량은 무시할 만하다. 주파수마다 몇 개의 인수에 대해 |L|과 phase를 더하면 된다. 구현에서는 두 가지에 주의한다. Phase는 arg L의 principal value가 아니라 인수들의 phase를 더해서 구한다. Principal value는 360°씩 불연속으로 변하기 때문이다. 또 주파수 격자는 resonance를 구분할 만큼 촘촘해야 한다. Resonance의 상대적인 폭은 약
                2ζ<sub>r</sub> = 4%이고, 프로그램의 격자는 decade마다 200개로 간격이 1.2%이다. 시뮬레이션에 쓰는 state space는 block을 하나씩 직렬로 연결하여 만든다. 다항식을 전개하면 계수의 크기가 크게 달라지기 때문이다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><ShapingLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en="Table 1. Stages of the design. Overshoot for a reference step of 1 m, height error 20 s after a load of 1 N." ko="표 1. 설계 단계별 결과. Overshoot는 1 m reference step, 높이 오차는 1 N의 load가 작용하고 20 s가 지난 뒤의 값이다."/></caption>
                <thead><tr><th>{t("loop", "loop")}</th><th>C(0) (N/m)</th><th>ω<sub>c</sub> (rad/s)</th><th>φ<sub>m</sub></th><th>g<sub>m</sub></th><th>M<sub>S</sub></th><th>overshoot</th><th>{t("error", "오차")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("lead, no suspension", "lead, suspension 없음")}</th><td>4.08</td><td>4.00</td><td>50.6°</td><td>7.83</td><td>1.46</td><td>25%</td><td>24.5 cm</td></tr>
                    <tr><th>{t("lead and lag, no suspension", "lead와 lag, suspension 없음")}</th><td>36.7</td><td>4.02</td><td>45.5°</td><td>7.49</td><td>1.52</td><td>34%</td><td>2.7 cm</td></tr>
                    <tr><th>{t("the same with suspension", "같은 loop, suspension 있음")}</th><td>36.7</td><td colSpan={6}>{t("unstable", "불안정")}</td></tr>
                    <tr><th>{t("with notch", "notch 추가")}</th><td>36.7</td><td>4.43</td><td>30.3°</td><td>1.56</td><td>2.96</td><td>60%</td><td>2.7 cm</td></tr>
                    <tr><th>{t("second pass, 3 rad/s", "두 번째 설계, 3 rad/s")}</th><td>34.4</td><td>3.00</td><td>39.0°</td><td>2.31</td><td>1.93</td><td>41%</td><td>3.1 cm</td></tr>
                    <tr><th>{t("second pass, delay 0.05 s", "두 번째 설계, delay 0.05 s")}</th><td>34.4</td><td>3.00</td><td>30.4°</td><td>1.91</td><td>2.47</td><td>60%</td><td>3.1 cm</td></tr>
                    <tr><th>{t("second pass, notch at 14 rad/s", "두 번째 설계, notch 14 rad/s")}</th><td>34.4</td><td>3.01</td><td>40.2°</td><td>2.24</td><td>1.88</td><td>37%</td><td>3.1 cm</td></tr>
                    <tr><th>{t("second pass, notch at 10 rad/s", "두 번째 설계, notch 10 rad/s")}</th><td>34.4</td><td colSpan={6}>{t("unstable", "불안정")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In this design the notch may lie above the resonance but not below it. A notch at 10 rad/s has a phase of +52° at 12 rad/s, which increases χ, and it reduces the peak only by about one half. An error of 17% in the assumed resonance frequency is enough to destabilize the loop in this direction. The error under the load has not fully reached the steady value of 2.9 cm after 20 s, because of the
                slow closed-loop pole near −z₁.
            </p>} ko={<p>
                이 설계에서 notch는 resonance보다 높은 쪽에 있어도 되지만 낮은 쪽에 있으면 안 된다. 10 rad/s에 둔 notch는 12 rad/s에서 phase가 +52°이므로 χ가 커지고, peak는 절반 정도로만 줄어든다. 이 방향으로는 resonance frequency를 17% 잘못 알고 있기만 해도 loop가 불안정해진다. Load에 의한 오차는 20 s가 지나도
                steady-state 값 2.9 cm에 완전히 도달하지 않는다. −z₁ 근처의 느린 closed-loop pole 때문이다.
            </p>}/>
            <T en={<p>
                Applied to |L| of the second pass alone, the gain-phase relation returns −141.05° at 3 rad/s, the same value as the sum of the phases to two decimals. The large overshoot is not caused by a small margin alone. The zeros of lead and lag act on the reference as well. A <Link to={to("/algo/cascade-control")}>prefilter on the reference</Link>, or a lead compensator that acts on the measurement only, reduces it without changing L.
            </p>} ko={<p>
                두 번째 설계의 |L|만으로 gain-phase relation을 계산하면 3 rad/s에서 −141.05°이며, phase를 직접 더한 값과 소수 둘째 자리까지 같다. Overshoot가 큰 것은 margin만의 문제가 아니다. Lead와 lag의 zero가 reference에도 작용하기 때문이다. <Link to={to("/algo/cascade-control")}>Reference에 prefilter</Link>를 두거나 lead compensator를 측정값에만 적용하면 L을 바꾸지 않고 overshoot를 줄일 수 있다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The rules of this page assume one input, one output and a stable or integrating plant with a single crossover. If the plant has poles in the right half-plane, the Nyquist curve has to encircle −1 and the crossover has a lower limit as well. The gain-phase relation then contains additional terms. Loops with several crossovers must be checked with the full Nyquist criterion, as the case ω<sub>r</sub> = 25 rad/s
                shows. The compensator is designed in continuous time. A computer with the sampling period h adds a <Link to={to("/algo/digital-control")}>delay of about h/2</Link> from the hold, and the design should include it in T. Saturation of the motors is not considered, and the lead compensator demands αK = 34 N at the instant of a 1 m step, more than the thrust of the vehicle permits. Actual references are therefore smoothed or limited in rate. State-space methods such as{" "}
                <Link to={to("/algo/lqr")}>LQR</Link> extend more easily to several inputs, but their result should be examined with the same plots.
            </p>} ko={<p>
                이 페이지의 규칙은 입력과 출력이 하나씩이고, plant가 안정하거나 integrator만 있으며, crossover가 하나인 경우를 가정한다. Plant의 pole이 right half-plane에 있으면 Nyquist 곡선이 −1을 감아야 하므로 crossover에 하한도 생기고, gain-phase relation에는 항이 더 붙는다. Crossover가 여러 개인 loop는 ω<sub>r</sub> = 25 rad/s의 경우처럼 Nyquist
                criterion 전체로 확인해야 한다. Compensator는 continuous time에서 설계했다. Sampling period가 h인 컴퓨터로 구현하면 hold 때문에 <Link to={to("/algo/digital-control")}>약 h/2의 delay</Link>가 더해지므로 T에 포함하여 설계한다. 모터의 saturation은 고려하지 않았다. 1 m step이 들어오는 순간 lead compensator는 αK = 34 N을 요구하는데, 이는 기체가 낼 수 있는 thrust보다 크다. 그래서 실제 reference는 smoothing하거나
                변화율을 제한한다. <Link to={to("/algo/lqr")}>LQR</Link>과 같은 state-space 방법은 입력이 여러 개인 경우로 확장하기 쉽지만, 그 결과도 같은 그림으로 확인하는 것이 좋다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/bode.py", code: python}, {path: "document/src/engine/bode.ts", code: typescript}]}/>
            <References works={["bode", "murray", "skogestad", "franklin", "nyquist"]}/>
        </>
    )
}

export default LoopShaping
