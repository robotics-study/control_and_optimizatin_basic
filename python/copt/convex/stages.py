"""Quadratic programs whose unknowns form a chain of stages, as in optimal control.

The cost and the equations couple only neighboring stages z_k and z_{k+1}:

minimize   sum_k (1/2) z_k'H_k z_k + z_k'C_k z_{k+1} + q_k'z_k
subject to A_k z_k + B_k z_{k+1} = b_k,   G_k z_k <= h_k

The matrices are given in the dense form of copt.convex.qp, with the stages in their order.
"""

from collections.abc import Callable
from dataclasses import dataclass

import numpy as np

from copt.convex import qp
from copt.types import Array


@dataclass(frozen=True)
class Chain:
    sizes: tuple[int, ...]  # unknowns of each stage
    links: tuple[int, ...]  # equations between a stage and the next one

    def factorize(self, problem: qp.Problem, w: Array) -> Callable[[Array], Array]:
        """Block elimination of the KKT matrix of the interior-point method, stage by stage.

        The unknowns are ordered as (z_0, y_0, z_1, y_1, ...). In this order the matrix is block
        tridiagonal, so the work grows linearly with the number of stages.
        """
        P, A, n = problem.P, problem.A, len(problem.q)
        weighted = w[:, None] * problem.G
        starts, rows = np.cumsum((0, *self.sizes)), np.cumsum((0, *self.links))
        inverses, factors, index = [], [], []
        carried = np.zeros((self.sizes[0],) * 2)
        for k, size in enumerate(self.sizes):
            z = slice(starts[k], starts[k + 1])
            link = self.links[k] if k < len(self.links) else 0
            y = slice(rows[k], rows[k] + link)
            block = np.zeros((size + link,) * 2)
            active = np.flatnonzero(np.any(problem.G[:, z] != 0, axis=1))
            block[:size, :size] = (
                P[z, z] + problem.G[active, z].T @ weighted[active, z] - carried
            )
            block[size:, :size], block[:size, size:] = A[y, z], A[y, z].T
            block[size:, size:] = -qp.REGULAR * np.eye(link)
            inverse = np.linalg.inv(block)
            inverses.append(inverse)
            index.append(np.r_[z, n + y.start : n + y.stop])
            if k < len(self.links):
                after = slice(starts[k + 1], starts[k + 2])
                upper = np.vstack([P[z, after], A[y, after]])
                factors.append(inverse @ upper)
                carried = upper.T @ factors[-1]

        def substitute(right: Array) -> Array:
            out, held = np.empty(len(right)), []
            now = right[index[0]]
            for k, factor in enumerate(factors):
                held.append(now)
                now = right[index[k + 1]]
                now[: factor.shape[1]] -= factor.T @ held[k]
            held.append(now)
            out[index[-1]] = inverses[-1] @ now
            for k in reversed(range(len(factors))):
                ahead = out[index[k + 1]][: factors[k].shape[1]]
                out[index[k]] = inverses[k] @ held[k] - factors[k] @ ahead
            return out

        return substitute

    def solve(self, problem: qp.Problem) -> qp.Solution:
        return qp.solve(problem, self.factorize)
