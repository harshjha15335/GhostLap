# AUDIT: where each skill shaped the build, plus quality-audit passes

All skills were scanned SAFE with NVIDIA SkillSpector 2.13.7 `--no-llm` before loading (see `SKILL_AUDIT.md`).

## Skill usage log

| Skill | Loaded | Where it shaped the build |
|---|---|---|
| `video` | Step 2 | Chose the production approach: Remotion + `@remotion/three` programmatic video for Part 1 (React repo, CPU render) and a Playwright product-demo recording for Part 2. Ran **"reverse-engineer a viral edit"** (`references/edit-anatomy.md`) on the reference and wrote `EDIT_SPEC.md`: cut stats from ffmpeg scene detection, a caption cadence strip, the 5 signature moves, and the move → shot map. Took the originality guardrail too: grammar only, no reference assets. `references/product-demo-recording.md` is reserved for step 7. Not followed: the skill's `npx create-video` / `npx hyperframes` / `npx playwright install` examples (SkillSpector RP1 findings), since Remotion is already pinned and Playwright is preinstalled |
| `shot-planning` | Step 2 | `plan.json` is the single source of truth: 51 shots (37 story set-ups, D01–D14, END), each with an id, start, duration, frame range, camera move, roll, push, cast and location ids, VO line, SFX, insert and `chain_from`. Durations add up to exactly 3450 frames. Approval gates STOP1–3 + FINAL. No paid generation; the estimate is CPU-only |
| `story-bible` | Step 4 | `bible.md`: locked descriptors for the Fan, every car (numbers and colours from season.json), the safety car, the desk figures, the radio card and the timing tower; 8 locations, props, style (palette, lens, type, negatives) and 7 rules. The style frames copy them (STR18 green `#229971`, the STINKY freshener, the RESERVED 18 bay; LEC16/HAM44 in `#ED1131`, plain helmets). Super Easy auto-approve (SkillSpector EA2) **not** used; the bible goes to the user at STOP 1 |
| `hook-scriptwriter` | Step 2 | `plan.json → hook_checks`: first 3 s = visual (headbang → smash cut, 4 set-ups) + verbal (the POV line) + text (`POV: LANCE DECIDED THE GP`); a visual change every ≤ 3.0 s in Part 1, with insert/sticker events inside the 3 s shots; re-hook at 0:30 (S14); the loop line "Unless you're a Stroll fan." cutting back into S01a. No lines rewritten |
| `reference-reel-f1-cinematography` (repo) | Step 2 | Safe zones applied in `theme.ts` (`SAFE = {top 220, right 140, bottom 260}`); the fiction tag at y 236, title stickers at y ≈ 395, VO captions centred at y 1152 (60 %); keyword pink `#FF2E93`; every shot moves (push + roll in plan.json); the Anton / Inter / JetBrains Mono type stack (vendored OFL files) |
| `reel-quality-audit` (repo) | Step 2 | Style frames saved next to reference frames (`evidence/style/*_pair.jpg`). Collision check applied during the style test: S16 cars were interpenetrating at frame 40, so the cars were separated and frame 30 chosen. The full audit loop runs at step 9 (it must pass twice in a row) |
| `copywriting` | Step 8 | Point edit (Situation C) on the end card and the Part 2 title stickers: three-question gate + AI-tells check. No changes needed; no em dashes; "WHAT IF? · GHOSTLAP SIMULATION" labels the simulation. Claim checks: "38 OVERTAKES" and "second-fewest" (data: Madring 38, Monaco 22, 20 completed races); "Every 2026 race, rebuilt in 3D from real timing data" holds for all 20 completed races (Mexico City replays from lap timing, no GPS positions file). Flagged for STOP 3: "STEWARDS' DESK" over D10 shows the stewards' real penalty notes on the timeline, not a panel of that name |
| `social` | Step 8 | Caption style: one word per caption (inside the max-2-lines, 3–5-words rule), bold sans with a black outline, keyword colour, timed from word timestamps. Three hooks in the first second (S01a: visual + verbal + text). Export cuts and `POST.md` (caption, hashtags, Shorts title, pinned comment, which file per platform, the in-app sound note) |
| `marketing-psychology` | Step 8 (light) | S14 re-hook checked as a clean pattern interrupt (scratch, 6-frame freeze, silence, open loop closed by S15 within 2 s). The loop line "Unless you're a Stroll fan." checked as an honest identity joke: no scarcity, loss framing or false urgency anywhere in the reel |
| `photorealistic-f1-environment`, `realistic-f1-cars-and-effects` | Audited, not loaded | Photoreal Blender rules; this reel is low-poly |

