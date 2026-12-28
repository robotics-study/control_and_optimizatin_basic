import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import IdentifyLab from "../views/IdentifyLab"
import python from "../../../python/copt/control/sysid.py?raw"
import typescript from "../engine/sysid.ts?raw"

const SystemIdentification = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                The controllers and filters of the preceding pages assume that the matrices of the plant are known. System identification estimates them from recorded inputs and outputs. This page derives the estimate for ARX models by least squares and places it within the prediction error method. It then answers two questions about the data: which
                inputs determine the model, and what measurement noise does to the estimate. The last part treats robots, whose equations of motion are linear in the masses although they are nonlinear in the state.
            </p>} ko={<p>
                앞의 페이지에서 다룬 제어기와 filter는 plant의 행렬을 안다고 가정한다. System identification은 기록한 입력과 출력에서 이 행렬을 추정한다. 이 페이지에서는 ARX 모델의 추정값을 least squares로 유도하고, 이를 prediction error method의 한 경우로 설명한다. 이어서 어떤 입력을 써야 모델이 결정되는지, measurement noise가 추정값에 어떤
                영향을 주는지 분석한다. 마지막으로 로봇을 다룬다. 로봇의 운동방정식은 상태에 대해 비선형이지만 질량 parameter에 대해서는 선형이다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <T en={<p>
                Given are an input sequence <M x="u_0, \dots, u_{N-1}"/>, which the experimenter may choose, and the measured outputs <M x="y_0, \dots, y_N"/>. Sought are the parameters θ of a model that predicts the next output from the past data. An <b>ARX</b> model (autoregressive with exogenous input) is a linear difference equation with an
                error term:
            </p>} ko={<p>
                실험자가 정할 수 있는 입력 <M x="u_0, \dots, u_{N-1}"/>과 측정한 출력 <M x="y_0, \dots, y_N"/>이 주어진다. 과거의 자료로 다음 출력을 예측하는 모델의 parameter θ를 구한다. <b>ARX</b> 모델(autoregressive with exogenous input)은 오차항이 있는 선형 차분방정식이다.
            </p>}/>
            <Equation x="\begin{gathered} y_{k+1} = a_1 y_k + \dots + a_{n_a} y_{k-n_a+1} + b_1 u_k + \dots + b_{n_b} u_{k-n_b+1} + e_{k+1} \\ = \varphi_k^\top \theta + e_{k+1} \end{gathered}" terms={[
                ["y_k, u_k", t("output and input at sample k", "sample k의 출력과 입력")], ["a_i, b_i", t("new term: coefficients of the model", "새로 추가된 항. 모델의 계수")], ["n_a, n_b", t("new term: numbers of past outputs and inputs, the orders of the model", "새로 추가된 항. 사용하는 과거 출력과 입력의 수. 모델의 차수이다")],
                ["e_{k+1}", t("new term: equation error, the part of the output that the past does not explain", "새로 추가된 항. equation error. 과거의 자료로 설명되지 않는 부분이다")], ["\\varphi_k", t("new term: regressor (yₖ, …, uₖ, …), known at sample k", "새로 추가된 항. regressor (yₖ, …, uₖ, …). sample k에서 아는 값이다")],
                ["\\theta", t("new term: parameter vector (a₁, …, b₁, …)", "새로 추가된 항. parameter 벡터 (a₁, …, b₁, …)")],
            ]}/>

            <h2>{t("Estimation of an ARX Model", "ARX 모델의 추정")}</h2>
            <T en={<p>
                The model is linear in θ. The sum of squared errors is minimized by the <Link to={to("/algo/least-squares")}>least-squares</Link> solution for the matrix Φ with the rows <M x="\varphi_k^\top"/> and the vector Y of the next outputs:
            </p>} ko={<p>
                모델은 θ에 대해 선형이다. 행이 <M x="\varphi_k^\top"/>인 행렬 Φ와 다음 출력을 모은 벡터 Y에 대한 <Link to={to("/algo/least-squares")}>least-squares</Link> 해가 오차의 제곱합을 최소로 한다.
            </p>}/>
            <Equation x="\hat\theta = \arg\min_\theta \sum_k \big( y_{k+1} - \varphi_k^\top\theta \big)^2 = \Big( \sum_k \varphi_k\varphi_k^\top \Big)^{-1} \sum_k \varphi_k\, y_{k+1} = (\Phi^\top\Phi)^{-1}\Phi^\top Y" terms={[
                ["\\hat\\theta", t("estimate", "추정값")], ["\\varphi_k, y_{k+1}", t("regressor and next output", "regressor와 다음 출력")], ["\\Phi, Y", t("new term: matrix of the regressors and vector of the next outputs", "새로 추가된 항. regressor의 행렬과 다음 출력의 벡터")],
            ]}/>
            <T en={<p>
                The minimizer is unique if and only if the columns of Φ are linearly independent. With several outputs, every output has its own θ and the same Φ.
            </p>} ko={<p>
                Minimizer가 유일할 필요충분조건은 Φ의 열이 linearly independent인 것이다. 출력이 여러 개이면 Φ는 같고 θ만 출력마다 따로 구한다.
            </p>}/>
            <Example title={t("three samples", "sample 세 개")}>
                <T en={<ol>
                    <li>Let <M x="n_a = n_b = 1"/>, u = (1, 1, −1) and y = (0, 1, 1.5, −0.25). The rows of Φ are (0, 1), (1, 1), (1.5, −1), and Y = (1, 1.5, −0.25).</li>
                    <li>Φ<sup>⊤</sup>Φ = [3.25 −0.5; −0.5 3] and Φ<sup>⊤</sup>Y = (1.125, 2.75). The determinant is 9.5.</li>
                    <li>a = (3 · 1.125 + 0.5 · 2.75)/9.5 = 0.5 and b = (0.5 · 1.125 + 3.25 · 2.75)/9.5 = 1. The data satisfy <M x="y_{k+1} = 0.5y_k + u_k"/> exactly.</li>
                    <li>If the plant instead rests at y = 2 under the constant input u = 1, every row is (2, 1). Φ has rank 1, and all pairs with 2a + b = 2 fit the data. Without a change of the input only the static gain b/(1 − a) = 2 can be found.</li>
                </ol>} ko={<ol>
                    <li><M x="n_a = n_b = 1"/>, u = (1, 1, −1), y = (0, 1, 1.5, −0.25)라고 하자. Φ의 행은 (0, 1), (1, 1), (1.5, −1)이고 Y = (1, 1.5, −0.25)이다.</li>
                    <li>Φ<sup>⊤</sup>Φ = [3.25 −0.5; −0.5 3], Φ<sup>⊤</sup>Y = (1.125, 2.75)이고 determinant는 9.5이다.</li>
                    <li>a = (3 · 1.125 + 0.5 · 2.75)/9.5 = 0.5, b = (0.5 · 1.125 + 3.25 · 2.75)/9.5 = 1이다. 자료는 <M x="y_{k+1} = 0.5y_k + u_k"/>를 정확히 만족한다.</li>
                    <li>Plant가 일정한 입력 u = 1에서 y = 2에 머물러 있으면 모든 행이 (2, 1)이다. Φ의 rank가 1이므로 2a + b = 2인 모든 쌍이 자료에 맞는다. 입력이 변하지 않으면 static gain b/(1 − a) = 2만 알 수 있다.</li>
                </ol>}/>
            </Example>

            <h2>Prediction error method</h2>
            <T en={<p>
                ARX is one way to describe how the error enters. A general linear model separates the plant from the noise. With the shift operator q, <M x="q^{-1}y_k = y_{k-1}"/>, it is written as
            </p>} ko={<p>
                ARX는 오차가 들어오는 방식을 정하는 여러 방법 가운데 하나이다. 일반적인 선형 모델에서는 plant와 noise를 나누어 나타낸다. Shift operator q를 <M x="q^{-1}y_k = y_{k-1}"/>로 정의하면 다음과 같이 쓸 수 있다.
            </p>}/>
            <Equation x="y_k = G(q, \theta)\, u_k + H(q, \theta)\, e_k" terms={[
                ["G", t("new term: transfer function of the plant, with at least one sample of delay", "새로 추가된 항. plant의 transfer function. 적어도 한 sample의 delay가 있다")], ["H", t("new term: transfer function of the noise, H = 1 + h₁q⁻¹ + …, with a stable inverse", "새로 추가된 항. noise의 transfer function. H = 1 + h₁q⁻¹ + …이고 역이 안정하다")],
                ["e_k", t("white noise with variance s²", "variance가 s²인 white noise")], ["q", t("new term: shift operator", "새로 추가된 항. shift operator")], ["\\theta", t("parameters of G and H", "G와 H의 parameter")],
            ]}/>
            <T en={<p>
                The best prediction of <M x="y_k"/> uses that all earlier errors can be computed from the data by <M x="e = H^{-1}(y - Gu)"/>. Write <M x="y_k = Gu_k + (H - 1)e_k + e_k"/>. The first two terms contain only values up to sample k − 1, because H − 1 starts with <M x="q^{-1}"/>. The last term has the conditional mean zero. Inserting{" "}
                <M x="(H - 1)e = (H - 1)H^{-1}(y - Gu) = (1 - H^{-1})(y - Gu)"/> gives
            </p>} ko={<p>
                <M x="y_k"/>를 가장 잘 예측하려면 과거의 모든 오차를 <M x="e = H^{-1}(y - Gu)"/>로 자료에서 계산할 수 있다는 점을 이용한다. <M x="y_k = Gu_k + (H - 1)e_k + e_k"/>로 쓰면, H − 1은 <M x="q^{-1}"/>의 항에서 시작하므로 앞의 두 항에는 sample k − 1까지의 값만 들어 있다. 마지막 항의 conditional mean은 0이다.{" "}
                <M x="(H - 1)e = (H - 1)H^{-1}(y - Gu) = (1 - H^{-1})(y - Gu)"/>를 넣으면 다음을 얻는다.
            </p>}/>
            <Equation x="\hat y_k(\theta) = H^{-1}G\, u_k + (1 - H^{-1})\, y_k, \qquad \hat\theta = \arg\min_\theta \sum_k \big( y_k - \hat y_k(\theta) \big)^2" terms={[
                ["\\hat y_k(\\theta)", t("new term: one-step prediction of yₖ from the data up to sample k − 1", "새로 추가된 항. sample k − 1까지의 자료로 구한 yₖ의 one-step prediction")], ["G, H", t("transfer functions of plant and noise", "plant와 noise의 transfer function")], ["y_k, u_k", t("measured output and input", "측정한 출력과 입력")], ["\\hat\\theta", t("estimate of the prediction error method", "prediction error method의 추정값")],
            ]}/>
            <T en={<p>
                This is the prediction error method. If e is Gaussian, the density of the data is the product of the densities of the prediction errors, so <M x="\hat\theta"/> is also the maximum-likelihood estimate. Table 1 lists three choices, with polynomials A = 1 − a₁q⁻¹ − …, B = b₁q⁻¹ + … and C = 1 + c₁q⁻¹ + …
            </p>} ko={<p>
                이것이 prediction error method이다. e가 Gaussian이면 자료의 density는 prediction error의 density를 모두 곱한 것이므로, <M x="\hat\theta"/>는 maximum-likelihood estimate이기도 하다. 표 1은 polynomial A = 1 − a₁q⁻¹ − …, B = b₁q⁻¹ + …, C = 1 + c₁q⁻¹ + …로 나타낸 세 가지 모델이다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Model structures", "표 1. 모델 구조")}</caption>
                <thead><tr><th>{t("model", "모델")}</th><th>G</th><th>H</th><th>{t("prediction", "예측")}</th><th>{t("minimization", "최소화")}</th></tr></thead>
                <tbody>
                    <tr><th>ARX</th><td>B/A</td><td>1/A</td><td>(1 − A) y + B u</td><td>{t("linear least squares", "linear least squares")}</td></tr>
                    <tr><th>ARMAX</th><td>B/A</td><td>C/A</td><td>{t("depends on past predictions", "과거의 예측에 의존")}</td><td>{t("nonlinear", "비선형")}</td></tr>
                    <tr><th>output error</th><td>B/A</td><td>1</td><td><M x="(B/A)\,u"/></td><td>{t("nonlinear", "비선형")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Only ARX leads to a linear problem, because its prediction uses measured values and is a linear function of θ. The output error model describes noise that is added by the sensor and does not act on the plant. Its prediction is a simulation from the inputs alone. The minimization is a <Link to={to("/algo/nonlinear-least-squares")}>nonlinear least-squares problem</Link>, which requires an iterative method and a start value,
                for which the ARX estimate is commonly used.
            </p>} ko={<p>
                선형 문제가 되는 것은 ARX뿐이다. ARX의 예측은 측정한 값을 쓰며 θ의 선형 함수이기 때문이다. Output error 모델은 sensor에서 더해지고 plant에는 작용하지 않는 noise를 나타낸다. 이때 예측은 입력만으로 계산한 simulation이다. 이는 <Link to={to("/algo/nonlinear-least-squares")}>nonlinear least-squares problem</Link>이므로 iterative method와 시작값이 필요하며, 시작값으로 흔히 ARX 추정값을 쓴다.
            </p>}/>

            <h2>{t("Consistency", "Consistency")}</h2>
            <Theorem title={t("consistency of the ARX estimate", "ARX 추정값의 consistency")}>
                <T en={<p>
                    Let the data satisfy <M x="y_{k+1} = \varphi_k^\top\theta_\circ + e_{k+1}"/>, where <M x="e_{k+1}"/> has zero mean and variance s² and is independent of all data up to sample k. Let the regressors have bounded second moments and let <M x="\frac1N\sum_k \varphi_k\varphi_k^\top"/> converge to a matrix Γ ≻ 0. Then{" "}
                    <M x="\hat\theta \to \theta_\circ"/> in probability for N → ∞.
                </p>} ko={<p>
                    자료가 <M x="y_{k+1} = \varphi_k^\top\theta_\circ + e_{k+1}"/>를 만족하고, <M x="e_{k+1}"/>은 평균이 0, variance가 s²이며 sample k까지의 모든 자료와 독립이라고 하자. Regressor의 second moment가 유계이고 <M x="\frac1N\sum_k \varphi_k\varphi_k^\top"/>가 행렬 Γ ≻ 0으로 수렴하면, N → ∞일 때{" "}
                    <M x="\hat\theta"/>는 <M x="\theta_\circ"/>로 확률수렴한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    Insert the model in the estimate: <M x="\hat\theta - \theta_\circ = \big(\tfrac1N\sum\varphi_k\varphi_k^\top\big)^{-1}\,\tfrac1N\sum\varphi_ke_{k+1}"/>. The first factor tends to <M x="\Gamma^{-1}"/>. In the mean square of the second factor the products with j &lt; k vanish, because <M x="e_{k+1}"/> is independent of{" "}
                    <M x="\varphi_k, \varphi_j, e_{j+1}"/> and has zero mean. What remains is <M x="\tfrac{s^2}{N^2}\sum_k\mathbb{E}\lVert\varphi_k\rVert^2"/>, which tends to zero like 1/N. ∎
                </p>} ko={<p>
                    모델을 추정식에 넣으면 <M x="\hat\theta - \theta_\circ = \big(\tfrac1N\sum\varphi_k\varphi_k^\top\big)^{-1}\,\tfrac1N\sum\varphi_ke_{k+1}"/>이다. 첫째 인수는 <M x="\Gamma^{-1}"/>로 수렴한다. 둘째 인수의 제곱평균에서 j &lt; k인 곱은 0이다. <M x="e_{k+1}"/>이 <M x="\varphi_k, \varphi_j, e_{j+1}"/>과 독립이고 평균이 0이기
                    때문이다. 남는 항은 <M x="\tfrac{s^2}{N^2}\sum_k\mathbb{E}\lVert\varphi_k\rVert^2"/>이고 1/N의 속도로 0에 수렴한다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The input may depend on past outputs, so the theorem also covers data recorded under feedback. Two conditions can fail in practice. The error may be correlated with the regressor, which causes a bias, and Γ may be singular, which leaves θ undetermined. The next two sections treat them.
            </p>} ko={<p>
                입력은 과거의 출력에 의존해도 되므로, 이 정리는 feedback 상태에서 기록한 자료에도 적용된다. 실제로는 두 가지 조건이 성립하지 않을 수 있다. 오차가 regressor와 상관이 있으면 bias가 생기고, Γ가 singular이면 θ가 정해지지 않는다. 이어지는 두 절에서 각각을 다룬다.
            </p>}/>

            <h2>{t("Bias from Noisy Regressors", "Regressor의 noise로 생기는 bias")}</h2>
            <T en={<p>
                Suppose the plant follows <M x="x_{k+1} = \bar\varphi_k^\top\theta_\circ"/> exactly, but the sensor returns <M x="y_k = x_k + v_k"/> with white noise v. The regressor then contains the noise as well, <M x="\varphi_k = \bar\varphi_k + \nu_k"/>, and the sums of the estimate tend to
            </p>} ko={<p>
                Plant는 <M x="x_{k+1} = \bar\varphi_k^\top\theta_\circ"/>를 정확히 따르지만 sensor의 값은 white noise v가 더해진 <M x="y_k = x_k + v_k"/>라고 하자. 이때는 regressor에도 noise가 들어가 <M x="\varphi_k = \bar\varphi_k + \nu_k"/>가 되고, 추정식의 합은 다음으로 수렴한다.
            </p>}/>
            <Equation x="\hat\theta \; \to \; (\bar\Gamma + \Gamma_\nu)^{-1}\,\bar\Gamma\,\theta_\circ = \theta_\circ - (\bar\Gamma + \Gamma_\nu)^{-1}\,\Gamma_\nu\,\theta_\circ" terms={[
                ["\\bar\\Gamma", <T en={<><b>new term:</b> limit of the mean of <M x="\bar\varphi\bar\varphi^\top"/> for the noise-free regressor</>} ko={<><b>새로 추가된 항.</b> noise가 없는 regressor에서 <M x="\bar\varphi\bar\varphi^\top"/>의 평균이 수렴하는 값</>}/>], ["\\Gamma_\\nu", t("new term: covariance of the noise in the regressor", "새로 추가된 항. regressor에 들어 있는 noise의 covariance")], ["\\theta_\\circ", t("true parameters", "실제 parameter")], ["\\hat\\theta", t("ARX estimate", "ARX 추정값")],
            ]}/>
            <T en={<p>
                Here the input is assumed to be independent of the noise, and <M x="v_{k+1}"/> is independent of <M x="\nu_k"/>. The second term is a bias. It does not decrease with the number of samples but with the ratio of signal to noise.
            </p>} ko={<p>
                여기서는 입력이 noise와 독립이라고 가정했으며, <M x="v_{k+1}"/>은 <M x="\nu_k"/>와 독립이다. 둘째 항이 bias이다. Sample 수를 늘려도 줄지 않고, 신호가 noise에 비해 커야 줄어든다.
            </p>}/>
            <Example title={t("first-order plant", "1차 plant")}>
                <T en={<ol>
                    <li>Let <M x="x_{k+1} = 0.9x_k + 0.5u_k"/> with white input of variance 1. The variance of x satisfies <M x="\sigma_x^2 = 0.81\sigma_x^2 + 0.25"/>, so <M x="\sigma_x^2 = 0.25/0.19 = 1.316"/>.</li>
                    <li><M x="x_k"/> and <M x="u_k"/> are independent, so the matrices are <M x="\bar\Gamma = \operatorname{diag}(1.316, 1)"/> and <M x="\Gamma_\nu = \operatorname{diag}(\sigma_v^2, 0)"/>.</li>
                    <li>The estimate of a tends to <M x="0.9\,\sigma_x^2/(\sigma_x^2 + \sigma_v^2)"/>. For <M x="\sigma_v = 0.5"/> this is 0.756. The estimate of b tends to 0.5.</li>
                    <li>The model decays too quickly. Its time constant −1/ln a is 3.6 samples instead of 9.5.</li>
                </ol>} ko={<ol>
                    <li>입력이 variance 1인 white noise이고 <M x="x_{k+1} = 0.9x_k + 0.5u_k"/>라고 하자. x의 variance는 <M x="\sigma_x^2 = 0.81\sigma_x^2 + 0.25"/>를 만족하므로 <M x="\sigma_x^2 = 0.25/0.19 = 1.316"/>이다.</li>
                    <li><M x="x_k"/>와 <M x="u_k"/>는 독립이므로 <M x="\bar\Gamma = \operatorname{diag}(1.316, 1)"/>, <M x="\Gamma_\nu = \operatorname{diag}(\sigma_v^2, 0)"/>이다.</li>
                    <li>a의 추정값은 <M x="0.9\,\sigma_x^2/(\sigma_x^2 + \sigma_v^2)"/>로 수렴하며, <M x="\sigma_v = 0.5"/>이면 0.756이다. b의 추정값은 0.5로 수렴한다.</li>
                    <li>추정한 모델은 실제보다 빨리 감쇠한다. Time constant −1/ln a가 9.5 sample이 아니라 3.6 sample이다.</li>
                </ol>}/>
            </Example>
            <table>
                <caption>{t("Table 2. Estimates of (a, b) = (0.9, 0.5), mean ± standard deviation over 20 noise seeds. White input with variance 1, noise with standard deviation 0.5.", "표 2. (a, b) = (0.9, 0.5)의 추정값. Noise seed 20개의 평균 ± 표준편차. 입력은 variance 1인 white noise이고 noise의 표준편차는 0.5이다.")}</caption>
                <thead><tr><th>{t("noise", "noise")}</th><th>{t("samples", "sample 수")}</th><th>{t("method", "방법")}</th><th>a</th><th>b</th></tr></thead>
                <tbody>
                    <tr><th>{t("equation error", "equation error")}</th><td>100</td><td>ARX</td><td>0.883 ± 0.035</td><td>0.500 ± 0.033</td></tr>
                    <tr><th/><td>5000</td><td>ARX</td><td>0.900 ± 0.004</td><td>0.500 ± 0.009</td></tr>
                    <tr><th>{t("sensor noise", "sensor의 noise")}</th><td>100</td><td>ARX</td><td>0.734 ± 0.050</td><td>0.492 ± 0.049</td></tr>
                    <tr><th/><td>5000</td><td>ARX</td><td>0.755 ± 0.009</td><td>0.500 ± 0.008</td></tr>
                    <tr><th/><td>1000</td><td>output error</td><td>0.901 ± 0.003</td><td>0.499 ± 0.009</td></tr>
                </tbody>
            </table>
            <T en={<p>
                With sensor noise more samples make the ARX estimate more precise but not more accurate. It settles at the computed value 0.756. The output error model describes this noise correctly, and its estimate has no visible bias.
            </p>} ko={<p>
                Sensor에 noise가 있을 때 sample 수를 늘리면 ARX 추정값의 산포는 줄지만 정확해지지는 않으며, 계산한 값 0.756에 머문다. Output error 모델은 이 noise를 올바르게 나타내므로 추정값에 뚜렷한 bias가 없다.
            </p>}/>

            <h2>Persistent excitation</h2>
            <Definition title={t("persistent excitation", "persistent excitation")}>
                <T en={<p>
                    The sequence <M x="u_0, \dots, u_{N-1}"/> is persistently exciting of order L if the matrix with the rows <M x="(u_k, u_{k+1}, \dots, u_{k+L-1})"/>, k = 0, …, N − L, has rank L (Willems et al., 2005).
                </p>} ko={<p>
                    행이 <M x="(u_k, u_{k+1}, \dots, u_{k+L-1})"/>, k = 0, …, N − L인 행렬의 rank가 L이면 수열 <M x="u_0, \dots, u_{N-1}"/>은 persistently exciting of order L이라고 한다(Willems et al., 2005).
                </p>}/>
            </Definition>
            <T en={<p>
                In other words, the input satisfies no linear difference equation with L terms. A constant input satisfies <M x="u_{k+1} - u_k = 0"/> and has order 1. A sinusoid with the frequency ω per sample satisfies <M x="u_{k+2} - 2\cos\omega\,u_{k+1} + u_k = 0"/> and has order 2. A sum of m sinusoids with different frequencies in (0, π) satisfies the
                product of m such equations and, for sufficiently many samples, has order 2m. White noise has every order up to about N/2.
            </p>} ko={<p>
                즉 입력이 항이 L개인 어떤 선형 차분방정식도 만족하지 않는다는 뜻이다. 상수 입력은 <M x="u_{k+1} - u_k = 0"/>을 만족하므로 차수가 1이다. Sample당 주파수가 ω인 sinusoid는 <M x="u_{k+2} - 2\cos\omega\,u_{k+1} + u_k = 0"/>을 만족하므로 차수가 2이다. (0, π) 안의 서로 다른 주파수를 갖는 sinusoid m개의 합은 이런 식 m개를 곱한
                방정식을 만족하고, sample이 충분하면 차수가 2m이다. White noise는 약 N/2까지의 모든 차수를 갖는다.
            </p>}/>
            <Theorem title={t("excitation of the state", "상태의 excitation")}>
                <T en={<p>
                    Let <M x="x_{k+1} = Ax_k + Bu_k"/> have n states and one input, and let (A, B) be controllable. If <M x="u_0, \dots, u_{N-1}"/> is persistently exciting of order n + 1, the matrix with the rows <M x="(x_k^\top, u_k)"/>, k = 0, …, N − 1, has rank n + 1 for every initial state.
                </p>} ko={<p>
                    <M x="x_{k+1} = Ax_k + Bu_k"/>의 상태가 n개, 입력이 하나이고 (A, B)가 controllable이라고 하자. <M x="u_0, \dots, u_{N-1}"/>이 persistently exciting of order n + 1이면, 행이 <M x="(x_k^\top, u_k)"/>, k = 0, …, N − 1인 행렬의 rank는 모든 초기 상태에서 n + 1이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        Suppose <M x="\alpha^\top x_k + \beta u_k = 0"/> for all k. Let <M x="\sum_{i=0}^n c_i\lambda^i"/> with <M x="c_n = 1"/> be the characteristic polynomial of A. Multiply the relation at the sample k + i by <M x="c_i"/> and add. With <M x="x_{k+i} = A^ix_k + \sum_{j<i}A^{i-1-j}Bu_{k+j}"/> the terms with <M x="x_k"/> cancel by the
                        Cayley–Hamilton theorem, and
                    </p>
                </>} ko={<>
                    <p>
                        모든 k에서 <M x="\alpha^\top x_k + \beta u_k = 0"/>이라고 하자. <M x="\sum_{i=0}^n c_i\lambda^i"/>, <M x="c_n = 1"/>을 A의 characteristic polynomial이라고 하고, sample k + i의 관계식에 <M x="c_i"/>를 곱해 더한다. <M x="x_{k+i} = A^ix_k + \sum_{j<i}A^{i-1-j}Bu_{k+j}"/>이므로 Cayley–Hamilton theorem에 따라 <M x="x_k"/>의 항이
                        상쇄되고 다음이 남는다.
                    </p>
                </>}/>
                <Equation x="\sum_{j=0}^{n} g_j\,u_{k+j} = 0, \qquad g_j = \beta c_j + \sum_{i=j+1}^{n} c_i\,\alpha^\top A^{i-1-j}B" terms={[
                    ["g_j", t("new term: coefficients that do not depend on k", "새로 추가된 항. k에 의존하지 않는 계수")], ["c_i", t("coefficients of the characteristic polynomial of A", "A의 characteristic polynomial의 계수")], ["\\alpha, \\beta", t("coefficients of the assumed relation", "가정한 관계식의 계수")], ["A, B, u_k", t("plant and input", "plant와 입력")], ["n", t("number of states", "상태의 수")],
                ]}/>
                <T en={<p>
                    This holds for every window of n + 1 inputs. Since u is persistently exciting of order n + 1, all <M x="g_j"/> are zero. The case j = n gives β = 0. Then j = n − 1 gives <M x="\alpha^\top B = 0"/>, j = n − 2 gives <M x="\alpha^\top AB = 0"/>, and so on up to <M x="\alpha^\top A^{n-1}B = 0"/>. By controllability α = 0. ∎
                </p>} ko={<p>
                    이 식은 입력 n + 1개로 이루어진 모든 구간에서 성립한다. u가 persistently exciting of order n + 1이므로 모든 <M x="g_j"/>는 0이다. j = n에서 β = 0이다. 이어서 j = n − 1에서 <M x="\alpha^\top B = 0"/>, j = n − 2에서 <M x="\alpha^\top AB = 0"/>을 얻고, 같은 방법으로 <M x="\alpha^\top A^{n-1}B = 0"/>까지 얻는다. (A, B)가 controllable이므로
                    α = 0이다. ∎
                </p>}/>
            </Proof>
            <Example title={t("data recorded under feedback", "feedback 상태에서 기록한 자료")}>
                <T en={<p>
                    An unstable plant can only be recorded with a controller in the loop. Let <M x="y_{k+1} = ay_k + bu_k"/> and <M x="u_k = -Ky_k"/>. The two columns of Φ are proportional, and only a − bK can be determined. Every pair (a + cK, b + c) fits the data equally well for all c, and more samples or noise do not help. With an additional probing signal,{" "}
                    <M x="u_k = -Ky_k + r_k"/>, the rows are <M x="(y_k, u_k)"/>, an invertible linear function of <M x="(y_k, r_k)"/>. The theorem then applies to the closed loop with the input r.
                </p>} ko={<p>
                    불안정한 plant는 제어기를 연결한 상태에서만 자료를 기록할 수 있다. <M x="y_{k+1} = ay_k + bu_k"/>, <M x="u_k = -Ky_k"/>라고 하면 Φ의 두 열이 비례하므로 a − bK만 알 수 있다. 모든 c에 대해 (a + cK, b + c)가 자료에 똑같이 맞으며, sample을 늘리거나 noise가 있어도 달라지지 않는다. 신호 r을 더해{" "}
                    <M x="u_k = -Ky_k + r_k"/>로 두면 행 <M x="(y_k, u_k)"/>는 <M x="(y_k, r_k)"/>의 가역 선형 함수가 된다. 따라서 입력이 r인 closed loop에 위 정리를 적용할 수 있다.
                </p>}/>
            </Example>

            <h2>{t("Identification of the Cart-Pole for LQR", "LQR 설계를 위한 cart-pole의 identification")}</h2>
            <T en={<p>
                The upright <Link to={to("/algo/controllability")}>cart-pole</Link> is identified from the measured position and angle, y = (p, θ). For the linear model <M x="x_{k+1} = Ax_k + Bu_k"/>, y = Cx, two past samples determine the state. From <M x="y_{k-1} = Cx_{k-1}"/> and <M x="y_k = CAx_{k-1} + CBu_{k-1}"/>
            </p>} ko={<p>
                Upright position 근처의 <Link to={to("/algo/controllability")}>cart-pole</Link>을 위치와 각도의 측정값 y = (p, θ)로 identification한다. 선형 모델 <M x="x_{k+1} = Ax_k + Bu_k"/>, y = Cx에서는 과거의 sample 두 개로 상태가 정해진다. <M x="y_{k-1} = Cx_{k-1}"/>, <M x="y_k = CAx_{k-1} + CBu_{k-1}"/>이므로 다음과 같다.
            </p>}/>
            <Equation x="\begin{gathered} x_{k-1} = \begin{bmatrix} C \\ CA \end{bmatrix}^{-1} \begin{bmatrix} y_{k-1} \\ y_k - CBu_{k-1} \end{bmatrix}, \\ y_{k+1} = CA^2x_{k-1} + CABu_{k-1} + CBu_k = \Theta \begin{bmatrix} y_k \\ y_{k-1} \\ u_k \\ u_{k-1} \end{bmatrix} \end{gathered}" terms={[
                ["x_{k-1}", t("state one sample earlier: position, angle and their rates", "한 sample 전의 상태. 위치, 각도와 그 변화율이다")], ["y_k, u_k", t("measured position and angle, and force", "측정한 위치와 각도, 그리고 힘")], ["A, B, C", t("sampled linear model", "sampling한 선형 모델")], ["\\Theta", t("new term: 2 × 6 matrix of the ARX coefficients", "새로 추가된 항. ARX 계수의 2 × 6 행렬")],
            ]}/>
            <T en={<p>
                The linear plant thus is an ARX model with <M x="n_a = n_b = 2"/> without approximation. For the period 0.05 s the exact row for the angle is <M x="\theta_{k+1} = 2.049\,\theta_k - \theta_{k-1} - 0.00209\,(u_k + u_{k-1})"/>. The model has the state{" "}
                <M x="z_k = (y_k, y_{k-1}, u_{k-1})"/>, which consists of measured values. LQR can therefore be designed for it directly, and the controller needs no observer. The weights are those of the LQR page, applied to velocities computed as backward differences.
            </p>} ko={<p>
                즉 선형 plant는 근사 없이 <M x="n_a = n_b = 2"/>인 ARX 모델이다. 주기가 0.05 s일 때 각도에 대한 정확한 식은 <M x="\theta_{k+1} = 2.049\,\theta_k - \theta_{k-1} - 0.00209\,(u_k + u_{k-1})"/>이다. 이 모델의 상태 <M x="z_k = (y_k, y_{k-1}, u_{k-1})"/>은 모두 측정하거나 아는
                값이다. 따라서 LQR을 바로 설계할 수 있고 제어기에 observer가 필요 없다. 가중치는 LQR 페이지의 값을 쓰고, 속도는 backward difference로 계산한다.
            </p>}/>
            <T en={<p>
                During the experiment a first controller keeps the pole upright. It is an LQR for wrong parameters, a cart of 1.5 kg, a pole of 0.3 kg and a length of 0.5 m, whereas the plant has 1 kg, 0.2 kg and 0.6 m. The state z has five components, so by the theorem a probing force of order 6 is sufficient. One sinusoid has order 2, and five sinusoids have order 10.
            </p>} ko={<p>
                실험하는 동안에는 첫 제어기가 막대를 세워 둔다. 이 제어기는 틀린 parameter로 설계한 LQR이다. 카트 1.5 kg, 막대 0.3 kg, 길이 0.5 m로 가정했지만 실제 plant는 1 kg, 0.2 kg, 0.6 m이다. z의 성분이 다섯 개이므로 위 정리에 따르면 차수가 6인 가진력이면 충분하다. Sinusoid 하나의 차수는 2이고, 다섯 개를 더하면 10이다.
            </p>}/>

            <Algorithm code={`def identify_and_design(y, u, na, nb, Q, R):
    for k = max(na, nb) − 1, …, N − 1:
        φ_k ← (y_k, …, y_{k−na+1}, u_k, …, u_{k−nb+1})
    σ ← singular values of Φ with columns of unit length   # 1
    if the smallest σ is zero: stop, the input is not exciting
    Θ ← least_squares(Φ, Y)                                # 2
    check the prediction error on data not used in Φ       # 3
    A, B ← matrices of the state z_k = (y_k, y_{k−1}, u_{k−1})
    K ← lqr(A, B, Q, R)                                    # 4
    return K`} steps={[
                {en: "The scaling removes the effect of the units. A large ratio of the singular values shows that some combination of the parameters is poorly determined.", ko: "열의 크기를 맞추면 단위의 영향이 없어진다. Singular value의 비가 크면 parameter의 어떤 조합이 잘 결정되지 않는다는 뜻이다."},
                {en: "QR factorization, one right-hand side per output. For d parameters and N samples the cost is O(Nd²).", ko: "QR factorization으로 풀며 출력마다 우변이 하나씩 있다. Parameter가 d개, sample이 N개이면 계산량은 O(Nd²)이다."},
                {en: "A small error on the data of the fit alone is no evidence of a correct model, as Table 3 shows.", ko: "표 3에서 보듯이 추정에 쓴 자료에서 오차가 작다는 것만으로는 모델이 맞다고 할 수 없다."},
                {en: "The recursion fails if the identified model is not stabilizable. A solution does not guarantee that the true plant is stabilized.", ko: "추정한 모델이 stabilizable이 아니면 recursion이 수렴하지 않는다. 해가 있어도 실제 plant가 안정화된다는 보장은 없다."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><IdentifyLab/></DemoBoundary>
            <T en={<p>
                Without a probing force the model is not unique. With one sinusoid of 0.35 N RMS the prediction error on the recorded data is small, but the coefficients of the force are wrong and the new controller does not stabilize the pole. Five sinusoids of the same RMS lead to a controller that balances the pole.
            </p>} ko={<p>
                가진력이 없으면 모델이 유일하게 정해지지 않는다. RMS가 0.35 N인 sinusoid 하나를 쓰면 기록한 자료에 대한 예측 오차는 작지만, 힘의 계수가 틀리고 새 제어기는 막대를 안정화하지 못한다. RMS가 같은 sinusoid 다섯 개를 쓰면 막대의 균형을 잡는 제어기를 얻는다.
            </p>}/>
            <table>
                <caption><T en={<>Table 3. Identification from 400 samples of 0.05 s, medians over 10 noise seeds. Noise factor 1 is 0.1 mm and 0.2 mrad. The third column is the coefficient of <M x="u_k"/> in the equation of the angle, with the exact value −0.00209. New data: five sinusoids with 1.4 N RMS. Balanced: runs without a fall for 8 s from 0.15 rad and settled near the origin.</>}
                    ko={<>표 3. 주기 0.05 s인 sample 400개로 한 identification. Noise seed 10개의 중앙값. Noise의 배수 1은 0.1 mm와 0.2 mrad이다. 셋째 열은 각도의 식에서 <M x="u_k"/>의 계수이고 정확한 값은 −0.00209이다. 새 자료는 RMS가 1.4 N인 sinusoid 5개로 얻었다. 성공은 0.15 rad에서 시작하여 8 s 동안 넘어지지 않고 원점 근처로 수렴한 횟수이다.</>}/></caption>
                <thead><tr><th>{t("noise", "noise")}</th><th>{t("probing force", "가진력")}</th><th>{t("coefficient", "계수")}</th><th>{t("error, own data (mrad)", "오차, 추정에 쓴 자료(mrad)")}</th><th>{t("error, new data (mrad)", "오차, 새 자료(mrad)")}</th><th>{t("balanced", "성공")}</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>{t("1 sinusoid, 0.35 N", "sinusoid 1개, 0.35 N")}</td><td>−0.0073</td><td>0.33</td><td>5.50</td><td>10/10</td></tr>
                    <tr><th/><td>{t("5 sinusoids, 0.35 N", "sinusoid 5개, 0.35 N")}</td><td>−0.0033</td><td>0.47</td><td>0.72</td><td>10/10</td></tr>
                    <tr><th/><td>{t("5 sinusoids, 1.4 N", "sinusoid 5개, 1.4 N")}</td><td>−0.0022</td><td>0.50</td><td>0.45</td><td>10/10</td></tr>
                    <tr><th>3</th><td>{t("1 sinusoid, 0.35 N", "sinusoid 1개, 0.35 N")}</td><td>−0.0094</td><td>0.97</td><td>8.45</td><td>0/10</td></tr>
                    <tr><th/><td>{t("5 sinusoids, 0.35 N", "sinusoid 5개, 0.35 N")}</td><td>−0.0048</td><td>1.21</td><td>2.02</td><td>10/10</td></tr>
                    <tr><th/><td>{t("1 sinusoid, 1.4 N", "sinusoid 1개, 1.4 N")}</td><td>−0.0069</td><td>1.02</td><td>5.03</td><td>10/10</td></tr>
                    <tr><th>10</th><td>{t("5 sinusoids, 0.35 N", "sinusoid 5개, 0.35 N")}</td><td>−0.0058</td><td>3.45</td><td>5.30</td><td>0/10</td></tr>
                    <tr><th/><td>{t("1 sinusoid, 1.4 N", "sinusoid 1개, 1.4 N")}</td><td>−0.0090</td><td>3.23</td><td>8.31</td><td>0/10</td></tr>
                    <tr><th/><td>{t("5 sinusoids, 1.4 N", "sinusoid 5개, 1.4 N")}</td><td>−0.0046</td><td>4.14</td><td>3.86</td><td>10/10</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The model from one sinusoid has the smaller error on its own data and the larger error on new data in every comparison. It describes the recorded motion and not the response to other forces. All estimates of the coefficient are too large in magnitude, also with five sinusoids. This is the bias from noisy regressors. It decreases when the
                probing force is increased. LQR tolerates considerable errors of the input coefficient, which explains why several biased models still give a working controller. Without a probing force the least-squares problem was singular in all runs.
            </p>} ko={<p>
                모든 비교에서 sinusoid 하나로 얻은 모델은 자신의 자료에서 오차가 더 작고 새 자료에서 오차가 더 크다. 기록한 운동은 잘 나타내지만 다른 힘에 대한 응답은 나타내지 못한다는 뜻이다. Sinusoid를 다섯 개 써도 계수의 크기는 모두 실제보다 크게 추정된다. 이는 regressor의 noise로 생기는 bias이며 가진력을 키우면 줄어든다. LQR은
                입력 계수의 오차를 상당히 허용하므로, bias가 있는 모델로도 제어에 성공하는 경우가 있다. 가진력이 없으면 모든 실험에서 least-squares problem이 singular였다.
            </p>}/>

            <h2>{t("Rigid-Body Parameters", "Rigid body의 parameter")}</h2>
            <T en={<p>
                An ARX model ignores what is known about the mechanism and is valid only near the state in which it was recorded. For a robot the structure of the equations of motion is known, and only masses, centers of mass and inertias are unknown. These equations are linear in a suitable set of parameters π:
            </p>} ko={<p>
                ARX 모델은 기구에 대해 아는 것을 쓰지 않으며, 자료를 기록한 상태 근처에서만 유효하다. 로봇에서는 운동방정식의 구조를 알고 있고 질량, 질량중심, 관성만 모른다. 운동방정식은 parameter π를 적절히 고르면 π에 대해 선형이다.
            </p>}/>
            <Equation x="\tau = Y(q, \dot q, \ddot q)\,\pi" terms={[
                ["\\tau", t("joint torques or forces", "관절의 torque 또는 힘")], ["q, \\dot q, \\ddot q", t("joint positions, velocities and accelerations. Here q is not the shift operator", "관절의 위치, 속도, 가속도. 여기서 q는 shift operator가 아니다")], ["Y", t("new term: regressor matrix, a known nonlinear function of the motion", "새로 추가된 항. regressor matrix. 운동에 대한 알려진 비선형 함수이다")], ["\\pi", t("new term: inertial parameters, for example products of mass and length", "새로 추가된 항. inertial parameter. 예를 들어 질량과 길이의 곱")],
            ]}/>
            <T en={<p>
                Atkeson et al. (1986) use this property to estimate the inertial parameters of manipulator links and loads by least squares. For the cart-pole with a cart of mass M and a point mass m at the distance ℓ the equations are
            </p>} ko={<p>
                Atkeson et al.(1986)은 이 성질을 이용하여 manipulator의 link와 load의 inertial parameter를 least squares로 추정한다. 카트의 질량이 M이고 거리 ℓ에 point mass m이 있는 cart-pole의 운동방정식은 다음과 같다.
            </p>}/>
            <Equation x="\begin{aligned} (M + m)\,\ddot p + m\ell\,(\ddot\theta\cos\theta - \dot\theta^2\sin\theta) &= u, \\ \ell\,\ddot\theta + \ddot p\cos\theta - g\sin\theta &= 0 \end{aligned}" terms={[
                ["p, \\theta", t("cart position and pole angle, zero when upright", "카트의 위치와 막대의 각도. 각도는 upright position에서 0이다")], ["M, m, \\ell", t("masses of cart and pole, and pole length", "카트와 막대의 질량, 막대의 길이")], ["u", t("force on the cart", "카트에 가하는 힘")], ["g", t("gravitational acceleration", "중력가속도")],
            ]}/>
            <T en={<p>
                They are linear in (M + m, mℓ) and in ℓ. Accelerations are usually not measured, and differentiating the position twice amplifies noise. This is avoided by integration over a window. Since <M x="\frac{d}{dt}(\dot\theta\cos\theta) = \ddot\theta\cos\theta - \dot\theta^2\sin\theta"/> and{" "}
                <M x="\frac{d}{dt}(\dot p\cos\theta) = \ddot p\cos\theta - \dot p\dot\theta\sin\theta"/>,
            </p>} ko={<p>
                첫째 식은 (M + m, mℓ)에 대해, 둘째 식은 ℓ에 대해 선형이다. 가속도는 보통 측정하지 않으며, 위치를 두 번 미분하면 noise가 증폭된다. 일정한 시간 구간에서 적분하면 이를 피할 수 있다. <M x="\frac{d}{dt}(\dot\theta\cos\theta) = \ddot\theta\cos\theta - \dot\theta^2\sin\theta"/>,{" "}
                <M x="\frac{d}{dt}(\dot p\cos\theta) = \ddot p\cos\theta - \dot p\dot\theta\sin\theta"/>이므로 다음을 얻는다.
            </p>}/>
            <Equation x="\begin{aligned} \begin{bmatrix} \Delta\dot p & \Delta(\dot\theta\cos\theta) \end{bmatrix} \begin{bmatrix} M + m \\ m\ell \end{bmatrix} &= \int_{t}^{t+T} u \, d\tau, \\ \Delta\dot\theta \; \ell &= \int_{t}^{t+T} (g - \dot p\,\dot\theta)\sin\theta \, d\tau - \Delta(\dot p\cos\theta) \end{aligned}" terms={[
                ["\\Delta f", t("new term: change f(t + T) − f(t) over the window", "새로 추가된 항. 구간에서의 변화 f(t + T) − f(t)")], ["T", t("new term: length of the window", "새로 추가된 항. 구간의 길이")], ["p, \\theta, u", t("position, angle and force", "위치, 각도, 힘")], ["M, m, \\ell, g", t("masses, length and gravitational acceleration", "질량, 길이, 중력가속도")],
            ]}/>
            <T en={<p>
                Every window contributes one row to each of the two least-squares problems. The equations are exact for any amplitude, so a safe experiment with the hanging pole gives the parameters that are needed for the upright controller. The velocities are computed from the measured positions by central differences and still contain noise.
            </p>} ko={<p>
                구간마다 두 least-squares problem에 행이 하나씩 생긴다. 이 식은 운동의 크기와 관계없이 정확하므로, 막대를 늘어뜨린 상태의 안전한 실험으로 upright position의 제어기에 필요한 parameter를 얻을 수 있다. 속도는 측정한 위치의 central difference로 계산하므로 여전히 noise가 있다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Estimates of M = 1 kg, m = 0.2 kg and ℓ = 0.6 m, mean ± standard deviation over 20 noise seeds. Hanging pole, 10 s sampled at 100 Hz, force 1.2 (cos 2t + cos 5t + cos 9t) N. Noise factor as in Table 3.", "표 4. M = 1 kg, m = 0.2 kg, ℓ = 0.6 m의 추정값. Noise seed 20개의 평균 ± 표준편차. 막대를 늘어뜨리고 10 s 동안 100 Hz로 기록했으며 힘은 1.2 (cos 2t + cos 5t + cos 9t) N이다. Noise의 배수는 표 3과 같다.")}</caption>
                <thead><tr><th>{t("noise", "noise")}</th><th>{t("window T (s)", "구간 T(s)")}</th><th>M (kg)</th><th>m (kg)</th><th>ℓ (m)</th></tr></thead>
                <tbody>
                    <tr><th>1</th><td>0.05</td><td>0.967 ± 0.005</td><td>0.181 ± 0.003</td><td>0.598 ± 0.001</td></tr>
                    <tr><th/><td>0.10</td><td>0.993 ± 0.004</td><td>0.195 ± 0.001</td><td>0.599 ± 0.001</td></tr>
                    <tr><th/><td>0.30</td><td>1.001 ± 0.005</td><td>0.200 ± 0.002</td><td>0.600 ± 0.001</td></tr>
                    <tr><th>5</th><td>0.05</td><td>0.618 ± 0.026</td><td>−0.024 ± 0.016</td><td>0.543 ± 0.007</td></tr>
                    <tr><th/><td>0.10</td><td>0.835 ± 0.024</td><td>0.101 ± 0.013</td><td>0.583 ± 0.005</td></tr>
                    <tr><th/><td>0.30</td><td>0.981 ± 0.023</td><td>0.185 ± 0.010</td><td>0.596 ± 0.007</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The masses are underestimated, again because of noise in the regressors. A longer window increases the changes of the velocities while their noise stays the same, so the bias decreases. For short windows and strong noise the estimated mass of the pole is even negative. Such a result has to be rejected. The least-squares problem
                itself does not know that masses are positive. The LQR designed from the means in the other five rows balances the nonlinear cart-pole from 0.15 rad.
            </p>} ko={<p>
                질량이 실제보다 작게 추정되는 것도 regressor의 noise 때문이다. 구간이 길면 속도의 변화는 커지고 그 noise는 그대로이므로 bias가 줄어든다. 구간이 짧고 noise가 크면 막대의 질량이 음수로 추정되기도 한다. Least-squares problem에는 질량이 양수라는 조건이 없으므로 이런 결과는 따로 걸러 내야 한다. 나머지 다섯 행의 평균값으로 설계한
                LQR은 비선형 cart-pole을 0.15 rad에서 세운다.
            </p>}/>
            <T en={<p>
                Not every inertial parameter of a robot can be determined from joint torques. Some do not appear in the equations at all, and others appear only in fixed linear combinations (Atkeson et al., 1986). The corresponding columns of Y are zero or linearly dependent for every motion. In the cart-pole this happens if the pole is locked: only M + m
                remains. Such combinations have to be removed before the regression, whereas dependence caused by a poor trajectory is removed by a better trajectory.
            </p>} ko={<p>
                로봇의 모든 inertial parameter를 관절 torque에서 구할 수 있는 것은 아니다. 식에 아예 나타나지 않는 것도 있고, 고정된 선형 결합으로만 나타나는 것도 있다(Atkeson et al., 1986). 이때는 어떤 운동에서도 Y의 해당 열이 0이거나 linearly dependent이다. Cart-pole에서 막대를 고정하면 M + m만 남는 것이 그 예이다. 이런 조합은 regression 전에
                제거해야 한다. 반면 trajectory가 좋지 않아서 생긴 종속은 더 나은 trajectory를 쓰면 없어진다.
            </p>}/>

            <h2>{t("Practical Choices", "실제 선택")}</h2>
            <T en={<ul>
                <li><b>Input.</b> Its frequencies should cover the range in which the controller will act, and its amplitude is limited by the range in which the linear model holds. Several sinusoids allow the spectrum to be specified directly.</li>
                <li><b>Sampling period.</b> If it is very short, successive outputs are nearly equal, the columns of Φ are nearly dependent, and noise dominates their differences. If it is too long, fast modes are lost.</li>
                <li><b>Model order.</b> A larger order always reduces the error on the data of the fit. The order is therefore chosen by the error on separate data.</li>
                <li><b>Residuals.</b> If the model structure is correct, the prediction errors are approximately white and uncorrelated with past inputs. A visible correlation indicates a missing term or a wrong noise model.</li>
            </ul>} ko={<ul>
                <li><b>입력.</b> 주파수는 제어기가 작동할 범위를 포함해야 하고, 크기는 선형 모델이 성립하는 범위로 제한된다. Sinusoid를 여러 개 더하면 spectrum을 직접 지정할 수 있다.</li>
                <li><b>Sampling period.</b> 너무 짧으면 이어지는 출력이 거의 같아 Φ의 열이 거의 종속이 되고, 그 차이에서 noise의 비중이 커진다. 너무 길면 빠른 mode를 잃는다.</li>
                <li><b>모델의 차수.</b> 차수를 높이면 추정에 쓴 자료에서의 오차는 항상 줄어든다. 따라서 차수는 따로 남겨 둔 자료의 오차로 정한다.</li>
                <li><b>Residual.</b> 모델 구조가 맞으면 prediction error는 거의 white이고 과거의 입력과 상관이 없다. 상관이 뚜렷하면 빠진 항이 있거나 noise 모델이 틀린 것이다.</li>
            </ul>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                The theorems assume that the true plant belongs to the model class. The nonlinear cart-pole, friction or a flexible pole violates this, and the estimate then approximates the plant for the frequencies and amplitudes of the experiment. The covariance of least squares does not describe such an error or the bias. A controller designed from an
                estimate should therefore be checked for robustness, for example by the <Link to={to("/algo/margins")}>stability margins</Link>, and be tested carefully on the plant. If the parameters change during operation, the estimation has to run together with the controller. A Kalman filter with the parameters as states is one way to do this, and <Link to={to("/algo/adaptive-control")}>adaptive control</Link> is another.
            </p>} ko={<p>
                위의 정리는 실제 plant가 모델의 집합에 속한다고 가정한다. 비선형 cart-pole, 마찰, 휘는 막대는 이 가정에 맞지 않으며, 이때 추정값은 실험에 쓴 주파수와 크기에서 plant를 근사한 것이다. Least squares의 covariance는 이런 오차나 bias를 나타내지 않는다. 따라서 추정한 모델로 설계한 제어기는 <Link to={to("/algo/margins")}>stability margin</Link>{" "}
                등으로 robustness를 확인하고 실제 plant에서 조심스럽게 시험해야 한다. 작동 중에 parameter가 변하면 추정과 제어를 동시에 해야 한다. Parameter를 상태로 두는 Kalman filter나 <Link to={to("/algo/adaptive-control")}>adaptive control</Link>을 쓸 수 있다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/sysid.py", code: python}, {path: "document/src/engine/sysid.ts", code: typescript}]}/>
            <References works={["eykhoff", "ljung", "willemsExcitation", "atkeson"]}/>
        </>
    )
}

export default SystemIdentification
