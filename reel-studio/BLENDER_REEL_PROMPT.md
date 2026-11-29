# MASTER BUILD SPEC — GhostLap Baku reel in Blender (photoreal 3D shots)

Paste everything below the line into Antigravity.

---

You are moving the **3D shots** of GhostLap's 2026 Azerbaijan Grand Prix reel from three.js to
**Blender (Cycles)**, so the cars, the track and the city look like real footage. Remotion
(`reel-studio/`) stays as the editor: it plays your rendered clips and adds titles, captions and
data overlays.

**The quality bar is real Baku, not "good for a game".** A still from any shot, placed next to a
real 2026 Baku race photo, must not look like a render at first glance. **Anything below that bar
is not an output.** Do not show it as finished, do not wire it into the reel, and do not call it
done. Fix it, or stop and report exactly what is missing and why (for example a missing asset or
licence). A clear blocker report is acceptable. A weak render presented as the result is not.

Work through the phases in order. Each phase ends with a check. Do not start the next phase until
the check passes. Every **STOP** point needs the user's answer before you continue.

## 0. Read first (mandatory)

1. `AGENTS.md`: project rules. Never fabricate real-world facts. Stay in your files. Ask before
   installing global tools. Never commit secrets.
2. `reel-studio/BAKU_REEL_PROMPT.md`. Its **§2 (what actually happened)**, **§3 (shot list)** and
   **§4c (car motion: hard requirements and checks)** apply here unchanged. This spec replaces its
   rendering stack (§1d) and how the environment is built (§4) and adds Blender-specific rules.
3. Skills: `.agents/skills/photorealistic-f1-environment`,
   `.agents/skills/realistic-f1-cars-and-effects`,
   `.agents/skills/reference-reel-f1-cinematography`, `.agents/skills/reel-quality-audit`.
4. Existing data and code you build on:
   - `public/data/2026/races/baku.json`: circuit centre line (`circuit.points`, 400 closed
     points), half-widths (`circuit.widths`, ×10 = metres), sector splits, events, lap times,
     `startLocal` 2026-09-26 15:00 +04:00, weather (dry, air 26.3 °C, track 43.2 °C).
   - `public/data/2026/races/baku.pos.bin`: every car's real position at 2 Hz. The format is in
     `scripts/fetch_positions.py` and a reference reader is in `src/engine/realPositions.ts`.
   - `scripts/circuits/baku/baku.align.json`: the fit between real-world metres and GhostLap units
     (`scale` = 0.09666932 units per metre, so **1 unit = 10.344 m**; x ≈ east, z ≈ south, y up;
     rotation 0.58°).
   - `reel-studio/src/styleframes/bakuTrack.ts`: working TypeScript for the centre line in
     metres, track frames, ribbons with track-aligned UVs and walls. Port this logic to Python.
   - `reel-studio/public/models/baku-city.glb`: OpenStreetMap Baku (2,131 buildings, Old City
     wall, boulevard, parks, Caspian) plus the Flame Towers and Maiden Tower (CC BY, credits in
     `CREDITS-baku.md`). Its buildings are boxes with repeating window textures. **They are not
     good enough for hero shots** (see §4).
   - `public/models/w17-high.glb`: the W17 car (CC BY 4.0, Dave Love / Tyler_Dave, see
     `public/models/CREDITS.md`). Its forward axis is +Z in glTF and its units are metres.
   - `reel-studio/reference/baku-gp-pictures/` (local only): 2026 Baku race photos and circuit maps.
     These are your ground truth for barriers, kerbs, fences, ads and colours. Use them for
     comparison only, never as textures.
5. Branch: create a new branch from `claude/pensive-dijkstra-cdwfja`. Never work on `main`.

## 1. Install and verify the toolchain

Ask the user before installing anything system-wide. Check and record versions in
`reel-studio/blender/SETUP.md`:

- **Blender**: the current LTS (4.5 LTS or newer) from blender.org. All work is scripted and
  headless: `blender -b <file.blend> -P <script.py> -- <args>`. Pin the exact version you used in
  `SETUP.md`, and have every script refuse to run on a different major.minor.
- **GPU rendering**: detect the device in a script (`bpy.context.preferences.addons["cycles"]`:
  OPTIX → CUDA → HIP → ONEAPI → METAL) and print it. **If there is no supported GPU, STOP and tell
  the user** what the reel's render time would be on CPU (measure one frame), before going further.
