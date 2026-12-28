import {T, useTr} from "../../i18n"
import {Equation, M} from "../../ui/math"
import PageTable from "../../ui/PageTable"
import References from "../../ui/References"
import {Example} from "../../ui/Statement"

const Predictive = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                Limits on inputs and states make the optimal policy of the previous section hard to compute in advance. Model predictive control (MPC) computes the optimal input sequence for the present state only, applies its first input
                and repeats the computation at the next sampling instant with the newly measured state.
            </p>} ko={<p>
                입력과 상태에 제한이 있으면 앞 대분류의 최적 policy를 미리 계산하기 어렵다. Model predictive control(MPC)은 현재 상태에 대한 최적 input sequence만 계산하여 첫 입력을 적용하고, 다음 sampling instant에 새로 측정한 상태로
                계산을 반복한다.
            </p>}/>

            <h2>{t("Receding Horizon", "Receding horizon")}</h2>
            <Equation x="\begin{gathered} \min_{u_0, \dots, u_{N-1}} \; \sum_{k=0}^{N-1} \ell(x_k, u_k) + V_f(x_N) \\ \text{s.t.} \quad x_{k+1} = f(x_k, u_k), \quad x_k \in \mathcal{X}, \quad u_k \in \mathcal{U}, \quad x_0 = x(t) \end{gathered}" terms={[
                ["x(t)", t("new term: state measured at the present sampling instant t", "새로 추가된 항. 현재 sampling instant t에 측정한 상태")],
                ["x_k, u_k", t("predicted state and input, k steps ahead", "k step 뒤의 예측 상태와 입력")],
                ["N", t("horizon length", "horizon의 길이")],
                ["\\ell, V_f", t("stage cost and terminal cost", "stage cost와 terminal cost")],
                ["f", t("discrete-time dynamics", "discrete-time dynamics")],
                ["\\mathcal{X}, \\mathcal{U}", t("admissible states and inputs", "허용되는 상태와 입력의 집합")],
            ]}/>
            <T en={<p>
                This is the optimal control problem of the previous section with the measured state as the initial state. The solution is an input sequence, but the repetition turns it into a feedback law, because <M x="u_0"/> depends on x(t). For linear dynamics, quadratic
                costs and linear inequalities the problem is a convex QP. The cost-to-go after the horizon is approximated by <M x="V_f"/>, for which the LQR solution is the common choice.
            </p>} ko={<p>
                앞 대분류의 optimal control problem에서 초기 상태를 측정한 상태로 바꾼 것이다. 해는 input sequence이지만 <M x="u_0"/>가 x(t)에 따라 정해지므로, 계산을 반복하면 feedback law가 된다. Dynamics가 선형이고 비용이 2차이며 제약이 선형 부등식이면 이 문제는
                convex QP이다. Horizon 이후의 cost-to-go는 <M x="V_f"/>로 근사하며, 보통 LQR의 해를 쓴다.
            </p>}/>

            <h2>Feasibility</h2>
            <T en={<p>
                A violation of the state constraint can be unavoidable several steps before it occurs. Whether the controller notices this in time depends on the horizon.
            </p>} ko={<p>
                상태 제약의 위반은 실제로 일어나기 몇 step 전에 이미 피할 수 없게 되기도 한다. 제어기가 이를 제때 알아내는지는 horizon에 달려 있다.
            </p>}/>
            <Example title={t("an unstable scalar system", "불안정한 1차 시스템")}>
                <T en={<p>
                    Let <M x="x_{k+1} = 2x_k + u_k"/> with |u| ≤ 1 and |x| ≤ 2, starting at 1.1. The strongest admissible correction u = −1 gives 1.2, 1.4, 1.8 and 2.6, so the state constraint is violated after four steps whatever the controller does. With N = 1 the
                    problem is still feasible at 1.1, 1.2 and 1.4 and becomes infeasible only at 1.8. With N = 4 it is infeasible at the start. Only states with |x| ≤ 1 can be kept inside the constraints for all time. There u = −x is admissible and leaves the state unchanged.
                </p>} ko={<p>
                    <M x="x_{k+1} = 2x_k + u_k"/>, |u| ≤ 1, |x| ≤ 2이고 1.1에서 시작한다고 하자. 허용되는 가장 큰 보정 u = −1을 계속 쓰면 상태는 1.2, 1.4, 1.8, 2.6이 되므로, 어떤 제어기를 쓰더라도 네 step 뒤에는 상태 제약을 위반한다. N = 1이면 1.1, 1.2, 1.4에서는 문제가
                    feasible이고 1.8에서야 infeasible이 된다. N = 4이면 처음부터 infeasible이다. 제약 안에 계속 머물 수 있는 상태는 |x| ≤ 1뿐이다. 이 범위에서는 u = −x를 쓸 수 있고 상태가 변하지 않는다.
                </p>}/>
            </Example>
            <T en={<p>
                A feasible problem at one instant thus does not imply a feasible problem at the next one. A terminal set in which a known controller satisfies all constraints restores this property, and a suitable terminal cost makes the closed loop stable. Both
                conditions are stated on the MPC page and proved on the page on invariant sets. They require the LQR solution, the interior-point QP solver and the Lyapunov functions of the earlier sections.
            </p>} ko={<p>
                따라서 한 시점에서 문제가 feasible이어도 다음 시점에서 feasible이라는 보장은 없다. 모든 제약을 지키는 제어기를 알고 있는 terminal set을 두면 이 성질이 보장되고, terminal cost를 적절히 정하면 closed loop가 안정하다. 두 조건은 MPC 페이지에서 설명하고 invariant set 페이지에서 증명하며,
                앞에서 다룬 LQR의 해, interior-point QP solver, Lyapunov function을 이용한다.
            </p>}/>

            <PageTable section="mpc" questions={{
                "mpc": {en: "How are limits on inputs and states taken into account?", ko: "입력과 상태의 제한을 어떻게 반영하는가?"},
                "mpc-invariant-sets": {en: "From which states is the problem feasible at every step, and why is the closed loop stable?", ko: "어떤 상태에서 시작해야 모든 step에서 문제가 feasible이며, closed loop는 왜 안정한가?"},
                "nonlinear-mpc": {en: "How is the problem solved in time when the prediction uses the nonlinear dynamics?", ko: "예측에 비선형 dynamics를 쓸 때 문제를 어떻게 제시간에 푸는가?"},
            }}/>
            <References works={["rawlings", "mayne"]}/>
        </>
    )
}

export default Predictive
