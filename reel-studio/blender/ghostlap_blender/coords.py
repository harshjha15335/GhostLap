"""GhostLap units -> Blender metres.

GhostLap (race bundle, web app): x ≈ east, y = up, z ≈ south, in "units".
Blender: X = east, Y = north, Z = up, in real metres.

Two different "metres" exist in the data. Do not mix them up:
- REAL metres: scripts/circuits/baku/baku.align.json fits the centre line to the real map at
  `scale` = 0.09666932165239255 units per metre, so 1 unit = 1 / scale ≈ 10.3445 real metres.
- BUNDLE metres: the bundle's widths (×10) and baku.pos.bin's lateral offsets were written with
  the rounded convention 1 unit = 10 m (see scripts/fetch_positions.py). Convert them to real
  metres with `bundle_metres_to_real` before placing anything.
"""

from __future__ import annotations

import json
from functools import lru_cache

from . import paths

#: the rounded convention used by the bundle's widths and the positions file
BUNDLE_METRES_PER_UNIT: float = 10.0


@lru_cache(maxsize=1)
def real_metres_per_unit() -> float:
    """1 / `scale` from paths.ALIGN, read from the file (not hard-coded), cached after the first call."""
    with open(paths.ALIGN, "r", encoding="utf-8") as f:
        data = json.load(f)
    return 1.0 / float(data["scale"])


def units_to_blender(x: float, y: float, z: float) -> tuple[float, float, float]:
    """GhostLap (x, y, z) units -> Blender (X, Y, Z) real metres: (x·k, −z·k, y·k), k = real_metres_per_unit()."""
    k = real_metres_per_unit()
    return (x * k, -z * k, y * k)


def bundle_metres_to_real(m: float) -> float:
    """A length in bundle metres (1 unit = 10 m) -> real metres: m · real_metres_per_unit() / 10."""
    return m * real_metres_per_unit() / BUNDLE_METRES_PER_UNIT
