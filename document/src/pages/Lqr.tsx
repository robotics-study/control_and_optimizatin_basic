import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import Algorithm from "../ui/Algorithm"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import LqrLab from "../views/LqrLab"
import python from "../../../python/copt/control/lqr.py?raw"
import typescript from "../engine/lqr.ts?raw"

const Lqr = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                The linear quadratic regulator (LQR) is the optimal controller for linear dynamics and a quadratic cost (Kalman, 1960). The solution is
                a constant feedback gain, computed once offline. It balances the cart-pole on this page, and its cost matrix reappears as the
                terminal cost of MPC.
            </p>} ko={<p>
                LQR(linear quadratic regulator)은 선형 dynamics와 2차 비용에 대한 최적 제어기이다(Kalman, 1960). 해는 상수 feedback gain이며 미리
                한 번만 계산한다. 이 페이지에서는 LQR로 cart-pole의 균형을 잡는다. 여기서 구한 비용 행렬은 MPC의 terminal cost로 다시 쓰인다.
            </p>}/>

            <h2>{t("Formulation", "정식화")}</h2>
            <Equation x="\min_{u_0, u_1, \dots} \; \sum_{k=0}^{\infty} \big( x_k^\top Q x_k + u_k^\top R u_k \big) \quad \text{s.t.} \quad x_{k+1} = A x_k + B u_k" terms={[
                ["x_k", t("state at step k: cart position, pole angle and their rates", "step k의 상태. 카트의 위치, 막대의 각도와 각각의 속도")], ["u_k", t("force on the cart", "카트에 가하는 힘")],
                ["A, B", t("dynamics linearised at the upright state, exactly discretised with 0.05 s", "upright position에서 선형화하고 0.05초로 정확히 이산화한 dynamics")],
                ["Q", t("positive semidefinite state cost", "positive semidefinite인 상태 비용")], ["R", t("positive definite input cost", "positive definite인 입력 비용")],
            ]}/>

            <h2>{t("Riccati Equation", "Riccati equation")}</h2>
            <T en={<p>
                Dynamic programming reduces the infinite sum to one step. Assume that the optimal cost from a state is quadratic,{" "}
                <M x="V(x) = x^\top P x"/>. The Bellman equation then reads
            </p>} ko={<p>
                Dynamic programming을 쓰면 무한합이 한 step의 문제로 바뀐다. 어떤 상태에서의 최적 비용이 2차 함수{" "}
                <M x="V(x) = x^\top P x"/>라고 하면 Bellman equation은 다음과 같다.
            </p>}/>
            <Equation x="x^\top P x = \min_u \; x^\top Q x + u^\top R u + (Ax + Bu)^\top P (Ax + Bu)" terms={[
                ["P", t("new term: cost-to-go matrix", "새로 추가된 항. cost-to-go 행렬")], ["Q, R", t("state and input cost", "상태 비용과 입력 비용")], ["A, B", t("discrete dynamics", "이산 dynamics")],
            ]}/>
            <T en={<p>The right side is a convex quadratic in u. Setting its gradient to zero gives the gain, and inserting it gives an equation for P:</p>}
               ko={<p>우변은 u에 대한 convex quadratic이다. Gradient를 0으로 두면 gain을 얻고, 이를 대입하면 P에 대한 식을 얻는다.</p>}/>
            <Equation x="u = -Kx, \quad K = (R + B^\top P B)^{-1} B^\top P A, \qquad P = Q + A^\top P (A - BK)" terms={[
                ["K", t("new term: optimal feedback gain", "새로 추가된 항. 최적 feedback gain")], ["P", t("solution of the discrete algebraic Riccati equation", "discrete algebraic Riccati equation의 해")],
                ["A, B, Q, R", t("dynamics and costs as above", "위에서 정의한 dynamics와 비용")],
            ]}/>
            <T en={<p>
                The implementation starts at P = Q and applies the last equation until P stops changing. Each iteration extends the horizon by one
                step. The recursion converges to the stabilising solution if (A, B) is stabilisable and Q detects every unstable mode.
            </p>} ko={<p>
                구현에서는 P = Q에서 시작하여 P가 변하지 않을 때까지 마지막 식을 반복한다. 반복할 때마다 horizon이 한 step 늘어난다. (A, B)가
                stabilisable이고 불안정한 mode가 모두 Q를 통해 드러나면(detectable) 이 재귀식은 안정화하는 해로 수렴한다.
            </p>}/>

            <h2>{t("Properties", "성질")}</h2>
            <T en={<p>
                V decreases along the closed loop by <M x="x^\top (Q + K^\top R K) x"/> per step, so P is also a Lyapunov matrix. Only the ratio of Q
                to R matters. Scaling both by the same factor changes P but not K. A small R permits large forces and gives a fast response.
            </p>} ko={<p>
                Closed loop에서 V는 step마다 <M x="x^\top (Q + K^\top R K) x"/>만큼 감소하므로 P는 Lyapunov 행렬이기도 하다. 결과는 Q와 R의 비율에만
                의존한다. 둘을 같은 배수로 키우면 P는 변하지만 K는 변하지 않는다. R이 작으면 큰 힘을 허용하여 응답이 빨라진다.
            </p>}/>

            <h2>{t("Robustness", "Robustness")}</h2>
            <T en={<p>
                For a single input, the continuous-time LQR has a phase margin of at least 60° and stays stable if the loop gain is multiplied by
                any factor above 1/2 (Safonov and Athans, 1977). These guarantees do not carry over to the discrete-time LQR. Table 1 lists the
                spectral radius of the linearised cart-pole for the gain K of this page. The loop is stable for gain factors between 0.48 and 3.68, tested in steps of 0.01.
            </p>} ko={<p>
                입력이 하나인 continuous-time LQR은 phase margin이 60° 이상이며, loop gain에 1/2보다 큰 어떤 배수를 곱해도 안정하다(Safonov and
                Athans, 1977). 이 보장은 discrete-time LQR에는 그대로 적용되지 않는다. 표 1은 이 페이지의 gain K를 쓴 선형화 모델의 spectral
                radius이다. Gain에 곱하는 배수를 0.01 간격으로 바꾸면 0.48–3.68에서 안정하다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Input delay in sampling periods of 0.05 s", "표 1. Sampling period 0.05 s를 단위로 한 input delay")}</caption>
                <thead><tr><th>{t("delay (samples)", "delay (sample)")}</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead>
                <tbody><tr><th>{t("spectral radius", "spectral radius")}</th><td>0.942</td><td>0.946</td><td>1.080</td><td>1.162</td></tr></tbody>
            </table>
            <T en={<p>A delay of two samples, 0.1 s, makes the loop unstable. If the delay is known, the delayed inputs can be added to the state before the LQR is computed.</p>}
               ko={<p>두 sample, 즉 0.1 s의 delay가 있으면 loop가 불안정해진다. Delay를 알고 있으면 지연된 입력을 상태에 추가하여 LQR을 계산할 수 있다.</p>}/>

            <Algorithm code={`def lqr(A, B, Q, R):
    P ← Q                                               # 1
    repeat:
        K ← (R + BᵀPB)⁻¹ BᵀPA                           # 2
        P_new ← Q + AᵀP(A − BK)                         # 3
        if P_new ≈ P: return K, P_new                   # 4
        P ← P_new`} steps={[
                {
                    en: "The iteration starts from the cost of a horizon with a single state term.",
                    ko: "상태 비용 한 항만 있는 horizon의 비용에서 시작한다.",
                },
                {
                    en: "K minimises the Bellman equation for the current P.",
                    ko: "현재 P에 대해 Bellman equation의 최소화 문제를 풀어 K를 얻는다.",
                },
                {
                    en: "Substituting the minimiser gives the cost matrix of a horizon that is one step longer.",
                    ko: "Minimizer를 대입하면 horizon이 한 step 더 긴 문제의 cost matrix가 된다.",
                },
                {
                    en: "If (A, B) is stabilizable and (A, Q) is detectable, P converges to the stabilising solution of the Riccati equation. K is then computed once and used at every step.",
                    ko: "(A, B)가 stabilizable이고 (A, Q)가 detectable이면 P는 Riccati equation의 stabilizing solution으로 수렴한다. K는 한 번만 계산하여 모든 step에서 쓴다.",
                },
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><LqrLab/></DemoBoundary>
            <T en={<p>
                From a tilted start the cart first moves in the direction of the lean and afterwards returns to the origin. To move back it must
                first tilt the pole towards the origin. No gain can avoid this order, which becomes important once the track is bounded.
            </p>} ko={<p>
                막대가 기운 상태에서 시작하면 카트는 먼저 기운 쪽으로 움직이고, 그다음 원점으로 돌아온다. 돌아오려면 먼저 막대를 원점 쪽으로
                기울여야 한다. 어떤 gain을 써도 이 순서를 피할 수 없으며, 트랙의 길이가 제한되면 이 점이 중요해진다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Optimality holds for the linear model and without constraints. Far from the upright state the linearisation is wrong, and input saturation removes both optimality and the stability guarantee. MPC treats limits explicitly, and iLQR treats the nonlinear
                dynamics.
            </p>} ko={<p>
                Optimality는 선형 모델에서 제약이 없을 때만 성립한다. Upright position에서 멀어지면 linearization이 맞지 않으며, 입력에 saturation이 있으면 optimality와 안정성이 모두 보장되지 않는다. MPC는 제한을 직접 다루고, iLQR은 비선형 dynamics를 다룬다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/control/lqr.py", code: python}, {path: "document/src/engine/lqr.ts", code: typescript}]}/>
            <References works={["kalman", "safonov", "murray"]}/>
        </>
    )
}

export default Lqr
