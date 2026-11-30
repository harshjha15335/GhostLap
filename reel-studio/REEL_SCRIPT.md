# GhostLap · BAKU 2026: "ELEVEN SECONDS"
**Reel script v1 · 1:55 · vertical 1080×1920 · 30 fps · for approval (shot-planning gate 2)**

Built with the project's skills: `hook-scriptwriter` (desire hooks, a re-hook at 50 %, a loop ending),
`shot-planning` (beats → shots → render plan, approval gates), `story-bible` (locked look), and
`reference-reel-f1-cinematography`, `photorealistic-f1-environment`, `realistic-f1-cars-and-effects` and
`reel-quality-audit` (repo skills). It also covers the `video` and `social` platform and caption notes.
The real race is a **reconstruction from GhostLap's OpenF1 data**: real positions at 2 Hz, real lap times and
real incidents, rendered in Blender. No broadcast footage is used.

---

## 1. Story bible (locked; every shot reads from this)

**Logline.** The 2026 Azerbaijan Grand Prix told as a 2-minute action film: the man who built an 11-second
lead, the hunter from P8, the Safety Car that wiped it all out, a 0.196-second finish, and then
GhostLap asks "what if?"

**Tone.** A heist-film countdown: tense, kinetic, never cheesy. Every number on screen is real or
labelled "GhostLap simulation".

**Cast (cars; no driver faces, likenesses or voices)**
| id | Car | Locked descriptor |
|---|---|---|
| `RUS63` | Mercedes W17 #63 | The repo's W17 model, the model's own Mercedes livery, silver-black body with teal accents, #63, driver helmet in the cockpit only (no face) |
| `VER3` | Red Bull #3 | The same chassis in Red Bull 2026 team colour (season.json), Mercedes decals removed, #3 |
| `HAD6`, `ANT12`, `BEA87`, `NOR1`, `GAS10`, `COL43`, `ALB23`, field | Team colours from season.json, own numbers | The same model, team colour, no fake sponsors |
| `GHOST` | A simulated car | A translucent Fresnel shell: cyan `#00F0FF` = simulated run, pink `#FF2E93` = real reference run, always captioned "GhostLap simulation" |
| `SC` | Safety car | **Asset missing:** needs a CC0/CC-BY model (CONTRACT §2 / BAKU_REEL_PROMPT §1c) before shots S16–S17 |

**Locations** (f = lap fraction; look from `audit/onboard_reference.json` + the 2026 photos)
| id | Stretch | f | Look |
|---|---|---|---|
| `L-STRAIGHT` | Main straight and finish line | 0.85–1.00 | Purple wraps on the left, light blue on the right, a banner gantry, dashed lane lines, grandstands, tall glass towers |
| `L-T1` | Turn 1 | ~0.06–0.11 | Hard braking, red/white kerbs, wrapped walls; Norris and Gasly stopped here on lap 36 |
| `L-T23` | Turns 2–3 | 0.10–0.18 | Yellow wraps, low sun straight down the street |
| `L-PHOTO` | The 2026 photo street | ~0.25–0.28 | Navy wraps, ornate white stone building with round corner bays, plane trees, purple screens |
| `L-CASTLE` | Old City castle section | 0.41–0.47 | Narrowest part, old stone wall, navy wraps |
| `L-BLVD` | Seafront boulevard run | 0.70–0.84 | Fast, open, trees, seafront |
| `L-AERIAL` | Baku from above | — | Caspian, Flame Towers, Old City walls, the whole circuit |
| `L-APP` | GhostLap app | — | Real screen captures of the app (Race Lab, What If, Teams/inspection); no mock-ups |

**Light.** The real race time: 2026-09-26 15:00 local (+04:00), dry, sun ~37° up from the WSW (proven by `sun.py`).
Warm, high contrast, flare when the camera faces the sun (S5, S11).

