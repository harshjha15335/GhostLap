# Blender pipeline contract (builder: Antigravity · auditor: Claude)

This folder is built to a fixed contract. **The auditor wrote the skeletons, the tests and the
scene checks. The builder fills in the function bodies until every test and check passes.**
Read this file, `reel-studio/BLENDER_REEL_PROMPT.md` (the goals and quality bar) and `AGENTS.md`
(the project rules) before writing code.

## 1. Who owns what

| Path | Owner | Builder may… |
|---|---|---|
| `ghostlap_blender/{coords,sun,centreline,positions,motion,assets}.py` | builder | fill in bodies, add private helpers (`_name`). **Not** change public names, signatures, docstrings or constants. |
| `scripts/{build_track,build_city,build_cars,build_shot,fetch_assets}.py` | builder | fill in bodies, add private helpers. Keep the entry-point names and arguments. |
| `data/shots.json`, `data/trackside.json` | builder | fill in, every value backed by data or a cited source |
| `AUDIT.md`, `SETUP.md`, `evidence/` | builder | create and keep up to date |
| `CONTRACT.md`, `tests/`, `audit/`, `ghostlap_blender/{paths,layout}.py`, `scripts/_bootstrap.py`, `scripts/decode_models.mjs` | **auditor** | **never edit.** `tests/PROTECTED.sha256` guards them. |

If the contract looks wrong (a test you believe is incorrect, a constant that disagrees with a
race photo), **do not work around it**. Write the problem and your evidence under "Contract
questions" in `AUDIT.md` and stop that item; the auditor answers by updating the contract.

## 2. Hard rules (any violation fails the audit)

1. **No stubs.** No `NotImplementedError`, `TODO`, `FIXME`, `pass`-only bodies, placeholder
   objects or fake data. `tests/test_contract.py` scans for them.
2. **No hidden failures.** Never catch an error and carry on as if the step worked (`test_errors_are_not_swallowed`).
   A missing asset or failed import stops the build with the error.
3. **No claims without evidence.** A docstring, comment, print or report may only describe what the
   code does now and what a test or check has shown. Never print "success" or "done": print measured values.
