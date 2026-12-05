# GhostLap reel: "LANCE PARKED IT"
**Brain-rot story reel · 1:55 · vertical 1080×1920 · 30 fps · script v2 (replaces every earlier reel idea)**

A fictional Grand Prix narrated by a Lance Stroll fan, told in the "brain-rot story ad" format of the
reference recording (deadpan fast narration, low-poly 3D, one big word on screen at a time, phone-screen
cutaways). It ends with a full, real GhostLap website demo.

> **The race is fiction.** Every event in Part 1 is made up for comedy. The website demo in Part 2 is
> real: real pages, real 2026 data, no mock UI.

---

## 0. Where each skill was used

| Skill | Where it shows up in this script |
|---|---|
| **copywriting** | §1 diagnosis (your sketch is "Situation B": a real voice, so I kept your jokes and words such as *stinky-ass tractor*, *snooze fest*, *shit-ass team*); §7 tagline (three options run through its three-question gate and swap test) and the CTA; the demo captions are short and specific (one feature per line) |
| **hook-scriptwriter** | §3 three desire-hook variations (outcome, contrarian, case-study) and the pick; ~150 wpm narration with lines of 12 words or fewer; a visual change every 2–3 s; a **re-hook at 50 %** (0:30, the record scratch); a **loop ending** that rolls into hook #1 (§5) |
| **story-bible** | §2: locked descriptors for the fan, the cars and the places, plus the style and the rules every shot copies |
| **shot-planning** | §4–§6 beats with an emotional turn per beat, a shot table with an id, duration, camera, VO and SFX per shot, and §10 approval gates with "no auto-spend" before rendering |
| **reference-reel-f1-cinematography** (repo) | Safe zones (nothing in the top 220 px, right 140 px or bottom 260 px), word-timed captions with a pink keyword, cutting on motion, never a still frame longer than 0.5 s |
| **social** | §8: three hooks firing at once in the first second (visual + verbal + text), the caption, hashtags, the platform cut-downs, and posting notes |
| **video** | §9 production approach: programmatic video (Remotion with @remotion/three, which the repo already has) for the story scenes, a scripted Playwright screen recording for the demo, TTS narration, and the sound handled on the platform. Plus the "reverse-engineer a viral edit" method applied to your reference recording (§9.1) |
| **marketing-psychology** (light) | The pattern interrupt at the re-hook, the payoff of "you skip the boring race", and "Unless you're a Stroll fan" as an identity joke that drives comments |

## 1. Copy diagnosis (copywriting)
**Situation B:** your sketch has a clear voice (unhinged F1-Twitter fan, swearing, running jokes about Aston
Martin, Ferrari strategy and the FIA). My job is to keep it, tighten the order so every beat causes the next,
and fix the one logic gap:

- **Gap fixed:** "you can still see it on GhostLap" doesn't work for a race that never happened. New
  bridge: *"Thank god this race was fake. Every real 2026 race is on GhostLap."* Then the demo opens on
  the **real** Madrid race, which ties straight back to your Madrid joke.

## 2. Story bible (locked)

**Logline:** A Lance Stroll superfan narrates the dumbest Grand Prix ever, where his hero's broken Aston
Martin accidentally decides the whole race.

**Tone:** Deadpan, chaotic, affectionate roast. The narrator *loves* Lance; everyone else gets roasted.

**Cast**
| id | Who | Locked descriptor (every shot copies this) |
|---|---|---|
| `FAN` | The narrator (fictional, not a real person) | Low-poly teen, messy dark hair, oversized Aston Martin-green hoodie with a big "18" on the back, wired earphones, bedroom lit by an RGB strip, a #18 poster on the wall |
| Cars | Every driver | GhostLap's own low-poly F1 car (`F1Car` / `ProceduralCar`), in team colours from `season.json` with race numbers. **Drivers appear only as helmets in cockpits; no faces, no likenesses** |
| `STR18` | Lance's car | Aston-green "tractor": the same car, plus a puff of black smoke, a wobbling wheel, and a "STINKY" air-freshener tree dangling from the halo |
| `RADIO` | Team radio cards | A black card with a waveform; the text is the joke (clearly fictional); swears bleeped |
| `STEWARDS` | Stewards' desk | A low-poly desk with a gavel and a paper "PENALTY" stamp (no FIA logo) |