- **ffmpeg**: needed to encode image sequences.
- Python packages needed outside Blender go in a local venv, never globally.

Check: one test frame of the default cube renders on the GPU in Cycles, headless. Record the time.

## 2. Download the assets (scripted, licensed, recorded)

Write `reel-studio/blender/scripts/fetch_assets.py`. It must be idempotent, download into
`reel-studio/blender/assets/` (gitignored), verify each file's size and hash, and write
`reel-studio/blender/assets/CREDITS.md` (title, author, URL, licence, changes) for every asset.
Allowed licences: **CC0** or **CC BY**. Anything else needs the user's approval first.

Download at least:

| What | Source | Notes |
|---|---|---|
| Sky / lighting | Poly Haven HDRIs (CC0), 8k or 16k for close shots | A clear or lightly hazy afternoon sky. Use it for reflections, and use Blender's physical Sky Texture for the sun itself (§5). |
| Asphalt (several) | Poly Haven / ambientCG (CC0), ≥ 4k | Fine aggregate road asphalt, one cleaner and one worn, plus patches and crack-seal |
| Concrete barriers | Poly Haven / ambientCG (CC0) | Smooth cast concrete, scuffed |
| Painted lines, kerb paint | ambientCG (CC0) or procedural | Worn white paint, red/white kerb paint matched to the photos |
| Pavement, stone, plaster, sandstone, glass | Poly Haven / ambientCG (CC0) | For facades and boulevard paving. Baku's Old City is light limestone/sandstone. |
| Trees | Poly Haven models (CC0) or other CC0/CC BY tree models | Must match the species and shapes in the photos (boulevard trees, palms where real). No blob or cone trees. |
| Debris fence, posts, catch cables | Model them yourself (simple and accurate) | |
| Safety car, marshals, crowd, cockpit | Sketchfab CC BY / CC0 only (see BAKU_REEL_PROMPT §1c) | If not found under a usable licence, drop or redesign the shot. Never put boxes in their place. |

**Buildings, the hard part.** The OSM boxes fail the quality bar near the camera. Pick a route,
show the user the choice, and **STOP (approval 1)** before using it:

- **Route A: Google Photorealistic 3D Tiles** (real photogrammetry of Baku), imported with the
  Blosm add-on. Needs the user's own Google Maps Platform API key (never commit it; read it from
  an environment variable). **Before using it, read Google's Map Tiles API terms and policies, and
  quote the rules on caching, offline use, attribution and use in published video in `AUDIT.md`.**
  If the terms don't allow this use, Route A is out. Photogrammetry also looks melted up close:
  use it for mid and far distance only, never as the wall the car passes.
- **Route B: rebuild the hero streets.** Keep OSM footprints and heights. For every building within
  ~80 m of a hero camera, model the facade to match the race photos: real window rhythm, cornices,
  balconies, arcades, ground-floor shops, rooftop clutter, recessed glass with reflections, and
  weathering. Do this with Geometry Nodes or modular kits, plus CC0 materials. Far buildings can
  stay simpler.
- Usually **A for distance + B for the streets the camera sees** is best, if A's terms allow it.

The Flame Towers and Maiden Tower come from `baku-city.glb` (keep their credits).

Check: `CREDITS.md` lists every downloaded file and its licence. Nothing is downloaded from a
source with an unclear licence. Reference reels and race photos are never used as textures.

## 3. Coordinates and the track (the core of the job)

Write `reel-studio/blender/scripts/build_track.py`. It builds everything from the data. Never
hand-draw the layout.

- **Axes.** GhostLap (x east, y up, z south, units) → Blender (Z-up, metres):
  `X = x·10.344`, `Y = −z·10.344`, `Z = y·10.344`. Write one function for this and use it
  everywhere (city, track, cars, cameras). Check it: the start/finish straight must run along the
  seafront, with the Caspian to the south, and the Old City wall must sit beside the castle
  section.
- **Centre line.** A closed centripetal Catmull-Rom spline through the 400 points, resampled
  every 0.5 m (the same as `bakuTrack.ts`). Keep the real elevation.
- **Width.** From `circuit.widths` (×10 = m, left/right). Check the narrow castle section and the
  2 km flat-out run against the photos and the official map, and report any mismatch. Don't bend
  the data.
