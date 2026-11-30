# Build the full reel: "ELEVEN SECONDS" (prompt for the builder)

Paste everything below the line into Antigravity.

---

You are finishing GhostLap's Baku 2026 reel end to end. The script is approved:
`reel-studio/REEL_SCRIPT.md` (36 shots, 1:55). The rules are `reel-studio/blender/CONTRACT.md` (all of it,
including §2 hard rules, §8 reference look, trademarks, and visual sign-off) and `AGENTS.md`.
Work on `antigravity/blender-baku-reel`. Merge `origin/claude/pensive-dijkstra-cdwfja` first and again at
the start of every phase (the auditor keeps updating the contract there).

**How to work.** Phases run in order **without stopping**, except at the five STOP points. After each phase:
commit `evidence/<phase>/` (logs, `audit.json`, renders, comparisons), push, and post one comment on issue
#5 in the CONTRACT §6 format, then go straight on to the next phase. The auditor audits each push in
parallel. If an audit fails a phase, fix that before going further. Never report anything the evidence doesn't show.

All test renders run on this laptop with `--allow-cpu --percent 25..50 --samples 16..64`. Final-quality
renders wait for STOP 5.

## Phase P4b: finish the environment (SF-A)
1. **Black buildings:** apply the verified fix from the Audit 8 addendum (clear the custom split normals on the
   imported city meshes, then recalculate the winding). Commit `building_closeup.jpg`.
2. Do Audit 7 items 2–8: real sponsor wraps from official artwork (trademark table with object and URL),
   Route B facades near the SF-A camera matching the photos, trees scattered at 15–20 m with working leaves,
   dashes and gantry aligned to the track, onboard-matching asphalt, the sky proof, and `compare_SF-A_photo.jpg`.
3. Add the User-Agent fix to `assets.fetch()`.
**STOP 1:** wait for the auditor's visual sign-off of SF-A (environment). This is the only environment stop.

## Phase P4c: cars
- `build_cars.py`, fully per its docstring: the decoded W17, four split wheels with hub origins, team colours from
  season.json for non-Mercedes cars, real race numbers, clear-coat paint. `apply_pose` with wheel spin and steer.
- The SF-A cars at their real positions (`car_pose`, t = 330 s). `check_scene.py` must pass 100 %.
- Commit `compare_SF-A_onboard.jpg` and `compare_SF-A_photo.jpg` with the cars in.

## Phase P5: style frames (contract STOP 2, with the script's choices)
Final-look frames at 1080×1920 (CPU at `--percent 50` is acceptable for approval):
- **SF-A:** S1, low trackside on the main straight, RUS63 alone, lap 30.
- **SF-B:** S18, Turn 1 on lap 36: NOR1 and GAS10 stopped at their real stop points (~f 0.05 and 0.11), debris and dust.
- **SF-C:** S22, the castle section: VER3 behind RUS63, over-the-wall camera.
Each one is paired with its nearest onboard frame (`audit/onboard_reference.json`) and photo.
**STOP 2:** the auditor's review, then the user's approval of the three pairs.

## Phase P6: race motion at scale
- Implement BAKU_REEL_PROMPT §4c fully in `ghostlap_blender/motion.py`'s callers: grid, pit-lane, safety car,
  retirements and gap fallbacks (pit lane first: `Pose.clamped` frames must not show cars on the track edge).
- Render the top-down debug animation of laps 1–3 and 29–39 (all 22 cars, coloured dots with codes) to
  `evidence/P6/debug_topdown.mp4`, and watch it end to end.
- Every §4c check passes (200 random frames: wheels on asphalt or kerb, no overlaps, heading within 20°; overtakes
  within ±0.02 of a lap of the real positions; retirements within 10 m of their real stop).

## Phase P7: all Blender shots (S1–S27, S32, S36)
- Fill `data/shots.json` for every BL shot in the script: race-time window, cars, a camera in track terms,
  and a lens. Race times come from the data (lap → race clock); camera positions in track terms.
- Build in batches of about 8 shots in script order. For each batch commit a 25 % / 16-sample **animatic**
  (an mp4 per shot) plus a 50 % still per shot with its onboard/photo comparison. Post each batch.
- **Missing assets** (source CC0/CC-BY, log them in `CREDITS.md`; if none are found, use the script's fallback and
  say so): safety car (S2, S16, S17), W17 cockpit (S4, S20, S24; fallback T-cam), marshals (S14, S15;
  fallback light panels only), debris and dust FX (S18).
- Simulated cars (S32) use the cyan/pink Fresnel ghost shader with a "GhostLap simulation" label.

## Phase P8: app captures (S29–S31, S33–S35)
- Run the app (`npm install && npm run dev` at the repo root). **Re-run the What If scenarios in the app**
  (VER without stop 2; BEA one-stop) and use the app's exact numbers. If they differ from the script's
  (−16.33 s / −28.73 s), write the app's numbers into the script and the fact sheet, and flag it in `AUDIT.md`.
- Record each capture at 1080×1920 with Playwright (device emulation, scripted smooth cursor moves,
  `--trace off`) to `reel-studio/public/app/<shot>.mp4`. No mock UI and no edited numbers.

## Phase P9: edit (Remotion)
- New composition `GhostLapElevenSeconds` (1080×1920, 30 fps, 1:55) in `reel-studio/src/`. Each shot is an
  `<OffthreadVideo>`. Add the titles, counters, glitch and end card exactly as the script says, with captions
  word-timed from the voice-over, safe zones and fonts per the cinematography skill.
- Assemble the **animatic** from the P7/P8 previews with a temporary scratch voice and no music, render it, and commit
  `evidence/P9/animatic.mp4` (smaller than 30 MB).
**STOP 3:** the user approves the animatic: timing, story and app moments.

## Phase P10: audio
- **Voice:** produce a TTS sample of the first 20 s (edge-tts if the network allows it), or the user records it.
  **STOP 4:** the user approves the voice. Then record the whole VO from REEL_SCRIPT §4, word-time the captions, and
  set `HAS_VOICEOVER = true`.
- **Music:** an original or royalty-free action track with stems (licence recorded in `CREDITS.md`). No F1 theme
  and no copyrighted songs. SFX from CC0 libraries. Mix so the VO is always clear (music ducked under the voice).

## Phase P11: final render
- Measure seconds per frame for SF-A at final settings on the target GPU (or estimate from the laptop
  ×10–40), and post the estimate (frames × s/frame, GPU-hours, cost) on issue #5.
  **STOP 5:** the user approves the spend and the GPU machine.
- Render all BL shots at final quality, encode them, assemble in Remotion, and render the final film. Watch it end to end.
- `reel-quality-audit` passes twice in a row, and every on-screen claim matches REEL_SCRIPT §6.
- Commit the scripts, evidence and final small previews (not the big renders; ask about Git LFS or a
  release for the final mp4). Open a pull request and do not merge it.

## Never
- Swallow an error, leave a stub, or print a success you didn't check.
- Edit auditor files (CONTRACT, tests/, audit/, paths.py, layout.py, _bootstrap.py, decode_models.mjs).
- Invent a fact, number, sponsor placement or incident.
- Use broadcast footage or the photos as textures, or show real people's faces.