**Style.** Blender Cycles, AgX, real lenses (24–200 mm), true motion blur at 180°, shallow DoF on teles and
macros. Grade: warm highlights, teal shadows, no crushed blacks. Fonts: Anton (titles), Inter (body),
JetBrains Mono (data). Accent bar `#FF2E93` (cyan for anything simulated). Titles sit top-left with an
accent bar (ref A). Big centred all-caps for chapter slams (ref B).

**Rules.**
1. Screen direction: cars travel left-to-right on chase shots of the main straight (keeps the eye flowing to the finish).
2. No real-person likeness: drivers appear only as helmets inside cars; names are text.
3. Real 2026 trademarks only where the onboard and photos show them (CONTRACT §8).
4. Every simulated frame carries "GhostLap simulation"; every reconstruction carries "Reconstruction · real timing data" (small, bottom-left, first appearance of each sequence).
5. Never show a fact that isn't in the fact sheet (§6).

---

## 2. Hooks (hook-scriptwriter)

1. **Outcome-led:** "Russell won Baku by **0.196 seconds**, after a Safety Car wiped out an 11-second lead."
2. **Contrarian / mistake-led (CHOSEN):** "An eleven-second lead in Baku isn't safe. **Lap 31** proved it."
3. **Case-study-led:** "Lap 30: eleven seconds ahead. Lap 38: half a second. This is Baku."

Hook 2 opens the reel because it states a stake and a timeframe and drops the viewer straight into the
danger. Hook 1's number (0.196) is held back as the climax payoff.

---

## 3. Beat sheet (≈ 1:55 total)

| # | Time | Beat | Emotional turn |
|---|---|---|---|
| B1 | 0:00–0:05 | Cold open: the threat | calm, then dread |
| B2 | 0:05–0:09 | Title slam over Baku | awe |
| B3 | 0:09–0:20 | Pole and lights out | control |
| B4 | 0:20–0:32 | The hunter: Verstappen from P8 (and Antonelli from P16) | threat rising |
| B5 | 0:32–0:42 | The lead grows: 11.5 s; the walls start taking cars | false security |
| B6 | 0:42–0:58 | **Re-hook / catastrophe:** Albon stops, Safety Car, lead erased, Turn 1 carnage | shock |
| B7 | 0:58–1:20 | Showdown: 13 laps, half a second, finish by 0.196 s | climax, release |
| B8 | 1:20–1:24 | Glitch: "But what if…?" | twist |
| B9 | 1:24–1:45 | GhostLap: Race Lab replay → What If ghost race | empowerment |
| B10 | 1:45–1:55 | Stats, inspection, CTA, loop | invitation |

---

## 4. Timed script & shot table

VO ≈ 245 words at ~130 wpm. Captions are word-timed, 2–4 words per page, with the keyword in pink.
"Engine" says where each shot is made: **BL** = Blender (Cycles), **APP** = a real screen capture of the GhostLap
app, **RM** = Remotion graphics. Race times come from `baku.json` lap times plus `baku.pos.bin` positions (§4c motion rules).

### B1 · Cold open (0:00–0:05)
| Shot | Time | Engine | Location / data | Camera & action | On-screen text | VO | SFX / music |
|---|---|---|---|---|---|---|---|
| S1 | 0:00–0:02.5 | BL | L-STRAIGHT, lap 30, RUS63 alone | Low trackside lock-off 0.8 m high, 35 mm. RUS63 rips past at full speed and the camera whips to follow | `11.5 s` (huge, pink bar), sub: `LEAD · LAP 30` | "An eleven-second lead in Baku…" | Engine pass-by (doppler), sub-bass hit |
| S2 | 0:02.5–0:05 | BL | L-STRAIGHT, lap 31 | Same lens, now looking up the straight: yellow light panels, the SC light bar flashing in the distance, the field bunching | `LAP 31` | "…isn't safe. Lap thirty-one proved it." | Siren-like synth rise, music cuts to silence on "proved it" |

