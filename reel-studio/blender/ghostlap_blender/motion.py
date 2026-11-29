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

import math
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


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, val))


def _wrap_pi(angle: float) -> float:
    a = ((angle + math.pi) % (2.0 * math.pi)) - math.pi
    if a <= -math.pi:
        a += 2.0 * math.pi
    return a


def _sample_pt(
    centre: CentreLine, positions: RealPositions, driver: int, tau: float
) -> tuple[float, float, bool, tuple[float, float, float]] | None:
    s = positions.sample_smooth(driver, tau)
    if s is None:
        return None
    f, lat = s
    fr = centre.frame(f)
    lo = -(fr.half_left_m - CAR_HALF_WIDTH_M)
    hi = +(fr.half_right_m - CAR_HALF_WIDTH_M)
    lat_c = _clamp(lat, lo, hi)
    clamped = lat_c != lat
    pos = centre.point(f, lat_c)
    return (f, lat_c, clamped, pos)


def car_pose(centre: CentreLine, positions: RealPositions, driver: int, t: float) -> Pose | None:
    """Pose of `driver` at race time t by the formulas in the module docstring (f, lateral_m, clamped refer to time t)."""
    s_now = _sample_pt(centre, positions, driver, t)
    s_prev = _sample_pt(centre, positions, driver, t - 0.25)
    s_next = _sample_pt(centre, positions, driver, t + 0.25)
    if s_now is None or s_prev is None or s_next is None:
        return None

    f_now, lat_c, clamped, p_now = s_now
    p_prev = s_prev[3]
    p_next = s_next[3]

    dx = p_next[0] - p_prev[0]
    dy = p_next[1] - p_prev[1]
    speed = math.hypot(dx, dy) / 0.5
    yaw = math.atan2(dx, -dy)

    s_m05 = _sample_pt(centre, positions, driver, t - 0.5)
    s_p05 = _sample_pt(centre, positions, driver, t + 0.5)
    if s_m05 is not None and s_p05 is not None:
        pm = s_m05[3]
        pp = s_p05[3]
        dx1, dy1 = p_now[0] - pm[0], p_now[1] - pm[1]
        dx2, dy2 = pp[0] - p_now[0], pp[1] - p_now[1]
        v1 = math.hypot(dx1, dy1) / 0.5
        v2 = math.hypot(dx2, dy2) / 0.5
        a_long = (v2 - v1) / 0.5
        th1 = math.atan2(dx1, -dy1)
        th2 = math.atan2(dx2, -dy2)
        kappa = _wrap_pi(th2 - th1) / (speed * 0.5) if speed > 1.0 else 0.0
    else:
        a_long = 0.0
        kappa = 0.0

    steer = _clamp(math.atan(WHEELBASE_M * kappa), -STEER_MAX, STEER_MAX)
    pitch = _clamp(-a_long * 0.002, -0.025, 0.025)
    roll = _clamp((speed * speed) * kappa * 0.0008, -0.03, 0.03)
    wheel_omega = speed / WHEEL_RADIUS_M

    return Pose(
        t=t,
        f=f_now,
        lateral_m=lat_c,
        clamped=clamped,
        position=p_now,
        yaw=yaw,
        speed_mps=speed,
        wheel_omega=wheel_omega,
        steer=steer,
        pitch=pitch,
        roll=roll,
    )