- **Asphalt.** One mesh with UVs where u = metres along the track and v = across. Never project
  UVs from the world. Layer the material in the shader: two-scale aggregate, the rubbered racing
  line (darker and smoother where the cars actually run, taken from `baku.pos.bin` lateral
  density), braking marks before the real heavy-braking zones (from the data's speed or
  curvature), patch repairs and seams, white edge lines, start grid boxes in their real places,
  pit entry and exit lines, and the start/finish line. Add micro-displacement or bump so light
  rakes across it at low sun.
- **Kerbs.** Bevelled, raised, at the corners and colours the photos show, following the track
  frame and its elevation.
- **Barriers.** Continuous concrete blocks at the track edge (Baku has almost no run-off), with
  block seams, tyre scuffs, and wraps or painted bands where the photos show them. Debris fence
  ~3.5 m above the wall where the photos show it: posts, mesh and cables as real geometry or
  alpha, and the fence must cast shadows.
- **Trackside detail from the photos:** marshal posts with light panels, braking boards,
  start/finish gantry with start lights, pit wall and garages, grandstands only where they really
  are, bridges, TecPro or tyre stacks only where run-off exists. **Advertising:** only brands the
  2026 race photos show, using logos from official media kits. Otherwise use clean generic panels.
  List every trademark used in `AUDIT.md` for the owner.
- **Collision hygiene:** nothing solid on the asphalt or kerbs. No floating or sunk bases (sample
  the ground under each footprint). No buildings in the sea. No gaps where you can see the sky
  through the ground.

Check: render 6 low-sample stills along the lap (main straight, Turn 1, castle section, seafront,
Turn 15–16, pit lane). Put each next to the race photo of the same place in
`reel-studio/blender/out/audit/track/`. **Every track pair must pass the §8 checklist before you
continue.**

## 4. City, water, foliage

Write `reel-studio/blender/scripts/build_city.py`:

- Import `baku-city.glb` with the axis conversion. Replace its facade and ground materials with
  real PBR materials. Apply the buildings route chosen in §2.
- Ground: boulevard paving, kerb stones, park grass, and street furniture where the photos show
  it (lamp posts, railings, benches). No flat untextured ground anywhere a camera sees.
- Trees: real models, instanced, scattered on the OSM tree points and parks, and kept out of the
  track corridor.
- Caspian: an ocean or water shader with ripple displacement, Fresnel reflection of the sky and
  the deep blue-green body colour from the photos.

## 5. Light, camera, render settings

- **Time of day:** Baku (40.4° N, 49.9° E), 2026-09-26 15:00 +04:00, dry. Sun elevation ≈ 36.4°,
  azimuth ≈ 228° (WSW). Recompute these in a script and print them. Use Blender's physical Sky
  Texture (or its successor in your version) with that sun angle, and the HDRI only for
  reflections if it improves them. Add a little atmospheric haze, but no grey fog over the
  mid-ground.
- **Colour management:** AgX (or Filmic), with a light, consistent grade across all shots.
- **Cycles:** GPU. Adaptive sampling. OptiX or OIDN denoising with albedo and normal passes.
  Enough samples that the denoiser doesn't smear asphalt grain or fence mesh (check at 100 %).
  Light-path caustics off.
- **Cameras:** real lens values (24–200 mm) and sensor size. Use depth of field on telephoto and
  macro shots. Turn on **true motion blur** (shutter ~180° at 30 fps). Moving cameras need slight
  shake: trackside cams vibrate as cars pass, chase cams bob.
- Every shot camera moves (cinematography skill), and cuts happen on motion.

## 6. Cars and motion (real data only)

Write `reel-studio/blender/scripts/race_motion.py`:

- Implement BAKU_REEL_PROMPT §4c exactly: race clock, Catmull-Rom interpolation of the real
  positions, placement on the track with the lateral scaling, heading from each car's own motion,
  wheel spin ω = v/r, steering from curvature, pitch and roll from acceleration, the fallbacks
  (grid, pit lane, safety car, retirements, gaps), and no overlaps. Write the result as keyframes
  on each car's rig.
- **All §4c checks must pass** (200 random frames: wheels on asphalt or kerb, no overlaps, heading
  within 20°; overtakes and retirements in the right places). Render a top-down debug animation of
  3 laps (all 22 cars, coloured dots and driver codes). Watch it end to end before any car shot.
- **Cars:** W17 for Mercedes. Other teams get their 2026 colours on the paint (Mercedes decals
  removed), their real numbers, clear-coat paint, woven carbon where it really is, tyres with the
  real compound band colour, and a helmet in the cockpit.