**Locations:** `BEDROOM` (the fan's room), `CIRCUIT` (a made-up city circuit at golden hour, low-poly
buildings, walls with generic wraps), `PITLANE`, `PITWALL` (Ferrari-red pit wall, the pit wall only), `PHONE` (the fan's
phone screen, where GhostLap appears).

**Style:** The low-poly look of the reference: flat-shaded, saturated, soft shadows, slightly tilted
camera. Captions: one word at a time, huge, white with a black outline, centred at ~60 % height, with the
keyword in GhostLap pink `#FF2E93`. Real-app shots use GhostLap's own fonts and colours.

**Rules:**
1. A "FICTIONAL RACE · SATIRE" tag appears top-left for the whole of Part 1 (small but readable).
2. No real team or F1/FIA logos; team identity comes from colour only. No real-person faces.
3. Radio lines are obviously fictional jokes, never presented as real quotes.
4. Part 2 shows only real app screens and real data.

## 3. Hooks (hook-scriptwriter)
1. **Outcome-led:** "Lance Stroll won his team zero points and still decided the whole race."
2. **Contrarian (CHOSEN):** "POV: Lance Stroll just decided an entire Grand Prix. By parking."
3. **Case-study-led:** "One parked Aston. One penalty for a dirty look. One overtake. Zero strategy."

**Why #2:** it names a specific subject (Lance), a surprising outcome (decided the race) and a twist (by
parking) in under 2 seconds, and it sets up the loop ending.

**First second (social: three hooks at once):** **visual** the fan headbangs in his #18 hoodie as the song
drops; **verbal** "POV: Lance Stroll just decided an entire Grand Prix…"; **text** `POV: LANCE DECIDED THE GP`.

## 4. Beat sheet (shot-planning)
| # | Time | Beat | Emotional turn |
|---|---|---|---|
| B1 | 0:00–0:05 | The fan, the song, the hook | hype |
| B2 | 0:05–0:13 | The Aston dies and parks in reverse | glee, then disbelief |
| B3 | 0:13–0:17 | Ocon penalised for a dirty look | absurd |
| B4 | 0:17–0:25 | Safety car: Russell pitted a lap too early; Kimi pits and leads | chaos |
| B5 | 0:25–0:30 | The pack bunches: Kimi, George, Max right behind | tension |
| B6 | 0:30–0:38 | **RE-HOOK:** Ferrari's "masterclass": no stop, Leclerc takes out Hamilton | pattern interrupt |
| B7 | 0:38–0:45 | Safety car in; one lap later Alonso's Aston shuts down | sad trombone |
| B8 | 0:45–0:53 | McLaren swap: "the only overtake of the race" | peak absurd |
| B9 | 0:53–1:00 | FIA "loved it", going to Madrid; bridge to GhostLap | punchline, then turn |
| B10 | 1:00–1:50 | Full GhostLap website demo (real) | "oh, that's actually cool" |
| B11 | 1:50–1:55 | Tagline, CTA, loop | invite |

## 5. Part 1: the story (0:00–1:00) · fictional race

The VO is the fan's voice: deadpan, fast (~150 wpm), Gen-Z cadence. Captions show the VO one word at a time;
**bold** words are pink. Swears are bleeped in the clean cut (§8).

