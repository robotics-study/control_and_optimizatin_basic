"""Seeded noise with the same sequence in Python and in the browser.

The uniform values agree bit for bit. The Gaussian values pass through log and cos, which the two
languages may round differently in the last digit.
"""

import math

import numpy as np

from copt.types import Array

WORD = 2**64 - 1


class Noise:
    """splitmix64 stream. Every Gaussian value uses two uniform draws, so streams stay aligned."""

    def __init__(self, seed: int) -> None:
        self.state = seed & WORD

    def bits(self) -> int:
        """Next 64-bit integer."""
        self.state = (self.state + 0x9E3779B97F4A7C15) & WORD
        z = self.state
        z = ((z ^ (z >> 30)) * 0xBF58476D1CE4E5B9) & WORD
        z = ((z ^ (z >> 27)) * 0x94D049BB133111EB) & WORD
        return z ^ (z >> 31)

    def uniform(self) -> float:
        """Uniform on [0, 1), from the upper 53 bits."""
        return (self.bits() >> 11) * 2.0**-53

    def gaussian(self) -> float:
        """Standard normal value by the Box-Muller transform. 1 - u keeps the logarithm finite."""
        radius = math.sqrt(-2 * math.log(1 - self.uniform()))
        return radius * math.cos(2 * math.pi * self.uniform())

    def gaussians(self, scale: Array) -> Array:
        """Independent normal values with zero mean and the given standard deviations."""
        return np.array([s * self.gaussian() for s in scale])
