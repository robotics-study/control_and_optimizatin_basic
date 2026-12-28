import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {Example} from "../../ui/Statement"

const Feedback = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A controller computes the input of a system from measurements so that the state follows a reference in spite of disturbances and model
                errors. Feedback makes this possible, but it can also make a stable system unstable. The analysis of stability is therefore a central
                part of this section.
            </p>} ko={<p>
                제어기는 측정값으로 시스템의 입력을 계산하여, disturbance와 model error가 있어도 상태가 reference를 따르게 한다. Feedback이 이를 가능하게
                하지만, 안정한 시스템을 불안정하게 만들 수도 있다. 따라서 이 대분류에서는 안정성 분석이 중심이 된다.
            </p>}/>

            <h2>Closed Loop</h2>
            <Equation x="\dot x = f(x, u), \qquad y = g(x), \qquad u = \pi(y, r)" terms={[
                ["x", t("state, for example position and velocity", "상태. 예를 들어 위치와 속도")],
                ["u", t("input, for example a force or torque", "입력. 예를 들어 힘이나 torque")],
                ["y", t("measured output", "측정한 출력")],
                ["r", "reference"],
                ["f, g", t("dynamics of the plant and output function", "plant의 dynamics와 출력 함수")],
                ["\\pi", t("controller", "제어기")],
            ]}/>
            <T en={<p>
                Inserting π into f gives a new dynamical system, the closed loop. Its behaviour differs from that of the plant, and it is the object that is analysed in this section. The simplest question is whether
                the closed loop has an equilibrium point at the reference and whether the state converges to it.
            </p>} ko={<p>
                π를 f에 대입하면 closed loop라는 새로운 dynamical system이 된다. Closed loop는 plant와 다르게 움직이며, 이 대분류에서 분석하는 대상은 이 시스템이다. 먼저 확인할 것은
                reference가 closed loop의 equilibrium point인지, 상태가 그 점으로 수렴하는지이다.
            </p>}/>

            <h2>{t("Feedforward and Feedback", "Feedforward와 feedback")}</h2>
            <T en={<p>
                If the model were exact and nothing disturbed the system, the input could be computed in advance (feedforward) and no measurement would be needed. A scalar plant shows what feedback adds:
            </p>} ko={<p>
                모델이 정확하고 disturbance가 없다면 입력을 미리 계산해 두면 되고(feedforward), 측정은 필요 없다. Feedback이 무엇을 더해 주는지는 상태가 하나인 plant로 확인할 수 있다.
            </p>}/>
            <Equation x="\dot x = -x + b u + d, \qquad u = k(r - x) \;\Rightarrow\; x_\infty = \frac{bk}{1 + bk}\, r + \frac{1}{1 + bk}\, d" terms={[
                ["x, x_\\infty", t("state and its steady-state value", "상태와 그 steady-state 값")], ["b", t("gain of the plant, nominally 1", "plant의 gain. Nominal 값은 1")], ["d", t("constant disturbance", "일정한 disturbance")], ["k", t("feedback gain", "feedback gain")], ["r", "reference"], ["u", t("input", "입력")],
            ]}/>
            <Example title="k = 20">
                <T en={<ul>
                    <li><b>Model error.</b> The feedforward u = r reaches x = br, so a plant gain that is 10% too small gives an error of 10%. With feedback x∞/r is 20/21 = 0.952 for b = 1 and 18/19 = 0.947 for b = 0.9, a change of 0.5%.</li>
                    <li><b>Disturbance.</b> Without feedback the state is shifted by d. With feedback the shift is d/21.</li>
                    <li><b>Remaining error.</b> Even without disturbance x∞ is 4.8% below r. The integral term of PID control removes this error.</li>
                    <li><b>Unstable plants.</b> For ẋ = x + u any initial error of a feedforward control grows like e<sup>t</sup>. With u = −kx the closed loop is ẋ = (1 − k)x, which is stable for k &gt; 1.</li>
                </ul>} ko={<ul>
                    <li><b>Model error.</b> Feedforward u = r을 쓰면 x = br이 되므로, plant의 gain이 10% 작으면 오차도 10%이다. Feedback을 쓰면 x∞/r은 b = 1에서 20/21 = 0.952, b = 0.9에서 18/19 = 0.947이고 변화는 0.5%이다.</li>
                    <li><b>Disturbance.</b> Feedback이 없으면 상태가 d만큼 밀려난다. Feedback이 있으면 d/21만큼만 밀려난다.</li>
                    <li><b>남는 오차.</b> Disturbance가 없어도 x∞는 r보다 4.8% 작다. PID 제어의 integral 항이 이 오차를 없앤다.</li>
                    <li><b>불안정한 plant.</b> ẋ = x + u에서는 feedforward의 초기 오차가 e<sup>t</sup>으로 커진다. u = −kx를 쓰면 closed loop는 ẋ = (1 − k)x이고 k &gt; 1이면 안정하다.</li>
                </ul>}/>
            </Example>
            <T en={<p>
                The errors decrease as k grows, which suggests choosing k as large as possible. This fails as soon as the loop contains a time delay T, as every sensor and computer adds one. With{" "}
                <M x="u(t) = -k\,x(t - T)"/> and b = 1 an exponential solution e<sup>st</sup> requires
            </p>} ko={<p>
                k가 클수록 오차가 작아지므로 k를 한없이 키우면 될 것처럼 보인다. 그러나 sensor와 컴퓨터 때문에 loop에는 항상 time delay T가 있으며, 이때는 그렇지 않다.{" "}
                <M x="u(t) = -k\,x(t - T)"/>이고 b = 1일 때 해가 e<sup>st</sup>의 형태이려면 다음 식이 성립해야 한다.
            </p>}/>
            <Equation x="s + 1 + k e^{-sT} = 0, \qquad s = j\omega: \;\; \omega = \sqrt{k^2 - 1}, \quad T = \frac{\pi - \arctan\omega}{\omega}" terms={[
                ["s", t("exponent of the solution, unstable if its real part is positive", "해의 지수. 실수부가 양수이면 불안정하다")], ["T", t("new term: time delay of the loop", "새로 추가된 항. loop의 time delay")], ["\\omega", t("frequency of the oscillation at the limit of stability", "안정성의 한계에서 일어나는 진동의 주파수")], ["k", t("feedback gain, k > 1", "feedback gain. k > 1")],
            ]}/>
            <T en={<p>
                The two conditions on ω and T follow from the magnitude and the phase of the first equation, <M x="|1 + j\omega| = k"/> and <M x="\arctan\omega + \omega T = \pi"/>. For k = 20, ω = 19.97 rad/s and T = 0.081 s. A
                larger delay makes the closed loop unstable, although the plant alone is stable. For k = 5 the limit is 0.36 s. Accuracy and tolerance to delay are thus in conflict, and the pages of this
                section provide the tools to choose between them.
            </p>} ko={<p>
                ω와 T의 식은 첫 번째 식의 크기와 phase에 대한 조건 <M x="|1 + j\omega| = k"/>, <M x="\arctan\omega + \omega T = \pi"/>에서 나온다. k = 20이면 ω = 19.97 rad/s, T = 0.081 s이다. Delay가 이보다
                크면 plant 자체는 안정한데도 closed loop는 불안정하다. k = 5이면 한계가 0.36 s로 늘어난다. 이처럼 오차를 줄이는 것과 delay를 견디는 것은 서로 상충하며, 이 대분류의 페이지에서는
                둘 사이에서 gain을 정하는 방법을 다룬다.
            </p>}/>

            <h2>{t("Methods and Their Assumptions", "방법과 가정")}</h2>
            <T en={<p>
                Lyapunov functions apply to nonlinear systems and also describe the set of initial states from which the state converges, but a suitable function must be found. For linear time-invariant systems the poles decide
                stability exactly. The frequency response shows in addition how much model error and time delay the loop tolerates, and it can be measured without a model. The linear methods
                apply to a nonlinear robot after linearisation, near one operating point and as long as no actuator saturates. The time response of a linear system, on which these methods rest, is derived on the
                first page of the section. PID control follows stability, because its gains are chosen with the characteristic polynomial. The pages on poles and on the frequency
                response analyse the same PID loop and are meant to be read in this order.
            </p>} ko={<p>
                Lyapunov function은 비선형 시스템에도 적용되고 어떤 초기 상태에서 수렴하는지도 알려 주지만, 알맞은 함수를 찾아야 한다. Linear time-invariant system의 안정성은 pole로 정확히
                판정할 수 있다. Frequency response를 쓰면 loop가 견디는 model error와 time delay의 크기까지 구할 수 있으며, 모델 없이 측정할 수도 있다. 비선형인 로봇에 선형 방법을 쓰려면 먼저
                linearization을 해야 하고, 그 결과는 한 동작점 근처에서 actuator saturation이 없을 때만 유효하다. 이 방법들의 바탕이 되는 선형 시스템의 시간 응답은 첫 페이지에서 유도한다. PID의 gain은 characteristic polynomial로 정하므로 PID는 stability 다음에
                다룬다. Pole과 frequency response 페이지는 같은 PID loop를 분석하며, 이 순서대로 읽는 것을 전제로 한다.
            </p>}/>

            <PageTable section="feedback" questions={{
                "linear-systems": {en: "How does a linear system move, and which difference equation describes it exactly between samples?", ko: "선형 시스템은 어떻게 움직이며, sampling한 시스템은 어떤 difference equation을 정확히 따르는가?"},
                "stability": {en: "Does the state return to the equilibrium, and from which initial states?", ko: "상태가 equilibrium point로 돌아오는가, 어떤 initial state에서 돌아오는가?"},
                "pid": {en: "What do the proportional, integral and derivative terms contribute?", ko: "Proportional, integral, derivative 항은 각각 어떤 역할을 하는가?"},
                "poles": {en: "For which gains and sampling periods is a linear loop stable?", ko: "어떤 gain과 sampling period에서 선형 loop가 안정한가?"},
                "margins": {en: "How much gain change and time delay does the loop tolerate?", ko: "Loop는 gain의 변화와 time delay를 얼마나 견디는가?"},
                "loop-shaping": {en: "Which compensator gives the loop a wanted frequency response?", ko: "Loop의 frequency response를 원하는 모양으로 만드는 compensator는 무엇인가?"},
                "cascade-control": {en: "What can be computed from the reference in advance, and how are a fast and a slow loop combined?", ko: "Reference로 미리 계산할 수 있는 입력은 무엇이며, 빠른 loop와 느린 loop를 어떻게 결합하는가?"},
                "digital-control": {en: "What do sampling, finite resolution and time delay change in the closed loop?", ko: "Sampling, 유한한 resolution, time delay는 closed loop를 어떻게 바꾸는가?"},
            }}/>
            <References works={["murray", "franklin", "khalil"]}/>
        </>
    )
}

export default Feedback
