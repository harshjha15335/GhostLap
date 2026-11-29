import math
import unittest

from _util import GOLDEN, close
from ghostlap_blender import coords
from ghostlap_blender.centreline import CentreLine

CL = None


def setUpModule():
    global CL
    CL = CentreLine.from_bundle()


class TestCentreLine(unittest.TestCase):
    def test_lengths(self):
        self.assertEqual(CL.n_points, 400)
        close(self, CL.polyline_length_units, GOLDEN["polyline_length_units"], 1e-9)
        close(self, CL.length_m, GOLDEN["length_m"], 0.01, "3D curve length")
        # the bundle says 5.961 km; the fitted centre line must be within 1.5 %
        self.assertLess(abs(CL.length_m - 5961.0) / 5961.0, 0.015)

    def test_vertex_fractions(self):
        for i, f in GOLDEN["f_of_vertex"].items():
            close(self, CL.f_of_vertex(int(i)), f, 1e-12, f"f_of_vertex({i})")

    def test_passes_through_control_points(self):
        import json
        from ghostlap_blender import paths

        pts = json.loads(paths.BUNDLE.read_text())["circuit"]["points"]
        for i in (0, 7, 123, 256, 399):
            close(self, CL.frame(CL.f_of_vertex(i)).pos, coords.units_to_blender(*pts[i]), 1e-6, f"vertex {i}")

    def test_frames_match_golden(self):
        for f, g in GOLDEN["frames"].items():
            fr = CL.frame(float(f))
            close(self, fr.pos, g["pos"], 1e-3, f"pos at f={f}")
            close(self, fr.tangent, g["tangent"], 1e-4, f"tangent at f={f}")
            close(self, fr.right, g["right"], 1e-4, f"right at f={f}")
            close(self, fr.s_m, g["s_m"], 0.02, f"s_m at f={f}")
            close(self, (fr.half_left_m, fr.half_right_m), (g["half_left_m"], g["half_right_m"]), 1e-9, f"widths at f={f}")

    def test_frame_invariants(self):
        for k in range(50):
            fr = CL.frame(k / 50 + 0.003)
            close(self, math.hypot(*fr.tangent), 1.0, 1e-9)
            close(self, math.hypot(*fr.right), 1.0, 1e-9)
            self.assertEqual(fr.right[2], 0.0)
            # right of travel: (tangent x up) has a positive dot with right; right is horizontal & perpendicular
            close(self, fr.tangent[0] * fr.right[0] + fr.tangent[1] * fr.right[1], 0.0, 1e-9)
            self.assertGreater(fr.tangent[1] * fr.right[0] - fr.tangent[0] * fr.right[1], 0.0)
        close(self, CL.frame(1.25).pos, CL.frame(0.25).pos, 1e-9, "wraps")

    def test_point_offsets(self):
        g = GOLDEN["point_lat"]
        close(self, CL.point(g["f"], g["lat"], g["up"]), g["p"], 1e-3)

    def test_f_at_s(self):
        for s, f in GOLDEN["f_at_s"].items():
            close(self, CL.f_at_s(float(s)), f, 1e-6, f"f_at_s({s})")
        for f in (0.1, 0.42, 0.97):
            close(self, CL.f_at_s(CL.frame(f).s_m), f, 1e-6, "round trip")

    def test_frames_spacing_and_wrap(self):
        fs = CL.frames(0.5, 0.9, 0.1)
        g = GOLDEN["frames_wrap"]
        self.assertEqual(len(fs), g["n"])
        close(self, fs[0].f, g["first_f"], 1e-6)
        close(self, fs[-1].f % 1.0, g["last_f"], 1e-6)
        gaps = [math.dist(a.pos, b.pos) for a, b in zip(fs, fs[1:])]
        self.assertLessEqual(max(gaps), 0.5 + 1e-6)
        self.assertGreater(min(gaps), 0.45)
        whole = CL.frames(0.5)
        self.assertEqual(len(whole), math.ceil(CL.length_m / 0.5) + 1)


if __name__ == "__main__":
    unittest.main()
