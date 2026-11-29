"""Baku's centre line as a smooth curve in Blender metres, addressed by lap fraction.

Definitions (follow exactly; the tests check them to millimetres):

* Control points: the bundle's `circuit.points` (400, closed loop), each converted with
  coords.units_to_blender. Point i+1 follows point i in the racing direction.
* Lap fraction f (0 = start/finish line, wraps at 1): the SAME fraction the positions file uses,
  i.e. arc length along the closed straight-segment polyline through the points measured in the
  horizontal plane (x, z in units), divided by that polyline's total length. For a given f find
  the polyline segment i (point i -> point i+1) and the fraction u (0..1) of that segment's
  horizontal length.
* Curve: closed centripetal Catmull-Rom (alpha = 0.5, Barry-Goldman pyramid form), knots from
  the 3D Blender-metre distances between consecutive control points. Segment i uses points
  i-1, i, i+1, i+2 (indices wrap). The point at f is that segment evaluated at its native
  parameter t = t1 + u·(t2 − t1). The curve passes through every control point.
* Arc length s_m: 3D length along the curve from f = 0, in real metres. `length_m` is the full lap.
  Integrate each segment with 64 equal parameter steps (chord sum).
* Tangent: unit vector of point(f + d) − point(f − d) with d = 0.05 m of lap
  (d_f = 0.05 / polyline length in real metres).
* Right (of travel): normalize(tangent × (0, 0, 1)), using the horizontal part of the tangent.
* Half-widths: `circuit.widths[i] = [left, right]` in units; linear between point i and i+1 by u;
  converted to REAL metres with coords.real_metres_per_unit(). Baku's bundle widths are the uniform
  default (not measured). A narrower section may only be added to WIDTH_OVERRIDES below with a
  cited source recorded in reel-studio/blender/AUDIT.md.
"""

from __future__ import annotations

from bisect import bisect_right
import json
import math
from typing import NamedTuple

from . import coords, paths

#: (f_start, f_end, half_left_m, half_right_m, source) — real metres; empty unless a cited source exists
WIDTH_OVERRIDES: list[tuple[float, float, float, float, str]] = []

Vec3 = tuple[float, float, float]


class Frame(NamedTuple):
    f: float
    s_m: float
    pos: Vec3
    tangent: Vec3
    right: Vec3
    half_left_m: float
    half_right_m: float


def _dist3(a: Vec3, b: Vec3) -> float:
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)


def _catmull_rom_eval(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, u: float) -> Vec3:
    d01 = max(1e-9, _dist3(p0, p1))
    d12 = max(1e-9, _dist3(p1, p2))
    d23 = max(1e-9, _dist3(p2, p3))

    t0 = 0.0
    t1 = t0 + math.sqrt(d01)
    t2 = t1 + math.sqrt(d12)
    t3 = t2 + math.sqrt(d23)
    t = t1 + u * (t2 - t1)

    def lerp(a: Vec3, b: Vec3, ta: float, tb: float) -> Vec3:
        w = (t - ta) / (tb - ta)
        return (a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w)

    a1 = lerp(p0, p1, t0, t1)
    a2 = lerp(p1, p2, t1, t2)
    a3 = lerp(p2, p3, t2, t3)
    b1 = lerp(a1, a2, t0, t2)
    b2 = lerp(a2, a3, t1, t3)
    return lerp(b1, b2, t1, t2)


