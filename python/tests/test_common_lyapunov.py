from dataclasses import replace

import numpy as np
import pytest

from copt.control import common_lyapunov as cl
from copt.control.common_lyapunov import Setting
from copt.control.stability import lyapunov
from copt.convex.symmetric import eigen, smallest

LOOSE = Setting(kp=30, kd=0.5, shortest=0.6, longest=1.2)


def matrices(s: Setting) -> list[np.ndarray]:
    return [cl.matrix(s, *c) for c in cl.corners(s)]


def test_corners_enclose_every_length_and_angle() -> None:
    s = Setting()
    points = np.array(cl.corners(s))
    for length in np.linspace(s.shortest, s.longest, 9):
        for angle in np.linspace(1e-6, s.angle, 5):
            p = np.array([length * np.sin(angle) / angle, length**-2])
            for d in np.linspace(0, 2 * np.pi, 60):
                way = np.array([np.cos(d), np.sin(d)])
                assert p @ way <= np.max(points @ way) + 1e-12


def test_single_matrix_agrees_with_the_lyapunov_equation() -> None:
    a = cl.matrix(Setting(), 1.0, 1.0)
    p, rate, found = cl.common([a])
    assert found.status == "solved" and rate < 0
    assert np.trace(p) == pytest.approx(1) and smallest(p) > 0
    # The equation A'P + PA = -I has a positive definite solution exactly if A is stable.
    assert smallest(lyapunov(a, np.eye(2))) > 0
    unstable = cl.common([np.array([[0.0, 1], [9.81, -1]])])[1]
    assert unstable == pytest.approx(0, abs=cl.MARGIN)  # P = ww' for the stable left eigenvector w


def test_common_function_decreases_at_every_length() -> None:
    s = Setting()
    p, rate, _ = cl.common(matrices(s))
    assert rate < 0
    for length in np.linspace(s.shortest, s.longest, 9):
        for x in cl.level(p, s.angle) ** 0.5 * np.array([[0.3, 0.8], [1, 0], [-0.2, 0.9]]):
            x = x / np.sqrt(x @ p @ x) * cl.level(p, s.angle) ** 0.5
            assert abs(x[0]) <= s.angle + 1e-9
            assert x @ p @ cl.plant(s, length)(x, np.zeros(0)) <= rate / 2 * (x @ x) + 1e-9


def test_ellipse_touches_the_largest_angle() -> None:
    p = np.array([[2.0, 0.5], [0.5, 1]])
    c = cl.level(p, 0.6)
    values, v = eigen(p)
    t = np.linspace(0, 2 * np.pi, 2001)
    ring = v @ (np.sqrt(c / values)[:, None] * np.array([np.cos(t), np.sin(t)]))
    assert np.max(ring[0]) == pytest.approx(0.6, abs=1e-5)


def test_dual_solution_excludes_a_common_function() -> None:
    loose = matrices(LOOSE)
    for a in [cl.matrix(LOOSE, v, v**-2) for v in np.linspace(0.6, 1.2, 7)]:
        assert np.max(np.linalg.eigvals(a).real) < 0  # stable at every constant length
    _, rate, found = cl.common(loose)
    assert rate > 0
    # tr(P sum(A Z + Z A')) >= t* > 0 for every P >= 0 with trace 1
    mix = sum(a @ z + z @ a.T for a, z in zip(loose, found.z[1:], strict=True))
    assert smallest(np.asarray(mix)) >= rate - 1e-6


def test_switching_length_with_and_without_a_common_function() -> None:
    start = np.array([0.15, 0.0])
    p = cl.common(matrices(Setting()))[0]
    xs, lengths = cl.simulate(Setting(), p, start, 0.01, 600)
    values = np.einsum("ij,jk,ik->i", xs, p, xs)
    assert set(lengths) == {0.7, 1.1}
    assert np.all(np.diff(values) < 0)
    p = cl.common(matrices(LOOSE))[0]
    assert len(cl.simulate(LOOSE, p, start, 0.01, 600)[0]) < 600  # beyond 90 degrees


def test_constant_length_needs_two_corners() -> None:
    assert len(cl.corners(replace(Setting(), longest=0.7))) == 4
