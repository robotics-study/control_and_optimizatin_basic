import numpy as np
import pytest

from copt.control import cbf, ilqr, lqr, pid, plants, scenarios, stability
from copt.control.plants import cartpole, rk4


def energy(x: plants.Array) -> float:
    _, theta, v, omega = x
    vx = v + plants.LENGTH * omega * np.cos(theta)
    vz = -plants.LENGTH * omega * np.sin(theta)
    height = plants.LENGTH * np.cos(theta)
    return float(plants.CART * v**2 + plants.POLE * (vx**2 + vz**2)) / 2 + float(
        plants.POLE * plants.GRAVITY * height
    )


def test_cartpole_conserves_energy() -> None:
    x = np.array([0.0, 1.0, 0.2, -0.5])
    start = energy(x)
    for _ in range(500):
        x = rk4(cartpole, x, np.zeros(1), 0.01)
    assert energy(x) == pytest.approx(start, abs=1e-6)


def test_lyapunov_function_decreases_inside_the_region() -> None:
    k = stability.Feedback(20, 5, 8)
    a = stability.closed_loop(k)
    p = stability.lyapunov(a, np.eye(2))
    assert np.allclose(a.T @ p + p @ a, -np.eye(2))
    c = stability.region(p, k)
    start = np.sqrt(0.99 * c / p[0, 0]) * np.array([1.0, 0.0])
    path = stability.simulate(k, start, 0.01, 600)
    values = [float(x @ p @ x) for x in path]
    assert all(b < a for a, b in zip(values, values[1:], strict=False))
    assert np.allclose(path[-1], 0, atol=1e-3)


def test_torque_limit_shrinks_the_region_and_far_states_fall() -> None:
    sizes = []
    for limit in (4.0, 8.0, 15.0):
        k = stability.Feedback(20, 5, limit)
        p = stability.lyapunov(stability.closed_loop(k), np.eye(2))
        sizes.append(stability.region(p, k))
    assert sizes[0] < sizes[1] < sizes[2]
    fallen = stability.simulate(stability.Feedback(20, 5, 4.0), np.array([1.0, 0.0]), 0.01, 300)
    assert abs(fallen[-1][0]) > 1
    weak = stability.Feedback(0, 0, 1)
    assert stability.region(np.eye(2), weak) == 0


def test_region_is_capped_by_the_sampled_range() -> None:
    k = stability.Feedback(20, 5, 1e6)
    p = stability.lyapunov(stability.closed_loop(k), np.eye(2))
    assert stability.region(p, k, angles=12, radii=5) == pytest.approx(0.0625)


def test_pid_terms_do_their_jobs() -> None:
    pd, full = (pid.simulate(pid.Gains(6, ki, 4), 3, 0.4, 5, 15) for ki in (0, 4))
    sag = 0.4 * plants.GRAVITY / 6
    assert pd[-1].target - pd[-1].z == pytest.approx(sag, abs=1e-3)
    assert full[-1].z == pytest.approx(3, abs=0.01)
    loose = pid.simulate(pid.Gains(6, 4, 4, anti_windup=False), 3, 0, 5, 5)
    held = pid.simulate(pid.Gains(6, 4, 4), 3, 0, 5, 5)
    assert pid.overshoot(loose) > pid.overshoot(held)


def test_lqr_is_optimal_and_stabilising() -> None:
    mpc = scenarios.balance(10)
    k, p = mpc.terminal.K, mpc.terminal.P
    closed = mpc.a - mpc.b @ k
    assert np.max(np.abs(np.linalg.eigvals(closed))) < 1
    x = np.array([0.1, 0.05, 0.0, 0.0])
    costs = []
    for gain in (k, 1.1 * k, 0.9 * k):
        cost, y = 0.0, x
        for _ in range(3000):
            u = -gain @ y
            cost += float(y @ mpc.q @ y + u @ mpc.r @ u)
            y = mpc.a @ y + mpc.b @ u
        costs.append(cost)
    assert costs[0] == pytest.approx(float(x @ p @ x), rel=1e-6)
    assert costs[0] < min(costs[1:])


def test_lqr_reports_an_uncontrollable_unstable_mode() -> None:
    with pytest.raises(ValueError, match="stabilisable"), np.errstate(all="ignore"):
        lqr.lqr(np.diag([1.5, 0.5]), np.array([[0.0], [1.0]]), np.eye(2), np.eye(1))


def test_unconstrained_mpc_equals_lqr() -> None:
    mpc = scenarios.balance(12, force=1e3, track=1e3)
    x = np.array([0.1, 0.05, -0.1, 0.0])
    found, states = mpc.plan(x)
    assert found.solved
    assert found.x[0] == pytest.approx(float(-(mpc.terminal.K @ x)[0]), rel=1e-4)
    assert np.allclose(states[0], mpc.a @ x + mpc.b @ found.x[:1])


def test_mpc_respects_the_limits_that_lqr_ignores() -> None:
    mpc, x = scenarios.balance(25), np.array([0.3, 0.2, 0.0, 0.0])
    far = {}
    for planned in (True, False):
        xs, us = scenarios.run(mpc, x, 160, planned)
        assert max(map(abs, us)) <= mpc.force
        far[planned] = max(abs(s[0]) for s in xs)
    assert far[True] < 0.61 < far[False]


def test_run_stops_when_the_pole_has_fallen() -> None:
    xs, _ = scenarios.run(scenarios.balance(5), np.array([0, 1.2, 0, 1.0]), 100, False)
    assert len(xs) < 100


def test_barrier_filter_keeps_the_distance() -> None:
    args = (scenarios.START, scenarios.GOAL, scenarios.OBSTACLES)
    blind, safe = cbf.simulate(*args, None, 30), cbf.simulate(*args, 1.0, 30)
    assert min(min(t.margins) for t in blind) < -0.5
    assert min(min(t.margins) for t in safe) > -1e-3
    assert np.linalg.norm(cbf.point(safe[-1].state) - scenarios.GOAL) < 0.05


def test_barrier_filter_can_stall_in_front_of_an_obstacle() -> None:
    ahead = [cbf.Obstacle(2, 0, 0.5)]
    ticks = cbf.simulate(scenarios.START, np.array([5.0, 0.0]), ahead, 1.0, 20)
    assert len(ticks) == 1000
    assert np.linalg.norm(ticks[-1].applied) < 1e-3


def test_wheels_move_the_point_as_asked() -> None:
    state, u, dt = np.array([0.3, -0.2, 0.8]), np.array([0.4, -0.7]), 1e-5
    v, w = cbf.wheels(state, u)
    moved = state + dt * np.array([v * np.cos(0.8), v * np.sin(0.8), w])
    assert np.allclose((cbf.point(moved) - cbf.point(state)) / dt, u, atol=1e-4)


def test_ilqr_swings_the_pole_up() -> None:
    task = scenarios.swing_up()
    plans = ilqr.ilqr(task, scenarios.HANGING, [np.zeros(1)] * scenarios.SWING_STEPS)
    costs = [p.cost for p in plans]
    assert all(b < a for a, b in zip(costs, costs[1:], strict=False))
    assert np.allclose(plans[-1].xs[-1], 0, atol=0.02)


def test_ilqr_stops_when_nothing_improves() -> None:
    task = scenarios.swing_up()
    assert len(ilqr.ilqr(task, np.zeros(4), [np.zeros(1)] * 5)) == 1
