import math
import unittest
from datetime import datetime, timedelta, timezone

from _util import GOLDEN, close
from ghostlap_blender import sun


def _rot_xyz(v, rx, ry, rz):
    """apply Blender XYZ Euler (X first, then Y, then Z) to v"""
    x, y, z = v
    y, z = y * math.cos(rx) - z * math.sin(rx), y * math.sin(rx) + z * math.cos(rx)
    x, z = x * math.cos(ry) + z * math.sin(ry), -x * math.sin(ry) + z * math.cos(ry)
    x, y = x * math.cos(rz) - y * math.sin(rz), x * math.sin(rz) + y * math.cos(rz)
    return x, y, z


class TestSun(unittest.TestCase):
    def test_race_sun_from_bundle(self):
        el, az = sun.race_sun()
        close(self, (el, az), GOLDEN["race_sun"], 0.05, "race sun (NOAA)")
        # sanity: mid-afternoon in late September, sun in the south-west
        self.assertTrue(35 < el < 38 and 225 < az < 232)

    def test_other_places(self):
        g = sun.solar_position(51.4769, 0.0, datetime(2026, 6, 21, 12, 0, tzinfo=timezone.utc))
        close(self, g, GOLDEN["sun_greenwich_2026-06-21T12:00Z"], 0.05, "Greenwich solstice")
        s = sun.solar_position(-33.8688, 151.2093, datetime(2026, 12, 21, 9, 0, tzinfo=timezone(timedelta(hours=11))))
        close(self, s, GOLDEN["sun_sydney_2026-12-21T09:00+11"], 0.05, "Sydney morning")

    def test_naive_datetime_rejected(self):
        with self.assertRaises(ValueError):
            sun.solar_position(40.0, 50.0, datetime(2026, 9, 26, 15, 0))

    def test_direction(self):
        close(self, sun.sun_direction(0.0, 90.0), (1.0, 0.0, 0.0), 1e-9, "east horizon")
        close(self, sun.sun_direction(0.0, 180.0), (0.0, -1.0, 0.0), 1e-9, "south horizon")
        close(self, sun.sun_direction(90.0, 0.0), (0.0, 0.0, 1.0), 1e-9, "zenith")

    def test_lamp_shines_away_from_sun(self):
        for el, az in ((36.72, 228.70), (10.0, 90.0), (60.0, 300.0), (45.0, 0.0)):
            rx, ry, rz = sun.sun_rotation_euler(el, az)
            self.assertTrue(-math.pi < rz <= math.pi)
            beam = _rot_xyz((0.0, 0.0, -1.0), rx, ry, rz)
            d = sun.sun_direction(el, az)
            close(self, beam, tuple(-c for c in d), 1e-9, f"beam for el={el} az={az}")


if __name__ == "__main__":
    unittest.main()
