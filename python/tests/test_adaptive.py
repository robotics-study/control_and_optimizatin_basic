import numpy as np
import pytest

from copt.control import adaptive
from copt.control.adaptive import FRICTION


def one(_: float) -> float:
    return 1.0


def two_tones(t: float) -> float:
    return float(np.sin(t) + np.sin(3 * t))


def test_reference_model_is_followed_but_a_constant_reference_leaves_the_gains_open() -> None:
    rows = adaptive.reference_model(1, 3, one, 5, 40)
    assert abs(rows[-1, 0] - rows[-1, 1]) < 1e-6
    assert rows[-1, 2] + rows[-1, 3] == pytest.approx(-1 / 3, abs=1e-6)
    assert np.linalg.norm(rows[-1, 2:] - [-1, 2 / 3]) > 0.1
    rows = adaptive.reference_model(1, 3, two_tones, 5, 40)
    assert np.allclose(rows[-1, 2:], [-1, 2 / 3], atol=1e-3)


def test_lyapunov_function_of_the_reference_model_never_increases() -> None:
    for b in (3.0, -3.0):
        rows = adaptive.reference_model(1, b, two_tones, 5, 10)
        exact = np.array([-3 / b, 2 / b])
        v = (rows[:, 0] - rows[:, 1]) ** 2 / 2
        v += abs(b) / 10 * np.sum((rows[:, 2:] - exact) ** 2, axis=1)
        assert np.max(np.diff(v)) < 1e-9


def test_gain_drifts_with_the_cube_root_of_time() -> None:
    rows = adaptive.regulator(1, 2, 100, 0, 30)
    for t in (15, 30):
        assert rows[round(t / 0.005), 1] == pytest.approx(1 + np.cbrt(1200 * t), rel=0.05)


def test_leakage_bounds_the_gain_and_leaves_an_error() -> None:
    rows = adaptive.regulator(1, 0, 100, 0.05, 40)
    assert np.allclose(np.abs(rows[-1, :2]), [np.sqrt(0.05), 1], atol=1e-6)
    x, k = adaptive.regulator(1, 2, 100, 0.05, 40)[-1, :2]
    assert x * (k - 1) == pytest.approx(2) and x**2 == pytest.approx(0.05 * k)


def test_drift_destabilizes_a_loop_with_lag_unless_the_gain_leaks() -> None:
    assert len(adaptive.regulator(1, 2, 100, 0, 60, 0.05)) < 60 / 0.005
    kept = adaptive.regulator(1, 2, 100, 0.05, 60, 0.05)
    assert abs(kept[-1, 0]) < 1


def test_norm_of_the_filter() -> None:
    t = np.linspace(0, 10, 200001)
    g = np.abs(20 * np.exp(-20 * t) - 2 * np.exp(-2 * t)) / 18
    assert adaptive.filter_norm(20) == pytest.approx(np.sum(g[1:] + g[:-1]) * 2.5e-5, rel=1e-4)


def test_prediction_error_bound_and_limit_of_the_l1_controller() -> None:
    limit = adaptive.pi_controller(4, one, 20, 3)[:, 0]
    assert limit[-1] == pytest.approx(1, abs=0.01)
    gaps = []
    for rate in (100.0, 1e4):
        rows = adaptive.l1_controller(4, one, rate, 20, 3)
        assert np.max(np.abs(rows[:, 0] - rows[:, 1])) <= 4 / np.sqrt(rate)
        gaps.append(np.max(np.abs(rows[:: round(0.01 * (len(rows) - 1) / 3), 0] - limit)))
        assert gaps[-1] <= 4 / np.sqrt(rate) / (1 - 4 * adaptive.filter_norm(20))
    assert gaps[1] < gaps[0] / 5


def test_structure_of_the_equations_of_the_arm() -> None:
    q, dq = np.array([0.4, 1.1]), np.array([0.7, -1.3])
    eps = 1e-6
    rate = (adaptive.matrices(q + eps * dq, dq, 2, 1)[0]
            - adaptive.matrices(q - eps * dq, dq, 2, 1)[0]) / (2 * eps)
    m, c, g = adaptive.matrices(q, dq, 2, 1)
    skew = rate - 2 * c
    assert np.allclose(skew, -skew.T, atol=1e-8)
    assert np.min(np.linalg.eigvalsh(m)) > 0

    def height(q: np.ndarray) -> float:
        elbow = 0.5 * np.sin(q[0])
        return float(9.81 * (2 * elbow + elbow + 0.4 * np.sin(q[0] + q[1])))

    slope = [(height(q + e) - height(q - e)) / (2 * eps) for e in eps * np.eye(2)]
    assert np.allclose(g, slope, atol=1e-7)
    # The equations are linear in the payload and in the friction coefficients.
    v, dv = np.array([0.2, 0.5]), np.array([-1.0, 0.3])
    m2, c2, g2 = adaptive.matrices(q, dq, 2, 1.7)
    full = m2 @ dv + c2 @ v + g2 + FRICTION * v
    assert np.allclose(full - (m @ dv + c @ v + g),
                       adaptive.regressor(q, dq, v, dv) @ [0.7, *FRICTION])


def test_target_derivatives() -> None:
    before, after = adaptive.target("sweep", 1.3 - 1e-5), adaptive.target("sweep", 1.3 + 1e-5)
    _, rate, bend = adaptive.target("sweep", 1.3)
    assert np.allclose((after[0] - before[0]) / 2e-5, rate, atol=1e-6)
    assert np.allclose((after[1] - before[1]) / 2e-5, bend, atol=1e-6)


def test_arm_tracks_after_the_pick_up_while_friction_is_not_identified_at_rest() -> None:
    fixed = adaptive.pick_up("hold", 2, 0, 0, 0, 10)
    assert adaptive.tracking_error(fixed, "hold")[-1] > 0.5
    rows = adaptive.pick_up("hold", 2, 20, 0, 0, 14)
    assert adaptive.tracking_error(rows, "hold")[-1] < 1e-4
    assert rows[-1, 4] == pytest.approx(2, abs=1e-3)
    assert np.all(np.abs(rows[-1, 5:] - FRICTION) > 0.7)
    moving = adaptive.pick_up("sweep", 2, 20, 0, 0, 25)
    assert np.allclose(moving[-1, 4:], [2, *FRICTION], atol=0.1)


def test_a_diverging_simulation_stops() -> None:
    rows = adaptive.integrate(lambda z, t: z**2, np.array([1.0]), 5, 0.001)
    assert len(rows) < 1100
