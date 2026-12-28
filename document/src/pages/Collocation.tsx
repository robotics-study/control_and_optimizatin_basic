import {Link} from "react-router-dom"
import {T, useTr} from "../i18n"
import Algorithm from "../ui/Algorithm"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import {useTo} from "../ui/Shell"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import CollocationLab from "../views/CollocationLab"
import SparsityFigure from "../views/SparsityFigure"
import python from "../../../python/copt/control/transcription.py?raw"
import stages from "../../../python/copt/convex/stages.py?raw"
import typescript from "../engine/transcription.ts?raw"

const Collocation = () => {
    const t = useTr()
    const to = useTo()
    return (
        <>
            <T en={<p>
                <Link to={to("/algo/ilqr")}>iLQR</Link> optimizes the inputs only and obtains the states by a rollout. Limits on the states and unstable dynamics are difficult for it. Direct transcription makes the states unknowns as well and turns the optimal control problem into a nonlinear program, in which the dynamics are equality constraints.
                This page derives multiple shooting, trapezoidal collocation and Hermite-Simpson collocation, proves their order of accuracy, shows the structure that makes the program solvable in linear time in the number of intervals, and relates its multipliers to the costate of the{" "}
                <Link to={to("/algo/minimum-principle")}>minimum principle</Link>. The example is the swing-up of a cart-pole on a short track.
            </p>} ko={<p>
                <Link to={to("/algo/ilqr")}>iLQR</Link>은 입력만 최적화하고 상태는 rollout으로 구한다. 그래서 상태에 제한이 있거나 dynamics가 불안정하면 다루기 어렵다. Direct transcription은 상태도 미지수로 두어 optimal control problem을 nonlinear program으로 바꾸며, dynamics는 등식 제약이 된다. 이 페이지에서는 multiple shooting, trapezoidal collocation, Hermite-Simpson
                collocation을 유도하고 정확도의 차수를 증명한다. 또한 구간 수에 비례하는 시간에 문제를 풀 수 있게 하는 구조를 보이고, multiplier와 <Link to={to("/algo/minimum-principle")}>minimum principle</Link>의 costate 사이의 관계를 유도한다. 예제는 짧은 track 위에서 하는 cart-pole swing-up이다.
            </p>}/>

            <h2>{t("Problem Statement", "문제 설정")}</h2>
            <Equation x="\begin{gathered} \min_{x(\cdot),\, u(\cdot)} \; \int_0^T \ell(x, u)\,dt + \varphi(x(T)) \\ \text{s.t.} \quad \dot x = f(x, u), \quad x(0) = \hat x, \quad g(x, u) \le 0 \end{gathered}" terms={[
                ["x(t), u(t)", t("state in ℝⁿ and input in ℝᵐ, functions of time", "시간의 함수인 상태(ℝⁿ)와 입력(ℝᵐ)")], ["\\ell, \\varphi", t("running cost and terminal cost", "running cost와 terminal cost")], ["f", t("continuous-time dynamics", "continuous-time dynamics")],
                ["\\hat x", t("given initial state", "주어진 초기 상태")], ["g", t("limits on states and inputs", "상태와 입력의 제한")], ["T", t("final time", "최종 시각")],
            ]}/>
            <T en={<p>
                The unknowns are functions. An indirect method first derives the optimality conditions of this problem and then discretizes the resulting boundary value problem. A direct method discretizes first and solves a finite-dimensional optimization problem (Betts 1998). The time axis is divided by a mesh, and at each of its nodes the state is an unknown.
            </p>} ko={<p>
                미지수가 함수이다. Indirect method는 이 문제의 최적성 조건을 먼저 유도한 다음 거기서 얻은 boundary value problem을 이산화한다. Direct method는 먼저 이산화하고 유한 차원의 최적화 문제를 푼다(Betts 1998). 시간축을 mesh로 나누고, 각 node의 상태를 미지수로 둔다.
            </p>}/>
            <Definition title={t("mesh and defect", "mesh와 defect")}>
                <Equation x="\begin{gathered} 0 = t_0 < t_1 < \dots < t_N = T, \qquad h_k = t_{k+1} - t_k, \\ \zeta_k = x_k + F_k(x_k, x_{k+1}, u) - x_{k+1} \end{gathered}" terms={[
                    ["t_k, h_k", t("new term: nodes of the mesh and length of interval k", "새로 추가된 항. mesh의 node와 구간 k의 길이")], ["x_k", <T en={<><b>new term:</b> unknown state at the node t<sub>k</sub></>} ko={<><b>새로 추가된 항.</b> node에서의 상태. 미지수이다</>}/>],
                    ["F_k", t("new term: approximation of the integral of f over interval k", "새로 추가된 항. 구간 k에서 f의 적분을 근사한 값")], ["\\zeta_k", t("new term: defect of interval k", "새로 추가된 항. 구간 k의 defect")], ["N", t("number of intervals", "구간의 수")],
                ]}/>
                <T en={<p>The nonlinear program requires <M x="\zeta_k = 0"/> for k = 0, …, N − 1. The methods below differ in <M x="F_k"/> and in the input they assume between the nodes.</p>}
                   ko={<p>Nonlinear program은 k = 0, …, N − 1에서 <M x="\zeta_k = 0"/>을 요구한다. 아래의 방법들은 <M x="F_k"/>와 node 사이에서 가정하는 입력이 다르다.</p>}/>
            </Definition>

            <h2>{t("Single and Multiple Shooting", "Single shooting과 multiple shooting")}</h2>
            <T en={<p>
                In shooting the input is a constant <M x="u_k"/> on every interval, and an integration method maps <M x="x_k"/> to the end of the interval. Here this is one step of the fourth-order Runge-Kutta method, <M x="\Phi_k(x_k, u_k)"/>.
            </p>} ko={<p>
                Shooting에서는 구간마다 입력을 상수 <M x="u_k"/>로 두고, 적분법으로 <M x="x_k"/>에서 구간의 끝 상태를 구한다. 여기서는 4차 Runge-Kutta method 한 step <M x="\Phi_k(x_k, u_k)"/>를 쓴다.
            </p>}/>
            <T en={<ul>
                <li><b>Single shooting.</b> The states are eliminated by <M x="x_{k+1} = \Phi_k(x_k, u_k)"/>. Only the inputs remain as unknowns, as in iLQR.</li>
                <li><b>Multiple shooting</b> (Bock and Plitt 1984). The states at the nodes stay in the program, and the defects are <M x="\zeta_k = \Phi_k(x_k, u_k) - x_{k+1}"/>.</li>
            </ul>} ko={<ul>
                <li><b>Single shooting.</b> <M x="x_{k+1} = \Phi_k(x_k, u_k)"/>로 상태를 소거한다. iLQR처럼 입력만 미지수로 남는다.</li>
                <li><b>Multiple shooting</b>(Bock and Plitt 1984). Node의 상태를 미지수로 남기며, defect는 <M x="\zeta_k = \Phi_k(x_k, u_k) - x_{k+1}"/>이다.</li>
            </ul>}/>
            <T en={<p>
                Both have the same solutions, but Newton's method behaves differently on them. In single shooting the effect of an early input on the last state is a product of Jacobians over the whole horizon:
            </p>} ko={<p>
                두 문제의 해는 같지만 Newton's method의 거동은 다르다. Single shooting에서 앞쪽 입력이 마지막 상태에 주는 영향은 horizon 전체에 걸친 Jacobian의 곱이다.
            </p>}/>
            <Equation x="\frac{\partial x_N}{\partial u_k} = A_{N-1} A_{N-2} \cdots A_{k+1} B_k, \qquad A_j = \frac{\partial \Phi_j}{\partial x}, \quad B_j = \frac{\partial \Phi_j}{\partial u}" terms={[
                ["A_j, B_j", t("new term: Jacobians of one integration step", "새로 추가된 항. 적분 한 step의 Jacobian")], ["x_N, u_k", t("last state and input of interval k", "마지막 상태와 구간 k의 입력")],
            ]}/>
            <T en={<p>
                Near the upright state the linearized pole has the unstable eigenvalue 4.43 s⁻¹. Over 3 s a disturbance grows by the factor e<sup>13.3</sup> ≈ 6 · 10⁵, over one of 30 intervals only by 1.56. Multiple shooting works with the second factor. It also accepts a first guess for the states, for example a straight line to the goal, although this guess satisfies no dynamics.
            </p>} ko={<p>
                Upright position에서 선형화한 막대의 불안정한 eigenvalue는 4.43 s⁻¹이다. 3 s 동안 disturbance는 e<sup>13.3</sup> ≈ 6 · 10⁵배로 커지지만, 30개로 나눈 구간 하나에서는 1.56배만 커진다. Multiple shooting의 Jacobian에는 이 작은 배율만 나타난다. 또한 상태의 초깃값을 직접 줄 수 있다. 예를 들어 dynamics를 만족하지 않는, 목표까지의 직선도 쓸 수 있다.
            </p>}/>

            <h2>{t("Collocation", "Collocation")}</h2>
            <T en={<p>
                Collocation replaces the simulation by a polynomial for each interval that satisfies the differential equation at selected points. Integrating <M x="\dot x = f"/> over an interval gives <M x="x_{k+1} - x_k = \int f\,dt"/>, and a quadrature rule for the integral gives the defect. Let <M x="f_k = f(x_k, u_k)"/>, where <M x="u_k"/> is now the input at the node.
            </p>} ko={<p>
                Collocation은 시뮬레이션 대신, 정해진 점에서 미분방정식을 만족하는 다항식을 구간마다 쓴다. <M x="\dot x = f"/>를 한 구간에서 적분하면 <M x="x_{k+1} - x_k = \int f\,dt"/>이고, 적분을 구적법으로 근사하면 defect를 얻는다. <M x="f_k = f(x_k, u_k)"/>라고 하며, 여기서 <M x="u_k"/>는 node에서의 입력이다.
            </p>}/>
            <h3>{t("Trapezoidal", "Trapezoidal")}</h3>
            <T en={<p>If f varies linearly over the interval, its integral is the area of a trapezoid:</p>} ko={<p>구간에서 f가 선형으로 변한다고 하면 적분은 사다리꼴의 넓이이다.</p>}/>
            <Equation x="\zeta_k = x_k + \frac{h_k}{2}\,(f_k + f_{k+1}) - x_{k+1}" terms={[
                ["\\zeta_k", t("defect of interval k", "구간 k의 defect")], ["f_k, f_{k+1}", t("dynamics at the two nodes", "두 node에서의 dynamics")], ["x_k, x_{k+1}", t("states at the two nodes", "두 node의 상태")], ["h_k", t("length of the interval", "구간의 길이")],
            ]}/>
            <T en={<p>
                Between the nodes the input is linear and the state is the integral of the linear f, a parabola: <M x="x(t_k + \tau) = x_k + \tau f_k + \tfrac{\tau^2}{2h_k}(f_{k+1} - f_k)"/>.
            </p>} ko={<p>
                Node 사이에서 입력은 선형이고, 상태는 선형인 f를 적분한 포물선 <M x="x(t_k + \tau) = x_k + \tau f_k + \tfrac{\tau^2}{2h_k}(f_{k+1} - f_k)"/>이다.
            </p>}/>
            <h3>Hermite-Simpson</h3>
            <T en={<p>
                Simpson's rule integrates a parabola through f at the two nodes and at the midpoint. The input <M x="u_{k+1/2}"/> at the midpoint is a further unknown. The state there is taken from the cubic with the values <M x="x_k, x_{k+1}"/> and the slopes <M x="f_k, f_{k+1}"/>, the Hermite interpolant:
            </p>} ko={<p>
                Simpson's rule은 두 node와 중점에서 f의 값을 지나는 포물선을 적분한다. 중점의 입력 <M x="u_{k+1/2}"/>는 추가된 미지수이다. 중점의 상태는 양 끝에서 값이 <M x="x_k, x_{k+1}"/>, 기울기가 <M x="f_k, f_{k+1}"/>인 3차 다항식, 곧 Hermite interpolant에서 구한다.
            </p>}/>
            <Equation x="\begin{aligned} x_{k+1/2} &= \frac{x_k + x_{k+1}}{2} + \frac{h_k}{8}\,(f_k - f_{k+1}) \\ \zeta_k &= x_k + \frac{h_k}{6}\,\big(f_k + 4 f(x_{k+1/2}, u_{k+1/2}) + f_{k+1}\big) - x_{k+1} \end{aligned}" terms={[
                ["x_{k+1/2}", t("new term: state at the midpoint, eliminated by this formula", "새로 추가된 항. 중점의 상태. 이 식으로 소거한다")], ["u_{k+1/2}", t("new term: input at the midpoint, an unknown", "새로 추가된 항. 중점의 입력. 미지수이다")],
                ["\\zeta_k", t("defect of interval k", "구간 k의 defect")], ["f_k, f_{k+1}", t("dynamics at the two nodes", "두 node에서의 dynamics")], ["h_k", t("length of the interval", "구간의 길이")], ["x_k, x_{k+1}", t("states at the two nodes", "두 node의 상태")],
            ]}/>
            <Proof title={t("midpoint of the cubic", "3차 다항식의 중점")}>
                <T en={<p>
                    With s = τ/h let <M x="p(s) = x_k + h(f_k s + b s^2 + c s^3)"/>. The slope at s = 1 gives <M x="2b + 3c = f_{k+1} - f_k"/> and the value gives <M x="b + c = r - f_k"/> with <M x="r = (x_{k+1} - x_k)/h"/>. Hence <M x="b = 3r - 2f_k - f_{k+1}"/> and <M x="c = f_k + f_{k+1} - 2r"/>. At s = ½,{" "}
                    <M x="p = x_k + h\big(\tfrac{f_k}{2} + \tfrac{b}{4} + \tfrac{c}{8}\big) = x_k + h\big(\tfrac{r}{2} + \tfrac{f_k - f_{k+1}}{8}\big)"/>, which is the first line. Its slope at the midpoint is <M x="\tfrac{3}{2} r - \tfrac14 (f_k + f_{k+1})"/>. Setting it equal to <M x="f(x_{k+1/2}, u_{k+1/2})"/> gives exactly <M x="\zeta_k = 0"/>. The
                    cubic thus satisfies the differential equation at both nodes and at the midpoint (Hargraves and Paris 1987). ∎
                </p>} ko={<p>
                    s = τ/h로 두고 <M x="p(s) = x_k + h(f_k s + b s^2 + c s^3)"/>라고 하자. s = 1에서 기울기 조건은 <M x="2b + 3c = f_{k+1} - f_k"/>, 값의 조건은 <M x="r = (x_{k+1} - x_k)/h"/>로 쓰면 <M x="b + c = r - f_k"/>이다. 따라서 <M x="b = 3r - 2f_k - f_{k+1}"/>, <M x="c = f_k + f_{k+1} - 2r"/>이다. s = ½에서{" "}
                    <M x="p = x_k + h\big(\tfrac{f_k}{2} + \tfrac{b}{4} + \tfrac{c}{8}\big) = x_k + h\big(\tfrac{r}{2} + \tfrac{f_k - f_{k+1}}{8}\big)"/>이므로 첫째 줄을 얻는다. 중점의 기울기는 <M x="\tfrac{3}{2} r - \tfrac14 (f_k + f_{k+1})"/>이고, 이를 <M x="f(x_{k+1/2}, u_{k+1/2})"/>와 같다고 두면 정확히 <M x="\zeta_k = 0"/>이 된다. 곧 이
                    3차 다항식은 두 node와 중점에서 미분방정식을 만족한다(Hargraves and Paris 1987). ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The running cost is integrated with the same rule as the dynamics: weights h/2, h/2 for the trapezoidal method and h/6, 4h/6, h/6 for Hermite-Simpson. Multiple shooting uses <M x="h_k\,\ell(x_k, u_k)"/> here, so that its program equals the discrete-time problem of iLQR.
            </p>} ko={<p>
                Running cost는 dynamics와 같은 구적법으로 적분한다. 가중치는 trapezoidal에서 h/2, h/2이고 Hermite-Simpson에서 h/6, 4h/6, h/6이다. Multiple shooting에서는 iLQR의 discrete-time 문제와 같아지도록 <M x="h_k\,\ell(x_k, u_k)"/>를 쓴다.
            </p>}/>
            <Example title={t("one interval of a scalar equation", "scalar 방정식의 한 구간")}>
                <T en={<p>
                    Let <M x="\dot x = x"/>, <M x="x_0 = 1"/> and h = 1. The exact value is e = 2.71828. The trapezoidal defect <M x="1 + \tfrac12(1 + x_1) - x_1 = 0"/> gives <M x="x_1 = 3"/>. For Hermite-Simpson the midpoint is <M x="x_{1/2} = \tfrac{1 + x_1}{2} + \tfrac{1 - x_1}{8} = 0.625 + 0.375\,x_1"/>, and{" "}
                    <M x="1 + \tfrac16(1 + 2.5 + 1.5\,x_1 + x_1) - x_1 = 0"/> gives <M x="x_1 = 19/7 = 2.71429"/>. The errors are 0.28 and −0.0040. A step of the explicit Euler method gives 2.
                </p>} ko={<p>
                    <M x="\dot x = x"/>, <M x="x_0 = 1"/>, h = 1이라고 하자. 정확한 값은 e = 2.71828이다. Trapezoidal defect <M x="1 + \tfrac12(1 + x_1) - x_1 = 0"/>에서 <M x="x_1 = 3"/>이다. Hermite-Simpson에서는 중점이 <M x="x_{1/2} = \tfrac{1 + x_1}{2} + \tfrac{1 - x_1}{8} = 0.625 + 0.375\,x_1"/>이고,{" "}
                    <M x="1 + \tfrac16(1 + 2.5 + 1.5\,x_1 + x_1) - x_1 = 0"/>에서 <M x="x_1 = 19/7 = 2.71429"/>이다. 오차는 각각 0.28과 −0.0040이다. Explicit Euler method 한 step의 결과는 2이다.
                </p>}/>
            </Example>

            <h2>{t("Order of Accuracy", "정확도의 차수")}</h2>
            <Theorem title={t("defect of an exact solution", "정확한 해의 defect")}>
                <T en={<p>Let x(t) solve <M x="\dot x = f(x, u)"/> with a smooth input. If its values are inserted, the defects are</p>} ko={<p>x(t)가 smooth한 입력에서 <M x="\dot x = f(x, u)"/>의 해라고 하자. 그 값을 넣으면 defect는 다음과 같다.</p>}/>
                <Equation x="\begin{aligned} \zeta^{\text{trap}} &= \frac{h^3}{12}\,\dddot x + O(h^4) \\ \zeta^{\text{HS}} &= h^5 \Big( \frac{x^{(5)}}{2880} - \frac{1}{576}\,\frac{\partial f}{\partial x}\,x^{(4)} \Big) + O(h^6) \end{aligned}" terms={[
                    ["\\zeta^{\\text{trap}}, \\zeta^{\\text{HS}}", t("new terms: defects of the exact solution for the two methods", "새로 추가된 항. 두 방법에서 정확한 해의 defect")], ["h", t("length of the interval", "구간의 길이")],
                    ["\\dddot x, x^{(4)}, x^{(5)}", t("time derivatives of the exact solution", "정확한 해의 시간 도함수")], ["\\partial f/\\partial x", t("Jacobian of the dynamics at the midpoint", "중점에서 dynamics의 Jacobian")],
                ]}/>
                <T en={<p>For a fixed input the error at the nodes on [0, T] is O(h²) for the trapezoidal and O(h⁴) for the Hermite-Simpson method.</p>} ko={<p>입력을 고정하면 [0, T]의 node에서 오차는 trapezoidal에서 O(h²), Hermite-Simpson에서 O(h⁴)이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        Let <M x="v = \dot x"/>, and place the origin of time at the midpoint, a = h/2. By Taylor expansion the integral over the interval is <M x="\int v = 2(va + \ddot v a^3/6 + v^{(4)} a^5/120) + \dots"/>. The trapezoidal rule gives <M x="a(v(-a) + v(a)) = 2(va + \ddot v a^3/2) + \dots"/>. The difference is <M x="\tfrac23 \ddot v a^3 = \tfrac{h^3}{12}\ddot v"/>, and since the exact solution satisfies{" "}
                        <M x="x_{k+1} - x_k = \int v"/>, this is the defect.
                    </p>
                    <p>
                        Simpson's rule gives <M x="\tfrac a3(v(-a) + 4v(0) + v(a)) = 2(va + \ddot v a^3/6 + v^{(4)}a^5/72) + \dots"/>. The difference is <M x="2a^5 v^{(4)}\big(\tfrac1{72} - \tfrac1{120}\big) = \tfrac{h^5}{2880}v^{(4)}"/>. In addition the midpoint state is not exact. The error of a cubic Hermite interpolant is <M x="x - p = \tfrac{x^{(4)}}{24}(\tau - 0)^2(\tau - h)^2"/> to leading order,
                        and at the midpoint it is <M x="\tfrac{h^4}{384}x^{(4)}"/>. The weight 4h/6 turns it into <M x="-\tfrac{4h}{6}\cdot\tfrac{h^4}{384}\,f_x x^{(4)} = -\tfrac{h^5}{576}f_x x^{(4)}"/>.
                    </p>
                    <p>
                        For the global statement subtract the equations of the exact and of the discrete solution. With the Lipschitz constant L of f the errors <M x="e_k = \|x(t_k) - x_k\|"/> satisfy <M x="e_{k+1} \le (1 + cLh)\,e_k + \|\zeta_k\|"/> for small h with a constant c. Hence <M x="e_N \le e^{cLT}\sum\|\zeta_k\|"/>, and T/h defects of size O(h<sup>p+1</sup>) sum up to O(h<sup>p</sup>). ∎
                    </p>
                </>} ko={<>
                    <p>
                        <M x="v = \dot x"/>라 하고 시간의 원점을 구간의 중점에 두며 a = h/2라고 하자. Taylor 전개로 구간의 적분은 <M x="\int v = 2(va + \ddot v a^3/6 + v^{(4)} a^5/120) + \dots"/>이다. Trapezoidal rule의 값은 <M x="a(v(-a) + v(a)) = 2(va + \ddot v a^3/2) + \dots"/>이다. 차이는 <M x="\tfrac23 \ddot v a^3 = \tfrac{h^3}{12}\ddot v"/>이다. 정확한 해는{" "}
                        <M x="x_{k+1} - x_k = \int v"/>를 만족하므로 이 차이가 defect이다.
                    </p>
                    <p>
                        Simpson's rule의 값은 <M x="\tfrac a3(v(-a) + 4v(0) + v(a)) = 2(va + \ddot v a^3/6 + v^{(4)}a^5/72) + \dots"/>이고, 차이는 <M x="2a^5 v^{(4)}\big(\tfrac1{72} - \tfrac1{120}\big) = \tfrac{h^5}{2880}v^{(4)}"/>이다. 여기에 중점 상태의 오차가 더해진다. 3차 Hermite interpolant의 오차에서 가장 큰 항은 <M x="x - p = \tfrac{x^{(4)}}{24}(\tau - 0)^2(\tau - h)^2"/>이고
                        중점에서는 <M x="\tfrac{h^4}{384}x^{(4)}"/>이다. 가중치 4h/6을 곱하면 <M x="-\tfrac{4h}{6}\cdot\tfrac{h^4}{384}\,f_x x^{(4)} = -\tfrac{h^5}{576}f_x x^{(4)}"/>가 된다.
                    </p>
                    <p>
                        전체 구간의 오차는 정확한 해와 이산화한 해의 식을 빼서 구한다. f의 Lipschitz constant를 L이라 하면 작은 h에서 오차 <M x="e_k = \|x(t_k) - x_k\|"/>는 어떤 상수 c에 대해 <M x="e_{k+1} \le (1 + cLh)\,e_k + \|\zeta_k\|"/>를 만족한다. 따라서 <M x="e_N \le e^{cLT}\sum\|\zeta_k\|"/>이고, 크기가 O(h<sup>p+1</sup>)인 defect T/h개의 합은 O(h<sup>p</sup>)이다. ∎
                    </p>
                </>}/>
            </Proof>
            <table>
                <caption><T en={<>Table 1. Defect of the exact solution <M x="x = e^{\sin t}"/> of <M x="\dot x = u x"/>, u = cos t, on one interval that starts at t = 1. Order: log₂ of the ratio to the previous row.</>} ko={<>표 1. <M x="\dot x = u x"/>, u = cos t의 정확한 해 <M x="x = e^{\sin t}"/>를 t = 1에서 시작하는 한 구간에 넣었을 때의 defect. 차수는 앞 행과의 비에 log₂를 취한 값이다.</>}/></caption>
                <thead><tr><th>h</th><th>trapezoidal</th><th>{t("order", "차수")}</th><th>Hermite-Simpson</th><th>{t("order", "차수")}</th></tr></thead>
                <tbody>
                    <tr><th>0.4</th><td>1.7 · 10⁻²</td><td>–</td><td>4.5 · 10⁻⁵</td><td>–</td></tr>
                    <tr><th>0.2</th><td>2.5 · 10⁻³</td><td>2.78</td><td>1.9 · 10⁻⁶</td><td>4.56</td></tr>
                    <tr><th>0.1</th><td>3.3 · 10⁻⁴</td><td>2.94</td><td>6.7 · 10⁻⁸</td><td>4.83</td></tr>
                    <tr><th>0.05</th><td>4.2 · 10⁻⁵</td><td>2.98</td><td>2.2 · 10⁻⁹</td><td>4.92</td></tr>
                </tbody>
            </table>
            <T en={<p>
                In the optimal control problem the input is not given but determined by the program, and its accuracy depends on the multipliers as well. This is treated below. The theorem also requires a smooth input. At a time at which a limit becomes active the input has a kink, and the order is lost on that interval.
            </p>} ko={<p>
                Optimal control problem에서는 입력이 주어지지 않고 program의 해로 정해지므로, 정확도가 multiplier에도 의존한다. 이는 아래에서 다룬다. 또한 정리는 입력이 smooth하다고 가정한다. 제한이 active가 되는 시각에는 입력의 기울기가 불연속이므로 그 구간에서는 이 차수가 성립하지 않는다.
            </p>}/>

            <h2>{t("The Nonlinear Program and Its Structure", "Nonlinear program과 그 구조")}</h2>
            <Equation x="\min_{w} \; J(w) \quad \text{s.t.} \quad \zeta(w) = 0, \;\; Gw \le h_{\text{lim}}, \qquad w = (z_0, z_1, \dots, z_N)" terms={[
                ["w", t("new term: all unknowns, ordered by time", "새로 추가된 항. 시간 순서로 놓은 모든 미지수")], ["z_k", t("new term: unknowns of stage k: state (for k > 0), input, midpoint input and slack variable", "새로 추가된 항. stage k의 미지수. 상태(k > 0), 입력, 중점의 입력, slack variable")],
                ["J", t("cost with the integral replaced by the quadrature rule", "적분을 구적법으로 바꾼 비용")], ["\\zeta(w)", t("all defects, nN equations", "모든 defect. 방정식이 nN개이다")], ["G, h_{\\text{lim}}", t("limits of the force and of the track", "힘과 track의 제한")],
            ]}/>
            <T en={<p>
                The limit of the track is written with a slack variable as on the <Link to={to("/algo/mpc")}>MPC</Link> page, |p<sub>k</sub>| ≤ p<sub>max</sub> + s<sub>k</sub>, s<sub>k</sub> ≥ 0, with the cost <M x="200(s_k + \tfrac12 s_k^2)"/>. Every linearized program is then feasible, and s<sub>k</sub> = 0 at the solution as long as the multiplier of the limit stays below 200.
            </p>} ko={<p>
                Track의 제한은 <Link to={to("/algo/mpc")}>MPC</Link> 페이지에서처럼 slack variable을 써서 |p<sub>k</sub>| ≤ p<sub>max</sub> + s<sub>k</sub>, s<sub>k</sub> ≥ 0으로 두고 비용 <M x="200(s_k + \tfrac12 s_k^2)"/>를 더한다. 그러면 선형화한 문제가 항상 feasible이고, 제한의 multiplier가 200보다 작은 동안 해에서 s<sub>k</sub> = 0이다.
            </p>}/>
            <T en={<p>
                Defect ζ<sub>k</sub> contains only stages k and k + 1. The Jacobian of the defects therefore has two blocks per row, and the Hessian of the Lagrangian couples neighboring stages only. If each multiplier y<sub>k</sub> is placed next to its stages, the <Link to={to("/algo/kkt-systems")}>KKT matrix</Link> is block tridiagonal. Eliminating the last stage first leaves a matrix of the same form with one stage less, so the
                work grows linearly with N:
            </p>} ko={<p>
                Defect ζ<sub>k</sub>에는 stage k와 k + 1만 들어 있다. 따라서 defect의 Jacobian은 행마다 블록이 두 개이고, Lagrangian의 Hessian은 이웃한 stage만 연결한다. Multiplier y<sub>k</sub>를 해당하는 stage 옆에 놓으면 <Link to={to("/algo/kkt-systems")}>KKT matrix</Link>는 block tridiagonal이다. 마지막 stage를 먼저 소거하면 stage가 하나 적은 같은 형태의 행렬이 남으므로, 계산량은 N에
                비례한다.
            </p>}/>
            <Equation x="S_{k-1} = K_{k-1} - C_k^\top S_k^{-1} C_k, \qquad S_N = K_N" terms={[
                ["K_k", <T en={<><b>new term:</b> diagonal block of stage k with the unknowns z<sub>k</sub> and the multiplier of the defect that ends there</>} ko={<><b>새로 추가된 항.</b> stage k의 대각 블록. 미지수 z<sub>k</sub>와 그곳에서 끝나는 defect의 multiplier를 포함한다</>}/>],
                ["C_k", t("new term: block that couples stage k with stage k − 1", "새로 추가된 항. stage k와 k − 1을 연결하는 블록")], ["S_k", t("new term: what is left of block k after the later stages are eliminated", "새로 추가된 항. 뒤의 stage를 소거한 다음 블록 k에 남은 행렬")],
            ]}/>
            <T en={<p>
                For a linear quadratic problem this elimination is the Riccati recursion, as shown on the page on KKT systems. The inequalities enter through the interior-point method as additional diagonal terms inside a stage and leave the pattern unchanged. For Hermite-Simpson with N = 40 the KKT matrix has the order 441, and the count of multiplications falls from 2.9 · 10⁷ for a dense factorization, n³/3, to 5 · 10⁴.
            </p>} ko={<p>
                KKT system 페이지에서 보였듯이 linear quadratic problem에서 이 소거는 Riccati recursion이다. 부등식은 interior-point method에서 한 stage 안의 항으로만 더해지므로 패턴을 바꾸지 않는다. N = 40인 Hermite-Simpson에서 KKT matrix의 크기는 441이며, 곱셈 횟수는 dense factorization의 n³/3인 2.9 · 10⁷에서 5 · 10⁴으로 줄어든다.
            </p>}/>
            <DemoBoundary><SparsityFigure/></DemoBoundary>
            <T en={<p>
                Of the entries of the Jacobian of the Hermite-Simpson defects 2.8% are nonzero for N = 40 and 1.4% for N = 80. If all multipliers are placed after all unknowns, the elimination fills a large part of the matrix (Figure 1). The figure eliminates from the upper left. The solver starts at the last stage, which creates new entries only inside the same blocks.
            </p>} ko={<p>
                Hermite-Simpson defect의 Jacobian에서 0이 아닌 원소는 N = 40일 때 2.8%, N = 80일 때 1.4%이다. 모든 미지수 뒤에 모든 multiplier를 놓으면 소거 과정에서 행렬의 많은 부분이 채워진다(그림 1). 그림에서는 왼쪽 위에서 소거를 시작한다. Solver는 마지막 stage에서 시작하며, 이때도 새 원소는 같은 블록 안에만 생긴다.
            </p>}/>

            <h2>{t("Multipliers and the Costate", "Multiplier와 costate")}</h2>
            <T en={<p>
                The page on the <Link to={to("/algo/minimum-principle")}>minimum principle</Link> shows that along an optimal trajectory the costate satisfies <M x="-\dot\lambda = \partial H/\partial x"/> with <M x="H = \ell + \lambda^\top f"/>, and that λ is the derivative of the optimal cost with respect to the state. The multipliers of the defects approximate it. Let the interval k contribute to the Lagrangian
            </p>} ko={<p>
                <Link to={to("/algo/minimum-principle")}>Minimum principle</Link> 페이지에서 보였듯이, 최적 trajectory를 따라 costate는 <M x="H = \ell + \lambda^\top f"/>에 대해 <M x="-\dot\lambda = \partial H/\partial x"/>를 만족하고, λ는 optimal cost를 상태로 미분한 값이다. Defect의 multiplier는 이 costate의 근삿값이다. Lagrangian에서 구간 k에 해당하는 부분을 다음과 같이 쓴다.
            </p>}/>
            <Equation x="\begin{gathered} L_k = J_k(z_k, z_{k+1}) + y_k^\top \zeta_k(z_k, z_{k+1}), \\ \lambda_k^+ = \frac{\partial L_k}{\partial x_k}, \qquad \lambda_{k+1}^- = -\frac{\partial L_k}{\partial x_{k+1}} \end{gathered}" terms={[
                ["L_k", t("new term: part of the Lagrangian of interval k", "새로 추가된 항. Lagrangian에서 구간 k의 부분")], ["J_k", t("running cost of interval k", "구간 k의 running cost")], ["y_k", t("new term: multiplier of the defect", "새로 추가된 항. defect의 multiplier")],
                ["\\lambda_k^+, \\lambda_k^-", t("new terms: costate at node k, taken from the interval after it and from the interval before it", "새로 추가된 항. node k의 costate. 각각 다음 구간과 앞 구간에서 구한 값이다")], ["\\zeta_k", t("defect of interval k", "구간 k의 defect")],
            ]}/>
            <Theorem title={t("discrete costate", "이산화한 costate")}>
                <T en={<p>
                    At a KKT point, (a) <M x="\lambda_k^- = \lambda_k^+ + (\partial g/\partial x_k)^\top \mu_k"/> with the multipliers <M x="\mu_k \ge 0"/> of the state constraints at node k. Without an active state constraint both are equal. (b) <M x="\lambda_N^- = \nabla\varphi(x_N)"/>. (c) <M x="\lambda_0^+"/> is the gradient of the optimal cost with respect to the given <M x="\hat x"/>, if the solution depends differentiably on <M x="\hat x"/>. (d) For the trapezoidal method
                </p>} ko={<p>
                    KKT point에서 다음이 성립한다. (a) Node k에 있는 상태 제약의 multiplier를 <M x="\mu_k \ge 0"/>라 하면 <M x="\lambda_k^- = \lambda_k^+ + (\partial g/\partial x_k)^\top \mu_k"/>이다. Active인 상태 제약이 없으면 둘은 같다. (b) <M x="\lambda_N^- = \nabla\varphi(x_N)"/>이다. (c) 해가 <M x="\hat x"/>에 대해 미분 가능하게 변하면 <M x="\lambda_0^+"/>는 optimal cost를 주어진 <M x="\hat x"/>로 미분한 gradient이다. (d) Trapezoidal
                    method에서는 다음이 성립한다.
                </p>}/>
                <Equation x="\lambda_k^+ - \tfrac{h_k}{2} \Big(\frac{\partial \ell}{\partial x} + \frac{\partial f}{\partial x}^{\!\top} y_k\Big)_{\!k} = y_k = \lambda_{k+1}^- + \tfrac{h_k}{2} \Big(\frac{\partial \ell}{\partial x} + \frac{\partial f}{\partial x}^{\!\top} y_k\Big)_{\!k+1}" terms={[
                    ["y_k", t("multiplier of the defect of interval k", "구간 k의 defect의 multiplier")], ["\\lambda_k^+, \\lambda_{k+1}^-", t("costate at the two ends of the interval", "구간의 양 끝에서의 costate")], ["(\\cdot)_k", t("evaluated at node k", "node k에서 계산한 값")], ["\\ell, f, h_k", t("running cost, dynamics and length of the interval", "running cost, dynamics, 구간의 길이")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<>
                    <p>
                        The state <M x="x_k"/> occurs only in <M x="L_{k-1}"/>, in <M x="L_k"/> and in the constraint at node k. Stationarity reads <M x="-\lambda_k^- + \lambda_k^+ + (\partial g/\partial x_k)^\top\mu_k = 0"/>, which is (a). At the last node <M x="L_N"/> is replaced by φ, which gives (b). For (c), the given state enters the Lagrangian only through <M x="L_0"/>. By the sensitivity result on the page on{" "}
                        <Link to={to("/algo/duality")}>duality</Link> the derivative of the optimal value with respect to a parameter is the partial derivative of the Lagrangian, here <M x="\partial L_0/\partial x_0 = \lambda_0^+"/>.
                    </p>
                    <p>
                        (d) Differentiating <M x="L_k = \tfrac h2(\ell_k + \ell_{k+1}) + y_k^\top(x_k + \tfrac h2(f_k + f_{k+1}) - x_{k+1})"/> with respect to <M x="x_k"/> and <M x="x_{k+1}"/> gives the two equations. ∎
                    </p>
                </>} ko={<>
                    <p>
                        상태 <M x="x_k"/>는 <M x="L_{k-1}"/>, <M x="L_k"/>, node k의 제약에만 들어 있다. Stationarity 조건은 <M x="-\lambda_k^- + \lambda_k^+ + (\partial g/\partial x_k)^\top\mu_k = 0"/>이며 이것이 (a)이다. 마지막 node에서는 <M x="L_N"/> 자리에 φ가 있으므로 (b)를 얻는다. (c)에서 주어진 상태는 <M x="L_0"/>을 통해서만 Lagrangian에 들어간다.{" "}
                        <Link to={to("/algo/duality")}>Duality</Link> 페이지의 sensitivity에 관한 결과에 따르면 optimal value를 parameter로 미분한 값은 Lagrangian의 편미분이고, 여기서는 <M x="\partial L_0/\partial x_0 = \lambda_0^+"/>이다.
                    </p>
                    <p>
                        (d) <M x="L_k = \tfrac h2(\ell_k + \ell_{k+1}) + y_k^\top(x_k + \tfrac h2(f_k + f_{k+1}) - x_{k+1})"/>를 <M x="x_k"/>와 <M x="x_{k+1}"/>로 미분하면 두 식을 얻는다. ∎
                    </p>
                </>}/>
            </Proof>
            <T en={<p>
                Equation (d) is a step of the costate equation from the node to the middle of the interval and a second one to the next node. The multiplier y<sub>k</sub> thus approximates the costate at the midpoint and not at a node. Hager (2000) analyzes this for Runge-Kutta methods in general. The dynamics and the costate are integrated by two different methods, and the order of the optimal control problem can be lower than that of the
                integration method alone.
            </p>} ko={<p>
                (d)는 costate equation을 node에서 구간의 가운데까지 한 번, 다시 다음 node까지 한 번 적분한 식이다. 따라서 multiplier y<sub>k</sub>는 node가 아니라 중점에서의 costate를 근사한다. Hager(2000)는 이를 Runge-Kutta method 일반에 대해 분석한다. Dynamics와 costate는 서로 다른 방법으로 적분되며, optimal control problem의 차수는 적분법만의 차수보다 낮을 수 있다.
            </p>}/>
            <T en={<p>
                The input at an inner node satisfies the stationarity condition with an average of the multipliers of both neighboring intervals, which is accurate to second order. At t = 0 there is one interval only. In the trapezoidal method the condition there is <M x="\partial\ell/\partial u + (\partial f/\partial u)^\top y_0 = 0"/>. It contains the costate at h/2 instead of 0, an error of first order. The input can be computed more accurately
                afterward by inserting <M x="\lambda_k"/> into <M x="\partial H/\partial u = 0"/>. The following problem has a closed-form solution:
            </p>} ko={<p>
                안쪽 node의 입력이 만족하는 stationarity 조건에는 이웃한 두 구간의 multiplier의 평균이 들어 있고, 이는 2차까지 정확하다. t = 0에는 구간이 하나뿐이다. Trapezoidal method에서 이 조건은 <M x="\partial\ell/\partial u + (\partial f/\partial u)^\top y_0 = 0"/>이고, 시각 0이 아니라 h/2의 costate가 들어 있으므로 1차 오차가 생긴다. 해를 구한 다음 <M x="\partial H/\partial u = 0"/>에{" "}
                <M x="\lambda_k"/>를 넣으면 입력을 더 정확하게 계산할 수 있다. 다음 문제는 closed form으로 풀 수 있다.
            </p>}/>
            <Equation x="\begin{gathered} \min \; \tfrac12 \int_0^T (x^2 + u^2)\,dt, \quad \dot x = u, \; x(0) = 1 \\ x = \frac{\cosh(T - t)}{\cosh T}, \quad \lambda = -u = \frac{\sinh(T - t)}{\cosh T}, \quad J^\star = \tfrac12 \tanh T \end{gathered}" terms={[
                ["x, u", t("scalar state and input", "scalar인 상태와 입력")], ["\\lambda", t("costate, equal to −u because ∂H/∂u = u + λ", "costate. ∂H/∂u = u + λ이므로 −u와 같다")], ["J^\\star", t("optimal cost", "optimal cost")], ["T", t("final time, 2 in Table 2", "최종 시각. 표 2에서는 2이다")],
            ]}/>
            <table>
                <caption>{t("Table 2. Errors on the problem above for T = 2 and N = 40 equal intervals. In parentheses the measured order between N = 20 and N = 40. State, input and costate: largest absolute error at the nodes.", "표 2. T = 2이고 균일한 구간이 N = 40개일 때 위 문제의 오차. 괄호 안은 N = 20과 N = 40 사이에서 잰 차수이다. 상태, 입력, costate는 node에서 절대 오차의 최댓값이다.")}</caption>
                <thead><tr><th>{t("method", "방법")}</th><th>{t("cost", "비용")}</th><th>{t("state", "상태")}</th><th>{t("input at t = 0", "t = 0의 입력")}</th><th>{t("input at inner nodes", "안쪽 node의 입력")}</th><th>costate</th></tr></thead>
                <tbody>
                    <tr><th>multiple shooting</th><td>1.2 · 10⁻² (1.0)</td><td>6.6 · 10⁻³ (1.1)</td><td>2.7 · 10⁻² (1.0)</td><td>2.5 · 10⁻² (0.9)</td><td>2.3 · 10⁻² (1.0)</td></tr>
                    <tr><th>trapezoidal</th><td>3.1 · 10⁻⁴ (2.0)</td><td>5.9 · 10⁻⁴ (1.9)</td><td>2.4 · 10⁻² (1.0)</td><td>5.9 · 10⁻⁴ (1.9)</td><td>6.2 · 10⁻⁴ (2.0)</td></tr>
                    <tr><th>Hermite-Simpson</th><td>5.4 · 10⁻⁹ (4.0)</td><td>2.1 · 10⁻⁸ (3.9)</td><td>2.0 · 10⁻⁴ (2.0)</td><td>1.9 · 10⁻⁴ (1.9)</td><td>1.1 · 10⁻⁸ (4.0)</td></tr>
                </tbody>
            </table>
            <T en={<p>
                Cost, state and costate reach the orders 2 and 4. The inputs of the Hermite-Simpson program are only of order 2, whereas −λ<sub>k</sub> has the error of the last column. Multiple shooting is of order 1 here, although one Runge-Kutta step is of order 4, because the input is held constant and the cost is integrated by the rectangle rule.
            </p>} ko={<p>
                비용, 상태, costate는 차수 2와 4에 이른다. Hermite-Simpson program에서 얻은 입력의 차수는 2에 그치지만, −λ<sub>k</sub>로 계산하면 오차가 마지막 열과 같다. Runge-Kutta step의 차수가 4인데도 multiple shooting이 여기서 1차인 것은 입력을 상수로 유지하고 비용을 rectangle rule로 적분하기 때문이다.
            </p>}/>
            <T en={<p>
                For the swing-up (N = 30, Hermite-Simpson, no active track limit) <M x="\lambda_0^+"/> = (1.0534, 2.6419, 0.0210, −2.0931). Central differences of the optimal cost with changes of 10⁻³ in <M x="\hat x"/> give the same values up to 3 · 10⁻⁵, which confirms (c).
            </p>} ko={<p>
                Swing-up(N = 30, Hermite-Simpson, active인 track 제한 없음)에서 <M x="\lambda_0^+"/> = (1.0534, 2.6419, 0.0210, −2.0931)이다. <M x="\hat x"/>를 10⁻³씩 바꾸어 optimal cost를 중앙 차분한 값은 이와 3 · 10⁻⁵ 이내로 같으며, 이는 (c)와 일치한다.
            </p>}/>

            <h2>{t("Mesh Refinement", "Mesh refinement")}</h2>
            <T en={<p>
                After the solution of the program the defects are zero, but this concerns the discretized dynamics only. Between the nodes the interpolant does not satisfy the differential equation. The residual measures the discretization error without knowledge of the exact solution:
            </p>} ko={<p>
                Program을 풀면 defect는 0이지만, 이는 이산화한 dynamics에 대한 것이다. Node 사이에서 보간한 함수는 미분방정식을 만족하지 않는다. 그 잔차를 쓰면 정확한 해를 몰라도 이산화 오차를 잴 수 있다.
            </p>}/>
            <Equation x="\eta_k = \max_i \frac{1}{1 + \max_j |x_{j,i}|} \int_{t_k}^{t_{k+1}} \big| \dot{x}_i(t) - f_i(x(t), u(t)) \big|\,dt" terms={[
                ["\\eta_k", t("new term: relative error of interval k", "새로 추가된 항. 구간 k의 상대 오차")], ["x(t), u(t)", t("interpolants of state and input", "상태와 입력을 보간한 함수")], ["x_{j,i}", t("component i of the state at node j", "node j에서 상태의 i번째 성분")], ["f_i", t("component i of the dynamics", "dynamics의 i번째 성분")],
            ]}/>
            <T en={<p>
                The integral is evaluated at ten points per interval. Betts and Huffman (1998) refine the mesh with such an estimate. For the parabola of the trapezoidal method the residual is of order h², for the cubic it is h³, because differentiating the interpolant costs one order. The integral over the interval is then <M x="\eta \approx C h^{q}"/> with q = 3 and q = 4. If an interval is divided into m
                equal parts, each part has the error <M x="\eta/m^q"/>, and the tolerance ε is reached with
            </p>} ko={<p>
                적분은 구간마다 점 열 개에서 계산한다. Betts and Huffman(1998)은 이런 추정값으로 mesh를 refinement한다. Trapezoidal의 포물선에서 잔차는 h²에 비례하고, 3차 다항식에서는 보간한 함수를 미분하면서 차수가 하나 낮아져 h³에 비례한다. 따라서 구간의 적분은 q = 3과 q = 4에 대해 <M x="\eta \approx C h^{q}"/>이다. 구간을 m등분하면 각 부분의
                오차는 <M x="\eta/m^q"/>이므로, 허용 오차 ε에 이르는 데 필요한 m은 다음과 같다.
            </p>}/>
            <Equation x="m_k = \Big\lceil \Big(\frac{\eta_k}{\varepsilon}\Big)^{1/q} \Big\rceil, \qquad 1 \le m_k \le 4" terms={[
                ["m_k", t("new term: number of parts of interval k, limited to 4 in one round", "새로 추가된 항. 구간 k를 나누는 수. 한 번에 최대 4로 제한한다")], ["\\varepsilon", t("tolerance of the relative error", "상대 오차의 허용값")], ["q", t("order of the integral of the residual, 3 or 4", "잔차 적분의 차수. 3 또는 4이다")], ["\\eta_k", t("relative error of interval k", "구간 k의 상대 오차")],
            ]}/>
            <T en={<p>The new program starts from the interpolated solution, so that a few SQP steps suffice.</p>} ko={<p>새 program은 보간한 해에서 시작하므로 SQP를 몇 번만 반복하면 된다.</p>}/>
            <table>
                <caption>{t("Table 3. Swing-up with a track limit of 0.8 m, T = 3 s. Refinement from N = 15 and uniform meshes. SQP steps of a refined mesh start from the previous solution, those of a uniform mesh from the straight line.", "표 3. Track 제한이 0.8 m이고 T = 3 s인 swing-up. N = 15에서 시작한 refinement와 균일한 mesh의 비교. Refinement한 mesh의 SQP는 앞의 해에서, 균일한 mesh의 SQP는 직선에서 시작한다.")}</caption>
                <thead><tr><th>{t("method, mesh", "방법, mesh")}</th><th>N</th><th>{t("shortest / longest interval (s)", "가장 짧은 / 긴 구간 (s)")}</th><th>{t("SQP steps", "SQP 반복")}</th><th>{t("cost", "비용")}</th><th>max η</th></tr></thead>
                <tbody>
                    <tr><th>trapezoidal, ε = 10⁻³</th><td>15 → 36 → 41</td><td>0.025 / 0.2</td><td>11 + 9 + 4</td><td>37.212</td><td>8.8 · 10⁻⁴</td></tr>
                    <tr><th>trapezoidal, uniform</th><td>60</td><td>0.05</td><td>20</td><td>37.067</td><td>4.2 · 10⁻³</td></tr>
                    <tr><th>trapezoidal, uniform</th><td>120</td><td>0.025</td><td>18</td><td>36.951</td><td>5.7 · 10⁻⁴</td></tr>
                    <tr><th>Hermite-Simpson, ε = 10⁻³</th><td>15 → 21 → 23</td><td>0.033 / 0.2</td><td>18 + 8 + 3</td><td>36.906</td><td>7.9 · 10⁻⁴</td></tr>
                    <tr><th>Hermite-Simpson, uniform</th><td>60</td><td>0.05</td><td>20</td><td>36.912</td><td>3.4 · 10⁻⁴</td></tr>
                    <tr><th>Hermite-Simpson, ε = 10⁻⁴</th><td>15 → 31 → 37</td><td>0.025 / 0.2</td><td>18 + 7 + 3</td><td>36.912</td><td>8.5 · 10⁻⁵</td></tr>
                    <tr><th>Hermite-Simpson, uniform</th><td>120</td><td>0.025</td><td>17</td><td>36.912</td><td>2.1 · 10⁻⁵</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The shortest intervals of the refined trapezoidal mesh lie between 0.7 and 1.0 s, where the pole turns fastest (4 to 6.8 rad/s). With 41 instead of 120 intervals the method satisfies the tolerance 10⁻³. The estimate concerns the dynamics only. It does not measure the error of the cost or the distance from the optimal motion: the cost of the refined trapezoidal mesh, 37.212, is farther from 36.912 than that of the uniform mesh with N = 60. Part of it is the error of the quadrature rule. Integrating the cost of the same plan with a Gauss rule of six points per interval gives 37.012.
            </p>} ko={<p>
                Refinement한 trapezoidal mesh에서 가장 짧은 구간은 막대가 가장 빠르게(4~6.8 rad/s) 도는 0.7 s와 1.0 s 사이에 놓인다. 이 방법은 구간 120개 대신 41개로 허용 오차 10⁻³을 만족한다. 그러나 이 추정값은 dynamics에 대한 것이며, 비용의 오차나 최적 운동과의 차이는 재지 않는다. Refinement한 trapezoidal mesh의 비용 37.212는 N = 60인 균일한 mesh의 비용보다 36.912에서 더 멀다. 그 일부는 구적법의 오차이다. 같은 계획의 비용을 구간마다 점이 6개인 Gauss 구적법으로 적분하면 37.012이다.
            </p>}/>

            <Algorithm code={`def transcribe_and_solve(f, cost, limits, x̂, mesh):
    w ← states on a line from x̂ to the goal, inputs 0      # 1
    while KKT residual > 0.3:
        d, z, y ← QP with the Gauss-Newton matrix           # 2
        w ← w + d
    while KKT residual > 1e-6:
        d, z, y ← QP with the Hessian of L(w, z, y)         # 3
        w ← w + d
    return w, y

def refine(mesh):
    w, y ← transcribe_and_solve(…, mesh)
    while max ηₖ > ε:                                       # 4
        divide interval k into mₖ parts
        w ← solve again from the interpolated w
    return w`} steps={[
                {en: "The guess violates the dynamics. Its quality decides which local solution is found and whether the iteration converges at all (Table 6).", ko: "초깃값은 dynamics를 만족하지 않는다. 어떤 local solution을 찾는지, 반복이 수렴하는지는 초깃값에 달려 있다(표 6)."},
                {en: <>The structure of the page on <Link to={to("/algo/sqp")}>SQP</Link> is used with full steps and without a merit function. With the ℓ₁ merit function most steps were shortened here, because its weight has to exceed the multipliers of the slack variables, 200. Full steps carry no guarantee of convergence. The QP is solved by the interior-point method with the block elimination above.</>,
                    ko: <><Link to={to("/algo/sqp")}>SQP</Link> 페이지의 방법을 쓰되 merit function 없이 full step을 적용한다. ℓ₁ merit function은 가중치가 slack variable의 multiplier 200보다 커야 하므로, 이 문제에서는 대부분의 step이 짧아졌다. Full step에는 수렴의 보장이 없다. QP는 위의 block elimination을 쓰는 interior-point method로 푼다.</>},
                {en: "The Gauss-Newton matrix neglects the second derivatives of the dynamics and converges linearly. Near the solution the exact Hessian gives quadratic convergence in 2 to 4 steps for the programs of Table 4. Where it is not positive definite on the active constraints, a multiple of the identity is added.", ko: "Gauss-Newton matrix는 dynamics의 2차 미분을 생략하므로 linear하게 수렴한다. 해 근처에서 exact Hessian을 쓰면 표 4의 문제에서 2~4번 만에 quadratic하게 수렴한다. Active인 제약 위에서 positive definite이 아니면 단위행렬의 배수를 더한다."},
                {en: "In the browser a solution with N = 30 takes 0.2 to 0.6 s and grows about linearly with N (Node 24, one run).", ko: "N = 30일 때 해를 구하는 데 0.2~0.6 s가 걸리고, 시간은 N에 거의 비례한다(Node 24에서 한 번 측정)."},
            ]}/>

            <h2>Demo</h2>
            <DemoBoundary><CollocationLab/></DemoBoundary>

            <h2>{t("Results", "결과")}</h2>
            <T en={<p>
                The task is that of the iLQR page: 3 s, the cost integral <M x="\tfrac12\int(e^\top Qe + Ru^2)\,dt"/> with Q = diag(2.5, 2.5, 0.5, 0.5) and R = 0.5, and the terminal weights diag(200, 400, 50, 50). The force is limited to 20 N.
            </p>} ko={<p>
                과제는 iLQR 페이지와 같다. 시간은 3 s이고 비용은 <M x="\tfrac12\int(e^\top Qe + Ru^2)\,dt"/>, Q = diag(2.5, 2.5, 0.5, 0.5), R = 0.5이며 terminal 가중치는 diag(200, 400, 50, 50)이다. 힘은 20 N으로 제한한다.
            </p>}/>
            <table>
                <caption>{t("Table 4. Swing-up without an active track limit (1.2 m), started from the straight line. Last column: time at which the pole of a plant driven by the planned input without feedback deviates by 0.1 rad from the plan.", "표 4. Track 제한이 active가 아닌(1.2 m) swing-up. 직선에서 시작한다. 마지막 열은 계획한 입력을 feedback 없이 적용한 plant의 막대가 계획에서 0.1 rad 벗어나는 시각이다.")}</caption>
                <thead><tr><th>{t("method", "방법")}</th><th>N</th><th>{t("SQP steps (Gauss-Newton)", "SQP 반복 (Gauss-Newton)")}</th><th>{t("cost", "비용")}</th><th>max η</th><th>{t("deviation at (s)", "벗어나는 시각 (s)")}</th></tr></thead>
                <tbody>
                    <tr><th>multiple shooting</th><td>15</td><td>13 (11)</td><td>40.142</td><td>1.3 · 10⁻²</td><td>2.00</td></tr>
                    <tr><th>multiple shooting</th><td>60</td><td>16 (13)</td><td>37.103</td><td>2.1 · 10⁻⁵</td><td>2.95</td></tr>
                    <tr><th>trapezoidal</th><td>15</td><td>12 (10)</td><td>38.376</td><td>9.9 · 10⁻²</td><td>1.00</td></tr>
                    <tr><th>trapezoidal</th><td>60</td><td>22 (19)</td><td>36.804</td><td>4.2 · 10⁻³</td><td>1.90</td></tr>
                    <tr><th>Hermite-Simpson</th><td>15</td><td>22 (20)</td><td>36.985</td><td>2.3 · 10⁻²</td><td>1.80</td></tr>
                    <tr><th>Hermite-Simpson</th><td>60</td><td>21 (17)</td><td>36.667</td><td>2.7 · 10⁻⁴</td><td>3.00</td></tr>
                </tbody>
            </table>
            <T en={<p>
                With 75 intervals of 0.04 s multiple shooting solves the discrete problem of the iLQR page and reaches the cost 36.995 in 20 SQP steps from the straight line. iLQR stops at 41.47 when it starts from zero input and reaches 37.00 only after restarts. Even the plans with converged defects leave the true motion before the end when they are applied without feedback, except for the finest one. The motion is unstable, so that the
                discretization error grows. A plan therefore needs a tracking controller such as the <Link to={to("/algo/tvlqr")}>time-varying LQR</Link> or has to be recomputed, as in <Link to={to("/algo/nonlinear-mpc")}>nonlinear MPC</Link>.
            </p>} ko={<p>
                0.04 s 구간 75개를 쓰면 multiple shooting은 iLQR 페이지의 discrete-time 문제를 풀게 되며, 직선에서 시작해 SQP 20번 만에 비용 36.995에 이른다. iLQR은 입력 0에서 시작하면 41.47에서 멈추고, 다시 시작해야 37.00에 이른다. 가장 촘촘한 mesh를 제외하면, defect가 수렴한 계획도 feedback 없이 적용할 때 끝나기 전에 실제 운동과 어긋난다. 운동이 불안정하여 이산화
                오차가 커지기 때문이다. 따라서 계획에는 <Link to={to("/algo/tvlqr")}>time-varying LQR</Link> 같은 추종 제어기가 필요하거나, <Link to={to("/algo/nonlinear-mpc")}>nonlinear MPC</Link>처럼 계획을 다시 계산해야 한다.
            </p>}/>
            <table>
                <caption>{t("Table 5. Track limit with Hermite-Simpson and N = 40. Jump: largest difference λ⁻ − λ⁺ of the costate of p. Last column: derivative of the optimal cost with respect to p(0).", "표 5. Hermite-Simpson, N = 40에서 track 제한의 영향. 불연속은 p의 costate에서 λ⁻ − λ⁺의 최댓값이다. 마지막 열은 optimal cost를 p(0)으로 미분한 값이다.")}</caption>
                <thead><tr><th>{t("limit (m)", "제한 (m)")}</th><th>{t("cost", "비용")}</th><th>{t("largest force (N)", "최대 힘 (N)")}</th><th>{t("nodes at the limit", "제한에 닿은 node")}</th><th>{t("jump", "불연속")}</th><th>∂J*/∂p(0)</th></tr></thead>
                <tbody>
                    <tr><th>1.2</th><td>36.667</td><td>14.6</td><td>0</td><td>0</td><td>1.03</td></tr>
                    <tr><th>0.9</th><td>36.670</td><td>14.6</td><td>1</td><td>0.43</td><td>1.32</td></tr>
                    <tr><th>0.8</th><td>36.900</td><td>15.1</td><td>1</td><td>4.80</td><td>4.66</td></tr>
                    <tr><th>0.7</th><td>37.537</td><td>15.6</td><td>1</td><td>7.47</td><td>6.26</td></tr>
                    <tr><th>0.6</th><td>38.672</td><td>16.7</td><td>1</td><td>16.34</td><td>14.05</td></tr>
                    <tr><th>0.5</th><td>41.900</td><td>19.3</td><td>3</td><td>32.40</td><td>36.39</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The optimal motion without a limit uses 0.914 m of the track. A shorter track costs little down to 0.7 m, and the multipliers show it in advance: the jump of the costate is the price of the limit. For 0.6 m the iteration did not reach the tolerance 10⁻⁶ in 40 steps with the exact Hessian and stopped at the residual 10⁻³. In 36 of these steps the Hessian was not positive definite and a multiple of the identity was added, which removes the quadratic convergence. The cost
                is nevertheless close to that of N = 60, which converged to 38.676.
            </p>} ko={<p>
                제한이 없을 때 최적 운동은 track의 0.914 m까지 쓴다. 0.7 m까지는 track이 짧아져도 비용이 조금만 늘어난다. Costate의 불연속은 제한을 조금 바꿀 때 비용이 얼마나 변하는지를 나타낸다. 0.6 m에서는 exact Hessian으로 40번 반복해도 허용 오차 10⁻⁶에 이르지 못하고 residual 10⁻³에서 멈추었다. 이 가운데 36번은 Hessian이 positive definite이 아니어서 단위행렬의 배수를 더했고, 그러면 quadratic convergence가 성립하지 않는다. 다만 비용은 수렴한
                N = 60의 결과 38.676과 비슷하다.
            </p>}/>
            <h3>{t("Dependence on the First Guess", "초깃값의 영향")}</h3>
            <table>
                <caption>{t("Table 6. Trapezoidal collocation, N = 30, limit 1.2 m, 12 first guesses: the straight line plus three sine waves with random weights (standard deviation 0.3 m in p and 1.5 rad in θ)", "표 6. Trapezoidal collocation, N = 30, 제한 1.2 m에서 12개의 초깃값. 직선에 무작위 가중치를 곱한 sine 세 개를 더했다(표준편차는 p에서 0.3 m, θ에서 1.5 rad)")}</caption>
                <thead><tr><th>{t("result", "결과")}</th><th>{t("number", "개수")}</th><th>{t("SQP steps", "SQP 반복")}</th></tr></thead>
                <tbody>
                    <tr><th>{t("converged, cost 37.21", "수렴, 비용 37.21")}</th><td>9</td><td>11–44</td></tr>
                    <tr><th>{t("converged, cost 308, 0.31 m beyond the track limit", "수렴, 비용 308, track 제한을 0.31 m 넘음")}</th><td>1</td><td>7</td></tr>
                    <tr><th>{t("diverged", "발산")}</th><td>2</td><td>1, 4</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The solution with the cost 308 raises the pole as well, but in the other direction and with the force at its limit. It leaves the track by 0.31 m, where the slack variables are paid for. It satisfies the KKT conditions like the good solution, and the solver cannot distinguish them.
            </p>} ko={<p>
                비용이 308인 해도 막대를 세우지만, 반대 방향으로 세우고 힘이 제한에 닿는다. Track 제한을 0.31 m 넘으며 slack variable의 비용이 더해진다. 이 해도 좋은 해와 마찬가지로 KKT condition을 만족하므로, solver는 둘을 구별할 수 없다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li><b>Local solutions.</b> The program is not convex. The result depends on the first guess, and failure to converge does not show that the task is impossible.</li>
                <li><b>Constraints between the nodes.</b> The limits hold at the nodes only. The interpolant can exceed them in between, which a finer mesh reduces.</li>
                <li><b>Smoothness.</b> At contacts f is discontinuous. The order is lost, and the mesh has to follow the times of contact. Singular arcs of the minimum principle appear as oscillating inputs, because the program determines the input there only weakly.</li>
                <li><b>One trajectory.</b> The result holds for one initial state. It contains no feedback, in contrast to iLQR, whose backward pass supplies gains.</li>
            </ul>} ko={<ul>
                <li><b>Local solution.</b> Program이 convex가 아니다. 결과는 초깃값에 달려 있으며, 수렴하지 않았다고 해서 과제가 불가능한 것은 아니다.</li>
                <li><b>Node 사이의 제약.</b> 제한은 node에서만 성립한다. 보간한 함수는 그 사이에서 제한을 넘을 수 있으며, mesh를 촘촘히 하면 줄어든다.</li>
                <li><b>Smoothness.</b> 접촉이 일어나면 f가 불연속이다. 위의 차수는 성립하지 않고, mesh를 접촉 시각에 맞추어야 한다. Minimum principle의 singular arc에서는 program이 입력을 약하게만 결정하므로 입력이 진동한다.</li>
                <li><b>Trajectory 하나.</b> 결과는 초기 상태 하나에 대해서만 유효하다. Backward pass에서 gain을 얻는 iLQR과 달리 feedback이 없다.</li>
            </ul>}/>
            <T en={<p>
                Kelly (2017) gives a tutorial with further examples and practical advice, for instance on scaling and on the choice of the first guess.
            </p>} ko={<p>
                Kelly(2017)의 tutorial에는 더 많은 예제와 함께 scaling, 초깃값의 선택 등 실제 적용에 필요한 내용이 있다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[
                {path: "python/copt/control/transcription.py", code: python}, {path: "python/copt/convex/stages.py", code: stages},
                {path: "document/src/engine/transcription.ts", code: typescript},
            ]}/>
            <References works={["kelly", "hargraves", "plitt", "surveybetts", "transformed", "meshrefinement"]}/>
        </>
    )
}

export default Collocation
