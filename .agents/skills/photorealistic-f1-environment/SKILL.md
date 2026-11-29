---
name: photorealistic-f1-environment
description: Rules for building a believable 3D F1 circuit environment in three.js (react-three-fiber / Remotion) — track surface, kerbs, barriers, fencing, run-off, buildings, water, foliage, lighting — with zero collisions, zero floating objects and real-world accuracy. Use for any reel or app scene that shows a circuit and its surroundings.
version: 1.0.0
---

# Photorealistic F1 environment

The goal is a circuit a viewer believes is real at a glance in a 1080×1920 vertical frame,
built from real data, never from guesses. Work through the sections in order and run the
checks at the end before you show anything.

## 0. Ground truth first

- **Geometry comes from data.** The circuit centre line, widths and elevation come from the race
  bundle (`circuit.points`, `circuit.widths`, `circuit.elevationRangeM`, `sectorSplits`). Never
  hand-draw a layout. If a reference map disagrees, report it; do not bend the data to the picture.
- **Surroundings come from real sources.** For Baku, `reel-studio/public/models/baku-city.glb` is
  already built from OpenStreetMap (every building on its real footprint at its real height, the
  Old City wall, Seaside Boulevard, parks, streets, trees, the Caspian) with the Flame Towers and
  Maiden Tower models at their real positions, in the same frame as the circuit points
  (`reel-studio/src/components/BakuCity.tsx` loads it; credits in
  `reel-studio/public/models/CREDITS-baku.md`). Build on it; add detail, do not replace it with
  procedural boxes.
- **Never invent real-world facts** (grandstand names, sponsors, corner names, which barrier a
  car hit). If a detail is not in the data or a cited source, leave it generic.

## 1. Collision hygiene (hard rules)

- **Track corridor:** nothing solid may stand on the asphalt, kerbs, run-off or pit lane. Compute
  the distance from every object's footprint to the centre line (and pit lane) and compare with
  the local half-width + run-off margin. Move it out, trim it, or drop it. Bridges/gantries that
  span the track must clear it by ≥ 5 m (scaled).
- **Water:** no building, tree or prop inside the sea polygon. Promenade walls stop at the shore.
- **Seating:** every building base, footing, barrier, pole, tree trunk and gantry leg sits on the
  local ground height — no hovering gap, no sinking. Sample the ground under each footprint and
  use its minimum, then extend the base down 0.3 m to hide slope gaps.
- **Overhead:** nothing may hide a car from the shot's camera (tunnels, overhangs): either
  cut it or pick a camera that sees under it.
- **Cracks:** no sky visible through the ground at any camera angle (back the ground with a
  continuous sheet if separate pieces don't meet exactly).

## 2. Track surface

- UVs: `u` along the centre line in metres / tile length, `v` across the width 0..1 — never
  world-XZ projection (that causes diagonal dashed-line artefacts).
- Albedo (`SRGBColorSpace`), roughness and bump (`NoColorSpace`) maps, ≥ 1024 px:
  dark aggregate grain at two scales; rubbered-in racing line (darker, lower roughness); braking
  marks before the heaviest stops (derive the braking zones from the data's speed or curvature, do
  not guess); white edge lines; grid boxes on the start straight; pit lane entry/exit lines.
- Kerbs: raised, bevelled, red/white (or the circuit's real colours if documented) on the
  inside of corners and corner exits, following the centre line's tangent, normal and elevation.
- Run-off: painted tarmac where it exists; on a street circuit like Baku mostly none: walls
  sit right at the edge.

## 3. Circuit hardware

- Continuous concrete barriers (~1 m) with seams and tyre scuffs; debris fencing (~3.5 m above
  the wall) with posts, cables and mesh, where spectators or buildings are close.
- Tyre/TecPro stacks only where run-off exists.
- Braking boards (300/200/100) before major stops, marshal posts with light panels (yellow /
  green / blue; yellow when the data has a caution), pit wall, garages, start/finish gantry with
  start lights.

## 4. Buildings, landmarks, ground, water, foliage

- Facades: limestone/sandstone/plaster/glass materials with window grids that read as windows
  (recessed, darker, a little reflective), cornices, ground-floor arcades where the street allows,
  roof parapets and rooftop clutter. No plain untextured boxes in any hero shot.
- Old City / castle sections: stone walls with battlements hugging the track behind the barriers.
- Ground: paving, kerb stones, park grass — not flat white. Ambient occlusion where walls meet
  the ground.
- Trees: trunks + clustered crowns (or palms where real); never a lone cone on a stick.
- Water: animated normal-map ripples, Fresnel reflection of the sky, deep blue-green body.

## 5. Light, colour, atmosphere

- Use the race's real local time and weather (`startLocal`, `weather.rain` in the bundle):
  Baku 2026 started 15:00 local, dry (air ~26 °C, track ~43 °C) — warm late-afternoon sun.
- One directional sun with shadows sized to the shot (2048² for close shots, tight frustum,
  bias ≈ −0.0004), hemisphere fill, an environment map for reflections, ACES filmic tone mapping,
  horizon haze matching the sky colour (never fog that greys out the mid-ground).

## 6. Performance (Remotion renders on CPU in CI)

- Merge static geometry by material; instance repeated props (posts, trees, boards).
- Textures ≤ 2048 px; WebP/KTX2 where the loader supports it.
- Only build what each shot sees (load per-shot subsets of the city if needed).
- Dispose geometries/materials/textures on unmount.

## 7. Checks before you present anything

Render stills from the actual shot cameras and inspect them at 100 %:
1. No object on the asphalt / kerbs / run-off; no building in the water; no floating or sunk bases.
2. No sky through the ground; no z-fighting flicker (render two consecutive frames and diff).
3. Track surface: no stretched or diagonal texture; kerbs follow the corners.
4. Every hero shot has textured, detailed surroundings — no empty voids, no flat white ground.
5. Lighting matches the race's real time of day.
Fix and re-check until all pass. Report the stills you checked.
