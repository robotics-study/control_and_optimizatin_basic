"""Tables of the pages on whole-body control and on convex MPC. Printed by copt.measure."""

from collections.abc import Callable, Sequence
from concurrent.futures import ProcessPoolExecutor
from dataclasses import replace

import numpy as np

from copt.control import trot, whole_body
from copt.control.quadruped import (
    GRAVITY,
    LEGS,
    MASS,
    State,
    Terms,
    fallen,
    rotation,
    standing,
    terms,
)
from copt.control.whole_body import Task
from copt.convex import qp
from copt.convex.forces import cross
from copt.types import Array

SWAY, LIFTED, WALK, AFTER = 3.0, 2.4, 3.0, 2.0  # simulated seconds
WORKERS = 2
SWAYS = ((1.0, 0.6), (1.5, 0.6), (1.5, 1.0), (2.0, 1.0))  # frequency in Hz, friction coefficient
CONTROLLERS = (
    ("weighted", "position", 10.0), ("weighted", "position", 1000.0),
    ("weighted", "orientation", 10.0), ("hierarchical", "position", 1.0),
    ("hierarchical", "orientation", 1.0),
)
SHIFTS = (-0.02, -0.01, 0.0, 0.03, 0.06, 0.12)
SPEEDS = (0.0, 0.5, 1.0, 1.5, 2.0)
DIRECTIONS = {"forward": (1, 0), "backward": (-1, 0), "left": (0, 1), "right": (0, -1)}
IMPULSES = range(2, 42, 2)
HORIZONS = (1, 2, 3, 5, 10, 15)
GROUNDS = ((0.6, 0.6), (0.4, 0.6), (0.3, 0.6), (0.3, 0.3), (0.2, 0.2))  # actual, assumed


def tilt(s: State) -> float:
    """Angle between the vertical axes of trunk and world in degrees."""
    return float(np.degrees(np.arccos(np.clip(s.R[2, 2], -1, 1))))


def ending(states: Sequence[State], dt: float) -> str:
    return f"falls at {(len(states) - 1) * dt:.2f} s" if fallen(states[-1]) else "stands"


def balanced(c: whole_body.Setting, seconds: float) -> str:
    run = whole_body.simulate(c, seconds)
    height = 1e3 * terms(run.states[-1]).feet[0, 2]
    error = np.linalg.norm(np.array(run.coms) - np.array(run.wanted), axis=1)
    return (f"{ending(run.states, whole_body.DT)} | {1e3 * max(error):.1f} | "
            f"{max(map(tilt, run.states)):.2f} | {np.max(np.abs(run.torques)):.1f} | "
            f"{run.failed} | {height:.0f}")


def spread(work: Callable[..., str], *columns: Sequence[object]) -> list[str]:
    with ProcessPoolExecutor(WORKERS) as pool:
        return list(pool.map(work, *columns))


def sways() -> None:
    print("sway Hz | mu | method | first task | weight | result | largest error of the center of "
          "mass mm | largest tilt deg | largest torque N m | failed programs | height of the front "
          "left foot at the end mm (5 cm, 3 s)")
    settings = [
        whole_body.Setting("sway", method, first, weight, mu, 0.05, rate)
        for rate, mu in SWAYS for method, first, weight in CONTROLLERS
    ]
    for c, row in zip(settings, spread(balanced, settings, [SWAY] * len(settings)), strict=True):
        print(c.rate, c.mu, c.method, c.first, c.weight, row, sep=" | ")


def lifts() -> None:
    print("shift m | method | result | error mm | tilt deg | torque N m | failed programs | "
          "foot mm (front left foot raised after 0.8 s, position first, weight 10, mu 0.6)")
    settings = [whole_body.Setting("lift", method, size=shift)
                for shift in SHIFTS for method in ("weighted", "hierarchical")]
    for c, row in zip(settings, spread(balanced, settings, [LIFTED] * len(settings)), strict=True):
        print(c.size, c.method, row, sep=" | ")


def conflict(push: float) -> tuple[Terms, Array, list[Task]]:
    """The robot at rest with a wanted sideways acceleration of the center of mass."""
    t = terms(standing())
    move = Task(t.M[:3] / MASS, np.array([0, push, 0]))
    turn, rest = Task(np.eye(18)[3:6], np.zeros(3)), Task(np.eye(18)[6:], np.zeros(12), 0.01)
    return t, np.zeros(18), [move, turn, rest]


def priorities() -> None:
    print("wanted m/s^2 | weight | sideways acceleration | roll acceleration rad/s^2 | "
          "distance to the hierarchical dv | iterations (at rest, mu 1)")
    for push in (3.0, 8.0):
        t, v, (move, turn, rest) = conflict(push)
        exact = whole_body.solve(t, v, [0, 1, 2, 3], 1.0, [move, turn, rest], True)
        for weight in (1.0, 10.0, 100.0, 1e3, 1e4, 1e5):
            order = [replace(move, weight=weight * 100), replace(turn, weight=100.0), rest]
            found = whole_body.solve(t, v, [0, 1, 2, 3], 1.0, order, False)
            print(push, f"{weight:.0f}", f"{(move.A @ found.x[:18])[1]:.4f}", f"{found.x[3]:.4f}",
                  f"{np.linalg.norm(found.x[:18] - exact.x[:18]):.2e}", len(found.gaps) - 1,
                  sep=" | ")
        print(push, "hierarchical", f"{(move.A @ exact.x[:18])[1]:.4f}", f"{exact.x[3]:.4f}",
              sep=" | ")


