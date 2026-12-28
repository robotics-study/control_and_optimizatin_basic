<div align="center">

# 📈 control & optimization study

### 🌐 [robotics-study.github.io/control_and_optimizatin_basic](https://robotics-study.github.io/control_and_optimizatin_basic/)

Convex optimization과 제어 이론을 정식화하고, solver와 제어기를 브라우저에서 실행하여 3D 로봇으로 확인하는 학습 노트 (한국어/English)

*Study notes on convex optimization and control. Every solver and controller runs in the browser
and drives a 3D robot demo.*

[![Check and deploy](https://github.com/robotics-study/control_and_optimizatin_basic/actions/workflows/deploy.yml/badge.svg)](https://github.com/robotics-study/control_and_optimizatin_basic/actions/workflows/deploy.yml)
![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg)
![Solvers](https://img.shields.io/badge/solvers-written%20from%20scratch-4DABCF.svg)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

| CBF safety filter | MPC와 LQR | iLQR swing-up |
|:---:|:---:|:---:|
| ![A Husky robot avoids obstacles with a control barrier function](docs/media/cbf.gif) | ![MPC and saturated LQR balance a cart-pole on a short track](docs/media/mpc.gif) | ![Swing-up of a cart-pole found by iLQR](docs/media/ilqr.gif) |

</div>

---

## ✨ 특징

- **브라우저에서 계산**: QP solver, Riccati equation, MPC, CBF filter, iLQR을 모두 직접 구현했다. 매개변수를 바꾸면 그 자리에서 문제를 다시 푼다.
- **3D 데모**: quadruped robot Go2의 contact force, Husky의 장애물 회피, cart-pole, multirotor를 회전, 이동, 확대하며 볼 수 있다.
- **재현 가능한 수치**: 본문의 표는 저장소의 스크립트로 다시 측정할 수 있다. 제어기가 실패하는 조건도 함께 적는다.
- **두 언어 구현**: numpy와 TypeScript로 각각 구현했고, 두 구현이 같은 값을 내는지 CI에서 확인한다.

## 📚 내용

| 분야 | 페이지 | 데모 |
|---|---|---|
| Convex Optimization | [Convex Sets](https://robotics-study.github.io/control_and_optimizatin_basic/algo/convex-sets/?lang=ko) | friction cone으로의 projection과 separating hyperplane |
| | [Convex Functions](https://robotics-study.github.io/control_and_optimizatin_basic/algo/convex-functions/?lang=ko) | 그래프 위의 tangent plane, chord, Hessian의 eigenvalue |
| | [LP, QP and SOCP](https://robotics-study.github.io/control_and_optimizatin_basic/algo/convex-problems/?lang=ko) | 서 있는 Go2의 contact force |
| | [Least Squares and Regularization](https://robotics-study.github.io/control_and_optimizatin_basic/algo/least-squares/?lang=ko) | outlier가 섞인 측정값으로 추정하는 관절 마찰 |
| | [Duality and KKT Conditions](https://robotics-study.github.io/control_and_optimizatin_basic/algo/duality/?lang=ko) | 손끝의 contact force와 dual ascent |
| | [Semidefinite Programming과 LMI](https://robotics-study.github.io/control_and_optimizatin_basic/algo/semidefinite-programming/?lang=ko) | 길이가 불확실한 pendulum의 common Lyapunov function |
| Optimization Algorithms | [Gradient Descent and Newton's Method](https://robotics-study.github.io/control_and_optimizatin_basic/algo/descent/?lang=ko) | 두 방법의 경로와 수렴 곡선 |
| | [Equality Constraints and KKT Systems](https://robotics-study.github.io/control_and_optimizatin_basic/algo/kkt-systems/?lang=ko) | 소거 순서에 따른 KKT matrix의 fill-in |
| | [Nonlinear Least Squares and Trust Regions](https://robotics-study.github.io/control_and_optimizatin_basic/algo/nonlinear-least-squares/?lang=ko) | 기록한 움직임으로 추정하는 cart-pole의 parameter |
| | [Interior-Point Methods](https://robotics-study.github.io/control_and_optimizatin_basic/algo/interior-point/?lang=ko) | polytope 안의 central path |
| | [Penalty and Augmented Lagrangian Methods](https://robotics-study.github.io/control_and_optimizatin_basic/algo/augmented-lagrangian/?lang=ko) | 손끝의 contact force를 구하는 세 방법의 수렴 |
| | [ADMM and Operator Splitting for QPs](https://robotics-study.github.io/control_and_optimizatin_basic/algo/admm/?lang=ko) | cart-pole MPC의 QP에서 ADMM과 interior-point method 비교 |
| | [Sequential Quadratic Programming](https://robotics-study.github.io/control_and_optimizatin_basic/algo/sqp/?lang=ko) | 두 장애물을 지나는 Husky의 경로 |
| Classical Feedback Control | [Linear Systems and Discretization](https://robotics-study.github.io/control_and_optimizatin_basic/algo/linear-systems/?lang=ko) | cart-pole의 mode와 Euler, RK4, zero-order hold 비교 |
| | [State Space와 Lyapunov Stability](https://robotics-study.github.io/control_and_optimizatin_basic/algo/stability/?lang=ko) | torque가 제한된 pendulum의 region of attraction |
| | [PID](https://robotics-study.github.io/control_and_optimizatin_basic/algo/pid/?lang=ko) | multirotor의 고도 제어와 integral windup |
| | [Pole과 Routh–Hurwitz Criterion](https://robotics-study.github.io/control_and_optimizatin_basic/algo/poles/?lang=ko) | s-plane 위의 pole, root locus, sampling period |
| | [Nyquist Criterion and Stability Margins](https://robotics-study.github.io/control_and_optimizatin_basic/algo/margins/?lang=ko) | 3D Nyquist plot과 time delay |
| | [Bode Plot과 Loop Shaping](https://robotics-study.github.io/control_and_optimizatin_basic/algo/loop-shaping/?lang=ko) | corner frequency를 끌어서 설계하는 고도 제어 loop |
| | [Feedforward, Two Degrees of Freedom and Cascade Control](https://robotics-study.github.io/control_and_optimizatin_basic/algo/cascade-control/?lang=ko) | planar multirotor의 position-attitude cascade |
| | [Digital Control과 Time Delay](https://robotics-study.github.io/control_and_optimizatin_basic/algo/digital-control/?lang=ko) | 주기, delay, encoder resolution을 정하는 고도 제어 loop |
| State-Space Design and Estimation | [Controllability와 Observability](https://robotics-study.github.io/control_and_optimizatin_basic/algo/controllability/?lang=ko) | 카트 하나에 세운 inverted pendulum 두 개 |
| | [Observer와 Output Feedback](https://robotics-study.github.io/control_and_optimizatin_basic/algo/observers/?lang=ko) | 위치와 각도만 측정하는 cart-pole의 균형 |
| | [Kalman Filter와 Extended Kalman Filter](https://robotics-study.github.io/control_and_optimizatin_basic/algo/kalman-filter/?lang=ko) | 카트의 위치만으로 추정하는 막대의 각도 |
| | [System Identification](https://robotics-study.github.io/control_and_optimizatin_basic/algo/system-identification/?lang=ko) | 가진력을 더해 모델을 추정하는 cart-pole |
| Optimal Control and Trajectory Optimization | [Dynamic Programming과 HJB Equation](https://robotics-study.github.io/control_and_optimizatin_basic/algo/hjb/?lang=ko) | 격자에서 계산한 pendulum swing-up의 value function |
| | [LQR](https://robotics-study.github.io/control_and_optimizatin_basic/algo/lqr/?lang=ko) | cart-pole의 균형 |
| | [LQG Control](https://robotics-study.github.io/control_and_optimizatin_basic/algo/lqg/?lang=ko) | 막대 끝의 위치만 측정하는 cart-pole |
| | [Pontryagin's Minimum Principle](https://robotics-study.github.io/control_and_optimizatin_basic/algo/minimum-principle/?lang=ko) | double integrator의 minimum-time control과 switching curve |
| | [Time-Varying LQR과 Trajectory Tracking](https://robotics-study.github.io/control_and_optimizatin_basic/algo/tvlqr/?lang=ko) | swing-up 도중에 밀린 cart-pole |
| | [iLQR](https://robotics-study.github.io/control_and_optimizatin_basic/algo/ilqr/?lang=ko) | cart-pole swing-up |
| | [Direct Transcription과 Collocation](https://robotics-study.github.io/control_and_optimizatin_basic/algo/direct-transcription/?lang=ko) | 짧은 트랙에서의 swing-up과 KKT matrix의 sparsity |
| Model Predictive Control | [MPC](https://robotics-study.github.io/control_and_optimizatin_basic/algo/mpc/?lang=ko) | 짧은 트랙에서 MPC와 LQR의 비교 |
| | [MPC의 Invariant Set, Feasibility, Stability](https://robotics-study.github.io/control_and_optimizatin_basic/algo/mpc-invariant-sets/?lang=ko) | maximal admissible set과 N-step feasible set |
| | [Nonlinear MPC](https://robotics-study.github.io/control_and_optimizatin_basic/algo/nonlinear-mpc/?lang=ko) | 도중에 미는 cart-pole의 swing-up과 real-time iteration |
| Nonlinear Control | [Input-to-State Stability와 Passivity](https://robotics-study.github.io/control_and_optimizatin_basic/algo/iss-passivity/?lang=ko) | disturbance를 받는 pendulum의 energy balance와 각도의 bound |
| | [Feedback Linearization](https://robotics-study.github.io/control_and_optimizatin_basic/algo/feedback-linearization/?lang=ko) | 질량 오차가 있는 pendulum과 cart-pole의 internal dynamics |
| | [Sliding Mode Control](https://robotics-study.github.io/control_and_optimizatin_basic/algo/sliding-mode/?lang=ko) | 모르는 disturbance를 받는 pendulum과 chattering |
| | [Adaptive Control](https://robotics-study.github.io/control_and_optimizatin_basic/algo/adaptive-control/?lang=ko) | 질량을 모르는 payload를 드는 두 링크 팔 |
| Robust Control | [Model Uncertainty와 Small-Gain Theorem](https://robotics-study.github.io/control_and_optimizatin_basic/algo/model-uncertainty/?lang=ko) | 질량과 motor lag가 변하는 고도 제어 plant의 Nyquist disc |
| Safety-Critical Control | [CBF](https://robotics-study.github.io/control_and_optimizatin_basic/algo/cbf/?lang=ko) | Husky의 장애물 회피 |
| Optimization-Based Robot Control | [QP를 이용한 whole-body control](https://robotics-study.github.io/control_and_optimizatin_basic/algo/whole-body-control/?lang=ko) | 몸통을 흔들거나 발을 드는 Go2의 관절 torque |
| | [다리 로봇의 convex MPC](https://robotics-study.github.io/control_and_optimizatin_basic/algo/legged-mpc/?lang=ko) | trot으로 걷다가 밀리는 Go2 |

최적화 부분은 S. Boyd와 L. Vandenberghe의 [Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/)의 구성을 따른다. 본문과 그림은 새로 작성한 것이다.

## 🚀 실행

```bash
cd document && yarn && yarn dev          # http://localhost:7005
cd python && uv venv && uv pip install -e ".[dev]" && pytest
```

## 🗂️ 구조

```
python/copt/
├── convex/         집합, 함수, least squares, nonlinear least squares, KKT system, QP solver, augmented Lagrangian, ADMM, SQP, descent, barrier, duality
├── control/        plant, 선형 시스템, stability 분석, PID, LQR, MPC, CBF, iLQR, Go2의 dynamics와 보행 제어
└── measure.py      본문의 표
document/src/
├── engine/         같은 계산의 TypeScript 구현
├── views/          3D 그림과 데모
└── pages/          본문
```

## 🔁 측정

```bash
cd python
python -m copt.measure                      # 모든 표
python -m copt.measure balancing avoidance  # 표를 골라서 측정: iterations interior feet regions altitude balancing avoidance swinging roots tolerances lengths sensors robustness angles programs restarts perturbed regressions exponentials integrators amplitudes orderings singular centring disturbances masses zero_dynamics chattering fitting_starts residual_sizes unmodelled penalties multiplier_rounds splitting warm_starts routes rejected_steps priorities predictions sways lifts trots horizons grounds shoves
python -m copt.export_golden && (cd ../document && yarn check:parity)
```

## 📦 로봇 모델

- Clearpath Husky: [라이선스](third_party/clearpath_husky/LICENSE)
- Unitree Go2: [라이선스](third_party/unitree_go2/LICENSE)

`document/public/robots/`의 파일은 공개된 mesh를 웹에서 읽기 좋게 묶은 것이다.

## 관련 저장소

[navigation_basic](https://github.com/robotics-study/navigation_basic) · [slam_basic](https://github.com/robotics-study/slam_basic) · [mrmp_introduction](https://github.com/robotics-study/mrmp_introduction) · [reinforce_learning_basic](https://github.com/robotics-study/reinforce_learning_basic) · [modern_robotics](https://github.com/robotics-study/modern_robotics) · [ai_basic](https://github.com/robotics-study/ai_basic)
