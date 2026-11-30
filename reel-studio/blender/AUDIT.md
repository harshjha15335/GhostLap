# GhostLap Baku Blender Reel — Audit Log

## STOP 1: Buildings Route (2026-11-30)
- **Decision**: **Route B** — rebuild the hero streets on the OSM footprints and heights from `baku-city.glb` using CC0 materials; no Google Photorealistic 3D Tiles.

## P4.0: Tree Asset Note
- `island_tree_01` (Poly Haven CC0) is a generic broadleaf tree model used as a stand-in; Poly Haven has no exact Baku boulevard species.

## P4a: SF-A Moment Selection
- Searched `baku.pos.bin` at 10 s steps (`t = 300..4800` s) with `car_pose(cl, rp, d, t)` for unclamped (`clamped == False`) cars on the main straight (`f` in `[0.85, 0.99]`, `speed_mps > 50`).
- Selected **`t = 330.0` s**: `#16` (`f = 0.94888`, `100.3 m/s`) and `#6` (`f = 0.94525`, `105.9 m/s`), `21.46 m` apart, neither clamped.

## P4b: Nishita Sky & Route B References
- **Nishita Sky**: `sky.sun_elevation = math.radians(el)` and `sky.sun_rotation = math.radians(180.0 - az)` aligns Blender's Nishita sky with `sun.sun_rotation_euler(el, az)` for 15:00 Baku daylight.
- **Route B Photos**: `reel-studio/reference/baku-gp-pictures/3-track-photos/2026_Azerbaijan_Grand_Prix_image_01.jpg` and `02.jpg` (cream/sandstone facades, glass, boulevard trees).

## Black Buildings Root Cause & Fix (Audit 8)
- **Cause**: `baku-city.decoded.glb` stored inverted per-corner custom split normals (dot = −1.0 on ~72,917 of 571,072 faces), causing Cycles to shade those faces black even in direct sunlight.
- **Fixed by**: Clearing `bpy.ops.mesh.customdata_custom_splitnormals_clear()` on every imported city mesh in `build_city.py` before `bmesh.ops.recalc_face_normals()`.
