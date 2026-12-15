"""Car pose at race time t from the real positions (BAKU_REEL_PROMPT §4c.3–5).

Conventions: Blender axes (X east, Y north, Z up), real metres, seconds, radians.
The W17 glTF's nose is +Z in glTF, which the Blender importer turns into −Y. `yaw` is the Z
rotation that turns a −Y-facing car to face its direction of motion: yaw = atan2(dx, −dy).

Formulas (follow exactly):
- p(τ) = centre.point(f, lat_c) for (f, lat) = positions.sample_smooth(driver, τ), where lat_c is
  lat clamped to [−(half_left − CAR_HALF_WIDTH_M), +(half_right − CAR_HALF_WIDTH_M)] at that f.
- None if p(t − 0.25), p(t) or p(t + 0.25) is missing.
- d = p(t + 0.25) − p(t − 0.25) (horizontal). speed = |d| / 0.5. yaw from d.
- If p(t − 0.5) and p(t + 0.5) exist:
    v1 = |p(t) − p(t − 0.5)|xy / 0.5, v2 = |p(t + 0.5) − p(t)|xy / 0.5, a_long = (v2 − v1) / 0.5;
    θ1 = yaw of p(t) − p(t − 0.5), θ2 = yaw of p(t + 0.5) − p(t),
    kappa = wrap(θ2 − θ1) / (speed · 0.5) when speed > 1, else 0   (wrap into (−π, π]);
  otherwise a_long = 0 and kappa = 0.
- steer = clamp(atan(WHEELBASE_M · kappa), ±STEER_MAX), pitch = clamp(−a_long · 0.002, ±0.025)
  (+ = nose down), roll = clamp(speed² · kappa · 0.0008, ±0.03), wheel_omega = speed / WHEEL_RADIUS_M.
"""

from __future__ import annotations

from typing import NamedTuple

from .centreline import CentreLine
from .positions import RealPositions

WHEEL_RADIUS_M: float = 0.36
WHEELBASE_M: float = 3.6
CAR_HALF_WIDTH_M: float = 1.0
STEER_MAX: float = 0.4


class Pose(NamedTuple):
    t: float
    f: float
    lateral_m: float
    clamped: bool
    position: tuple[float, float, float]
    yaw: float
    speed_mps: float
    wheel_omega: float
    steer: float
    pitch: float
    roll: float


def car_pose(centre: CentreLine, positions: RealPositions, driver: int, t: float) -> Pose | None:
    """Pose of `driver` at race time t by the formulas in the module docstring (f, lateral_m, clamped refer to time t)."""
    raise NotImplementedError
