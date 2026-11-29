---
name: realistic-f1-cars-and-effects
description: Make F1 cars, trackside advertising and physical effects look real in a three.js / Remotion reel — team liveries and car materials, numbers, tyres, suspension motion, lockup smoke, sparks, brake glow, heat haze, debris, dust, motion blur and camera effects — all driven by the race data. Use whenever cars or trackside branding are on screen.
version: 1.0.0
---

# Realistic F1 cars, advertising and effects

## 1. Cars
- **Model:** `reel-studio/public/models/f1-car.glb` (the W17, copied from the site). One car per
  driver, all 22, never clones in the same paint.
- **Liveries:** use GhostLap's real 2026 team livery atlases (`public/liveries/<teamId>.webp`,
  `-2x` for hero close-ups; mapping in `src/components/three/liveries.ts`; credits in
  `public/liveries/SOURCES.md`). Team ids come from `public/data/2026/season.json`.
  Each car shows its **real race number** and driver code (season data) on the nose/engine
  cover/T-cam (decals or a CanvasTexture), and the two cars of a team are told apart the way the
  real ones are (number; T-cam colour if documented).
- **Materials:** paint = `MeshPhysicalMaterial` with clearcoat 0.6–1, clearcoatRoughness 0.05–0.15,
  metalness by team finish (matte cars stay matte); exposed carbon = woven carbon normal map,
  roughness ~0.35; halo titanium; tyres = rubber black (roughness 0.9) with the sidewall compound
  band colour from the data (soft red / medium yellow / hard white / inter green / wet blue) and
  the tyre maker's wordmark only if you have a licensed texture; wheel rims dark metallic.
- **Environment reflections:** an environment map (`<Environment>` or a baked cube map of the
  Baku scene) so paint and carbon reflect the city and sky — this is most of what makes a car
  read as real.
- **Motion:** wheels spin at ω = v / r from the real speed (derivative of the real position data);
  front wheels steer with curvature; chassis pitches under braking (nose down ~1°) and squats on
  throttle, rolls ~1–2° in corners, small high-frequency vibration on kerbs. Rain light blinks only
  in wet conditions or when the car is harvesting (if documented).
- **Driver:** helmet in the cockpit (team-coloured generic helmet unless you have the real design
  licensed), visible in on-board and close shots.

## 2. Trackside advertising
- Boards, barrier wraps, gantry and bridge banners, kerb-side panels, run-off paint: as at the real
  2026 Baku race. Use the race photos in `reel-studio/reference/baku-gp-pictures/` to see which
  brands appear where and in which colours; list each placement with its photo in `AUDIT.md`.
- **Trademarks:** brand names and logos belong to their owners. Use the actual logo artwork only
  from the brand's official press/media kit (record the source URL and usage terms in
  `AUDIT.md`); otherwise use a clean wordmark in the brand's colours. Never invent sponsors and
  never put a brand where the photos don't show one. The project owner decides whether to publish
  with third-party marks — flag it in the final report.
- Materials: boards are slightly glossy vinyl (roughness 0.4), with subtle wrinkles/seams on
  barrier wraps; LED boards are emissive with a faint scanline and bloom; the start/finish
  gantry's timing board shows real data (lap / time) in its own font.
- Placement: on the barriers facing the camera's main sight lines, on bridges/gantries spanning the
  track (clear of cars), never floating, never through buildings or other boards.

## 3. Physical effects (driven by the data, not decoration)
| Effect | When | How |
|---|---|---|
| Lockup smoke + flat-spot glow | a car decelerates harder than the field at that point (from real positions) or an incident in the data | GPU particles from the front tyre contact, grey-white, drifting with the car's wake |
| Plank sparks | high speed over bumps/crests/kerbs (Baku's straights) | short-lived additive streaks from the floor, orange-white, at the rear |
| Brake glow | the last ~1 s before each major braking point | emissive ramp on the brake discs (dark → orange) visible through the wheels |
| Heat haze | behind every car, stronger at high speed | screen-space refraction distortion behind the exhaust/rear wing |
| Tyre marbles / rubber dust | off-line at corner exits | sparse dark particles on the asphalt edges |
| Impact debris + dust | DNF / incident moments | carbon shards (instanced, physics-ballistic), dust cloud, barrier wobble |
| Spray | only if the bundle has rain (Baku 2026: dry — none) | rooster tail behind each car |
| Safety-car lights | the SC period | flashing amber light bar + marshal panels yellow |

## 4. Camera / lens effects (sparingly)
- Motion blur on fast shots (Remotion `<CameraMotionBlur>` with 6–10 samples, or a velocity-buffer
  pass), depth of field on macro and on-board shots, gentle bloom on emissives and highlights,
  vignette ≤ 15 %, film grain ≤ 2 %, no heavy chromatic aberration. Speed-reactive FOV.

## 5. Checks (add to the reel-quality-audit)
1. Each car's livery and number match its driver/team in the data (spot-check 5 cars per shot).
2. Every effect is triggered by a real event or real motion at that frame — no random sparks.
3. Every advertisement placement is backed by a race photo; logo sources recorded.
4. Close-ups: paint reflects the environment; carbon reads as carbon; no texture seams on the car.
