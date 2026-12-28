import {ComponentType, lazy} from "react"
import {Localized} from "./i18n"

export const REPO = "https://github.com/robotics-study/control_and_optimizatin_basic"
export const HOME = "https://robotics-study.github.io/control_and_optimizatin_basic/"

export type SectionId = "convex" | "algorithms" | "feedback" | "optimal"

export interface SectionInfo {
    id: SectionId
    title: Localized
    desc: Localized
    body: ComponentType
}

export const SECTIONS: SectionInfo[] = [
    {
        id: "convex", title: {en: "Convex Optimization", ko: "Convex Optimization"}, body: lazy(() => import("./pages/intro/Convex")),
        desc: {
            en: "Convex sets, convex functions and convex problems, with the optimality conditions that the later pages use.",
            ko: "Convex set, convex function, convex problem과 이후 페이지에서 쓰는 optimality condition.",
        },
    },
    {
        id: "algorithms", title: {en: "Optimization Algorithms", ko: "Optimization Algorithms"}, body: lazy(() => import("./pages/intro/Algorithms")),
        desc: {
            en: "Iterative methods for unconstrained problems and for problems with inequality constraints.",
            ko: "Unconstrained problem과 inequality constraint가 있는 문제를 푸는 iterative method.",
        },
    },
    {
        id: "feedback", title: {en: "Feedback Control", ko: "Feedback Control"}, body: lazy(() => import("./pages/intro/Feedback")),
        desc: {
            en: "PID control and the analysis of stability, robustness, controllability and observability.",
            ko: "PID 제어와 stability, robustness, controllability, observability의 분석.",
        },
    },
    {
        id: "optimal", title: {en: "Optimization-Based Control", ko: "Optimization-Based Control"}, body: lazy(() => import("./pages/intro/Optimal")),
        desc: {
            en: "Controllers defined by an optimization problem: LQR, MPC, CBF and iLQR.",
            ko: "Optimization problem으로 정의하는 제어기. LQR, MPC, CBF, iLQR을 다룬다.",
        },
    },
]

export interface PageInfo {
    slug: string
    section: SectionId
    title: Localized
    blurb: Localized
    topics: string[]
    source: {python: string; typescript: string}
    body: ComponentType
}

const source = (python: string, typescript: string) => ({python: `python/copt/${python}.py`, typescript: `document/src/engine/${typescript}.ts`})
const same = (name: string): Localized => ({en: name, ko: name})

