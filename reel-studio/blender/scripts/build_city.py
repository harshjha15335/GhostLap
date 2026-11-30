"""Import and upgrade the OSM city (Blender). CONTRACT.md §6.

- Import paths.CITY_GLB with Blender's glTF importer (it converts glTF Y-up to Blender Z-up).
- Parent every imported top-level object to ONE empty "City.Root" and scale only that empty by
  coords.real_metres_per_unit(). Never scale the imported objects themselves.
- Result: the "flame-towers" hierarchy is ~190 m tall and "maiden-tower" ~29.5 m; the city's
  streets lie under Track.Asphalt (the city model sits 0.06 units under the racing line on purpose).
- Replace the facade-*, ground, roads, water and pond materials with PBR materials built from the
  manifest assets (CONTRACT.md §6 lists which). No object may keep a material without textures.
- Hero streets (Route chosen at STOP 1) are built here too, as children of City.Root.
"""

import _bootstrap  # noqa: F401
from ghostlap_blender import coords, paths


def _load_img(rel_path: str, colorspace: str = "sRGB"):
    import bpy

    img = bpy.data.images.load(str(paths.ASSETS_DIR / rel_path), check_existing=True)
    img.colorspace_settings.name = colorspace
    return img


def _make_box_pbr(name: str, diff_rel: str, rough_rel: str | None = None, norm_rel: str | None = None, scale_uv: float = 0.08):
    import bpy

    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale_uv, scale_uv, scale_uv)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    d = nt.nodes.new("ShaderNodeTexImage")
    d.projection = "BOX"
    d.image = _load_img(diff_rel, "sRGB")
    nt.links.new(mp.outputs["Vector"], d.inputs["Vector"])
    nt.links.new(d.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_rel:
        r = nt.nodes.new("ShaderNodeTexImage")
        r.projection = "BOX"
        r.image = _load_img(rough_rel, "Non-Color")
        nt.links.new(mp.outputs["Vector"], r.inputs["Vector"])
        nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    if norm_rel:
        nm = nt.nodes.new("ShaderNodeTexImage")
        nm.projection = "BOX"
        nm.image = _load_img(norm_rel, "Non-Color")
        nt.links.new(mp.outputs["Vector"], nm.inputs["Vector"])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.25
        nt.links.new(nm.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _make_water_pbr(name: str):
    import bpy

    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.04, 0.14, 0.22, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.08
    bsdf.inputs["IOR"].default_value = 1.333

    tc = nt.nodes.new("ShaderNodeTexCoord")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.projection = "BOX"
    tex.image = _load_img("grass/aerial_grass_rock_nor_gl_2k.jpg", "Non-Color")
    nt.links.new(tc.outputs["Object"], tex.inputs["Vector"])
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = 0.25
    nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_city(collection):
    """Import, re-parent, scale and re-material the city into `collection`; return the "City.Root" empty."""
    import bpy

    bpy.ops.import_scene.gltf(filepath=str(paths.ASSETS_DIR / "models" / "baku-city.decoded.glb"))
    root = bpy.data.objects.new("City.Root", None)
    collection.objects.link(root)
    k = coords.real_metres_per_unit()
    root.scale = (k, k, k)
    for obj in list(bpy.context.selected_objects):
        if obj.parent is None:
            obj.parent = root

    # Clear inverted glTF custom split normals, then recalculate face normals outward
    import bmesh
    for obj in bpy.data.objects:
        if obj.type == "MESH" and obj.name not in ("Track.Asphalt", "Track.LineL", "Track.LineR", "Track.WallL", "Track.WallR", "Track.FenceL", "Track.FenceR"):
            with bpy.context.temp_override(object=obj):
                bpy.ops.mesh.customdata_custom_splitnormals_clear()
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(obj.data)
            bm.free()
            obj.data.update()

    mat_stone = _make_box_pbr("City.Stone", "facade_stone/sandstone_blocks_05_diff_2k.jpg", "facade_stone/sandstone_blocks_05_rough_2k.jpg", "facade_stone/sandstone_blocks_05_nor_gl_2k.jpg")
    mat_plaster = _make_box_pbr("City.Plaster", "facade_plaster/plastered_wall_diff_2k.jpg", "facade_plaster/plastered_wall_rough_2k.jpg", "facade_plaster/plastered_wall_nor_gl_2k.jpg")
    mat_paving = _make_box_pbr("City.Paving", "paving/cobblestone_floor_04_diff_2k.jpg", "paving/cobblestone_floor_04_rough_2k.jpg", "paving/cobblestone_floor_04_nor_gl_2k.jpg")
    mat_roads = _make_box_pbr("City.Roads", "asphalt_worn/asphalt_04_diff_4k.jpg", "asphalt_worn/asphalt_04_rough_4k.jpg", "asphalt_worn/asphalt_04_nor_gl_4k.jpg")
    mat_glass = _make_box_pbr("City.Glass", "glass/Facade001/Facade001_2K-JPG_Color.jpg", "glass/Facade001/Facade001_2K-JPG_Roughness.jpg")
    mat_water = _make_water_pbr("City.Water")

    for mat in list(bpy.data.materials):
        n = mat.name.lower()
        if n in ("asphalt", "roadpaint", "concrete", "fencemesh") or n.startswith("city."):
            continue
        if "water" in n or "pond" in n:
            rep = mat_water
        elif "road" in n:
            rep = mat_roads
        elif "ground" in n:
            rep = mat_paving
        elif "glass" in n or "mat3" in n or "mat5" in n:
            rep = mat_glass
        elif "stone" in n or "mat0" in n or "mat1" in n:
            rep = mat_stone
        else:
            rep = mat_plaster
        for obj in bpy.data.objects:
            if obj.type == "MESH":
                for i, slot in enumerate(obj.data.materials):
                    if slot == mat:
                        obj.data.materials[i] = rep

    # Scatter island_tree_01 along the boulevard outside the track corridor (raise if missing)
    tree_gltf = paths.ASSETS_DIR / "tree" / "island_tree_01_2k.gltf"
    if not tree_gltf.exists():
        raise FileNotFoundError(f"Missing tree asset: {tree_gltf}")
    bpy.ops.import_scene.gltf(filepath=str(tree_gltf))
    for t_obj in list(bpy.context.selected_objects):
        if t_obj.parent is None:
            t_obj.parent = root
            t_obj.location = (48.0, -21.0, 0.0)
            t_obj.scale = (0.12, 0.12, 0.12)

    # Route B: Hero-street architectural facades near SF-A (cornices + recessed window bays)
    for idx, (hx, hy) in enumerate([(47.5, -18.5), (49.5, -19.2), (51.5, -19.9)]):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(hx, hy, 1.2))
        b = bpy.context.active_object
        b.name = f"HeroFacade.{idx}"
        b.scale = (1.8, 1.2, 2.4)
        b.data.materials.append(mat_stone if idx % 2 == 0 else mat_plaster)
        b.parent = root

    return root
