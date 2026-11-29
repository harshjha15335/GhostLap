# MASTER BUILD SPEC — GhostLap 2026 Baku GP reel (`reel-studio/`)

Paste everything below the line into Antigravity.

---

You are building GhostLap's **2026 Azerbaijan Grand Prix highlight reel**: a vertical
**1080×1920** Remotion film (three.js via `@remotion/three`) that shows the whole race as a
fast, cinematic highlights story, then shows how the GhostLap app explains it. The quality bar is
three reference reels (described in the cinematography skill). Anything below that bar is not
finished: audit, fix, re-audit.

## 0. Read these first (mandatory)

1. `AGENTS.md` (project rules: never fabricate real-world facts; stay in your files; tests before done).
2. Skills — read all of them before writing code and follow them strictly:
   - `.agents/skills/photorealistic-f1-environment/SKILL.md`
   - `.agents/skills/reference-reel-f1-cinematography/SKILL.md`
   - `.agents/skills/reel-quality-audit/SKILL.md`
   - `.agents/skills/realistic-f1-cars-and-effects/SKILL.md`
   - every Remotion skill under `.agents/skills/remotion-*` (start with `remotion-best-practices`;
     use `remotion-captions` for captions, `remotion-render` for rendering, `remotion-multimedia`
     for audio)
   - `.agents/skills/skill-inspector` to confirm the skills loaded.
3. Reference reels: `reel-studio/reference/ref-A-broadcast-explainer.mp4`,
   `ref-B-flat-out-surfaces.mp4`, `ref-C-formula-addict-xray.mp4` (local only, never commit or
   reuse their footage/logos). Extract frames from each (ffmpeg) and keep them open while you work.

## 1. Branch and inputs

- Work on a new branch from `claude/sketchfab-circuits-download-s31iru` (it has the Baku city
  model, the real-position data and these skills). Do **not** build on
  `antigravity/driver-model-replacement`: it is weeks behind and conflicts with current code.
  Port anything you need from it (e.g. its `reel-studio/public/data/baku-replay.json`) by copying
  files, not by merging the branch.
