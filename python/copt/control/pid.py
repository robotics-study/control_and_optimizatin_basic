"""PID altitude control of a multirotor with thrust limits, motor lag and an unknown payload."""

from dataclasses import dataclass

from copt.control.plants import GRAVITY

MASS = 1.0
THRUST = 20.0  # newtons
LAG = 0.05  # time constant of the motors in seconds
FILTER = 0.02  # time constant of the derivative filter in seconds


@dataclass(frozen=True)
class Gains:
    kp: float
    ki: float
    kd: float
    anti_windup: bool = True


@dataclass
class Pid:
    gains: Gains
    dt: float
    integral: float = 0.0
    rate: float = 0.0
    last: float | None = None

    def __call__(self, target: float, z: float) -> tuple[float, tuple[float, float, float]]:
        """Thrust command and its P, I and D terms."""
        k, error = self.gains, target - z
        # Differentiating the measurement avoids a spike when the target jumps.
        raw = 0.0 if self.last is None else -(z - self.last) / self.dt
        self.rate += self.dt / (FILTER + self.dt) * (raw - self.rate)
        self.last = z
        p, d = k.kp * error, k.kd * self.rate
        grown = self.integral + k.ki * error * self.dt
        wanted = MASS * GRAVITY + p + grown + d
        thrust = min(max(wanted, 0.0), THRUST)
        # The integral is frozen while it would push further into saturation.
        if not k.anti_windup or thrust == wanted or (wanted - thrust) * error < 0:
            self.integral = grown
        return thrust, (p, self.integral, d)


@dataclass(frozen=True)
class Sample:
    time: float
    z: float
    target: float
    thrust: float
    terms: tuple[float, float, float]


def simulate(
    gains: Gains, height: float, payload: float, drop: float, seconds: float, dt: float = 0.01,
) -> list[Sample]:
    """Step to a height at t = 0 from hover. A payload in kg is attached at t = drop."""
    pid = Pid(gains, dt)
    z, v, motor = 0.0, 0.0, MASS * GRAVITY
    out: list[Sample] = []
    for n in range(round(seconds / dt)):
        time = n * dt
        thrust, terms = pid(height, z)
        out.append(Sample(time, z, height, thrust, terms))
        mass = MASS + (payload if time >= drop else 0.0)
        motor += dt / LAG * (thrust - motor)
        v += dt * (motor / mass - GRAVITY)
        z += dt * v
    return out


def overshoot(samples: list[Sample]) -> float:
    """Largest excess over the target, relative to the step."""
    target = samples[0].target
    return max(0.0, max(s.z for s in samples) / target - 1)