## Style test (STOP 1)

| Pair | Reference frame | Ours | Notes |
|---|---|---|---|
| `evidence/style/s05_pair.jpg` | 0:38.2 (high top-down over a low-poly house) | `BrainrotStyleS05` frame 58 | Top-down, dutch roll 6–9°, push-in; STR18 reversing into the RESERVED 18 bay, lettering + sign, hazards blinking; caption **REVERSE** (pink keyword), title sticker IN REVERSE, sticker 🔒 CHIRP |
| `evidence/style/s16_pair.jpg` | 0:01.5 (two cars, high chase on a tilted road) | `BrainrotStyleS16` frame 30 | Apex camera, roll −11…−14°, slow-mo contact, tyre wall, gravel, grandstand with low-poly fans, impact debris; BONK! sticker; caption OUT |

The reference frames are downscaled stills from the user's local recording, used only as a side-by-side comparison
(audit §0). The recording itself is not committed.

Known gaps against the reference look (to decide at STOP 1): the reference has more ambient occlusion and bloom, so our
frames are flatter and brighter. Adding SSAO/bloom (the repo already ships `n8ao` + `postprocessing`) is possible, but
costs CPU render time.

## Quality-audit passes

Method (`reel-quality-audit`): the first, middle and last frame of every `plan.json` shot, pulled from the rendered cut
(`brainrot/audit_frames.py`), reviewed as sheets at 100 %; checks 1–8 from the skill (check 1 adapted: the photoreal
environment rules don't apply to this low-poly reel, so it checks the bible's look instead). Technical checks run on the
whole file (ffprobe, ebur128, blackdetect).

### Pass 1: uncensored cut, render of commit 21fc0d1. **FAIL**
Technical: H.264 · yuv420p · 1080×1920 · 30 fps · 3450 frames · 115.008 s (1:55.0) · −15.9 LUFS · 0 black frames.

| Shot | Check | Score | Frame | Problem → fix |
|---|---|---|---|---|
| S03a | 4 Framing | 0 | all | The Fan is out of frame (camera on the shrine) → reframe to include the Fan and the shrine |
| S08 | 4 Framing | 1 | first | Empty track: the safety car is hidden behind the pit wall → camera raised to 2.2 m, car starts in frame |
| S11a | 4 Framing | 1 | first | #12 is hidden behind the pit wall → camera raised, car starts in frame |
| S22a | 3 Motion / 4 Framing | 0 | mid, last | The camera is too tight on #81, so the overtake by #1 never shows → wider, higher camera; the pass reads by the last frame |
| S24b | 4 Framing | 0 | mid | The phone on his face is unreadable (face + arm) → top-down 3D + 2D phone that slides in and lights up with the real landing still, ending where S24c starts |
| S01b | 5 Reference match | 1 | all | The phone close-up reads as a white box. Accepted as is (1.2 s, the caption carries it); noted |

All other shots scored 2 on every check: the fiction tag is on every Part 1 frame; captions are word-synced with keywords in pink;
D-shots show only real site footage (record-log.json holds the on-screen text each one verified); the end card matches S01a for the loop.

Fixes: commit 0ab02f7, then all three cuts were re-rendered.


### Pass 2: uncensored cut, render of commit 0ab02f7. **FAIL (1 shot)**
Technical: identical spec to pass 1 (1080×1920 · 30 fps · 3450 frames · 115.008 s · −15.9 LUFS · 0 black frames).
All five pass-1 failures now score 2: S03a (Fan + shrine in frame), S08 (light bar in shot from frame 1), S11a (#12 from
frame 1), S22a (#1 slides past #81, both cars readable), S24b (phone slides in, lights up with the real landing still, hands
off to S24c). No neighbouring shot regressed; Part 2 and END unchanged and passing.

| Shot | Check | Score | Problem → fix |
|---|---|---|---|
| S01b | 4 Framing / 5 Reference match | 1 | Still reads as a white box over the Fan's legs (accepted in pass 1, but the skill passes only all-2s) → reframed to the Fan's headbanging face with the phone in hand (commit cff6d4c) |