class CentreLine:
    """Load once with `CentreLine.from_bundle()`; all queries are pure and deterministic."""

    n_points: int
    #: horizontal polyline length in units (defines lap fraction)
    polyline_length_units: float
    #: 3D curve length in real metres
    length_m: float

    def __init__(
        self,
        pts: list[Vec3],
        widths_m: list[tuple[float, float]],
        cum_f: list[float],
        poly_len_units: float,
        seg_s_tables: list[list[float]],
        cum_s_m: list[float],
    ) -> None:
        self._pts = pts
        self._widths_m = widths_m
        self._cum_f = cum_f
        self.n_points = len(pts)
        self.polyline_length_units = poly_len_units
        self._seg_s_tables = seg_s_tables
        self._cum_s_m = cum_s_m
        self.length_m = cum_s_m[-1]

    @classmethod
    def from_bundle(cls, bundle_path=paths.BUNDLE) -> "CentreLine":
        """Read `circuit.points` and `circuit.widths` from the bundle and precompute the arc-length tables."""
        with open(bundle_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        raw_pts = data["circuit"]["points"]
        raw_widths = data["circuit"]["widths"]
        k = coords.real_metres_per_unit()

        pts: list[Vec3] = [coords.units_to_blender(p[0], p[1], p[2]) for p in raw_pts]
        widths_m: list[tuple[float, float]] = [(w[0] * k, w[1] * k) for w in raw_widths]
        n = len(pts)

        cum_units = [0.0]
        for i in range(n):
            p0 = raw_pts[i]
            p1 = raw_pts[(i + 1) % n]
            seg_u = math.hypot(p1[0] - p0[0], p1[2] - p0[2])
            cum_units.append(cum_units[-1] + seg_u)

        poly_len_units = cum_units[-1]
        cum_f = [c / poly_len_units for c in cum_units]

        seg_s_tables: list[list[float]] = []
        cum_s_m = [0.0]
        steps = 64
        for i in range(n):
            p0 = pts[(i - 1) % n]
            p1 = pts[i]
            p2 = pts[(i + 1) % n]
            p3 = pts[(i + 2) % n]
            table = [0.0]
            prev = p1
            for s in range(1, steps + 1):
                cur = _catmull_rom_eval(p0, p1, p2, p3, s / steps)
                table.append(table[-1] + _dist3(prev, cur))
                prev = cur
            seg_s_tables.append(table)
            cum_s_m.append(cum_s_m[-1] + table[-1])

        return cls(pts, widths_m, cum_f, poly_len_units, seg_s_tables, cum_s_m)

    def f_of_vertex(self, i: int) -> float:
        """Lap fraction of control point i (cumulative horizontal polyline length / total)."""
        return self._cum_f[i % self.n_points]

    def _locate(self, f: float) -> tuple[int, float]:
        f = f % 1.0
        idx = bisect_right(self._cum_f, f) - 1
        if idx < 0:
            idx = 0
        elif idx >= self.n_points:
            idx = self.n_points - 1
        f0 = self._cum_f[idx]
        f1 = self._cum_f[idx + 1]
        u = (f - f0) / (f1 - f0) if f1 > f0 else 0.0
        return idx, max(0.0, min(1.0, u))

    def _eval_pos(self, f: float) -> tuple[Vec3, int, float]:
        i, u = self._locate(f)
        n = self.n_points
        pos = _catmull_rom_eval(
            self._pts[(i - 1) % n],
            self._pts[i],
            self._pts[(i + 1) % n],
            self._pts[(i + 2) % n],
            u,
        )
        return pos, i, u

    def frame(self, f: float) -> Frame:
        """Everything about the centre line at lap fraction f (wrapped into [0, 1))."""
        f = f % 1.0
        pos, i, u = self._eval_pos(f)

        # Arc length s_m
        table = self._seg_s_tables[i]
        steps = len(table) - 1
        fu = u * steps
        k0 = min(steps - 1, int(fu))
        frac = fu - k0
        s_m = self._cum_s_m[i] + table[k0] + (table[k0 + 1] - table[k0]) * frac

        # Tangent
        poly_len_m = self.polyline_length_units * coords.real_metres_per_unit()
        d_f = 0.05 / poly_len_m
        p_plus, _, _ = self._eval_pos((f + d_f) % 1.0)
        p_minus, _, _ = self._eval_pos((f - d_f) % 1.0)
        dx = p_plus[0] - p_minus[0]
        dy = p_plus[1] - p_minus[1]
        dz = p_plus[2] - p_minus[2]
        t_len = math.sqrt(dx * dx + dy * dy + dz * dz) or 1.0
        tangent = (dx / t_len, dy / t_len, dz / t_len)

        # Right of travel: normalize(tangent x (0, 0, 1)) using horizontal part
        h_len = math.hypot(tangent[0], tangent[1]) or 1.0
        hx, hy = tangent[0] / h_len, tangent[1] / h_len
        right = (hy, -hx, 0.0)

        wl0, wr0 = self._widths_m[i]
        wl1, wr1 = self._widths_m[(i + 1) % self.n_points]
        half_left_m = wl0 + (wl1 - wl0) * u
        half_right_m = wr0 + (wr1 - wr0) * u

        return Frame(
            f=f,
            s_m=s_m,
            pos=pos,
            tangent=tangent,
            right=right,
            half_left_m=half_left_m,
            half_right_m=half_right_m,
        )

    def point(self, f: float, lateral_m: float = 0.0, up_m: float = 0.0) -> Vec3:
        """frame(f).pos + right · lateral_m (+ = right of travel) + (0, 0, up_m)."""
        fr = self.frame(f)
        return (
            fr.pos[0] + fr.right[0] * lateral_m,
            fr.pos[1] + fr.right[1] * lateral_m,
            fr.pos[2] + up_m,
        )

    def f_at_s(self, s_m: float) -> float:
        """Inverse of Frame.s_m: lap fraction at curve arc length s_m (wraps modulo length_m)."""
        s = s_m % self.length_m
        i = bisect_right(self._cum_s_m, s) - 1
        if i < 0:
            i = 0
        elif i >= self.n_points:
            i = self.n_points - 1
        local_s = s - self._cum_s_m[i]
        table = self._seg_s_tables[i]
        steps = len(table) - 1
        k = bisect_right(table, local_s) - 1
        k = max(0, min(steps - 1, k))
        s0, s1 = table[k], table[k + 1]
        frac = (local_s - s0) / (s1 - s0) if s1 > s0 else 0.0
        u = (k + frac) / steps
        f0 = self._cum_f[i]
        f1 = self._cum_f[i + 1]
        return (f0 + (f1 - f0) * u) % 1.0

    def frames(self, step_m: float = 0.5, f0: float = 0.0, f1: float = 1.0) -> list[Frame]:
        """Frames from f0 to f1 (forwards; wraps through 1 -> 0 when f1 < f0), both ends included,
        equally spaced in arc length: n = ceil(span_m / step_m) intervals of span_m / n."""
        s0 = self.frame(f0 % 1.0).s_m
        s1 = self.length_m if f1 == 1.0 and f0 < 1.0 else self.frame(f1 % 1.0).s_m
        span_m = s1 - s0
        if span_m <= 0.0:
            span_m += self.length_m
        n = max(1, math.ceil(span_m / step_m))
        ds = span_m / n
        out: list[Frame] = []
        for idx in range(n + 1):
            if idx == 0:
                out.append(self.frame(f0 % 1.0))
            elif idx == n:
                out.append(self.frame(f1 % 1.0))
            else:
                out.append(self.frame(self.f_at_s(s0 + idx * ds)))
        return out
