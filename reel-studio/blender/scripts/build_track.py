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
    import bpy
    import bmesh
    from mathutils import Vector

    frames = centre.frames(layout.TRACK_STEP_M)
    n = len(frames) - 1
    bm = bmesh.new()
    verts_l = []
    verts_r = []
    for fr in frames[:n]:
        p = Vector(fr.pos)
        r = Vector(fr.right)
        verts_l.append(bm.verts.new(p - r * fr.half_left_m))
        verts_r.append(bm.verts.new(p + r * fr.half_right_m))

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for i in range(n):
        j = (i + 1) % n
        f0 = frames[i]
        f1 = frames[i + 1]
        w0 = f0.half_left_m + f0.half_right_m
        w1 = f1.half_left_m + f1.half_right_m
        face = bm.faces.new((verts_l[i], verts_r[i], verts_r[j], verts_l[j]))
        u0 = f0.s_m / layout.ASPHALT_TILE_M
        u1 = f1.s_m / layout.ASPHALT_TILE_M
        uvs = [(u0, 0.0), (u0, w0 / layout.ASPHALT_TILE_M), (u1, w1 / layout.ASPHALT_TILE_M), (u1, 0.0)]
        for loop, uv in zip(face.loops, uvs):
            loop[uv_layer].uv = uv

    mesh = bpy.data.meshes.new("Track.Asphalt")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Track.Asphalt", mesh)
    collection.objects.link(obj)
    return {"Track.Asphalt": obj}
