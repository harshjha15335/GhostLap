# Build prompt: "LANCE PARKED IT" (paste into a new Claude Code session)

Paste everything below the line.

---

You are building GhostLap's brain-rot story reel **"LANCE PARKED IT"**: 1:55, vertical 1080×1920, 30 fps. The
script is approved. Your job is to produce the reel end to end, in the style of the reference recording,
with every skill audited before you use it.

## 0. Read first
1. `AGENTS.md`: project rules. Scout before you change code, stay in your files, never fabricate facts,
   never commit secrets, ask before installing global tools.
2. The approved script, which is binding. Don't rewrite jokes or lines without asking:
   - `reel-studio/brainrot/SCREENPLAY.md`: scenes, visuals, captions, SFX, timings.
   - `reel-studio/brainrot/NARRATION.md`: the VO, word for word, with uncensored and clean versions.
   - `reel-studio/REEL_SCRIPT.md`: the story bible, skills map, tagline, post package and approval gates.
3. The reference recording (the user supplies it locally, e.g. `reel-studio/reference/brainrot-reference.mp4`;
   never commit it). It's a third-party ad: copy its **editing grammar only**, never its assets, characters,
   script or music.

Work on a new branch from `claude/pensive-dijkstra-cdwfja` (the script lives there). All new code goes in
`reel-studio/` (mostly `reel-studio/brainrot/` and `reel-studio/src/brainrot/`). Never edit the app in `src/`.

## 1. Audit the skills with NVIDIA SkillSpector, before you load any of them
The project's skills were previously scanned with **NVIDIA SkillSpector** (`--no-llm`, 2026-11-28; see each
`SOURCE.txt`). Re-scan them now, because skills are code that steers you:
1. Find NVIDIA SkillSpector's **official** source (NVIDIA's own GitHub organisation or package page). Verify that
   it's NVIDIA's before installing. **Ask the user before installing**, and install into a local virtualenv
   (`python -m venv .venv-skillspector`), never system-wide.
2. Scan every skill directory, in `--no-llm` mode, the same as the previous scans:
   - `.claude/skills/{copywriting,hook-scriptwriter,marketing-psychology,shot-planning,social,story-bible,video}`
   - `.agents/skills/{reel-quality-audit,reference-reel-f1-cinematography,photorealistic-f1-environment,realistic-f1-cars-and-effects}`
3. Write `reel-studio/brainrot/SKILL_AUDIT.md`: one row per skill with the verdict, findings, SkillSpector version, the
   exact command, and the date. Compare with each `SOURCE.txt`.
4. **Stop and report to the user if any skill isn't SAFE**, or has changed since its recorded scan. Don't load
   it until the user decides.
5. If SkillSpector can't be installed or run, stop and tell the user why. Never skip the audit, and never fake its output.

## 2. Load the skills, and log where each is used
After the audit passes, load these and note in `reel-studio/brainrot/AUDIT.md` exactly where each one shaped the build:

| Skill | Use it for |
|---|---|
| `video` | The production approach (Remotion programmatic video + Playwright product-demo recording); **"reverse-engineer a viral edit"** on the reference (`references/edit-anatomy.md`); `references/product-demo-recording.md` for the website demo |
| `shot-planning` | `plan.json`: the beats and shots from SCREENPLAY.md with ids, durations, cameras and cues; the approval gates; no auto-spend |
| `story-bible` | `reel-studio/brainrot/bible.md`: locked descriptors (the Fan, the cars, the places, the style) that every scene copies word for word |
| `hook-scriptwriter` | Check the first 3 s (visual + verbal + text), a visual change every 2.5–4 s, the re-hook at 0:30, the loop ending |
| `copywriting` | Every caption and the end card: tagline "Watch any F1 race in 3D. Then rewrite it.", the AI-tells check, no claims Part 2 can't back |
| `social` | Safe zones, caption style (max 2 lines, 3–5 words, outline, keyword colour), export cuts (TikTok uncensored; Reels/Shorts clean), caption and hashtags file |
| `marketing-psychology` | Light use only: the pattern interrupt at the re-hook, and the identity joke in the loop line |
| `reference-reel-f1-cinematography` (repo) | Safe zones (keep out of the top 220 px, right 140 px and bottom 260 px), word-timed captions with the pink `#FF2E93` keyword, cut on motion, no static frame longer than 0.5 s |
| `reel-quality-audit` (repo) | The audit loop before anything is called done (it must pass twice in a row) |
| Not needed for this reel | `photorealistic-f1-environment`, `realistic-f1-cars-and-effects` (photoreal Blender rules; this reel is low-poly). Audit them anyway |

