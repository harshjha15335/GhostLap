---
name: reference-reel-f1-cinematography
description: Camera work, pacing, titles, captions and audio for vertical (1080×1920) F1 explainer reels in the style of three reference reels — a broadcast-style explainer (cockpit + trackside + race-control shots, kinetic title cards), a "Flat Out" minimal physics study (one car, one surface, big centred title), and a "Formula Addict" macro X-ray study (close-up glass bodywork, glowing internals). Use whenever you storyboard, shoot or edit a reel.
version: 1.0.0
---

# Reference-reel F1 cinematography (vertical 9:16)

The three references (screen recordings in `reel-studio/reference/` on the author's machine; not
committed) define the bar. Match their *language*, not their logos or assets.

## The three references, distilled

**A. Broadcast explainer (88 s, ~2–3 s per shot).**
- Shot mix: on-board/cockpit behind the halo with the steering-wheel display lit; low trackside
  cams with the car crossing frame; marshal-post close-ups; a crashed car in the barrier with
  debris and gravel; aerial/helicopter views of a sector with big turn numbers drawn on the track;
  race-control room screens; safety car joining; a speed read-out shot.
- Titles: top-left, **huge bold white condensed sans** in 1–3 words ("Double yellow", "Race
  Control", "182 km/h"), with a **short solid accent bar** under it. Appears with a fast slide/
  wipe, holds 1.5–2.5 s, leaves with the cut.
- Captions: word-by-word (2–4 words at a time), white, bold, centred, in the lower-middle safe
  zone, synced to the voice.
- Motion never stops: every shot has camera movement (push-in, tracking, slight handheld drift)
  and moving subject matter. No frozen frames longer than 0.5 s.

**B. Flat Out physics study (15 s).**
- One car, one surface, plain environment so the physics reads: wall impact (debris + dust),
  gravel (spray + deep tracks), painted tarmac run-off, grass (green scuffs). High chase
  camera locked behind and above the car.
- Title: **centred, all-caps, bold**, with a small spaced-out subtitle under it ("WALL / NO RUN-OFF").
- Small brand mark bottom-centre.

**C. Formula Addict X-ray macro (20 s).**
- Very close, slow dolly/orbit around the nose, suspension and front wing; the bodywork turns to
  clear glass revealing the parts inside; fluid/energy paths glow (cyan and red) and flow.
- Dark, moody, high-contrast light with light shafts; shallow depth of field; parts separate
  slightly and float, then settle.
- Brand mark bottom-centre.

## Rules for GhostLap reels

1. **Hook in the first 1.5 s** with the most dramatic real moment (a real incident from the data).
2. **Shot length 1.5–3 s**; cut on motion; whip-pans or speed-ramps between locations.
3. **Cameras**: low chase 0.6–1.4 m above the tarmac (scaled), on-board behind the halo,
   trackside lock-off with the car passing, apex camera, aerial with turn numbers, macro X-ray.
   Speed-reactive FOV (+3–6° at top speed). Keep the car's nose in the upper-middle third.
4. **Safe zones (1080×1920)**: keep titles out of the top 220 px and the right-hand 140 px
   (platform UI); captions centred at ~58–65 % height; nothing important in the bottom 260 px.
5. **Titles**: GhostLap fonts (Anton display / Inter body / JetBrains Mono data); accent bar in
   GhostLap pink `#FF2E93` (cyan `#00F0FF` for ghost/simulation topics).
6. **Captions**: word-timed from the voice-over (SRT or word timestamps), 2–4 words per page,
   keyword in `#FF2E93`.
7. **Ghost cars**: translucent Fresnel shells in `#00F0FF` (alternative / simulated run) and
   `#FF2E93` (reference / real run), always labelled "GhostLap simulation" so viewers never
   mistake them for real footage.
8. **Truth**: every claim on screen or in the voice must be in the race data or a cited source.
   Simulated things (ghosts, What If deltas) are labelled as simulations.
9. **Audio**: voice-over first; music bed ducks under the voice; whooshes on cuts; engine
   layer on car shots. Never let music mask words.
10. **Loop**: the last frame should cut cleanly back into the first.

## Shot checklist (for each shot before you move on)
- Does it move (camera and subject)?
- Is the subject readable at phone size in < 0.5 s?
- Is the title in the safe zone, on screen ≥ 1.2 s, and does it say one thing?
- Does it look like it belongs next to reference A / B / C (same framing, light, text style)?
