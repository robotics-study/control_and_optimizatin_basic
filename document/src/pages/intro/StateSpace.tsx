import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {Example} from "../../ui/Statement"

const StateSpace = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The controllers of the previous section act on one measured output and are judged by the poles and the frequency response of the loop. This section works with the full state of a
                linear system. It asks which states the input can reach, which states can be determined from the measurements, how a gain for the full state is chosen, and how the state is estimated when only part of it is measured.
            </p>} ko={<p>
                앞 대분류의 제어기는 측정한 출력 하나를 쓰며, loop의 pole과 frequency response로 평가한다. 이 대분류에서는 선형 시스템의 상태 전체를 다룬다. 입력으로 어떤 상태에 도달할 수 있는지, 측정값으로 어떤 상태를
                결정할 수 있는지, 상태 전체에 대한 gain을 어떻게 정하는지, 상태의 일부만 측정할 때 나머지를 어떻게 추정하는지를 설명한다.
            </p>}/>

            <h2>{t("State Feedback and Output Feedback", "State feedback과 output feedback")}</h2>
            <Equation x="\dot x = A x + B u, \qquad y = C x, \qquad u = -K x \;\Rightarrow\; \dot x = (A - BK)\, x" terms={[
                ["x, u, y", t("state, input and measured output", "상태, 입력, 측정한 출력")],
                ["A, B, C", t("matrices of the plant, obtained by linearization at an operating point", "plant의 행렬. 동작점에서 linearization하여 얻는다")],
                ["K", t("new term: gain of the state feedback", "새로 추가된 항. state feedback의 gain")],
            ]}/>
            <T en={<p>
                Controllability and observability are properties of A, B and C and hold before any controller is designed. If the pair (A, B) is controllable, the eigenvalues of A − BK can be placed anywhere by the choice of K. The law u = −Kx requires every component of x, however, and a robot
                rarely measures all of them. A gain on the output alone is in general not sufficient.
            </p>} ko={<p>
                Controllability와 observability는 행렬 A, B, C의 성질이며 제어기를 설계하기 전에 정해진다. (A, B)가 controllable이면 K를 골라 A − BK의 eigenvalue를 원하는 곳에 둘 수 있다. 그러나 u = −Kx를 쓰려면 x의 모든 성분이
                필요한데, 로봇이 이를 모두 측정하는 경우는 드물다. 출력에만 gain을 곱한 제어로는 일반적으로 충분하지 않다.
            </p>}/>
            <Example title={t("a mass with a position sensor", "위치만 측정하는 물체")}>
                <T en={<p>
                    A mass of 1 kg obeys <M x="\ddot p = u"/> and only p is measured. The law u = −kp gives the characteristic polynomial <M x="s^2 + k"/>. Its roots are <M x="\pm j\sqrt k"/> for k &gt; 0, and one root is positive for k &lt; 0, so no value of k makes the mass come to rest. With the velocity, u = −4p − 4ṗ gives{" "}
                    <M x="s^2 + 4s + 4 = (s + 2)^2"/>, and the state decays like <M x="(a + bt)\,e^{-2t}"/>. The missing velocity can be recovered from the history of p, because the pair (A, C) is observable.
                </p>} ko={<p>
                    질량 1 kg인 물체가 <M x="\ddot p = u"/>를 따르고 p만 측정한다고 하자. u = −kp를 쓰면 characteristic polynomial은 <M x="s^2 + k"/>이다. k &gt; 0이면 근이 <M x="\pm j\sqrt k"/>이고 k &lt; 0이면 양의 근이 하나 있으므로, 어떤 k로도 물체를 멈출 수 없다. 속도까지 써서 u = −4p − 4ṗ로 제어하면{" "}
                    <M x="s^2 + 4s + 4 = (s + 2)^2"/>이고 상태는 <M x="(a + bt)\,e^{-2t}"/>의 형태로 감쇠한다. (A, C)가 observable이므로 측정하지 않은 속도는 p의 시간에 따른 기록으로 복원할 수 있다.
                </p>}/>
            </Example>

            <h2>{t("State Estimation", "State estimation")}</h2>
            <T en={<p>
                An estimator runs a copy of the model with the known input and corrects it with the difference between the measured and the predicted output.
            </p>} ko={<p>
                Estimator는 알고 있는 입력으로 모델의 사본을 계산하면서, 측정한 출력과 예측한 출력의 차이로 이를 보정한다.
            </p>}/>
            <Equation x="\dot{\hat x} = A \hat x + B u + L\,(y - C \hat x), \qquad e = x - \hat x \;\Rightarrow\; \dot e = (A - LC)\, e" terms={[
                ["\\hat x", t("new term: estimate of the state", "새로 추가된 항. 상태의 estimate")],
                ["L", t("new term: gain of the estimator", "새로 추가된 항. estimator의 gain")],
                ["e", t("new term: estimation error", "새로 추가된 항. estimation error")],
                ["x, u, y", t("state, input and measured output", "상태, 입력, 측정한 출력")],
                ["A, B, C", t("matrices of the plant", "plant의 행렬")],
            ]}/>
            <T en={<p>
                The error equation follows by subtracting the two differential equations, in which Bu cancels. It has the same form as the closed loop of the state feedback, with L in the place of K. The gain L can be chosen by placing the eigenvalues of A − LC, which gives an observer, or by minimizing the
                variance of the error for given noise statistics, which gives the Kalman filter. A fast observer reacts more strongly to measurement noise. The Kalman filter settles this compromise with the covariances of the process noise and the measurement noise.
            </p>} ko={<p>
                두 미분방정식을 빼면 Bu가 없어지고 오차의 식을 얻는다. 이 식은 K 대신 L이 들어갈 뿐 state feedback의 closed loop와 형태가 같다. A − LC의 eigenvalue를 지정하여 L을 정하면 observer이고, 주어진 noise의 통계적 성질에서 오차의 variance가 최소가 되도록 정하면
                Kalman filter이다. 빠른 observer는 measurement noise에 더 크게 반응한다. Kalman filter에서는 process noise와 measurement noise의 covariance가 이 균형을 결정한다.
            </p>}/>
            <T en={<p>
                The pages follow this order. Controllability and observability come first, because they decide whether suitable gains K and L exist. The observer and its combination with state feedback use both results. The Kalman filter has the structure of the observer and
                replaces the choice of poles by a least-squares problem, so it also relies on the page about least squares. How K is chosen by minimizing a cost is the subject of the next section.
            </p>} ko={<p>
                페이지의 순서도 이를 따른다. 적절한 gain K와 L이 존재하는지는 controllability와 observability가 결정하므로 이를 먼저 다룬다. Observer와, observer를 state feedback과 결합한 제어는 두 결과를 모두 이용한다. Kalman filter는 observer와 구조가 같고 pole을 지정하는 대신
                least-squares problem을 풀기 때문에, least squares 페이지의 내용도 필요하다. 비용을 최소화하여 K를 정하는 방법은 다음 대분류에서 다룬다.
            </p>}/>

            <PageTable section="state-space" questions={{
                "controllability": {en: "Can the input reach every state, and can the state be determined from the output?", ko: "입력으로 모든 상태에 도달할 수 있는가, 출력으로 상태를 결정할 수 있는가?"},
                "observers": {en: "How is feedback designed when only part of the state is measured?", ko: "상태의 일부만 측정할 때 feedback을 어떻게 설계하는가?"},
                "kalman-filter": {en: "Which estimator gain gives the smallest error variance for given noise?", ko: "주어진 noise에서 오차의 variance를 최소로 하는 estimator gain은 무엇인가?"},
                "system-identification": {en: "How are the matrices of the plant obtained from recorded inputs and outputs?", ko: "기록한 입력과 출력에서 plant의 행렬을 어떻게 구하는가?"},
            }}/>
            <References works={["murray", "luenberger"]}/>
        </>
    )
}

export default StateSpace
