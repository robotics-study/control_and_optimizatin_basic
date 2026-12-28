import numpy as np
import pytest

from copt import legged
from copt.control import trot
from copt.control.quadruped import GRAVITY, MASS, fallen, rotation, standing, terms
from copt.control.trot import Setting
from copt.convex import qp
from copt.convex.forces import LIMIT, cross, pyramid
from copt.types import Array

LEVER = np.array([[0.19, 0.14, -0.26], [-0.19, -0.14, -0.26]])


def test_model_is_the_exact_solution_of_the_linear_dynamics() -> None:
    b, rng = trot.body(), np.random.default_rng(0)
    x, f = rng.normal(size=12), 30 * rng.normal(size=6)
    A, B, d = trot.model(b, 0.4, list(LEVER), 0.04)
    turn = trot.heading(0.4)
    world = turn @ b.inertia @ turn.T
    dw = np.linalg.solve(world, sum(cross(r) @ g for r, g in zip(LEVER, f.reshape(2, 3),
                                                                strict=True)))
    dv = f.reshape(2, 3).sum(0) / MASS - [0, 0, GRAVITY]
    y, dt, fine = x.copy(), 0.04, 200
    for _ in range(fine):
        # The rates change linearly in time, for which the midpoint rule is exact.
        w, v = y[6:9] + dt / fine / 2 * dw, y[9:] + dt / fine / 2 * dv
        y = y + dt / fine * np.concatenate([turn.T @ w, v, dw, dv])
    assert np.allclose(A @ x + B @ f + d, y, atol=1e-10)


def test_condensed_prediction_equals_the_rollout() -> None:
    b, rng = trot.body(), np.random.default_rng(1)
    x, wanted = rng.normal(size=12), rng.normal(size=(4, 12))
    feet = [rng.normal(size=(n, 3)) for n in (2, 4, 2)]
    f = rng.normal(size=24)
    free, forced = trot.predict(b, x, wanted, feet)
    states, start = [], 0
    for k, points in enumerate(feet):
        A, B, d = trot.model(b, wanted[k, 2], list(points - wanted[k, 3:6]), trot.STEP)
        x = A @ x + B @ f[start : start + B.shape[1]] + d
        start += B.shape[1]
        states.append(x)
    assert np.allclose(free + forced @ f, np.concatenate(states))


def test_two_point_contacts_give_no_moment_about_their_line() -> None:
    wrench = np.vstack([np.tile(np.eye(3), 2), np.hstack([cross(r) for r in LEVER])])
    assert np.linalg.matrix_rank(wrench) == 5
    way = LEVER[1] - LEVER[0]
    # Moment about the line through the first foot with the direction `way`.
    row = np.concatenate([np.cross(LEVER[0], way), way])
    assert np.allclose(row @ wrench, 0, atol=1e-12)


def test_yaw_and_euler_angles_invert_the_rotation() -> None:
    roll, pitch, yaw = 0.2, -0.3, 2.0
    R = trot.heading(yaw) @ rotation(np.array([0, pitch, 0])) @ rotation(np.array([roll, 0, 0]))
    assert np.allclose(trot.euler(R), [roll, pitch, yaw])


def test_diagonal_pairs_alternate() -> None:
    assert trot.loaded(0) == trot.loaded(0.4) == [0, 3]
    assert trot.loaded(0.2) == [1, 2]
    assert [len(trot.loaded(0.01 * k)) for k in range(80)] == [2] * 80


def test_inertia_with_the_feet_in_place_is_smaller() -> None:
    held, locked = trot.body(), trot.body(False)
    assert held.mass == pytest.approx(15.206, abs=1e-3)
    assert np.all(np.linalg.eigvalsh(locked.inertia - held.inertia) > 0)
    # Kinetic energy of a trunk that rolls about the center of mass while the feet rest.
    s = standing()
    t = terms(s)
    base = np.concatenate([cross(t.com - s.p) @ [1, 0, 0], [1, 0, 0]])
    v = np.concatenate([base, -np.linalg.solve(t.J[:, 6:], t.J[:, :6] @ base)])
    assert np.allclose(t.J @ v, 0, atol=1e-12)
    # The legs move, so the center of mass does not rest exactly and the form is not v' M v.
    assert held.inertia[0, 0] == pytest.approx(base @ t.M[:6] @ v)


