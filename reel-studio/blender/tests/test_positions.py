import os
import tempfile
import unittest

from _util import GOLDEN, close
from ghostlap_blender import paths
from ghostlap_blender.positions import RealPositions

RP = None


def setUpModule():
    global RP
    RP = RealPositions.load()


class TestPositions(unittest.TestCase):
    def test_header(self):
        self.assertEqual(RP.hz, 2)
        self.assertEqual(RP.count, 12088)
        self.assertEqual(len(RP.drivers), 22)
        self.assertEqual(RP.drivers[:3], [63, 3, 6])

    def test_wrong_size_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            bad = os.path.join(d, "bad.pos.bin")
            with open(bad, "wb") as fh:
                fh.write(paths.POSBIN.read_bytes()[:-4])
            with self.assertRaises(ValueError):
                RealPositions.load(paths.BUNDLE, bad)

    def test_raw(self):
        for key, g in GOLDEN["raw"].items():
            d, k = map(int, key.split(","))
            f, ok, lat = RP.raw(d, k)
            close(self, f, g[0], 1e-9, key)
            self.assertEqual(ok, g[1], key)
            close(self, lat, g[2], 1e-9, key)
        with self.assertRaises(KeyError):
            RP.raw(999, 0)

    def test_linear_matches_app(self):
        for key, g in GOLDEN["lin"].items():
            d, t = key.split(",")
            close(self, RP.sample_linear(int(d), float(t)), g, 1e-6, key)
        self.assertIsNone(RP.sample_linear(63, -1.0))
        self.assertIsNone(RP.sample_linear(63, RP.count / RP.hz))
        self.assertIsNone(RP.sample_linear(999, 10.0))

    def test_smooth(self):
        for key, g in GOLDEN["smooth"].items():
            d, t = key.split(",")
            close(self, RP.sample_smooth(int(d), float(t)), g, 1e-6, key)
        # exact at records
        for k in (10, 500, 4000):
            f, _, lat = RP.raw(63, k)
            close(self, RP.sample_smooth(63, k / RP.hz), (f, lat), 1e-9, f"record {k}")

    def test_no_data_after_stroll_retired(self):
        # Stroll (#18) retired on lap 8: last record with data at t = 940 s, ~0.63 of the lap
        f, ok, _ = RP.raw(18, 1880)
        self.assertTrue(ok)
        self.assertAlmostEqual(f, 0.6318, places=3)
        self.assertFalse(RP.raw(18, 1881)[1])
        self.assertIsNone(RP.sample_smooth(18, 941.0))


if __name__ == "__main__":
    unittest.main()
