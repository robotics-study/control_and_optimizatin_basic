import {T, useTr} from "../../i18n"
import {Equation} from "../../ui/math"
import PageTable from "../../ui/PageTable"

const Optimal = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The controllers in this section are defined by an optimization problem. The designer specifies a cost, a model and constraints, and the
                input follows from the solution. The methods differ in when the problem is solved and in which models and constraints they allow.
            </p>} ko={<p>
                이 대분류의 제어기는 optimization problem으로 정의된다. 설계자가 비용, 모델, 제약을 정하면 그 해에서 입력을 얻는다. 방법에 따라 문제를 푸는
                시점과 다룰 수 있는 모델, 제약이 다르다.
            </p>}/>

            <h2>{t("Optimal Control Problem", "Optimal control problem")}</h2>
            <Equation x="\min_{u_0, \dots, u_{N-1}} \; \sum_{k=0}^{N-1} \ell(x_k, u_k) + V_f(x_N) \quad \text{s.t.} \quad x_{k+1} = f(x_k, u_k), \;\; x_k \in \mathcal{X}, \;\; u_k \in \mathcal{U}" terms={[
                ["x_k, u_k", t("state and input at step k", "step k의 상태와 입력")],
                ["\\ell", t("stage cost", "stage cost")],
                ["V_f", t("terminal cost", "terminal cost")],
                ["N", t("horizon length", "horizon의 길이")],
                ["f", t("discrete-time dynamics", "discrete-time dynamics")],
                ["\\mathcal{X}, \\mathcal{U}", t("admissible states and inputs", "허용되는 상태와 입력의 집합")],
            ]}/>

            <h2>{t("Comparison", "비교")}</h2>
            <table>
                <thead><tr><th>{t("Method", "방법")}</th><th>{t("Dynamics", "Dynamics")}</th><th>{t("Constraints", "제약")}</th><th>{t("Computation", "계산 시점")}</th></tr></thead>
                <tbody>
                    <tr><th>LQR</th><td>{t("linear", "선형")}</td><td>{t("none", "없음")}</td><td>{t("offline, one gain", "offline, gain 하나")}</td></tr>
                    <tr><th>{t("MPC (linear)", "MPC(선형)")}</th><td>{t("linear", "선형")}</td><td>{t("inputs and states", "입력과 상태")}</td><td>{t("a QP at every step", "step마다 QP 하나")}</td></tr>
                    <tr><th>CBF-QP</th><td>control-affine</td><td>{t("safe set and inputs", "safe set과 입력")}</td><td>{t("a small QP at every step", "step마다 작은 QP 하나")}</td></tr>
                    <tr><th>iLQR</th><td>{t("nonlinear", "비선형")}</td><td>{t("none in the basic form", "기본형에는 없음")}</td><td>{t("a trajectory and gains, offline", "offline에서 trajectory와 gain")}</td></tr>
                </tbody>
            </table>

            <PageTable section="optimal" questions={{
                "lqr": {en: "Which linear feedback minimises a quadratic cost?", ko: "Quadratic cost를 최소로 하는 linear feedback은 무엇인가?"},
                "mpc": {en: "How are limits on inputs and states taken into account?", ko: "입력과 상태의 제한을 어떻게 반영하는가?"},
                "cbf": {en: "How is an existing controller modified so that the state stays in a safe set?", ko: "기존 제어기를 어떻게 수정하면 상태가 safe set에 머무는가?"},
                "ilqr": {en: "How is a trajectory of a nonlinear system optimised?", ko: "비선형 시스템의 trajectory를 어떻게 최적화하는가?"},
            }}/>
        </>
    )
}

export default Optimal
