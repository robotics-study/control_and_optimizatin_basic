import numpy as np
import pytest

from copt.noise import Noise


def test_bits_match_the_reference_splitmix64_stream() -> None:
    zero, answer = Noise(0), Noise(42)
    assert [zero.bits(), zero.bits()] == [0xE220A8397B1DCDAF, 0x6E789E6AA1B965F4]
    assert [answer.bits(), answer.bits()] == [0xBDD732262FEB6E95, 0x28EFE333B266F103]


def test_first_values_are_fixed() -> None:
    stream = Noise(42)
    assert [stream.uniform(), stream.uniform()] == [0.7415648787718233, 0.1599103928769201]
    assert Noise(42).gaussian() == pytest.approx(0.8822489062222688, rel=1e-14)


def test_uniform_values_cover_the_unit_interval_evenly() -> None:
    stream = Noise(3)
    values = np.array([stream.uniform() for _ in range(20000)])
    assert 0 <= values.min() and values.max() < 1
    counts = np.histogram(values, 10, (0, 1))[0]
    # Chi-squared with 9 degrees of freedom exceeds 27.9 with probability 0.001.
    assert np.sum((counts - 2000) ** 2 / 2000) < 27.9


def test_gaussian_values_have_normal_moments_and_no_serial_correlation() -> None:
    stream = Noise(5)
    values = np.array([stream.gaussian() for _ in range(40000)])
    error = 4 / np.sqrt(len(values))  # four standard errors of the mean
    assert abs(values.mean()) < error
    assert abs(values.var() - 1) < np.sqrt(2) * error
    assert abs(np.mean(values**4) - 3) < np.sqrt(96) * error
    assert abs(np.mean(values[1:] * values[:-1])) < error


def test_scaled_draws_use_the_same_stream() -> None:
    one, other = Noise(9), Noise(9)
    scaled = one.gaussians(np.array([0.5, 0.0, 2.0]))
    raw = [other.gaussian() for _ in range(3)]
    assert np.allclose(scaled, [0.5 * raw[0], 0, 2 * raw[2]])
