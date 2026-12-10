import unittest

from _util import GOLDEN, close
from ghostlap_blender import coords


class TestCoords(unittest.TestCase):
    def test_scale_from_align_file(self):
        close(self, coords.real_metres_per_unit(), GOLDEN["real_m_per_unit"], 1e-12)

    def test_axes(self):
        k = GOLDEN["real_m_per_unit"]
        close(self, coords.units_to_blender(1.0, 2.0, 3.0), (k, -3 * k, 2 * k), 1e-9)
        # east stays east, south becomes -Y (north is +Y), up becomes +Z
        close(self, coords.units_to_blender(0.0, 0.0, 1.0), (0.0, -k, 0.0), 1e-9)

    def test_bundle_metres(self):
        close(self, coords.bundle_metres_to_real(10.0), GOLDEN["real_m_per_unit"], 1e-9)
        self.assertEqual(coords.BUNDLE_METRES_PER_UNIT, 10.0)


if __name__ == "__main__":
    unittest.main()
