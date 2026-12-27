import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import SetLab from "../views/SetLab"
import python from "../../../python/copt/convex/sets.py?raw"
import typescript from "../engine/sets.ts?raw"

const ConvexSets = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                An optimisation problem asks for the best point of a set. Whether the problem is tractable depends largely on the shape of
                that set. This page defines convex sets, following chapter 2 of Boyd and Vandenberghe (2004), and derives the property used
                by every later page: a point outside a closed convex set can be separated from it by a hyperplane. The main example is the
                friction cone, the set of contact forces that a foot or a finger can apply without slipping.
            </p>} ko={<p>
                최적화 문제는 어떤 집합에서 가장 좋은 점을 찾는 문제이다. 문제를 풀 수 있는지는 그 집합의 모양에 크게 좌우된다. 이 페이지에서는
                Boyd와 Vandenberghe(2004)의 2장을 따라 convex set을 정의하고, 이후 모든 페이지에서 쓰는 성질을 유도한다. 닫힌 convex set 밖의
                점은 hyperplane으로 집합과 분리할 수 있다는 성질이다. 주된 예는 friction cone, 즉 발이나 손끝이 미끄러지지 않고 낼 수 있는
                contact force의 집합이다.
            </p>}/>

            <h2>{t("Definition", "정의")}</h2>
            <T en={<p>A set is convex if it contains the segment between any two of its points.</p>}
               ko={<p>집합 안의 임의의 두 점을 잇는 선분이 항상 집합 안에 있으면 그 집합은 convex이다.</p>}/>
            <Equation x="x, y \in C, \;\; 0 \le \theta \le 1 \quad\Longrightarrow\quad \theta x + (1 - \theta) y \in C" terms={[
                ["C", t("the set, a subset of Rⁿ", "집합. Rⁿ의 부분집합")], ["x, y", t("two points of the set", "집합의 두 점")],
                ["\\theta", t("position on the segment", "선분 위의 위치")],
            ]}/>
            <T en={<p>
                Halfspaces, balls, boxes and polyhedra are convex. The second-order cone is convex as well, and it appears in robotics as the
                Coulomb friction cone. A force <M x="f"/> with normal component <M x="f_z"/> does not slip if
            </p>} ko={<p>
                Halfspace, ball, box, polyhedron은 convex이다. Second-order cone도 convex이며, 로봇공학에서는 Coulomb friction cone으로
                나타난다. 수직 성분이 <M x="f_z"/>인 힘 <M x="f"/>는 다음 조건을 만족하면 미끄러지지 않는다.
            </p>}/>
            <Equation x="\mathcal{K}_\mu = \left\{ f \in \mathbb{R}^3 \;:\; \sqrt{f_x^2 + f_y^2} \le \mu f_z \right\}" terms={[
                ["\\mathcal{K}_\\mu", t("new term: friction cone", "새로 추가된 항. friction cone")],
                ["f_x, f_y", t("tangential force", "접선 방향의 힘")], ["f_z", t("normal force", "수직 방향의 힘")],
                ["\\mu", t("friction coefficient", "마찰 계수")],
            ]}/>
            <T en={<p>
                Convexity is preserved by intersection, by affine maps and by their inverses. These rules, rather than the definition, are used to
                recognise convex sets in practice. For instance, the set of joint torques that satisfies several friction and torque limits is an
                intersection of convex sets. Unions are not covered. The free space around an obstacle is in general not convex, which is the
                reason why collision avoidance needs separate treatment on the CBF page.
            </p>} ko={<p>
                교집합, affine map, 그 역상은 convexity를 보존한다. 실제로는 정의보다 이 규칙으로 convex set을 판별한다. 예를 들어 여러 마찰
                제약과 torque 제한을 동시에 만족하는 관절 torque의 집합은 convex set의 교집합이다. 합집합은 여기에 포함되지 않는다. 장애물 주변의
                자유 공간은 일반적으로 convex가 아니며, CBF 페이지에서 충돌 회피를 따로 다루는 이유가 이것이다.
            </p>}/>

            <h2>{t("Projection", "projection")}</h2>
            <T en={<p>The projection of a point onto a closed set is its nearest point. If the set is convex, the nearest point exists and is unique.</p>}
               ko={<p>닫힌 집합으로의 projection은 가장 가까운 점이다. 집합이 convex이면 가장 가까운 점이 존재하고 유일하다.</p>}/>
            <Equation x="\Pi_C(x) = \operatorname*{arg\,min}_{z \in C} \; \lVert z - x \rVert_2" terms={[
                ["\\Pi_C", t("new term: Euclidean projection onto C", "새로 추가된 항. C로의 Euclidean projection")],
                ["x", t("the point to project", "projection을 구할 점")], ["z", t("candidate in the set", "집합 안의 후보")],
            ]}/>
            <T en={<p>
                For the friction cone the projection has a closed form. A force inside is unchanged, a force in the polar cone maps to zero, and any
                other force maps to the boundary ray, with normal component <M x="(\mu \lVert f_{xy} \rVert + f_z)/(1+\mu^2)"/>.
            </p>} ko={<p>
                Friction cone으로의 projection은 closed form으로 구한다. 안쪽의 힘은 그대로 두고, polar cone 안의 힘은 0으로 보내며, 그 밖의 힘은 cone의 경계로 보낸다. 이때 수직 성분은 <M x="(\mu \lVert f_{xy} \rVert + f_z)/(1+\mu^2)"/>이다.
            </p>}/>

            <h2>{t("Separating Hyperplane", "Separating hyperplane")}</h2>
            <T en={<p>Let x be a point outside the closed convex set C and p its projection. The direction from p to x separates them:</p>}
               ko={<p>x를 닫힌 convex set C 밖의 점, p를 그 projection이라고 하자. p에서 x로 향하는 방향이 둘을 분리한다.</p>}/>
            <Equation x="a = \frac{x - p}{\lVert x - p \rVert}, \quad b = a^\top p \quad\Longrightarrow\quad a^\top z \le b \;\; \forall z \in C, \qquad a^\top x > b" terms={[
                ["p", t("projection of x onto C", "x의 C로의 projection")], ["a", t("new term: unit normal of the hyperplane", "새로 추가된 항. hyperplane의 unit normal")],
                ["b", t("offset of the hyperplane", "hyperplane의 위치")], ["z", t("any point of the set", "집합의 임의의 점")],
            ]}/>
            <T en={<p>
                <b>Proof.</b> Suppose some z in C has aᵀ(z − p) &gt; 0. By convexity p + s(z − p) lies in C for 0 ≤ s ≤ 1. The derivative of
                ‖p + s(z − p) − x‖² at s = 0 is −2(x − p)ᵀ(z − p) &lt; 0, so a small s gives a point of C closer to x than p. This contradicts the
                definition of p. Finally aᵀx − b = ‖x − p‖ &gt; 0. ∎
            </p>} ko={<p>
                <b>증명.</b> C의 어떤 z에 대해 aᵀ(z − p) &gt; 0이라고 하자. Convexity에 의해 0 ≤ s ≤ 1이면 p + s(z − p)는 C 안에 있다.
                ‖p + s(z − p) − x‖²을 s로 미분하면 s = 0에서 −2(x − p)ᵀ(z − p) &lt; 0이므로, s가 충분히 작으면 p보다 x에 가까운 C의 점이 있다.
                이는 p의 정의에 모순이다. 끝으로 aᵀx − b = ‖x − p‖ &gt; 0이다. ∎
            </p>}/>
            <T en={<p>
                The hyperplane is a certificate. To prove that x is not in C it suffices to present a and b, without searching the set. The duality
                page turns the same argument into a lower bound for optimisation problems.
            </p>} ko={<p>
                이 hyperplane은 x ∉ C의 certificate이다. x가 C에 속하지 않음을 보이려면 집합을 탐색할 필요 없이 a와 b를 제시하면 된다. Duality
                페이지에서는 같은 논리로 최적화 문제의 하한을 만든다.
            </p>}/>

            <h2>Demo</h2>
            <DemoBoundary><SetLab/></DemoBoundary>
            <T en={<p>
                For the shell the violet plane still touches the nearest point, but parts of the set lie beyond it and part of the chord leaves the
                set. Both statements above fail without convexity. At the centre of the shell the nearest point is not even unique.
            </p>} ko={<p>
                Shell에서도 보라색 평면은 가장 가까운 점에 닿지만, 집합의 일부가 평면 너머에 있고 선분의 일부는 집합을 벗어난다. Convexity가 없으면
                앞의 두 명제가 모두 성립하지 않는다. Shell의 중심에서는 가장 가까운 점이 유일하지도 않다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<p>
                Closed-form projections exist only for simple sets. The projection onto an intersection is itself an optimisation problem, in general a
                quadratic program for a polyhedron. The friction cone also assumes a point contact with known μ and says nothing about torsional
                friction.
            </p>} ko={<p>
                Closed-form projection은 단순한 집합에만 있다. 교집합으로의 projection은 그 자체가 최적화 문제이며, polyhedron이라면 quadratic program이다. 또한
                friction cone은 μ를 아는 점 접촉을 가정하며 torsional friction은 다루지 않는다.
            </p>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/sets.py", code: python}, {path: "document/src/engine/sets.ts", code: typescript}]}/>
            <References works={["boyd", "lobo"]}/>
        </>
    )
}

export default ConvexSets
