import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import LqgLab from "../views/LqgLab"
import python from "../../../python/copt/control/lqg.py?raw"
import typescript from "../engine/lqg.ts?raw"

const Lqg = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                <Link to={to("/algo/lqr")}>LQR</Link> needs the complete state, and the <Link to={to("/algo/kalman-filter")}>Kalman filter</Link> estimates it from noisy measurements. LQG (linear quadratic Gaussian) control applies the LQR gain to the estimate. This page proves that the combination minimizes the expected cost. It then shows with an
                example of Doyle (1978) that the stability margins of LQR are not preserved, and treats loop transfer recovery, a choice of the filter gain that restores them for certain plants.
            </p>} ko={<p>
                <Link to={to("/algo/lqr")}>LQR</Link>에는 전체 상태가 필요하고, <Link to={to("/algo/kalman-filter")}>Kalman filter</Link>는 noise가 있는 측정값에서 상태를 추정한다. LQG(linear quadratic Gaussian) control은 추정값에 LQR gain을 곱한다. 이 페이지에서는 이 조합이 비용의 기댓값을 최소로 함을 증명한다.
                이어서 LQR의 stability margin이 유지되지 않음을 Doyle(1978)의 예로 보이고, 일부 plant에서 margin을 회복하도록 filter gain을 정하는 방법인 loop transfer recovery를 다룬다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <Equation x="\begin{gathered} x_{k+1} = Ax_k + Bu_k + w_k, \qquad y_k = Cx_k + v_k, \\ \min_{u_0, \dots, u_{N-1}} \; \mathbb{E}\Big[ x_N^\top P_N x_N + \sum_{k=0}^{N-1} \big( x_k^\top Q x_k + u_k^\top R u_k \big) \Big] \end{gathered}" terms={[
                ["x_k, u_k, y_k", t("state, input and measured output at step k", "step k의 상태, 입력, 측정한 출력")], ["w_k, v_k", t("process noise and measurement noise, white, independent and Gaussian with covariances W ⪰ 0 and V ≻ 0", "process noise와 measurement noise. 서로 독립인 white Gaussian noise이고 covariance는 W ⪰ 0, V ≻ 0이다")],
                ["A, B, C", t("matrices of the plant", "plant의 행렬")], ["Q, R", t("weights of state and input, Q ⪰ 0 and R ≻ 0", "상태와 입력의 가중치. Q ⪰ 0, R ≻ 0")], ["P_N", t("weight of the final state", "마지막 상태의 가중치")], ["N", t("horizon length", "horizon의 길이")], ["\\mathbb{E}", t("expectation over the initial state and all noise", "초기 상태와 모든 noise에 대한 기댓값")],
            ]}/>
            <T en={<p>
                The initial state is Gaussian and independent of the noise. The input <M x="u_k"/> may depend on the measurements <M x="Y_k = (y_0, \dots, y_k)"/>, but not on the state itself. Sought is the function of <M x="Y_k"/> that minimizes the cost. It is not obvious that estimation and control can be treated one after the other. An input could, for
                example, be used to move the plant to a place where the state is easier to estimate.
            </p>} ko={<p>
                초기 상태는 Gaussian이고 noise와 독립이다. 입력 <M x="u_k"/>는 측정값 <M x="Y_k = (y_0, \dots, y_k)"/>에 의존할 수 있지만 상태 자체에는 의존할 수 없다. 비용을 최소로 하는 <M x="Y_k"/>의 함수를 구한다. 추정과 제어를 따로 다루어도 된다는 것은 자명하지 않다. 예를 들어 상태를 추정하기 쉬운 곳으로
                plant를 옮기는 데 입력을 쓸 수도 있기 때문이다.
            </p>}/>

            <h2>Certainty equivalence</h2>
            <T en={<p>
                Let <M x="P_k"/> and <M x="K_k"/> be the matrices of the Riccati recursion of LQR, computed without noise. Let <M x="\hat x_k = \mathbb{E}[x_k \mid Y_k]"/> be the estimate of the Kalman filter after the measurement <M x="y_k"/>, and <M x="\Sigma_k"/> its error covariance.
            </p>} ko={<p>
                <M x="P_k"/>와 <M x="K_k"/>를 noise 없이 계산한 LQR의 Riccati recursion의 행렬이라고 하자. <M x="\hat x_k = \mathbb{E}[x_k \mid Y_k]"/>는 측정값 <M x="y_k"/>를 쓴 뒤의 Kalman filter 추정값이고, <M x="\Sigma_k"/>는 그 오차의 covariance이다.
            </p>}/>
            <Theorem title="certainty equivalence">
                <T en={<p>The optimal input is the LQR feedback with the estimate in place of the state, and the least cost has three parts:</p>} ko={<p>최적 입력은 LQR의 feedback에서 상태를 추정값으로 바꾼 것이며, 최소 비용은 세 부분으로 이루어진다.</p>}/>
                <Equation x="\begin{gathered} u_k = -K_k \hat x_k, \\ J^\star = \mathbb{E}\big[x_0^\top P_0 x_0\big] + \sum_{k=0}^{N-1} \operatorname{tr}(P_{k+1}W) + \sum_{k=0}^{N-1} \operatorname{tr}\big(K_k^\top S_k K_k \Sigma_k\big) \end{gathered}" terms={[
                    ["K_k, P_k", t("LQR gain and cost-to-go matrix at step k", "step k의 LQR gain과 cost-to-go 행렬")], ["\\hat x_k, \\Sigma_k", t("estimate and error covariance of the Kalman filter after yₖ", "yₖ를 쓴 뒤 Kalman filter의 추정값과 오차 covariance")],
                    ["S_k", t("R + BᵀPₖ₊₁B, the matrix that is inverted in the gain", "R + BᵀPₖ₊₁B. gain을 계산할 때 역행렬을 구하는 행렬")], ["J^\\star", t("new term: least expected cost", "새로 추가된 항. 비용의 기댓값의 최솟값")], ["W", t("covariance of the process noise", "process noise의 covariance")], ["\\operatorname{tr}", t("trace of a matrix", "행렬의 trace")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>1. The cost as a sum of squares.</b> The Riccati recursion completes the square in the cost of one step. For all x and u
                    </p>
                </>} ko={<>
                    <p>
                        <b>1. 비용을 제곱의 합으로 쓴다.</b> Riccati recursion은 한 step의 비용을 완전제곱으로 정리한 것이다. 모든 x와 u에 대해 다음이 성립한다.
                    </p>
                </>}/>
                <Equation x="\begin{aligned} & x^\top Qx + u^\top Ru + (Ax + Bu)^\top P_{k+1}(Ax + Bu) \\ & \qquad = x^\top P_k x + (u + K_k x)^\top S_k (u + K_k x) \end{aligned}" terms={[
                    ["x, u", t("arbitrary state and input at step k", "step k의 임의의 상태와 입력")], ["P_k, K_k, S_k", t("matrices of the Riccati recursion", "Riccati recursion의 행렬")], ["A, B, Q, R", t("plant and weights", "plant와 가중치")],
                ]}/>
                <T en={<>
                    <p>
                        The noise <M x="w_k"/> has zero mean and is independent of <M x="x_k"/> and <M x="u_k"/>, so <M x="\mathbb{E}[x_{k+1}^\top P_{k+1}x_{k+1}] = \mathbb{E}[(Ax_k + Bu_k)^\top P_{k+1}(Ax_k + Bu_k)] + \operatorname{tr}(P_{k+1}W)"/>. Insert this in the identity, take expectations and add the
                        equations for k = 0, …, N − 1. The terms <M x="x_k^\top P_k x_k"/> with 0 &lt; k &lt; N cancel, and for every admissible input
                    </p>
                </>} ko={<>
                    <p>
                        Noise <M x="w_k"/>는 평균이 0이고 <M x="x_k"/>, <M x="u_k"/>와 독립이므로 <M x="\mathbb{E}[x_{k+1}^\top P_{k+1}x_{k+1}] = \mathbb{E}[(Ax_k + Bu_k)^\top P_{k+1}(Ax_k + Bu_k)] + \operatorname{tr}(P_{k+1}W)"/>이다. 이를 위 항등식에 넣고 기댓값을 취한 뒤 k = 0, …, N − 1에 대해
                        더한다. 0 &lt; k &lt; N인 <M x="x_k^\top P_k x_k"/> 항은 상쇄되므로 허용되는 모든 입력에 대해 다음이 성립한다.
                    </p>
                </>}/>
                <Equation x="J = \mathbb{E}\big[x_0^\top P_0 x_0\big] + \sum_{k=0}^{N-1} \operatorname{tr}(P_{k+1}W) + \sum_{k=0}^{N-1} \mathbb{E}\big[(u_k + K_k x_k)^\top S_k (u_k + K_k x_k)\big]" terms={[
                    ["J", <T en={<>expected cost of the inputs u₀, …, u<sub>N−1</sub></>} ko={<>입력 u₀, …, u<sub>N−1</sub>에 대한 비용의 기댓값</>}/>], ["x_k, u_k", t("state and input at step k", "step k의 상태와 입력")], ["P_k, K_k, S_k", t("matrices of the Riccati recursion", "Riccati recursion의 행렬")], ["W", t("covariance of the process noise", "process noise의 covariance")],
                ]}/>
                <T en={<>
                    <p>
                        <b>2. The estimate enters.</b> Write <M x="x_k = \hat x_k + e_k"/>. Given <M x="Y_k"/>, both <M x="u_k"/> and <M x="\hat x_k"/> are known and <M x="\mathbb{E}[e_k \mid Y_k] = 0"/>. The mixed term of the square therefore vanishes, and the last expectation is{" "}
                        <M x="\mathbb{E}[(u_k + K_k\hat x_k)^\top S_k(u_k + K_k\hat x_k)] + \operatorname{tr}(K_k^\top S_kK_k\Sigma_k)"/>.
                    </p>
                    <p>
                        <b>3. The error covariance does not depend on the inputs.</b> Split the state into <M x="x_k = x_k^u + x_k^w"/>, where <M x="x_{k+1}^u = Ax_k^u + Bu_k"/> starts at zero and <M x="x_{k+1}^w = Ax_k^w + w_k"/> starts at <M x="x_0"/>. The controller knows <M x="x_k^u"/>, because it knows its own inputs. The values{" "}
                        <M x="y_i - Cx_i^u = Cx_i^w + v_i"/> for i ≤ k therefore contain the same information as <M x="Y_k"/>, and their distribution does not involve the inputs. Hence <M x="e_k = x_k^w - \mathbb{E}[x_k^w \mid Y_k]"/> and <M x="\Sigma_k"/> are the same for every choice of the inputs.
                    </p>
                    <p>
                        <b>4. Minimization.</b> Only <M x="\mathbb{E}[(u_k + K_k\hat x_k)^\top S_k(u_k + K_k\hat x_k)] \ge 0"/> depends on the inputs. It is zero for <M x="u_k = -K_k\hat x_k"/>, which is admissible. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <b>2. 추정값으로 나타낸다.</b> <M x="x_k = \hat x_k + e_k"/>로 쓴다. <M x="Y_k"/>가 주어지면 <M x="u_k"/>와 <M x="\hat x_k"/>는 정해지고 <M x="\mathbb{E}[e_k \mid Y_k] = 0"/>이다. 따라서 제곱을 전개할 때 생기는 교차항은 0이고, 마지막 기댓값은{" "}
                        <M x="\mathbb{E}[(u_k + K_k\hat x_k)^\top S_k(u_k + K_k\hat x_k)] + \operatorname{tr}(K_k^\top S_kK_k\Sigma_k)"/>이다.
                    </p>
                    <p>
                        <b>3. 오차 covariance는 입력에 의존하지 않는다.</b> 상태를 <M x="x_k = x_k^u + x_k^w"/>로 나눈다. <M x="x_{k+1}^u = Ax_k^u + Bu_k"/>는 0에서, <M x="x_{k+1}^w = Ax_k^w + w_k"/>는 <M x="x_0"/>에서 시작한다. 제어기는 자신의 입력을 알고 있으므로 <M x="x_k^u"/>도 안다. 따라서 i ≤ k에 대한 값{" "}
                        <M x="y_i - Cx_i^u = Cx_i^w + v_i"/>는 <M x="Y_k"/>와 같은 정보를 담고 있으며, 그 분포에는 입력이 들어 있지 않다. 그러므로 <M x="e_k = x_k^w - \mathbb{E}[x_k^w \mid Y_k]"/>와 <M x="\Sigma_k"/>는 입력을 어떻게 고르든 같다.
                    </p>
                    <p>
                        <b>4. 최소화.</b> 입력에 의존하는 항은 <M x="\mathbb{E}[(u_k + K_k\hat x_k)^\top S_k(u_k + K_k\hat x_k)] \ge 0"/>뿐이다. 이 항은 허용되는 입력인 <M x="u_k = -K_k\hat x_k"/>에서 0이 된다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                The three parts have separate causes. The first is the LQR cost of the initial state. The second is caused by the process noise and remains when the state is measured exactly. It does not change the minimizer, so the gain of LQR is also optimal for a disturbed plant. The third part is the price of the estimation error. Step 3 answers
                the question raised above: for a linear plant no input improves the estimate, and the controller has no reason to probe the plant.
            </p>} ko={<p>
                세 부분은 원인이 서로 다르다. 첫째는 초기 상태에 대한 LQR의 비용이다. 둘째는 process noise 때문에 생기며 상태를 정확히 측정해도 남는다. 이 항은 minimizer를 바꾸지 않으므로, disturbance가 있어도 LQR의 gain이 최적이다. 셋째는 추정 오차 때문에 늘어나는 비용이다. 증명의 3번은 앞에서 제기한 의문에 대한
                답이기도 하다. 선형 plant에서는 어떤 입력도 추정을 더 정확하게 만들지 못하므로, 추정을 위해 plant를 움직일 이유가 없다.
            </p>}/>
            <T en={<p>
                For N → ∞ the matrices converge to the stationary P, K, S and Σ under the conditions given on the pages on LQR and on the Kalman filter. The cost of the initial state is then negligible, and the average cost per step is tr(PW) + tr(K<sup>⊤</sup>SKΣ). In continuous time the same argument gives the cost per unit of time tr(PW) + tr(K<sup>⊤</sup>RKΣ).
            </p>} ko={<p>
                N → ∞이면 LQR과 Kalman filter 페이지에서 설명한 조건에서 행렬들이 stationary 값 P, K, S, Σ로 수렴한다. 이때 초기 상태의 비용은 무시할 수 있고, step당 평균 비용은 tr(PW) + tr(K<sup>⊤</sup>SKΣ)이다. Continuous time에서는 같은 논리로 단위 시간당 비용이 tr(PW) + tr(K<sup>⊤</sup>RKΣ)가 된다.
            </p>}/>
            <Example title={t("scalar plant", "scalar plant")}>
                <T en={<ol>
                    <li>Let A = B = C = Q = R = W = V = 1. The Riccati equation P = 1 + P − P²/(1 + P) reads P² = P + 1, so P = 1.618, S = 1 + P = 2.618 and K = P/S = 0.618.</li>
                    <li>The filter has the dual equation with the same numbers. The predicted covariance is 1.618, and the covariance after the measurement is Σ = 1.618/2.618 = 0.618.</li>
                    <li>The process noise costs PW = 1.618 per step, and the estimation error costs K²SΣ = 0.382 · 2.618 · 0.618 = 0.618. The sum is 2.236 = √5.</li>
                    <li>The controller is <M x="u_k = -0.618\,\hat x_k"/>. An exact measurement of the state would reduce the cost by 28%.</li>
                </ol>} ko={<ol>
                    <li>A = B = C = Q = R = W = V = 1이라고 하자. Riccati equation P = 1 + P − P²/(1 + P)는 P² = P + 1이 되므로 P = 1.618, S = 1 + P = 2.618, K = P/S = 0.618이다.</li>
                    <li>Filter의 dual 방정식에도 같은 숫자가 들어간다. 예측 covariance는 1.618이고, 측정값을 쓴 뒤의 covariance는 Σ = 1.618/2.618 = 0.618이다.</li>
                    <li>Step마다 process noise로 생기는 비용은 PW = 1.618, 추정 오차로 생기는 비용은 K²SΣ = 0.382 · 2.618 · 0.618 = 0.618이다. 합은 2.236 = √5이다.</li>
                    <li>제어기는 <M x="u_k = -0.618\,\hat x_k"/>이다. 상태를 정확히 측정할 수 있다면 비용이 28% 줄어든다.</li>
                </ol>}/>
            </Example>
            <table>
                <caption>{t("Table 1. Average cost per step of 0.02 s for the linearized cart-pole with LQR gain and different filters, computed from the stationary covariance. Position and angle are measured with 2 mm and 0.005 rad, and the disturbances per step are 0.01 m/s and 0.02 rad/s. The observers have all poles at −α.",
                    "표 1. 선형화한 cart-pole에 LQR gain을 쓰고 filter를 바꾸었을 때 0.02 s step당 평균 비용. Stationary covariance로 계산했다. 위치와 각도의 측정 표준편차는 2 mm와 0.005 rad, disturbance는 step마다 0.01 m/s와 0.02 rad/s이다. Observer의 pole은 모두 −α에 있다.")}</caption>
                <thead><tr><th>{t("state used by the feedback", "feedback에 쓰는 상태")}</th><th>{t("average cost", "평균 비용")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("exact state, tr(PW)", "정확한 상태, tr(PW)")}</th><td>0.0200</td></tr>
                    <tr><th>Kalman filter</th><td>0.0420</td></tr>
                    <tr><th>observer, α = 10</th><td>0.0478</td></tr>
                    <tr><th>observer, α = 40</th><td>0.0963</td></tr>
                    <tr><th>observer, α = 3</th><td>0.1656</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The formula gives 0.0200 + 0.0220 for the Kalman filter, which agrees with the covariance of the closed loop. More than half of the cost is due to the estimation error.
            </p>} ko={<p>
                Kalman filter에 대해 공식은 0.0200 + 0.0220을 주며, closed loop의 covariance로 계산한 값과 일치한다. 비용의 절반 이상이 추정 오차 때문에 생긴다.
            </p>}/>

            <h2>{t("Closed Loop with a Stationary Filter", "Stationary filter를 쓴 closed loop")}</h2>
            <T en={<p>
                Robustness is easier to discuss in continuous time, where the margins of LQR have their simplest form. The rest of the page uses the plant <M x="\dot x = Ax + Bu + w"/>, y = Cx + v with one input. W and V are now the intensities of the white noise. The gains are
            </p>} ko={<p>
                LQR의 margin은 continuous time에서 가장 간단하게 표현되므로 robustness는 continuous time에서 다룬다. 이하에서는 입력이 하나인 plant <M x="\dot x = Ax + Bu + w"/>, y = Cx + v를 쓴다. 이제 W와 V는 white noise의 intensity이다. 두 gain은 다음과 같다.
            </p>}/>
            <Equation x="\begin{gathered} K = R^{-1}B^\top P, \qquad A^\top P + PA - PBR^{-1}B^\top P + Q = 0, \\ L_o = \Sigma C^\top V^{-1}, \qquad A\Sigma + \Sigma A^\top - \Sigma C^\top V^{-1}C\Sigma + W = 0 \end{gathered}" terms={[
                ["K, P", t("LQR gain and stabilizing solution of its Riccati equation", "LQR gain과 Riccati equation의 stabilizing solution")], ["L_o", t("gain of the stationary Kalman filter. The index distinguishes it from the loop transfer function L(s)", "stationary Kalman filter의 gain. Loop transfer function L(s)와 구별하려고 첨자를 붙였다")], ["\\Sigma", t("stationary error covariance", "오차의 stationary covariance")],
                ["W, V", t("intensities of process noise and measurement noise", "process noise와 measurement noise의 intensity")], ["A, B, C, Q, R", t("plant and weights", "plant와 가중치")],
            ]}/>
            <T en={<p>
                The filter integrates <M x="\dot{\hat x} = A\hat x + Bu + L_o(y - C\hat x)"/> and the input is <M x="u = -K\hat x"/>. With the estimation error <M x="e = x - \hat x"/> the closed loop is
            </p>} ko={<p>
                Filter는 <M x="\dot{\hat x} = A\hat x + Bu + L_o(y - C\hat x)"/>를 적분하고 입력은 <M x="u = -K\hat x"/>이다. 추정 오차를 <M x="e = x - \hat x"/>라고 하면 closed loop는 다음과 같다.
            </p>}/>
            <Equation x="\dot x = (A - BK)x + BKe + w, \qquad \dot e = (A - L_oC)e + w - L_ov" terms={[
                ["x, e", t("state and estimation error", "상태와 추정 오차")], ["w, v", t("process noise and measurement noise", "process noise와 measurement noise")], ["K, L_o", t("LQR gain and filter gain", "LQR gain과 filter gain")], ["A, B, C", t("matrices of the plant", "plant의 행렬")],
            ]}/>
            <T en={<p>
                The error does not depend on x. The joint matrix is block triangular, and by the <Link to={to("/algo/observers")}>separation principle</Link> the closed-loop poles are those of A − BK and of <M x="A - L_oC"/>. LQG is therefore stable for the exact model. The margins, in contrast, depend on the loop transfer function at the plant input. For LQR and for LQG it is
            </p>} ko={<p>
                오차는 x에 의존하지 않는다. 전체 행렬이 block triangular이므로 <Link to={to("/algo/observers")}>separation principle</Link>에 따라 closed-loop pole은 A − BK의 pole과 <M x="A - L_oC"/>의 pole이다. 따라서 모델이 정확하면 LQG는 안정하다. 그러나 margin은 plant의 입력에서 본 loop transfer function으로 정해진다. LQR과 LQG에서
                이는 각각 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} L_{\mathrm{LQR}}(s) &= K(sI - A)^{-1}B, \\ L_{\mathrm{LQG}}(s) &= K(sI - A + BK + L_oC)^{-1}L_o \; C(sI - A)^{-1}B \end{aligned}" terms={[
                ["L_{\\mathrm{LQR}}, L_{\\mathrm{LQG}}", t("new term: loop transfer functions, with the loop opened at the plant input", "새로 추가된 항. plant의 입력에서 loop를 끊었을 때의 loop transfer function")], ["K, L_o", t("LQR gain and filter gain", "LQR gain과 filter gain")], ["A, B, C", t("matrices of the plant", "plant의 행렬")], ["s, I", t("Laplace variable and identity matrix", "Laplace 변수와 단위행렬")],
            ]}/>
            <T en={<p>
                The Riccati equation of LQR implies <M x="|1 + L_{\mathrm{LQR}}(j\omega)| \ge 1"/>, as shown on the page on <Link to={to("/algo/lqr")}>LQR</Link>. Hence the input may be multiplied by any factor above 1/2, and the phase margin is at least 60°. The derivation uses that K is multiplied by the measured state. The second function contains the filter, and nothing in the
                optimality conditions bounds its distance from −1.
            </p>} ko={<p>
                <Link to={to("/algo/lqr")}>LQR</Link> 페이지에서 보인 것처럼 LQR의 Riccati equation에서 <M x="|1 + L_{\mathrm{LQR}}(j\omega)| \ge 1"/>을 얻는다. 따라서 입력에 1/2보다 큰 어떤 배수를 곱해도 안정하고 phase margin은 60° 이상이다. 이 유도에서는 측정한 상태에 K를 곱한다는 사실을 쓴다. 둘째 함수에는 filter가 들어 있으며, −1까지의 거리를
                제한하는 조건은 optimality condition에 없다.
            </p>}/>

            <h2>{t("Absence of Guaranteed Margins", "보장된 margin이 없음")}</h2>
            <T en={<p>
                Doyle (1978) proves this with a plant of two states. The plant, the weights and the noise intensities are
            </p>} ko={<p>
                Doyle(1978)은 상태가 두 개인 plant로 이를 증명한다. Plant, 가중치, noise의 intensity는 다음과 같다.
            </p>}/>
            <Equation x="\begin{gathered} A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}, \quad B = \begin{bmatrix} 0 \\ 1 \end{bmatrix}, \quad C = \begin{bmatrix} 1 & 0 \end{bmatrix}, \\ Q = q \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}, \quad W = \sigma \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}, \quad R = V = 1 \end{gathered}" terms={[
                ["A, B, C", t("plant with a double pole at s = 1", "s = 1에 이중 pole이 있는 plant")], ["q, \\sigma", t("new term: positive scalars that scale the state weight and the process noise", "새로 추가된 항. 상태 가중치와 process noise의 크기를 정하는 양수")], ["Q, R, W, V", t("weights and noise intensities", "가중치와 noise의 intensity")],
            ]}/>
            <Theorem title="Doyle, 1978">
                <T en={<p>
                    For every ε &gt; 0 there are q and σ for which the LQG loop of this plant becomes unstable when the plant input is multiplied by 1 + ε, and also when it is multiplied by 1 − ε.
                </p>} ko={<p>
                    모든 ε &gt; 0에 대해, 이 plant의 LQG loop가 입력에 1 + ε를 곱해도 불안정해지고 1 − ε를 곱해도 불안정해지는 q와 σ가 있다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>Gains.</b> The Riccati equations are solved by K = f [1 1] with <M x="f = 2 + \sqrt{4 + q}"/> and <M x="L_o = d\,[1 \;\; 1]^\top"/> with <M x="d = 2 + \sqrt{4 + \sigma}"/>. For K this follows with P = f [2 1; 1 1]. Then B<sup>⊤</sup>P = f [1 1], every entry of A<sup>⊤</sup>P + PA is 4f, and every entry of the Riccati equation reads 4f − f² + q = 0.
                        The filter has the same equation with the two states exchanged.
                    </p>
                    <p>
                        <b>Characteristic polynomial.</b> Let the plant receive m times the command. The plant is <M x="C(sI - A)^{-1}B = 1/(s - 1)^2"/>. The compensator has the denominator <M x="\det(sI - A + BK + L_oC) = s^2 + (d + f - 2)s + 1 + df"/> and the numerator df (2s − 1). The closed-loop polynomial is
                    </p>
                </>} ko={<>
                    <p>
                        <b>Gain.</b> Riccati equation의 해는 K = f [1 1], <M x="f = 2 + \sqrt{4 + q}"/>와 <M x="L_o = d\,[1 \;\; 1]^\top"/>, <M x="d = 2 + \sqrt{4 + \sigma}"/>이다. K는 P = f [2 1; 1 1]을 넣어 확인한다. 이때 B<sup>⊤</sup>P = f [1 1]이고 A<sup>⊤</sup>P + PA의 성분은 모두 4f이므로, Riccati equation의 모든 성분이 4f − f² + q = 0이 된다.
                        Filter의 방정식은 두 상태의 순서를 바꾸면 이와 같다.
                    </p>
                    <p>
                        <b>Characteristic polynomial.</b> Plant에 명령의 m배가 가해진다고 하자. Plant는 <M x="C(sI - A)^{-1}B = 1/(s - 1)^2"/>이다. Compensator의 분모는 <M x="\det(sI - A + BK + L_oC) = s^2 + (d + f - 2)s + 1 + df"/>, 분자는 df (2s − 1)이다. 따라서 closed-loop polynomial은 다음과 같다.
                    </p>
                </>}/>
                <Equation x="\begin{aligned} & (s - 1)^2\big(s^2 + (d + f - 2)s + 1 + df\big) + m\,df\,(2s - 1) \\ & \; = s^4 + \dots + \big(d + f - 4 + 2(m - 1)df\big)s + 1 + (1 - m)df \end{aligned}" terms={[
                    ["m", t("new term: factor on the plant input, 1 for the exact model", "새로 추가된 항. plant의 입력에 곱하는 배수. 모델이 정확하면 1")], ["f, d", t("entries of K and Lₒ", "K와 Lₒ의 성분")], ["s", t("Laplace variable", "Laplace 변수")],
                ]}/>
                <T en={<p>
                    All coefficients of a stable polynomial are positive. The last two coefficients require
                </p>} ko={<p>
                    안정한 polynomial의 계수는 모두 양수이다. 마지막 두 계수에서 다음 조건을 얻는다.
                </p>}/>
                <Equation x="1 - \frac{d + f - 4}{2df} \; < \; m \; < \; 1 + \frac{1}{df}" terms={[
                    ["m", t("factor on the plant input", "plant의 입력에 곱하는 배수")], ["f, d", t("entries of K and Lₒ, which grow with q and σ", "K와 Lₒ의 성분. q, σ와 함께 커진다")],
                ]}/>
                <T en={<p>For q, σ → ∞ both f and d tend to infinity, and both bounds tend to 1. ∎</p>} ko={<p>q, σ → ∞이면 f와 d가 모두 무한대로 가고 양쪽 bound가 1로 수렴한다. ∎</p>}/>
            </Proof>
            <table>
                <caption>{t("Table 2. Example of Doyle with q = σ. The stable range is computed from the frequency response. The last column is the smallest distance of the Nyquist plot from −1.", "표 2. q = σ로 둔 Doyle의 예. 안정한 범위는 frequency response에서 계산했다. 마지막 열은 Nyquist plot에서 −1까지의 최소 거리이다.")}</caption>
                <thead><tr><th>q = σ</th><th>f = d</th><th>{t("bounds of the proof", "증명의 bound")}</th><th>{t("stable range of m", "안정한 m의 범위")}</th><th>min |1 + L|</th></tr></thead>
                <tbody>
                    <tr><th>5</th><td>5</td><td>0.880–1.040</td><td>0.915–1.040</td><td>0.0385</td></tr>
                    <tr><th>60</th><td>10</td><td>0.920–1.010</td><td>0.930–1.010</td><td>0.0100</td></tr>
                    <tr><th>2300</th><td>50</td><td>0.9808–1.0004</td><td>0.9812–1.0004</td><td>0.0005</td></tr>
                </tbody>
            </table>
            <T en={<p>
                For q = σ = 60 an actuator that is 1% stronger than modeled destabilizes the loop. The LQR with the same K tolerates every factor above 0.2. Certainty equivalence is not contradicted. The expected cost is minimal for the exact model, and the cost contains no term for an error of the model.
            </p>} ko={<p>
                q = σ = 60이면 actuator의 힘이 모델보다 1%만 커도 loop가 불안정해진다. 같은 K를 쓰는 LQR은 0.2보다 큰 모든 배수에서 안정하다. 이는 certainty equivalence와 모순되지 않는다. 비용의 기댓값은 모델이 정확할 때 최소이며, 비용에는 모델 오차를 나타내는 항이 없다.
            </p>}/>

            <h2>Loop transfer recovery</h2>
            <T en={<p>
                Doyle and Stein (1979, 1981) keep the LQR gain and change the filter so that <M x="L_{\mathrm{LQG}}"/> approaches <M x="L_{\mathrm{LQR}}"/>. The filter is designed for an additional process noise that enters at the plant input:
            </p>} ko={<p>
                Doyle과 Stein(1979, 1981)은 LQR gain을 그대로 두고 <M x="L_{\mathrm{LQG}}"/>가 <M x="L_{\mathrm{LQR}}"/>에 가까워지도록 filter를 바꾼다. Plant의 입력에 process noise가 더 들어온다고 가정하고 filter를 설계한다.
            </p>}/>
            <Equation x="W_q = W + q\,BB^\top, \qquad q \to \infty" terms={[
                ["W_q", t("new term: intensity of the process noise assumed in the design of the filter", "새로 추가된 항. filter를 설계할 때 가정하는 process noise의 intensity")], ["W", t("intensity of the actual process noise", "실제 process noise의 intensity")], ["q", t("new term: intensity of the additional noise, a design parameter that is unrelated to the q of the example above", "새로 추가된 항. 추가한 noise의 intensity. 설계 변수이며 위 예제의 q와는 관계가 없다")], ["B", t("input matrix", "input matrix")],
            ]}/>
            <Theorem title="loop transfer recovery">
                <T en={<p>
                    Let the plant have one input and one output, (A, C) observable, and let the numerator ψ(s) of <M x="C(sI - A)^{-1}B"/> be nonzero with no roots in the open right half-plane. Then <M x="L_o/\sqrt q"/> converges to <M x="B/\sqrt V"/> or <M x="-B/\sqrt V"/> for q → ∞, and <M x="L_{\mathrm{LQG}}(s) \to L_{\mathrm{LQR}}(s)"/> at every s that is not a pole of the plant or a root of ψ.
                </p>} ko={<p>
                    Plant의 입력과 출력이 하나씩이고 (A, C)가 observable이며, <M x="C(sI - A)^{-1}B"/>의 분자 ψ(s)가 0이 아니고 open right half-plane에 근이 없다고 하자. 그러면 q → ∞일 때 <M x="L_o/\sqrt q"/>는 <M x="B/\sqrt V"/> 또는 <M x="-B/\sqrt V"/>로 수렴하고, plant의 pole과 ψ의 근을 제외한 모든 s에서 <M x="L_{\mathrm{LQG}}(s) \to L_{\mathrm{LQR}}(s)"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>1. Polynomial of the filter.</b> Let φ(s) = det(sI − A) and <M x="\varphi_o(s) = \det(sI - A + L_oC) = \varphi(s)\,(1 + C(sI - A)^{-1}L_o)"/>. The filter is the dual of LQR, so the identity behind the margins of LQR holds for it with <M x="W_q"/> in place of Q. Multiplied by φ(s)φ(−s)/V it reads
                    </p>
                </>} ko={<>
                    <p>
                        <b>1. Filter의 polynomial.</b> φ(s) = det(sI − A), <M x="\varphi_o(s) = \det(sI - A + L_oC) = \varphi(s)\,(1 + C(sI - A)^{-1}L_o)"/>라고 하자. Filter는 LQR의 dual이므로, LQR의 margin을 보일 때 쓴 항등식이 Q 대신 <M x="W_q"/>를 넣은 형태로 성립한다. 여기에 φ(s)φ(−s)/V를 곱하면 다음과 같다.
                    </p>
                </>}/>
                <Equation x="\varphi_o(s)\varphi_o(-s) = \varphi(s)\varphi(-s) + \frac{1}{V}n_W(s) + \frac{q}{V}\psi(s)\psi(-s)" terms={[
                    ["\\varphi_o", t("new term: characteristic polynomial of the filter, monic of degree n with all roots in the left half-plane", "새로 추가된 항. filter의 characteristic polynomial. 최고차항의 계수가 1인 n차이고 모든 근이 left half-plane에 있다")], ["\\varphi, \\psi", t("denominator and numerator of the plant", "plant의 분모와 분자")],
                    ["n_W", t("new term: polynomial φ(s)φ(−s) C(sI − A)⁻¹W(−sI − Aᵀ)⁻¹Cᵀ, which does not depend on q", "새로 추가된 항. polynomial φ(s)φ(−s) C(sI − A)⁻¹W(−sI − Aᵀ)⁻¹Cᵀ. q에 의존하지 않는다")], ["V, q", t("intensities of the measurement noise and of the additional noise", "measurement noise와 추가한 noise의 intensity")],
                ]}/>
                <T en={<>
                    <p>
                        <b>2. Limit of the gain.</b> Divide by q. On the imaginary axis <M x="|\varphi_o(j\omega)|^2/q"/> stays bounded for q ≥ 1, so the coefficients of <M x="\varphi_o/\sqrt q"/> are bounded and every sequence q → ∞ has a subsequence along which they converge to a polynomial r(s). It satisfies r(s)r(−s) = ψ(s)ψ(−s)/V, and its roots lie in the closed left half-plane as limits of
                        such roots. The roots of ψ also lie there by assumption. The two factorizations therefore agree up to a sign, <M x="r = \pm\psi/\sqrt V"/>. The coefficients of <M x="\varphi_o"/> are positive, so the sign is the same for every subsequence, and the whole family converges.
                    </p>
                    <p>
                        Since <M x="\varphi(s)\,C(sI - A)^{-1}L_o = \varphi_o(s) - \varphi(s)"/>, the polynomial of <M x="L_o/\sqrt q"/> tends to <M x="\pm\psi/\sqrt V = \pm\varphi\,C(sI - A)^{-1}B/\sqrt V"/>. For an observable pair the vector g is determined by the polynomial <M x="\varphi\,C(sI - A)^{-1}g"/>. Hence <M x="L_o/\sqrt q \to \pm B/\sqrt V"/>.
                    </p>
                    <p>
                        <b>3. Limit of the loop.</b> With <M x="\Phi_K = (sI - A + BK)^{-1}"/> the matrix inversion lemma gives <M x="(\Phi_K^{-1} + L_oC)^{-1}L_o = \Phi_KL_o(1 + C\Phi_KL_o)^{-1}"/>. As <M x="L_o"/> grows in the direction of B, this tends to <M x="\Phi_KB(C\Phi_KB)^{-1}"/>. The sign and the size of the gain cancel. The same lemma gives{" "}
                        <M x="\Phi_KB = (sI - A)^{-1}B\,(1 + L_{\mathrm{LQR}})^{-1}"/>, and the scalar factor <M x="(1 + L_{\mathrm{LQR}})^{-1}"/> cancels in the quotient. Therefore
                    </p>
                </>} ko={<>
                    <p>
                        <b>2. Gain의 극한.</b> 양변을 q로 나눈다. 허수축에서 <M x="|\varphi_o(j\omega)|^2/q"/>는 q ≥ 1에서 유계이므로 <M x="\varphi_o/\sqrt q"/>의 계수도 유계이다. 따라서 q → ∞인 모든 수열에는 계수가 어떤 polynomial r(s)로 수렴하는 부분수열이 있다. r은 r(s)r(−s) = ψ(s)ψ(−s)/V를 만족하고, 근은 left half-plane에 있는 근의 극한이므로 closed
                        left half-plane에 있다. 가정에 따라 ψ의 근도 그곳에 있다. 따라서 두 인수분해는 부호를 제외하면 같고 <M x="r = \pm\psi/\sqrt V"/>이다. <M x="\varphi_o"/>의 계수는 양수이므로 부호는 모든 부분수열에서 같고, 전체가 수렴한다.
                    </p>
                    <p>
                        <M x="\varphi(s)\,C(sI - A)^{-1}L_o = \varphi_o(s) - \varphi(s)"/>이므로 <M x="L_o/\sqrt q"/>에 대응하는 polynomial은 <M x="\pm\psi/\sqrt V = \pm\varphi\,C(sI - A)^{-1}B/\sqrt V"/>로 수렴한다. Observable한 쌍에서는 polynomial <M x="\varphi\,C(sI - A)^{-1}g"/>가 벡터 g를 결정한다. 따라서 <M x="L_o/\sqrt q \to \pm B/\sqrt V"/>이다.
                    </p>
                    <p>
                        <b>3. Loop의 극한.</b> <M x="\Phi_K = (sI - A + BK)^{-1}"/>라고 하면 matrix inversion lemma에서 <M x="(\Phi_K^{-1} + L_oC)^{-1}L_o = \Phi_KL_o(1 + C\Phi_KL_o)^{-1}"/>를 얻는다. <M x="L_o"/>가 B의 방향으로 커지면 이 식은 <M x="\Phi_KB(C\Phi_KB)^{-1}"/>로 수렴한다. Gain의 부호와 크기는 약분된다. 같은 lemma에서{" "}
                        <M x="\Phi_KB = (sI - A)^{-1}B\,(1 + L_{\mathrm{LQR}})^{-1}"/>이고, scalar 인수 <M x="(1 + L_{\mathrm{LQR}})^{-1}"/>은 분자와 분모에서 약분된다. 따라서 다음을 얻는다.
                    </p>
                </>}/>
                <Equation x="L_{\mathrm{LQG}}(s) \; \to \; \frac{K(sI - A)^{-1}B}{C(sI - A)^{-1}B}\; C(sI - A)^{-1}B = L_{\mathrm{LQR}}(s) \qquad \blacksquare" terms={[
                    ["L_{\\mathrm{LQG}}, L_{\\mathrm{LQR}}", t("loop transfer functions at the plant input", "plant의 입력에서 본 loop transfer function")], ["K", t("LQR gain", "LQR gain")], ["A, B, C", t("matrices of the plant", "plant의 행렬")], ["s, I", t("Laplace variable and identity matrix", "Laplace 변수와 단위행렬")],
                ]}/>
            </Proof>
            <T en={<p>
                The last step shows how the recovery works. The compensator tends to the inverse of the plant multiplied by <M x="L_{\mathrm{LQR}}"/>. It cancels the zeros of the plant with its poles. This is only admissible if the zeros are stable, which explains the assumption on ψ.
            </p>} ko={<p>
                마지막 단계에서 recovery의 원리를 알 수 있다. Compensator는 plant의 역에 <M x="L_{\mathrm{LQR}}"/>을 곱한 것에 가까워지며, 자신의 pole로 plant의 zero를 상쇄한다. 이는 zero가 안정할 때만 허용되므로 ψ에 대한 가정이 필요하다.
            </p>}/>
            <Example title={t("recovery for the plant of Doyle", "Doyle의 plant에 적용한 recovery")}>
                <T en={<ol>
                    <li>Let W = 0 and V = 1, so <M x="W_q = qBB^\top"/>. The plant 1/(s − 1)² has no zeros, ψ = 1 and φ(s)φ(−s) = s⁴ − 2s² + 1.</li>
                    <li>Write <M x="\varphi_o = s^2 + as + b"/>. Then <M x="\varphi_o(s)\varphi_o(-s) = s^4 + (2b - a^2)s^2 + b^2"/>, and comparing coefficients gives b² = 1 + q and a² = 2b + 2.</li>
                    <li>For q = 2400, b = 49 and a = 10. With <M x="\det(sI - A + L_oC) = s^2 + (\ell_1 - 2)s + 1 - \ell_1 + \ell_2"/> the gain is <M x="\ell_1 = a + 2 = 12"/> and <M x="\ell_2 = a + b + 1 = 60"/>.</li>
                    <li>For K = (10, 10) the loop is stable for factors between 0.46 and 1.41, compared with 0.93 and 1.01 for <M x="L_o = (10, 10)"/>. For q ≈ 2.5 · 10⁷ the gain is (102, 5100), that is <M x="L_o/\sqrt q = (0.02, 1.02) \approx B"/>, and the range is 0.23–5.9.</li>
                </ol>} ko={<ol>
                    <li>W = 0, V = 1로 두면 <M x="W_q = qBB^\top"/>이다. Plant 1/(s − 1)²에는 zero가 없으므로 ψ = 1이고 φ(s)φ(−s) = s⁴ − 2s² + 1이다.</li>
                    <li><M x="\varphi_o = s^2 + as + b"/>라고 하면 <M x="\varphi_o(s)\varphi_o(-s) = s^4 + (2b - a^2)s^2 + b^2"/>이다. 계수를 비교하면 b² = 1 + q, a² = 2b + 2이다.</li>
                    <li>q = 2400이면 b = 49, a = 10이다. <M x="\det(sI - A + L_oC) = s^2 + (\ell_1 - 2)s + 1 - \ell_1 + \ell_2"/>이므로 gain은 <M x="\ell_1 = a + 2 = 12"/>, <M x="\ell_2 = a + b + 1 = 60"/>이다.</li>
                    <li>K = (10, 10)일 때 loop가 안정한 배수의 범위는 0.46–1.41이다. <M x="L_o = (10, 10)"/>에서는 0.93–1.01이었다. q ≈ 2.5 · 10⁷이면 gain은 (102, 5100), 즉 <M x="L_o/\sqrt q = (0.02, 1.02) \approx B"/>이고 범위는 0.23–5.9이다.</li>
                </ol>}/>
            </Example>

            <h2>{t("Zeros in the Right Half-Plane", "Right half-plane의 zero")}</h2>
            <T en={<p>
                If the plant has a zero in the right half-plane, no filter can recover the margins of LQR. For a plant that is also unstable the obstacle is quantitative and holds for every controller. Results of this kind are given by Freudenberg and Looze (1985).
            </p>} ko={<p>
                Plant에 right half-plane의 zero가 있으면 어떤 filter로도 LQR의 margin을 회복할 수 없다. Plant가 불안정하기까지 하면 그 한계를 수치로 나타낼 수 있고, 이는 모든 제어기에 적용된다. 이런 결과는 Freudenberg and Looze(1985)에서 볼 수 있다.
            </p>}/>
            <Theorem title={t("right half-plane pole and zero", "right half-plane의 pole과 zero")}>
                <T en={<p>
                    Let a plant with one input and one output have a real pole p &gt; 0 and a real zero z &gt; 0, z ≠ p. Every controller that makes the closed loop internally stable satisfies
                </p>} ko={<p>
                    입력과 출력이 하나씩인 plant에 실수 pole p &gt; 0과 실수 zero z &gt; 0이 있고 z ≠ p라고 하자. Closed loop를 internally stable하게 만드는 모든 제어기는 다음을 만족한다.
                </p>}/>
                <Equation x="\min_\omega \, \lvert 1 + L(j\omega) \rvert \; \le \; \frac{\lvert z - p \rvert}{z + p}" terms={[
                    ["L", t("loop transfer function, plant times controller", "loop transfer function. plant와 제어기의 곱")], ["z, p", t("zero and pole of the plant in the right half-plane", "right half-plane에 있는 plant의 zero와 pole")], ["\\omega", t("frequency", "주파수")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let S = 1/(1 + L). Internal stability makes S analytic and bounded in the right half-plane and excludes that the controller cancels p or z. Therefore L(z) = 0 and S(z) = 1, while L has a pole at p and S(p) = 0. The function <M x="\tilde S(s) = S(s)\,\frac{s + p}{s - p}"/> is analytic there as well, because the zero of S cancels the denominator, and{" "}
                    <M x="|\tilde S(j\omega)| = |S(j\omega)|"/>. By the maximum modulus theorem <M x="|\tilde S(z)| = \frac{z + p}{|z - p|}"/> is at most the largest value of |S| on the imaginary axis, which is <M x="1/\min_\omega |1 + L(j\omega)|"/>. ∎
                </p>} ko={<p>
                    S = 1/(1 + L)이라고 하자. Internally stable이면 S는 right half-plane에서 해석적이고 유계이며, 제어기가 p나 z를 상쇄할 수 없다. 따라서 L(z) = 0이므로 S(z) = 1이고, L은 p에서 pole을 가지므로 S(p) = 0이다. 함수 <M x="\tilde S(s) = S(s)\,\frac{s + p}{s - p}"/>에서는 S의 zero가 분모를 상쇄하므로 이 함수도 그곳에서 해석적이고{" "}
                    <M x="|\tilde S(j\omega)| = |S(j\omega)|"/>이다. Maximum modulus theorem에 따라 <M x="|\tilde S(z)| = \frac{z + p}{|z - p|}"/>는 허수축에서 |S|의 최댓값, 즉 <M x="1/\min_\omega |1 + L(j\omega)|"/>을 넘지 않는다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                For the <Link to={to("/algo/controllability")}>cart-pole</Link> with the pole length ℓ = 0.6 m, the transfer function from the force to the cart position has the zeros <M x="\pm\sqrt{g/\ell} = \pm 4.04"/> rad/s, and the unstable pole is 4.43 rad/s. If only the cart position is measured, no linear controller keeps the Nyquist plot farther than 0.0455 from −1. If the position of the
                tip, p + ℓθ, is measured instead, the transfer function has no zeros and recovery is possible. The limitation is thus a property of the sensor location and not of the algorithm.
            </p>} ko={<p>
                막대의 길이가 ℓ = 0.6 m인 <Link to={to("/algo/controllability")}>cart-pole</Link>에서 힘에서 카트의 위치로 가는 transfer function의 zero는 <M x="\pm\sqrt{g/\ell} = \pm 4.04"/> rad/s이고, 불안정한 pole은 4.43 rad/s이다. 카트의 위치만 측정하면 어떤 선형 제어기를 써도 Nyquist plot과 −1 사이의 거리가 0.0455를 넘지 못한다. 막대 끝의 위치 p + ℓθ를
                측정하면 transfer function에 zero가 없으므로 recovery가 가능하다. 즉 이 한계는 알고리즘이 아니라 sensor의 위치에서 생긴다.
            </p>}/>

            <Algorithm code={`def care(A, B, Q, R):
    H ← [[A, −B R⁻¹ Bᵀ], [−Q, −Aᵀ]]                  # 1
    repeat until H does not change:
        c ← sqrt(‖H⁻¹‖ / ‖H‖)
        H ← (c H + H⁻¹ / c) / 2                      # 2
    solve (H + I) [I; P] = 0 for P                   # 3
    return R⁻¹ Bᵀ P

def lqg_with_recovery(A, B, C, Q, R, W, V):
    K ← care(A, B, Q, R)
    for q = 0 and then increasing values:
        L_o ← care(Aᵀ, Cᵀ, W + q B Bᵀ, V)ᵀ           # 4
        compute min |1 + L_LQG(jω)| and the variance of u   # 5
        stop if the margin suffices or the variance is too large
    return K, L_o`} steps={[
                {en: <>The Hamiltonian matrix satisfies <M x="H\,[I;\, P] = [I;\, P]\,(A - BK)"/>. The columns of [I; P] therefore span its stable subspace.</>, ko: <>Hamiltonian matrix는 <M x="H\,[I;\, P] = [I;\, P]\,(A - BK)"/>를 만족한다. 따라서 [I; P]의 열은 stable subspace를 이룬다.</>},
                {en: "Newton's method for the matrix sign function (Roberts, 1980). It maps every eigenvalue λ to (λ + 1/λ)/2 and thus to +1 or −1, according to the sign of the real part, while the eigenvectors do not change. The factor c only accelerates the first iterations.", ko: "Matrix sign function을 구하는 Newton's method이다(Roberts, 1980). Eigenvector는 그대로 두고 eigenvalue λ를 (λ + 1/λ)/2로 바꾸므로, λ는 실수부의 부호에 따라 +1 또는 −1로 수렴한다. 배수 c는 초기 iteration을 빠르게 할 뿐이다."},
                {en: "On the stable subspace the limit is −I. The equations are linear in P and are solved by least squares, because there are twice as many of them as unknowns.", ko: "Stable subspace에서 극한은 −I이다. 이 식은 P에 대해 선형이며, 식의 수가 미지수의 두 배이므로 least squares로 푼다."},
                {en: "Duality: the same function computes the filter gain.", ko: "Duality에 따라 같은 함수로 filter gain을 계산한다."},
                {en: "The loop transfer function is evaluated on a frequency grid. The variance of u follows from a Lyapunov equation for the 2n states of plant and filter.", ko: "Loop transfer function은 주파수 격자에서 계산한다. u의 variance는 plant와 filter의 상태 2n개에 대한 Lyapunov equation에서 얻는다."},
            ]}/>
            <T en={<p>
                Each iteration inverts a matrix of size 2n and costs O(n³). The iteration fails if H has eigenvalues on the imaginary axis, in which case no stabilizing solution exists, and the implementation reports an error. For large q the entries of the filter gain differ by several orders of magnitude and rounding errors grow. For the cart-pole the
                implementation was tested up to q = 10⁶.
            </p>} ko={<p>
                Iteration마다 크기가 2n인 행렬의 역행렬을 구하므로 계산량은 O(n³)이다. H의 eigenvalue가 허수축에 있으면 stabilizing solution이 없으며, 이때 iteration이 수렴하지 않고 구현은 오류를 낸다. q가 크면 filter gain의 성분 크기가 자릿수로 몇 자리씩 차이 나고 rounding error가 커진다. Cart-pole에서는 q = 10⁶까지 확인했다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><LqgLab/></DemoBoundary>
            <T en={<p>
                With the tip position measured and an input factor of 1.4, the LQG loop falls and the recovered loop does not. When the measurement noise is switched on, the recovered loop commands much larger forces. With the cart position measured, the curves of both LQG loops pass close to −1 for every q, and the pole falls after a small change of the input factor.
            </p>} ko={<p>
                막대 끝의 위치를 측정하고 입력의 배수를 1.4로 두면 LQG의 막대는 넘어지고 recovery를 적용한 쪽은 넘어지지 않는다. Measurement noise를 켜면 recovery를 적용한 제어기가 훨씬 큰 힘을 명령한다. 카트의 위치를 측정하면 모든 q에서 두 LQG loop의 곡선이 −1 가까이를 지나고, 입력의 배수를 조금만 바꾸어도 막대가 넘어진다.
            </p>}/>

            <h2>{t("Margins and Noise of the Cart-Pole", "Cart-pole의 margin과 noise")}</h2>
            <table>
                <caption>{t("Table 3. Linearized cart-pole, Q = diag(1, 10, 0.1, 0.1), R = 0.05, W = diag(0, 0, 0.005, 0.02), V = 8·10⁻⁸ m²s for positions and 5·10⁻⁷ rad²s for the angle. The stable range refers to a factor on the plant input. The last column is the stationary standard deviation of the force under the actual noise W and V.",
                    "표 3. 선형화한 cart-pole. Q = diag(1, 10, 0.1, 0.1), R = 0.05, W = diag(0, 0, 0.005, 0.02), V는 위치에서 8·10⁻⁸ m²s, 각도에서 5·10⁻⁷ rad²s. 안정한 범위는 plant의 입력에 곱하는 배수에 대한 것이다. 마지막 열은 실제 noise W, V에서 힘의 stationary 표준편차이다.")}</caption>
                <thead><tr><th>{t("measured", "측정하는 값")}</th><th>q</th><th>min |1 + L|</th><th>{t("stable range", "안정한 범위")}</th><th>{t("delay margin (ms)", "delay margin(ms)")}</th><th>{t("force (N)", "힘(N)")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("full state (LQR)", "전체 상태(LQR)")}</th><td>–</td><td>1.000</td><td>0.40–∞</td><td>90</td><td>0.45</td></tr>
                    <tr><th>{t("position and angle", "위치와 각도")}</th><td>0</td><td>0.411</td><td>0.64–2.80</td><td>61</td><td>0.66</td></tr>
                    <tr><th/><td>1</td><td>0.780</td><td>0.46–8.36</td><td>80</td><td>1.25</td></tr>
                    <tr><th/><td>10²</td><td>0.919</td><td>0.42–23.9</td><td>86</td><td>5.56</td></tr>
                    <tr><th>{t("tip position", "막대 끝의 위치")}</th><td>0</td><td>0.109</td><td>0.89–1.34</td><td>36</td><td>2.49</td></tr>
                    <tr><th/><td>1</td><td>0.245</td><td>0.76–1.47</td><td>44</td><td>5.90</td></tr>
                    <tr><th/><td>10²</td><td>0.417</td><td>0.63–1.92</td><td>58</td><td>24.7</td></tr>
                    <tr><th/><td>10⁴</td><td>0.582</td><td>0.54–2.84</td><td>69</td><td>143</td></tr>
                    <tr><th>{t("cart position", "카트의 위치")}</th><td>0</td><td>0.013</td><td>0.98–1.02</td><td>2.0</td><td>11.8</td></tr>
                    <tr><th/><td>10⁴</td><td>0.019</td><td>0.97–1.02</td><td>2.5</td><td>997</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The margins grow with q for the tip position, but slowly. The force caused by the noise grows as well and exceeds the limit of 20 N of the demo at q = 100. An additional angle sensor is more effective than recovery: at q = 1 it gives a distance of 0.78 with a force of 1.25 N. The recovery theorem above covers one output. For two outputs the
                convergence is observed here numerically. With the cart position the distance stays below the bound 0.0455, and only the noise in the force increases.
            </p>} ko={<p>
                막대 끝의 위치를 측정할 때 q가 커지면 margin도 커지지만 속도가 느리다. Noise로 생기는 힘도 함께 커져서, q = 100이면 데모의 제한인 20 N을 넘는다. 각도 sensor를 추가하는 것이 recovery보다 효과적이다. 이때는 q = 1에서 거리가 0.78이고 힘은 1.25 N이다. 위의 recovery 정리는 출력이 하나인 경우만 다룬다. 출력이 두 개일 때의
                수렴은 여기서 수치로 확인한 것이다. 카트의 위치를 측정하면 거리는 bound인 0.0455보다 작게 유지되고 힘의 noise만 커진다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Nonlinear cart-pole, tip position measured, filter started at zero, force command limited to 20 N, 5 s. Columns 2 to 4: factor on the plant input, start at 0.1 rad, no noise. Column 5: standard deviation of the command after 2 s with noise V. Column 6: largest start angle at rest that is recovered, steps of 0.02 rad.",
                    "표 4. 비선형 cart-pole. 막대 끝의 위치를 측정하고 filter는 0에서 시작하며 힘의 명령을 20 N으로 제한한다. 5 s. 2–4열은 plant의 입력에 곱한 배수에 대한 결과로, 0.1 rad에서 noise 없이 시작한다. 5열은 noise V가 있을 때 2 s 이후 명령의 표준편차, 6열은 정지 상태에서 시작하여 막대를 세울 수 있는 가장 큰 각도이며 간격은 0.02 rad이다.")}</caption>
                <thead><tr><th>{t("controller", "제어기")}</th><th>0.8</th><th>1.4</th><th>1.8</th><th>{t("noise (N)", "noise(N)")}</th><th>{t("angle (rad)", "각도(rad)")}</th></tr></thead>
                <tbody>
                    <tr><th>LQG, q = 0</th><td>{t("stable", "안정")}</td><td>{t("falls", "넘어짐")}</td><td>{t("falls", "넘어짐")}</td><td>1.28</td><td>0.56</td></tr>
                    <tr><th>q = 1</th><td>{t("stable", "안정")}</td><td>{t("falls", "넘어짐")}</td><td>{t("falls", "넘어짐")}</td><td>4.49</td><td>0.30</td></tr>
                    <tr><th>q = 100</th><td>{t("stable", "안정")}</td><td>{t("stable", "안정")}</td><td>{t("oscillates at the limit", "제한값에서 진동")}</td><td>14.8</td><td>0.20</td></tr>
                    <tr><th>q = 1000</th><td>{t("stable", "안정")}</td><td>{t("stable", "안정")}</td><td>{t("stable", "안정")}</td><td>{t("falls", "넘어짐")}</td><td>0.18</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The table shows both sides of recovery. The tolerated factors increase with q as the linear analysis predicts. The factor 1.8 lies just inside the linear range for q = 100, and the saturated loop no longer settles there. At the same time the region from which the pole is balanced shrinks from 0.56 to 0.18 rad, because the large filter gain drives the estimate, and with it the force, beyond the limit at the start.
                LQR with the full state balances the pole from 0.86 rad.
            </p>} ko={<p>
                이 표에서 recovery의 장점과 단점을 모두 볼 수 있다. 허용되는 배수는 선형 분석이 예측하는 대로 q와 함께 커진다. q = 100에서 배수 1.8은 선형 분석의 범위 안에 겨우 들어가며, saturation이 있는 loop는 이때 수렴하지 않는다. 한편 막대를 세울 수 있는 시작 각도는 0.56 rad에서 0.18 rad로 줄어든다. Filter gain이 크면 시작할 때 추정값이 크게 벗어나고, 그에 따라 명령한 힘이
                제한을 넘기 때문이다. 전체 상태를 측정하는 LQR은 0.86 rad에서도 막대를 세운다.
            </p>}/>

            <h2>{t("Limitations and Practical Choice", "한계와 실제 선택")}</h2>
            <T en={<ul>
                <li><b>Assumptions of the optimality.</b> The proof uses a linear plant, a quadratic cost and unlimited inputs. With input limits or nonlinear dynamics the feedback <M x="-K\hat x"/> is in general not optimal, and the inputs can influence the accuracy of the estimate.</li>
                <li><b>Noise that is not Gaussian.</b> The first two steps of the proof need only the conditional mean. The Kalman filter is then the best linear estimator but not in general the conditional mean.</li>
                <li><b>Margins.</b> They have to be computed after every LQG design. If they are too small, q is increased only until the required margin is reached. A margin at the plant input does not imply one at the sensor.</li>
                <li><b>Zeros.</b> If the plant has a zero in the right half-plane, a different or an additional sensor should be considered before the weights are tuned.</li>
                <li><b>Cost of recovery.</b> With q &gt; 0 the filter is not optimal for the actual noise. The expected cost increases, and the large gain amplifies measurement noise.</li>
            </ul>} ko={<ul>
                <li><b>Optimality의 가정.</b> 증명에는 선형 plant, quadratic cost, 제한이 없는 입력이 필요하다. 입력에 제한이 있거나 dynamics가 비선형이면 일반적으로 <M x="-K\hat x"/>는 최적이 아니고, 입력이 추정의 정확도에 영향을 줄 수 있다.</li>
                <li><b>Gaussian이 아닌 noise.</b> 증명의 1번과 2번에는 conditional mean만 필요하다. 이 경우 Kalman filter는 가장 좋은 선형 추정기이지만 일반적으로 conditional mean은 아니다.</li>
                <li><b>Margin.</b> LQG를 설계할 때마다 margin을 계산해야 한다. Margin이 부족하면 필요한 값에 도달할 때까지만 q를 키운다. Plant의 입력에서 margin이 충분해도 sensor 쪽에서 충분하다는 보장은 없다.</li>
                <li><b>Zero.</b> Plant에 right half-plane의 zero가 있으면 가중치를 조정하기 전에 sensor를 바꾸거나 추가하는 방법을 검토한다.</li>
                <li><b>Recovery의 비용.</b> q &gt; 0이면 filter는 실제 noise에 대해 최적이 아니다. 비용의 기댓값이 커지고, 큰 gain이 measurement noise를 증폭한다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/lqg.py", code: python}, {path: "document/src/engine/lqg.ts", code: typescript}]}/>
            <References works={["athans", "doyle", "recovery", "synthesis", "freudenberg", "signFunction", "filtering"]}/>
        </>
    )
}

export default Lqg
