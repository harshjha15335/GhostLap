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
from ghostlap_blender import assets, layout, paths
from ghostlap_blender.centreline import CentreLine


def _load_img(rel_path: str, colorspace: str = "sRGB"):
    import bpy

    img = bpy.data.images.load(str(paths.ASSETS_DIR / rel_path), check_existing=True)
    img.colorspace_settings.name = colorspace
    return img


def _make_asphalt_material():
    import bpy

    mat = bpy.data.materials.new("Asphalt")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    diff_a = nt.nodes.new("ShaderNodeTexImage")
    diff_a.image = _load_img("asphalt/asphalt_02_diff_4k.jpg", "sRGB")
    diff_w = nt.nodes.new("ShaderNodeTexImage")
    diff_w.image = _load_img("asphalt_worn/asphalt_04_diff_4k.jpg", "sRGB")
    rough_a = nt.nodes.new("ShaderNodeTexImage")
    rough_a.image = _load_img("asphalt/asphalt_02_rough_4k.jpg", "Non-Color")
    norm_a = nt.nodes.new("ShaderNodeTexImage")
    norm_a.image = _load_img("asphalt/asphalt_02_nor_gl_4k.jpg", "Non-Color")

    for n in (diff_a, diff_w, rough_a, norm_a):
        nt.links.new(tex_coord.outputs["UV"], n.inputs["Vector"])

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["Factor"].default_value = 0.35
    nt.links.new(diff_a.outputs["Color"], mix_col.inputs["A"])
    nt.links.new(diff_w.outputs["Color"], mix_col.inputs["B"])
    nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])
    nt.links.new(rough_a.outputs["Color"], bsdf.inputs["Roughness"])

    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(norm_a.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _make_simple_pbr(name: str, diff_rel: str, rough_rel: str | None = None, norm_rel: str | None = None):
    import bpy

    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    tc = nt.nodes.new("ShaderNodeTexCoord")

    d = nt.nodes.new("ShaderNodeTexImage")
    d.image = _load_img(diff_rel, "sRGB")
    nt.links.new(tc.outputs["UV"], d.inputs["Vector"])
    nt.links.new(d.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_rel:
        r = nt.nodes.new("ShaderNodeTexImage")
        r.image = _load_img(rough_rel, "Non-Color")
        nt.links.new(tc.outputs["UV"], r.inputs["Vector"])
        nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    if norm_rel:
        nm = nt.nodes.new("ShaderNodeTexImage")
        nm.image = _load_img(norm_rel, "Non-Color")
        nt.links.new(tc.outputs["UV"], nm.inputs["Vector"])
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(nm.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _make_fence_material():
    import bpy

    mat = bpy.data.materials.new("FenceMesh")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = _load_img("concrete_barrier/concrete_floor_02_rough_4k.jpg", "Non-Color")
    bsdf.inputs["Metallic"].default_value = 0.85
    bsdf.inputs["Roughness"].default_value = 0.35
    bsdf.inputs["Alpha"].default_value = 0.45
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def _build_ribbon(name: str, frames, n: int, lat_fn, z_off: float, uv_scale: float, mat, collection):
    import bpy
    import bmesh
    from mathutils import Vector

    bm = bmesh.new()
    vl, vr = [], []
    for fr in frames[:n]:
        p = Vector(fr.pos)
        r = Vector(fr.right)
        l_off, r_off = lat_fn(fr)
        vl.append(bm.verts.new(p + r * l_off + Vector((0, 0, z_off))))
        vr.append(bm.verts.new(p + r * r_off + Vector((0, 0, z_off))))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for i in range(n):
        j = (i + 1) % n
        f0, f1 = frames[i], frames[i + 1]
        l0, r0 = lat_fn(f0)
        l1, r1 = lat_fn(f1)
        face = bm.faces.new((vl[i], vr[i], vr[j], vl[j]))
        u0, u1 = f0.s_m / uv_scale, f1.s_m / uv_scale
        for loop, uv in zip(face.loops, [(u0, 0.0), (u0, (r0 - l0) / uv_scale), (u1, (r1 - l1) / uv_scale), (u1, 0.0)]):
            loop[uv_layer].uv = uv
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    collection.objects.link(obj)
    return obj


def _build_wall(name: str, frames, n: int, side_sign: float, mat, collection):
    import bpy
    import bmesh
    from mathutils import Vector

    bm = bmesh.new()
    v_bi, v_ti, v_to, v_bo = [], [], [], []
    for fr in frames[:n]:
        p = Vector(fr.pos)
        r = Vector(fr.right)
        half = fr.half_right_m if side_sign > 0 else fr.half_left_m
        inner = side_sign * (half + layout.WALL_GAP_M)
        outer = side_sign * (half + layout.WALL_GAP_M + layout.WALL_THICKNESS_M)
        z_bot = -0.15
        z_top = layout.WALL_HEIGHT_M
        v_bi.append(bm.verts.new(p + r * inner + Vector((0, 0, z_bot))))
        v_ti.append(bm.verts.new(p + r * inner + Vector((0, 0, z_top))))
        v_to.append(bm.verts.new(p + r * outer + Vector((0, 0, z_top))))
        v_bo.append(bm.verts.new(p + r * outer + Vector((0, 0, z_bot))))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((v_bi[i], v_bi[j], v_ti[j], v_ti[i]))
        bm.faces.new((v_ti[i], v_ti[j], v_to[j], v_to[i]))
        bm.faces.new((v_to[i], v_to[j], v_bo[j], v_bo[i]))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    collection.objects.link(obj)
    return obj


def _build_fence(name: str, frames, n: int, side_sign: float, mat, collection):
    import bpy
    import bmesh
    from mathutils import Vector

    bm = bmesh.new()
    vb, vt = [], []
    for fr in frames[:n]:
        p = Vector(fr.pos)
        r = Vector(fr.right)
        half = fr.half_right_m if side_sign > 0 else fr.half_left_m
        off = side_sign * (half + layout.WALL_GAP_M + layout.FENCE_SETBACK_M)
        vb.append(bm.verts.new(p + r * off + Vector((0, 0, layout.WALL_HEIGHT_M))))
        vt.append(bm.verts.new(p + r * off + Vector((0, 0, layout.FENCE_TOP_M))))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    collection.objects.link(obj)
    return obj


def _build_posts(name: str, centre: CentreLine, side_sign: float, collection):
    import bpy
    import bmesh
    from mathutils import Vector

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    post_h = layout.FENCE_TOP_M - layout.WALL_HEIGHT_M
    parent = bpy.data.objects.new(name, None)
    collection.objects.link(parent)

    s = 0.0
    idx = 0
    while s < centre.length_m:
        fr = centre.frame(centre.f_at_s(s))
        half = fr.half_right_m if side_sign > 0 else fr.half_left_m
        off = side_sign * (half + layout.WALL_GAP_M + layout.FENCE_SETBACK_M)
        p = Vector(fr.pos) + Vector(fr.right) * off + Vector((0, 0, layout.WALL_HEIGHT_M + post_h / 2))
        inst = bpy.data.objects.new(f"{name}.{idx}", mesh)
        inst.location = p
        inst.scale = (0.08, 0.08, post_h)
        inst.parent = parent
        collection.objects.link(inst)
        s += layout.FENCE_POST_SPACING_M
        idx += 1
    return parent


def build_track(centre: CentreLine, collection) -> dict:
    """Create every Track.* object in `collection`; return {name: object}."""
    frames = centre.frames(layout.TRACK_STEP_M)
    n = len(frames) - 1

    mat_asphalt = _make_asphalt_material()
    mat_paint = _make_simple_pbr("RoadPaint", "road_paint/painted_concrete_diff_2k.jpg", "road_paint/painted_concrete_rough_2k.jpg")
    mat_concrete = _make_simple_pbr("Concrete", "concrete_barrier/concrete_floor_02_diff_4k.jpg", "concrete_barrier/concrete_floor_02_rough_4k.jpg", "concrete_barrier/concrete_floor_02_nor_gl_4k.jpg")
    mat_fence = _make_fence_material()

    objs = {}
    objs["Track.Asphalt"] = _build_ribbon("Track.Asphalt", frames, n, lambda fr: (-fr.half_left_m, fr.half_right_m), 0.0, layout.ASPHALT_TILE_M, mat_asphalt, collection)
    objs["Track.LineL"] = _build_ribbon("Track.LineL", frames, n, lambda fr: (-fr.half_left_m + layout.EDGE_LINE_INSET_M, -fr.half_left_m + layout.EDGE_LINE_INSET_M + layout.EDGE_LINE_WIDTH_M), layout.PAINT_LIFT_M, 1.0, mat_paint, collection)
    objs["Track.LineR"] = _build_ribbon("Track.LineR", frames, n, lambda fr: (fr.half_right_m - layout.EDGE_LINE_INSET_M - layout.EDGE_LINE_WIDTH_M, fr.half_right_m - layout.EDGE_LINE_INSET_M), layout.PAINT_LIFT_M, 1.0, mat_paint, collection)
    objs["Track.WallL"] = _build_wall("Track.WallL", frames, n, -1.0, mat_concrete, collection)
    objs["Track.WallR"] = _build_wall("Track.WallR", frames, n, 1.0, mat_concrete, collection)
    objs["Track.FenceL"] = _build_fence("Track.FenceL", frames, n, -1.0, mat_fence, collection)
    objs["Track.FenceR"] = _build_fence("Track.FenceR", frames, n, 1.0, mat_fence, collection)
    objs["Track.FencePostsL"] = _build_posts("Track.FencePostsL", centre, -1.0, collection)
    objs["Track.FencePostsR"] = _build_posts("Track.FencePostsR", centre, 1.0, collection)

    # Dashed lane line & Marsh banner gantry on main straight (from trackside.json / onboard_v100.jpg)
    import bpy
    from mathutils import Vector

    s_cur = centre.frame(0.85).s_m
    s_end = centre.frame(0.99).s_m
    dash_idx = 0
    while s_cur < s_end:
        fr0 = centre.frame(centre.f_at_s(s_cur))
        fr1 = centre.frame(centre.f_at_s(min(s_end, s_cur + 2.5)))
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=((Vector(fr0.pos) + Vector(fr1.pos)) * 0.5 + Vector((0, 0, layout.PAINT_LIFT_M))))
        d_obj = bpy.context.active_object
        d_obj.name = f"Track.Paint.Dash.{dash_idx}"
        d_obj.scale = (0.14, 2.5, 1.0)
        d_obj.data.materials.append(mat_paint)
        s_cur += 7.5
        dash_idx += 1

    gf = centre.frame(0.956)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=Vector(gf.pos) + Vector((0, 0, 5.2)))
    g_obj = bpy.context.active_object
    g_obj.name = "Track.Paint.Gantry"
    g_obj.scale = (gf.half_left_m + gf.half_right_m + 2.0, 0.8, 1.2)
    g_obj.data.materials.append(mat_paint)

    return objs