### B2 · Title slam (0:05–0:09)
| S3 | 0:05–0:09 | BL + RM | L-AERIAL, 15:00 light | Drone dive from above the Caspian toward the Flame Towers and Old City; the circuit line draws itself in pink with turn numbers | Centred: `BAKU 2026` / small spaced: `51 LAPS · WALLS EVERYWHERE` | (none) | Big braam + whoosh; music theme starts (heartbeat pulse) |

### B3 · Pole and lights out (0:09–0:20)
| S4 | 0:09–0:12 | BL | L-STRAIGHT → L-T1, onboard | Onboard behind the halo, W17 cockpit (asset gap: the cockpit needs a model, else use T-cam above the airbox); framing matches `onboard_v010` | `POLE · 1:42.562` (source: F1 pole-lap video) | "Russell. Pole position." | Engine high revs |
| S5 | 0:12–0:14.5 | BL | L-STRAIGHT, grid, lap 1 start | Low front shot across the grid, 22 cars in real grid slots, start lights going out 5→0 | `LIGHTS OUT` | "Lights out." | Five beeps, then silence, then a wall of engines |
| S6 | 0:14.5–0:17 | BL | L-T1, lap 1 | Apex camera at T1: RUS63 turns in first, the field funnels behind | `P1 · RUSSELL` | "He's gone into turn one first…" | Tyre squeal, crowd roar bed |
| S7 | 0:17–0:20 | BL | L-T23, lap 1 | Chase cam low behind RUS63 into the sun on T2–3, lens flare, yellow wraps | `+1.4 s · LAP 1` | "…and he's already pulling away." | Music drives |

### B4 · The hunter (0:20–0:32)
| S8 | 0:20–0:22.5 | BL | L-STRAIGHT, lap 2 | Side-on long lens: VER3 out-drags HAM on the straight (real pass, lap 2) | `VER · P8 → P6` | "But behind him, someone's hunting." | Whoosh on the pass |
| S9 | 0:22.5–0:25 | BL | Real place of the lap-3 pass (from positions) | Low trackside: VER3 dives past NOR1 | `P5` | "Norris…" | Hit |
| S10 | 0:25–0:27.5 | BL | Real place of the lap-4 pass | Chase cam: VER3 past LEC | `P4` | "Leclerc…" | Hit |
| S11 | 0:27.5–0:30 | BL | Real place of the lap-7 pass | Apex camera, sun flare: VER3 takes HAD6 | `P3 · LAP 7` | "Hadjar. Third by lap seven." | Hit + riser |
| S12 | 0:30–0:32 | BL + RM | L-BLVD | Fast fly-by of ANT12; a mini position ticker counts 16 → 9 | `ANTONELLI · P16 → ?` (pink question mark) | "And Antonelli's carving through from sixteenth." | Quick whoosh |

### B5 · The lead grows (0:32–0:42)
| S13 | 0:32–0:36 | BL + RM | L-CASTLE, lap 20 | Over-the-wall crane shot, RUS63 threading the castle alone; a big gap counter ticks 5.3 → 8.7 → 11.5 (laps 10/20/30) | `+11.5 s` | "Lap after lap, Russell builds a lead. Eleven and a half seconds." | Heartbeat slows (false calm) |
| S14 | 0:36–0:39 | BL | Real stop points: Stroll lap 8 (~0.63), Alonso lap 21 (~0.03, off line) | Two fast cuts of stopped cars, yellow marshal panels, dust settling | `OUT · STROLL L8` / `OUT · ALONSO L21` | "But Baku doesn't forgive." | Metal crunch (soft), silence beat |
| S15 | 0:39–0:42 | BL | Albon's real stop, lap 30 (~0.35, on track) | Low trackside: ALB23 rolls to a stop, marshal panels go yellow | `LAP 30 · ALBON STOPS` | "Lap thirty. Albon stops on track." | Music drops out, wind only |

