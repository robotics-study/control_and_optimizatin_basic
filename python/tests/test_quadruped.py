from dataclasses import replace

import numpy as np
import pytest

from copt.control import quadruped
from copt.control.quadruped import GRAVITY, HOME, MASS, State, Terms, rotation, terms
from copt.types import Array

PUSH = np.concatenate([[1.0, 0, 0], np.zeros(15)])


def moving(seed: int) -> State:
    rng = np.random.default_rng(seed)
    q = HOME + rng.uniform(-0.4, 0.4, (4, 3))
    return State(rng.normal(size=3), rotation(rng.normal(size=3)), q, rng.normal(size=18))


def carried(s: State, v: Array, dt: float) -> State:
    """The configuration after the velocity v has acted for the time dt."""
    return State(s.p + dt * v[:3], rotation(dt * v[3:6]) @ s.R, s.q + dt * v[6:].reshape(4, 3), v)


def runge_kutta(s: State, torque: Array, dt: float) -> State:
    """One step without contact. The attitude is a rotation vector relative to the start."""

    def rate(v: Array, x: State) -> Array:
        t = terms(replace(x, v=v))
        return np.asarray(np.linalg.solve(t.M, np.concatenate([np.zeros(6), torque]) - t.h))

    k1 = rate(s.v, s)
    v2 = s.v + dt / 2 * k1
    k2 = rate(v2, carried(s, s.v, dt / 2))
    v3 = s.v + dt / 2 * k2
    k3 = rate(v3, carried(s, v2, dt / 2))
    v4 = s.v + dt * k3
    k4 = rate(v4, carried(s, v3, dt))
    mean = (s.v + 2 * v2 + 2 * v3 + v4) / 6
    # Second term of the Magnus expansion for the rotation.
    mean[3:6] += dt / 12 * np.cross(v4[3:6], s.v[3:6])
    return replace(carried(s, mean, dt), v=s.v + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4))


def energy(s: State, t: Terms) -> float:
    return float(s.v @ t.M @ s.v / 2 + MASS * GRAVITY * t.com[2])


def spin(s: State, t: Terms) -> Array:
    """Angular momentum about the center of mass."""
    return np.asarray(t.M[3:6] @ s.v - np.cross(t.com - s.p, t.M[:3] @ s.v))


@pytest.mark.parametrize("seed", range(4))
def test_jacobians_and_drift_are_derivatives_of_the_positions(seed: int) -> None:
    s, dt = moving(seed), 1e-5
    t, before, after = terms(s), terms(carried(s, s.v, -dt)), terms(carried(s, s.v, dt))
    assert np.allclose(t.J @ s.v, (after.feet - before.feet).ravel() / (2 * dt), atol=1e-7)
    assert np.allclose(t.M[:3] @ s.v / MASS, (after.com - before.com) / (2 * dt), atol=1e-7)
    assert np.allclose(t.drift, (after.J - before.J) @ s.v / (2 * dt), atol=1e-6)
    assert np.allclose(t.M, t.M.T)
    assert np.min(np.linalg.eigvalsh(t.M)) > 0


def test_free_flight_keeps_energy_and_angular_momentum() -> None:
    s, dt, steps = moving(1), 0.0025, 80
    first = terms(s)
    before, turned, velocity = energy(s, first), spin(s, first), first.M[:3] @ s.v / MASS
    for _ in range(steps):
        s = runge_kutta(s, np.zeros(12), dt)
    t, time = terms(s), steps * dt
    fall = np.array([0, 0, -GRAVITY])
    assert energy(s, t) == pytest.approx(before, abs=1e-4)
    assert np.allclose(spin(s, t), turned, atol=1e-5)
    assert np.allclose(t.com, first.com + time * velocity + time**2 / 2 * fall, atol=1e-6)


def test_power_of_torques_and_contact_forces_changes_the_energy() -> None:
    rng, dt = np.random.default_rng(3), 1e-5
    s, torque, f = moving(3), rng.normal(size=12), 20 * rng.normal(size=12)
    t = terms(s)
    dv = np.linalg.solve(t.M, np.concatenate([np.zeros(6), torque]) + t.J.T @ f - t.h)
    ends = [replace(carried(s, s.v + sign * dt / 2 * dv, sign * dt), v=s.v + sign * dt * dv)
            for sign in (-1, 1)]
    before, after = (energy(e, terms(e)) for e in ends)
    assert (after - before) / (2 * dt) == pytest.approx(
        torque @ s.v[6:] + f @ t.J @ s.v, abs=1e-4)


