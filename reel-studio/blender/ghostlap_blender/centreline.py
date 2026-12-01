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

from typing import NamedTuple

from . import paths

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


class CentreLine:
    """Load once with `CentreLine.from_bundle()`; all queries are pure and deterministic."""

    n_points: int
    #: horizontal polyline length in units (defines lap fraction)
    polyline_length_units: float
    #: 3D curve length in real metres
    length_m: float

    @classmethod
    def from_bundle(cls, bundle_path=paths.BUNDLE) -> "CentreLine":
        """Read `circuit.points` and `circuit.widths` from the bundle and precompute the arc-length tables."""
        raise NotImplementedError

    def f_of_vertex(self, i: int) -> float:
        """Lap fraction of control point i (cumulative horizontal polyline length / total)."""
        raise NotImplementedError

    def frame(self, f: float) -> Frame:
        """Everything about the centre line at lap fraction f (wrapped into [0, 1))."""
        raise NotImplementedError

    def point(self, f: float, lateral_m: float = 0.0, up_m: float = 0.0) -> Vec3:
        """frame(f).pos + right · lateral_m (+ = right of travel) + (0, 0, up_m)."""
        raise NotImplementedError

    def f_at_s(self, s_m: float) -> float:
        """Inverse of Frame.s_m: lap fraction at curve arc length s_m (wraps modulo length_m)."""
        raise NotImplementedError

    def frames(self, step_m: float = 0.5, f0: float = 0.0, f1: float = 1.0) -> list[Frame]:
        """Frames from f0 to f1 (forwards; wraps through 1 -> 0 when f1 < f0), both ends included,
        equally spaced in arc length: n = ceil(span_m / step_m) intervals of span_m / n."""
        raise NotImplementedError
