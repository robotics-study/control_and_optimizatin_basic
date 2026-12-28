"""Minimum-time control of a double integrator: closed form and indirect shooting."""

from dataclasses import dataclass

import numpy as np

from copt.control.plants import double_integrator, jacobians, rk4
from copt.types import Array

LIMIT = 1.0  # largest force in newtons, on a mass of 1 kg
STEPS = 200  # integration steps of one shot
STAGES = (1.0, 0.5, 0.25, 0.12, 0.06, 0.03, 0.01)  # smoothing of the continuation


def side(x: Array) -> float:
    """1 where the force is -LIMIT first, -1 where it is LIMIT first, 0 at the origin."""
    s = x[0] + x[1] * abs(x[1]) / (2 * LIMIT)
    return float(np.sign(s) if s else np.sign(x[1]))


def feedback(x: Array) -> Array:
    return np.array([-LIMIT * side(x)])


def arcs(x: Array) -> tuple[float, float]:
    """Durations of the first and of the second arc."""
    s = side(x)
    peak = float(np.sqrt(max(x[1] ** 2 / 2 + LIMIT * s * x[0], 0.0)))  # speed at the switch
    return (s * x[1] + peak) / LIMIT, peak / LIMIT


def minimum_time(x: Array) -> float:
    return sum(arcs(x))


def costate(x: Array) -> Array:
    """Gradient of the minimum time. It does not exist on the switching curve."""
    s, (_, last) = side(x), arcs(x)
    return np.array([s / (LIMIT * last), s / LIMIT + x[1] / (LIMIT**2 * last)])


def transfer_time(x: Array, y: Array) -> float:
    """Minimum time from one state to another, with at most one switch."""
    best = np.inf
    for s in (1.0, -1.0):
        square = s * LIMIT * (y[0] - x[0]) + (x[1] ** 2 + y[1] ** 2) / 2
        peak = float(np.sqrt(max(square, 0.0)))
        if square >= 0 and peak >= max(s * x[1], s * y[1]) - 1e-12:
            best = min(best, (2 * peak - s * (x[1] + y[1])) / LIMIT)
    return best


def box_time(x: Array, half: float, samples: int = 81) -> float:
    """Minimum time until |position| and |velocity| are at most half."""
    if max(abs(x)) <= half + 1e-9:
        return 0.0
    line = np.linspace(-half, half, samples)
    edges = [np.array([e, v]) for e in (-half, half) for v in line]
    return min(transfer_time(x, y) for e in edges for y in (e, e[::-1]))


@dataclass(frozen=True)
class Shot:
    iterates: list[Array]  # initial costate p1, p2 and final time T
    errors: list[float]  # norm of the residual of every iterate
    solved: bool

    @property
    def z(self) -> Array:
        return self.iterates[-1]


def smooth(p: float, eps: float) -> float:
    """Minimizer of eps u^2 / 2 + p u over |u| <= LIMIT."""
    return float(min(max(-p / eps, -LIMIT), LIMIT))


def extremal(z: Array, x: Array, eps: float) -> list[Array]:
    """State and costate, integrated forwards from the start x."""

    def flow(y: Array, _: Array) -> Array:
        push = double_integrator(y[:2], np.array([smooth(y[3], eps)]))
        return np.array([push[0], push[1], 0.0, -y[2]])

    path = [np.array([x[0], x[1], z[0], z[1]])]
    for _ in range(STEPS):
        path.append(rk4(flow, path[-1], np.zeros(0), float(z[2]) / STEPS))
    return path


def residual(z: Array, x: Array, eps: float) -> Array:
    """Final state and Hamiltonian, all of which have to vanish."""
    end, u = extremal(z, x, eps)[-1], smooth(z[1], eps)
    return np.array([end[0], end[1], 1 + eps * u * u / 2 + z[0] * x[1] + z[1] * u])


def shoot(z: Array, x: Array, eps: float, limit: int = 30) -> Shot:
    """Newton's method on the residual, with step halving."""
    r = residual(z, x, eps)
    iterates, errors = [z], [float(np.linalg.norm(r))]
    for _ in range(limit):
        if errors[-1] < 1e-9:
            return Shot(iterates, errors, True)
        slope, _ = jacobians(lambda v, _: residual(v, x, eps), iterates[-1], np.zeros(0))
        if abs(np.linalg.det(slope)) < 1e-12:  # the final state does not react to the guess
            break
        way = np.linalg.solve(slope, -r)
        for size in 0.5 ** np.arange(14):
            new = iterates[-1] + size * way
            if new[2] <= 1e-3:  # the final time has to stay positive
                continue
            r = residual(new, x, eps)
            if np.linalg.norm(r) < (1 - 1e-4 * size) * errors[-1]:
                break
        else:
            break
        iterates.append(new)
        errors.append(float(np.linalg.norm(r)))
    return Shot(iterates, errors, errors[-1] < 1e-9)


def continuation(z: Array, x: Array, stages: tuple[float, ...] = STAGES) -> list[Shot]:
    """Shooting with decreasing eps, each stage started from the solution of the one before."""
    shots: list[Shot] = []
    for eps in stages:
        shots.append(shoot(shots[-1].z if shots else z, x, eps))
        if not shots[-1].solved:
            break
    return shots
