"""Real sun position for the race, and the Blender sun lamp rotation that matches it."""

from __future__ import annotations

import json
import math
from datetime import datetime, timezone

from . import paths

#: Baku City Circuit (start/finish area)
BAKU_LAT_DEG: float = 40.3725
BAKU_LON_DEG: float = 49.8533


def solar_position(lat_deg: float, lon_deg: float, when: datetime) -> tuple[float, float]:
    """(elevation_deg, azimuth_deg) of the sun's centre, geometric (no refraction).

    Algorithm: NOAA General Solar Position Calculations (fractional-year form: equation of time,
    declination, true solar time, hour angle wrapped into [-180°, 180°), zenith; azimuth from the
    zenith and declination, mirrored for afternoon hour angles > 0).
    Azimuth is clockwise from true north (90 = east, 180 = south, 270 = west), 0 <= az < 360.
    `when` must be timezone-aware; a naive datetime raises ValueError.
    """
    if when.tzinfo is None or when.utcoffset() is None:
        raise ValueError("when must be timezone-aware")

    utc = when.astimezone(timezone.utc)
    doy = utc.timetuple().tm_yday
    days_in_year = 366 if (utc.year % 4 == 0 and (utc.year % 100 != 0 or utc.year % 400 == 0)) else 365
    gamma = (2.0 * math.pi / days_in_year) * (doy - 1 + (utc.hour - 12.0 + utc.minute / 60.0 + utc.second / 3600.0) / 24.0)

    eqtime = 229.18 * (
        0.000075
        + 0.001868 * math.cos(gamma)
        - 0.032077 * math.sin(gamma)
        - 0.014615 * math.cos(2 * gamma)
        - 0.040849 * math.sin(2 * gamma)
    )
    decl = (
        0.006918
        - 0.399912 * math.cos(gamma)
        + 0.070257 * math.sin(gamma)
        - 0.006758 * math.cos(2 * gamma)
        + 0.000907 * math.sin(2 * gamma)
        - 0.002697 * math.cos(3 * gamma)
        + 0.00148 * math.sin(3 * gamma)
    )

    offset_min = when.utcoffset().total_seconds() / 60.0
    time_offset = eqtime + 4.0 * lon_deg - offset_min
    tst = (when.hour * 60.0 + when.minute + when.second / 60.0) + time_offset
    ha_deg = ((tst / 4.0 - 180.0 + 180.0) % 360.0) - 180.0
    ha = math.radians(ha_deg)
    lat = math.radians(lat_deg)

    cos_zenith = max(-1.0, min(1.0, math.sin(lat) * math.sin(decl) + math.cos(lat) * math.cos(decl) * math.cos(ha)))
    zenith = math.acos(cos_zenith)
    elevation_deg = 90.0 - math.degrees(zenith)

    denom = math.cos(lat) * math.sin(zenith)
    if abs(denom) < 1e-12:
        azimuth_deg = 180.0
    else:
        cos_az = max(-1.0, min(1.0, (math.sin(lat) * math.cos(zenith) - math.sin(decl)) / denom))
        az = math.degrees(math.acos(cos_az))
        azimuth_deg = (180.0 + az) % 360.0 if ha_deg > 0.0 else (180.0 - az) % 360.0

    return (elevation_deg, azimuth_deg)


def race_sun() -> tuple[float, float]:
    """solar_position at Baku for the race start: the top-level `startLocal` of paths.BUNDLE, parsed (not hard-coded)."""
    with open(paths.BUNDLE, "r", encoding="utf-8") as f:
        data = json.load(f)
    when = datetime.fromisoformat(data["startLocal"])
    return solar_position(BAKU_LAT_DEG, BAKU_LON_DEG, when)


def sun_direction(elevation_deg: float, azimuth_deg: float) -> tuple[float, float, float]:
    """Unit vector from the scene towards the sun in Blender axes (X east, Y north, Z up)."""
    el = math.radians(elevation_deg)
    az = math.radians(azimuth_deg)
    c = math.cos(el)
    return (c * math.sin(az), c * math.cos(az), math.sin(el))


def sun_rotation_euler(elevation_deg: float, azimuth_deg: float) -> tuple[float, float, float]:
    """Blender XYZ Euler (radians) for a Sun lamp so it shines along −sun_direction(...).

    A Blender lamp shines along its local −Z. Closed form: (radians(90 − el), 0, radians(180 − az)),
    with the Z angle wrapped into (−π, π].
    """
    rx = math.radians(90.0 - elevation_deg)
    rz = math.radians(180.0 - azimuth_deg)
    rz = ((rz + math.pi) % (2.0 * math.pi)) - math.pi
    if rz <= -math.pi:
        rz += 2.0 * math.pi
    return (rx, 0.0, rz)
