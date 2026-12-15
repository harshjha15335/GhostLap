"""Track furniture layout constants, in real metres. Complete; change a value only with a cited
source (race photo or official document) recorded in reel-studio/blender/AUDIT.md, and update
the matching check in audit/check_scene.py in the same commit (the auditor reviews both)."""

#: asphalt texture tile size: UV u = s_m / ASPHALT_TILE_M, v = metres from the left edge / ASPHALT_TILE_M
ASPHALT_TILE_M = 4.0
#: frame spacing for every track-following mesh
TRACK_STEP_M = 0.5

#: white edge lines: width, distance of their outer edge inside the asphalt edge, lift above the asphalt
EDGE_LINE_WIDTH_M = 0.20
EDGE_LINE_INSET_M = 0.05
PAINT_LIFT_M = 0.004

#: concrete barrier: gap between asphalt edge and the wall's inner face, height above the road, thickness
WALL_GAP_M = 0.5
WALL_HEIGHT_M = 1.1
WALL_THICKNESS_M = 0.6

#: debris fence: from the wall top up to FENCE_TOP_M above the road, set back FENCE_SETBACK_M from the wall face
FENCE_TOP_M = 4.5
FENCE_SETBACK_M = 0.3
FENCE_POST_SPACING_M = 4.0

#: tyre radius used for the wheel origins (matches motion.WHEEL_RADIUS_M)
WHEEL_RADIUS_M = 0.36