def program(x: Array, mu: float) -> tuple[qp.Problem, Array]:
    b = trot.body()
    wanted = np.zeros((11, 12))
    wanted[:, 5] = b.height
    feet = trot.footholds(x[3:6], 0, np.zeros(3), np.zeros(3))
    pairs = [feet[trot.loaded(trot.STEP * k)] for k in range(10)]
    problem = trot.program(b, x, wanted, pairs, mu)
    return problem, qp.solve(problem).x.reshape(-1, 3)


def test_planned_forces_carry_the_weight_inside_the_pyramid() -> None:
    x = np.zeros(12)
    x[5] = trot.body().height
    _, f = program(x, 0.6)
    # Towards the end of the horizon the forces fade, because they act on fewer predicted states.
    assert f[0, 2] == pytest.approx(MASS * GRAVITY / 2, rel=0.03)
    assert np.all(np.diff(f[::2, 2]) < 0)
    x[10] = 1.0
    _, f = program(x, 0.3)
    assert np.max(f @ pyramid(0.3).T) < 1e-5
    assert np.max(f[:, 2]) <= LIMIT + 1e-5
    assert f[0, 1] < -10


def test_linear_prediction_loses_accuracy_with_the_tilt() -> None:
    b = trot.body()
    wanted = np.zeros((6, 12))
    wanted[:, 5] = b.height
    errors = []
    for roll in (0.0, 0.1, 0.4):
        x = np.zeros(12)
        x[0], x[5] = roll, b.height
        feet = [trot.footholds(x[3:6], 0.0, np.zeros(3), np.zeros(3))[[0, 3]]] * 5
        f = qp.solve(trot.program(b, x, wanted, feet, 0.6)).x
        free, forced = trot.predict(b, x, wanted, feet)
        end = (free + forced @ f)[-12:]
        errors.append(np.max(np.abs(end - legged.nonlinear(b, x, wanted, feet, f, True))))
    assert errors[0] < 5e-3 < errors[1] < errors[2]


def test_the_trot_reaches_the_commanded_velocity_and_heading() -> None:
    run = trot.simulate(Setting(speed=0.5, turn=0.4), 1.6)
    assert not fallen(run.states[-1])
    assert run.failed == 0
    late = [trot.heading(trot.euler(s.R)[2]).T @ s.v[:3] for s in run.states[-160:]]
    assert np.mean(late, axis=0)[0] == pytest.approx(0.5, abs=0.08)
    assert trot.euler(run.states[-1].R)[2] == pytest.approx(0.64, abs=0.1)
    lifted = max(terms(s).feet[1, 2] for s in run.states[:80:8])
    assert lifted == pytest.approx(trot.CLEARANCE, abs=0.02)


def test_the_robot_falls_with_locked_inertia_or_a_large_push() -> None:
    assert fallen(trot.simulate(Setting(held=False), 1.0).states[-1])
    assert fallen(trot.simulate(Setting(push=(0, -20), when=0.4), 1.6).states[-1])


@pytest.mark.parametrize("table", legged.SLOW)
def test_slow_tables_print_a_row_per_setting(
    table: legged.Callable[[], None], monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    for name, value in {
        "SWAY": 0.02, "LIFTED": 0.02, "WALK": 0.02, "AFTER": -0.99, "SWAYS": ((1.0, 0.6),),
        "IMPULSES": (2,), "DIRECTIONS": {"left": (0, 1)},
    }.items():
        monkeypatch.setattr(legged, name, value)
    monkeypatch.setattr(legged, "spread", lambda work, *columns: list(map(work, *columns)))
    table()
    assert len(capsys.readouterr().out.splitlines()) >= 5


def test_work_is_spread_over_processes_and_falls_are_counted(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    assert legged.spread(legged.walked, [Setting()] * 2, [0.01] * 2) == [
        "stands | 0.00 | 0.0 | 0"] * 2
    monkeypatch.setattr(legged, "IMPULSES", (2, 40))
    assert legged.survived("right", 0.0, 3).startswith("2 |")