### Pass 3: uncensored cut, render of commit cff6d4c. **PASS (all shots 2)**
Technical spec unchanged. All 51 shots scored 2 on checks 1–8, including S01b (face + phone in hand). Captions checked
against NARRATION.md word for word in both cuts (word JSON tokens: uncensored 287/287, clean 289/289).

### Pass 4: confirmation (no code changes), determinism check. **FAIL**
The middle frame of every shot was re-rendered from the same commit and compared with the final file (PSNR).
S01a (24.7 dB) and S03a (26.0 dB) differed: the "18" poster was drawn in Anton in one render and in a fallback font in
the other. Cause: canvas textures (poster, car numbers, signs, the STINKY tag) are drawn when a 3D scene mounts and are
cached; a render tab that mounted before the vendored fonts loaded kept fallback-font textures. This was also visible
inside pass 3's file (thin "18" in S01a, bold in S03a), so pass 3's check 8 is withdrawn.
(The first run of the pass-4 script also garbled its own shot list, because `remotion still` read the loop's stdin; fixed with
`< /dev/null`.)

Fix (commit cfd9d30): `useFontsReady()` holds every 3D scene (`Shot3D`) until the fonts are loaded, so textures are only ever
drawn in the right font. Verified: two fresh renders of S01a f28 are pixel-identical (PSNR ∞), with Anton on the poster.
All three cuts re-rendered.

### Pass 5: uncensored cut, render of commit cfd9d30. **PASS (all shots 2)**
All 51 shots scored 2; the poster "18" is in Anton in every bedroom shot. Technical spec unchanged.

### Pass 6: confirmation (no code changes), determinism check. **FAIL (1 shot)**
Middle frame of every shot re-rendered (lossless PNG) and compared with the H.264 CRF 18 final. Reading the numbers: a
lossless re-render against the encoded frame scores **35–40 dB** from encoding alone (the website clips are encoded twice,
so they score lower), while a real content mismatch such as a font swap scores **~24–26 dB**. The pass threshold is therefore
30 dB, plus a visual diff of anything under it.
Results: 50/51 shots at 34.9–41 dB (encoding noise, mean 38.7); **S03b 23.6 dB**: the bedroom TV's "LAP 23/57" was drawn in
a fallback font. `useTvTexture` runs in `BedroomShot` itself, outside Shot3D's font gate.
Fix (commit de37fb0): `useTvTexture` waits for `useFontsReady()`. Every other canvas texture is created inside a Shot3D scene
(checked by grepping every `createElement("canvas")`). Verified: two fresh renders of S03b f212 are pixel-identical (∞ dB), with
Anton on the TV. All three cuts re-rendered.

### Pass 7: uncensored cut, render of commit de37fb0. **PASS (all shots 2)**
All 51 shots scored 2 on checks 1–8; fonts are consistent (poster "18" and TV "LAP 23/57" in Anton everywhere). Technical:
H.264 · yuv420p · 1080×1920 · 30 fps · 3450 frames · 115.008 s · −15.9 LUFS · 0 black frames.

### Pass 8: confirmation with no code changes, determinism check. **PASS**
51/51 middle frames re-rendered from de37fb0 and compared with the final: min 34.9 dB (S16b, fast motion), mean 39.0 dB,
all at encoding-noise level, none near the ~24 dB content-mismatch signature.

**Result: the audit passed twice in a row (pass 7 + pass 8) with no changes in between.** The clean and no-music cuts are rendered from
the same commit, and differ only in the VO track and the bed.

## Revision 2 (owner's request after delivery)
Circuit shots D02/D03 moved to Interlagos and replay shots D04–D10 to the 2026 Belgian GP at Spa (both built on real 3D
track models); D11 shows Madrid's 38 overtakes on the Race Lab R14 card; D14 adds the Drivers-grid helmet reveal on Lance's
card before his page. Only the uncensored cut with music is rendered (owner). Recorder fixes along the way: D07 jumps to lap
8 (Spa laps 1–4 are behind the SC, so there are no battles yet); D08 presses WHAT IF? via the element (half off-screen on Spa); D10
clears the "HAM ONLY" driver filter between the penalty and retirement pins.

