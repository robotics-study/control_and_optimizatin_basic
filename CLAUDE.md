# control_and_optimizatin_basic

Convex optimization과 제어 학습 사이트. 읽는 순서는 다음과 같다.

- convex optimization: convex set, function, problem, least squares, duality, semidefinite programming
- optimization algorithm: descent, KKT system, nonlinear least squares, interior point, augmented Lagrangian, ADMM, SQP
- classical feedback control: linear system, stability, PID, pole, stability margin, loop shaping, cascade control, digital control
- state space: controllability, observer, Kalman filter, system identification
- optimal control: HJB equation, LQR, LQG, minimum principle, time-varying LQR, iLQR, direct transcription
- MPC: MPC, invariant set과 안정성, nonlinear MPC
- nonlinear control: input-to-state stability와 passivity, feedback linearization, sliding mode, adaptive control
- robust control: model uncertainty
- safety와 robot: CBF, whole-body control, 다리 로봇의 convex MPC

구조와 규칙은 다음과 같다.

- `python/copt/`: numpy 구현. 사이트에 소스로 그대로 보이므로 주석은 영어로 쓴다. 외부 solver를 쓰지 않으며, 모든 QP는 `convex/qp.py`로 푼다.
- `document/src/engine/`: 같은 계산의 TypeScript 구현. 주석은 영어. 두 구현이 같은 숫자를 내는지 `yarn check:parity`로 확인한다. Python을 고치면 `python -m copt.export_golden`으로 `document/scripts/golden.json`을 다시 만든다.
- 데모와 표가 함께 쓰는 설정(비용, 장애물, 시작 상태)은 `control/scenarios.py`와 `engine/scenarios.ts`에만 둔다.
- `document/src/views/`: 페이지마다 하나씩 있는 실험대. 3D는 `ui/solid.ts`(z축이 위)와 `ui/Figure.tsx`, 그래프는 `ui/Chart.tsx`, 재생은 `ui/usePlayback.ts`를 쓴다. `document/src/pages/`: 본문. 목차와 묶음은 `registry.ts`, 참고문헌은 `ui/References.tsx`.
- 상단 바, 사이드바, 목차, footer는 `ui/Shell.tsx`에 있고 자매 사이트(ai_basic 등)와 치수와 색을 맞춘다.
- 3D 장면은 회전, 이동, 확대와 축소를 모두 지원한다(`StageBox`).
- 본문에 적는 수치와 그 원인 설명은 `python -m copt.measure`로 실제로 잰 값에 근거해야 한다. 제어기가 실패하는 조건과 불리한 결과도 적는다.
- 모든 수식은 `Equation`의 `terms`로 기호를 전부 설명한다.
- 본문은 교과서나 논문의 문체로 쓴다. 정의, 정식화, 분석, 데모, 비교, 한계의 순서를 따르고, 권유("~해 보자")와 비유, 과장을 쓰지 않는다. 측정값에는 측정 조건을 함께 적는다.
- 용어는 인용한 논문이나 교과서에 실제로 나오는 표현만 쓴다. 이름을 새로 지어내지 않으며, 정해진 용어가 없으면 문장으로 설명한다(예: "saturated LQR", "look-ahead point", "slack variable").
- 한국어 글은 영어를 직역하지 않는다. 업계에서 영어로 쓰는 용어는 영어로 적는다(closed loop, steady-state error, equilibrium point, trajectory). "~부터 ~까지", "한눈에" 같은 상투적인 표현, em-dash 삽입구, 세미콜론 연결을 쓰지 않는다.
- 교과서 PDF는 저작물이므로 커밋하지 않고, 문장과 그림을 옮기지 않는다.

검증: `cd python && pytest --cov=copt && ruff check . && mypy copt tests`, `cd document && yarn typecheck && yarn check:parity && yarn build`. 화면은 브라우저에서 두 언어, 두 테마, 휴대폰 폭으로 확인한다.
