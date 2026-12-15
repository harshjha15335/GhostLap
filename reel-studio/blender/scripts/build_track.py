"""Build the track from the data (Blender). CONTRACT.md §5.

Every mesh follows CentreLine.frames(layout.TRACK_STEP_M) over the full lap (closed, no seam gap),
lateral offsets measured along Frame.right from Frame.pos, heights from the curve (real elevation).

Objects (exact names; check_scene.py looks for them):
- "Track.Asphalt": lateral −half_left_m .. +half_right_m exactly; all faces point up; UV map "UVMap"
  with u = s_m / ASPHALT_TILE_M, v = metres from the left edge / ASPHALT_TILE_M.
  Material "Asphalt": image textures from assets categories "asphalt" and "asphalt_worn"
  (base colour, roughness, normal), mixed by a racing-line mask; never a flat colour.
- "Track.LineL", "Track.LineR": white edge lines EDGE_LINE_WIDTH_M wide, outer edge
  EDGE_LINE_INSET_M inside the asphalt edge, PAINT_LIFT_M above it; material "RoadPaint" (asset "road_paint").
- "Track.WallL", "Track.WallR": concrete barriers, inner face at ±(half + WALL_GAP_M),
  WALL_HEIGHT_M high, WALL_THICKNESS_M thick, base below the road surface (no gap);
  material "Concrete" (asset "concrete_barrier"), UV u along the track in metres.
- "Track.FenceL", "Track.FenceR": debris fence mesh from the wall top to FENCE_TOP_M,
  FENCE_SETBACK_M behind the wall's inner face; alpha-mesh material "FenceMesh" that casts shadows.
- "Track.FencePostsL", "Track.FencePostsR": one post every FENCE_POST_SPACING_M (instanced).
- Kerbs, painted areas, grid boxes, start line: from data/trackside.json only (each entry carries its
  source), objects named "Track.Kerb.<n>", "Track.Paint.<n>".
"""

import _bootstrap  # noqa: F401  (sys.path)
from ghostlap_blender import layout  # noqa: F401
from ghostlap_blender.centreline import CentreLine


def build_track(centre: CentreLine, collection) -> dict:
    """Create every Track.* object in `collection`; return {name: object}."""
    raise NotImplementedError