### Pass 9: uncensored cut, render of commit f19777b. **PASS (all shots 2)**
Technical: H.264 · yuv420p · 1080×1920 · 30 fps · 3450 frames · 115.008 s · −15.9 LUFS · 0 black frames. All 51 shots scored 2;
the helmet reveal is visible inside D14's slot; D02 opens on the Interlagos 3D model; every Part 2 claim is on screen from the live site.

### Pass 10: confirmation with no code changes, determinism. **PASS**
51/51 middle frames re-rendered: min 34.9 dB (S16b), mean 39.0 dB, all at encoding-noise level. **Two passes in a row.**

## Revision 3 (owner's request after revision 2)
Approved new lines (NARRATION.md, "Revision 3"): the 3 a.m. POV opening, Russell pitting a lap before the SC ("good-luck
streak", no cursing), Russell and Verstappen "still beefing", the F1 banking line, and the snooze-fest transition into
GhostLap. The fiction tag and the end-card disclaimer are removed (owner). S05: the RESERVED 18 bay now sits on the verge
beside the kerb, and Lance reverses off the track into it while cars pass. S10: the radio card is a "#63 GOOD-LUCK STREAK"
meter stuck at 0 %. S21: the tower reads P5 PIA / P6 NOR. S23b adds a "POINTLESS BANKING" sticker. Part 2: the whole
browser window is shown (no crop, only a 3 % push), with captions below it, and end-card captions sit under the URL. D14 is
re-recorded with a ~2.3 s helmet hover before the tap.

Blank frames: `brainrot/demo/repair_glitches.py` swaps single blank capture frames for the previous frame and logs every
fix in `public/brainrot/demo/repair-log.json`. Three cases are covered: a whole-frame luma spike, a blank page-change frame,
and the replay's 3D view alone flashing to empty sky. Fixed frames: D04 62, 152 · D05 25 · D06 17, 107 · D07 34 ·
D08 16, 106 · D09 26, 116 · D10 70 · D14 105.

### Pass 11: uncensored cut (sheets of all 51 shots, first/mid/last). **FAIL → fixed**
Two issues. (1) A full-render flash scan (single-frame luma spikes) found frame 2761: one empty-sky frame in D09 that the
whole-frame rule missed because the side panel changed on the same frame. Fixed with the 3D-view rule above. (2) On the end
card, the Part 2 caption position overlapped the URL pill; end-card captions now sit at y 1570. Every other shot scored 2.

### Pass 12: uncensored cut, render of commit 6d17440. **PASS (all shots 2)**
Technical: H.264 · yuv420p · 1080×1920 · 30 fps · 3450 frames · 115.008 s · −15.8 LUFS · 0 black frames · 0 single-frame
flashes (full-render luma scan). All 51 shots scored 2; the end-card caption sits clear of the URL; D09's ghost launch has no
blank frame; the whole website window is visible in every Part 2 shot.

### Pass 13: confirmation with no code changes, determinism. **PASS**
51/51 middle frames re-rendered: min 34.9 dB (S16b, fast motion), mean 39.2 dB, none under 30 dB. **Passes 12 + 13 passed in a row.**

## Revision 4 (owner's request)
The end card uses the site's own sticker logo (`src/components/ui/Logo.tsx`: chartreuse #D4FF00 label, GHOST asphalt
#080B10, LAP crimson #FF1E1E, Anton, dark keyline, hard shadow). P2-97 now says "The Madrid GP" (it was read as "Real
Madrid"). P2-107 is "And yes, Lance has a page. Zero points. Still my king." Lance's page on the live site shows
CHAMPIONSHIP P23 · POINTS 0, which matches season.json. D14's slot grew to 4.3 s (END 3.7 s) and plays at 1×, so the helmet
hover runs about 2.8 s.

### Pass 14: uncensored cut, render of commit e786b7e. **PASS (all shots 2)**
Technical: H.264 · yuv420p · 1080×1920 · 30 fps · 3450 frames · 115.008 s · −15.8 LUFS · 0 black frames · 0 single-frame flashes.
All 51 shots scored 2. "ZERO" lands over the Drivers grid and "KING" over Lance's real P23 · 0 page. The site logo is on the end card.

### Pass 15: confirmation with no code changes, determinism. **PASS**
51/51 middle frames: min 34.9 dB (S16b), mean 39.2 dB, none under 30 dB. **Passes 14 + 15 passed in a row.**

## Reel 2: UNHINGED GP (`UnhingedGP`, brainrot/ep2/)
Same look, voice (AndrewNeural +18 %, Part 2 pitch +3 Hz), SFX, music bed, captions and end card as reel 1. Part 1 is a
new satire story (A01–A38, "FICTIONAL RACE · SATIRE" tag on throughout). Part 2 (D01–D14 + END) is reel 1's website demo
unchanged: the same narration text, recordings and relative timing, shifted +4.70 s. Total 119.7 s (3591 frames).

The draft review found these problems and fixed them:
- A05, A21 and A24 had cameras behind the pit garages. Moved in front of them.
- A22 is re-shot from the track side.
- A31 had the explosion leaving the frame. The camera now holds on the impact point, and BOOM sits clear of the title.
- A34 has a smaller stamp.
- A01 now shows the whole head.
- A02 has smaller notifications.
- Stickers in A10, A23 and A36 were moved off the caption line.

### Pass 4: render of commit 0d6318a. **PASS**
- Technical: H.264 · yuv420p · 1080×1920 · 30 fps · 3591 frames · 119.701 s · −15.9 LUFS · 0 black frames · 0 single-frame flashes.
- First, middle and last frame sheets reviewed for all 53 shots.
- Determinism: 53/53 middle frames, min 35.8 dB (D08), mean 39.1 dB.

### Pass 5: confirmation with no code changes. **PASS**
- Identical results: min 35.8 dB, mean 39.1 dB, none under 30 dB.
- **Passes 4 + 5 passed in a row.**

### Reel 2 revision (owner's request)
- A02 drops the notification list.
- The penalty goes to Ocon (VO line and stamp).
- Lewis attacks and Max defends (A17). A19 ends with Lewis's car half on top of Max's.
- Three filler words were cut so that Part 2's timing is unchanged.

### Passes 6 + 7: render of commit ebf8c9a. **PASS, twice in a row**
- Technical: 3591 frames · 119.701 s · −16.0 LUFS · 0 black frames · 0 flashes.
- Determinism: 53/53 middle frames, min 35.8 dB (D08), mean 39.0 dB.

## Reel 3: TITANIUM LEGS (`TitaniumLegs`, brainrot/ep3/)
- Same production as reels 1–2.
- Part 1 (B01–B35) is a new satire, after the format of the "upgrading human legs" explainer.
  - "You" are the same fan, now standing, with titanium legs, a bolt-on 1.6-litre turbo V6 and a hybrid battery.
  - The engine spec and the 350 kW MGU-K are the real 2026 rules. Everything else is made up.
- Part 2 reuses the same clips, trims and rates (D01–D13 timing unchanged). It starts at 63.4 s.
  - D14 has the new Lance line, which keeps the real 0-point page. D14 runs 4.8 s, within its 5.0 s clip.
  - END has the new line. Total 111.9 s.
- Draft review fixed:
  - B15/B16: you faced away from the camera.
  - B16: the can was hidden.
  - B29: the camera was behind the podium backdrop.
  - The battery mark was oversized.

### Passes 1 + 2: render of commit f6c39d8. **PASS, twice in a row**
- Technical: H.264 · yuv420p · 1080×1920 · 30 fps · 3356 frames · 111.872 s · −15.6 LUFS · 0 black frames · 0 single-frame flashes.
- Sheets: first, middle and last frames of all 37 new or changed shots reviewed.
- Determinism: 50/50 middle frames, min 35.8 dB (D08), mean 39.0 dB.

## Reel 3 (TitaniumLegs) revision 1: passes 3 + 4

Owner notes: open with "What if…"; divebomb showed cars already crashed; replace the V8/V10 lines with a proper engineer description; Lando's champagne celebration wasn't right; transition should be "analyse F1 races like everyone does, on GhostLap".

Changes: new P1-00/P1-01/P1-02/P1-11 lines and P2-60 without "This is GhostLap." (VO rebuilt, plan re-snapped, 3491 frames). B04 WhatIfCard; B06 SpecCard with rows on the VO words, real 2026 PU rules only (1.6 L 90° V6, single turbo, 350 kW MGU-K, MGU-H removed, 100% sustainable fuel, ≈50% electric); B10–B12 rebuilt on the entry straight (no contact in B10; Colapinto→Hadjar at k 0.14, Hadjar→Piastri at k 0.34 in B11); B27–B29 Lando grips the bottle by the neck, lifts it and slams it base-first on the step (base placed on the step by the arm chain), cork + Geyser arcs onto your engine.

| pass | duration | loudness | black | flashes | determinism (50 mid-frames) |
|---|---|---|---|---|---|
| rev1-p1 | 116.37 s | −15.6 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.1, none < 30 |
| rev1-p2 | 116.37 s | −15.6 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.1, none < 30 |

Visual check of first/mid/last of B04, B06, B10–B12, B27–B29, B34, B35 (out/audit/ep3-rev1-p1): cars separate until contact, bottle base lands on the step, geyser reaches you, cards clear of captions.

## Reel 3 (TitaniumLegs) revision 2: passes 5 + 6

Owner note: only the engine part. Don't say "an F1 engine"; say the specs (1.6 V6 turbo, 350 kW…) in the "what if" line, and show them on the engine as it assembles, not as a list.

Changes: P1-00 now names the power unit, and P1-01 is removed. Part 2 is shifted −4.2 s, with no pushed segments except END (+0.5 s, as before). The total is 112.16 s, 3365 frames. The spec card and the WHAT IF card are removed. In B03–B06 the engine assembles on your hips, and a SpecTag is pinned to each part as it lands: the 1.6 L V6 block, the single turbocharger, the 350 kW MGU-K (a new part on the block), and the 100% sustainable fuel cell. The tags are placed relative to the camera, at a constant on-screen size, and drawn over the scene. B06 is the full build with all four tags.

| pass | duration | loudness | black | flashes | determinism (50 mid-frames) |
|---|---|---|---|---|---|
| rev2-p1 | 112.17 s | −15.3 LUFS | 0 | 0 | min 35.8 dB (D08), mean 38.9, none < 30 |
| rev2-p2 | 112.17 s | −15.3 LUFS | 0 | 0 | min 35.8 dB (D08), mean 38.9, none < 30 |

## Reel 4 (SeatSwap): passes 1 + 2

Owner pointers: Lance Stroll and Kimi Antonelli swap seats for a made-up next season; owner picked transition B, Lance-page/END B, and the "Ass-ton Martin" line (that spelling only there). Real data used: 22 cars (Q1 cuts 6), STR 0 pts, ANT 2026 champion, Alonso 45 / Kimi 20 at the start of 2027.

Pre-render still review: name tags were unreadable (fixed with a compact text-sized NameTag); C18, C21 and C29 reframed.

| pass | duration | loudness | black | flashes | determinism (47 mid-frames) |
|---|---|---|---|---|---|
| p1 | 114.37 s | −15.8 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.9, none < 30 |
| p2 | 114.37 s | −15.8 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.9, none < 30 |

H.264 · yuv420p · 1080×1920 · 30 fps · 3431 frames. Visual check of mid-frames of C01–C33 (out/audit/ep4-p2): cards clear of captions, tags readable, every subject in frame.

## Reel 5 (RealJobs): passes 1 + 2

Owner-approved script: F1 drivers in off-season jobs. D14 line about Lance (the reused clip shows his page). Pre-render still review fixed: signs behind title stickers, tight framing on J08/J09, laptop card text wrap, a walker blocking the valet stand.

| pass | duration | loudness | black | flashes | determinism (38 mid-frames) |
|---|---|---|---|---|---|
| p1 | 95.08 s | −16.0 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.5, none < 30 |
| p2 | 95.08 s | −16.0 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.5, none < 30 |

H.264 · yuv420p · 1080×1920 · 30 fps · 2852 frames. Mid-frames of J01–J23 reviewed (out/audit/ep5-p1).

## Reel 6 (TeamBoss): passes 1 + 2

Owner-approved script: you run a made-up team for a weekend. D14 line about Lance (the reused clip shows his page); Part 2 order unchanged. Pre-render still review fixed: hollow vending machine so the shelf drivers show (driver 1 hops out), slimmer duct-tape bands, tight cameras on T07/T21/podium, signs behind title stickers removed.

| pass | duration | loudness | black | flashes | determinism (45 mid-frames) |
|---|---|---|---|---|---|
| p1 | 101.21 s | −16.0 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.3, none < 30 |
| p2 | 101.21 s | −16.0 LUFS | 0 | 0 | min 35.8 dB (D08), mean 39.3, none < 30 |

H.264 · yuv420p · 1080×1920 · 30 fps · 3036 frames. Mid-frames of T01–T30 reviewed (out/audit/ep6-p1).

## Reel 7 (TheFight): passes 1 + 2

Owner-approved idea: Russell vs Verstappen in a boxing ring (satire) with real quotes sourced on screen (Russell, Abu Dhabi Dec 2024; Verstappen, Las Vegas GP 2026; the "karma" line not said in full). D14 line about Lance; Part 2 order unchanged. Pre-render still review fixed: fighters moved closer and cameras angled for the 9:16 frame, near ropes hidden on close shots, quote/list cards compacted under the title sticker, judges' table moved behind the ring (facing camera, white cloth, own light) so the slide and the wreck read, George sits up dazed in the wreck.

| pass | duration | loudness | black | flashes | determinism (42 mid-frames) |
|---|---|---|---|---|---|
| p1 | 115.07 s | −16.2 LUFS | 0 | 0 | min 35.9 dB (D08), mean 38.9, none < 30 |
| p2 | 115.07 s | −16.2 LUFS | 0 | 0 | min 35.9 dB (D08), mean 38.9, none < 30 |

H.264 · yuv420p · 1080×1920 · 30 fps · 3452 frames. Mid-frames of K01–K27 reviewed (out/audit/ep7-p1).

### Reel 7 v2 (owner revision: the referee gives round one to George): passes 1 + 2

New K09a (the referee reads the whole list) and K09b (he raises George's arm, RUS 1 – 0 VER); K23 shows RUS 1 – 2 VER; K24 line is now "without landing a single punch" (Max throws a jab in round one). VO and plan rebuilt.

| pass | duration | loudness | black | flashes | determinism (44 mid-frames) |
|---|---|---|---|---|---|
| p1 | 118.19 s | −16.1 LUFS | 0 | 0 | min 35.9 dB (D08), mean 38.9, none < 30 |
| p2 | 118.19 s | −16.1 LUFS | 0 | 0 | min 35.9 dB (D08), mean 38.9, none < 30 |

H.264 · yuv420p · 1080×1920 · 30 fps · 3545 frames.

### Reel 8 WHO REPLACES VASSEUR? (`FerrariJob`): passes 1 + 2

Owner-approved idea: Fred Vasseur has resigned from Ferrari, which is real (Ferrari statement, 14 Dec 2026, effective immediately). The news card carries its date and "REAL NEWS". Four drivers then try his job, and that part is satire: Alonso, Leclerc, Russell and Verstappen. Real facts on screen: Alonso is a 2× champion aged 45; Leclerc has driven for Ferrari since 2019; Verstappen is a 4× champion; Ferrari's last drivers' title was 2007, 19 years ago. The radio exchange is made up and the card is labelled "MADE UP". The D14 line is about Lance (0 points, season data). Part 2 order is unchanged. The VO was cut from 2:09 to 1:59.98 (owner asked for 2 minutes).

Pre-render still review fixed these:
- The pit-wall camera moved back so name tags clear the title sticker and the bosses fit the 9:16 frame.
- The qualifying crash is now shot by a TV camera that pans with the car.
- Leclerc was brought into frame in the garage.
- The trophy room was pulled back so the dusty "2007" trophy shows whole.
- The monster car (2.4× scale) is now shot from inside the pit lane, past the pit wall, with Max beside its front wheel.
- The night track was brightened with a light on the GT car.
- The OUT RACING sticker was moved off the empty chair.

| pass | duration | loudness | black | flashes | determinism (49 mid-frames) |
|---|---|---|---|---|---|
| p1 | 119.98 s | −15.8 LUFS | 0 | 0 | min 35.9 dB (D08), mean 38.7, none < 30 |
| p2 | 119.98 s | −15.8 LUFS | 0 | 0 | min 35.9 dB (D08), mean 38.7, none < 30 |

H.264 · yuv420p · 1080×1920 · 30 fps · 3599 frames. Mid-frames of F01–F34 were reviewed from the final video (out/audit/ep8-p1). The two passes differ by 0.001 dB on one frame (F08), which is still-render noise.