### B6 · Re-hook / catastrophe (0:42–0:58)
| S16 | 0:42–0:45 | BL | L-STRAIGHT, lap 31 (**needs SC model**) | The SC pulls out, light bar strobing; the camera tracks it from the pit exit | `SAFETY CAR` (pink bar slams in) | "Safety car." | Siren synth, sub-drop |
| S17 | 0:45–0:49 | BL + RM | Aerial over the field, laps 31–38 | Top-down: the field compresses behind the SC; the GhostLap gap graph overlays and plummets 11.5 → 0.47 | `11.5 s → 0.47 s` | "Eleven seconds… gone." | Gap counter ticks like a bomb timer |
| S18 | 0:49–0:53 | BL | L-T1, lap 36, real stop points (NOR ~0.05, GAS ~0.11) | Low wide shot at T1: debris and dust, two cars stopped against the walls, yellow flags | `TURN 1 · NOR · GAS · COL` / `2 CARS OUT` | "Turn one. Norris, Gasly, Colapinto. Two cars destroyed." | Impact hit, debris rattle |
| S19 | 0:53–0:55 | RM | Stewards card | Clean typographic card (no FIA logo) | `10-SECOND PENALTY · COLAPINTO` · `7 DNFs` | "Seven cars out." | Gavel-like hit |
| S20 | 0:55–0:58 | BL | L-STRAIGHT, restart lap 39, onboard RUS63 mirror | Close on the W17 mirror: VER3 filling it, 0.5 s behind | `13 LAPS · 0.5 s` | "Thirteen laps. Verstappen is right there." | **Re-hook beat:** silence, then a single heartbeat |

### B7 · Showdown (0:58–1:20)
| S21 | 0:58–1:01 | BL | L-STRAIGHT, lap 39 restart | Low front tele: RUS63 and VER3 nose-to-tail at the restart, heat haze | `RESTART` | "Green flag." | Engines explode back, music full |
| S22 | 1:01–1:04 | BL | L-CASTLE, lap ~42 | Over-the-wall: VER3 in RUS63's gearbox through the castle | `GAP 0.6 s` | "Into the castle. Six tenths." | Tyre and wall scrape SFX |
| S23 | 1:04–1:07 | BL | L-BLVD, lap ~45 | Chase drone low: two cars flat out, sparks off the planks | `GAP 0.6 s · LAP 45` | "He can't shake him." | Riser |
| S24 | 1:07–1:10 | BL + RM | L-T23, lap 49 | Onboard RUS63, lap timer graphic purple | `FASTEST LAP · 1:44.916` | "Fastest lap of the race. Lap forty-nine." | Purple-sector ping |
| S25 | 1:10–1:13 | BL | L-PHOTO street, lap 51 | Low trackside past the white stone building (photo match): both cars blur past | `FINAL LAP` | "Final lap." | Music to max tension |
| S26 | 1:13–1:16 | BL | L-BLVD → L-STRAIGHT, lap 51 | Side tele tracking both cars, speed-ramp in, the gap counter ticks down | `0.5 … 0.4 … 0.3` | (breath) | Ticking accelerates |
| S27 | 1:16–1:20 | BL + RM | Finish line, lap 51 | Low line camera, then freeze-frame at the line, slow push-in | Huge: `0.196 s` / sub: `RUSSELL WINS · VER P2 · HAD P3` | "Russell wins. By zero-point-one-nine-six seconds." | Hard cut to silence on "wins", then crowd roar |

### B8 · The twist (1:20–1:24)
| S28 | 1:20–1:24 | RM | Glitch transition | The finish freeze-frame glitches (scanlines, RGB split); the cyan ghost shell outlines VER3 | Centred: `BUT WHAT IF…?` (cyan bar) | "But what if Verstappen had stopped just once?" | Tape-stop, digital glitch |

