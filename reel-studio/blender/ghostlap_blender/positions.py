"""Real car positions from baku.pos.bin (written by scripts/fetch_positions.py).

File format: for each driver in bundle `positions.drivers` order, `positions.count` records of
4 bytes, little-endian: uint16 lap fraction (0..65535 = 0..1), uint8 flags (1 = no data),
int8 lateral (× 0.25 = BUNDLE metres, + = right of travel). Record k is race time t = k / hz.
The file size must equal drivers × count × 4, otherwise `load` raises ValueError.

Lateral values returned by this module are REAL metres (coords.bundle_metres_to_real).
"""

from __future__ import annotations

import json
import math
import os
import struct

from . import coords, paths


class RealPositions:
    hz: int
    count: int
    #: driver numbers in file order
    drivers: list[int]

    def __init__(self, hz: int, count: int, drivers: list[int], data: bytes) -> None:
        self.hz = hz
        self.count = count
        self.drivers = drivers
        self._data = data
        self._driver_idx = {d: i for i, d in enumerate(drivers)}

    @classmethod
    def load(cls, bundle_path=paths.BUNDLE, posbin_path=paths.POSBIN) -> "RealPositions":
        """Read hz, count, drivers from the bundle's `positions` block, then the whole file."""
        with open(bundle_path, "r", encoding="utf-8") as f:
            bundle = json.load(f)
        pos_meta = bundle["positions"]
        hz = int(pos_meta["hz"])
        count = int(pos_meta["count"])
        drivers = [int(d) for d in pos_meta["drivers"]]

        expected_size = len(drivers) * count * 4
        actual_size = os.path.getsize(posbin_path)
        if actual_size != expected_size:
            raise ValueError(f"posbin size {actual_size} != expected {expected_size}")

        with open(posbin_path, "rb") as f:
            data = f.read()
        return cls(hz, count, drivers, data)

    def raw(self, driver: int, k: int) -> tuple[float, bool, float]:
        """Record k of `driver`: (lap fraction 0..1, has_data, lateral REAL metres). KeyError for an unknown driver."""
        if driver not in self._driver_idx:
            raise KeyError(driver)
        di = self._driver_idx[driver]
        offset = (di * self.count + k) * 4
        f_u16, flags, lat_i8 = struct.unpack_from("<HBb", self._data, offset)
        has_data = (flags & 1) == 0
        f = f_u16 / 65535.0
        lat_real = coords.bundle_metres_to_real(lat_i8 * 0.25)
        return (f, has_data, lat_real)

    def sample_linear(self, driver: int, t: float) -> tuple[float, float] | None:
        """Exactly src/engine/realPositions.ts `sampleReal` (linear, lap-wrap aware), lateral in REAL metres.
        None when t < 0, k0 + 1 >= count, either record has no data, or the driver is unknown."""
        if driver not in self._driver_idx or t < 0.0:
            return None
        pos = t * self.hz
        k0 = math.floor(pos)
        if k0 + 1 >= self.count:
            return None
        w = pos - k0
        f0, ok0, lat0 = self.raw(driver, k0)
        f1, ok1, lat1 = self.raw(driver, k0 + 1)
        if not ok0 or not ok1:
            return None
        df = f1 - f0
        if df > 0.5:
            df -= 1.0
        elif df < -0.5:
            df += 1.0
        f = (f0 + df * w) % 1.0
        lat = lat0 + (lat1 - lat0) * w
        return (f, lat)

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
        if driver not in self._driver_idx or t < 0.0:
            return None
        pos = t * self.hz
        k0 = math.floor(pos)
        if k0 + 1 >= self.count:
            return None
        w = pos - k0

        f1, ok1, lat1 = self.raw(driver, k0)
        f2, ok2, lat2 = self.raw(driver, k0 + 1)
        if not ok1 or not ok2:
            return None

        if k0 - 1 >= 0:
            f0, ok0, lat0 = self.raw(driver, k0 - 1)
            if not ok0:
                f0, lat0 = f1, lat1
        else:
            f0, lat0 = f1, lat1

        if k0 + 2 < self.count:
            f3, ok3, lat3 = self.raw(driver, k0 + 2)
            if not ok3:
                f3, lat3 = f2, lat2
        else:
            f3, lat3 = f2, lat2

        def unwrap(f_val: float, ref: float) -> float:
            d = f_val - ref
            if d > 0.5:
                return f_val - 1.0
            if d < -0.5:
                return f_val + 1.0
            return f_val

        p0_f = unwrap(f0, f1)
        p1_f = f1
        p2_f = unwrap(f2, f1)
        p3_f = unwrap(f3, f1)

        def cr(p0: float, p1: float, p2: float, p3: float) -> float:
            return 0.5 * (
                2.0 * p1
                + (-p0 + p2) * w
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * (w * w)
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * (w * w * w)
            )

        f_out = cr(p0_f, p1_f, p2_f, p3_f) % 1.0
        lat_out = cr(lat0, lat1, lat2, lat3)
        return (f_out, lat_out)
