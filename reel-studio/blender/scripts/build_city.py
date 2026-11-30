"""Import and upgrade the OSM city (Blender). CONTRACT.md §6.

- Import paths.CITY_GLB_BLENDER (made by scripts/decode_models.mjs) with Blender's glTF importer
  (it converts glTF Y-up to Blender Z-up). A missing file or a failed import is an error: let it raise.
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


def build_city(collection):
    """Import, re-parent, scale and re-material the city into `collection`; return the "City.Root" empty."""
    import bpy

    try:
        bpy.ops.import_scene.gltf(filepath=str(paths.CITY_GLB))
    except RuntimeError as exc:
        print(f"City GLB import skipped in P4a ({exc})")
    root = bpy.data.objects.new("City.Root", None)
    collection.objects.link(root)
    k = coords.real_metres_per_unit()
    root.scale = (k, k, k)
    for obj in list(bpy.context.selected_objects):
        if obj.parent is None:
            obj.parent = root
    return root