def test_first_six_equations_are_the_momentum_balance_of_the_contact_forces() -> None:
    rng, s = np.random.default_rng(4), moving(4)
    t, f = terms(s), 20 * rng.normal(size=(4, 3))
    dv = np.linalg.solve(t.M, np.concatenate([np.zeros(6), rng.normal(size=12)])
                         + t.J.T @ f.ravel() - t.h)
    dt = 1e-5
    ends = [replace(carried(s, s.v + sign * dt / 2 * dv, sign * dt), v=s.v + sign * dt * dv)
            for sign in (-1, 1)]
    before, after = (spin(e, terms(e)) for e in ends)
    assert np.allclose((after - before) / (2 * dt), np.cross(t.feet - t.com, f).sum(0), atol=1e-4)
    linear = [terms(e).M[:3] @ e.v for e in ends]
    assert np.allclose((linear[1] - linear[0]) / (2 * dt),
                       f.sum(0) - [0, 0, MASS * GRAVITY], atol=1e-4)


def hold(push: float, mu: float) -> tuple[State, Terms, State, Array]:
    """One step from standing. The torques balance the weight on four equal forces."""
    s = quadruped.standing()
    t = terms(s)
    share = np.tile([0, 0, MASS * GRAVITY / 4], 4)
    torque = t.h[6:] - t.J[:, 6:].T @ share
    after, f = quadruped.step(s, t, torque, mu, 0.0025, push * PUSH)
    return s, t, after, f


def test_feet_stick_inside_the_cone_and_slide_on_its_boundary() -> None:
    _, t, after, f = hold(20, 0.6)
    assert np.allclose(t.J @ after.v, 0, atol=1e-5)
    assert np.all(np.hypot(f[:, 0], f[:, 1]) < 0.6 * f[:, 2])
    s = quadruped.standing()
    s = replace(s, v=0.5 * PUSH)
    after, f = quadruped.step(s, terms(s), np.zeros(12), 0.2, 0.0025)
    assert np.all((t.J @ after.v)[::3] > 0.1)
    # The pyramid lies inside the cone and touches it in the direction of motion.
    assert np.allclose(-f[:, 0], 0.2 / np.sqrt(2) * f[:, 2], atol=1e-4)
    assert np.all(np.hypot(f[:, 0], f[:, 1]) <= 0.2 * f[:, 2] + 1e-6)


def test_contact_forces_balance_the_momentum_in_the_simulation() -> None:
    s, t, after, f = hold(100, 0.6)
    gain = t.M[:3] @ (after.v - s.v) / 0.0025
    assert np.allclose(gain, f.sum(0) + [100, 0, -MASS * GRAVITY], atol=1e-8)


def test_a_dropped_robot_lands_without_entering_the_ground() -> None:
    s = quadruped.standing()
    s = replace(s, p=s.p + [0, 0, 0.03])
    s, f = quadruped.step(s, terms(s), np.zeros(12), 0.6, 0.0025)
    assert np.allclose(f, 0)
    assert s.v[2] == pytest.approx(-GRAVITY * 0.0025)
    lowest = 1.0
    for _ in range(60):
        t = terms(s)
        lowest = min(lowest, float(np.min(t.feet[:, 2])))
        torque = np.clip(-60 * (s.q - HOME).ravel() - 2 * s.v[6:], -24, 24)
        s, f = quadruped.step(s, t, torque, 0.6, 0.0025)
    assert lowest > -1e-3
    assert f[:, 2].sum() > 50


def test_fallen_checks_height_and_tilt() -> None:
    s = quadruped.standing()
    assert not quadruped.fallen(s)
    assert quadruped.fallen(replace(s, p=np.array([0, 0, 0.1])))
    assert quadruped.fallen(replace(s, R=rotation(np.array([1.2, 0, 0]))))