### B9 · GhostLap (1:24–1:45)
| S29 | 1:24–1:28 | APP | **Race Lab** (real capture) | Screen capture: timeline scrubbed to the Safety Car; 22 real-position cars on the 3D track | `GHOSTLAP · RACE LAB` | "This is GhostLap. Every car, every lap, from real timing data." | UI clicks, soft synth |
| S30 | 1:28–1:31 | APP | Race Lab, Turn 1 lap 36 | Zoom to T1; the real trajectories draw in | `REAL DATA · OPENF1` | "Rewind any moment." | Whoosh |
| S31 | 1:31–1:35 | APP | **What If** strategy editor | Cursor removes VER's second stop; the simulation runs | `WHAT IF: VER ONE STOP` | "Change the strategy…" | Click, processing hum |
| S32 | 1:35–1:40 | BL (or APP 3D view) | L-STRAIGHT, final lap | Cyan GHOST (VER sim) passes the pink real RUS63 reference; both clearly labelled | `P2 → P1 · −16.33 s` / `GHOSTLAP SIMULATION` | "…and watch the race rewrite itself." | Rising synth, whoosh as the ghost passes |
| S33 | 1:40–1:45 | APP + BL | What If: Bearman | Second scenario card; BEA ghost climbs | `BEA · P9 → P3 · −28.73 s` / `GHOSTLAP SIMULATION` | "Bearman's one-stop gamble? Ninth becomes third." | Hit |

### B10 · Payoff and loop (1:45–1:55)
| S34 | 1:45–1:48 | APP | Inspection view (exploded car, real app feature) | The car explodes into its 8 sub-assemblies and reassembles | `INSPECT EVERY CAR` | "Inspect every car." | Mechanical clicks |
| S35 | 1:48–1:51 | APP | Drivers / Teams stats | A fast scroll of season stats, ending on ANTONELLI `P16 → P5` | `ANTONELLI · P16 → P5` | "Antonelli? Sixteenth to fifth." | Hit |
| S36 | 1:51–1:55 | RM + BL | L-STRAIGHT, lap 30 (the same frame as S1) | End card over the S1 plate: logo, `LINK IN BIO`; small credits line; the last frame matches S1's first | `GHOSTLAP` / `REWRITE THE RACE` / `Unofficial fan project · not affiliated with Formula 1` | "So next time someone says eleven seconds is safe…" (→ loops into S1: "An eleven-second lead in Baku…") | Engine pass-by begins, matching S1 |

**Loop ending.** "So next time someone says eleven seconds is safe…" runs straight into the opening line,
"An eleven-second lead in Baku isn't safe." The S36 plate is S1's first frame, so the cut is invisible.

---

## 5. Where the app is integrated (and why there)

| Moment | What | Why there |
|---|---|---|
| S13, S17 (light touch) | GhostLap's gap graph and counter styling as the on-screen data layer | Plants the brand as "the thing that explains the race" before it's named |
| S28 | Glitch from the real finish into the cyan ghost | The twist turns the climax into a question only the app answers |
| S29–S31 | Real Race Lab and What If screen captures | Shows the product actually working; no mock UI |
| S32–S33 | The ghost race in 3D, labelled simulation | The emotional payoff: you get to win the race |
| S34–S35 | Inspection and stats | Breadth: "it's a whole debrief, not one trick" |
| S36 | CTA "Rewrite the race", link in bio | One action |

The actual race appears in S1–S27: 27 of 36 shots, about 70 % of the runtime. All of it is reconstructed
from real data. Every reconstruction sequence's first frame carries "Reconstruction · real timing data".

---

## 6. Fact sheet (every claim and its source)

