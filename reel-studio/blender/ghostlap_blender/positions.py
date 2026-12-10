"""Real car positions from baku.pos.bin (written by scripts/fetch_positions.py).

File format: for each driver in bundle `positions.drivers` order, `positions.count` records of
4 bytes, little-endian: uint16 lap fraction (0..65535 = 0..1), uint8 flags (1 = no data),
int8 lateral (× 0.25 = BUNDLE metres, + = right of travel). Record k is race time t = k / hz.
The file size must equal drivers × count × 4, otherwise `load` raises ValueError.

Lateral values returned by this module are REAL metres (coords.bundle_metres_to_real).
"""

from __future__ import annotations

from . import paths


class RealPositions:
    hz: int
    count: int
    #: driver numbers in file order
    drivers: list[int]

    @classmethod
    def load(cls, bundle_path=paths.BUNDLE, posbin_path=paths.POSBIN) -> "RealPositions":
        """Read hz, count, drivers from the bundle's `positions` block, then the whole file."""
        raise NotImplementedError

    def raw(self, driver: int, k: int) -> tuple[float, bool, float]:
        """Record k of `driver`: (lap fraction 0..1, has_data, lateral REAL metres). KeyError for an unknown driver."""
        raise NotImplementedError

    def sample_linear(self, driver: int, t: float) -> tuple[float, float] | None:
        """Exactly src/engine/realPositions.ts `sampleReal` (linear, lap-wrap aware), lateral in REAL metres.
        None when t < 0, k0 + 1 >= count, either record has no data, or the driver is unknown."""
        raise NotImplementedError

    def sample_smooth(self, driver: int, t: float) -> tuple[float, float] | None:
        """BAKU_REEL_PROMPT §4c.2: uniform Catmull-Rom through records k0-1, k0, k0+1, k0+2
        (k0 = floor(t·hz), w = t·hz − k0) on the UNWRAPPED lap fraction and on lateral.

        - None in the same cases as sample_linear (k0 or k0+1 missing).
        - A neighbour (k0-1 or k0+2) that is out of range or has no data is replaced by the nearer
          of k0 / k0+1 (end clamping).
        - Unwrap each neighbour's fraction by ±1 so it lies within 0.5 of record k0's.
        - Catmull-Rom: 0.5·(2P1 + (−P0+P2)w + (2P0−5P1+4P2−P3)w² + (−P0+3P1−3P2+P3)w³).
        - Returns (f wrapped into [0, 1), lateral REAL metres); at w = 0 it equals the record exactly.
        """
        raise NotImplementedError