## 3. Break down the reference (video skill: edit anatomy)
Extract frames at every cut (ffmpeg scene detection) and write `reel-studio/brainrot/EDIT_SPEC.md`:
- **Cut rhythm:** average and range of shot length.
- **Caption treatment:** font weight, size, outline, position, one word at a time, timing against the voice.
- **Camera grammar:** the tilt and the push-in on every shot.
- **Inserts:** how the product's phone UI appears inside the story.
- **Audio layering:** narrator over music and SFX.
- **End card layout.**
- **The 3–5 signature moves** that make the edit recognisable.

Then map each move onto the shots in `plan.json`.

## 4. Story bible and style test, then STOP 1
- Write `bible.md` from REEL_SCRIPT.md §2.
- Build two finished style frames in the low-poly look: **scene 5** (Lance's car parked in reverse in
  "RESERVED 18") and **scene 16** (the two red cars' "BONK" at the hairpin). Render them, place each next to a
  reference frame, and save to `reel-studio/brainrot/evidence/style/`.
- **STOP 1:** show the user both pairs, then continue only after they approve.

## 5. Voice, then STOP 2
- Generate a 10 s TTS sample of lines 0:00–0:10 in a deadpan, fast "brain-rot narrator" voice (edge-tts if the
  network allows it; say which voice you used).
- **STOP 2:** the user approves the voice, or records the VO themselves.
- Then produce both full VOs (uncensored and clean) from NARRATION.md, word-time them (word timestamps from TTS or
  forced alignment), and save the audio and word JSON under `reel-studio/public/brainrot/`.

## 6. Build Part 1 (scenes 1–24) in Remotion
- New composition **`LanceParkedIt`** (1080×1920, 30 fps, 3450 frames) in `reel-studio/src/brainrot/`,
  registered in `Root.tsx`. Use `@remotion/three` (already installed).
- **Cars:** a low-poly F1 car in team colours from `public/data/2026/season.json`, with race numbers. Port the
  look of the app's procedural car (read `src/components/three/ProceduralCar.tsx` / `F1Car.tsx`, and copy what
  you need into `reel-studio/src/brainrot/`; **never edit the app's files**). Drivers appear only as helmets.
  There are **no team, F1 or FIA logos**.
- **The Fan, the bedroom, the stewards, the pit wall, the city circuit:** low-poly, flat-shaded, saturated, soft
  shadows (match EDIT_SPEC). Build them from primitives or CC0 models, with credits in `reel-studio/brainrot/CREDITS.md`.
  The Fan is fictional; he must not resemble a real person.
- **Captions:** one word at a time from the word timestamps, huge bold white with a black outline, centred at
  ~60 % height, keywords (the bold words in NARRATION.md) in `#FF2E93`, inside the safe zones.
- **The "FICTIONAL RACE · SATIRE" tag** stays top-left for all of Part 1, readable at phone size.
- **Radio cards, the stewards' stamp, the whiteboard, the timing tower:** clean typographic graphics. Radio lines are
  obviously jokes; swears are bleeped in the clean cut.
- **SFX:** CC0 sound-alikes (vine boom, bonk, a shutdown-chime-like sound, sad kazoo, record scratch, air horn,
  crickets), logged in CREDITS.md. Don't use trademarked sound files (for example Microsoft's real chime).
