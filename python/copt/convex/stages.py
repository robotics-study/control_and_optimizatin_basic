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
        """Block elimination of the KKT matrix of the interior-point method, last stage first.

        In the order (z_N, y_{N-1}), (z_{N-1}, y_{N-2}), ..., z_0 the matrix is block tridiagonal,
        so the work grows linearly with the number of stages. What is left of z_k after the later
        stages are eliminated is the Hessian of the cost-to-go, as in the Riccati recursion.
        """
        P, A, G, n = problem.P, problem.A, problem.G, len(problem.q)
        z = np.split(np.arange(n), np.cumsum(self.sizes)[:-1])
        y = np.split(np.arange(len(problem.b)), np.cumsum(self.links)[:-1])
        blocks, factors, index = [], [], []
        carried = np.zeros((self.sizes[-1],) * 2)
        for k in reversed(range(len(z))):
            link = y[k - 1] if k else np.zeros(0, dtype=np.int64)
            active = np.flatnonzero(np.any(G[:, z[k]] != 0, axis=1))
            rows = G[np.ix_(active, z[k])]
            own = P[np.ix_(z[k], z[k])] + rows.T @ (w[active, None] * rows) - carried
            across = A[np.ix_(link, z[k])]
            blocks.append(np.block([[own, across.T], [across, -qp.REGULAR * np.eye(len(link))]]))
            index.append(np.concatenate([z[k], n + link]))
            if k:
                before = np.vstack([P[np.ix_(z[k], z[k - 1])], A[np.ix_(link, z[k - 1])]])
                factors.append(np.linalg.solve(blocks[-1], before))
                carried = before.T @ factors[-1]

        def substitute(right: Array) -> Array:
            out, held = np.empty(len(right)), [right[index[0]]]
            for factor, i in zip(factors, index[1:], strict=True):
                now = right[i]
                now[: factor.shape[1]] -= factor.T @ held[-1]
                held.append(now)
            out[index[-1]] = np.linalg.solve(blocks[-1], held[-1])
            for k in reversed(range(len(factors))):
                known = out[index[k + 1]][: factors[k].shape[1]]
                out[index[k]] = np.linalg.solve(blocks[k], held[k]) - factors[k] @ known
            return out

        def refined(right: Array) -> Array:
            # Weights near 1e10 of active rows cost digits, which one correction restores.
            s = substitute(right)
            x, dual = s[:n], s[n:]
            product = np.concatenate([
                P @ x + G.T @ (w * (G @ x)) + A.T @ dual, A @ x - qp.REGULAR * dual,
            ])
            return np.asarray(s + substitute(right - product))

        return refined

    def solve(self, problem: qp.Problem) -> qp.Solution:
        return qp.solve(problem, self.factorize)