| On screen / VO | Value | Source |
|---|---|---|
| Russell's lead at lap 30 | 11.5 s (11.548) | `baku.json` cumulative lap times |
| Safety Car | laps 31–38 | `baku.json` events (SC) |
| Gap after the SC | 0.47 s (lap 38) | `baku.json` lap times |
| Verstappen's climb | grid P8; passes HAM L2 (P6), NOR L3 (P5), LEC L4 (P4), HAD L7 (P3) | `baku.json` OVERTAKE events, gridPosition |
| Antonelli | grid P16 → finish P5 | gridPosition / result |
| Retirements | 7 DNFs; Stroll L8, Alonso L21, Albon L30, Norris and Gasly L36, Colapinto L37, Bottas L50 | `baku.json` DNF events + positions |
| Turn 1 incident | Norris, Gasly, Colapinto; Colapinto 10-second penalty | `baku.json` stewards messages |
| Restart | lap 39, 13 laps to go | SC laps 31–38, 51 laps |
| Fastest lap | Russell, lap 49, 1:44.916 | `baku.json` FASTEST_LAP |
| Winning margin | 0.196 s | `baku.json` summary |
| Podium | RUS, VER, HAD | `baku.json` results |
| Pole lap time | 1:42.562 | FORMULA 1 "George Russell's Pole Lap · 2026 Azerbaijan GP" video (on-screen) |
| What If: VER | P2 → P1, −16.33 s, second stop removed | GhostLap simulator (from `reel-studio/README.md`). **Re-run in the app before render and use the app's numbers** |
| What If: BEA | P9 → P3, −28.73 s, one-stop | GhostLap simulator, re-run before render |

Not claimed, because it isn't in the data: who "should have" pitted, team radio, driver emotions, any second
safety car, the exact wall each car hit.

---

## 7. Production plan (shot-planning stages 3–6, adapted to Blender)

- **Blender shots (27).** Built by the contract pipeline (`reel-studio/blender/`). Each shot has an id, a race-time window,
  cars and camera in `data/shots.json`, and is rendered as an image sequence then encoded. **Gate:** SF-A/B/C
  style frames approved first (CONTRACT §3 STOP 2), and every shot passes the `reel-quality-audit` and §8
  visual sign-off.
- **App captures (7).** Recorded from the running app (`npm run dev`) at 1080×1920 in device emulation, scripted
  with Playwright for smooth, repeatable cursor moves (`video` skill: screen recording path). No mock UI.
- **Remotion (graphics + edit).** Titles, captions, counters, the glitch, and the end card are laid out over the
  clips with `<OffthreadVideo>`.
- **Assets still missing** (BAKU_REEL_PROMPT §1c): safety car (S2, S16, S17), W17 cockpit (S4, S20, S24;
  fallback: T-cam), marshal figures (S14, S15; fallback: light panels only), debris and dust FX (S18).
- **Render estimate.** About 27 BL shots × ~2.7 s × 30 fps ≈ 2,200 frames. At the measured CPU baseline (51 s for the
  default cube; the real scene is several times slower) that's days on the laptop. On a rented GPU at an estimated
  ~10–40 s/frame it's ~6–24 GPU-hours. **No final render until the user approves the estimate** (shot-planning
  "no auto-spend").
- **Voice-over.** The script above, recorded by the user or TTS (gate: the user approves the voice first). Captions are
  word-timed from the final audio.
- **Music.** An original or royalty-free licensed action track (no F1 theme, no copyrighted songs); stems so the
  bed can duck under the VO.

## 8. Post copy (social)

**Caption:** Eleven seconds ahead. Then the Safety Car came out. 🏁 Baku 2026, rebuilt from real timing data,
and then we asked: what if Verstappen had stopped just once? Rewrite any race in GhostLap (link in bio).
**On-screen first frame text:** `11.5 s LEAD · LAP 30`
**Hashtags:** #F1 #AzerbaijanGP #BakuGP #F1Strategy #GeorgeRussell #Verstappen #F1Data
**Platforms:** IG Reels, TikTok and YouTube Shorts (all within 2:00; keep text in the safe zones from the
cinematography skill).

## 9. Approval gates
1. **Gate 1 (now):** approve this script and the bible (hook choice, beats, facts).
2. **Gate 2:** voice (TTS sample or your recording) and the music track.
3. **Gate 3:** style frames SF-A/B/C (already in the contract).
4. **Gate 4:** render estimate and GPU plan, then the full build.