- **Effects driven by the data:** heat haze from the exhaust area, plank sparks on the straights,
  brake-disc glow into the real braking zones, lock-up smoke only where the data shows a lock-up
  (otherwise none), debris and dust at the Turn 1 incident, and the safety car's light bar. Dry
  race: no rain or spray.

## 7. Shots, rendering, Remotion integration

- Shots follow BAKU_REEL_PROMPT §3, in the same priority order. Make one `.blend` per shot
  (`reel-studio/blender/shots/shotNN.blend`), generated by `build_shot.py --shot NN` from the
  shared track, city and car collections. Never hand-edit a shot without putting the change back
  into the script.
- **STOP (approval 2): three style frames first** (as in BAKU_REEL_PROMPT §1b): SF-A low
  trackside on the main straight, SF-B a car next to a Baku wall with debris, SF-C macro X-ray.
  Render each at full 1080×1920 and final samples. Put each next to a real Baku race photo of the
  same kind of view. They must pass §8. Then show the user the pairs and continue only after they
  approve.
- Render each shot to a 16-bit PNG or EXR sequence in `reel-studio/blender/out/shotNN/`. Measure
  the time per frame on the first 10 frames and report the projected total before rendering a
  whole shot. Encode with ffmpeg to `reel-studio/public/shots/shotNN.mp4` (H.264 high profile, CRF
  ≤ 14, yuv420p, 30 fps, 1080×1920), or ProRes for the edit if the user prefers it.
- In Remotion, replace each three.js shot with `<OffthreadVideo src={staticFile("shots/shotNN.mp4")} />`
  and keep the titles, captions, telemetry callouts and sector map on top. Remotion is not used
  for any 3D in shots that Blender renders.

## 8. Quality gate (hard; run on every still before anyone sees it)

For each shot, render 3 stills (start, middle, end) at 100 %. Save each next to its matching race
photo as a side-by-side in `reel-studio/blender/out/audit/`. Score every row; **all must pass**:

1. **Track:** grain visible at 100 %, rubbered line and marks present, lines and kerbs crisp and
   following the corners, no stretching, no repeating tile visible.
2. **Barriers and fences:** continuous, seams and scuffs visible, fence mesh readable and
   shadowed, no gaps, nothing floating.
3. **Buildings in frame:** no box with flat repeating windows within ~80 m of the camera. Facades
   match the kind of buildings in the photos.
4. **Light:** sun direction correct for 15:00 (shadows fall ENE), soft contact shadows under the
   cars and walls, no blown-out highlights, no crushed shadows.
5. **Cars:** sitting on the road (contact shadow, tyres slightly loaded), correct livery and
   number, reflections of the real environment in the paint, wheels blurred at speed.
6. **Motion:** motion blur present on moving shots, the camera moves, there is no strobing
   between consecutive frames (diff two frames).
7. **Facts:** every on-screen claim matches BAKU_REEL_PROMPT §2.
8. **Blind check:** at thumbnail size and at full size, the still reads as a photo of Baku. If you
   are unsure, it fails.

A shot that fails any row is fixed and re-rendered. If it can't be fixed (asset missing, licence
refused, hardware limit), it is **cut from the reel**, and `AUDIT.md` says why. It is never
delivered as-is. Keep the score table in `reel-studio/blender/out/audit/scores.md`.

## 9. Repo hygiene

- Commit: the scripts, `SETUP.md`, `AUDIT.md`, `CREDITS.md` files, the final encoded shot clips
  (ask the user first if their total exceeds ~200 MB; suggest Git LFS or a release asset), and the
  Remotion changes.
- Do not commit: `assets/`, `.blend` files, image sequences, the Google API key or any token. Add
  all of these to `reel-studio/.gitignore`. Run `git diff --staged` before every commit.

## 10. Done means

0. The user answered both STOP points (building route, style frames).
1. Every shot in the final reel passed §8 twice in a row. Scores and stills are in
   `reel-studio/blender/out/audit/`.
2. The §4c motion checks passed, and the debug top-down animation was watched end to end.
3. `npx tsc --noEmit` and `npm run lint` are clean in `reel-studio/`, and the full Remotion render
   exists and was watched end to end.
4. The credits card names every CC BY asset, "© OpenStreetMap contributors", the data source
   (OpenF1), and Google's attribution if Route A was used.
5. Report: files changed, commands run and their results, render device and times, the shots cut
   and why, and the trademarks used.
6. Commit, push to your branch, open a pull request. Do not merge it.