| Shot | Time | VO (fan) | On screen | Visual / camera | SFX / music |
|---|---|---|---|---|---|
| S1 | 0:00–0:02.5 | "POV: Lance Stroll just decided an entire **Grand Prix**." | `POV: LANCE DECIDED THE GP` + tag `FICTIONAL RACE · SATIRE` | `BEDROOM`: quick push-in on `FAN` headbanging, phone in hand, RGB lights pulsing | "iPhone Kupi" drops (platform sound, §9) |
| S2 | 0:02.5–0:05 | "By **parking**." | `BY PARKING` | Hard cut: `STR18` reversing into a wall gap, hazard lights blinking, the camera tilting like the reference | Reverse beep-beep-beep |
| S3 | 0:05–0:08 | "So I'm blasting iPhone Kupi, watching my king…" | `MY KING` | `FAN` on his bed with a tiny shrine of #18 merch; the TV shows `STR18` running dead last | Song continues under the VO |
| S4 | 0:08–0:10.5 | "…and his stinky-ass **tractor** of a car just gives up." | `TRACTOR` | `STR18` coughs black smoke, a wheel wobbles, the "STINKY" air freshener swings | Tractor engine sputter, then a death rattle |
| S5 | 0:10.5–0:13 | "So he parks it. In **reverse**." | `IN REVERSE` | Top-down: the car reverses neatly into a run-off "parking spot"; a painted "RESERVED 18" appears on the ground | Car door "chirp" lock sound |
| S6 | 0:13–0:15 | "Meanwhile Ocon gets **five seconds**…" | `+5 SECONDS` | `STEWARDS` slam the stamp: "OCON · 5 s" | Gavel slam |
| S7 | 0:15–0:17 | "…for looking at Lance **funny**." | `LOOKING FUNNY` | Ocon's car (team colour) side-by-side with the parked Aston, a cartoon side-eye 👀 bubble over its helmet | Vine-boom |
| S8 | 0:17–0:19 | "Lance brings out the **safety car**." | `SAFETY CAR` | The safety car's light bar strobing as it leaves the pit exit | Siren synth |
| S9 | 0:19–0:21.5 | "George pitted **one lap ago**." | `ONE LAP AGO` | `PITLANE`: George's car (Mercedes colours, #63) just leaving the pit box, the replay timestamp "1 LAP AGO" | Rewind tape sound |
| S10 | 0:21.5–0:23 | "He's **cursing**." | `CURSING` | `RADIO` card: "#63: [BLEEP] [BLEEP] LANCE" (waveform going wild) | Long bleep |
| S11 | 0:23–0:25 | "Kimi pits under the safety car. Leads the **GP**." | `KIMI LEADS` | Kimi's car (#12) shoots out of the pit lane into first, a P1 tower graphic | Whoosh + "ding" |
| S12 | 0:25–0:27.5 | "The safety car **bunches** everyone up…" | `BUNCHED` | Drone: the pack compresses behind the safety car like an accordion | Accordion squeeze SFX (comic) |
| S13 | 0:27.5–0:30 | "…George second, Max right up his **gearbox**." | `MAX IS RIGHT THERE` | Low chase: #3 (Red Bull colours) inches from #63's rear wing | Heartbeat |
| S14 | 0:30–0:32 | **(RE-HOOK)** "And then Ferrari had an **idea**." | `FERRARI HAD AN IDEA` | Record-scratch freeze; zoom onto `PITWALL`, the strategists' low-poly heads all turning at once | Record scratch, silence |
| S15 | 0:32–0:34.5 | "Strategic **masterclass**: don't pit either car." | `MASTERCLASS` | A whiteboard with "PLAN A: NO", "PLAN B: ALSO NO" | Sad kazoo |
| S16 | 0:34.5–0:38 | "Leclerc takes out **Hamilton**." | `LECLERC → HAMILTON` | Slow-mo: two red cars touch at a hairpin and spin together, a cartoon "BONK" | Bonk, crowd "ohhh" |
| S17 | 0:38–0:40.5 | "Safety car comes in. One lap later…" | `ONE LAP LATER` | The safety car peels into the pit lane, the field accelerates | Engines rev up |
| S18 | 0:40.5–0:43 | "…Fernando's Aston **shuts down** too." | `SHUTDOWN` | Alonso's Aston (#14) rolls to a stop, the dash screen flashing "LOL" | Windows shutdown chime |
| S19 | 0:43–0:45 | "Now he's contemplating why he joined this **shit-ass team**." | `WHY DID I JOIN` | Close on the stationary car, a thought bubble over the helmet with a contract and a question mark, rain cloud overhead | Sad violin (3 notes) |
| S20 | 0:45–0:48 | "McLaren asks Piastri to let Lando **through**…" | `TEAM ORDERS` | `RADIO` card: "Oscar, please let Lando by 🙏" | Radio beep |
| S21 | 0:48–0:50.5 | "…even though he's a **pit stop ahead**." | `A PIT STOP AHEAD` | Split timing tower: #81 shown a full pit stop clear of #4, a big "?" | Confused "huh?" |
| S22 | 0:50.5–0:53 | "That was the **only overtake** of the race." | `ONLY OVERTAKE` | Papaya car #4 slides past #81 in slow motion with a fake trophy confetti burst | Celebration air horn, then cricket chirps |
| S23 | 0:53–0:56 | "FIA loved it. Building another track like this in **Madrid**." | `MADRID` | `STEWARDS` desk: a low-poly official stamps "APPROVED" on a blueprint of a squiggly track | Stamp, cash register |
| S24 | 0:56–1:00 | "You're obviously not watching this whole **snooze fest**. Good news: this race was **fake**. Every real 2026 race is on GhostLap." | `SNOOZE FEST` → `FAKE` → `GHOSTLAP` | `FAN` falls asleep, phone slides onto his face; the phone lights up with the GhostLap landing page. Transition: zoom INTO the phone screen | Snore, then a GhostLap UI "whoosh" as the song switches to an instrumental bed |

