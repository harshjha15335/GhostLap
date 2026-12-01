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
| `copywriting` | Pending (step 6/8) | Captions and end card, the AI-tells check |
| `social` | Pending (step 6/9) | Caption style check, export cuts, `POST.md` |
| `marketing-psychology` | Pending (step 6) | The S14 pattern interrupt, the identity joke in the loop line |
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
_(step 9)_
