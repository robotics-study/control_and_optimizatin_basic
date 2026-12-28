import {ComponentType, lazy} from "react"
import {Localized} from "./i18n"

export const REPO = "https://github.com/robotics-study/control_and_optimizatin_basic"
export const HOME = "https://robotics-study.github.io/control_and_optimizatin_basic/"

export type SectionId = "convex" | "algorithms" | "feedback" | "state-space" | "optimal" | "mpc" | "nonlinear" | "robust" | "safety" | "robots"

export interface SectionInfo {
    id: SectionId
    title: Localized
    desc: Localized
    body: ComponentType
}

const same = (name: string): Localized => ({en: name, ko: name})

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
            en: "Iterative methods for unconstrained problems, for equality and inequality constraints, and for nonconvex problems.",
            ko: "Unconstrained problem, equality와 inequality constraint가 있는 문제, nonconvex problem을 푸는 iterative method.",
        },
    },
    {
        id: "feedback", title: same("Classical Feedback Control"), body: lazy(() => import("./pages/intro/Feedback")),
        desc: {
            en: "Linear systems, stability, PID control and the analysis of a loop by its poles and its frequency response.",
            ko: "선형 시스템, stability, PID 제어를 다루고, pole과 frequency response로 loop를 분석한다.",
        },
    },
    {
        id: "state-space", title: same("State-Space Design and Estimation"), body: lazy(() => import("./pages/intro/StateSpace")),
        desc: {
            en: "Controllability and observability of a linear system, state feedback, and the estimation of the state from measurements.",
            ko: "선형 시스템의 controllability와 observability, state feedback, 측정값으로 상태를 추정하는 방법.",
        },
    },
    {
        id: "optimal", title: same("Optimal Control and Trajectory Optimization"), body: lazy(() => import("./pages/intro/Optimal")),
        desc: {
            en: "Policies and trajectories that minimize a cost over time: dynamic programming, LQR and iLQR.",
            ko: "시간에 걸친 비용을 최소로 하는 policy와 trajectory. Dynamic programming, LQR, iLQR을 다룬다.",
        },
    },
    {
        id: "mpc", title: same("Model Predictive Control"), body: lazy(() => import("./pages/intro/Predictive")),
        desc: {
            en: "Control under input and state constraints by solving a finite-horizon problem at every sampling instant.",
            ko: "Sampling instant마다 finite-horizon problem을 풀어 입력과 상태의 제약을 지키는 제어.",
        },
    },
    {
        id: "nonlinear", title: same("Nonlinear Control"), body: lazy(() => import("./pages/intro/Nonlinear")),
        desc: {
            en: "Bounds on the effect of disturbances, and controllers that cancel or dominate the nonlinear terms of the plant.",
            ko: "Disturbance의 영향에 대한 bound와, plant의 비선형 항을 상쇄하거나 dominating하는 제어기를 다룬다.",
        },
    },
    {
        id: "robust", title: same("Robust Control"), body: lazy(() => import("./pages/intro/Robust")),
        desc: {
            en: "Stability and performance for a whole set of plants, described by a nominal model and a bound on its error.",
            ko: "Nominal model과 그 오차의 bound로 나타낸 plant의 집합 전체에서 안정성과 성능을 다룬다.",
        },
    },
    {
        id: "safety", title: same("Safety-Critical Control"), body: lazy(() => import("./pages/intro/Safety")),
        desc: {
            en: "Forward invariance of a safe set and filters that modify an existing controller as little as necessary.",
            ko: "Safe set의 forward invariance와, 기존 제어기의 입력을 필요한 만큼만 수정하는 safety filter.",
        },
    },
    {
        id: "robots", title: same("Optimization-Based Robot Control"), body: lazy(() => import("./pages/intro/Robots")),
        desc: {
            en: "QPs for a complete legged robot: joint torques for several tasks at once, and contact forces planned over a gait.",
            ko: "다리 로봇 전체에 대한 QP. 여러 task를 동시에 수행하는 관절 torque와, 걷는 동안의 contact force를 구한다.",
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
        slug: "least-squares", section: "convex", title: same("Least Squares and Regularization"), body: lazy(() => import("./pages/LeastSquares")),
        topics: ["Least squares", "Huber penalty"], source: source("convex/regression", "regression"),
        blurb: {
            en: "Projection theorem, QR and SVD, ridge regression and the Huber penalty, applied to the friction of a robot joint measured with outliers.",
            ko: "Projection theorem, QR과 SVD, ridge regression, Huber penalty. Outlier가 섞인 측정값으로 로봇 관절의 마찰을 추정한다.",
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
        slug: "semidefinite-programming", section: "convex", title: same("Semidefinite Programming and LMIs"), body: lazy(() => import("./pages/SemidefiniteProgramming")),
        topics: ["Semidefinite programming", "LMI"], source: source("convex/sdp", "sdp"),
        blurb: {
            en: "Matrix inequalities, their duality, the Schur complement and the S-procedure, and one Lyapunov function for a pendulum of uncertain length.",
            ko: "행렬 부등식과 그 duality, Schur complement, S-procedure, 길이가 불확실한 pendulum의 common Lyapunov function.",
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
        slug: "kkt-systems", section: "algorithms", title: same("Equality Constraints and KKT Systems"), body: lazy(() => import("./pages/KktSystems")),
        topics: ["KKT systems", "Sparsity"], source: source("convex/kkt", "kkt"),
        blurb: {
            en: "Newton's method with equality constraints, the factorization of the KKT matrix, and the fill-in of an optimal control problem for three elimination orders.",
            ko: "등식 제약이 있는 Newton's method, KKT matrix의 분해, 최적 제어 문제를 세 가지 순서로 소거할 때 생기는 fill-in.",
        },
    },
    {
        slug: "nonlinear-least-squares", section: "algorithms", title: same("Nonlinear Least Squares and Trust Regions"), body: lazy(() => import("./pages/NonlinearLeastSquares")),
        topics: ["Gauss-Newton", "Trust region"], source: source("convex/nonlinear", "leastSquares"),
        blurb: {
            en: "Gauss-Newton, Levenberg-Marquardt and the trust-region step, with the effect of the residual on convergence, applied to the parameters of a cart-pole.",
            ko: "Gauss-Newton, Levenberg-Marquardt, trust-region step과 residual의 크기가 수렴에 주는 영향. Cart-pole의 parameter를 추정한다.",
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
        slug: "augmented-lagrangian", section: "algorithms", title: same("Penalty and Augmented Lagrangian Methods"), body: lazy(() => import("./pages/AugmentedLagrangian")),
        topics: ["Augmented Lagrangian"], source: source("convex/augmented", "augmented"),
        blurb: {
            en: "Ill-conditioning of the quadratic penalty, the multiplier update and its rate of convergence for the contact forces on a fingertip.",
            ko: "Quadratic penalty의 ill-conditioning, multiplier의 갱신과 convergence rate를 손끝의 contact force로 확인한다.",
        },
    },
    {
        slug: "admm", section: "algorithms", title: same("ADMM and Operator Splitting for QPs"), body: lazy(() => import("./pages/Admm")),
        topics: ["ADMM", "OSQP"], source: source("convex/admm", "admm"),
        blurb: {
            en: "ADMM derived from the augmented Lagrangian, its convergence, the iteration of OSQP, infeasibility detection and warm starts for MPC.",
            ko: "Augmented Lagrangian에서 유도한 ADMM과 수렴 증명, OSQP의 iteration, infeasible problem의 판정, MPC의 warm start.",
        },
    },
    {
        slug: "sqp", section: "algorithms", title: same("Sequential Quadratic Programming"), body: lazy(() => import("./pages/Sqp")),
        topics: ["SQP", "Nonconvex"], source: source("convex/sqp", "sqp"),
        blurb: {
            en: "Newton's method on the KKT conditions as a sequence of QPs, with a merit function, second-order correction and elastic mode, for a path past obstacles.",
            ko: "KKT condition에 적용한 Newton's method를 QP로 푼다. Merit function, second-order correction, elastic mode를 다루고 장애물을 지나는 경로를 구한다.",
        },
    },
    {
        slug: "linear-systems", section: "feedback", title: same("Linear Systems and Discretization"), body: lazy(() => import("./pages/LinearSystems")),
        topics: ["Matrix exponential", "Zero-order hold"], source: source("control/linear", "linear"),
        blurb: {
            en: "The matrix exponential, the modes of the linearized cart-pole, and exact discretization compared with the Euler and RK4 methods.",
            ko: "Matrix exponential과 선형화한 cart-pole의 mode. 정확한 discretization을 Euler, RK4와 비교한다.",
        },
    },
    {
        slug: "stability", section: "feedback", title: {en: "State Space and Lyapunov Stability", ko: "State Space와 Lyapunov Stability"}, body: lazy(() => import("./pages/Stability")),
        topics: ["Lyapunov"], source: source("control/stability", "stability"),
        blurb: {
            en: "Linearization and Lyapunov functions, and the region of attraction of a pendulum with limited torque.",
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
        slug: "loop-shaping", section: "feedback", title: {en: "Bode Plots and Loop Shaping", ko: "Bode Plot과 Loop Shaping"}, body: lazy(() => import("./pages/LoopShaping")),
        topics: ["Bode plot", "Loop shaping"], source: source("control/bode", "bode"),
        blurb: {
            en: "Asymptotes, Bode's gain-phase relation and the design of lead, lag and notch compensators for the altitude of a multirotor.",
            ko: "Asymptote, Bode의 gain-phase relation, multirotor의 고도 제어를 위한 lead, lag, notch compensator 설계.",
        },
    },
    {
        slug: "cascade-control", section: "feedback", title: same("Feedforward, Two Degrees of Freedom and Cascade Control"), body: lazy(() => import("./pages/Cascade")),
        topics: ["Feedforward", "Internal model principle", "Cascade control"], source: source("control/cascade", "cascade"),
        blurb: {
            en: "Internal stability, model inversion and its limits, the internal model principle, and the position-attitude cascade of a planar multirotor.",
            ko: "Internal stability, model inversion과 그 한계, internal model principle, planar multirotor의 position-attitude cascade.",
        },
    },
    {
        slug: "digital-control", section: "feedback", title: {en: "Digital Control and Time Delay", ko: "Digital Control과 Time Delay"}, body: lazy(() => import("./pages/DigitalControl")),
        topics: ["Sampling", "Quantization", "Smith predictor"], source: source("control/digital", "digital"),
        blurb: {
            en: "Aliasing, the delay of the zero-order hold, limit cycles of an encoder, and prediction of a delayed plant, on an altitude loop closed by a computer.",
            ko: "Aliasing, zero-order hold의 delay, encoder로 생기는 limit cycle, delay가 있는 plant의 prediction을 컴퓨터로 제어하는 고도 loop에서 다룬다.",
        },
    },
    {
        slug: "controllability", section: "state-space", title: {en: "Controllability and Observability", ko: "Controllability와 Observability"}, body: lazy(() => import("./pages/Controllability")),
        topics: ["Controllability"], source: source("control/controllability", "controllability"),
        blurb: {
            en: "Rank conditions, the PBH test and the Gramian for two inverted pendulums on one cart, followed by pole placement and observability.",
            ko: "Rank condition, PBH test, Gramian을 카트 하나에 세운 inverted pendulum 두 개로 다루고, pole placement와 observability를 설명한다.",
        },
    },
    {
        slug: "observers", section: "state-space", title: {en: "Observers and Output Feedback", ko: "Observer와 Output Feedback"}, body: lazy(() => import("./pages/Observers")),
        topics: ["Observer"], source: source("control/observer", "observer"),
        blurb: {
            en: "Full-order and reduced-order observers, the separation principle and integral action for a cart-pole of which only position and angle are measured.",
            ko: "위치와 각도만 측정하는 cart-pole에서 full-order observer, reduced-order observer, separation principle, integral action을 다룬다.",
        },
    },
    {
        slug: "kalman-filter", section: "state-space", title: {en: "Kalman Filter and Extended Kalman Filter", ko: "Kalman Filter와 Extended Kalman Filter"}, body: lazy(() => import("./pages/KalmanFilter")),
        topics: ["Kalman filter"], source: source("control/kalman", "kalman"),
        blurb: {
            en: "The filter derived by Gaussian conditioning and by least squares, its duality with LQR, and the extended filter with a case in which it diverges.",
            ko: "Gaussian conditioning과 least squares로 filter를 유도하고, LQR과의 duality, extended Kalman filter와 그 발산을 다룬다.",
        },
    },
    {
        slug: "system-identification", section: "state-space", title: same("System Identification"), body: lazy(() => import("./pages/SystemIdentification")),
        topics: ["ARX", "Persistent excitation"], source: source("control/sysid", "sysid"),
        blurb: {
            en: "ARX models and the prediction error method, persistent excitation and bias, with a cart-pole that is identified under feedback and then balanced by an LQR.",
            ko: "ARX 모델과 prediction error method, persistent excitation, bias. Feedback 상태에서 identification한 cart-pole의 모델로 LQR을 설계한다.",
        },
    },
    {
        slug: "hjb", section: "optimal", title: {en: "Dynamic Programming and the HJB Equation", ko: "Dynamic Programming과 HJB Equation"}, body: lazy(() => import("./pages/Hjb")),
        topics: ["Dynamic programming", "HJB equation"], source: source("control/hjb", "hjb"),
        blurb: {
            en: "Principle of optimality, Hamilton–Jacobi–Bellman equation and viscosity solutions, with the value function of a pendulum swing-up computed on a grid.",
            ko: "Principle of optimality, Hamilton–Jacobi–Bellman equation, viscosity solution을 다루고, pendulum swing-up의 value function을 격자에서 계산한다.",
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
        slug: "lqg", section: "optimal", title: same("LQG Control"), body: lazy(() => import("./pages/Lqg")),
        topics: ["LQG", "Loop transfer recovery"], source: source("control/lqg", "lqg"),
        blurb: {
            en: "Certainty equivalence, the missing stability margins of LQG and loop transfer recovery, for a cart-pole balanced from the measured position of its tip.",
            ko: "Certainty equivalence, 보장된 stability margin이 없는 LQG, loop transfer recovery를 막대 끝의 위치만 측정하는 cart-pole로 다룬다.",
        },
    },
    {
        slug: "minimum-principle", section: "optimal", title: same("Pontryagin's Minimum Principle"), body: lazy(() => import("./pages/MinimumPrinciple")),
        topics: ["Minimum principle", "Bang-bang control"], source: source("control/pmp", "pmp"),
        blurb: {
            en: "Costate equation, transversality, bang-bang and singular arcs, and the minimum-time control of a double integrator by a switching curve and by indirect shooting.",
            ko: "Costate equation, transversality condition, bang-bang control, singular arc. Double integrator의 minimum-time control을 switching curve와 indirect shooting으로 구한다.",
        },
    },
    {
        slug: "tvlqr", section: "optimal", title: {en: "Time-Varying LQR and Trajectory Tracking", ko: "Time-Varying LQR과 Trajectory Tracking"}, body: lazy(() => import("./pages/Tvlqr")),
        topics: ["Trajectory tracking"], source: source("control/tracking", "tracking"),
        blurb: {
            en: "LQR along a planned trajectory and the differential Riccati equation, applied to a cart-pole swing-up that is pushed on the way.",
            ko: "계획한 trajectory를 따라 선형화한 LQR과 differential Riccati equation. 도중에 밀린 cart-pole의 swing-up을 추종한다.",
        },
    },
    {
        slug: "ilqr", section: "optimal", title: {en: "Iterative LQR (iLQR)", ko: "iLQR"}, body: lazy(() => import("./pages/Ilqr")),
        topics: ["iLQR", "Trajectory optimization"], source: source("control/ilqr", "ilqr"),
        blurb: {
            en: "Trajectory optimization for nonlinear dynamics: the swing-up of a cart-pole, optimized in the browser.",
            ko: "비선형 dynamics의 trajectory optimization. Cart-pole swing-up을 브라우저에서 최적화한다.",
        },
    },
    {
        slug: "direct-transcription", section: "optimal", title: same("Direct Transcription and Collocation"), body: lazy(() => import("./pages/Collocation")),
        topics: ["Direct collocation", "Multiple shooting", "Mesh refinement"], source: source("control/transcription", "transcription"),
        blurb: {
            en: "Optimal control as a nonlinear program with the states as unknowns: order of accuracy, sparsity, multipliers and costate, and a swing-up on a short track.",
            ko: "상태까지 미지수로 두고 optimal control을 nonlinear program으로 푸는 방법. 정확도의 차수, sparsity, multiplier와 costate의 관계, 짧은 track에서의 swing-up을 다룬다.",
        },
    },
    {
        slug: "mpc", section: "mpc", title: {en: "Model Predictive Control (MPC)", ko: "MPC"}, body: lazy(() => import("./pages/Mpc")),
        topics: ["MPC"], source: source("control/mpc", "mpc"),
        blurb: {
            en: "A QP at every sampling instant: horizon, terminal cost and soft constraints, compared with a saturated LQR on a short track.",
            ko: "Sampling instant마다 푸는 QP. Horizon, terminal cost, soft constraint를 다루고 짧은 트랙에서 saturated LQR과 비교한다.",
        },
    },
    {
        slug: "mpc-invariant-sets", section: "mpc", title: same("Invariant Sets, Feasibility and Stability of MPC"), body: lazy(() => import("./pages/InvariantSets")),
        topics: ["Invariant sets", "Recursive feasibility"], source: source("control/invariant", "invariant"),
        blurb: {
            en: "Predecessor sets, the maximal admissible set and N-step feasible sets as polytopes, the choice of terminal ingredients, and the stability proof of MPC.",
            ko: "Polytope로 구하는 predecessor set, maximal admissible set, N-step feasible set. Terminal cost와 terminal set의 선택, MPC의 안정성 증명.",
        },
    },
    {
        slug: "nonlinear-mpc", section: "mpc", title: same("Nonlinear MPC"), body: lazy(() => import("./pages/NonlinearMpc")),
        topics: ["Nonlinear MPC", "Real-time iteration"], source: source("control/nonlinear_mpc", "nonlinearMpc"),
        blurb: {
            en: "Gauss-Newton SQP and the real-time iteration with one QP per sample, for the swing-up of a cart-pole that is pushed on the way.",
            ko: "Gauss-Newton SQP와 sample마다 QP를 하나만 푸는 real-time iteration. 도중에 밀리는 cart-pole의 swing-up에 적용한다.",
        },
    },
    {
        slug: "iss-passivity", section: "nonlinear", title: {en: "Input-to-State Stability and Passivity", ko: "Input-to-State Stability와 Passivity"}, body: lazy(() => import("./pages/IssPassivity")),
        topics: ["Storage function", "Passivity", "ISS"], source: source("control/dissipativity", "dissipativity"),
        blurb: {
            en: "Lyapunov functions for systems with inputs: a bound on the state under a disturbance, and the stability of feedback and cascade connections.",
            ko: "입력이 있는 시스템의 Lyapunov function. Disturbance를 받을 때 상태의 bound를 구하고, feedback과 cascade로 연결한 시스템의 안정성을 다룬다.",
        },
    },
    {
        slug: "feedback-linearization", section: "nonlinear", title: same("Feedback Linearization"), body: lazy(() => import("./pages/FeedbackLinearization")),
        topics: ["Relative degree", "Normal form", "Zero dynamics"], source: source("control/feedback_linearization", "feedbackLinearization"),
        blurb: {
            en: "Canceling nonlinear terms with the input, the part of the state that this leaves uncontrolled, and the effect of a wrong mass.",
            ko: "입력으로 비선형 항을 상쇄하는 방법. 이때 제어되지 않고 남는 상태와 질량 오차의 영향을 다룬다.",
        },
    },
    {
        slug: "sliding-mode", section: "nonlinear", title: same("Sliding Mode Control"), body: lazy(() => import("./pages/SlidingMode")),
        topics: ["Sliding surface", "Chattering", "Super-twisting"], source: source("control/sliding", "sliding"),
        blurb: {
            en: "Rejecting an unknown bounded disturbance with a switching input, and avoiding chattering with a boundary layer or super-twisting.",
            ko: "전환되는 입력으로 bound만 아는 disturbance를 제거한다. Boundary layer와 super-twisting으로 chattering을 피하는 방법도 다룬다.",
        },
    },
    {
        slug: "adaptive-control", section: "nonlinear", title: same("Adaptive Control"), body: lazy(() => import("./pages/AdaptiveControl")),
        topics: ["Barbalat's lemma", "Slotine–Li"], source: source("control/adaptive", "adaptive"),
        blurb: {
            en: "MRAC, the Slotine–Li controller, Barbalat's lemma, parameter drift and L₁ adaptive control, with an arm that picks up an unknown payload.",
            ko: "MRAC, Slotine–Li 제어기, Barbalat's lemma, parameter drift, L₁ adaptive control. 질량을 모르는 payload를 드는 팔로 확인한다.",
        },
    },
    {
        slug: "model-uncertainty", section: "robust", title: {en: "Model Uncertainty and the Small-Gain Theorem", ko: "Model Uncertainty와 Small-Gain Theorem"}, body: lazy(() => import("./pages/Uncertainty")),
        topics: ["Small-gain theorem", "Robust stability", "Robust performance"], source: source("control/uncertainty", "uncertainty"),
        blurb: {
            en: "Weights for unknown mass and motor lag, the small-gain theorem with proof, robust stability and performance, and the conservatism of norm bounds.",
            ko: "질량과 motor lag의 불확실성을 나타내는 가중치, small-gain theorem과 증명, robust stability와 performance, norm 조건의 conservatism.",
        },
    },
    {
        slug: "cbf", section: "safety", title: {en: "Control Barrier Functions (CBF)", ko: "CBF"}, body: lazy(() => import("./pages/Cbf")),
        topics: ["CBF", "Safety filter"], source: source("control/cbf", "cbf"),
        blurb: {
            en: "A safety filter as a small QP that keeps a Husky robot away from static and moving obstacles, and the cases in which it stalls.",
            ko: "작은 QP로 만든 safety filter가 정지한 장애물과 움직이는 장애물에서 Husky 로봇을 지킨다. 로봇이 장애물 앞에서 멈추는 경우도 다룬다.",
        },
    },
    {
        slug: "whole-body-control", section: "robots", title: {en: "Whole-Body Control by QP", ko: "QP를 이용한 whole-body control"}, body: lazy(() => import("./pages/WholeBody")),
        topics: ["Floating base", "Contact constraints", "Hierarchical QP"], source: source("control/whole_body", "wholeBody"),
        blurb: {
            en: "Joint torques of a Go2 from a QP over accelerations and contact forces. Weighted and strictly prioritized tasks are compared where they conflict.",
            ko: "가속도와 contact force에 대한 QP로 Go2의 관절 torque를 구한다. Task가 서로 충돌할 때 weighted sum과 strict hierarchy를 비교한다.",
        },
    },
    {
        slug: "legged-mpc", section: "robots", title: {en: "Convex MPC for Legged Robots", ko: "다리 로봇의 convex MPC"}, body: lazy(() => import("./pages/LeggedMpc")),
        topics: ["Single rigid body", "Contact schedule", "MPC"], source: source("control/trot", "trot"),
        blurb: {
            en: "Contact forces of a trotting Go2 planned with a single rigid body model, the simplifications that make the problem convex, and the push at which the robot falls.",
            ko: "Single rigid body model로 trot으로 걷는 Go2의 contact force를 계획한다. 문제를 convex로 만드는 단순화와, 로봇이 넘어지는 외란의 크기를 다룬다.",
        },
    },
]
