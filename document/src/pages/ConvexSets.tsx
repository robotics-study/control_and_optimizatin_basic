import {T, useTr} from "../i18n"
import DemoBoundary from "../ui/DemoBoundary"
import {Equation, M} from "../ui/math"
import References from "../ui/References"
import Source from "../ui/Source"
import {Definition, Example, Proof, Theorem} from "../ui/Statement"
import SetLab from "../views/SetLab"
import python from "../../../python/copt/convex/sets.py?raw"
import typescript from "../engine/sets.ts?raw"

const ConvexSets = () => {
    const t = useTr()
    return (
        <>
            <T en={<p>
                An optimization problem asks for the best point of a set <M x="C \subseteq \mathbb{R}^n"/>. Whether the problem is tractable depends
                largely on the shape of that set. This page defines convex sets, following chapter 2 of Boyd and Vandenberghe (2004), gives the rules
                by which they are recognized, and derives the property used by every later page: a point outside a closed convex set can be separated
                from it by a hyperplane. The main example is the friction cone, the set of contact forces that a foot or a finger can apply without
                slipping.
            </p>} ko={<p>
                최적화 문제는 집합 <M x="C \subseteq \mathbb{R}^n"/>에서 가장 좋은 점을 찾는 문제이다. 문제를 풀 수 있는지는 그 집합의 모양에 크게
                좌우된다. 이 페이지에서는 Boyd와 Vandenberghe(2004)의 2장을 따라 convex set을 정의하고, convex set을 판별하는 규칙을 정리한 다음, 이후 모든
                페이지에서 쓰는 성질을 유도한다. 닫힌 convex set 밖의 점은 hyperplane으로 집합과 분리할 수 있다는 성질이다. 주된 예는 friction cone, 즉
                발이나 손끝이 미끄러지지 않고 낼 수 있는 contact force의 집합이다.
            </p>}/>

            <h2>{t("Definition", "정의")}</h2>
            <Definition title="convex set">
                <T en={<p>A set is convex if it contains the segment between any two of its points.</p>}
                   ko={<p>집합 안의 임의의 두 점을 잇는 선분이 항상 집합 안에 있으면 그 집합은 convex이다.</p>}/>
                <Equation x="x, y \in C, \;\; 0 \le \theta \le 1 \quad\Longrightarrow\quad \theta x + (1 - \theta) y \in C" terms={[
                    ["C", t("the set, a subset of Rⁿ", "집합. Rⁿ의 부분집합")], ["x, y", t("two points of the set", "집합의 두 점")],
                    ["\\theta", t("position on the segment, y at 0 and x at 1", "선분 위의 위치. 0이면 y, 1이면 x")],
                ]}/>
            </Definition>
            <T en={<p>
                Two related notions differ only in the coefficients that are allowed. A set is <b>affine</b> if it contains the whole line through any
                two of its points, so θ may be any real number. The solution set of <M x="Ax = b"/> is affine. A set is a <b>cone</b> if{" "}
                <M x="\theta x \in C"/> for every x in C and every <M x="\theta \ge 0"/>, and a <b>convex cone</b> if it is also convex, which is
                equivalent to <M x="\theta_1 x + \theta_2 y \in C"/> for all <M x="\theta_1, \theta_2 \ge 0"/>.
            </p>} ko={<p>
                허용하는 계수만 다른 개념이 두 가지 있다. 임의의 두 점을 지나는 직선 전체를 포함하는 집합, 즉 θ가 모든 실수일 수 있는 집합을{" "}
                <b>affine</b> set이라고 한다. <M x="Ax = b"/>의 해집합이 affine이다. C의 모든 x와 모든 <M x="\theta \ge 0"/>에 대해{" "}
                <M x="\theta x \in C"/>이면 C를 <b>cone</b>이라고 한다. Cone이면서 convex인 집합이 <b>convex cone</b>이며, 이는 모든{" "}
                <M x="\theta_1, \theta_2 \ge 0"/>에 대해 <M x="\theta_1 x + \theta_2 y \in C"/>인 것과 같다.
            </p>}/>
            <Definition title={t("convex combination and convex hull", "convex combination과 convex hull")}>
                <Equation x="\sum_{i=1}^{k} \theta_i x_i, \quad \theta_i \ge 0, \; \sum_{i=1}^{k} \theta_i = 1, \qquad \operatorname{conv} S = \Big\{ \sum_{i} \theta_i x_i : x_i \in S, \; \theta_i \ge 0, \; \sum_i \theta_i = 1 \Big\}" terms={[
                    ["x_i", t("points", "점")], ["\\theta_i", t("weights", "가중치")], ["k", t("number of points", "점의 수")],
                    ["S", t("any set, convex or not", "임의의 집합. Convex가 아니어도 된다")], ["\\operatorname{conv} S", t("new term: convex hull, the smallest convex set that contains S", "새로 추가된 항. convex hull. S를 포함하는 가장 작은 convex set")],
                ]}/>
            </Definition>
            <Theorem>
                <T en={<p>A convex set contains every convex combination of its points.</p>} ko={<p>Convex set은 그 점들의 모든 convex combination을 포함한다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The proof is by induction on k. The case k = 2 is the definition. For k &gt; 2 at least one weight is below 1, say{" "}
                    <M x="\theta_k < 1"/>, and
                </p>} ko={<p>
                    k에 대한 귀납법을 쓴다. k = 2는 정의이다. k &gt; 2이면 1보다 작은 가중치가 있으므로 <M x="\theta_k < 1"/>이라고 할 수 있고, 다음이 성립한다.
                </p>}/>
                <Equation x="\sum_{i=1}^{k} \theta_i x_i = \theta_k x_k + (1 - \theta_k) \sum_{i=1}^{k-1} \frac{\theta_i}{1 - \theta_k} x_i" terms={[
                    ["\\theta_i / (1 - \\theta_k)", t("weights of the first k − 1 points, nonnegative with sum 1", "앞 k − 1개 점의 가중치. 0 이상이고 합이 1이다")],
                    ["x_i", t("points of the set", "집합의 점")],
                ]}/>
                <T en={<p>The inner sum lies in the set by the induction hypothesis, and the outer sum combines two points of the set. ∎</p>}
                   ko={<p>안쪽 합은 귀납 가정에 의해 집합 안에 있고, 바깥쪽은 집합의 두 점의 convex combination이다. ∎</p>}/>
            </Proof>
            <T en={<p>
                Table 1 lists the sets from which most constraints are built. Each row is verified by inserting{" "}
                <M x="z = \theta x + (1-\theta) y"/> into the inequality.
            </p>} ko={<p>
                표 1은 대부분의 제약을 만드는 기본 집합이다. 부등식에 <M x="z = \theta x + (1-\theta) y"/>를 대입하면 각 행을 확인할 수 있다.
            </p>}/>
            <table>
                <caption>{t("Table 1. Basic convex sets", "표 1. 기본적인 convex set")}</caption>
                <thead><tr><th>{t("set", "집합")}</th><th>{t("definition", "정의")}</th><th>{t("reason", "근거")}</th></tr></thead>
                <tbody>
                    <tr><th>halfspace</th><td><M x="a^\top x \le b"/></td><td><M x="a^\top z = \theta a^\top x + (1-\theta) a^\top y \le b"/></td></tr>
                    <tr><th>norm ball</th><td><M x="\lVert x - x_c \rVert \le r"/></td><td><M x="\lVert z - x_c \rVert \le \theta \lVert x - x_c \rVert + (1-\theta) \lVert y - x_c \rVert \le r"/></td></tr>
                    <tr><th>polyhedron</th><td><M x="Gx \le h, \; Ax = b"/></td><td>{t("intersection of halfspaces and hyperplanes", "halfspace와 hyperplane의 교집합")}</td></tr>
                    <tr><th>second-order cone</th><td><M x="\lVert x \rVert_2 \le s"/></td><td><M x="\lVert z \rVert_2 \le \theta \lVert x \rVert_2 + (1-\theta) \lVert y \rVert_2 \le \theta s_x + (1-\theta) s_y"/></td></tr>
                    <tr><th>positive semidefinite cone</th><td><M x="v^\top X v \ge 0 \;\; \forall v"/></td><td>{t("intersection over v of halfspaces in the entries of X", "모든 v에 대한, X의 성분에 대한 halfspace의 교집합")}</td></tr>
                </tbody>
            </table>
            <T en={<p>
                The second-order cone appears in robotics as the Coulomb friction cone. A force <M x="f"/> with normal component{" "}
                <M x="f_z"/> does not slip if
            </p>} ko={<p>
                Second-order cone은 로봇공학에서 Coulomb friction cone으로 나타난다. 수직 성분이 <M x="f_z"/>인 힘 <M x="f"/>는 다음 조건을 만족하면
                미끄러지지 않는다.
            </p>}/>
            <Equation x="\mathcal{K}_\mu = \left\{ f \in \mathbb{R}^3 \;:\; \sqrt{f_x^2 + f_y^2} \le \mu f_z \right\}" terms={[
                ["\\mathcal{K}_\\mu", t("new term: friction cone", "새로 추가된 항. friction cone")],
                ["f_x, f_y", t("tangential force", "접선 방향의 힘")], ["f_z", t("normal force", "수직 방향의 힘")],
                ["\\mu", t("friction coefficient. The half-angle of the cone is arctan μ", "마찰 계수. Cone의 half-angle은 arctan μ이다")],
            ]}/>
            <T en={<p>
                The left side is nonnegative, so the condition contains <M x="f_z \ge 0"/>: the ground can push and cannot pull.
            </p>} ko={<p>
                좌변이 0 이상이므로 이 조건은 <M x="f_z \ge 0"/>을 포함한다. 지면은 발을 밀 수만 있고 당길 수 없다.
            </p>}/>

            <h2>{t("Operations That Preserve Convexity", "Convexity를 보존하는 연산")}</h2>
            <T en={<p>
                In practice a set is recognized as convex by building it out of the sets in table 1 with operations that preserve convexity, rather
                than by checking the definition.
            </p>} ko={<p>
                실제로는 정의를 직접 확인하기보다, 표 1의 집합에서 출발하여 convexity를 보존하는 연산으로 만들 수 있는지를 보고 convex set을 판별한다.
            </p>}/>
            <Theorem title={t("operations", "연산")}>
                <T en={<><p>Let C, D and all <M x="C_\alpha"/> be convex. Then the following sets are convex.</p><ol>
                    <li>The intersection <M x="\bigcap_\alpha C_\alpha"/> of any family, finite or infinite.</li>
                    <li>The image <M x="\{Ax + b : x \in C\}"/> under an affine map.</li>
                    <li>The inverse image <M x="\{x : Ax + b \in C\}"/> under an affine map.</li>
                    <li>The product <M x="C \times D"/> and the sum <M x="C + D = \{x + y : x \in C, \; y \in D\}"/>.</li>
                    <li>The image under the perspective function <M x="P(x, s) = x / s"/>, if s &gt; 0 on C.</li>
                </ol></>} ko={<><p>C, D와 모든 <M x="C_\alpha"/>가 convex이면 다음 집합도 convex이다.</p><ol>
                    <li>유한하거나 무한한 임의의 집합족의 교집합 <M x="\bigcap_\alpha C_\alpha"/>.</li>
                    <li>Affine map에 의한 상 <M x="\{Ax + b : x \in C\}"/>.</li>
                    <li>Affine map에 의한 역상 <M x="\{x : Ax + b \in C\}"/>.</li>
                    <li>곱집합 <M x="C \times D"/>와 합 <M x="C + D = \{x + y : x \in C, \; y \in D\}"/>.</li>
                    <li>C에서 s &gt; 0일 때, perspective function <M x="P(x, s) = x / s"/>에 의한 상.</li>
                </ol></>}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    (1) Two points of the intersection lie in every <M x="C_\alpha"/>, hence so does their segment. (2) and (3) An affine map{" "}
                    <M x="g(x) = Ax + b"/> satisfies <M x="g(\theta x + (1-\theta) y) = \theta g(x) + (1-\theta) g(y)"/>, because{" "}
                    <M x="b = \theta b + (1-\theta) b"/>. Segments are mapped to segments, which gives both claims. (4) The product is checked componentwise,
                    and the sum is the image of the product under the linear map <M x="(x, y) \mapsto x + y"/>. (5) For points (x, s) and (y, r) of C,
                </p></>} ko={<><p>
                    (1) 교집합의 두 점은 모든 <M x="C_\alpha"/>에 속하므로 두 점을 잇는 선분도 모든 <M x="C_\alpha"/>에 속한다. (2)와 (3) Affine map{" "}
                    <M x="g(x) = Ax + b"/>는 <M x="b = \theta b + (1-\theta) b"/>이므로{" "}
                    <M x="g(\theta x + (1-\theta) y) = \theta g(x) + (1-\theta) g(y)"/>를 만족한다. 선분이 선분으로 옮겨지므로 두 명제가 모두 성립한다. (4)
                    곱집합은 성분마다 확인하면 되고, 합은 곱집합의 선형 사상 <M x="(x, y) \mapsto x + y"/>에 의한 상이다. (5) C의 두 점 (x, s)와 (y, r)에
                    대해 다음이 성립한다.
                </p></>}/>
                <Equation x="\frac{\theta x + (1-\theta) y}{\theta s + (1-\theta) r} = \eta \, \frac{x}{s} + (1 - \eta) \, \frac{y}{r}, \qquad \eta = \frac{\theta s}{\theta s + (1-\theta) r} \in [0, 1]" terms={[
                    ["s, r", t("positive last components of the two points", "두 점의 마지막 성분. 양수")], ["x, y", t("remaining components", "나머지 성분")],
                    ["\\theta", t("position on the segment in C", "C 안의 선분 위의 위치")], ["\\eta", t("position on the segment between the images", "두 상을 잇는 선분 위의 위치")],
                ]}/>
                <T en={<p>As θ runs over [0, 1], so does η, and the image of the segment is the segment between the images. ∎</p>}
                   ko={<p>θ가 [0, 1]을 지나면 η도 [0, 1]을 지난다. 따라서 선분의 상은 두 상을 잇는 선분이다. ∎</p>}/>
            </Proof>
            <Example title={t("sets that occur in robotics", "로봇공학에 나오는 집합")}>
                <T en={<ul>
                    <li>The friction cone is the inverse image of the second-order cone under the linear map{" "}
                        <M x="f \mapsto (f_x, f_y, \mu f_z)"/>, so it is convex by rule 3.</li>
                    <li>A leg with Jacobian J produces the foot force f with the joint torques <M x="\tau = J^\top f"/>. The forces that respect{" "}
                        <M x="|\tau_i| \le \tau_{\max}"/> form a polyhedron by rule 3, and those that also respect friction form an intersection, which is
                        convex by rule 1.</li>
                    <li>A pinhole camera maps the point (X, Y, Z) to (X/Z, Y/Z). By rule 5 the image of a convex object in front of the camera is
                        convex.</li>
                </ul>} ko={<ul>
                    <li>Friction cone은 선형 사상 <M x="f \mapsto (f_x, f_y, \mu f_z)"/>에 의한 second-order cone의 역상이므로 규칙 3에 의해 convex이다.</li>
                    <li>Jacobian이 J인 다리는 관절 torque <M x="\tau = J^\top f"/>로 발의 힘 f를 낸다. <M x="|\tau_i| \le \tau_{\max}"/>를 지키는 힘의
                        집합은 규칙 3에 의해 polyhedron이고, friction까지 함께 지키는 힘의 집합은 교집합이므로 규칙 1에 의해 convex이다.</li>
                    <li>Pinhole camera는 점 (X, Y, Z)를 (X/Z, Y/Z)로 보낸다. 규칙 5에 의해 카메라 앞에 있는 convex 물체의 영상은 convex이다.</li>
                </ul>}/>
            </Example>
            <T en={<p>
                Unions are not covered. The two points −1 and 1 form a union of two convex sets that does not contain 0. The free space around an
                obstacle is in general not convex either, since a segment between two collision-free points may cross the obstacle. This is the reason
                why collision avoidance needs separate treatment on the CBF page.
            </p>} ko={<p>
                합집합은 여기에 포함되지 않는다. 두 점 −1과 1은 convex set 두 개의 합집합이지만 0을 포함하지 않는다. 장애물 주변의 자유 공간도 일반적으로
                convex가 아니다. 충돌하지 않는 두 점을 잇는 선분이 장애물을 지날 수 있기 때문이다. CBF 페이지에서 충돌 회피를 따로 다루는 이유가 이것이다.
            </p>}/>

            <h2>{t("Projection", "Projection")}</h2>
            <T en={<p>The Euclidean projection of a point onto a set is the nearest point of the set.</p>}
               ko={<p>점의 집합으로의 Euclidean projection은 집합에서 그 점에 가장 가까운 점이다.</p>}/>
            <Equation x="\Pi_C(x) = \operatorname*{arg\,min}_{z \in C} \; \lVert z - x \rVert_2" terms={[
                ["\\Pi_C", t("new term: Euclidean projection onto C", "새로 추가된 항. C로의 Euclidean projection")],
                ["x", t("the point to project", "projection을 구할 점")], ["z", t("candidate in the set", "집합 안의 후보")],
            ]}/>
            <Theorem title={t("projection onto a closed convex set", "닫힌 convex set으로의 projection")}>
                <T en={<p>Let C be nonempty, closed and convex. For every x the nearest point exists and is unique. A point p of C is the projection of x if and only if</p>}
                   ko={<p>C가 공집합이 아니고 닫힌 convex set이라고 하자. 모든 x에 대해 가장 가까운 점이 존재하고 유일하다. C의 점 p가 x의 projection일 필요충분조건은 다음과 같다.</p>}/>
                <Equation x="(x - p)^\top (z - p) \le 0 \quad \forall z \in C" terms={[
                    ["p", t("projection of x", "x의 projection")], ["x - p", t("direction from the set to the point", "집합에서 점으로 향하는 방향")],
                    ["z", t("any point of C", "C의 임의의 점")],
                ]}/>
                <T en={<p>Furthermore <M x="\lVert \Pi_C(x) - \Pi_C(y) \rVert \le \lVert x - y \rVert"/> for all x and y, so the projection is continuous.</p>}
                   ko={<p>또한 모든 x, y에 대해 <M x="\lVert \Pi_C(x) - \Pi_C(y) \rVert \le \lVert x - y \rVert"/>이므로 projection은 연속이다.</p>}/>
            </Theorem>
            <Proof>
                <T en={<><p>
                    <b>Existence.</b> Take any <M x="z_0 \in C"/>. Only points with <M x="\lVert z - x \rVert \le \lVert z_0 - x \rVert"/> compete, and
                    these form a closed and bounded set. The distance is continuous and attains its minimum there.
                </p><p>
                    <b>Characterization.</b> Let p be nearest and z in C. By convexity <M x="p + s(z - p)"/> lies in C for 0 ≤ s ≤ 1, and
                </p></>} ko={<><p>
                    <b>존재성.</b> 임의의 <M x="z_0 \in C"/>를 잡는다. <M x="\lVert z - x \rVert \le \lVert z_0 - x \rVert"/>인 점만 후보가 되며, 이 점들은 유계인
                    닫힌 집합을 이룬다. 거리는 연속 함수이므로 이 집합에서 최솟값을 갖는다.
                </p><p>
                    <b>필요충분조건.</b> p가 가장 가까운 점이고 z가 C의 점이라고 하자. Convexity에 의해 0 ≤ s ≤ 1이면 <M x="p + s(z - p)"/>는 C 안에 있고, 다음이
                    성립한다.
                </p></>}/>
                <Equation x="\lVert p + s(z - p) - x \rVert^2 = \lVert p - x \rVert^2 - 2 s \, (x - p)^\top (z - p) + s^2 \lVert z - p \rVert^2" terms={[
                    ["s", t("position on the segment from p to z", "p에서 z로 향하는 선분 위의 위치")], ["p, x, z", t("nearest point, given point and a point of C", "가장 가까운 점, 주어진 점, C의 점")],
                ]}/>
                <T en={<><p>
                    If the inner product were positive, a small s would make the left side smaller than <M x="\lVert p - x \rVert^2"/>, which contradicts the
                    choice of p. Conversely, if the inequality holds, the identity at s = 1 gives{" "}
                    <M x="\lVert z - x \rVert^2 \ge \lVert p - x \rVert^2 + \lVert z - p \rVert^2"/>, so p is nearest and every other z is strictly farther.
                    This also proves uniqueness.
                </p><p>
                    <b>Continuity.</b> Let p and q be the projections of x and y. Insert z = q into the inequality for x, z = p into the inequality for y,
                    and add: <M x="(p - q)^\top (p - q) \le (p - q)^\top (x - y)"/>. The Cauchy–Schwarz inequality bounds the right side by{" "}
                    <M x="\lVert p - q \rVert \, \lVert x - y \rVert"/>. ∎
                </p></>} ko={<><p>
                    내적이 양수라면 s가 충분히 작을 때 좌변이 <M x="\lVert p - x \rVert^2"/>보다 작아지므로 p의 정의에 모순이다. 거꾸로 부등식이 성립하면 s = 1에서{" "}
                    <M x="\lVert z - x \rVert^2 \ge \lVert p - x \rVert^2 + \lVert z - p \rVert^2"/>을 얻는다. 따라서 p가 가장 가깝고 다른 모든 z는 더 멀다.
                    유일성도 함께 증명된다.
                </p><p>
                    <b>연속성.</b> p와 q를 x와 y의 projection이라고 하자. x에 대한 부등식에 z = q를, y에 대한 부등식에 z = p를 대입하여 더하면{" "}
                    <M x="(p - q)^\top (p - q) \le (p - q)^\top (x - y)"/>이다. Cauchy–Schwarz 부등식에 의해 우변은{" "}
                    <M x="\lVert p - q \rVert \, \lVert x - y \rVert"/> 이하이다. ∎
                </p></>}/>
            </Proof>
            <T en={<p>
                The inequality states that the angle at p between the direction to x and the direction to any point of C is at least 90°. Table 2 gives
                projections that follow from it in closed form.
            </p>} ko={<p>
                이 부등식은 p에서 x로 향하는 방향과 C의 임의의 점으로 향하는 방향의 각이 90° 이상임을 뜻한다. 표 2는 이 조건에서 closed form으로 구한 projection이다.
            </p>}/>
            <table>
                <caption>{t("Table 2. Projections in closed form", "표 2. Closed form으로 구하는 projection")}</caption>
                <thead><tr><th>{t("set", "집합")}</th><th>{t("projection of x", "x의 projection")}</th></tr></thead>
                <tbody>
                    <tr><th>halfspace <M x="a^\top x \le b"/></th><td><M x="x - \dfrac{\max(0, \, a^\top x - b)}{\lVert a \rVert^2} \, a"/></td></tr>
                    <tr><th>box <M x="l \le x \le u"/></th><td><M x="\min(\max(x, l), u)"/> {t("componentwise", "(성분별)")}</td></tr>
                    <tr><th>ball <M x="\lVert x \rVert \le r"/></th><td><M x="x \cdot \min(1, \, r / \lVert x \rVert)"/></td></tr>
                    <tr><th>affine set <M x="Ax = b"/></th><td><M x="x - A^\top (A A^\top)^{-1} (Ax - b)"/> {t("for independent rows", "(행이 일차 독립일 때)")}</td></tr>
                </tbody>
            </table>
            <Example title={t("projection onto an intersection", "교집합으로의 projection")}>
                <T en={<p>
                    Let <M x="C_1 = \{x_2 \le 0\}"/>, <M x="C_2 = \{x_1 + x_2 \le 0\}"/> and x = (2, 1). Projecting onto <M x="C_1"/> gives (2, 0), and
                    projecting the result onto <M x="C_2"/> gives (1, −1), which lies in both sets at the squared distance 1 + 4 = 5 from x. The nearest
                    point of the intersection is (0.5, −0.5) at the squared distance 2.25 + 2.25 = 4.5: here only the second constraint is active, and
                    (x − p) = (1.5, 1.5) is parallel to its normal. Projections onto the individual sets, applied one after the other, therefore do not
                    give the projection onto the intersection.
                </p>} ko={<p>
                    <M x="C_1 = \{x_2 \le 0\}"/>, <M x="C_2 = \{x_1 + x_2 \le 0\}"/>, x = (2, 1)이라고 하자. <M x="C_1"/>으로 projection하면 (2, 0)이고, 이를
                    다시 <M x="C_2"/>로 projection하면 (1, −1)이다. 이 점은 두 집합에 모두 속하며 x에서의 제곱 거리는 1 + 4 = 5이다. 그러나 교집합에서 가장 가까운
                    점은 (0.5, −0.5)이고 제곱 거리는 2.25 + 2.25 = 4.5이다. 이 점에서는 두 번째 제약만 active이고, x − p = (1.5, 1.5)가 그 normal과
                    평행하다. 따라서 각 집합으로의 projection을 차례로 적용한 결과는 교집합으로의 projection과 다르다.
                </p>}/>
            </Example>

            <h2>{t("Separating and Supporting Hyperplanes", "Separating hyperplane과 supporting hyperplane")}</h2>
            <Theorem title={t("separation of a point", "점의 분리")}>
                <T en={<p>Let x be a point outside the nonempty closed convex set C and p its projection. The direction from p to x separates them:</p>}
                   ko={<p>x가 공집합이 아닌 닫힌 convex set C 밖의 점이고 p가 그 projection이면, p에서 x로 향하는 방향이 둘을 분리한다.</p>}/>
                <Equation x="a = \frac{x - p}{\lVert x - p \rVert}, \quad b = a^\top p \quad\Longrightarrow\quad a^\top z \le b \;\; \forall z \in C, \qquad a^\top x > b" terms={[
                    ["p", t("projection of x onto C", "x의 C로의 projection")], ["a", t("new term: unit normal of the hyperplane", "새로 추가된 항. hyperplane의 unit normal")],
                    ["b", t("offset of the hyperplane", "hyperplane의 위치")], ["z", t("any point of the set", "집합의 임의의 점")],
                ]}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The projection theorem gives <M x="(x-p)^\top (z-p) \le 0"/>, which after division by <M x="\lVert x - p \rVert"/> is{" "}
                    <M x="a^\top z \le a^\top p = b"/>. For the point itself, <M x="a^\top x - b = a^\top (x - p) = \lVert x - p \rVert > 0"/>. ∎
                </p>} ko={<p>
                    Projection 정리에 의해 <M x="(x-p)^\top (z-p) \le 0"/>이고, <M x="\lVert x - p \rVert"/>로 나누면{" "}
                    <M x="a^\top z \le a^\top p = b"/>이다. x에 대해서는 <M x="a^\top x - b = a^\top (x - p) = \lVert x - p \rVert > 0"/>이다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The hyperplane is a certificate. To prove that x is not in C it suffices to present a and b, without searching the set. The duality
                page turns the same argument into a lower bound for optimization problems. It also follows that a closed convex set is the
                intersection of all halfspaces that contain it, because every point outside is excluded by one of them.
            </p>} ko={<p>
                이 hyperplane은 x ∉ C의 certificate이다. x가 C에 속하지 않음을 보이려면 집합을 탐색할 필요 없이 a와 b를 제시하면 된다. Duality
                페이지에서는 같은 논리로 최적화 문제의 하한을 만든다. 또한 닫힌 convex set은 그 집합을 포함하는 모든 halfspace의 교집합이다. 집합 밖의 모든 점이
                그 가운데 어느 하나에서 제외되기 때문이다.
            </p>}/>
            <Theorem title="supporting hyperplane theorem">
                <T en={<p>
                    Let C be convex and <M x="x_0"/> a boundary point of C. There is <M x="a \ne 0"/> with <M x="a^\top z \le a^\top x_0"/> for all z in C.
                    The hyperplane <M x="\{z : a^\top z = a^\top x_0\}"/> is called a supporting hyperplane of C at <M x="x_0"/>.
                </p>} ko={<p>
                    C가 convex이고 <M x="x_0"/>이 C의 경계점이면, 모든 z ∈ C에 대해 <M x="a^\top z \le a^\top x_0"/>인 <M x="a \ne 0"/>이 존재한다. Hyperplane{" "}
                    <M x="\{z : a^\top z = a^\top x_0\}"/>을 <M x="x_0"/>에서 C의 supporting hyperplane이라고 한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    A convex set and its closure have the same interior (Rockafellar, 1970, section 6). As <M x="x_0"/> is not an interior point of the
                    closure, there are points <M x="x_k"/> outside the closure with <M x="x_k \to x_0"/>. The previous theorem supplies unit vectors{" "}
                    <M x="a_k"/> with <M x="a_k^\top z < a_k^\top x_k"/> for all z in C. Unit vectors lie in a compact set, so a subsequence converges to a unit
                    vector a, and the inequality becomes <M x="a^\top z \le a^\top x_0"/> in the limit. ∎
                </p>} ko={<p>
                    Convex set과 그 closure의 interior는 같다(Rockafellar, 1970, 6절). <M x="x_0"/>은 closure의 interior point가 아니므로, closure 밖의 점{" "}
                    <M x="x_k"/>를 <M x="x_k \to x_0"/>이 되도록 잡을 수 있다. 앞의 정리에 의해 모든 z ∈ C에 대해 <M x="a_k^\top z < a_k^\top x_k"/>인 단위 벡터{" "}
                    <M x="a_k"/>가 있다. 단위 벡터의 집합은 compact이므로 어떤 부분수열이 단위 벡터 a로 수렴하고, 극한에서{" "}
                    <M x="a^\top z \le a^\top x_0"/>을 얻는다. ∎
                </p>}/>
            </Proof>
            <Theorem title="separating hyperplane theorem">
                <T en={<p>
                    Let C and D be nonempty convex sets without a common point. There are <M x="a \ne 0"/> and b with <M x="a^\top x \le b"/> for all x in
                    C and <M x="a^\top y \ge b"/> for all y in D.
                </p>} ko={<p>
                    C와 D가 공집합이 아니고 공통점이 없는 convex set이면, 모든 x ∈ C에 대해 <M x="a^\top x \le b"/>이고 모든 y ∈ D에 대해{" "}
                    <M x="a^\top y \ge b"/>인 <M x="a \ne 0"/>과 b가 존재한다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    The set <M x="S = \{x - y : x \in C, \; y \in D\}"/> is convex by the rules above and does not contain 0. If 0 lies outside the closure
                    of S, the first theorem separates it. Otherwise 0 is a boundary point of S, and the supporting hyperplane theorem applies. In both cases there is{" "}
                    <M x="a \ne 0"/> with <M x="a^\top (x - y) \le 0"/>, that is <M x="a^\top x \le a^\top y"/> for all x and y. Take{" "}
                    <M x="b = \sup_{x \in C} a^\top x"/>. ∎
                </p>} ko={<p>
                    집합 <M x="S = \{x - y : x \in C, \; y \in D\}"/>는 앞의 규칙에 의해 convex이고 0을 포함하지 않는다. 0이 S의 closure 밖에 있으면 첫 번째 정리로
                    분리한다. 그렇지 않으면 0은 S의 경계점이므로 supporting hyperplane theorem을 적용한다. 어느 경우에나{" "}
                    <M x="a^\top (x - y) \le 0"/>, 즉 모든 x, y에 대해 <M x="a^\top x \le a^\top y"/>인 <M x="a \ne 0"/>이 있다.{" "}
                    <M x="b = \sup_{x \in C} a^\top x"/>로 두면 된다. ∎
                </p>}/>
            </Proof>
            <T en={<p>
                The inequalities of the last theorem need not be strict. The closed sets <M x="\{x_2 \le 0\}"/> and{" "}
                <M x="\{x_1 > 0, \; x_1 x_2 \ge 1\}"/> are disjoint, yet their distance is 0 and only the hyperplane <M x="x_2 = 0"/> separates them.
                If one of two closed sets is also bounded, their distance is positive and strict separation is possible.
            </p>} ko={<p>
                마지막 정리의 부등식이 항상 strict인 것은 아니다. 닫힌 집합 <M x="\{x_2 \le 0\}"/>과 <M x="\{x_1 > 0, \; x_1 x_2 \ge 1\}"/>은 서로 만나지 않지만
                거리가 0이고, hyperplane <M x="x_2 = 0"/>만이 둘을 분리한다. 닫힌 두 집합 가운데 하나가 유계이면 거리가 양수이므로 strict하게 분리할 수 있다.
            </p>}/>

            <h2>{t("Cones and Generalized Inequalities", "Cone과 generalized inequality")}</h2>
            <Definition title={t("proper cone and generalized inequality", "proper cone과 generalized inequality")}>
                <T en={<p>
                    A convex cone K is proper if it is closed, has a nonempty interior and contains no line. It defines the generalized inequality
                </p>} ko={<p>
                    닫혀 있고, interior가 공집합이 아니며, 직선을 포함하지 않는 convex cone K를 proper cone이라고 한다. K는 다음의 generalized inequality를 정의한다.
                </p>}/>
                <Equation x="x \preceq_K y \iff y - x \in K" terms={[
                    ["K", t("proper cone", "proper cone")], ["\\preceq_K", t("new term: generalized inequality with respect to K", "새로 추가된 항. K에 대한 generalized inequality")],
                    ["x, y", t("vectors or symmetric matrices", "벡터 또는 대칭 행렬")],
                ]}/>
            </Definition>
            <T en={<p>
                For <M x="K = \mathbb{R}^n_+"/> this is the componentwise inequality in <M x="Gx \le h"/>. For the positive semidefinite cone it is the
                matrix inequality <M x="X \preceq Y"/>. For the second-order cone, <M x="(Ax + b, \; c^\top x + d) \succeq_K 0"/> means{" "}
                <M x="\lVert Ax + b \rVert_2 \le c^\top x + d"/>. Inequalities may be added and scaled by nonnegative numbers, because K is a convex cone, and{" "}
                <M x="x \preceq_K y \preceq_K x"/> implies x = y, because K contains no line. In contrast to real numbers, two elements can be
                incomparable: for diag(1, 0) and diag(0, 1) neither difference is positive semidefinite.
            </p>} ko={<p>
                <M x="K = \mathbb{R}^n_+"/>이면 <M x="Gx \le h"/>에 쓰는 성분별 부등식이고, positive semidefinite cone이면 행렬 부등식{" "}
                <M x="X \preceq Y"/>이다. Second-order cone에서 <M x="(Ax + b, \; c^\top x + d) \succeq_K 0"/>은{" "}
                <M x="\lVert Ax + b \rVert_2 \le c^\top x + d"/>를 뜻한다. K가 convex cone이므로 부등식을 서로 더하거나 0 이상의 수를 곱할 수 있고, K가 직선을
                포함하지 않으므로 <M x="x \preceq_K y \preceq_K x"/>이면 x = y이다. 실수와 달리 두 원소를 비교할 수 없는 경우가 있다. diag(1, 0)과 diag(0, 1)은
                어느 쪽의 차도 positive semidefinite가 아니다.
            </p>}/>
            <Definition title="dual cone">
                <Equation x="K^* = \{ y : x^\top y \ge 0 \;\; \forall x \in K \}" terms={[
                    ["K^*", t("new term: dual cone of K. Its negative is the polar cone", "새로 추가된 항. K의 dual cone. 부호를 바꾼 집합이 polar cone이다")],
                    ["x", t("any element of K", "K의 임의의 원소")], ["y", t("element of the dual cone", "dual cone의 원소")],
                ]}/>
            </Definition>
            <T en={<p>
                <M x="K^*"/> is an intersection of halfspaces and therefore a closed convex cone for every K. The nonnegative orthant is its own dual.
                For the friction cone, split <M x="y = (y_t, y_z)"/> into the tangential and the normal part. For a given{" "}
                <M x="f_z \ge 0"/> the product <M x="f^\top y"/> is smallest when the tangential force has the largest length <M x="\mu f_z"/> and points
                against <M x="y_t"/>:
            </p>} ko={<p>
                <M x="K^*"/>는 halfspace의 교집합이므로 어떤 K에 대해서도 닫힌 convex cone이다. Nonnegative orthant의 dual은 자기 자신이다. Friction cone에서는{" "}
                <M x="y = (y_t, y_z)"/>를 접선 성분과 수직 성분으로 나눈다. <M x="f_z \ge 0"/>이 주어지면, 접선 방향의 힘이 최대 크기 <M x="\mu f_z"/>를 갖고{" "}
                <M x="y_t"/>와 반대 방향일 때 <M x="f^\top y"/>가 가장 작다.
            </p>}/>
            <Equation x="\min_{f \in \mathcal{K}_\mu, \, f_z \text{ fixed}} f^\top y = f_z \, ( y_z - \mu \lVert y_t \rVert ) \ge 0 \iff \lVert y_t \rVert \le \tfrac{1}{\mu} y_z, \qquad \mathcal{K}_\mu^* = \mathcal{K}_{1/\mu}" terms={[
                ["y_t, y_z", t("tangential and normal part of y", "y의 접선 성분과 수직 성분")], ["f_z", t("normal force", "수직 방향의 힘")],
                ["\\mu", t("friction coefficient", "마찰 계수")], ["\\mathcal{K}_{1/\\mu}", t("cone of the same form with the coefficient 1/μ", "계수가 1/μ인 같은 형태의 cone")],
            ]}/>
            <T en={<p>
                If y is the velocity of the contact point, <M x="f^\top y"/> is the power of the contact force, and{" "}
                <M x="\mathcal{K}_\mu^*"/> contains the velocities at which this power is nonnegative for every admissible force. For μ = 1 the cone is the
                second-order cone, which is equal to its dual. Such cones are called self-dual.
            </p>} ko={<p>
                y를 접촉점의 속도로 보면 <M x="f^\top y"/>는 contact force의 일률이고, <M x="\mathcal{K}_\mu^*"/>는 허용되는 모든 힘에 대해 일률이 0 이상인 속도의
                집합이다. μ = 1이면 second-order cone이며 dual cone과 같다. 이러한 cone을 self-dual이라고 한다.
            </p>}/>
            <Theorem>
                <T en={<p>
                    Let K be a closed convex cone. (1) p is the projection of x onto K if and only if p ∈ K, <M x="(x - p)^\top p = 0"/> and{" "}
                    <M x="-(x - p) \in K^*"/>. (2) <M x="K^{**} = K"/>.
                </p>} ko={<p>
                    K가 닫힌 convex cone이라고 하자. (1) p가 x의 K로의 projection일 필요충분조건은 p ∈ K, <M x="(x - p)^\top p = 0"/>,{" "}
                    <M x="-(x - p) \in K^*"/>이다. (2) <M x="K^{**} = K"/>이다.
                </p>}/>
            </Theorem>
            <Proof>
                <T en={<p>
                    (1) Let p be the projection. The points 0 and 2p lie in K. Inserting them into{" "}
                    <M x="(x-p)^\top (z-p) \le 0"/> gives <M x="-(x-p)^\top p \le 0"/> and <M x="(x-p)^\top p \le 0"/>, so the product is 0, and the inequality
                    reduces to <M x="(x-p)^\top z \le 0"/> for all z in K. Conversely, the three conditions imply the inequality. (2) Every x in K satisfies{" "}
                    <M x="x^\top y \ge 0"/> for all y in <M x="K^*"/>, so <M x="K \subseteq K^{**}"/>. If x is not in K, then{" "}
                    <M x="y = -(x - p)"/> lies in <M x="K^*"/> by (1), and <M x="x^\top y = -(x-p)^\top (x - p) < 0"/>, so x is not in{" "}
                    <M x="K^{**}"/>. ∎
                </p>} ko={<p>
                    (1) p가 projection이라고 하자. 0과 2p는 K에 속한다. 두 점을 <M x="(x-p)^\top (z-p) \le 0"/>에 대입하면{" "}
                    <M x="-(x-p)^\top p \le 0"/>과 <M x="(x-p)^\top p \le 0"/>이므로 내적은 0이다. 따라서 부등식은 모든 z ∈ K에 대해{" "}
                    <M x="(x-p)^\top z \le 0"/>이 된다. 거꾸로 세 조건에서 원래의 부등식이 나온다. (2) K의 모든 x는 <M x="K^*"/>의 모든 y에 대해{" "}
                    <M x="x^\top y \ge 0"/>을 만족하므로 <M x="K \subseteq K^{**}"/>이다. x가 K에 속하지 않으면 (1)에 의해{" "}
                    <M x="y = -(x - p)"/>가 <M x="K^*"/>에 속하고 <M x="x^\top y = -(x-p)^\top (x - p) < 0"/>이므로, x는 <M x="K^{**}"/>에도 속하지 않는다. ∎
                </p>}/>
            </Proof>

            <h2>{t("Projection onto the Friction Cone", "Friction cone으로의 projection")}</h2>
            <T en={<p>
                The theorem yields the projection used in the demo. A force inside the cone is unchanged, a force in the polar cone{" "}
                <M x="-\mathcal{K}_{1/\mu}"/> maps to zero, and any other force maps to the boundary:
            </p>} ko={<p>
                이 정리에서 demo에 쓰는 projection을 얻는다. Cone 안쪽의 힘은 그대로 두고, polar cone <M x="-\mathcal{K}_{1/\mu}"/> 안의 힘은 0으로 보내며,
                그 밖의 힘은 cone의 경계로 보낸다.
            </p>}/>
            <Equation x="\Pi(f) = \begin{cases} f & \tau \le \mu f_z \\ 0 & \mu \tau \le -f_z \\ \big( \mu n \, f_t / \tau, \; n \big), \;\; n = \dfrac{\mu \tau + f_z}{1 + \mu^2} & \text{otherwise} \end{cases}" terms={[
                ["f_t, f_z", t("tangential and normal part of the force", "힘의 접선 성분과 수직 성분")], ["\\tau", <T en={<>length of the tangential force, ‖f<sub>t</sub>‖</>} ko={<>접선 방향 힘의 크기 ‖f<sub>t</sub>‖</>}/>],
                ["n", t("new term: normal component of the projection", "새로 추가된 항. projection의 수직 성분")], ["\\mu", t("friction coefficient", "마찰 계수")],
            ]}/>
            <Proof>
                <T en={<p>
                    In the second case <M x="-f \in \mathcal{K}_{1/\mu}"/>, and p = 0 satisfies the three conditions. In the third case p lies on the boundary of the
                    cone, and with <M x="s = (\tau - \mu f_z)/(1 + \mu^2) > 0"/> a direct computation gives{" "}
                    <M x="f - p = s \, (f_t/\tau, \; -\mu)"/>. Its product with p is <M x="s(\mu n - \mu n) = 0"/>, and{" "}
                    <M x="-(f - p)"/> has the tangential length s and the normal component μs, so it lies on the boundary of <M x="\mathcal{K}_{1/\mu}"/>. ∎
                </p>} ko={<p>
                    둘째 경우에는 <M x="-f \in \mathcal{K}_{1/\mu}"/>이므로 p = 0이 세 조건을 만족한다. 셋째 경우에는 p가 cone의 경계에 있고,{" "}
                    <M x="s = (\tau - \mu f_z)/(1 + \mu^2) > 0"/>으로 두면 계산에 의해 <M x="f - p = s \, (f_t/\tau, \; -\mu)"/>이다. p와의 내적은{" "}
                    <M x="s(\mu n - \mu n) = 0"/>이다. <M x="-(f - p)"/>는 접선 성분의 크기가 s, 수직 성분이 μs이므로 <M x="\mathcal{K}_{1/\mu}"/>의 경계에
                    있다. ∎
                </p>}/>
            </Proof>
            <Example>
                <T en={<p>
                    Let f = (3, 4, 2) N and μ = 0.5. The tangential force is τ = 5 N, and the cone allows only μf<sub>z</sub> = 1 N, so f would slip. Since μτ = 2.5
                    exceeds −f<sub>z</sub> = −2, the third case applies: n = (2.5 + 2)/1.25 = 3.6 N, the tangential length is 0.5 · 3.6 = 1.8 N, and
                    p = (1.8 · 3/5, 1.8 · 4/5, 3.6) = (1.08, 1.44, 3.6). The residual is f − p = (1.92, 2.56, −1.6). Its product with p is
                    2.0736 + 3.6864 − 5.76 = 0, and its length <M x="\sqrt{12.8} \approx 3.578"/> is the distance to the cone. The separating hyperplane has the
                    normal a = (0.537, 0.716, −0.447) and the offset b = 0. It touches the cone along the ray through p.
                </p>} ko={<p>
                    f = (3, 4, 2) N, μ = 0.5라고 하자. 접선 방향의 힘은 τ = 5 N이고 cone이 허용하는 크기는 μf<sub>z</sub> = 1 N이므로 f는 미끄러진다. μτ = 2.5가
                    −f<sub>z</sub> = −2보다 크므로 셋째 경우이다. n = (2.5 + 2)/1.25 = 3.6 N, 접선 성분의 크기는 0.5 · 3.6 = 1.8 N이고, p = (1.8 · 3/5, 1.8 · 4/5, 3.6) =
                    (1.08, 1.44, 3.6)이다. 잔차는 f − p = (1.92, 2.56, −1.6)이다. p와의 내적은 2.0736 + 3.6864 − 5.76 = 0이고, 크기{" "}
                    <M x="\sqrt{12.8} \approx 3.578"/>이 cone까지의 거리이다. Separating hyperplane의 normal은 a = (0.537, 0.716, −0.447)이고 b = 0이다. 이
                    hyperplane은 p를 지나는 반직선을 따라 cone에 접한다.
                </p>}/>
            </Example>

            <h2>Demo</h2>
            <DemoBoundary><SetLab/></DemoBoundary>
            <T en={<p>
                For the shell the violet plane still touches the nearest point, but parts of the set lie beyond it and part of the chord leaves the
                set. Without convexity neither the definition nor the separation theorem holds. At the center of the shell the nearest point is not even
                unique, since every point of the inner sphere has the same distance.
            </p>} ko={<p>
                Shell에서도 보라색 평면은 가장 가까운 점에 닿지만, 집합의 일부가 평면 너머에 있고 선분의 일부는 집합을 벗어난다. Convexity가 없으므로 정의와 separation
                정리가 모두 성립하지 않는다. Shell의 중심에서는 안쪽 구면의 모든 점이 같은 거리에 있으므로 가장 가까운 점이 유일하지도 않다.
            </p>}/>

            <h2>{t("Limitations", "한계")}</h2>
            <T en={<ul>
                <li>Closed-form projections exist only for simple sets. The projection onto an intersection is itself an optimization problem, for a
                    polyhedron a quadratic program.</li>
                <li>The theorems require a closed set. The open interval (0, 1) is convex, but the point 2 has no nearest point in it.</li>
                <li>In floating-point arithmetic a projected point can violate the constraint by rounding. Membership is therefore tested with a tolerance,
                    here 1e-9 on the distance between a point and its projection. When x is closer to the set than this, the direction x − p consists
                    of rounding errors and no normal should be computed from it.</li>
                <li>The friction cone assumes a point contact with known μ and says nothing about torsional friction. A robot uses a value of μ below the
                    estimate, because a force on the boundary of the cone has no margin.</li>
                <li>Friction cones are second-order cones and polyhedral solvers do not accept them directly. The next pages either replace the cone by a
                    pyramid or use a solver for second-order cone programs, as in the grasping problems of Lobo et al. (1998) and Boyd and Wegbreit
                    (2007).</li>
            </ul>} ko={<ul>
                <li>Closed-form projection은 단순한 집합에만 있다. 교집합으로의 projection은 그 자체가 최적화 문제이며, polyhedron이라면 quadratic program이다.</li>
                <li>위의 정리에는 닫힌 집합이라는 조건이 필요하다. 열린 구간 (0, 1)은 convex이지만 점 2에서 가장 가까운 점이 없다.</li>
                <li>부동소수점 연산에서는 projection한 점이 반올림 오차만큼 제약을 어길 수 있다. 따라서 집합에 속하는지는 tolerance를 두고 판정하며, 여기서는 점과 그
                    projection 사이의 거리에 1e-9를 쓴다. x가 이보다 집합에 가까우면 x − p가 반올림 오차로 이루어지므로 여기서 normal을 구해서는 안 된다.</li>
                <li>Friction cone은 μ를 아는 점 접촉을 가정하며 torsional friction은 다루지 않는다. Cone의 경계에 있는 힘에는 여유가 없으므로 로봇에서는 추정한 값보다 작은
                    μ를 쓴다.</li>
                <li>Friction cone은 second-order cone이므로 polyhedron만 다루는 solver에 그대로 넣을 수 없다. 이후 페이지에서는 cone을 pyramid로 바꾼다. Lobo et
                    al.(1998)과 Boyd와 Wegbreit(2007)의 grasping 문제처럼 second-order cone program의 solver를 쓰는 방법도 있다.</li>
            </ul>}/>

            <h2>Implementation</h2>
            <Source files={[{path: "python/copt/convex/sets.py", code: python}, {path: "document/src/engine/sets.ts", code: typescript}]}/>
            <References works={["boyd", "rockafellar", "lobo", "wegbreit"]}/>
        </>
    )
}

export default ConvexSets
