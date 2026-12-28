import {Link} from "react-router-dom"
import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {useTo} from "../../ui/Shell"
import {Example} from "../../ui/Statement"

const Robust = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                Every model of a robot is wrong to some degree. Payloads change the mass, joints and arms are flexible, and actuators age. Feedback reduces the effect of such errors, but a controller designed for one model can fail for another that differs little. Robust control makes the model error a part of the problem: the plant is only known to belong to a given set, and stability and performance have to hold for
                every member of the set.
            </p>} ko={<p>
                로봇의 모델에는 항상 오차가 있다. Payload에 따라 질량이 변하고, 관절과 팔은 휘어지며, actuator의 특성은 시간이 지나면서 달라진다. Feedback은 이런 오차의 영향을 줄이지만, 한 모델에 대해 설계한 제어기가 조금 다른 모델에서 실패할 수도 있다. Robust control에서는 모델 오차를 문제의 일부로 다룬다. Plant가 주어진 집합에 속한다는 것만 알고 있을 때, 집합의 모든
                plant에서 안정성과 성능이 성립해야 한다.
            </p>}/>

            <h2>{t("Nominal and Robust Properties", "Nominal 성질과 robust 성질")}</h2>
            <Equation x="P \in \mathcal{P} = \{\, P_0\,(1 + W\Delta) \;:\; \Delta \text{ stable}, \; |\Delta(j\omega)| \le 1 \,\}" terms={[
                ["P", t("actual plant", "실제 plant")], ["\\mathcal{P}", t("new term: set of plants for which the controller has to work", "새로 추가된 항. 제어기가 작동해야 하는 plant의 집합")], ["P_0", t("nominal plant used for the design", "설계에 쓰는 nominal plant")],
                ["W", t("new term: weight, the size of the relative model error at each frequency", "새로 추가된 항. 가중치. 주파수마다 상대적인 모델 오차의 크기를 나타낸다")], ["\\Delta", t("new term: unknown error with normalized size", "새로 추가된 항. 크기를 정규화한 미지의 오차")],
            ]}/>
            <T en={<p>
                A property is called nominal if it holds for P₀ and robust if it holds for every P in the set. This gives four questions of increasing difficulty: nominal stability, nominal performance, robust stability and robust performance. The preceding sections treat the first two. The <Link to={to("/algo/margins")}>stability margins</Link> are a first measure of robustness, but they consider only one kind of
                change at a time.
            </p>} ko={<p>
                어떤 성질이 P₀에서 성립하면 nominal, 집합의 모든 P에서 성립하면 robust하다고 한다. 따라서 nominal stability, nominal performance, robust stability, robust performance의 네 가지를 물을 수 있고, 뒤로 갈수록 어렵다. 앞의 대분류에서는 처음 두 가지를 다루었다. <Link to={to("/algo/margins")}>Stability margin</Link>도 robustness를 나타내지만 한 번에 한 종류의 변화만 고려한다.
            </p>}/>
            <Example title={t("a gain that is known within limits", "범위만 아는 gain")}>
                <T en={<p>
                    The plant is <M x="\dot x = -x + b u"/> with b between 0.5 and 1.5, and the controller is <M x="u = -k x"/>. The closed loop <M x="\dot x = -(1 + bk)x"/> is stable for every k ≥ 0 and every b in the interval, so stability is robust. A decay rate of at least 5 is reached nominally, b = 1, with k = 4. For b = 0.5 the same controller reaches only 1 + 0.5 · 4 = 3. The performance is robust only for k ≥ 8, and for b = 1.5
                    this controller has a decay rate of 13 and reacts correspondingly more to measurement noise. Robustness has a price for the other plants of the set.
                </p>} ko={<p>
                    Plant가 <M x="\dot x = -x + b u"/>이고 b는 0.5와 1.5 사이에 있으며, 제어기는 <M x="u = -k x"/>라고 하자. Closed loop <M x="\dot x = -(1 + bk)x"/>는 k ≥ 0이면 구간의 모든 b에서 안정하므로 안정성은 robust하다. 5 이상의 decay rate는 nominal 값 b = 1에서는 k = 4로 얻는다. 그러나 b = 0.5이면 같은 제어기의 decay rate는 1 + 0.5 · 4 = 3이다. 성능까지 robust하려면 k ≥ 8이어야 한다. 이 제어기는 b = 1.5에서 decay rate가
                    13이 되고 그만큼 measurement noise에도 크게 반응한다. 이처럼 가장 불리한 plant에 맞추면 집합의 다른 plant에서는 noise의 영향이 커진다.
                </p>}/>
            </Example>
            <T en={<p>
                In the example the two ends of an interval decide. With a delay or an actuator lag this is no longer true, and the uncertainty enters at every frequency. The central tool is then the small-gain theorem, which bounds the effect of an unknown system in a feedback loop by its size.
            </p>} ko={<p>
                이 예제에서는 구간의 양 끝만 확인하면 된다. Delay나 actuator의 lag가 있으면 그렇지 않으며, 불확실성은 모든 주파수에서 작용한다. 이때 핵심이 되는 도구가 small-gain theorem이다. 이 정리는 feedback loop 안에 있는 미지의 system의 영향을 그 크기로 제한한다.
            </p>}/>

            <PageTable section="robust" questions={{
                "model-uncertainty": {en: "For which model errors does a given controller stay stable and accurate?", ko: "주어진 제어기는 어떤 모델 오차까지 안정성과 성능을 유지하는가?"},
            }}/>
            <References works={["feedbacktheory", "skogestad"]}/>
        </>
    )
}

export default Robust