## 6. Part 2: the website demo (1:00–1:50) · real

Recorded from the real site in mobile view (1080×1920), smooth scripted scrolling and taps, on the **real
2026 Spanish GP at Madring**. VO switches to an excited "OK, but this is actually sick" tone. Captions are
2–4 words per page here (easier to read over UI).

> **Verify before recording:** every feature named below exists in the code (the labels come from the
> components), but the exact taps and the What If result must be checked in the running app. Use whatever
> the app really shows; never edit numbers.

| Shot | Time | Page / feature (route) | Action | VO | Caption |
|---|---|---|---|---|---|
| D1 | 1:00–1:04 | **Landing** (`/`) | The 3D hero animates; slow scroll through the scroll-driven 22-car flow | "This is GhostLap. Every 2026 race, rebuilt in 3D from real timing data." | `EVERY RACE · IN 3D` |
| D2 | 1:04–1:08 | **Circuits** (`/circuits`) | Calendar hero, then tap the Madring card; the circuit inspector spins the track | "Pick any circuit…" | `EVERY CIRCUIT` |
| D3 | 1:08–1:11 | **Circuits → qualifying analysis** | Swipe to quali: knockout lines, pace steps | "…see how qualifying actually went." | `QUALI, EXPLAINED` |
| D4 | 1:11–1:16 | **Race Lab** (`/replay` → `/replay/madring`) | Pick the Madrid race; the 3D replay starts with all 22 cars at their real positions; the live-timing tower updates | "Then watch the whole race. Real positions, every car, every lap." | `THE REAL RACE` |
| D5 | 1:16–1:19 | Replay: **chapters / auto-cut** | Tap "auto-cut to incidents and the safety car"; it jumps to the VSC (laps 14–15) | "Skip straight to the chaos." | `SKIP TO THE CHAOS` |
| D6 | 1:19–1:23 | Replay: **camera + telemetry views** | Focus-car telemetry, then toggle airflow / dirty air, then the thermal tyre view | "Follow any car. See its dirty air. See its tyres cook." | `DIRTY AIR · TYRE HEAT` |
| D7 | 1:23–1:26 | Replay: **battle analysis** | Open battle analysis and the "gap at the line" chart | "Who was actually faster in every fight." | `BATTLE ANALYSIS` |
| D8 | 1:26–1:31 | Replay: **What If? strategy simulator** | Open the drawer, tap a one-tap scenario; the ghost car appears; the "reality vs ghost" running-position chart draws; the verdict shows | "And the best part. Change the strategy, and a ghost car races the real one." | `WHAT IF?` / `GHOSTLAP SIMULATION` |
| D9 | 1:31–1:34 | What If: **build your own** | Drag a pit stop into the safety car pit window and rerun | "Fix Ferrari's strategy yourself. Someone has to." | `FIX FERRARI` |
| D10 | 1:34–1:37 | Replay: **stewards' desk** | Penalties & warnings, retirements, incidents for the race | "Every penalty. Every retirement." | `STEWARDS' DESK` |
| D11 | 1:37–1:40 | Race facts: overtakes | The "races with the most overtakes" view, scrolled to Madrid | "Real Madrid had thirty-eight overtakes. Second-fewest of the year." | `38 OVERTAKES` |
| D12 | 1:40–1:44 | **Teams** (`/teams` → Aston Martin) | The exploded car splits into its parts; blueprint; parts allocation | "Blow up any car, part by part." | `EVERY PART` |
| D13 | 1:44–1:47 | **Teams → charts** | Points progression vs rivals | "Team form, race by race." | `TEAM FORM` |
| D14 | 1:47–1:50 | **Drivers** (`/drivers` → STR) | Lance's card and points chart | "And yes. Lance has a page." | `YES, LANCE TOO` |

Fact checked from the data: Madring 2026 had **38 overtakes, the second-fewest of 2026** (Monaco had 22), and a
VSC on laps 14–15.

## 7. Tagline and CTA (copywriting)
Options run through the three-question gate (can you picture it, can it be proven, could a competitor say it):

- **A (recommended): "Watch any F1 race in 3D. Then rewrite it."** You can picture it; it's provably true
  (3D replay + What If); and the swap test passes, because the "rewrite it" ghost simulator is GhostLap's own.
- **B: "Skip the snooze fest. Keep the chaos."** Fits this reel's voice perfectly, but it fails the swap test
  (any highlights site could say it). Use it as the caption line, not as the site tagline.
- **C: "The whole race in 3D. Plus the one where you call the strategy."** Specific, but long for an end card.

**End card (1:50–1:55):**
GhostLap logo · **"Watch any F1 race in 3D. Then rewrite it."** · `ghostlap` URL [NEED: the live website
URL] · small: `Fictional race in part 1 · satire · unofficial fan project, not affiliated with Formula 1`.

**CTA button text (website/link in bio):** "Open the Race Lab" (an action verb plus what you get).

**Loop line (VO, 1:50–1:55):** "So go watch it. Unless you're a Stroll fan." The cut lands on the fan
headbanging in S1: "POV: Lance Stroll just decided an entire Grand Prix."

## 8. Post package (social)
- **Caption:** Lance parked it in reverse and somehow decided the whole race. (This race is fictional. The
  3D replays of every real 2026 race are not.) Link in bio.
- **Hashtags:** #F1 #Formula1 #F1Memes #LanceStroll #AstonMartinF1 #F1Strategy #F1Twitter
- **Cuts:**
  - **TikTok:** the full 1:55 with bleeps optional. Add "iPhone Kupi" as the in-app sound.
  - **IG Reels:** the full cut, bleeped.
  - **YouTube Shorts:** the bleeped cut, title "Lance Stroll decided the whole Grand Prix (by parking)".
  - **A 45 s cut:** S1–S24 condensed plus D4, D8 and the end card, for paid tests.
- **First-hour engagement:** pin a comment "Which part actually happened in real life? Wrong answers only",
  and reply to the Stroll fans.

## 9. Production plan (video)
- **Story scenes (S1–S24):** **programmatic 3D in Remotion with `@remotion/three`** (already in
  `reel-studio/`), reusing the app's own low-poly `F1Car` / `ProceduralCar` and team colours. That gives the
  reference's look, renders fast on the laptop's CPU, and needs no GPU. The fan and the bedroom are simple low-poly
  models (CC0 assets, or built from primitives). The photoreal Blender pipeline isn't needed for this reel.
- **Website demo (D1–D14):** a **scripted Playwright recording** of the local app (`npm run dev`) at
  1080×1920 in mobile emulation, with smooth scroll and tap steps, a visible tap indicator and `--trace off`
  (the video skill's product-demo recording method). Re-record whenever the UI changes.
- **Voice:** TTS in a deadpan, fast "brain-rot narrator" voice (edge-tts or similar). The user approves a 10 s sample first.
  Captions word-timed from the audio.
- **Song "iPhone Kupi":** don't bake it into the master file. Export the reel with VO + SFX + a quiet
  placeholder bed, then add "iPhone Kupi" as the **platform's licensed in-app sound** on TikTok/Reels. That
  keeps the copyright with the platform's licence and avoids mutes and takedowns.
- **SFX:** from CC0 libraries (vine boom, bonk, shutdown chime-like sounds; use sound-alikes, not Microsoft's actual file).

### 9.1 Edit spec taken from your reference recording (video: reverse-engineer a viral edit)
Copied as *grammar only* (no assets): a cut every 2–3 s; one huge word per caption, centre-low; a slight
camera tilt and push on every shot; mid-story phone-screen inserts that show the product working *inside* the
story (here S24 → D1); a deadpan narrator over a music bed; the product name and store or website on the last card.

## 10. Approval gates (shot-planning)
1. **Now:** approve this script (hook, jokes, profanity level, tagline A/B/C).
2. A 10 s voice sample, plus the clean-vs-uncensored decision.
3. Style test: S2 (the parked Aston) and S16 (the Ferrari bonk) as two finished low-poly frames.
4. The demo recording (D1–D14) checked against the live app.
5. An animatic, then the final render (it's CPU-friendly, so no GPU spend is needed for this reel).
