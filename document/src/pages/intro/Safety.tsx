import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {Definition, Example} from "../../ui/Statement"

const Safety = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A robot must not collide, whatever its task and whichever controller computes its motion. This section treats safety as a property of the closed loop that is
                separate from performance: the state has to remain in a given set for all time.
            </p>} ko={<p>
                로봇은 어떤 작업을 하든, 어떤 제어기로 움직이든 충돌하지 않아야 한다. 이 대분류에서는 safety를 성능과 구별되는 closed loop의 성질로 다룬다. 즉 상태가 주어진 집합에 항상 머물러야 한다.
            </p>}/>

            <h2>{t("Safety as Forward Invariance", "Safety와 forward invariance")}</h2>
            <Definition title="forward invariant set">
                <T en={<p>
                    A set S is <b>forward invariant</b> for a closed loop if every trajectory that starts in S stays in S for all later times.
                </p>} ko={<p>
                    집합 S에서 시작한 모든 trajectory가 이후 항상 S 안에 머물면, S는 그 closed loop에 대해 <b>forward invariant</b>라고 한다.
                </p>}/>
            </Definition>
            <T en={<p>
                The set S cannot be chosen as the set of all states without a collision. Some of these states lead to a collision for every admissible input.
            </p>} ko={<p>
                충돌하지 않은 상태를 모두 모은 집합을 S로 쓸 수는 없다. 그 가운데에는 허용되는 어떤 입력으로도 충돌을 피할 수 없는 상태가 있다.
            </p>}/>
            <Example title={t("braking in front of a wall", "벽 앞에서의 제동")}>
                <T en={<p>
                    A robot drives at the speed v towards a wall at the distance d and can brake with at most a = 2 m/s². It needs the distance v²/(2a) to stop. At v = 3 m/s this is 2.25 m, so the state d = 1 m, v = 3 m/s is free of collision but not safe. The largest set that can
                    be made invariant is d ≥ v²/(2a) for v ≥ 0.
                </p>} ko={<p>
                    로봇이 거리 d만큼 떨어진 벽을 향해 속력 v로 달리며, 최대 a = 2 m/s²로 감속할 수 있다고 하자. 멈추는 데 필요한 거리는 v²/(2a)이다. v = 3 m/s이면 2.25 m이므로, d = 1 m이고 v = 3 m/s인 상태는 아직 충돌하지 않았지만 안전하지 않다. v ≥ 0에서 forward
                    invariant로 만들 수 있는 가장 큰 집합은 d ≥ v²/(2a)이다.
                </p>}/>
            </Example>

            <h2>{t("Safety Filter", "Safety filter")}</h2>
            <T en={<p>
                A safety filter leaves the task to an existing controller and changes its input only as far as the invariance of S requires.
            </p>} ko={<p>
                Safety filter는 작업을 기존 제어기에 맡기고, S를 forward invariant로 유지하는 데 필요한 만큼만 그 입력을 바꾼다.
            </p>}/>
            <Equation x="u = \arg\min_{v \in U_S(x)} \; \lVert v - u_{\text{des}}(x) \rVert^2" terms={[
                ["u", t("input applied to the robot", "로봇에 적용하는 입력")],
                ["u_{\\text{des}}(x)", t("new term: input of the existing controller", "새로 추가된 항. 기존 제어기의 입력")],
                ["U_S(x)", t("new term: admissible inputs at x that keep the state in S", "새로 추가된 항. 상태 x에서 상태를 S 안에 유지하는 허용 입력의 집합")],
                ["v", t("candidate input", "후보 입력")],
                ["S", "safe set"],
            ]}/>
            <T en={<p>
                A control barrier function describes S by a scalar function h(x) ≥ 0 and turns <M x="U_S(x)"/> into a linear inequality for control-affine dynamics. The filter is then a small QP. No cost over time is minimised, and the function h takes the place of a prediction.
            </p>} ko={<p>
                Control barrier function은 S를 스칼라 함수 h(x) ≥ 0으로 나타내며, control-affine dynamics에서는 <M x="U_S(x)"/>가 선형 부등식이 된다. 이때 filter는 작은 QP이다. 시간에 걸친 비용을 최소화하지 않으며, 함수 h가 예측을 대신한다.
            </p>}/>

            <h2>{t("Comparison of the Optimization-Based Controllers", "Optimization 기반 제어기의 비교")}</h2>
            <table>
                <thead><tr><th>{t("Method", "방법")}</th><th>Dynamics</th><th>{t("Constraints", "제약")}</th><th>{t("Computation", "계산 시점")}</th></tr></thead>
                <tbody>
                    <tr><th>LQR</th><td>{t("linear", "선형")}</td><td>{t("none", "없음")}</td><td>{t("offline, one gain", "offline, gain 하나")}</td></tr>
                    <tr><th>iLQR</th><td>{t("nonlinear", "비선형")}</td><td>{t("none in the basic form", "기본형에는 없음")}</td><td>{t("a trajectory and gains, offline", "offline에서 trajectory와 gain")}</td></tr>
                    <tr><th>{t("MPC (linear)", "MPC(선형)")}</th><td>{t("linear", "선형")}</td><td>{t("inputs and states", "입력과 상태")}</td><td>{t("a QP at every step", "step마다 QP 하나")}</td></tr>
                    <tr><th>CBF-QP</th><td>control-affine</td><td>{t("safe set and inputs", "safe set과 입력")}</td><td>{t("a small QP at every step", "step마다 작은 QP 하나")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The guarantees differ as well. LQR stabilises the linear model from every state. MPC does so from every feasible state if the terminal cost and the terminal set are chosen suitably. A CBF-QP guarantees that the safe set is not left but not that the goal is reached. iLQR gives a
                locally optimal trajectory at best, and its gains are valid near that trajectory. All four rely on the model, so each page also examines what happens when its assumptions fail.
            </p>} ko={<p>
                보장하는 내용도 다르다. LQR은 모든 상태에서 선형 모델을 안정화한다. MPC는 terminal cost와 terminal set을 적절히 정하면 모든 feasible state에서 안정화한다. CBF-QP는 safe set을 벗어나지 않음을 보장하지만 목표에 도달함을 보장하지는
                않는다. iLQR로 얻는 것은 기껏해야 locally optimal trajectory이며, 그 gain은 이 trajectory 근처에서만 유효하다. 네 방법 모두 모델에 의존하므로, 각 페이지에서는 가정이 성립하지 않을 때 어떤 일이 일어나는지도 다룬다.
            </p>}/>
            <T en={<p>
                The CBF page uses the QP and the KKT conditions of the first section and the Lyapunov functions of the page on stability. It can be read without LQR and MPC.
            </p>} ko={<p>
                CBF 페이지는 첫 대분류의 QP와 KKT 조건, stability 페이지의 Lyapunov function을 이용한다. LQR과 MPC 페이지는 먼저 읽지 않아도 된다.
            </p>}/>

            <PageTable section="safety" questions={{
                "cbf": {en: "How is an existing controller modified so that the state stays in a safe set?", ko: "기존 제어기를 어떻게 수정하면 상태가 safe set에 머무는가?"},
            }}/>
            <References works={["blanchini", "ames"]}/>
        </>
    )
}

export default Safety
