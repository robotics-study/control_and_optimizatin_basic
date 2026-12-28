import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import DigitalLab from "../views/DigitalLab"
import python from "../../../python/copt/control/digital.py?raw"
import typescript from "../engine/digital.ts?raw"

const DigitalControl = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The controllers of the preceding pages are differential equations. On a robot they run on a computer that reads a sensor at discrete instants, receives a number with finite resolution, needs time to compute and holds its output until the next result. This page treats the effect of each of these four steps on the
                closed loop: aliasing, the delay of the hold, limit cycles caused by quantization, and time delay with its compensation by a model. The criterion for stability of a discrete-time system, a spectral radius below one, is derived on the <Link to={to("/algo/poles")}>page on poles</Link>, and the exact difference equation of a sampled plant on the page on <Link to={to("/algo/linear-systems")}>linear systems</Link>.
            </p>} ko={<p>
                앞 페이지의 제어기는 미분방정식이다. 로봇에서는 컴퓨터가 제어기를 실행한다. 컴퓨터는 정해진 순간에만 sensor를 읽고, resolution이 유한한 값을 받으며, 계산에 시간이 걸리고, 다음 결과가 나올 때까지 출력을 유지한다. 이 페이지에서는 이 네 단계가 closed loop에 미치는 영향을 차례로 다룬다. Aliasing, hold로 인한 delay,
                quantization으로 생기는 limit cycle, 그리고 time delay와 모델을 이용한 보상이다. Spectral radius가 1보다 작으면 discrete-time system이 안정하다는 사실은 <Link to={to("/algo/poles")}>pole 페이지</Link>에서, sampling한 plant의 정확한 difference equation은 <Link to={to("/algo/linear-systems")}>linear system 페이지</Link>에서 유도했다.
            </p>}/>
            <T en={<p>
                The example is the altitude loop with K<sub>p</sub> = 6 N/m, K<sub>d</sub> = 4 N s/m, mass 1 kg and motor lag 0.05 s. In contrast to the PID page only the height is measured. The rate is the difference of two successive readings divided by the sampling period h.
            </p>} ko={<p>
                예제는 K<sub>p</sub> = 6 N/m, K<sub>d</sub> = 4 N s/m, 질량 1 kg, motor lag 0.05 s인 고도 제어 loop이다. PID 페이지와 달리 높이만 측정한다. 속도는 연속한 두 측정값의 차이를 sampling period h로 나누어 구한다.
            </p>}/>

            <h2>{t("Sampling and Aliasing", "Sampling과 aliasing")}</h2>
            <Theorem title={t("spectrum of the samples", "sample의 spectrum")}>
                <T en={<p>Let y have the Fourier transform Y, with Y decaying fast enough for the sums to converge. The samples y(kh) have the spectrum</p>} ko={<p>y의 Fourier transform을 Y라 하고, 아래의 합이 수렴할 만큼 Y가 빠르게 감소한다고 하자. Sample y(kh)의 spectrum은 다음과 같다.</p>}/>
                <Equation x="\sum_{k=-\infty}^{\infty} y(kh)\, e^{-j\omega kh} = \frac{1}{h} \sum_{n=-\infty}^{\infty} Y\!\left(\omega + n\,\omega_s\right), \qquad \omega_s = \frac{2\pi}{h}" terms={[
                    ["y, Y", t("signal and its Fourier transform", "신호와 Fourier transform")], ["h, \\omega_s", t("sampling period in s and sampling frequency in rad/s", "sampling period(s)와 sampling frequency(rad/s)")], ["k, n", t("indices of the samples and of the shifted copies", "sample의 번호와 평행 이동한 사본의 번호")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The inverse transform is <M x="y(kh) = \frac{1}{2\pi}\int Y(\omega)\, e^{j\omega kh}\, d\omega"/>. Split the integral into intervals of length ω<sub>s</sub> and shift each to |ω| ≤ ω<sub>s</sub>/2. The exponential does not change, because <M x="e^{jn\omega_s kh} = 1"/>. This gives{" "}
                    <M x="y(kh) = \frac{1}{2\pi}\int_{-\omega_s/2}^{\omega_s/2} \sum_n Y(\omega + n\omega_s)\, e^{j\omega kh}\, d\omega"/>. The sequence y(kh) thus consists of the Fourier coefficients of the periodic function <M x="\frac{1}{h}\sum_n Y(\omega + n\omega_s)"/>, and the claim is its Fourier series. ∎
                </p>} ko={<p>
                    역변환은 <M x="y(kh) = \frac{1}{2\pi}\int Y(\omega)\, e^{j\omega kh}\, d\omega"/>이다. 적분 구간을 길이가 ω<sub>s</sub>인 구간으로 나누고 각각을 |ω| ≤ ω<sub>s</sub>/2로 평행 이동한다. <M x="e^{jn\omega_s kh} = 1"/>이므로 지수 함수는 변하지 않는다. 따라서{" "}
                    <M x="y(kh) = \frac{1}{2\pi}\int_{-\omega_s/2}^{\omega_s/2} \sum_n Y(\omega + n\omega_s)\, e^{j\omega kh}\, d\omega"/>이다. 즉 수열 y(kh)는 주기 함수 <M x="\frac{1}{h}\sum_n Y(\omega + n\omega_s)"/>의 Fourier 계수이고, 정리의 식은 이 함수의 Fourier series이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Copies of the spectrum are added at a distance of ω<sub>s</sub>. If Y vanishes for |ω| ≥ ω<sub>s</sub>/2, the copies do not overlap and y can be recovered from its samples (Shannon, 1949). The frequency ω<sub>s</sub>/2 = π/h is called the Nyquist frequency. A component above it appears in the samples at a lower frequency, the alias{" "}
                <M x="|\omega - \omega_s \operatorname{round}(\omega/\omega_s)|"/>. No computation after sampling can separate it from a real motion at that frequency.
            </p>} ko={<p>
                Spectrum의 사본이 ω<sub>s</sub> 간격으로 더해진다. |ω| ≥ ω<sub>s</sub>/2에서 Y가 0이면 사본이 겹치지 않으므로 sample로 y를 복원할 수 있다(Shannon, 1949). ω<sub>s</sub>/2 = π/h를 Nyquist frequency라고 한다. 이보다 높은 주파수 성분은 sample에서 더 낮은 주파수{" "}
                <M x="|\omega - \omega_s \operatorname{round}(\omega/\omega_s)|"/>로 나타나며, 이를 alias라고 한다. Sampling한 뒤에는 어떤 계산으로도 alias를 그 주파수의 실제 움직임과 구별할 수 없다.
            </p>}/>
            <Example title={t("vibration of a height sensor", "높이 sensor의 진동")}>
                <T en={<p>
                    The rotors shake the sensor with 20 mm at 50.5 Hz. Sampled at 50 Hz the vibration appears at 0.5 Hz, inside the bandwidth of the loop. The multirotor follows this apparent motion and moves by 29 mm in reality, more than the vibration itself. Sampled at 100 Hz the alias is at 49.5 Hz, and the vehicle moves by 0.01 mm. A vibration of 60 Hz sampled at 50 Hz appears at 10 Hz and moves it by 0.3 mm
                    (T = 0.05 s, 20 to 40 s after the start).
                </p>} ko={<p>
                    Rotor가 sensor를 50.5 Hz, 진폭 20 mm로 흔든다고 하자. 50 Hz로 sampling하면 이 진동은 0.5 Hz로 나타나며, 이는 loop의 bandwidth 안에 있다. Multirotor는 측정값에만 있는 이 움직임을 따라가서 실제로 29 mm 움직인다. 진동 자체보다 크다. 100 Hz로 sampling하면 alias는 49.5 Hz이고 기체는 0.01 mm 움직인다. 60 Hz의 진동을 50 Hz로 sampling하면 10 Hz로 나타나고 기체는
                    0.3 mm 움직인다(T = 0.05 s, 시작 후 20 s와 40 s 사이의 값).
                </p>}/>
            </Example>
            <T en={<p>
                The remedy is an analog low-pass filter before the sampler, an anti-aliasing filter. It has a price. A first-order filter that attenuates 50.5 Hz = 317 rad/s by a factor of 10 needs the corner frequency ω<sub>f</sub> = 317/√99 = 31.9 rad/s. Well below ω<sub>f</sub> its phase is −ω/ω<sub>f</sub>, like a delay of 1/ω<sub>f</sub> = 0.031 s. A higher sampling rate allows a higher corner frequency and thus a smaller
                delay. Many sensors therefore sample internally at several kilohertz and filter digitally before they reduce the rate.
            </p>} ko={<p>
                해결책은 sampling 앞에 두는 analog low-pass filter, 즉 anti-aliasing filter이다. 대신 phase를 잃는다. 1차 filter로 50.5 Hz = 317 rad/s를 1/10로 줄이려면 corner frequency가 ω<sub>f</sub> = 317/√99 = 31.9 rad/s여야 한다. ω<sub>f</sub>보다 훨씬 낮은 주파수에서 이 filter의 phase는 −ω/ω<sub>f</sub>이므로 1/ω<sub>f</sub> = 0.031 s의 delay와 같다. Sampling rate가 높으면 corner frequency를
                높게 잡을 수 있어 delay가 작다. 그래서 많은 sensor가 내부에서 수 kHz로 sampling하고 digital filter를 거친 뒤에 rate를 낮춘다.
            </p>}/>

            <h2>{t("Delay of the Zero-Order Hold", "Zero-order hold의 delay")}</h2>
            <T en={<p>
                Between two samples the output is constant. The response of the hold to one sample is a rectangle of length h, with the transform (1 − e<sup>−sh</sup>)/s. Together with the factor 1/h of the sampler,
            </p>} ko={<p>
                Sample 사이에서 출력은 일정하다. Sample 하나에 대한 hold의 응답은 길이가 h인 직사각형이고, 그 transform은 (1 − e<sup>−sh</sup>)/s이다. Sampler에서 나오는 1/h을 곱하면 다음을 얻는다.
            </p>}/>
            <Equation x="\frac{1 - e^{-j\omega h}}{j\omega h} = e^{-j\omega h/2}\,\frac{e^{j\omega h/2} - e^{-j\omega h/2}}{j\omega h} = e^{-j\omega h/2}\,\frac{\sin(\omega h/2)}{\omega h/2}" terms={[
                ["h", "sampling period"], ["\\omega", t("frequency, below the Nyquist frequency", "주파수. Nyquist frequency보다 낮다")], ["e^{-j\\omega h/2}", t("new term: a pure delay of half a sampling period", "새로 추가된 항. Sampling period의 절반인 delay")],
            ]}/>
            <T en={<p>
                For ωh ≪ 1 the last factor is 1 − (ωh)²/24, practically one. A sampled loop therefore behaves like the continuous one with an additional delay of h/2, and the <Link to={to("/algo/margins")}>delay margin</Link> tells how long h may be. The difference quotient of the rate has the same form, (1 − e<sup>−jωh</sup>)/h = jω · e<sup>−jωh/2</sup> · sin(ωh/2)/(ωh/2), and adds another h/2 to the derivative term, which dominates near
                the crossover. In total, sampling costs about one full period:
            </p>} ko={<p>
                ωh ≪ 1이면 마지막 인수는 1 − (ωh)²/24로 거의 1이다. 따라서 sampling한 loop는 continuous-time loop에 h/2의 delay를 더한 것처럼 움직이고, h를 얼마나 늘릴 수 있는지는 <Link to={to("/algo/margins")}>delay margin</Link>으로 알 수 있다. 속도를 구하는 차분도 (1 − e<sup>−jωh</sup>)/h = jω · e<sup>−jωh/2</sup> · sin(ωh/2)/(ωh/2)로 같은 형태이다. 그래서 crossover 근처에서 비중이 큰 derivative 항에
                h/2의 delay가 더 생긴다. 합하면 sampling으로 인한 delay는 약 한 주기이다.
            </p>}/>
            <table>
                <caption><T en="Table 1. Largest stable sampling period, searched in steps of 0.005 s with the spectral radius of the exact discrete-time loop, and the estimate by the delay margin 0.245 s of the continuous loop." ko="표 1. 안정한 최대 sampling period. 정확한 discrete-time loop의 spectral radius로 0.005 s 간격으로 탐색했다. 아래 줄은 continuous-time loop의 delay margin 0.245 s로 구한 추정값이다."/></caption>
                <thead><tr><th>{t("time delay T (s)", "time delay T (s)")}</th><th>0</th><th>0.05</th><th>0.10</th><th>0.15</th><th>0.20</th></tr></thead>
                <tbody>
                    <tr><th>{t("largest stable h (s)", "안정한 최대 h (s)")}</th><td>0.250</td><td>0.195</td><td>0.140</td><td>0.090</td><td>0.040</td></tr>
                    <tr><th>0.245 − T</th><td>0.245</td><td>0.195</td><td>0.145</td><td>0.095</td><td>0.045</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The rule fails for large ωh. If the velocity is measured, only the hold contributes and the estimate is 2 · 0.245 = 0.49 s, whereas the exact limit on the page on poles is 0.64 s. In any case the limit is not a design value. Table 2 shows how the response degrades before it is reached.
            </p>} ko={<p>
                ωh가 크면 이 규칙은 맞지 않는다. 속도를 직접 측정하면 hold의 delay만 있으므로 추정값은 2 · 0.245 = 0.49 s이지만, pole 페이지에서 구한 정확한 한계는 0.64 s이다. 또한 한계값을 설계값으로 써서는 안 된다. 표 2는 한계에 이르기 전에 응답이 나빠지는 과정을 보인다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Unit step of the PID loop with gains (6, 4, 4) and measured velocity, sampled with period h, simulated for 30 s", "표 2. 속도를 측정하고 gain이 (6, 4, 4)인 PID loop를 주기 h로 sampling했을 때의 단위 step 응답. 30 s 동안 시뮬레이션")}</caption>
                <thead><tr><th>h (s)</th><th>0.005</th><th>0.1</th><th>0.2</th><th>0.3</th><th>0.4</th><th>0.6</th></tr></thead>
                <tbody>
                    <tr><th>spectral radius</th><td>0.995</td><td>0.891</td><td>0.788</td><td>0.698</td><td>0.694</td><td>0.882</td></tr>
                    <tr><th>overshoot</th><td>33.3%</td><td>32.5%</td><td>31.9%</td><td>37.7%</td><td>51.0%</td><td>117.8%</td></tr>
                    <tr><th>2% settling time (s)</th><td>4.04</td><td>4.06</td><td>4.15</td><td>4.26</td><td>4.44</td><td>18.00</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Up to 0.2 s the sampled loop behaves like the continuous one. At 0.4 s the overshoot has grown to 51%, although the spectral radius is the smallest in the table. The spectral radius measures decay per sample and not per second, and it does not describe the overshoot.
            </p>} ko={<p>
                0.2 s까지는 sampling한 loop가 continuous-time loop와 거의 같다. 0.4 s에서는 spectral radius가 표에서 가장 작은데도 overshoot가 51%로 커진다. Spectral radius는 1초가 아니라 sample 하나마다 감쇠하는 정도를 나타내며, overshoot에 대해서는 알려 주지 않는다.
            </p>}/>

            <h2>{t("Discretization of a Controller", "제어기의 discretization")}</h2>
            <T en={<p>
                A plant is discretized exactly, because its input is constant between the samples. The input of a controller is a measurement that varies between the samples, so its differential equation can only be approximated. Three approximations of the derivative are common. Each replaces s by a function of z, the shift by one sample:
            </p>} ko={<p>
                Plant의 입력은 sample 사이에서 일정하므로 plant는 정확히 discretize할 수 있다. 반면 제어기의 입력은 sample 사이에서도 변하는 측정값이므로 제어기의 미분방정식은 근사할 수밖에 없다. 미분을 근사하는 방법은 세 가지가 흔히 쓰이며, 각각 s를 한 sample의 shift인 z의 함수로 바꾼다.
            </p>}/>
            <Equation x="\begin{aligned} \text{forward difference:} \quad & s \to \frac{z - 1}{h} & & z = 1 + sh \\ \text{backward difference:} \quad & s \to \frac{z - 1}{hz} & & z = \frac{1}{1 - sh} \\ \text{Tustin:} \quad & s \to \frac{2}{h}\,\frac{z - 1}{z + 1} & & z = \frac{1 + sh/2}{1 - sh/2} \end{aligned}" terms={[
                ["s", t("Laplace variable in the transfer function of the controller", "제어기의 transfer function에 있는 Laplace 변수")], ["z", t("new term: shift operator, z y(kh) = y(kh + h)", "새로 추가된 항. Shift operator. z y(kh) = y(kh + h)")], ["h", "sampling period"],
            ]}/>
            <Theorem title={t("image of the left half-plane", "left half-plane의 image")}>
                <T en={<p>
                    Under Tustin&apos;s rule |z| &lt; 1 if and only if Re s &lt; 0. The backward difference maps Re s &lt; 0 into the disk of radius 1/2 about 1/2. The forward difference maps it to Re z &lt; 1, so a stable pole s stays stable only for |1 + sh| &lt; 1. On the imaginary axis Tustin&apos;s rule evaluates the controller at a distorted frequency:
                </p>} ko={<p>
                    Tustin의 방법에서 |z| &lt; 1일 필요충분조건은 Re s &lt; 0이다. Backward difference는 Re s &lt; 0을 중심이 1/2, 반지름이 1/2인 disk 안으로 옮긴다. Forward difference는 Re z &lt; 1로 옮기므로, 안정한 pole s는 |1 + sh| &lt; 1일 때만 안정하게 남는다. 허수축에서 Tustin의 방법은 왜곡된 주파수에서 제어기의 값을 구한다.
                </p>}/>
                <Equation x="C_h(e^{j\omega h}) = C\!\left(j\,\frac{2}{h}\tan\frac{\omega h}{2}\right)" terms={[
                    ["C, C_h", t("controller in continuous time and its approximation by Tustin's rule", "continuous-time 제어기와 Tustin의 방법으로 근사한 제어기")], ["\\omega, h", t("frequency and sampling period", "주파수와 sampling period")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    |1 + a|² − |1 − a|² = 4 Re a. With a = sh/2 this proves the first statement. For the backward difference z − 1/2 = (1 + sh)/(2(1 − sh)), whose magnitude is below 1/2 by the same identity with a = sh. The forward difference is a scaling and a shift. For the last statement{" "}
                    <M x="\frac{e^{j\omega h} - 1}{e^{j\omega h} + 1} = j\tan\frac{\omega h}{2}"/>. ∎
                </p>} ko={<p>
                    |1 + a|² − |1 − a|² = 4 Re a이다. a = sh/2로 두면 첫째 주장을 얻는다. Backward difference에서는 z − 1/2 = (1 + sh)/(2(1 − sh))이고, 같은 식에 a = sh를 대입하면 크기가 1/2보다 작다. Forward difference는 배율과 평행 이동이다. 마지막 식은{" "}
                    <M x="\frac{e^{j\omega h} - 1}{e^{j\omega h} + 1} = j\tan\frac{\omega h}{2}"/>에서 나온다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                If the response has to be exact at one frequency ω₀, for example at a <Link to={to("/algo/loop-shaping")}>notch</Link>, the factor 2/h is replaced by ω₀/tan(ω₀h/2). This is called prewarping.
            </p>} ko={<p>
                <Link to={to("/algo/loop-shaping")}>Notch</Link>처럼 어떤 주파수 ω₀에서 응답이 정확해야 하면 2/h 대신 ω₀/tan(ω₀h/2)를 쓴다. 이를 prewarping이라고 한다.
            </p>}/>
            <table>
                <caption><T en="Table 3. Lead compensator C(s) = (1 + s)/(1 + s/16) at 4 rad/s after discretization: phase, and pole in z. Exact: 61.9°. Last column: phase of the hold." ko="표 3. Lead compensator C(s) = (1 + s)/(1 + s/16)을 discretize했을 때 4 rad/s에서의 phase와 z의 pole. 정확한 값은 61.9°이다. 마지막 열은 hold의 phase이다."/></caption>
                <thead><tr><th>h (s)</th><th>forward difference</th><th>Tustin</th><th>backward difference</th><th>hold</th></tr></thead>
                <tbody>
                    <tr><th>0.02</th><td>64.0°, 0.68</td><td>61.9°, 0.72</td><td>59.9°, 0.76</td><td>−2.3°</td></tr>
                    <tr><th>0.05</th><td>67.1°, 0.20</td><td>61.9°, 0.43</td><td>57.0°, 0.56</td><td>−5.7°</td></tr>
                    <tr><th>0.2</th><td>{t("84.3°, −2.20 (unstable)", "84.3°, −2.20 (불안정)")}</td><td>61.9°, −0.23</td><td>43.4°, 0.24</td><td>−22.9°</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Tustin&apos;s rule keeps the phase here even for h = 0.2 s, but the hold does not. The approximation of the controller and the delay of the hold are two different errors, and only the first can be removed by a better formula. For slow sampling the controller is designed directly in discrete time from the exactly discretized plant, as for <Link to={to("/algo/lqr")}>LQR</Link>.
            </p>} ko={<p>
                이 예에서 Tustin의 방법은 h = 0.2 s에서도 phase를 유지한다. 그러나 hold의 phase는 그대로 더해진다. 제어기를 근사하는 오차와 hold의 delay는 서로 다른 오차이며, 더 좋은 식으로 없앨 수 있는 것은 앞의 것뿐이다. Sampling이 느리면 정확히 discretize한 plant를 써서 처음부터 discrete-time에서 제어기를 설계한다. <Link to={to("/algo/lqr")}>LQR</Link>이 그 예이다.
            </p>}/>

            <h2>{t("Quantization and Limit Cycles", "Quantization과 limit cycle")}</h2>
            <Equation x="Q(y) = q \operatorname{round}(y/q), \qquad |Q(y) - y| \le \frac{q}{2}" terms={[
                ["q", t("new term: resolution of the encoder or converter", "새로 추가된 항. Encoder나 converter의 resolution")], ["Q(y)", t("new term: value received by the computer", "새로 추가된 항. 컴퓨터가 받는 값")], ["y", t("measured quantity", "측정하는 양")],
            ]}/>
            <T en={<p>
                If the error is distributed uniformly over the interval, its variance is q²/12. This model is useful for signals that cross many steps. Two consequences matter for control. First, the rate computed from differences has an error of up to q/h: for q = 2 mm and h = 5 ms this is 0.4 m/s, or 1.6 N in the command with K<sub>d</sub> = 4 N s/m. Faster sampling increases it. Second, near the
                target the error is not random. It is a function of the state, and the loop can enter a periodic motion.
            </p>} ko={<p>
                오차가 이 구간에 균일하게 분포한다면 분산은 q²/12이다. 이 모델은 신호가 여러 step을 지날 때 유용하다. 제어에서는 두 가지가 중요하다. 첫째, 차분으로 구한 속도에는 최대 q/h의 오차가 있다. q = 2 mm, h = 5 ms이면 0.4 m/s이고, K<sub>d</sub> = 4 N s/m이면 명령에서 1.6 N에 해당한다. Sampling이 빠를수록 이 오차가 커진다. 둘째, 목표 근처에서는
                오차가 random하지 않다. 오차가 상태의 함수이므로 loop가 주기적인 운동에 들어갈 수 있다.
            </p>}/>
            <Example title={t("a scalar unstable plant", "불안정한 1차 plant")}>
                <T en={<p>
                    Let x<sup>+</sup> = 1.5x + u with u = −1.5 Q(x) and q = 1. With an exact measurement the state would be zero after one step. With the quantizer, |x| &lt; 1/2 is read as zero, the input is zero, and x grows by the factor 1.5 per step until it leaves this interval. Then |x<sup>+</sup>| = 1.5 |x − Q(x)| ≤ 0.75. The state never leaves |x| ≤ 0.75, but it does not converge to zero from any start except those that hit zero exactly. Delchamps
                    (1990) proved that for an unstable plant no feedback from quantized measurements makes all trajectories converge to zero.
                </p>} ko={<p>
                    x<sup>+</sup> = 1.5x + u, u = −1.5 Q(x), q = 1이라고 하자. 측정이 정확하면 상태는 한 step 만에 0이 된다. Quantizer가 있으면 |x| &lt; 1/2이 0으로 읽히므로 입력은 0이고, x는 이 구간을 벗어날 때까지 step마다 1.5배로 커진다. 벗어난 다음에는 |x<sup>+</sup>| = 1.5 |x − Q(x)| ≤ 0.75이다. 상태는 |x| ≤ 0.75를 벗어나지 않지만, 정확히 0에 도달하는 특별한 초기 상태가 아니면 0으로 수렴하지 않는다. Delchamps(1990)는
                    불안정한 plant에서는 quantize된 측정값을 쓰는 어떤 feedback으로도 모든 trajectory를 0으로 수렴시킬 수는 없음을 증명했다.
                </p>}/>
            </Example>
            <Theorem title={t("bound on the oscillation", "진동의 bound")}>
                <T en={<p>Let the loop without quantizer be linear and asymptotically stable, and let g<sub>k</sub> be the error of y, k samples after a measurement error of size 1 in a single sample. Then</p>}
                   ko={<p>Quantizer가 없는 loop가 선형이고 asymptotically stable하다고 하자. 한 sample에만 크기 1의 측정 오차가 있을 때, k sample 뒤 y의 오차를 g<sub>k</sub>라고 하자. 그러면 다음이 성립한다.</p>}/>
                <Equation x="\limsup_{k \to \infty} |y_k - r| \;\le\; \frac{q}{2} \sum_{k=0}^{\infty} |g_k|" terms={[
                    ["y_k, r", t("output at the sample k and constant target", "sample k에서의 출력과 일정한 목표")], ["q", t("resolution", "resolution")], ["g_k", t("new term: impulse response from the measurement error to the output", "새로 추가된 항. 측정 오차에서 출력으로 가는 impulse response")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>The quantizer is replaced by an added error v<sub>k</sub> with |v<sub>k</sub>| ≤ q/2. By linearity y<sub>k</sub> − r is the decaying response to the initial state plus Σ<sub>i</sub> g<sub>i</sub>v<sub>k−i</sub>, and the magnitude of the sum is at most (q/2) Σ<sub>i</sub> |g<sub>i</sub>|. ∎</p>}
                   ko={<p>Quantizer를 |v<sub>k</sub>| ≤ q/2인 오차 v<sub>k</sub>를 더하는 것으로 바꾼다. 선형이므로 y<sub>k</sub> − r은 감쇠하는 초기 상태의 응답과 Σ<sub>i</sub> g<sub>i</sub>v<sub>k−i</sub>의 합이고, 이 합의 크기는 (q/2) Σ<sub>i</sub> |g<sub>i</sub>| 이하이다. ∎</p>}/>
            </Proof>
            <table>
                <caption><T en="Table 4. Height error of the altitude loop with an encoder, T = 0.05 s, target 1 m, between 20 and 40 s after the start. The bound includes the motion between the samples." ko="표 4. Encoder를 쓰는 고도 제어 loop의 높이 오차. T = 0.05 s, 목표 1 m이고, 시작 후 20 s와 40 s 사이의 값이다. Bound에는 sample 사이의 움직임도 포함했다."/></caption>
                <thead><tr><th>q (mm)</th><th>h (s)</th><th>rms (mm)</th><th>{t("largest (mm)", "최대 (mm)")}</th><th>{t("bound (mm)", "bound (mm)")}</th></tr></thead>
                <tbody>
                    <tr><th rowSpan={4}>2</th><td>0.005</td><td>0.53</td><td>1.03</td><td>1.63</td></tr>
                    <tr><td>0.02</td><td>0.55</td><td>1.06</td><td>1.73</td></tr>
                    <tr><td>0.05</td><td>0.68</td><td>1.11</td><td>2.01</td></tr>
                    <tr><td>0.1</td><td>0.78</td><td>1.17</td><td>3.31</td></tr>
                    <tr><th rowSpan={4}>10</th><td>0.005</td><td>2.62</td><td>5.14</td><td>8.17</td></tr>
                    <tr><td>0.02</td><td>2.76</td><td>5.23</td><td>8.63</td></tr>
                    <tr><td>0.05</td><td>3.39</td><td>5.56</td><td>10.03</td></tr>
                    <tr><td>0.1</td><td>3.52</td><td>6.35</td><td>16.55</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The vehicle does not come to rest at any sampling period. The amplitude is slightly above q/2 and proportional to q, and faster sampling reduces it only a little: a higher rate does not replace a finer encoder. The bound is safe but not tight, because the errors of the actual motion do not have the worst signs.
            </p>} ko={<p>
                어떤 sampling period에서도 기체는 정지하지 않는다. 진폭은 q/2보다 조금 크고 q에 비례한다. Sampling을 빠르게 해도 조금만 줄어들므로 높은 sampling rate가 정밀한 encoder를 대신하지는 못한다. Bound는 항상 성립하지만 여유가 크다. 실제 움직임에서는 오차의 부호가 가장 나쁜 조합이 아니기 때문이다.
            </p>}/>

            <h2>{t("Time Delay in Discrete Time", "Discrete-time에서의 time delay")}</h2>
            <T en={<p>
                Sensor processing, communication and computation delay the command by T. In continuous time the delay e<sup>−sT</sup> makes the characteristic equation transcendental. In discrete time a delay only adds a finite number of states, the commands that have been sent but have not yet acted:
            </p>} ko={<p>
                Sensor 처리, 통신, 계산 때문에 명령은 T만큼 늦게 작용한다. Continuous time에서는 delay e<sup>−sT</sup> 때문에 characteristic equation이 다항식이 아니다. Discrete time에서는 delay가 유한 개의 상태를 더할 뿐이다. 추가되는 상태는 이미 보냈지만 아직 작용하지 않은 명령이다.
            </p>}/>
            <Equation x="\begin{gathered} x_{k+1} = A_d\, x_k + \Gamma_1\, u_{k-n} + \Gamma_0\, u_{k-n+1}, \qquad T = (n - 1)h + T' \\ \Gamma_0 = \int_0^{h - T'}\! e^{A\sigma} d\sigma\, B, \qquad \Gamma_1 = \int_{h - T'}^{h}\! e^{A\sigma} d\sigma\, B \end{gathered}" terms={[
                ["x_k, u_k", t("state and command at the sample k", "sample k에서의 상태와 명령")], ["A_d", <T en={<>exact transition matrix over one period, e<sup>Ah</sup></>} ko={<>한 주기 동안의 정확한 transition matrix e<sup>Ah</sup></>}/>], ["T, n, T'", t("new term: delay, divided into full periods and a remainder 0 < T' ≤ h", "새로 추가된 항. Delay를 주기의 배수와 나머지 0 < T' ≤ h로 나눈다")],
                ["\\Gamma_0, \\Gamma_1", t("new term: effect of the newer and of the older command within one period", "새로 추가된 항. 한 주기 안에서 새 명령과 이전 명령이 미치는 영향")], ["A, B", t("continuous-time plant", "continuous-time plant")],
            ]}/>
            <T en={<p>
                At the time kh + T&apos; the acting command changes from u<sub>k−n</sub> to u<sub>k−n+1</sub>, and the formula is the solution of the linear equation on the two parts of the period. With the state (x<sub>k</sub>, u<sub>k−1</sub>, …, u<sub>k−n</sub>) the loop is again x⁺ = Fx, and a spectral radius below one decides stability exactly. Table 1 was computed in this way. The implementation uses a common grid of 0.005 s for T and h
                and obtains the columns of F by advancing the unit vectors by one period.
            </p>} ko={<p>
                시각 kh + T&apos;에 작용하는 명령이 u<sub>k−n</sub>에서 u<sub>k−n+1</sub>로 바뀐다. 위의 식은 주기를 두 부분으로 나누어 선형 방정식을 푼 결과이다. 상태를 (x<sub>k</sub>, u<sub>k−1</sub>, …, u<sub>k−n</sub>)으로 잡으면 loop는 다시 x⁺ = Fx의 형태가 되고, spectral radius가 1보다 작은지로 안정성을 정확히 판정한다. 표 1은 이렇게 계산했다. 구현에서는 T와 h를 0.005 s의
                같은 격자에 두고, 단위 벡터를 한 주기만큼 전진시켜 F의 열을 구한다.
            </p>}/>

            <h2>Smith Predictor</h2>
            <T en={<p>
                A delay in the loop limits the gains. Smith (1957) proposed to feed back the output that a model predicts without the delay. Let P = P₀e<sup>−sT</sup>, let the model be <M x="\hat P = \hat P_0 e^{-s\hat T}"/>, and let C₀ be designed for the plant without delay:
            </p>} ko={<p>
                Loop 안의 delay는 gain을 제한한다. Smith(1957)는 모델로 예측한, delay가 없는 출력을 feedback하는 방법을 제안했다. Plant가 P = P₀e<sup>−sT</sup>, 모델이 <M x="\hat P = \hat P_0 e^{-s\hat T}"/>이고, C₀은 delay가 없는 plant에 대해 설계한 제어기라고 하자.
            </p>}/>
            <Equation x="u = C_0\,\big(r - y - (\hat P_0 - \hat P)\,u\big) \quad\Rightarrow\quad \frac{y}{r} = \frac{C_0\,P}{1 + C_0\,(\hat P_0 + P - \hat P)}" terms={[
                ["P_0, T", t("new term: plant without its delay, and the delay", "새로 추가된 항. Delay를 뺀 plant와 delay")], ["\\hat P_0, \\hat T, \\hat P", t("new term: their models, and the complete model", "새로 추가된 항. 각각의 모델과 전체 모델")], ["C_0", t("new term: controller designed for P₀", "새로 추가된 항. P₀에 대해 설계한 제어기")], ["r, y, u", t("reference, output, input", "reference, 출력, 입력")],
            ]}/>
            <Theorem title={t("exact model and wrong delay", "정확한 모델과 틀린 delay")}>
                <T en={<ol>
                    <li>If <M x="\hat P = P"/>, then y/r = e<sup>−sT</sup> <M x="\mathcal{T}_0"/> with <M x="\mathcal{T}_0 = C_0P_0/(1 + C_0P_0)"/>. The response is that of the loop without delay, shifted by T.</li>
                    <li>If <M x="\hat P_0 = P_0"/> but <M x="\hat T \ne T"/>, the denominator is (1 + C₀P₀)(1 + <M x="\mathcal{T}_0\Delta"/>) with <M x="\Delta = e^{-sT} - e^{-s\hat T}"/>. If C₀ stabilizes P₀, the response to r stays stable as long as</li>
                </ol>} ko={<ol>
                    <li><M x="\hat P = P"/>이면 y/r = e<sup>−sT</sup> <M x="\mathcal{T}_0"/>이고 <M x="\mathcal{T}_0 = C_0P_0/(1 + C_0P_0)"/>이다. 응답은 delay가 없는 loop의 응답을 T만큼 늦춘 것이다.</li>
                    <li><M x="\hat P_0 = P_0"/>이지만 <M x="\hat T \ne T"/>이면 분모는 (1 + C₀P₀)(1 + <M x="\mathcal{T}_0\Delta"/>)이고 <M x="\Delta = e^{-sT} - e^{-s\hat T}"/>이다. C₀이 P₀을 안정화하면, 다음이 성립하는 동안 r에 대한 응답이 안정하다.</li>
                </ol>}/>
                <Equation x="|\mathcal{T}_0(j\omega)|\; 2\left|\sin\frac{\omega\,(T - \hat T)}{2}\right| < 1 \quad \text{for all } \omega" terms={[
                    ["\\mathcal{T}_0", t("complementary sensitivity of the loop without delay", "delay가 없는 loop의 complementary sensitivity")], ["T - \\hat T", t("error of the assumed delay", "가정한 delay의 오차")], ["\\omega", t("frequency", "주파수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Part 1 follows by inserting <M x="\hat P = P"/> into y/r. For part 2, <M x="1 + C_0P_0 + C_0P_0\Delta = (1 + C_0P_0)(1 + \mathcal{T}_0\Delta)"/>. The first factor has only stable zeros. By the robust stability theorem on the <Link to={to("/algo/margins")}>page on margins</Link> the second has none in the right half-plane if <M x="|\mathcal{T}_0\Delta| < 1"/> on the imaginary axis, and{" "}
                    <M x="|e^{-j\omega T} - e^{-j\omega\hat T}| = 2|\sin(\omega(T - \hat T)/2)|"/>. ∎
                </p>} ko={<p>
                    1은 y/r에 <M x="\hat P = P"/>를 대입하면 나온다. 2에서는 <M x="1 + C_0P_0 + C_0P_0\Delta = (1 + C_0P_0)(1 + \mathcal{T}_0\Delta)"/>이다. 첫째 인수의 zero는 모두 안정하다. <Link to={to("/algo/margins")}>Margin 페이지</Link>의 robust stability 정리에 의해 허수축에서 <M x="|\mathcal{T}_0\Delta| < 1"/>이면 둘째 인수의 zero는 right half-plane에 없다. 그리고{" "}
                    <M x="|e^{-j\omega T} - e^{-j\omega\hat T}| = 2|\sin(\omega(T - \hat T)/2)|"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                Only the difference of the delays enters. Since |Δ| ≤ ω<M x="|T - \hat T|"/>, the largest value 4.53 rad/s of <M x="\omega|\mathcal{T}_0|"/> from the page on margins gives the sufficient condition <M x="|T - \hat T| < 0.22"/> s. Prediction thus does not remove the sensitivity to delay. It moves the reference point from zero to the assumed delay. The faster C₀ is, the larger is the bandwidth of <M x="\mathcal{T}_0"/> and the smaller the permitted error.
            </p>} ko={<p>
                조건에는 두 delay의 차이만 들어 있다. |Δ| ≤ ω<M x="|T - \hat T|"/>이고, margin 페이지에서 구한 <M x="\omega|\mathcal{T}_0|"/>의 최댓값이 4.53 rad/s이므로 <M x="|T - \hat T| < 0.22"/> s이면 충분하다. 즉 prediction을 써도 delay에 대한 민감도는 없어지지 않고, 기준점이 0에서 가정한 delay로 옮겨질 뿐이다. C₀이 빠를수록 <M x="\mathcal{T}_0"/>의 bandwidth가 커져서 허용되는 오차는 작아진다.
            </p>}/>
            <h3>{t("Integrating Plants", "Integrator가 있는 plant")}</h3>
            <T en={<p>
                The theorem concerns the response to r. For a disturbance d at the plant input, eliminating u with an exact model gives
            </p>} ko={<p>
                위의 정리는 r에 대한 응답만 다룬다. 모델이 정확할 때 plant 입력에 작용하는 disturbance d에 대해 u를 소거하면 다음과 같다.
            </p>}/>
            <Equation x="\frac{y}{d} = P\,\big(1 - \mathcal{T}_0\,e^{-sT}\big) \;\approx\; \frac{1}{ms^2}\, sT = \frac{T}{m\,s} \qquad (s \to 0)" terms={[
                ["d", t("disturbance force at the plant input", "plant 입력에 작용하는 힘 disturbance")], ["P, \\mathcal{T}_0, T", t("plant with delay, complementary sensitivity without delay, delay", "delay가 있는 plant, delay가 없는 loop의 complementary sensitivity, delay")], ["m", t("mass of the vehicle", "기체의 질량")],
            ]}/>
            <T en={<p>
                The poles of P remain in y/d. For an unstable plant the predictor is therefore not internally stable, whatever C₀ is. For the altitude plant with its double integrator, 1 − <M x="\mathcal{T}_0"/>e<sup>−sT</sup> has only a simple zero at s = 0, because <M x="\mathcal{T}_0 = 1 + O(s^2)"/> for a PD controller. One integrator remains, and a constant force makes the vehicle drift with the speed dT/m, 0.2 m/s for 1 N and 0.2 s. The reason
                is that the undelayed and the delayed model do not know the force, and their difference contains no information about the resulting speed. Åström, Hang and Lim (1994) modify the predictor for plants with an integrator.
            </p>} ko={<p>
                P의 pole이 y/d에 그대로 남는다. 따라서 plant가 불안정하면 C₀을 어떻게 정해도 predictor를 쓴 loop는 internally stable하지 않다. 고도 제어 plant에는 integrator가 두 개 있다. PD 제어기에서는 <M x="\mathcal{T}_0 = 1 + O(s^2)"/>이므로 1 − <M x="\mathcal{T}_0"/>e<sup>−sT</sup>는 s = 0에 zero가 하나뿐이고, integrator 하나가 남는다. 그래서 일정한 힘이 작용하면 기체는 속도 dT/m로 계속 밀려난다.
                힘이 1 N, T = 0.2 s이면 0.2 m/s이다. Delay가 없는 모델과 있는 모델이 모두 이 힘을 모르므로, 두 모델의 차이에는 힘으로 생긴 속도에 대한 정보가 없기 때문이다. Åström, Hang, Lim(1994)은 integrator가 있는 plant에 맞게 predictor를 수정했다.
            </p>}/>
            <h3>{t("Prediction of the State", "상태의 prediction")}</h3>
            <T en={<p>
                If the state is measured, the prediction can start from it instead of from a free-running model. The commands sent during the last T seconds are known, and the solution of the linear equation gives the state at which the present command will act:
            </p>} ko={<p>
                상태를 측정할 수 있으면 따로 실행하는 모델 대신 측정한 상태에서 prediction을 시작할 수 있다. 최근 T초 동안 보낸 명령을 알고 있으므로, 지금 보내는 명령이 작용할 시점의 상태를 선형 방정식의 해로 구할 수 있다.
            </p>}/>
            <Equation x="\dot x = Ax + Bu(t - T), \qquad u(t) = -K\left(e^{AT}x(t) + \int_{t-T}^{t} e^{A(t - \sigma)} B\,u(\sigma)\, d\sigma\right)" terms={[
                ["x, u", t("state and command", "상태와 명령")], ["K", t("feedback gain designed without delay", "delay 없이 설계한 feedback gain")], ["e^{AT}x(t) + \\ldots", t("new term: predicted state x(t + T)", "새로 추가된 항. 예측한 상태 x(t + T)")], ["T", t("delay", "delay")],
            ]}/>
            <T en={<p>
                With an exact model the bracket equals x(t + T), so for t ≥ T the closed loop is <M x="\dot x = (A - BK)x"/>. Its finitely many poles can be placed as without delay, also for an unstable plant (Manitius and Olbrot, 1979). In discrete time the integral is a sum over the stored commands. A constant force is still missing in the prediction, but the error does not accumulate because each prediction starts from a measurement. It leaves a finite offset.{" "}
                <Link to={to("/algo/mpc")}>MPC</Link> compensates its computing time in the same way.
            </p>} ko={<p>
                모델이 정확하면 괄호 안은 x(t + T)와 같으므로 t ≥ T에서 closed loop는 <M x="\dot x = (A - BK)x"/>이다. Pole은 유한 개이고, plant가 불안정해도 delay가 없을 때처럼 배치할 수 있다(Manitius, Olbrot, 1979). Discrete time에서 적분은 저장한 명령에 대한 합이 된다. 일정한 힘은 여전히 prediction에 들어 있지 않다. 그러나 매번 측정값에서 시작하므로 오차가 누적되지 않고 유한한 offset만 남는다.{" "}
                <Link to={to("/algo/mpc")}>MPC</Link>에서 계산 시간을 보상하는 방법도 이와 같다.
            </p>}/>

            <Algorithm code={`every h seconds:
    y ← Q(sensor)                                          # 1
    v ← (y − y_previous) / h
    x_p ← (y, v, thrust estimate)
    for each stored command u_j still on its way:          # 2
        x_p ← A_step x_p + B_step u_j
    u ← K_p (r − x_p.height) − K_d x_p.rate                # 3
    store u, remove commands that have acted
    send u, held until the next command                    # 4`} steps={[
                {en: "Filtering against aliasing takes place before this line, in the sensor.", ko: "Aliasing을 막는 filter는 이 줄보다 앞, 즉 sensor 안에 있어야 한다."},
                {en: "This loop is the state predictor. The Smith predictor instead advances two models with the same commands, one without and one with the delay, and adds their difference in height to y.", ko: "이 반복이 state predictor이다. Smith predictor는 대신 같은 명령으로 delay가 없는 모델과 있는 모델을 함께 전진시키고, 두 높이의 차이를 y에 더한다."},
                {en: "The feedback law is the one designed without delay.", ko: "Feedback law는 delay 없이 설계한 것과 같다."},
                {en: "Sending at a fixed time after the sample makes the delay constant and therefore predictable.", ko: "Sample 후 정해진 시간에 명령을 보내면 delay가 일정하므로 예측할 수 있다."},
            ]}/>
            <T en={<p>
                With n commands on their way the prediction costs n products of a matrix and a vector. Numerically the rate is the critical quantity: its quantization error q/h is multiplied by the predicted time, so the state predictor needs a finer encoder or a <Link to={to("/algo/kalman-filter")}>filter</Link>. The test of stability computes the spectral radius of a matrix with at most 10 + n rows. Forming its characteristic polynomial would lose accuracy for large n, so the browser version squares the matrix repeatedly and
                uses <M x="\rho = \lim \lVert F^N\rVert^{1/N}"/>.
            </p>} ko={<p>
                아직 작용하지 않은 명령이 n개이면 prediction에는 행렬과 벡터의 곱이 n번 필요하다. 수치적으로 문제가 되는 것은 속도이다. Quantization error q/h에 예측하는 시간이 곱해지므로 state predictor에는 더 정밀한 encoder나 <Link to={to("/algo/kalman-filter")}>filter</Link>가 필요하다. 안정성은 행이 최대 10 + n개인 행렬의 spectral radius로 판정한다. n이 크면 characteristic polynomial을 만드는 과정에서 정확도를 잃는다. 그래서 브라우저용 구현은 행렬을
                반복하여 제곱하고 <M x="\rho = \lim \lVert F^N\rVert^{1/N}"/>을 쓴다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><DigitalLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption><T en="Table 5. Prediction with the assumed delay 0.2 s and h = 0.02 s, exact encoder. Overshoot of a step of 1 m, largest error between 20 and 40 s, and height 20 s and 40 s after a load of −1 N starting from rest at 0 m." ko="표 5. 가정한 delay가 0.2 s, h = 0.02 s이고 encoder가 정확할 때의 prediction. 1 m step의 overshoot, 20 s와 40 s 사이의 최대 오차, 0 m에 정지한 상태에서 −1 N의 load가 작용하고 20 s, 40 s가 지난 뒤의 높이이다."/></caption>
                <thead><tr><th>{t("actual delay (s)", "실제 delay (s)")}</th><th>{t("controller", "제어기")}</th><th>overshoot</th><th>{t("late error (mm)", "후반 오차 (mm)")}</th><th>{t("height under load (m)", "load가 있을 때의 높이 (m)")}</th></tr></thead>
                <tbody>
                    <tr><th rowSpan={3}>0.2</th><td>{t("no prediction", "prediction 없음")}</td><td>25%</td><td>2.7</td><td>−0.17, −0.17</td></tr>
                    <tr><td>Smith predictor</td><td>0%</td><td>0.0</td><td>−4.15, −8.15</td></tr>
                    <tr><td>state predictor</td><td>0%</td><td>0.0</td><td>−0.32, −0.32</td></tr>
                    <tr><th rowSpan={3}>0.3</th><td>{t("no prediction", "prediction 없음")}</td><td colSpan={3}>{t("diverges", "발산")}</td></tr>
                    <tr><td>Smith predictor</td><td>6%</td><td>0.0</td><td>−4.17, −8.17</td></tr>
                    <tr><td>state predictor</td><td>10%</td><td>0.0</td><td>−0.32, −0.32</td></tr>
                    <tr><th rowSpan={3}>0.4</th><td>{t("no prediction", "prediction 없음")}</td><td colSpan={3}>{t("diverges", "발산")}</td></tr>
                    <tr><td>Smith predictor</td><td>29%</td><td>0.2</td><td>−4.19, −8.19</td></tr>
                    <tr><td>state predictor</td><td>44%</td><td>222.0</td><td>−0.37, −0.34</td></tr>
                    <tr><th rowSpan={2}>0.45</th><td>Smith predictor</td><td>43%</td><td>25.2</td><td>−4.19, −8.20</td></tr>
                    <tr><td>state predictor</td><td colSpan={3}>{t("diverges", "발산")}</td></tr>
                    <tr><th rowSpan={2}>0.5</th><td>Smith predictor</td><td>136%</td><td>1361.3</td><td>−4.44, −7.81</td></tr>
                    <tr><td>state predictor</td><td colSpan={3}>{t("diverges", "발산")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                With the correct delay both predictors remove the overshoot. The Smith predictor tolerates the larger error of the delay, between 0.25 and 0.3 s, in agreement with the sufficient value of 0.22 s. Under the load it drifts by 4 m in 20 s, as computed above, and is not usable for this plant without modification. The state predictor stays at −0.32 m, about twice the offset without prediction.
            </p>} ko={<p>
                Delay가 정확하면 두 predictor 모두 overshoot를 없앤다. Delay의 오차는 Smith predictor가 더 크게 견디며, 그 한계는 0.25 s와 0.3 s 사이이다. 충분조건으로 구한 0.22 s와 모순되지 않는다. 그러나 load가 있으면 앞에서 계산한 대로 20 s마다 4 m씩 밀려나므로, 이 plant에는 수정하지 않고 쓸 수 없다. State predictor는 −0.32 m에서 멈추며, 이는 prediction이 없을 때 offset의 약 두 배이다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The analysis assumes a constant period and a constant delay. On a computer that is shared with other tasks both vary, and a loop that is stable for every fixed delay in an interval need not be stable if the delay changes within it. The estimate by h/2 is valid only for crossover frequencies well below 1/h. The bound on the limit cycle covers the quantization of the measurement. Quantization of the actuator and friction lead to similar oscillations with other
                amplitudes. Predictors improve the response to the reference, but no controller can react to a disturbance earlier than T after it is measured.
            </p>} ko={<p>
                이 분석은 주기와 delay가 일정하다고 가정한다. 다른 작업과 함께 실행하는 컴퓨터에서는 둘 다 변한다. 어떤 구간의 모든 일정한 delay에서 안정한 loop라도 delay가 그 구간 안에서 변하면 안정하지 않을 수 있다. h/2로 추정하는 방법은 crossover frequency가 1/h보다 훨씬 낮을 때만 유효하다. Limit cycle의 bound는 측정값의 quantization만 다룬다. Actuator의 quantization과 마찰도 비슷한 진동을 일으키지만
                진폭은 다르다. Predictor는 reference에 대한 응답을 개선할 뿐이며, 어떤 제어기도 disturbance를 측정한 뒤 T가 지나기 전에는 반응할 수 없다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/digital.py", code: python}, {path: "document/src/engine/digital.ts", code: typescript}]}/>
            <References works={["astrom", "shannon", "tustin", "delchamps", "smith", "deadtime", "manitius", "franklin"]}/>
        </>
    )
}

export default DigitalControl
