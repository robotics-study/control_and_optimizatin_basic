import numpy as np
import pytest

from copt.control import linear, sysid
from copt.control.plants import CART, LENGTH, POLE
from copt.types import Array

FIRST = sysid.physical_gain(*sysid.GUESS)
STEPS = 400


def linear_record(u: Array) -> Array:
    """Position and angle of the linearized cart-pole, sampled exactly."""
    a, b = linear.discretise(*linear.cart(True), sysid.PERIOD)
    xs = [np.zeros(4)]
    for push in u:
        xs.append(a @ xs[-1] + b[:, 0] * push)
    return np.array(xs)[:, :2]


def test_example_by_hand() -> None:
    y, u = np.array([[0.0], [1.0], [1.5], [-0.25]]), np.array([1.0, 1.0, -1.0])
    rows, after = sysid.regressors(y, u, 1, 1)
    assert np.array_equal(rows, [[0, 1], [1, 1], [1.5, -1]])
    assert np.array_equal(after[:, 0], [1, 1.5, -0.25])
    assert np.allclose(sysid.arx(y, u, 1, 1), [[0.5, 1.0]])
    with pytest.raises(ValueError):
        sysid.arx(np.full((5, 1), 2.0), np.ones(4), 1, 1)


def test_two_lags_describe_the_sampled_cart_pole_exactly() -> None:
    rng = np.random.default_rng(1)
    u = rng.normal(size=60)
    y = linear_record(u)
    rows, after = sysid.regressors(y, u, 2, 2)
    theta = sysid.arx(y, u, 2, 2)
    assert np.allclose(rows @ theta.T, after, atol=1e-8 * np.max(np.abs(after)))
    assert np.allclose(theta, sysid.exact_model(), atol=1e-6)


def test_order_of_excitation_is_twice_the_number_of_sinusoids() -> None:
    k = np.arange(300)
    for count in (1, 2, 3):
        u = np.sum([np.sin(0.7 * (i + 1) * k + i) for i in range(count)], axis=0)
        sizes = sysid.excitation(u, 8)
        assert sizes[2 * count - 1] > 0.05 and sizes[2 * count] < 1e-10
    assert np.max(sysid.excitation(np.ones(50), 3)[1:]) < 1e-10
    assert np.allclose(sysid.excitation(sysid.probe("none", 1.0, 50), 4), 0)


@pytest.mark.parametrize("kind", ["one", "five"])
def test_probe_has_the_requested_size(kind: str) -> None:
    probe = sysid.probe(kind, 0.7, 4000)
    assert np.sqrt(np.mean(probe**2)) == pytest.approx(0.7, rel=0.02)


def test_equation_noise_leaves_no_bias_and_output_noise_the_predicted_one() -> None:
    y, u = sysid.first_order(20000, 0.5, 0.0, 1)
    assert np.allclose(sysid.arx(y[:, None], u, 1, 1)[0], [0.9, 0.5], atol=0.015)
    y, u = sysid.first_order(20000, 0.0, 0.5, 1)
    found = sysid.arx(y[:, None], u, 1, 1)[0]
    power = 0.5**2 / (1 - 0.9**2)
    assert found == pytest.approx([0.9 * power / (power + 0.5**2), 0.5], abs=0.015)
    y, u = sysid.first_order(2000, 0.0, 0.5, 2)
    better = sysid.output_error(y, u, sysid.arx(y[:, None], u, 1, 1)[0])
    assert np.allclose(better, [0.9, 0.5], atol=0.02)


def test_pure_feedback_leaves_the_model_undetermined() -> None:
    data = sysid.run(FIRST, sysid.probe("none", 0.0, STEPS), 1.0, 0.0, 1)
    assert sysid.conditioning(data.y, data.u)[-1] < 1e-12
    with pytest.raises(ValueError):
        sysid.arx(data.y, data.u, 2, 2)


def test_rich_probing_gives_a_controller_and_a_single_sinusoid_does_not() -> None:
    outcome = {}
    for kind in ("one", "five"):
        data = sysid.run(FIRST, sysid.probe(kind, 0.35, STEPS), 3.0, 0.0, 1)
        gain = sysid.model_gain(sysid.arx(data.y, data.u, 2, 2))
        outcome[kind] = sysid.balances(sysid.run(gain, np.zeros(160), 3.0, 0.15, 9), 160)
    assert outcome == {"one": False, "five": True}


def test_model_gain_of_the_exact_model_balances() -> None:
    data = sysid.run(sysid.model_gain(sysid.exact_model()), np.zeros(160), 0.0, 0.15, 1)
    assert sysid.balances(data, 160)
    assert np.max(np.abs(data.xs[-1])) < 0.02


def test_masses_follow_from_the_integrated_equations_of_motion() -> None:
    truth = np.array([CART, POLE, LENGTH])
    exact = sysid.swing(0.0, 1)
    assert np.allclose(sysid.rigid_body(*exact, 10), truth, rtol=0.005)
    # A longer window reduces the bias that the noise in the velocities causes.
    noisy = sysid.swing(5.0, 1)
    errors = [np.linalg.norm(sysid.rigid_body(*noisy, span) - truth) for span in (5, 10, 30)]
    assert errors == sorted(errors, reverse=True)
