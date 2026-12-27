import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import PolesLab from "../views/PolesLab"
import python from "../../../python/copt/control/poles.py?raw"
import typescript from "../engine/poles.ts?raw"

const Poles = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A linear time-invariant system is stable if and only if all its poles lie in the open left half-plane. This page states the
                condition for continuous-time and discrete-time systems, derives the Routh–Hurwitz criterion, which decides it without computing the
                poles, and measures how far the sampling period of a digital controller may grow. The example is the altitude loop of the PID page.
            </p>} ko={<p>
                Linear time-invariant system이 안정할 필요충분조건은 모든 pole이 open left half-plane에 있는 것이다. 이 페이지에서는
                continuous-time과 discrete-time에서의 조건을 정리하고, pole을 계산하지 않고 안정성을 판별하는 Routh–Hurwitz criterion을 다룬다.
                디지털 제어기의 sampling period를 얼마나 늘릴 수 있는지도 측정한다. 예제는 PID 페이지의 고도 제어 loop이다.
            </p>}/>

            <h2>{t("Poles and Stability", "Pole과 안정성")}</h2>
            <T en={<p>The solution of a linear system is a sum of modes, one for each eigenvalue of A if A is diagonalisable:</p>}
               ko={<p>A가 diagonalizable이면 선형 시스템의 해는 A의 eigenvalue마다 하나씩 있는 mode의 합이다.</p>}/>
            <Equation x="\dot x = A x \;\Rightarrow\; x(t) = \sum_i c_i e^{\lambda_i t} v_i, \qquad x(t) \to 0 \;\; \forall x(0) \iff \operatorname{Re} \lambda_i < 0 \;\; \forall i" terms={[
                ["x", t("state", "상태")], ["A", t("matrix of the closed loop", "closed loop의 행렬")],
                ["\\lambda_i, v_i", t("eigenvalues and eigenvectors of A", "A의 eigenvalue와 eigenvector")], ["c_i", t("coefficients given by x(0)", "x(0)로 정해지는 계수")],
            ]}/>
            <T en={<p>
                The eigenvalues are the roots of the characteristic polynomial <M x="\det(sI - A)"/>. They coincide with the poles of the transfer
                function if no pole is cancelled by a zero. The equivalence with Re λ &lt; 0 also holds when A is not diagonalisable, since the
                polynomial factors in t are dominated by the exponentials. A complex pair <M x="-\zeta\omega_n \pm j\omega_n\sqrt{1-\zeta^2}"/> gives an
                oscillation with natural frequency ωₙ and damping ratio ζ.
            </p>} ko={<p>
                Eigenvalue는 characteristic polynomial <M x="\det(sI - A)"/>의 근이다. Pole-zero cancellation이 없으면 transfer function의
                pole과 같다. A가 diagonalizable이 아니어도 t의 다항식보다 지수 함수가 빠르게 줄어들므로 Re λ &lt; 0 조건은 그대로 성립한다. Complex
                pole 쌍 <M x="-\zeta\omega_n \pm j\omega_n\sqrt{1-\zeta^2}"/>은 natural frequency가 ωₙ이고 damping ratio가 ζ인 진동을 만든다.
            </p>}/>

            <h2>Routh–Hurwitz criterion</h2>
            <T en={<p>Without saturation and derivative filter, the altitude loop has the characteristic polynomial</p>}
               ko={<p>Saturation과 derivative filter가 없을 때 고도 제어 loop의 characteristic polynomial은 다음과 같다.</p>}/>
            <Equation x="D(s) = m \tau_m s^4 + m s^3 + K_d s^2 + K_p s + K_i" terms={[
                ["m", t("mass, 1 kg", "질량. 1 kg")], ["\\tau_m", t("time constant of the motors, 0.05 s", "모터의 time constant. 0.05 s")],
                ["K_p, K_i, K_d", t("proportional, integral and derivative gains", "proportional, integral, derivative gain")], ["s", t("Laplace variable", "Laplace 변수")],
            ]}/>
            <T en={<p>
                The Routh array starts with the coefficients in two rows and continues with 2×2 determinants. The number of sign changes in its
                first column equals the number of roots with positive real part:
            </p>} ko={<p>
                Routh array는 계수를 두 행에 번갈아 적고, 그다음 행을 2×2 determinant로 계산하여 만든다. 첫 번째 열의 부호가 바뀌는 횟수는
                실수부가 양수인 근의 수와 같다.
            </p>}/>
            <Equation x="\begin{array}{c|ccc} s^4 & m\tau_m & K_d & K_i \\ s^3 & m & K_p & 0 \\ s^2 & b_1 & K_i & \\ s^1 & c_1 & & \\ s^0 & K_i & & \end{array} \qquad b_1 = K_d - \tau_m K_p, \quad c_1 = K_p - \frac{m K_i}{b_1}" terms={[
                ["b_1, c_1", t("new term: entries of the first column computed from the two rows above", "새로 추가된 항. 위의 두 행에서 계산하는 첫 번째 열의 원소")],
                ["m, \\tau_m", t("mass and motor time constant", "질량과 모터의 time constant")], ["K_p, K_i, K_d", t("gains", "gain")],
            ]}/>
            <T en={<p>
                All entries are positive if and only if <M x="K_i > 0"/>, <M x="K_d > \tau_m K_p"/> and{" "}
                <M x="(K_d - \tau_m K_p) K_p > m K_i"/>. For <M x="K_p = 6"/> and <M x="K_d = 4"/> the last condition gives Kᵢ &lt; 22.2. Table 1 agrees: the
                loop is stable for Kᵢ = 20 and has two poles in the right half-plane for Kᵢ = 24.
            </p>} ko={<p>
                모든 원소가 양수일 필요충분조건은 <M x="K_i > 0"/>, <M x="K_d > \tau_m K_p"/>,{" "}
                <M x="(K_d - \tau_m K_p) K_p > m K_i"/>이다. <M x="K_p = 6, K_d = 4"/>이면 마지막 조건에서 Kᵢ &lt; 22.2를 얻는다. 표 1에서도 Kᵢ = 20이면
                안정하고, Kᵢ = 24이면 right half-plane에 pole이 두 개 있다.
            </p>}/>

            <h2>Root locus</h2>
            <T en={<p>
                The root locus is the set of closed-loop poles as one parameter varies, here a factor on all three gains. With an integral term the
                loop has three poles at the origin, and two of them move into the right half-plane for a small factor. A reduction of the
                loop gain can therefore destabilise the loop. This property is called conditional stability.
            </p>} ko={<p>
                Root locus는 매개변수 하나를 바꿀 때 closed-loop pole이 지나는 자리이다. 여기서는 세 gain에 같은 배수를 곱한다. Integral 항이
                있으면 loop transfer function의 pole 세 개가 원점에 있고, 배수가 작을 때 그중 두 개가 right half-plane으로 들어간다. 따라서 loop
                gain을 줄여도 불안정해질 수 있다. 이 성질을 conditional stability라고 한다.
            </p>}/>

            <h2>{t("Discrete-Time Systems", "Discrete-time system")}</h2>
            <T en={<p>
                A digital controller reads the state every <M x="T_s"/> seconds and holds its output in between (zero-order hold). Exact discretisation of the
                plant gives a difference equation, whose stability is decided by the unit circle:
            </p>} ko={<p>
                디지털 제어기는 <M x="T_s"/>초마다 상태를 읽고 그 사이에는 출력을 유지한다(zero-order hold). Plant를 정확히 이산화하면 difference equation을
                얻으며, 안정성은 unit circle로 판별한다.
            </p>}/>
            <Equation x="x_{k+1} = (A_d - B_d K) x_k, \quad A_d = e^{A T_s}, \quad B_d = \int_0^{T_s} e^{A\tau} d\tau \, B, \qquad x_k \to 0 \iff \rho(A_d - B_d K) < 1" terms={[
                ["T_s", t("new term: sampling period", "새로 추가된 항. sampling period")], ["A_d, B_d", t("discretised plant", "이산화한 plant")], ["K", t("feedback gain", "feedback gain")],
                ["\\rho", t("new term: spectral radius, the largest eigenvalue magnitude", "새로 추가된 항. spectral radius. eigenvalue 절댓값의 최댓값")], ["A, B", t("continuous-time plant", "continuous-time plant")],
            ]}/>
            <T en={<p>
                A continuous-time pole s corresponds to <M x="z = e^{s T_s}"/> only as <M x="T_s"/> tends to zero, because the input is held between
                samples. A continuous-time design that is stable may lose stability at a finite sampling period.
            </p>} ko={<p>
                샘플 사이에서 입력을 유지하므로 continuous-time pole s와 <M x="z = e^{s T_s}"/>의 관계는 <M x="T_s"/>가 0에 가까워질 때만 성립한다. 따라서
                continuous-time에서 안정한 설계도 sampling period가 커지면 불안정해질 수 있다.
            </p>}/>

            <Algorithm code={`def routh_hurwitz(a₀, …, aₙ):
    row₀ ← (a₀, a₂, a₄, …)                              # 1
    row₁ ← (a₁, a₃, a₅, …)
    for i in 2, …, n:
        p ← first entry of rowᵢ₋₁, or a small ε if zero  # 2
        for each column j:
            rowᵢ[j] ← (p · rowᵢ₋₂[j+1] − rowᵢ₋₂[0] · rowᵢ₋₁[j+1]) / p
    return number of sign changes in the first column    # 3`} steps={[
                {
                    en: "The coefficients of the characteristic polynomial, highest power first, fill the first two rows alternately.",
                    ko: "Characteristic polynomial의 계수를 최고차항부터 처음 두 행에 번갈아 적는다.",
                },
                {
                    en: "Every further entry is a 2 × 2 determinant divided by the first entry of the row above. A zero first entry is replaced by a small positive number.",
                    ko: "나머지 원소는 2 × 2 determinant를 바로 위 행의 첫 원소로 나눈 값이다. 첫 원소가 0이면 작은 양수로 바꾼다.",
                },
                {
                    en: "The number of sign changes equals the number of roots with positive real part. The system is stable if there is no sign change and no zero in the first column.",
                    ko: "부호 변화의 수는 실수부가 양수인 근의 수와 같다. 첫 열에 부호 변화와 0이 없으면 시스템은 안정하다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><PolesLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <table>
                <caption>{t("Table 1. Kₚ = 6. Sampling period searched in steps of 0.005 s up to 1 s", "표 1. Kₚ = 6. Sampling period는 1 s까지 0.005 s 간격으로 탐색")}</caption>
                <thead><tr><th>{t("controller", "제어기")}</th><th>{t("sign changes", "부호가 바뀌는 횟수")}</th><th>{t("dominant poles", "dominant pole")}</th><th>{t("largest stable", "안정한 최대")} <M x="T_s"/> (s)</th></tr></thead>
                <tbody>
                    <tr><th>P</th><td>2</td><td>0.15 ± 2.43j</td><td>–</td></tr>
                    <tr><th>PD, <M x="K_d = 4"/></th><td>0</td><td>−2.36 ± 1.51j</td><td>0.640</td></tr>
                    <tr><th>PID, <M x="K_i = 4, K_d = 4"/></th><td>0</td><td>−1.04 ± 0.94j</td><td>0.650</td></tr>
                    <tr><th>PID, <M x="K_i = 20, K_d = 4"/></th><td>0</td><td>−0.07 ± 2.36j</td><td>0.375</td></tr>
                    <tr><th>PID, <M x="K_i = 24, K_d = 4"/></th><td>2</td><td>0.05 ± 2.52j</td><td>–</td></tr>
                </tbody>
            </table>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Poles describe linear time-invariant systems only. For a nonlinear system they decide local stability of an equilibrium point, as the
                page on Lyapunov stability states, and they give no region of attraction. A pole in the left half-plane also does
                not say how much model error the loop tolerates. The stability margins on the next page measure this. A time delay makes the
                characteristic equation transcendental, so the Routh–Hurwitz criterion no longer applies.
            </p>} ko={<p>
                Pole은 linear time-invariant system에만 적용된다. 비선형 시스템에서는 equilibrium point의 국소적인 안정성만 판별하며, region of
                attraction은 알 수 없다. Pole이 left half-plane에 있다는 사실만으로는 loop가 모델 오차를 얼마나 견디는지도 알 수 없다. 이는 다음
                페이지의 stability margin으로 측정한다. Time delay가 있으면 characteristic equation이 다항식이 아니므로 Routh–Hurwitz
                criterion을 쓸 수 없다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/poles.py", code: python}, {path: "document/src/engine/poles.ts", code: typescript}]}/>
            <References works={["murray", "franklin"]}/>
        </>
    )
}

export default Poles
