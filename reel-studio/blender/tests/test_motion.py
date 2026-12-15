import math
import random
import unittest

from _util import GOLDEN, close
from ghostlap_blender import motion
from ghostlap_blender.centreline import CentreLine
from ghostlap_blender.positions import RealPositions

CL = RP = None


def setUpModule():
    global CL, RP
    CL = CentreLine.from_bundle()
    RP = RealPositions.load()


class TestMotion(unittest.TestCase):
    def test_constants(self):
        self.assertEqual((motion.WHEEL_RADIUS_M, motion.WHEELBASE_M, motion.CAR_HALF_WIDTH_M, motion.STEER_MAX), (0.36, 3.6, 1.0, 0.4))

    def test_golden_poses(self):
        for key, g in GOLDEN["pose"].items():
            d, t = key.split(",")
            p = motion.car_pose(CL, RP, int(d), float(t))
            self.assertIsNotNone(p, key)
            for field in ("t", "f", "lateral_m", "yaw", "speed_mps", "wheel_omega", "steer", "pitch", "roll"):
                close(self, getattr(p, field), g[field], 1e-5, f"{key} {field}")
            close(self, p.position, g["position"], 1e-3, f"{key} position")
            self.assertEqual(p.clamped, g["clamped"], key)

    def test_properties_over_race(self):
        rnd = random.Random(42)
        checked = off = 0
        for _ in range(300):
            d = rnd.choice(RP.drivers)
            t = rnd.uniform(0, RP.count / RP.hz - 2)
            p = motion.car_pose(CL, RP, d, t)
            if p is None:
                continue
            fr = CL.frame(p.f)
            self.assertLessEqual(p.lateral_m, fr.half_right_m - motion.CAR_HALF_WIDTH_M + 1e-9)
            self.assertGreaterEqual(p.lateral_m, -(fr.half_left_m - motion.CAR_HALF_WIDTH_M) - 1e-9)
            close(self, p.wheel_omega, p.speed_mps / motion.WHEEL_RADIUS_M, 1e-9)
            self.assertLessEqual(abs(p.steer), 0.4)
            self.assertLessEqual(abs(p.pitch), 0.025)
            self.assertLessEqual(abs(p.roll), 0.03)
            if p.speed_mps < 10:
                continue
            checked += 1
            h = math.atan2(fr.tangent[0], -fr.tangent[1])
            if abs((p.yaw - h + math.pi) % (2 * math.pi) - math.pi) > math.radians(20):
                off += 1
        self.assertGreater(checked, 200)
        self.assertLessEqual(off / checked, 0.02, "cars must face their direction of travel")

    def test_russell_top_speed_is_real(self):
        v = []
        for k in range(0, RP.count - 4, 4):
            p = motion.car_pose(CL, RP, 63, k / RP.hz)
            if p:
                v.append(p.speed_mps * 3.6)
        v.sort()
        p99 = v[int(len(v) * 0.99)]
        self.assertTrue(330 <= p99 <= 370, f"99th percentile speed {p99:.0f} km/h")


if __name__ == "__main__":
    unittest.main()