- **Music:** do **not** put "iPhone Kupi" in the file. Mix with a quiet placeholder bed, and export a
  no-music stem too. The user adds "iPhone Kupi" as the platform's licensed in-app sound when posting.

## 7. Build Part 2 (D1–D14): the real website demo
- Write `reel-studio/brainrot/demo/record.mjs` (Playwright; use the preinstalled one, and
  `executablePath: '/opt/pw-browsers/chromium'` if needed): start the app (`npm install && npm run dev` at the repo
  root), emulate a phone at **360×640 with deviceScaleFactor 3** (= 1080×1920), and record each D-shot as its own
  clip with smooth scripted scrolls and taps and a visible tap indicator. Run it with `--trace off` (product-demo
  recording reference).
- The race is the real **2026 Spanish GP at Madring** (`/replay/madring`). Before recording, **check every feature
  in SCREENPLAY.md Part 2 exists and works in the running app** (auto-cut to incidents, airflow/dirty air,
  thermal view, battle analysis, What If one-tap and build-your-own, stewards' desk, the overtakes chart, the
  exploded car, the team charts, the Stroll driver page). If a feature doesn't exist or behaves differently,
  record what's really there, then change the caption and VO line *with the user's OK*.
- **Use the What If result the app really shows.** Never edit numbers or mock the UI.
  The "38 overtakes, second-fewest of 2026" line comes from `public/data/2026/races/madring.json` (re-check it).
- Save the clips to `reel-studio/public/brainrot/demo/D*.mp4`; the composition plays them with `<OffthreadVideo>`.

## 8. Assemble, animatic, then STOP 3
- Lay everything on the timeline per SCREENPLAY.md, add the scene-24 "dive into the phone" transition from the 3D
  bedroom into D1, and the end card (tagline, the URL **[ask the user for the live website URL]**, small
  disclaimer: "Part 1 is a fictional race · satire · unofficial fan project, not affiliated with Formula 1").
- Make the loop seamless: the final frame cuts cleanly back into scene 1.
- Render an **animatic** (480×854 is fine) and commit it to `reel-studio/brainrot/evidence/animatic.mp4` (under 30 MB).
- **STOP 3:** the user reviews the timing, the jokes landing and the demo flow.

## 9. Final render and quality audit
- Render both final cuts on CPU (no GPU needed):
  - `out/lance-parked-it-uncensored.mp4`
  - `out/lance-parked-it-clean.mp4`
  - `out/lance-parked-it-nomusic.mp4` (for adding the platform sound)
  
  All H.264, yuv420p, CRF 18, 30 fps, 1080×1920.
- Run the **`reel-quality-audit`** loop until it passes **twice in a row**, and also check:
  - The total runtime is 1:55 ±1 s, and every shot moves.
  - No caption leaves the safe zones; every caption matches the VO word for word.
  - The fiction tag is visible for all of Part 1, and there are no logos or real faces.
  - Every Part 2 claim is checked against the app and data.
  - There's no song in the master file.
- Write `reel-studio/brainrot/POST.md` with the caption, hashtags and pinned comment from REEL_SCRIPT.md §8.

## 10. Report and hand-off
- Commit the code, `plan.json`, `bible.md`, `EDIT_SPEC.md`, `SKILL_AUDIT.md`, `AUDIT.md`, `CREDITS.md`,
  `POST.md`, the demo script and the evidence images and animatic. **Don't commit** the reference recording, the venv, `out/`
  or big renders. Run `git diff --staged` before every commit.
- Push and open a pull request. **Do not merge.**
- The final report has:
  - Files changed.
  - Commands run and their results, including the SkillSpector results.
  - Where each skill was used.
  - What differs from the script and why.
  - Open risks.

## Never
- Skip or fake the SkillSpector audit.
- Bake the song in, use the reference's assets, or show real people's faces or real logos.
- Present a Part 1 event as real, or invent anything for Part 2.
- Edit the app (`src/`), stub anything out, or report a step as done that you didn't verify.