- Audit every input before coding and write what you found to `reel-studio/AUDIT.md`:
  - `public/data/2026/races/baku.json` — the race (51 laps, 5.961 km, 26.6 m elevation range,
    22 cars, 117 events: 68 OVERTAKE, 36 PIT, 7 DNF, 3 CRASH notes, 1 SC, 1 FASTEST_LAP,
    1 PENALTY; `startLocal` 2026-09-26 15:00 +04:00; dry, air 26.3 °C, track 43.2 °C).
  - `public/data/2026/races/baku.pos.bin` — **every car's real position** at 2 Hz (lap fraction +
    lateral metres; format in `scripts/fetch_positions.py`, reader in
    `src/engine/realPositions.ts`). Cars must drive these real lines; overtakes must happen where
    and how they really did.
  - `reel-studio/public/models/baku-city.glb` + `reel-studio/src/components/BakuCity.tsx` — real
    Baku from OpenStreetMap (2,131 buildings, Old City wall, boulevard, parks, Caspian) with the
    Flame Towers and Maiden Tower, already in the circuit's frame. Credits:
    `reel-studio/public/models/CREDITS-baku.md`.
  - `reel-studio/public/models/f1-car.glb` (copied from `public/models/w17-high.glb` by
    `npm run assets`): list its meshes, materials, axes and size. Note which parts actually exist
    for the exploded view (do not promise parts the model doesn't have).
  - `public/data/2026/season.json` (driver names, numbers, teams, colours).
  - `reel-studio/reference/baku-gp-pictures/` (circuit maps + 2026 race photos, Wikimedia
    Commons, credits in its CREDITS.md) — use them to check corner shapes, barrier/fence look and
    colours, not as textures.
- Check the circuit against the official 20-turn layout (map in the pictures folder). Write the
  lap fraction of each turn into `reel-studio/src/data/bakuTurns.ts` (derived from the centre
  line's curvature + the map). Every "Turn N" on screen must come from this table.

## 1b. Prove the look before building the film (approval gates)
Self-grading is not enough. Before building the whole reel:
1. Extract 6 frames from each reference reel into `reel-studio/reference/frames/` and, for every
   shot in §3, name the reference frame it must match (write the pairs in `AUDIT.md`).
2. Build **three style frames** at final quality, full 1080×1920, each next to its reference frame:
   - SF-A: low trackside shot of two cars on the Baku main straight with barriers, ads, buildings
     and 15:00 light (vs reference A),
   - SF-B: one car hitting/scraping a Baku wall with debris and dust, big centred title (vs B),
   - SF-C: macro X-ray of the car's nose and front suspension (vs C).
3. **Stop and show the three side-by-side pairs to the user. Continue only after approval.**
   Then build shots in this priority order (if time runs out, the later ones are cut, not faked):
   1, 4, 5, 7 (the race) → 2, 6 (incidents, SC) → 3 (aerial) → 11 (X-ray) → 8, 9 (app) → 10 → 12.

## 1c. Assets the references need (source them; never fake them)
The repo does **not** have these. Find free assets with a licence that allows this use (CC0 or
CC BY; record title, author, URL and licence in `reel-studio/public/models/CREDITS-reel.md`):
- an F1 safety car (the repo's `public/models/safety-car/safety-car.glb` is a 2k-triangle placeholder),
- an F1 cockpit / steering wheel with display (the W17 model is exterior-only) for on-board shots,
- front-suspension / internals detail for the X-ray macro (the W17 has no internal parts),
- marshal figures and a grandstand crowd (low-poly is fine at reel distances; animated if possible),
- a race-control room interior only if a shot needs it,
- PBR textures (asphalt, concrete, kerb paint, foliage) and an HDRI sky (Poly Haven, CC0) saved locally.
If an asset can't be found under a usable licence, drop or redesign the shot and say so in
`AUDIT.md` — no boxes standing in for people or cars.

## 1d. Rendering stack
- Add `@react-three/postprocessing` (pin an exact version compatible with the installed
  `@react-three/fiber` and three) for SSAO (N8AO), bloom, depth of field, vignette; Remotion's
  `<CameraMotionBlur>` for motion blur. Load the HDRI with drei `<Environment files=...>` from a
  local file under `public/` (no runtime network fetches during render).
- Final quality needs a GPU: render the final film on a machine with a GPU
  (`npx remotion render ... --gl=angle`); keep the GitHub CPU workflow as a preview path with
  reduced settings (smaller shadow maps, no SSAO), and say which one produced the delivered file.

## 2. What actually happened (use only this, or cited sources)

From `baku.json` / `baku.pos.bin` (OpenF1):
- Result: **1 Russell (#63, from pole)**, **2 Verstappen (#3, from P8)** +0.196 s, **3 Hadjar (#6)**,
  4 Leclerc (#16), **5 Antonelli (#12, from P16)**, 6 Hamilton (#44), 7 Lindblad (#41),
  8 Ocon (#31), 9 Bearman (#87), 10 Sainz (#55); fastest lap Russell, lap 49, 1:44.916.
- **One Safety Car, laps 31–38.**
- Retirements (lap; where the car stopped from the position data — lap fraction 0 = start line):
  Stroll #18 (lap 8, ~0.63, on track) · Alonso #14 (lap 21, ~0.03, ~11 m off line, likely pit
  lane) · Albon #23 (lap 30, ~0.35, on track, just before the SC) · Gasly #10 and Norris #1
  (lap 36, ~0.11 and ~0.05, on track) · Colapinto #43 (lap 37, ~0.03, ~12 m off line) ·
  Bottas #77 (lap 50, ~0.62, on track).
- Stewards: **Turn 1 incident involving Norris, Gasly and Colapinto**; **10-second penalty for
  Colapinto for causing a collision**.
- 68 overtakes and 36 pit stops are in the events list with laps and drivers.

**Not in the data — do not show or say unless you cite an official source in `AUDIT.md`:**
a second safety car; Albon hitting a wall at Turn 6 (the data only says he stopped on track
at ~0.35 of the lap — map that to a turn with `bakuTurns.ts`); the size of Russell's lead before
the SC (compute it from the lap times instead); final-lap yellow flags, Russell lifting, turbo lag;
Bottas hitting a barrier. If a claim can be computed from the data (gaps, who passed whom where,
lead before the SC), compute it and show the number.

## 3. The film (~75 s at 30 fps; one composition, one `<ThreeCanvas>`)

Shot list (reference style in brackets; each shot 1.5–3 s unless noted; cut on motion):

| # | Time | Shot | Ref |
|---|---|---|---|
| 1 | 0.0–2.5 | Cold open: the Turn 1 incident (Norris/Gasly/Colapinto) at real speed from a low trackside cam, debris + dust, title "TURN 1" | A, B |
| 2 | 2.5–6 | Albon's car stopped at its real spot, marshal-panel yellow, title "LAP 30" → Safety Car deployed | A |
| 3 | 6–10 | Aerial of Baku at 15:00 light: Caspian, boulevard, Old City walls, Flame Towers; turn numbers drawn on the circuit | A |
| 4 | 10–14 | Start: the real grid (Russell on pole) launching, low chase down the main straight | A |
| 5 | 14–24 | Highlights of real overtakes (pick 4–5 decisive ones from the events: Verstappen P8→P2, Antonelli P16→P5), each from a different camera: on-board, apex, castle canyon, seafront | A |
| 6 | 24–30 | Safety Car period: SC joins, field bunches (compute and show how Russell's lead collapsed) | A |
| 7 | 30–38 | Restart and the run to the flag: Russell vs Verstappen gap counting down, finish line +0.196 s | A |
| 8 | 38–44 | "How GhostLap shows this": app-style scrub to the Turn 1 incident, trajectories drawn, cyan/pink ghost cars on track (labelled "GhostLap simulation") | — |
| 9 | 44–52 | What If: a scenario computed by GhostLap's strategy simulator (labelled simulation) with its delta read-out | — |
| 10 | 52–58 | Surfaces study: Baku's walls (no run-off) vs painted tarmac run-off, one car each | B |
| 11 | 58–68 | X-ray car: macro on the nose and front suspension, glass bodywork, glowing paths, exploded view of the parts the model actually has — **every part inside the frame**, then reassembly | C |
| 12 | 68–75 | Driver/season stats card, "Link in bio", loop cut back to shot 1 | A |

Rules for every shot: real positions drive the cars; wheels spin at v/r; steering follows
curvature; pitch/roll under braking/cornering; the camera always moves; titles per the skill.

## 4. Environment
Follow `photorealistic-f1-environment` fully, starting from `BakuCity.tsx`. Add on top: track
surface with correct UVs and real braking zones; kerbs; continuous barriers + debris fencing; marshal
posts with light panels driven by the real flags (yellow during the SC); start/finish gantry; pit
wall/garages; grandstands only where they really are (or generic, unnamed); Caspian water with ripples.
Real time of day (15:00, dry, warm low sun from the west-south-west).

## 4b. Cars, advertising and effects (must look real)
Follow `realistic-f1-cars-and-effects` fully:
- **All 22 cars in their real 2026 team liveries** (`public/liveries/<teamId>-2x.webp` for close-ups),
  real race numbers, clear-coat paint, woven carbon, environment reflections, compound-coloured
  tyre bands, driver helmets, wheels spinning at v/r, steering, pitch/roll/vibration.
- **Trackside advertising everywhere the real race had it**: barrier wraps, boards, bridges,
  gantry, LED panels, painted run-off — placed from the 2026 Baku race photos, real brands only
  where the photos show them, logos only from official media kits (sources in `AUDIT.md`),
  otherwise clean wordmarks. Flag trademark use for the owner in the report.
- **Real effects driven by the data**: lockup smoke, plank sparks on the straights, brake-disc
  glow into braking zones, heat haze behind every car, marbles, impact debris and dust at the
  real incidents, the safety car's light bar; motion blur, depth of field and light bloom on the
  shots that need them. No rain or spray (the race was dry).

## 4c. Cars must run right (real race motion — hard requirements)
Implement the cars' motion exactly like this, in `reel-studio/src/lib/raceMotion.ts`:
1. **Race clock.** Reel time maps to race time per shot (each shot names its race-time window in the
   shot list). t = 0 is the race clock of `baku.json` (same anchor as the lap times).
2. **Position.** For each car read `baku.pos.bin` (2 Hz: lap fraction `f` along the centre line +
   lateral metres, + = right of travel; format in `scripts/fetch_positions.py`, reference reader
   `src/engine/realPositions.ts`). Between samples interpolate smoothly: Catmull-Rom (or cubic
   Hermite) on the *unwrapped* lap fraction and on the lateral offset — never linear steps,
   never snapping. A sample with the gap flag means no data: hold the last known motion for
   ≤ 1 s, otherwise fall back to the lap-time timeline (below).
3. **Placement.** Point on the centre line at `f`, offset sideways by the lateral metres scaled to
   the drawn track: positive side by `drawnHalfWidthRight / realHalfWidthRight`, negative side by
   the left ratio (`circuit.widths` gives the real half-widths, ×10 = metres). Clamp so the car's
   wheels stay on the asphalt or kerb. Height = road surface at that point + ride height.
4. **Heading.** Car yaw = direction of its own motion (derivative of the interpolated position over
   ±0.25 s), smoothed; never the bare centre-line tangent (that makes cars slide sideways).
5. **Speed-driven details.** Speed = |d position / dt| in m/s → wheel spin ω = v / r; steering
   angle from the path curvature at that point; pitch from longitudinal acceleration, roll from
   lateral acceleration (clamped to real-looking ranges).
6. **Fallbacks, in this order:** grid + formation (stage cars on their real grid slots from
   `gridPosition`), pit lane (cars marked in pit in the timeline drive the pit lane, not the track),
   safety-car period (single file behind the SC in real order, ~car-length + gap), retirements
   (the car drives to its real stop point from the data and stays there until the shot ends), any
   data gap > 1 s (lap-time timeline: lap fraction from `cars[].laps`, racing line from the track
   model).
7. **No overlaps.** After placing all cars for a frame, if two car footprints overlap (they should
   not with real data), push the car behind back along the track until they don't, and log it.

**Checks (part of the audit, all must pass):**
- For 200 random frames across the race: every car's four wheel contact points are on asphalt or
  kerb (0 failures), no two cars' footprints overlap (0), no car faces more than 20° off its
  direction of travel except during a real incident.
- For each overtake event used on screen: the order swap happens within ±0.02 of a lap (≈ 120 m) of
  where the real positions show it, between the right two cars, in the right direction.
- Each retired car stops at its real spot (§2) within 10 m.
- Gaps shown on screen equal the gaps computed from the real positions/lap times at that frame.
- Render a top-down debug video of 3 laps (all 22 cars, coloured dots + driver codes) and watch it
  end to end before using any car shot.

## 5. Text, voice, captions
- Write the narration from section 2 only. Put the script in `reel-studio/VOICEOVER.md` and stop for
  the user's approval before recording it.
- Then synthesise `reel-studio/public/audio/voiceover.wav` (edge-tts if the network allows it; say
  if it doesn't), build word-timed captions (`public/captions/ghostlap-baku-reel.srt`), set
  `HAS_VOICEOVER = true`.
- Captions and titles exactly as the cinematography skill says.
- Credits card at the end (small): "Data: OpenF1 · Map © OpenStreetMap contributors · Flame Towers
  model movsummemmedzade3, Maiden Tower model ruzgarorucov5.9 (CC BY 4.0) · W17 model Dave Love
  (CC BY 4.0)".

## 6. Render
- 30 fps (60 fps only if the user asks: it doubles render time on CPU runners).
- Final film: rendered on a GPU machine (§1d). Preview / CI path below.
- `.github/workflows/render-reel.yml`: split into enough parallel parts that each finishes in
  < 45 min on `ubuntu-latest` (SwiftShader, `--gl=swangle`), H.264 yuv420p CRF 18, join without
  re-encoding. Measure one part's speed first and size the split from that.

## 7. Done means
0. The user approved the three style frames (§1b) before the full build.
1. `npx tsc --noEmit` and `npm run lint` clean in `reel-studio/`.
2. The `reel-quality-audit` loop passed twice in a row; its score table and review stills are in
   `reel-studio/out/audit/` and summarised in `AUDIT.md`.
3. A full local render (or the CI render) exists and you watched it end to end.
4. Every on-screen claim checked against section 2.
5. Report: files changed, commands run and results, what you could not match from the references and why.
Commit and push to your branch; open a pull request; do not merge it.

## 8. Be honest about limits
The references were made in a real-time game engine or an offline renderer, with human characters
and detailed internal car parts. This reel is three.js on CPU. Match their camera work, pacing,
layout, titles, light and material quality as closely as the tools allow; where something can't be
matched (marshal characters, internal parts the car model doesn't have), say so in `AUDIT.md`
instead of faking it or leaving a broken placeholder.
