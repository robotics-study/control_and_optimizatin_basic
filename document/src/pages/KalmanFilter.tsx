import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Example, Proof, Theorem} from "../ui/Statement"
import KalmanLab from "../views/KalmanLab"
import python from "../../../python/copt/control/kalman.py?raw"
import typescript from "../engine/kalman.ts?raw"

const SLAM = "https://robotics-study.github.io/slam_basic"

const KalmanFilter = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                An observer corrects a model prediction with the measured output, and its gain is chosen through the positions of the error poles. The Kalman filter (Kalman, 1960) derives the gain from the covariances of the disturbance and of the measurement noise. This page obtains the filter in two ways, by conditioning a Gaussian
                distribution and by recursive least squares, relates its stationary gain to LQR, and extends it to nonlinear dynamics. The last part shows a case in which the extended filter diverges.
            </p>} ko={<p>
                Observer는 측정한 출력으로 모델의 예측을 보정하며, 그 gain은 오차 pole의 위치를 정해 구한다. Kalman filter(Kalman, 1960)는 disturbance와 measurement noise의 covariance에서 gain을 구한다. 이 페이지에서는 Gaussian distribution의 conditioning과 recursive least
                squares의 두 가지 방법으로 filter를 유도한다. 이어서 stationary gain과 LQR의 관계를 보이고, filter를 비선형 dynamics로 확장한다. 마지막에는 확장한 filter가 발산하는 경우를 살펴본다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <Equation x="\begin{gathered} x_{k+1} = A x_k + B u_k + w_k, \qquad y_k = C x_k + v_k, \\ w_k \sim \mathcal{N}(0, W), \quad v_k \sim \mathcal{N}(0, V), \quad x_0 \sim \mathcal{N}(\hat x_0^-, P_0^-) \end{gathered}" terms={[
                ["x_k, u_k, y_k", t("state, known input and measured output at step k", "step k의 상태, 알고 있는 입력, 측정한 출력")], ["A, B, C", t("matrices of the discrete-time plant", "discrete-time plant의 행렬")],
                ["w_k", t("new term: process noise, the unknown disturbance during step k", "새로 추가된 항. process noise. step k 동안의 알 수 없는 disturbance")], ["v_k", t("new term: measurement noise", "새로 추가된 항. measurement noise")],
                ["W, V", t("new term: covariances of wₖ and vₖ, W ⪰ 0 and V ≻ 0", "새로 추가된 항. wₖ와 vₖ의 covariance. W ⪰ 0, V ≻ 0")], ["\\hat x_0^-, P_0^-", t("new term: mean and covariance of the initial state before any measurement", "새로 추가된 항. 측정하기 전 초기 상태의 평균과 covariance")],
                ["\\mathcal{N}(\\mu, \\Sigma)", t("Gaussian distribution with mean μ and covariance Σ", "평균이 μ, covariance가 Σ인 Gaussian distribution")],
            ]}/>
            <T en={<p>
                All noise terms and <M x="x_0"/> are independent of each other. Sought is the distribution of <M x="x_k"/> given all measurements <M x="y_0, \dots, y_k"/>. Since x and y depend linearly on Gaussian variables, they are jointly Gaussian, and the sought distribution is described completely by a mean <M x="\hat x_k"/> and a covariance <M x="P_k"/>. A superscript minus marks the
                values before <M x="y_k"/> is used.
            </p>} ko={<p>
                모든 noise와 <M x="x_0"/>은 서로 독립이다. 측정값 <M x="y_0, \dots, y_k"/>가 주어졌을 때 <M x="x_k"/>의 분포를 구한다. x와 y는 Gaussian 변수의 선형 결합이므로 jointly Gaussian이고, 구하는 분포는 평균 <M x="\hat x_k"/>와 covariance <M x="P_k"/>로 완전히 정해진다. 위 첨자 −는 <M x="y_k"/>를
                쓰기 전의 값을 나타낸다.
            </p>}/>

            <h2>{t("Derivation by Gaussian Conditioning", "Gaussian conditioning을 이용한 유도")}</h2>
            <Theorem title={t("conditional distribution of a Gaussian", "Gaussian의 conditional distribution")}>
                <T en={<p>
                    Let x and y be jointly Gaussian with means <M x="\mu_x, \mu_y"/> and covariance blocks <M x="\Sigma_{xx}, \Sigma_{xy}, \Sigma_{yy}"/>, where <M x="\Sigma_{yy}"/> is invertible. Given y, x is Gaussian with
                </p>} ko={<p>
                    x와 y가 jointly Gaussian이고 평균이 <M x="\mu_x, \mu_y"/>, covariance의 블록이 <M x="\Sigma_{xx}, \Sigma_{xy}, \Sigma_{yy}"/>이며 <M x="\Sigma_{yy}"/>의 역행렬이 있다고 하자. y가 주어지면 x는 다음의 평균과 covariance를 갖는 Gaussian이다.
                </p>}/>
                <Equation x="\mathbb{E}[x \mid y] = \mu_x + \Sigma_{xy}\Sigma_{yy}^{-1}(y - \mu_y), \qquad \operatorname{cov}(x \mid y) = \Sigma_{xx} - \Sigma_{xy}\Sigma_{yy}^{-1}\Sigma_{xy}^\top" terms={[
                    ["\\mu_x, \\mu_y", t("means of x and y", "x와 y의 평균")], ["\\Sigma_{xx}, \\Sigma_{yy}", t("covariances of x and y", "x와 y의 covariance")], ["\\Sigma_{xy}", <T en={<>cross-covariance E[(x − μₓ)(y − μ<sub>y</sub>)ᵀ]</>} ko={<>cross-covariance E[(x − μₓ)(y − μ<sub>y</sub>)ᵀ]</>}/>],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Let <M x="K = \Sigma_{xy}\Sigma_{yy}^{-1}"/> and z = x − Ky. The pair (z, y) is jointly Gaussian as a linear function of (x, y), and cov(z, y) = <M x="\Sigma_{xy} - K\Sigma_{yy} = 0"/>. Uncorrelated jointly Gaussian variables are independent, so the distribution of z does not change when y is given. Therefore x = z + Ky has the
                    conditional mean <M x="\mu_x - K\mu_y + Ky"/> and the conditional covariance cov(z) = <M x="\Sigma_{xx} - K\Sigma_{xy}^\top - \Sigma_{xy}K^\top + K\Sigma_{yy}K^\top = \Sigma_{xx} - K\Sigma_{xy}^\top"/>. ∎
                </p>} ko={<p>
                    <M x="K = \Sigma_{xy}\Sigma_{yy}^{-1}"/>, z = x − Ky라고 하자. (z, y)는 (x, y)의 선형 함수이므로 jointly Gaussian이고, cov(z, y) = <M x="\Sigma_{xy} - K\Sigma_{yy} = 0"/>이다. Jointly Gaussian인 변수가 uncorrelated이면 독립이므로 y가 주어져도 z의 분포는 변하지 않는다. 따라서 x = z + Ky의 conditional
                    mean은 <M x="\mu_x - K\mu_y + Ky"/>이고, conditional covariance는 cov(z) = <M x="\Sigma_{xx} - K\Sigma_{xy}^\top - \Sigma_{xy}K^\top + K\Sigma_{yy}K^\top = \Sigma_{xx} - K\Sigma_{xy}^\top"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                <b>Update.</b> Before <M x="y_k"/> is used, <M x="x_k"/> has the mean <M x="\hat x_k^-"/> and the covariance <M x="P_k^-"/>. The output <M x="y_k = Cx_k + v_k"/> then has the mean <M x="C\hat x_k^-"/>. Because <M x="v_k"/> is independent of <M x="x_k"/>, <M x="\Sigma_{xy} = P_k^-C^\top"/> and <M x="\Sigma_{yy} = CP_k^-C^\top + V"/>. The theorem gives
            </p>} ko={<p>
                <b>Update.</b> <M x="y_k"/>를 쓰기 전 <M x="x_k"/>의 평균은 <M x="\hat x_k^-"/>, covariance는 <M x="P_k^-"/>이다. 출력 <M x="y_k = Cx_k + v_k"/>의 평균은 <M x="C\hat x_k^-"/>이다. <M x="v_k"/>와 <M x="x_k"/>는 독립이므로 <M x="\Sigma_{xy} = P_k^-C^\top"/>, <M x="\Sigma_{yy} = CP_k^-C^\top + V"/>이다. 위 정리에 넣으면 다음을 얻는다.
            </p>}/>
            <Equation x="\begin{gathered} \nu_k = y_k - C\hat x_k^-, \qquad S_k = C P_k^- C^\top + V, \qquad K_k = P_k^- C^\top S_k^{-1}, \\ \hat x_k = \hat x_k^- + K_k \nu_k, \qquad P_k = (I - K_k C) P_k^- \end{gathered}" terms={[
                ["\\nu_k", t("new term: innovation, the prediction error of the output", "새로 추가된 항. innovation. 출력의 예측 오차이다")], ["S_k", t("new term: covariance of the innovation", "새로 추가된 항. innovation의 covariance")], ["K_k", t("new term: Kalman gain. It is not the feedback gain of LQR", "새로 추가된 항. Kalman gain. LQR의 feedback gain이 아니다")],
                ["\\hat x_k^-, P_k^-", t("mean and covariance before the measurement yₖ", "측정값 yₖ를 쓰기 전의 평균과 covariance")], ["\\hat x_k, P_k", t("mean and covariance after it", "쓴 뒤의 평균과 covariance")], ["C, V", t("output matrix and covariance of the measurement noise", "output matrix와 measurement noise의 covariance")], ["I", t("identity matrix", "단위행렬")],
            ]}/>
            <T en={<p>
                <b>Prediction.</b> <M x="x_{k+1}"/> is a linear function of <M x="x_k"/> and of <M x="w_k"/>, which is independent of all measurements up to step k. Mean and covariance follow directly:
            </p>} ko={<p>
                <b>Prediction.</b> <M x="x_{k+1}"/>은 <M x="x_k"/>와 <M x="w_k"/>의 선형 함수이고 <M x="w_k"/>는 step k까지의 측정값과 독립이다. 따라서 평균과 covariance는 바로 다음과 같다.
            </p>}/>
            <Equation x="\hat x_{k+1}^- = A\hat x_k + Bu_k, \qquad P_{k+1}^- = A P_k A^\top + W" terms={[
                ["\\hat x_{k+1}^-, P_{k+1}^-", t("predicted mean and covariance", "예측한 평균과 covariance")], ["\\hat x_k, P_k", t("mean and covariance after the measurement yₖ", "측정값 yₖ를 쓴 뒤의 평균과 covariance")], ["A, B, u_k", t("plant matrices and input", "plant의 행렬과 입력")], ["W", t("covariance of the process noise", "process noise의 covariance")],
            ]}/>
            <T en={<p>
                The gain weighs the uncertainty of the prediction against that of the sensor. For V → 0 and C = I it tends to the identity and the measurement replaces the prediction. For V → ∞ it tends to zero. The covariances do not depend on the measured values, so for a linear plant all gains can be computed in advance.
            </p>} ko={<p>
                Gain은 예측의 불확실성과 sensor의 불확실성을 비교한 결과이다. C = I일 때 V → 0이면 단위행렬에 가까워져 측정값이 예측을 대신하고, V → ∞이면 0에 가까워진다. Covariance는 측정값에 의존하지 않으므로, 선형 plant에서는 모든 gain을 미리 계산할 수 있다.
            </p>}/>
            <Example title={t("two steps of a scalar filter", "scalar filter의 두 step")}>
                <T en={<ol>
                    <li>Let A = C = 1, B = 0, V = 1 and W = 0.2. The initial distribution is N(0, 4), and the measurements are y₀ = 5 and y₁ = 3.</li>
                    <li>Update with y₀: S = 4 + 1 = 5, K = 4/5 = 0.8, <M x="\hat x_0 = 0 + 0.8 \cdot 5 = 4"/> and P₀ = 0.2 · 4 = 0.8.</li>
                    <li>Prediction: <M x="\hat x_1^- = 4"/> and P₁⁻ = 0.8 + 0.2 = 1.</li>
                    <li>Update with y₁: S = 2, K = 0.5, <M x="\hat x_1 = 4 + 0.5\,(3 - 4) = 3.5"/> and P₁ = 0.5.</li>
                </ol>} ko={<ol>
                    <li>A = C = 1, B = 0, V = 1, W = 0.2라고 하자. 초기 분포는 N(0, 4)이고 측정값은 y₀ = 5, y₁ = 3이다.</li>
                    <li>y₀으로 update하면 S = 4 + 1 = 5, K = 4/5 = 0.8, <M x="\hat x_0 = 0 + 0.8 \cdot 5 = 4"/>, P₀ = 0.2 · 4 = 0.8이다.</li>
                    <li>Prediction에서 <M x="\hat x_1^- = 4"/>, P₁⁻ = 0.8 + 0.2 = 1이다.</li>
                    <li>y₁로 update하면 S = 2, K = 0.5, <M x="\hat x_1 = 4 + 0.5\,(3 - 4) = 3.5"/>, P₁ = 0.5이다.</li>
                </ol>}/>
            </Example>
            <Example title={t("a velocity that is not measured", "측정하지 않는 속도")}>
                <T en={<p>
                    A mass has position p and velocity v, A = [1 1; 0 1] for a period of 1 s, W = 0, and p and v start independent with variance 1 and mean 0. The prediction gives P⁻ = AA<sup>⊤</sup> = [2 1; 1 1]. The off-diagonal entry arises because a faster mass also moves farther. A measurement p = 1 with V = 2 gives S = 4 and K = (0.5, 0.25)<sup>⊤</sup>, so{" "}
                    <M x="\hat x = (0.5, 0.25)"/> and P = [1 0.5; 0.5 0.75]. The variance of v falls from 1 to 0.75 although only p was measured. The covariance between the states transfers the information.
                </p>} ko={<p>
                    물체의 위치가 p, 속도가 v이고 주기가 1 s이면 A = [1 1; 0 1]이다. W = 0이고, p와 v는 처음에 서로 독립이며 평균이 0, variance가 1이라고 하자. Prediction의 결과는 P⁻ = AA<sup>⊤</sup> = [2 1; 1 1]이다. 속도가 빠를수록 더 멀리 이동하므로 비대각 성분이 생긴다. V = 2로 p = 1을 측정하면 S = 4, K = (0.5, 0.25)<sup>⊤</sup>이므로{" "}
                    <M x="\hat x = (0.5, 0.25)"/>, P = [1 0.5; 0.5 0.75]이다. p만 측정했는데 v의 variance도 1에서 0.75로 줄었다. 상태 사이의 covariance를 통해 정보가 전달된 것이다.
                </p>}/>
            </Example>

            <h2>{t("Derivation by Least Squares", "Least squares를 이용한 유도")}</h2>
            <T en={<p>
                The same result follows without conditional distributions. The most probable trajectory given the measurements maximizes the product of all Gaussian densities. Taking −2 log turns this into a weighted <Link to={to("/algo/least-squares")}>least-squares</Link> problem in <M x="x_0, \dots, x_k"/>:
            </p>} ko={<p>
                Conditional distribution을 쓰지 않아도 같은 결과를 얻을 수 있다. 측정값이 주어졌을 때 가장 확률이 높은 trajectory는 모든 Gaussian density의 곱을 최대로 한다. −2 log를 취하면 이는 <M x="x_0, \dots, x_k"/>에 대한 weighted <Link to={to("/algo/least-squares")}>least-squares</Link> problem이 된다.
            </p>}/>
            <Equation x="\begin{aligned} \min_{x_0, \dots, x_k} \; & \lVert x_0 - \hat x_0^- \rVert^2_{(P_0^-)^{-1}} + \sum_{i=0}^{k} \lVert y_i - C x_i \rVert^2_{V^{-1}} \\ & + \sum_{i=0}^{k-1} \lVert x_{i+1} - A x_i - B u_i \rVert^2_{W^{-1}} \end{aligned}" terms={[
                ["\\lVert z \\rVert^2_M", t("new term: weighted square zᵀMz", "새로 추가된 항. 가중치를 둔 제곱 zᵀMz")], ["x_i, u_i, y_i", t("state, input and measurement at step i", "step i의 상태, 입력, 측정값")], ["\\hat x_0^-, P_0^-", t("mean and covariance of the initial state", "초기 상태의 평균과 covariance")],
                ["W, V", t("noise covariances, W is assumed invertible here", "noise의 covariance. 여기서는 W의 역행렬이 있다고 가정한다")], ["A, B, C", t("plant matrices", "plant의 행렬")],
            ]}/>
            <T en={<p>
                Each residual is divided by its standard deviation, so an accurate sensor counts more. The number of unknowns grows with k. The structure of a chain allows the past states to be eliminated one after another, in the same way as dynamic programming eliminates future inputs, but forward in time. Let <M x="c_k(x)"/> be the smallest cost of all terms up to{" "}
                <M x="y_k"/> with <M x="x_k = x"/> fixed.
            </p>} ko={<p>
                각 residual을 표준편차로 나누므로 정확한 sensor일수록 비중이 크다. 미지수의 수는 k에 따라 늘어난다. 그러나 항이 사슬처럼 이어져 있으므로 과거의 상태를 차례로 소거할 수 있다. Dynamic programming에서 미래의 입력을 소거하는 것과 같은 방법을 시간의 순방향으로 적용한 것이다. <M x="x_k = x"/>로 고정했을 때{" "}
                <M x="y_k"/>까지의 항에 대한 최소 비용을 <M x="c_k(x)"/>라고 하자.
            </p>}/>
            <Theorem title={t("recursive least squares", "recursive least squares")}>
                <T en={<p>
                    For every k, <M x="c_k(x) = \lVert x - \hat x_k \rVert^2_{P_k^{-1}} + \text{const}"/> with the mean and the covariance of the Kalman filter. In particular <M x="\hat x_k"/> is the last state of the least-squares solution.
                </p>} ko={<p>
                    모든 k에서 <M x="c_k(x) = \lVert x - \hat x_k \rVert^2_{P_k^{-1}} + \text{const}"/>이고, <M x="\hat x_k"/>와 <M x="P_k"/>는 Kalman filter의 평균과 covariance이다. 특히 <M x="\hat x_k"/>는 least-squares 해의 마지막 상태이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        <b>One minimization.</b> Consider <M x="\min_\xi \lVert \xi \rVert^2_{P^{-1}} + \lVert e - H\xi \rVert^2_{M^{-1}}"/> and let <M x="S = HPH^\top + M"/>. Setting the gradient to zero gives <M x="(P^{-1} + H^\top M^{-1}H)\xi = H^\top M^{-1}e"/>. The vector <M x="\xi^\star = PH^\top S^{-1}e"/> solves it, because{" "}
                        <M x="(P^{-1} + H^\top M^{-1}H)PH^\top = H^\top M^{-1}(M + HPH^\top) = H^\top M^{-1}S"/>. At the minimizer <M x="e - H\xi^\star = MS^{-1}e"/>, and the minimum is <M x="e^\top S^{-1}(HPH^\top + M)S^{-1}e = e^\top S^{-1}e"/>.
                    </p>
                    <p>
                        <b>Update.</b> Adding the term of <M x="y_k"/> to <M x="\lVert x - \hat x_k^- \rVert^2"/> is this problem with <M x="\xi = x - \hat x_k^-"/>, e = νₖ, H = C and M = V. The minimizer is <M x="\hat x_k^- + K_k\nu_k"/>. The Hessian of a quadratic function determines it up to minimizer and constant, and here it is{" "}
                        <M x="(P_k^-)^{-1} + C^\top V^{-1}C"/>. Its inverse is <M x="(I - K_kC)P_k^-"/>, since <M x="((P_k^-)^{-1} + C^\top V^{-1}C)K_k = C^\top V^{-1}"/> by the identity above.
                    </p>
                    <p>
                        <b>Prediction.</b> For a fixed <M x="x_{k+1} = x"/> the state <M x="x_k"/> is eliminated by the same problem with <M x="\xi = x_k - \hat x_k"/>, <M x="e = x - A\hat x_k - Bu_k"/>, H = A and M = W. Its minimum is <M x="e^\top(AP_kA^\top + W)^{-1}e"/>, which is the predicted cost. Induction over k completes the proof. ∎
                    </p>
                </>} ko={<>
                    <p>
                        <b>한 번의 최소화.</b> <M x="\min_\xi \lVert \xi \rVert^2_{P^{-1}} + \lVert e - H\xi \rVert^2_{M^{-1}}"/>을 생각하고 <M x="S = HPH^\top + M"/>이라고 하자. Gradient를 0으로 두면 <M x="(P^{-1} + H^\top M^{-1}H)\xi = H^\top M^{-1}e"/>이다.{" "}
                        <M x="(P^{-1} + H^\top M^{-1}H)PH^\top = H^\top M^{-1}(M + HPH^\top) = H^\top M^{-1}S"/>이므로 해는 <M x="\xi^\star = PH^\top S^{-1}e"/>이다. 이때 <M x="e - H\xi^\star = MS^{-1}e"/>이고 최솟값은 <M x="e^\top S^{-1}(HPH^\top + M)S^{-1}e = e^\top S^{-1}e"/>이다.
                    </p>
                    <p>
                        <b>Update.</b> <M x="\lVert x - \hat x_k^- \rVert^2"/>에 <M x="y_k"/>의 항을 더한 것은 위 문제에서 <M x="\xi = x - \hat x_k^-"/>, e = νₖ, H = C, M = V인 경우이다. Minimizer는 <M x="\hat x_k^- + K_k\nu_k"/>이다. 2차 함수는 minimizer와 상수를 제외하면 Hessian으로 정해지며, 여기서는{" "}
                        <M x="(P_k^-)^{-1} + C^\top V^{-1}C"/>이다. 위의 항등식에서 <M x="((P_k^-)^{-1} + C^\top V^{-1}C)K_k = C^\top V^{-1}"/>이므로 그 역행렬은 <M x="(I - K_kC)P_k^-"/>이다.
                    </p>
                    <p>
                        <b>Prediction.</b> <M x="x_{k+1} = x"/>를 고정하고 <M x="x_k"/>를 소거하는 것은 같은 문제에서 <M x="\xi = x_k - \hat x_k"/>, <M x="e = x - A\hat x_k - Bu_k"/>, H = A, M = W인 경우이다. 최솟값은 <M x="e^\top(AP_kA^\top + W)^{-1}e"/>이며 이것이 예측한 비용이다. k에 대한 귀납법으로 증명이 끝난다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                In the scalar example the first update minimizes x²/4 + (5 − x)². The derivative x/2 − 2(5 − x) vanishes at x = 4, and half of the second derivative is 1/4 + 1 = 1/0.8. The inverse covariances add, so every measurement reduces the uncertainty. The least-squares view also shows how the filter can be changed. A constraint or a robust loss can be added
                to the objective, and several past states can be kept, but the recursion with a mean and a covariance is then no longer exact.
            </p>} ko={<p>
                Scalar 예제의 첫 update는 x²/4 + (5 − x)²을 최소화하는 것이다. 도함수 x/2 − 2(5 − x)는 x = 4에서 0이 되고, 2차 도함수의 절반은 1/4 + 1 = 1/0.8이다. Covariance의 역행렬이 더해지므로 측정할 때마다 불확실성이 줄어든다. Least squares로 보면 filter를 어떻게 바꿀 수 있는지도 알 수 있다. 목적 함수에 제약이나 robust loss를 넣거나 과거의
                상태를 여러 개 남길 수 있다. 다만 그때는 평균과 covariance만 쓰는 재귀식이 더 이상 정확하지 않다.
            </p>}/>

            <h2>{t("Covariance of an Arbitrary Gain", "임의의 gain에 대한 covariance")}</h2>
            <T en={<p>
                For any gain K, the error after the update is <M x="x - \hat x = (I - KC)(x - \hat x^-) - Kv"/>. The two terms are independent, so the covariance is the sum of two positive semidefinite matrices. This expression is known as the Joseph form:
            </p>} ko={<p>
                임의의 gain K에 대해 update 뒤의 오차는 <M x="x - \hat x = (I - KC)(x - \hat x^-) - Kv"/>이다. 두 항이 독립이므로 covariance는 positive semidefinite인 두 행렬의 합이다. 이 식을 Joseph form이라고 한다.
            </p>}/>
            <Equation x="\begin{aligned} P(K) &= (I - KC)\,P^-(I - KC)^\top + K V K^\top \\ &= P(K^\star) + (K - K^\star)\, S\, (K - K^\star)^\top, \qquad K^\star = P^- C^\top S^{-1} \end{aligned}" terms={[
                ["P(K)", t("new term: covariance of the error after an update with the gain K", "새로 추가된 항. gain K로 update한 뒤의 오차 covariance")], ["K^\\star", t("the Kalman gain", "Kalman gain")], ["P^-", t("covariance before the update", "update 전의 covariance")], ["S", t("covariance CP⁻Cᵀ + V of the innovation", "innovation의 covariance CP⁻Cᵀ + V")], ["C, V", t("output matrix and covariance of the measurement noise", "output matrix와 measurement noise의 covariance")],
            ]}/>
            <T en={<p>
                The second line follows by expanding the first one to <M x="P^- - KCP^- - P^-C^\top K^\top + KSK^\top"/> and completing the square with <M x="P^-C^\top = K^\star S"/>. Since S is positive definite, P(K) − P(K*) is positive semidefinite for every K. The Kalman gain therefore minimizes the variance of every linear combination of the states at once. This argument uses only means and
                covariances. Without the assumption of Gaussian noise the filter is still the best linear estimator, although a nonlinear one can be better.
            </p>} ko={<p>
                첫 줄을 전개하면 <M x="P^- - KCP^- - P^-C^\top K^\top + KSK^\top"/>이고, <M x="P^-C^\top = K^\star S"/>를 써서 completing the square를 하면 둘째 줄을 얻는다. S가 positive definite이므로 모든 K에서 P(K) − P(K*)는 positive semidefinite이다. 따라서 Kalman gain은 상태의 모든 선형 결합의 variance를 한꺼번에 최소로 한다. 이 논증은 평균과
                covariance만 쓴다. Noise가 Gaussian이 아니어도 이 filter는 가장 좋은 linear estimator이다. 다만 nonlinear estimator 중에는 더 나은 것이 있을 수 있다.
            </p>}/>
            <T en={<p>
                The Joseph form also matters numerically. The short form <M x="(I - KC)P^-"/> is a difference, and its result can lose symmetry and positive definiteness. For P⁻ = 1, C = 1 and V = 10⁻¹⁷ the gain is rounded to 1 in double precision. The short form gives P = 0, after which the filter ignores every further
                measurement if W = 0. The Joseph form gives 10⁻¹⁷, the correct value to all digits. The implementation uses it for this reason and solves a linear system instead of inverting S.
            </p>} ko={<p>
                Joseph form은 수치 계산에서도 중요하다. 짧은 식 <M x="(I - KC)P^-"/>에는 뺄셈이 있어서 결과가 symmetric이 아니거나 positive definite가 아니게 될 수 있다. P⁻ = 1, C = 1, V = 10⁻¹⁷이면 double precision에서 gain이 1로 반올림된다. 짧은 식의 결과는 P = 0이고, W = 0이면 filter는 그 뒤의 측정값을 모두 무시한다. Joseph form의
                결과는 10⁻¹⁷로, 정확한 값과 모든 자리가 같다. 구현에서는 이 때문에 Joseph form을 쓰고, S의 역행렬 대신 linear system을 푼다.
            </p>}/>

            <h2>{t("Stationary Filter and Duality with LQR", "Stationary filter와 LQR의 duality")}</h2>
            <T en={<p>
                Inserting the update into the prediction gives a recursion for the predicted covariance alone. Its fixed point is an algebraic Riccati equation:
            </p>} ko={<p>
                Update를 prediction에 넣으면 예측 covariance만의 재귀식이 된다. 그 fixed point는 algebraic Riccati equation을 만족한다.
            </p>}/>
            <Equation x="P^- = W + A P^- A^\top - A P^- C^\top (C P^- C^\top + V)^{-1} C P^- A^\top" terms={[
                ["P^-", t("stationary covariance of the predicted state", "예측한 상태의 stationary covariance")], ["A, C", t("plant matrices", "plant의 행렬")], ["W, V", t("covariances of process noise and measurement noise", "process noise와 measurement noise의 covariance")],
            ]}/>
            <T en={<p>
                The Riccati equation of <Link to={to("/algo/lqr")}>LQR</Link> is <M x="P = Q + A^\top PA - A^\top PB(R + B^\top PB)^{-1}B^\top PA"/>. One equation becomes the other by the substitutions of Table 1. A program for LQR therefore also computes the stationary filter, and the implementation uses it in this way.
            </p>} ko={<p>
                <Link to={to("/algo/lqr")}>LQR</Link>의 Riccati equation은 <M x="P = Q + A^\top PA - A^\top PB(R + B^\top PB)^{-1}B^\top PA"/>이다. 표 1과 같이 바꾸면 한 식이 다른 식이 된다. 따라서 LQR을 푸는 프로그램으로 stationary filter도 계산할 수 있으며, 구현도 이 방법을 쓴다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Duality of the two problems", "표 1. 두 문제의 duality")}</caption>
                <thead><tr><th>LQR</th><th>{t("Kalman filter", "Kalman filter")}</th></tr></thead>
                <tbody>
                    <tr><td>A, B</td><td>A<sup>⊤</sup>, C<sup>⊤</sup></td></tr>
                    <tr><td>Q, R</td><td>W, V</td></tr>
                    <tr><td>{t("cost-to-go matrix P", "cost-to-go 행렬 P")}</td><td>{t("predicted covariance P⁻", "예측 covariance P⁻")}</td></tr>
                    <tr><td>{t("feedback gain K", "feedback gain K")}</td><td>(AK)<sup>⊤</sup>{t(", K the Kalman gain", ". K는 Kalman gain")}</td></tr>
                    <tr><td>{t("recursion backwards from the terminal cost", "terminal cost에서 시간을 거슬러 가는 재귀식")}</td><td>{t("recursion forwards from the initial covariance", "초기 covariance에서 시간을 따라 가는 재귀식")}</td></tr>
                    <tr><td>{t("(A, B) stabilizable", "(A, B)가 stabilizable")}</td><td>{t("(A, C) detectable", "(A, C)가 detectable")}</td></tr>
                    <tr><td>{t("(A, G) detectable, Q = GᵀG", "(A, G)가 detectable, Q = GᵀG")}</td><td>{t("(A, G) stabilizable, W = GGᵀ", "(A, G)가 stabilizable, W = GGᵀ")}</td></tr>
                    <tr><td>{t("A − BK is Schur", "A − BK가 Schur")}</td><td>{t("A − AKC is Schur", "A − AKC가 Schur")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The convergence theorem of LQR transfers as well. If (A, C) is detectable, V ≻ 0 and (A, G) with W = GG<sup>⊤</sup> is stabilizable, then the covariance converges to the same matrix from every <M x="P_0^- \succeq 0"/>, and the error dynamics are stable. The condition on G is important in practice. With W = 0 the model is
                assumed to be perfect. The gain for a constant state then tends to zero, and the effect of every unmodeled disturbance accumulates.
            </p>} ko={<p>
                LQR의 수렴 정리도 그대로 옮겨진다. (A, C)가 detectable이고 V ≻ 0이며 W = GG<sup>⊤</sup>인 (A, G)가 stabilizable이면, covariance는 모든 <M x="P_0^- \succeq 0"/>에서 같은 행렬로 수렴하고 오차 dynamics는 안정하다. G에 대한 조건은 실제로도 중요하다. W = 0이면 모델이 완벽하다고 가정하는 것이므로 상수인 상태에서는 K가 0으로 수렴하고,
                모델에 없는 disturbance의 영향이 계속 쌓인다.
            </p>}/>
            <T en={<p>
                With the stationary gain the filter is a <Link to={to("/algo/observers")}>Luenberger observer</Link> with L = AK. In continuous time the dual equation is <M x="AP + PA^\top - PC^\top V^{-1}CP + W = 0"/> with <M x="L = PC^\top V^{-1}"/>. For the scalar example of the observer page, a = 1, W = 3 and V = 1, it reads 2P − P² + 3 = 0. The positive solution is P = 3 with L = 3, the
                minimum found there. Table 2 compares both designs for the cart-pole.
            </p>} ko={<p>
                Stationary gain을 쓰면 filter는 L = AK인 <Link to={to("/algo/observers")}>Luenberger observer</Link>이다. Continuous time에서 dual 방정식은 <M x="AP + PA^\top - PC^\top V^{-1}CP + W = 0"/>이고 <M x="L = PC^\top V^{-1}"/>이다. Observer 페이지의 scalar 예제 a = 1, W = 3, V = 1에서는 2P − P² + 3 = 0이다. 양수 해는 P = 3, L = 3이며 그 페이지에서
                구한 최솟값과 같다. 표 2는 cart-pole에서 두 설계를 비교한 것이다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Stationary standard deviation of the predicted state, computed from the linearized cart-pole. Period 0.02 s, p and θ measured with 2 mm and 0.005 rad, disturbances of 0.01 m/s and 0.02 rad/s per period. The observers have all poles at −α.",
                    "표 2. 선형화한 cart-pole에서 계산한 예측 상태의 stationary 표준편차. 주기 0.02 s, p와 θ를 2 mm와 0.005 rad의 표준편차로 측정, disturbance는 주기마다 0.01 m/s와 0.02 rad/s. Observer의 pole은 모두 −α에 있다.")}</caption>
                <thead><tr><th/><th>p (mm)</th><th>θ (mrad)</th><th><M x="\dot p"/> (mm/s)</th><th><M x="\dot\theta"/> (mrad/s)</th></tr></thead>
                <tbody>
                    <tr><th>Kalman filter</th><td>1.51</td><td>3.62</td><td>23.5</td><td>50.8</td></tr>
                    <tr><th>observer, α = 3</th><td>7.25</td><td>14.67</td><td>46.8</td><td>96.6</td></tr>
                    <tr><th>observer, α = 10</th><td>1.72</td><td>3.87</td><td>27.4</td><td>56.4</td></tr>
                    <tr><th>observer, α = 20</th><td>1.63</td><td>4.04</td><td>24.0</td><td>53.1</td></tr>
                </tbody>
            </table>
            <T en={<p>
                No observer is better in any component, as the inequality for P(K) requires. The advantage is small for well-chosen poles and large for a poor choice. The filter needs no such choice, but it needs W and V.
            </p>} ko={<p>
                P(K)의 부등식대로 어떤 성분에서도 observer가 더 낫지 않다. Pole을 잘 고르면 차이가 작고 잘못 고르면 크다. Kalman filter에서는 pole을 고를 필요가 없지만 W와 V를 알아야 한다.
            </p>}/>

            <h2>Extended Kalman filter</h2>
            <T en={<p>
                For nonlinear dynamics <M x="x_{k+1} = f(x_k, u_k) + w_k"/> and <M x="y_k = h(x_k) + v_k"/> the distribution does not remain Gaussian. The extended Kalman filter (EKF) keeps a mean and a covariance and replaces both functions by their first-order expansions around the current estimate:
            </p>} ko={<p>
                Dynamics가 비선형이어서 <M x="x_{k+1} = f(x_k, u_k) + w_k"/>, <M x="y_k = h(x_k) + v_k"/>이면 분포가 Gaussian으로 유지되지 않는다. Extended Kalman filter(EKF)는 평균과 covariance만 저장하고, 두 함수를 현재 추정값 주위의 1차 전개로 바꾼다.
            </p>}/>
            <Equation x="\begin{gathered} \hat x_{k+1}^- = f(\hat x_k, u_k), \quad P_{k+1}^- = A_k P_k A_k^\top + W, \quad \nu_k = y_k - h(\hat x_k^-), \\ A_k = \frac{\partial f}{\partial x}(\hat x_k, u_k), \qquad C_k = \frac{\partial h}{\partial x}(\hat x_k^-) \end{gathered}" terms={[
                ["f, h", t("new term: nonlinear dynamics over one period and measurement function", "새로 추가된 항. 한 주기 동안의 비선형 dynamics와 measurement function")], ["A_k, C_k", t("new term: Jacobians at the current estimate, used in place of A and C in the gain and the covariance", "새로 추가된 항. 현재 추정값에서의 Jacobian. gain과 covariance의 식에서 A와 C 대신 쓴다")],
                ["\\hat x_k^-, \\hat x_k", t("estimate before and after the measurement yₖ", "측정값 yₖ를 쓰기 전과 쓴 뒤의 추정값")], ["P_k", t("covariance computed from the linearization", "linearization으로 계산한 covariance")], ["\\nu_k", t("innovation", "innovation")], ["W, u_k", t("covariance of the process noise and input", "process noise의 covariance와 입력")],
            ]}/>
            <T en={<p>
                The mean is propagated through the nonlinear functions, and only the covariance uses the Jacobians. The update equals one <Link to={to("/algo/nonlinear-least-squares")}>Gauss-Newton step</Link> from the predicted state. Three properties of the linear filter are lost. The matrix P is an approximation and not the covariance of the error. The gain depends on the estimate, so it cannot be computed in advance. The optimality and the stability
                theorem do not apply. Conditions under which the error of the discrete-time filter stays bounded are studied by Reif et al. (1999).
            </p>} ko={<p>
                평균은 비선형 함수로 계산하고 covariance에만 Jacobian을 쓴다. Update는 예측한 상태에서 시작한 <Link to={to("/algo/nonlinear-least-squares")}>Gauss-Newton step</Link> 한 번과 같다. 선형 filter의 세 성질은 성립하지 않는다. P는 근사값이며 실제 오차의 covariance가 아니다. Gain이 추정값에 의존하므로 미리 계산할 수 없다. Optimality와 안정성 정리도 적용되지 않는다. Discrete-time EKF의 오차가 유계로 유지되는 조건은
                Reif et al.(1999)이 연구하였다.
            </p>}/>
            <T en={<p>
                In the least-squares view the update of the EKF is one Gauss-Newton step, started at <M x="\hat x_k^-"/>, for the cost <M x="\lVert x - \hat x_k^- \rVert^2_{(P_k^-)^{-1}} + \lVert y_k - h(x) \rVert^2_{V^{-1}}"/>. Repeating the step with C evaluated at the new point gives the iterated filter, which Bell and Cathey (1993) identify as the Gauss-Newton method. It helps
                if h is strongly nonlinear. In the example below h is linear, so repetition changes nothing.
            </p>} ko={<p>
                Least squares로 보면 EKF의 update는 비용 <M x="\lVert x - \hat x_k^- \rVert^2_{(P_k^-)^{-1}} + \lVert y_k - h(x) \rVert^2_{V^{-1}}"/>에 대해 <M x="\hat x_k^-"/>에서 시작한 Gauss-Newton step 한 번이다. 새 지점에서 C를 다시 계산하며 이 step을 반복하면 iterated filter가 되며, Bell and Cathey(1993)는 이것이 Gauss-Newton method임을
                보였다. h의 비선형성이 클 때 도움이 된다. 아래 예제에서는 h가 선형이므로 반복해도 결과가 같다.
            </p>}/>

            <Algorithm code={`def extended_kalman_filter(f, h, W, V, x_hat, P):
    for each measurement y:
        C ← ∂h/∂x at x_hat
        S ← C P Cᵀ + V;   K ← P Cᵀ S⁻¹
        ν ← y − h(x_hat)                        # 1
        x_hat ← x_hat + K ν
        P ← (I − K C) P (I − K C)ᵀ + K V Kᵀ     # 2
        A ← ∂f/∂x at (x_hat, u)                 # 3
        x_hat ← f(x_hat, u);   P ← A P Aᵀ + W   # 4`} steps={[
                {en: "If a component of y is an angle, the difference is wrapped to (−π, π].", ko: "y의 성분이 각도이면 차이를 (−π, π]로 옮긴다."},
                {en: "The Joseph form keeps P positive semidefinite.", ko: "Joseph form을 쓰면 P가 positive semidefinite로 유지된다."},
                {en: "The Jacobian is taken at the estimate after the update and before the prediction.", ko: "Jacobian은 update한 뒤, prediction하기 전의 추정값에서 계산한다."},
                {en: "For the linear filter f and h are linear and the Jacobians are constant.", ko: "선형 filter에서는 f와 h가 선형이고 Jacobian이 상수이다."},
            ]}/>
            <T en={<p>
                For n states and q outputs one step costs O(n³ + q³). The Jacobian of the cart-pole is computed by central differences and needs 2(n + m) = 10 evaluations of the dynamics per step.
            </p>} ko={<p>
                상태가 n개, 출력이 q개이면 한 step의 계산량은 O(n³ + q³)이다. Cart-pole의 Jacobian은 central difference로 구하므로 step마다 dynamics를 2(n + m) = 10번 계산한다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><KalmanLab/></DemoBoundary>

            <h2>{t("Divergence of the Extended Filter", "Extended filter의 발산")}</h2>
            <T en={<p>
                In the demo the pole falls from 1.5 rad, the cart rolls freely, and only the cart position is measured. The linearized plant is observable from p, so the angle can be inferred from the reaction of the cart. Table 3 varies the error of the first estimate of the angle. The filter assumes the standard deviation <M x="\sigma_0"/> for this error.
            </p>} ko={<p>
                데모에서는 카트가 자유롭게 구르는 동안 막대가 1.5 rad에서 떨어지고, 카트의 위치만 측정한다. 선형화한 plant는 p만으로 observable이므로 카트의 반작용에서 각도를 추정할 수 있다. 표 3은 각도의 첫 추정값에 오차를 준 결과이다. Filter는 이 오차의 표준편차를 <M x="\sigma_0"/>으로 가정한다.
            </p>}/>
            <table>
                <caption><T en={<>Table 3. 20 noise seeds, 6 s, period 0.02 s, position noise 5 mm. Diverged: root mean square error of <M x="\hat\theta"/> above 0.3 rad in the last 2 s. The other columns are medians over the seeds for the last 2 s, σ for the final step.</>}
                    ko={<>표 3. Noise seed 20개, 6 s, 주기 0.02 s, 위치 noise 5 mm. 마지막 2 s의 <M x="\hat\theta"/> 오차 rms가 0.3 rad를 넘으면 발산으로 센다. 나머지 열은 마지막 2 s의 값에 대한 seed들의 중앙값이고, σ는 마지막 step의 값이다.</>}/></caption>
                <thead><tr><th>{t("first error (rad)", "첫 오차 (rad)")}</th><th>σ₀ (rad)</th><th>{t("diverged", "발산")}</th><th>{t("rms error (rad)", "오차 rms (rad)")}</th><th>{t("σ of the filter (rad)", "filter의 σ (rad)")}</th><th>{t("mean ν²/S", "ν²/S의 평균")}</th></tr></thead>
                <tbody>
                    <tr><th>0.4</th><td>0.1</td><td>0 / 20</td><td>0.045</td><td>0.044</td><td>1.02</td></tr>
                    <tr><th>0.8</th><td>0.1</td><td>0 / 20</td><td>0.051</td><td>0.044</td><td>1.05</td></tr>
                    <tr><th>1.0</th><td>0.1</td><td>18 / 20</td><td>1.342</td><td>0.035</td><td>12.0</td></tr>
                    <tr><th>1.2</th><td>0.1</td><td>20 / 20</td><td>1.144</td><td>0.037</td><td>8.8</td></tr>
                    <tr><th>1.0</th><td>1.0</td><td>7 / 20</td><td>0.094</td><td>0.038</td><td>1.16</td></tr>
                    <tr><th>1.2</th><td>1.0</td><td>15 / 20</td><td>1.172</td><td>0.037</td><td>8.9</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In the last rows the assumed <M x="\sigma_0"/> is of the size of the actual error, so the initial covariance is not at fault. The Jacobian is. At rest and without force the acceleration of the cart is proportional to −sin θ cos θ, apart from a positive denominator. It decreases with θ up to 0.74 rad, increases up to 2.40 rad and then decreases again. The true angle
                1.5 rad lies in the middle range. If the first estimate exceeds 2.40 rad, an error of 0.90 rad, the derivative at the estimate has the wrong sign, and the filter corrects the angle in the wrong direction. This agrees with the change between 0.8 and 1.0 rad in the table. The motion of the pole during the first steps shifts the boundary, so it is not sharp.
            </p>} ko={<p>
                마지막 두 행에서는 <M x="\sigma_0"/>이 실제 오차와 비슷하므로 초기 covariance는 원인이 아니다. 원인은 Jacobian이다. 정지 상태에서 힘이 없으면 카트의 가속도는 양수인 분모를 제외하고 −sin θ cos θ에 비례한다. 이 값은 0.74 rad까지 θ에 따라 감소하고, 2.40 rad까지 증가한 뒤 다시 감소한다. 실제 각도 1.5 rad는 가운데
                구간에 있다. 첫 추정값이 2.40 rad보다 크면, 즉 오차가 0.90 rad를 넘으면 추정값에서 계산한 도함수의 부호가 반대가 되어 filter가 각도를 반대 방향으로 보정한다. 이는 표에서 결과가 0.8 rad와 1.0 rad 사이에서 바뀌는 것과 맞는다. 처음 몇 step 동안 막대가 움직이므로 경계는 뚜렷하지 않다.
            </p>}/>
            <T en={<p>
                The covariance does not reveal the failure. In the row with 1.2 rad and <M x="\sigma_0 = 0.1"/> the error is 31 times the σ that the filter reports, because P is computed from the Jacobians and never compared with the data. The innovation reveals it. For a linear filter whose model and covariances are correct, <M x="\nu^\top S^{-1}\nu"/> has a chi-squared distribution with q degrees of freedom and the mean q. Its average over a window is
                about 1 in the converged runs and about 9 to 12 in the diverged ones, so a threshold on this average detects the divergence.
            </p>} ko={<p>
                Covariance를 보아서는 실패를 알 수 없다. 첫 오차가 1.2 rad이고 <M x="\sigma_0 = 0.1"/>인 행에서 실제 오차는 filter가 계산한 σ의 31배이다. P는 Jacobian으로만 계산되고 측정값과 비교되지 않기 때문이다. 실패는 innovation에 나타난다. 가정한 모델과 covariance가 실제와 같은 선형 filter에서 <M x="\nu^\top S^{-1}\nu"/>는 자유도가 q인 chi-squared distribution을 따르고
                평균이 q이다. 일정 구간의 평균은 수렴한 경우 약 1이고 발산한 경우 약 9에서 12이므로, 이 평균에 threshold를 두면 발산을 검출할 수 있다.
            </p>}/>
            <T en={<p>
                A larger W is the usual remedy when P is smaller than the actual error covariance, but it does not help here. With three times the assumed standard deviations of the process noise and <M x="\sigma_0 = 0.1"/>, 18 of 20 runs diverge at an error of 0.8 rad, where none did before. The larger gain follows the wrong Jacobian more strongly. Effective measures provide a better first estimate, for example by starting several filters at
                different angles and keeping the one with the smallest innovations, or by measuring the angle.
            </p>} ko={<p>
                P가 실제 오차의 covariance보다 작을 때는 흔히 W를 키우지만 여기서는 도움이 되지 않는다. Process noise의 표준편차를 세 배로 가정하고 <M x="\sigma_0 = 0.1"/>로 두면, 전에는 한 번도 발산하지 않던 0.8 rad의 오차에서 20번 중 18번 발산한다. Gain이 커지면 잘못된 Jacobian을 더 크게 따르기 때문이다. 효과가 있는 방법은 첫 추정값을 개선하는
                것이다. 여러 각도에서 filter를 시작하여 innovation이 가장 작은 것을 남기거나, 각도를 직접 측정한다.
            </p>}/>

            <h2>{t("Choice of the Covariances", "Covariance의 선택")}</h2>
            <T en={<p>
                V can be measured as the variance of a sensor at rest. W stands for all that the model omits, such as friction, unknown forces and discretization, and is mostly a design parameter. Scaling both matrices by the same factor does not change the gain, so only the ratio matters for the estimate, and the absolute size matters for P.
                The average of <M x="\nu^\top S^{-1}\nu"/> serves as a check. A value well above q shows that W or V is too small or that the model is wrong. A value well below q shows that they are too large.
            </p>} ko={<p>
                V는 정지한 상태에서 sensor 값의 variance를 재어 정할 수 있다. W는 마찰, 모델에 없는 힘, 이산화 오차처럼 모델에서 빠진 모든 것을 나타내며, 대개 설계 변수로 다룬다. 두 행렬에 같은 배수를 곱해도 gain은 변하지 않는다. 따라서 추정값에는 둘의 비율만 영향을 주고, 절대적인 크기는 P에 영향을 준다.
                <M x="\nu^\top S^{-1}\nu"/>의 평균으로 이 선택을 확인할 수 있다. q보다 훨씬 크면 W나 V가 너무 작거나 모델이 틀린 것이고, q보다 훨씬 작으면 둘이 너무 큰 것이다.
            </p>}/>

            <h2>{t("Limitations and Related Methods", "한계와 관련 방법")}</h2>
            <T en={<p>
                The plant matrices are assumed to be known. If they are not, they are estimated from data first, as described on the page on <Link to={to("/algo/system-identification")}>system identification</Link>. The derivation also assumes white noise. An offset of a sensor or a constant force is not white and biases the estimate. It has to be added to the state, as described for observers. A Gaussian has one maximum, so the filter cannot represent two separate hypotheses, such as the two rooms of a building that look alike. In robot localization, this case is
                treated by the filters of the <a href={`${SLAM}/section/filtering`} target="_blank" rel="noopener noreferrer">filtering section of the SLAM site</a>, which represent the distribution by a histogram or by particles. The <a href={`${SLAM}/algo/ekf_slam`} target="_blank" rel="noopener noreferrer">EKF-SLAM page</a> applies the
                filter of this page to a state that contains the robot pose and the landmarks.
            </p>} ko={<p>
                Plant의 행렬은 안다고 가정했다. 모르는 경우에는 먼저 <Link to={to("/algo/system-identification")}>system identification</Link>으로 추정해야 한다. 이 유도는 또한 white noise를 가정한다. Sensor의 offset이나 상수 힘은 white noise가 아니므로 추정값에 bias를 만든다. 이때는 observer에서 설명한 것처럼 이를 상태에 추가해야 한다. Gaussian은 최댓값이 하나이므로, 서로 비슷하게 생긴 두 방처럼 떨어져 있는 두 가설을 나타낼 수 없다. 로봇의 localization에서 이 경우는{" "}
                <a href={`${SLAM}/section/filtering`} target="_blank" rel="noopener noreferrer">SLAM 사이트의 filtering 대분류</a>에 있는 filter가 다루며, 분포를 histogram이나 particle로 나타낸다. <a href={`${SLAM}/algo/ekf_slam`} target="_blank" rel="noopener noreferrer">EKF-SLAM 페이지</a>는 로봇의 pose와 landmark를 모두 상태로 두고 이 페이지의
                filter를 적용한다.
            </p>}/>
            <T en={<p>
                The estimate <M x="\hat x"/> can be used in a state feedback. By the separation principle the nominal loop is stable if both parts are, but its margins have to be checked, as the page on <Link to={to("/algo/observers")}>observers</Link> shows. The page on <Link to={to("/algo/lqg")}>LQG control</Link> treats the combination with LQR.
            </p>} ko={<p>
                추정값 <M x="\hat x"/>을 state feedback에 쓸 수 있다. Separation principle에 따라 두 부분이 각각 안정하면 모델이 정확할 때 전체도 안정하다. 그러나 <Link to={to("/algo/observers")}>observer</Link> 페이지에서 보인 것처럼 margin은 따로 확인해야 한다. LQR과 함께 쓰는 경우는 <Link to={to("/algo/lqg")}>LQG control</Link> 페이지에서 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/kalman.py", code: python}, {path: "document/src/engine/kalman.ts", code: typescript}]}/>
            <References works={["filtering", "anderson", "bell", "reif", "murray"]}/>
        </>
    )
}

export default KalmanFilter
