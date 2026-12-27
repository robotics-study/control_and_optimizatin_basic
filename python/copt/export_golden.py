"""Write reference values for the TypeScript engine: python -m copt.export_golden"""

import json
from pathlib import Path

import numpy as np

from copt.control import cbf, ilqr, pid, scenarios, stability
from copt.convex import barrier, descent, duality, forces, functions, qp, sets
from copt.measure import polytope
from copt.types import Array

OUTPUT = Path(__file__).parents[2] / "document/scripts/golden.json"
Values = dict[str, list[float]]


def flat(*parts: Array | list[Array] | list[float] | float) -> list[float]:
    return np.concatenate([np.ravel(np.asarray(p, dtype=np.float64)) for p in parts]).tolist()


def convex() -> Values:
    x = np.array([1.4, -0.9, 0.3])
    start = np.array([2.0, 1.0])
    out: Values = {
        "projections": flat(
            sets.ball(x, 1), sets.box(x, np.array([1, 0.5, 0.8])), sets.friction_cone(x, 0.6),
            sets.shell(x / 9, 0.6, 1.2), *sets.separator(x, sets.friction_cone(x, 0.6)),
        ),
    }
    named: dict[str, functions.Function] = {
        "quadratic": functions.Quadratic(10), "logSumExp": functions.LogSumExp(),
        "smoothNorm": functions.SmoothNorm(), "doubleWell": functions.DoubleWell(),
    }
    for name, f in named.items():
        out[f"{name} derivatives"] = flat(f.value(start), f.gradient(start), f.hessian(start))
        for method in ("gradient", "newton"):
            path = descent.minimise(f, start, method)
            out[f"{name} {method}"] = flat([s.x for s in path])
    stand = qp.solve(forces.stance(np.array([0.05, 0.02, 0.3]), np.array([30.0, 0, 0]), 0.6,
                                   [0, 1, 2, 3]))
    out["stance"] = flat(stand.x, float(stand.solved))
    c = np.array([1.2, 1.1, -0.4])
    out["dual"] = flat(qp.solve(duality.primal(200, c)).z, duality.ascend(200, c, 80, 9)[-1].x)
    out["central path"] = flat([p.x for p in barrier.barrier(*polytope())])
    return out


def control() -> Values:
    k = stability.Feedback(20, 5, 8)
    p = stability.lyapunov(stability.closed_loop(k), np.eye(2))
    mpc = scenarios.balance(15)
    x = np.array([0.3, 0.2, 0.0, 0.0])
    plan, states = mpc.plan(x)
    ticks = cbf.simulate(scenarios.START, scenarios.GOAL, scenarios.OBSTACLES, 1.0, 30)
    swings = ilqr.ilqr(
        scenarios.swing_up(), scenarios.HANGING, [np.zeros(1)] * scenarios.SWING_STEPS, 12
    )
    flight = pid.simulate(pid.Gains(6, 4, 4), 3, 0.4, 5, 10)
    return {
        "lyapunov": flat(p, stability.region(p, k)),
        "pendulum": flat(stability.simulate(k, np.array([0.3, 0.0]), 0.02, 50)),
        "pid": flat([s.z for s in flight[::50]], [s.thrust for s in flight[::50]]),
        "lqr": flat(mpc.terminal.K, mpc.terminal.P, mpc.a, mpc.b),
        "mpc plan": flat(plan.x[:15], states),
        "mpc run": flat(scenarios.run(mpc, x, 60, True)[0]),
        "cbf": flat([t.state for t in ticks[::20]], float(len(ticks))),
        "ilqr": flat([s.cost for s in swings], swings[-1].xs),
    }


def main() -> None:
    OUTPUT.write_text(json.dumps({**convex(), **control()}))


if __name__ == "__main__":
    main()