// 배열 순서가 읽는 순서다.
export const PAGES: PageInfo[] = [
    {
        slug: "convex-sets", section: "convex", title: same("Convex Sets"), body: lazy(() => import("./pages/ConvexSets")),
        topics: ["Convex sets", "Friction cone"], source: source("convex/sets", "sets"),
        blurb: {
            en: "Convex sets, projection and the separating hyperplane, with the friction cone of a contact as the main example.",
            ko: "Convex set, projection, separating hyperplane을 접촉의 friction cone을 예로 들어 다룬다.",
        },
    },
    {
        slug: "convex-functions", section: "convex", title: same("Convex Functions"), body: lazy(() => import("./pages/ConvexFunctions")),
        topics: ["Convex functions"], source: source("convex/functions", "functions"),
        blurb: {
            en: "Chords, tangent planes and Hessians: the definition of a convex function and its first- and second-order conditions on 3D graphs.",
            ko: "Chord, tangent plane, Hessian으로 보는 convex function의 정의와 1차, 2차 조건. 3D 그래프에서 확인한다.",
        },
    },
    {
        slug: "convex-problems", section: "convex", title: same("LP, QP and SOCP"), body: lazy(() => import("./pages/Problems")),
        topics: ["QP", "Quadruped"], source: source("convex/forces", "forces"),
        blurb: {
            en: "The standard form of a convex problem and its classes, with the contact forces of a standing Go2 quadruped solved as a QP.",
            ko: "Convex problem의 standard form과 종류. 서 있는 quadruped robot Go2의 contact force를 QP로 구한다.",
        },
    },
    {
        slug: "duality", section: "convex", title: same("Duality and KKT Conditions"), body: lazy(() => import("./pages/Duality")),
        topics: ["Duality", "KKT"], source: source("convex/duality", "duality"),
        blurb: {
            en: "Lagrangian, dual function, KKT conditions and sensitivity, where the multiplier of a wall is the contact force on a fingertip.",
            ko: "Lagrangian, dual function, KKT 조건, sensitivity. 벽의 multiplier가 손끝의 contact force임을 보인다.",
        },
    },
    {
        slug: "descent", section: "algorithms", title: same("Gradient Descent and Newton's Method"), body: lazy(() => import("./pages/Descent")),
        topics: ["Newton's method"], source: source("convex/descent", "descent"),
        blurb: {
            en: "Backtracking line search, the effect of the condition number, and quadratic convergence of Newton's method.",
            ko: "Backtracking line search, condition number의 영향, Newton's method의 quadratic convergence.",
        },
    },
    {
        slug: "interior-point", section: "algorithms", title: same("Interior-Point Methods"), body: lazy(() => import("./pages/InteriorPoint")),
        topics: ["Interior-point"], source: source("convex/qp", "qp"),
        blurb: {
            en: "The logarithmic barrier, the central path inside a polytope, and the primal-dual QP solver used by the control pages.",
            ko: "Logarithmic barrier, polytope 안의 central path, 제어 페이지에서 쓰는 primal-dual QP solver.",
        },
    },
    {
        slug: "stability", section: "feedback", title: {en: "State Space and Lyapunov Stability", ko: "State Space와 Lyapunov Stability"}, body: lazy(() => import("./pages/Stability")),
        topics: ["Lyapunov"], source: source("control/stability", "stability"),
        blurb: {
            en: "Linearisation and Lyapunov functions, and the region of attraction of a pendulum with limited torque.",
            ko: "Linearization과 Lyapunov function, torque가 제한된 pendulum의 region of attraction.",
        },
    },
    {
        slug: "pid", section: "feedback", title: {en: "PID Control", ko: "PID"}, body: lazy(() => import("./pages/Pid")),
        topics: ["PID"], source: source("control/pid", "pid"),
        blurb: {
            en: "The role of the three terms, steady-state error, gain selection and integral windup for the altitude of a multirotor.",
            ko: "Multirotor의 고도 제어에서 보는 세 항의 역할, steady-state error, gain을 정하는 방법, integral windup.",
        },
    },
    {
        slug: "poles", section: "feedback", title: {en: "Poles and the Routh–Hurwitz Criterion", ko: "Pole과 Routh–Hurwitz Criterion"}, body: lazy(() => import("./pages/Poles")),
        topics: ["Root locus"], source: source("control/poles", "poles"),
        blurb: {
            en: "Stability and step response of continuous-time and discrete-time linear systems: poles and zeros, the Routh–Hurwitz criterion, the root locus and the sampling period.",
            ko: "Continuous-time과 discrete-time 선형 시스템의 안정성과 step 응답. Pole과 zero, Routh–Hurwitz criterion, root locus, sampling period를 다룬다.",
        },
    },
    {
        slug: "margins", section: "feedback", title: same("Nyquist Criterion and Stability Margins"), body: lazy(() => import("./pages/Margins")),
        topics: ["Nyquist", "Stability margins"], source: source("control/margins", "margins"),
        blurb: {
            en: "Closed-loop stability from the frequency response: gain, phase and delay margins, the maximum sensitivity and Bode's sensitivity integral.",
            ko: "Frequency response로 closed-loop 안정성을 판별한다. Gain margin, phase margin, delay margin, maximum sensitivity, Bode's sensitivity integral을 다룬다.",
        },
    },
    {
        slug: "controllability", section: "feedback", title: {en: "Controllability and Observability", ko: "Controllability와 Observability"}, body: lazy(() => import("./pages/Controllability")),
        topics: ["Controllability"], source: source("control/controllability", "controllability"),
        blurb: {
            en: "Rank conditions, the PBH test and the Gramian for two inverted pendulums on one cart, followed by pole placement and observers.",
            ko: "Rank condition, PBH test, Gramian을 카트 하나에 세운 inverted pendulum 두 개로 다루고, pole placement와 observer를 설명한다.",
        },
    },
    {
        slug: "lqr", section: "optimal", title: {en: "Linear Quadratic Regulator (LQR)", ko: "LQR"}, body: lazy(() => import("./pages/Lqr")),
        topics: ["LQR"], source: source("control/lqr", "lqr"),
        blurb: {
            en: "Dynamic programming, the Riccati equation and the optimal gain that balances a cart-pole.",
            ko: "Dynamic programming, Riccati equation, cart-pole의 균형을 잡는 최적 gain.",
        },
    },
    {
        slug: "mpc", section: "optimal", title: {en: "Model Predictive Control (MPC)", ko: "MPC"}, body: lazy(() => import("./pages/Mpc")),
        topics: ["MPC"], source: source("control/mpc", "mpc"),
        blurb: {
            en: "A QP at every sampling instant: horizon, terminal cost and soft constraints, compared with a saturated LQR on a short track.",
            ko: "Sampling instant마다 푸는 QP. Horizon, terminal cost, soft constraint를 다루고 짧은 트랙에서 saturated LQR과 비교한다.",
        },
    },
    {
        slug: "cbf", section: "optimal", title: {en: "Control Barrier Functions (CBF)", ko: "CBF"}, body: lazy(() => import("./pages/Cbf")),
        topics: ["CBF", "Safety filter"], source: source("control/cbf", "cbf"),
        blurb: {
            en: "A safety filter as a small QP that keeps a Husky robot away from static and moving obstacles, and the cases in which it stalls.",
            ko: "작은 QP로 만든 safety filter가 정지한 장애물과 움직이는 장애물에서 Husky 로봇을 지킨다. 로봇이 장애물 앞에서 멈추는 경우도 다룬다.",
        },
    },
    {
        slug: "ilqr", section: "optimal", title: {en: "Iterative LQR (iLQR)", ko: "iLQR"}, body: lazy(() => import("./pages/Ilqr")),
        topics: ["iLQR", "Trajectory optimization"], source: source("control/ilqr", "ilqr"),
        blurb: {
            en: "Trajectory optimisation for nonlinear dynamics: the swing-up of a cart-pole, optimised in the browser.",
            ko: "비선형 dynamics의 trajectory optimization. Cart-pole swing-up을 브라우저에서 최적화한다.",
        },
    },
]