def walked(c: trot.Setting, seconds: float) -> str:
    run = trot.simulate(c, seconds)
    late = run.states[len(run.states) // 2 :]
    steady = f"{np.mean([s.v[0] for s in late]):.2f}" if not fallen(run.states[-1]) else "-"
    return (f"{ending(run.states, whole_body.DT)} | {steady} | {max(map(tilt, run.states)):.1f} | "
            f"{run.failed}")


def trots() -> None:
    print("speed m/s | inertia | result | mean speed of the second half | largest tilt deg | "
          "failed programs (N 10, mu 0.6, 3 s)")
    print(f"mass {MASS:.3f} kg, four legs {sum(p.mass for leg in LEGS for p in leg):.3f} kg")
    for held in (True, False):
        print("inertia about the center of mass", np.diag(trot.body(held).inertia).round(3))
    settings = [trot.Setting(speed=v, held=held) for held in (True, False) for v in SPEEDS]
    for c, row in zip(settings, spread(walked, settings, [WALK] * len(settings)), strict=True):
        print(c.speed, "feet in place" if c.held else "locked joints", row, sep=" | ")


def horizons() -> None:
    print("horizon | variables | result | mean speed | largest tilt deg | failed (0.5 m/s, 3 s)")
    settings = [trot.Setting(horizon=n) for n in HORIZONS]
    for c, row in zip(settings, spread(walked, settings, [WALK] * len(settings)), strict=True):
        print(c.horizon, 6 * c.horizon, row, sep=" | ")


def grounds() -> None:
    print("speed m/s | actual mu | assumed mu | result | mean speed | largest tilt deg | failed")
    settings = [trot.Setting(speed=v, mu=mu, assumed=guess) for v in (0.5, 1.0)
                for mu, guess in GROUNDS]
    for c, row in zip(settings, spread(walked, settings, [WALK] * len(settings)), strict=True):
        print(c.speed, c.mu, c.assumed, row, sep=" | ")


def survived(name: str, speed: float, horizon: int) -> str:
    """Largest impulse up to which the robot survives every tested one."""
    last, (ahead, left) = 0, DIRECTIONS[name]
    for size in IMPULSES:
        c = trot.Setting(speed=speed, horizon=horizon, push=(size * ahead, size * left))
        if fallen(trot.simulate(c, c.when + AFTER).states[-1]):
            break
        last = size
    return f"{last} | {last / MASS:.2f}"


def shoves() -> None:
    print("direction | speed m/s | horizon | largest impulse N s | change of velocity m/s "
          "(push of 50 ms at 1 s, steps of 2 N s, 2 s afterwards)")
    cases = [(name, speed, 10) for name in DIRECTIONS for speed in (0.0, 0.5, 1.0)]
    cases += [("left", 0.5, n) for n in (3, 5, 15)]
    for case, row in zip(cases, spread(survived, *zip(*cases, strict=True)), strict=True):
        print(*case, row, sep=" | ")


def nonlinear(b: trot.Body, x: Array, wanted: Array, feet: list[Array], f: Array, moving: bool
              ) -> Array:
    """Single rigid body with the exact attitude, integrated in fine steps.

    Without `moving` the lever arms start at the reference, as in the program.
    """
    R = trot.heading(x[2]) @ rotation(np.array([0, x[1], 0])) @ rotation(np.array([x[0], 0, 0]))
    p, w, v = x[3:6].copy(), x[6:9].copy(), x[9:].copy()
    fine, start = 40, 0
    for k, points in enumerate(feet):
        forces = f[start : start + 3 * len(points)].reshape(-1, 3)
        start += 3 * len(points)
        for _ in range(fine):
            dt = trot.STEP / fine
            inertia = R @ b.inertia @ R.T
            center = p if moving else wanted[k, 3:6]
            moment = sum((cross(r - center) @ g for r, g in zip(points, forces, strict=True)),
                         np.zeros(3))
            w = w + dt * np.linalg.solve(inertia, moment - cross(w) @ inertia @ w)
            v = v + dt * (forces.sum(0) / b.mass - np.array([0, 0, GRAVITY]))
            R, p = rotation(dt * w) @ R, p + dt * v
    return np.concatenate([trot.euler(R), p, w, v])


def predictions() -> None:
    print("roll deg | roll rate rad/s | predicted roll after 0.2 s deg | error deg | error with "
          "the lever arms of the program | yaw error (single rigid body, forces of the program)")
    b = trot.body()
    for roll in (0.0, 5.0, 10.0, 20.0, 40.0):
        for rate in (0.0, 2.0):
            x = np.zeros(12)
            x[0], x[1], x[5], x[6] = np.radians(roll), np.radians(roll) / 2, b.height, rate
            wanted = np.zeros((6, 12))
            wanted[:, 5] = b.height
            feet = [trot.footholds(x[3:6], 0.0, np.zeros(3), np.zeros(3))[[0, 3]]] * 5
            f = qp.solve(trot.program(b, x, wanted, feet, 0.6)).x
            free, forced = trot.predict(b, x, wanted, feet)
            end = (free + forced @ f)[-12:]
            gap, fixed = (np.degrees(end - nonlinear(b, x, wanted, feet, f, moving))
                          for moving in (True, False))
            print(roll, rate, f"{np.degrees(end[0]):.2f}", f"{gap[0]:.2f}", f"{fixed[0]:.2f}",
                  f"{gap[2]:.2f}", sep=" | ")


QUICK: tuple[Callable[[], None], ...] = (priorities, predictions)
SLOW: tuple[Callable[[], None], ...] = (sways, lifts, trots, horizons, grounds, shoves)
