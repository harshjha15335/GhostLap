"""Real sun position for the race, and the Blender sun lamp rotation that matches it."""

from __future__ import annotations

from datetime import datetime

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
    raise NotImplementedError


def race_sun() -> tuple[float, float]:
    """solar_position at Baku for the race start: the top-level `startLocal` of paths.BUNDLE, parsed (not hard-coded)."""
    raise NotImplementedError


def sun_direction(elevation_deg: float, azimuth_deg: float) -> tuple[float, float, float]:
    """Unit vector from the scene towards the sun in Blender axes (X east, Y north, Z up)."""
    raise NotImplementedError


def sun_rotation_euler(elevation_deg: float, azimuth_deg: float) -> tuple[float, float, float]:
    """Blender XYZ Euler (radians) for a Sun lamp so it shines along −sun_direction(...).

    A Blender lamp shines along its local −Z. Closed form: (radians(90 − el), 0, radians(180 − az)),
    with the Z angle wrapped into (−π, π].
    """
    raise NotImplementedError
