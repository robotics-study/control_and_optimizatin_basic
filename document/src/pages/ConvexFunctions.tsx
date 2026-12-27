import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import FunctionLab from "../views/FunctionLab"
import python from "../../../python/copt/convex/functions.py?raw"
import typescript from "../engine/functions.ts?raw"

const ConvexFunctions = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                A convex function has no local minimum that is not global. This page states the definition and the two tests that are used in
                practice, one on the gradient and one on the Hessian (Boyd and Vandenberghe, 2004, chapter 3).
            </p>} ko={<p>
                Convex function에서는 모든 local minimum이 global minimum이다. 이 페이지에서는 정의와 함께 실제로 쓰는 두 판별법, 즉 gradient에
                대한 조건과 Hessian에 대한 조건을 다룬다(Boyd와 Vandenberghe, 2004, 3장).
            </p>}/>

            <h2>{t("Definition", "정의")}</h2>
            <T en={<p>A function with a convex domain is convex if its graph never rises above a chord.</p>}
               ko={<p>정의역이 convex이고 그래프가 어떤 현보다도 위로 올라가지 않으면 convex function이다.</p>}/>
            <Equation x="f(\theta x + (1 - \theta) y) \;\le\; \theta f(x) + (1 - \theta) f(y), \qquad 0 \le \theta \le 1" terms={[
                ["f", t("real-valued function", "실수 값을 갖는 함수")], ["x, y", t("two points of the domain", "정의역의 두 점")],
                ["\\theta", t("position on the chord", "chord 위의 위치")],
            ]}/>
            <T en={<p>
                Equivalently, the epigraph <M x="\{(x, s) : f(x) \le s\}"/> is a convex set. The results of the previous page therefore apply, and
                the supporting hyperplane of the epigraph is the tangent plane of f.
            </p>} ko={<p>
                이는 epigraph <M x="\{(x, s) : f(x) \le s\}"/>가 convex set이라는 것과 같다. 따라서 앞 페이지의 결과를 쓸 수 있으며, epigraph의
                supporting hyperplane은 f의 tangent plane이다.
            </p>}/>

            <h2>{t("First-Order Condition", "1차 조건")}</h2>
            <T en={<p>A differentiable f is convex if and only if every tangent plane lies below the graph:</p>}
               ko={<p>미분 가능한 f가 convex일 필요충분조건은 모든 tangent plane이 그래프 아래에 놓이는 것이다.</p>}/>
            <Equation x="f(y) \;\ge\; f(x) + \nabla f(x)^\top (y - x) \qquad \forall x, y" terms={[
                ["\\nabla f(x)", t("new term: gradient at x", "새로 추가된 항. x에서의 gradient")], ["x", t("point of tangency", "접점")], ["y", t("any other point", "다른 임의의 점")],
            ]}/>
            <T en={<p>
                Local information, the gradient at one point, thus yields a bound that holds globally. Setting ∇f(x) = 0 gives f(y) ≥ f(x) for all
                y, so a stationary point of a convex function is a global minimiser.
            </p>} ko={<p>
                한 점의 gradient라는 local information에서 global underestimator를 얻는다. ∇f(x) = 0을 대입하면 모든 y에서 f(y) ≥ f(x)이므로, convex
                function의 stationary point는 global minimiser이다.
            </p>}/>

            <h2>{t("Second-Order Condition", "2차 조건")}</h2>
            <T en={<p>A twice differentiable f on an open convex domain is convex if and only if its Hessian is positive semidefinite everywhere:</p>}
               ko={<p>열린 convex 정의역에서 두 번 미분 가능한 f가 convex일 필요충분조건은 Hessian이 어디서나 positive semidefinite인 것이다.</p>}/>
            <Equation x="\nabla^2 f(x) \succeq 0 \qquad \forall x" terms={[
                ["\\nabla^2 f(x)", t("new term: matrix of second derivatives", "새로 추가된 항. 2차 도함수의 행렬")],
                ["\\succeq 0", t("all eigenvalues are nonnegative", "모든 eigenvalue가 0 이상")],
            ]}/>
            <T en={<p>
                For the quadratic <M x="\tfrac12 x^\top P x + q^\top x"/> the Hessian is P, so the test is a single eigenvalue computation. The
                log-sum-exp function used in the demo is a smooth maximum of planes. Its Hessian is the covariance of the plane normals under the
                softmax weights, which is positive semidefinite by construction:
            </p>} ko={<p>
                Quadratic function <M x="\tfrac12 x^\top P x + q^\top x"/>의 Hessian은 P이므로 eigenvalue 계산 한 번으로 판별한다. Demo에 나오는
                log-sum-exp는 여러 평면의 최댓값을 매끄럽게 만든 함수이다. 그 Hessian은 softmax 가중치에 대한 평면 normal vector의 covariance이므로 항상
                positive semidefinite이다.
            </p>}/>
            <Equation x="f(x) = \log \sum_i e^{a_i^\top x + b_i}, \qquad \nabla^2 f(x) = \sum_i w_i a_i a_i^\top - \Big(\sum_i w_i a_i\Big)\Big(\sum_i w_i a_i\Big)^{\!\top}" terms={[
                ["a_i, b_i", t("slope and offset of plane i", "i번째 평면의 기울기와 절편")],
                ["w_i", t("new term: softmax weight of plane i at x", "새로 추가된 항. x에서 i번째 평면의 softmax 가중치")],
            ]}/>

            <h2>{t("Operations That Preserve Convexity", "Convexity를 보존하는 연산")}</h2>
            <T en={<p>
                Nonnegative weighted sums, the pointwise maximum, and the composition with an affine map preserve convexity. A tracking cost{" "}
                <M x="\sum_k \lVert x_k - r_k \rVert_Q^2"/> is therefore convex in the inputs when the states depend affinely on them, which is
                the case for linear dynamics. With nonlinear dynamics the same cost is in general not convex. This difference separates the MPC
                page from the iLQR page.
            </p>} ko={<p>
                음이 아닌 가중합, 점별 최댓값, affine map과의 합성은 convexity를 보존한다. 따라서 상태가 입력에 대해 affine이면, 즉 dynamics가
                선형이면 추종 비용 <M x="\sum_k \lVert x_k - r_k \rVert_Q^2"/>은 입력에 대해 convex이다. Dynamics가 비선형이면 같은 비용도
                일반적으로 convex가 아니다. MPC 페이지와 iLQR 페이지의 차이가 여기에 있다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><FunctionLab/></DemoBoundary>
            <T en={<p>
                For the double well, choose x near zero. The Hessian then has a negative eigenvalue, the tangent plane cuts through the graph and the
                chord between the two minima lies below the graph.
            </p>} ko={<p>
                Double well에서 x를 0 근처에 두면 Hessian에 음의 eigenvalue가 생기고, tangent plane이 그래프를 가로지르며, 두 minimum을 잇는 chord가 그 사이의 그래프보다 아래에 놓인다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Convexity does not guarantee that a minimiser exists. The function <M x="e^{x}"/> is convex and has none. Nor does it imply fast
                algorithms, because the curvature may vanish or differ strongly between directions. The descent page quantifies this by the
                condition number.
            </p>} ko={<p>
                Convexity는 minimiser의 존재를 보장하지 않는다. <M x="e^{x}"/>는 convex이지만 minimiser가 없다. 빠른 수렴을 보장하지도 않는다.
                Curvature가 0에 가까워지거나 방향에 따라 크게 다를 수 있기 때문이다. Descent 페이지에서 이를 condition number로 정량화한다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/functions.py", code: python}, {path: "document/src/engine/functions.ts", code: typescript}]}/>
            <References works={["boyd"]}/>
        </>
    )
}

export default ConvexFunctions