4. **Standard library only** in `ghostlap_blender/` (it runs in Blender's Python and in plain Python 3.11+).
5. **Data, not guesses.** Geometry from `baku.json`, motion from `baku.pos.bin`, sun from the date and
   place. Anything taken from a photo or document carries its source.
6. **Run before reporting.** Every report shows the exact commands run and their real output.
7. Never commit `assets/`, `out/`, `.blend` files, API keys or tokens.

## 3. Phases (in order; each ends with its gate)

| Phase | Work | Gate (all must pass) |
|---|---|---|
| **P1 Setup** | Install Blender 4.5 LTS or newer (ask the user first). Write `SETUP.md` (OS, Blender version, GPU, driver, backend). | `blender -b --python-expr "import bpy; print(bpy.app.version_string)"` output in `SETUP.md`; GPU detected (else **STOP**, report CPU seconds per frame for the default cube at 1080×1920, 128 samples). |
| **P2 Core** | `coords`, `sun`, `centreline`, `positions`, `motion`. | `python -m unittest discover -s reel-studio/blender/tests` passes **except** `test_assets` and `test_no_stubs_left` (which wait for P3/P4). |
| **P3 Assets** | Fill `assets.MANIFEST` (real downloads, pinned sha256 + size, CC0 / CC-BY-4.0 only), implement `fetch`, `write_credits`, `scripts/fetch_assets.py`. Poly Haven and ambientCG are the expected sources. | `test_assets` passes, and with `GHOSTLAP_CHECK_DOWNLOADS=1` too. |
| **STOP 1** | Buildings route (BLENDER_REEL_PROMPT §2: Google 3D Tiles terms quoted, or Route B). | The user's answer is recorded in `AUDIT.md`. |
| **P4 Scene** | `build_track`, `build_city`, `build_cars`, `build_shot`, `data/shots.json` for SF-A (a real moment with two cars close together on the main straight, picked from the positions data; say how in `AUDIT.md`). | Full test suite passes (including `test_no_stubs_left`), and `audit/check_scene.py` passes for SF-A (below). |
| **STOP 2** | SF-A, then SF-B and SF-C, at final quality, each next to a real Baku photo. | The auditor's review, then the user's approval. |

## 4. How to run the checks

Once, after `npm install` at the repo root (Blender can't import meshopt-compressed GLBs):

```bash
node reel-studio/blender/scripts/decode_models.mjs
```


```bash
python -m unittest discover -s reel-studio/blender/tests -v
```

```bash
blender -b -P reel-studio/blender/scripts/build_shot.py -- --shot SF-A --percent 50 --samples 64
```

```bash
blender -b reel-studio/blender/out/SF-A/SF-A.blend -P reel-studio/blender/audit/check_scene.py -- --shot SF-A
```

## 5. Evidence (commit it with every phase)

`reel-studio/blender/evidence/<phase>/`: the full console output of the commands above
(`tests.log`, `build_SF-A.log`, `check_SF-A.log`), `audit.json`, and the render as a JPEG
(≤ 2 MB). The auditor re-runs the tests and checks independently; evidence that doesn't match
what the auditor gets fails the phase.

## 6. Report format (end of every phase)

- Phase and gate result.
- Files changed.
- Commands run, with their real output (or the evidence file names).
- Contract questions and open risks.

Then commit and push to the working branch. Do not merge, and do not start the next phase until the
auditor has reviewed the push.

## 7. Known data facts the tests rely on

- 1 unit = 1 / 0.09666932165239255 ≈ 10.3445 real metres (from `baku.align.json`); widths and
  lateral offsets in the data use the rounded 10 m per unit and must be converted (`coords.py`).
- Baku's `circuit.widths` are a uniform default (≈ 5.94 m half-width each side), not measured.
- Lap fraction is horizontal polyline arc length, the same as the positions file.
- Russell (#63) pits on laps 31 and 36. The positions data then snaps him onto the main straight
  12 m to the left (the pit lane), which produces speed spikes. Pit-lane driving is a later contract
  item; until then `Pose.clamped` marks these frames and SF-A must not use one.
- **Overlapping sections.** The centre line runs ~9 m beside itself along f ≈ 0.35–0.42 and f ≈ 0.77–0.84.
  This is real: the official layout map (`1-circuit-maps/2023_F1_CourseLayout_Azerbaijan.svg.png`) shows
  Turns 6–7 running right beside Turns 19–20, so the two carriageways share a barrier. The bundle's uniform
  ~12 m widths are what make them collide. With ~5.9 m half-widths
  the two stretches' asphalt and walls overlap. `check_scene.py` reports this as INFO, not as a wall
  error. It is the auditor's item to resolve. Until then, no shot frames that area.
- **Layout constants are exact.** Walls sit at exactly half-width + `WALL_GAP_M`. Never add offsets to get
  past a check; raise a contract question instead.

## 8. Reference look (2026 race photos) and visual audits

Reference set: `reel-studio/reference/baku-gp-pictures/` (local only, never committed, never used as a
texture; Wikimedia Commons, CC BY-SA 4.0, credits in its `CREDITS.md`). **Visual sign-off:** a phase with visual work passes only when the auditor accepts its comparison images.
`check_scene.py` passing is necessary, not sufficient. Every visual phase from P4b on
commits `evidence/<phase>/compare_<shot>.jpg`, made with `audit/compare.py` from the render (at least
`--percent 50`) and the reference photo named for that shot. The auditor makes the same comparison and
judges the render against this sheet. These are what the 2026 photos (`3-track-photos/image_01`–`05`) show:

| Element | What the photos show | What to build |
|---|---|---|
| Barriers | Concrete blocks fully wrapped in sponsor panels: navy with a magenta band (photos), purple/magenta and red panels (2026 onboard) | Wrap material on Track.Wall*: the real 2026 sponsor panels (see the trademark rule below) |
| Debris fence | Welded **rectangular** mesh panels (not diamond chain-link) on light beige/galvanised tube frames, ~2.5 m panels, braced posts on the spectator side | Rectangular-grid alpha mesh, tube frame per panel, braces |
| Spectator side | Purple/magenta privacy mesh on the outer fences | Where a camera sees the spectator side |
| Hero buildings | 8–9 storey ornate white/cream stone facades; pink-terracotta accent bands on pilasters; rounded corner bays with dome tops; curved balconies with dark iron railings; arched and keyhole-arch windows; ground-floor shops and arcades | Route B rebuild near hero cameras; white stone, not grey boxes |
| Trees | Large broad-leaf plane trees, ~15–20 m, dense canopies over the pavement | Closest CC0 broad-leaf model, scaled to that size; no white or untextured foliage |
| Street furniture | CCTV poles with dome cameras, traffic lights, marshal posts, marshals in orange | Poles and lights near hero cameras |
| Track surface | Medium-light grey, sun-bleached asphalt; the city's white dashed lane markings stay on the racing surface (2026 onboard); white pedestrian-crossing stripes at junctions (photos) | Asphalt lighter than fresh tarmac; lane-dash and crossing decals from `data/trackside.json` with their source |
| Grandstands, gantry | Packed grandstands directly behind the walls on the main straight; start/finish gantry over the straight (2026 onboard) | Only where the onboard shows them |
| Light | Warm, low afternoon sun; strong contrast; bright sky | Sky and sun proven by `sky_disc.jpg` (Audit 6) |

**Primary video reference: "George Russell's Pole Lap | 2026 Azerbaijan Grand Prix" (FORMULA 1, YouTube
`PcaO3aKsOV8`).** This is a real 2026 onboard of the W17 at Baku, so it's the target for the onboard shot
and for what the track looks like at speed, corner by corner. Never download or commit it, and never use its
frames as textures. Its sponsors are trademarks: flag any use in `AUDIT.md`. `audit/onboard_reference.json` maps every
2 s of the user's local copy (`russell-pole-720p.mp4`) to the lap fraction f, with what the wraps and
surroundings look like along the lap. Extract the frame nearest a shot's f into
`reel-studio/reference/baku-video-frames/` with its `extract_cmd` and compare with `audit/compare.py`.
SF-A (f ≈ 0.945) compares against `onboard_v100.jpg` as well as the photo.

**Secondary reference: "How to Master the Baku F1 Track!" (Nico Rosberg, YouTube `aLQVZijK0nM`).** This is
F1 *game* footage, not real video. Use it only for corner shapes, kerb and barrier placement and onboard
camera framing. Never use it as a realism target, and never take its sponsors (they are from an earlier
season; the 2026 photos win wherever they disagree). Never download or commit it. Useful there: red/white
kerbs at apexes with yellow painted lines, continuous wrapped walls following every corner, the narrow
sandstone castle section, the tree-lined boulevard, and the T-cam onboard view. If the user adds screenshots
of key corners to `reel-studio/reference/baku-video-frames/`, compare corner shots against them.

### Trademarks (user decision, 2026-11-30): real 2026 trackside branding is allowed
- **Only where it really was.** A brand goes only on the stretch where the 2026 onboard
  (`audit/onboard_reference.json`) or the 2026 photos show it, in the colours they show.
- **Clean artwork only.** Logos and wordmarks come from the brand's official press or media kit, or from
  Wikimedia Commons with its licence recorded, rebuilt as clean vector or texture artwork. Never crop or
  trace frames of the F1 video or the photos.
- **Logged.** `AUDIT.md` keeps a "Trademarks used" table: brand, where on the lap (f range), artwork
  source URL, date fetched, and the Blender object/material that carries it. A row without the object
  in the build, or without an official artwork URL, is a false claim.
- **No implied endorsement.** No F1, FIA or team logos as the reel's own branding. The car keeps the
  W17 model's existing livery. The reel's end card keeps "Unofficial fan project · not affiliated with
  Formula 1" (BAKU_REEL_PROMPT §2).
- The owner has accepted the trademark risk of publishing; the builder still flags anything unclear in `AUDIT.md`.
