# EDIT_SPEC: the reference's edit grammar, mapped onto "LANCE PARKED IT"

Method: the `video` skill's **reverse-engineer a viral edit** (`references/edit-anatomy.md`).
The reference is a third-party app ad (a 96.7 s low-poly "family story" that ends on a phone-app demo and an
App Store card). **Only the editing grammar is copied here.** None of its characters, script, assets, music or
brand are used. The recording is not committed; frames were extracted to a scratch folder for analysis only.

## How it was measured

```bash
ffprobe ref.mp4                                   # 476×848, 30 fps, 96.70 s, AAC track
ffmpeg -i ref.mp4 -vf "select='gt(scene,0.25)',showinfo" -an -f null -    # 50 cut events
ffmpeg -i ref.mp4 -vf "fps=1,scale=190:-1,drawtext=…,tile=10x5" sheet_%d.png   # 1 fps contact sheets
ffmpeg -ss 0 -t 6 -i ref.mp4 -vf "fps=6,crop=476:110:0:600,tile=6x6" capstrip.png  # caption cadence
ffmpeg -i ref.mp4 -af ebur128 -f null -           # loudness
```

Cut events less than 0.2 s apart were merged, leaving 46 shots. Overlay-only changes (UI cards updating over a
held shot) don't trip the scene detector, so the real visual-change rate is higher than the cut rate.

## 1. Cut rhythm

| Section | Shots | Mean | Median | Range |
|---|---|---|---|---|
| Whole reel | 46 | 2.10 s | 1.53 s | 0.33–8.33 s |
| Story (0:00–1:00) | 35 | **1.72 s** | **1.37 s** | 0.33–6.43 s (the long ones are holds under UI cards that keep changing) |
| Phone demo + end card (1:00–1:37) | 11 | 3.3 s | 2.5 s | 0.73–8.33 s |

- The opening is the fastest: cuts at 0.33, 1.07, 1.17, 0.33 s. **Four shots in the first 3 s.**
- Cuts land on the **word**, not on the music: a new sentence or a new noun gets a new shot.
- The phone section slows down: the phone is held 4–8 s while its UI animates, so something on screen still changes every 1–2 s.

**For our reel:** story shots run 1.0–2.5 s, and SCREENPLAY scenes longer than 2.5 s split into 2–3 camera
set-ups. In Part 2, the real UI holds for up to 4 s per D-shot, with a push-in plus taps and scrolls keeping it moving.

## 2. Caption treatment

| Property | Reference | Ours (BUILD_PROMPT §6 is binding where it differs) |
|---|---|---|
| Unit | **One word at a time**, exactly on the voice | Same |
| Case | lower-case, as spoken | **UPPER-CASE** (the screenplay captions are written in caps; reads bigger at phone size) |
| Font | Geometric sans, ExtraBold/Black (Montserrat-like) | Inter ExtraBold/Black (GhostLap's body font, already used by the app) |
| Size | ~6 % of frame width per cap height (~60 px at 1080 wide) | **Huge**: 120–150 px cap height, auto-shrunk so a word never exceeds 860 px |
| Colour | White | White, keywords (NARRATION.md **bold** words) in `#FF2E93` |
| Edge | Soft dark drop shadow, no outline | **Black outline (10 px stroke)** plus a soft shadow, per BUILD_PROMPT |
| Position | Centred, ~78 % height | **Centred at ~60 % height** (y ≈ 1150), inside the safe zones (top 220, right 140, bottom 260 px) |
| Animation | Hard swap per word, no fade | Hard swap plus a 3-frame scale pop (100 → 108 → 100 %) |
| Cadence | ~3 words/s (≈180 wpm) in the 0–6 s strip | Comes from the TTS word timestamps (~150–170 wpm) |

## 3. Camera grammar

- **Every shot moves.** Slow push-in (≈5–10 % over the shot) or a slow orbit/track; nothing is locked off.
- **Dutch tilt** on most exterior shots (≈5–15°); the action shots are the most tilted. Interiors are near level but low.
- **Low, wide-ish lens** close to the subject (characters fill 50–70 % of frame height); exteriors are high 3/4 chase or top-down.
- **Soft shadows, warm key light and bloom**; golden-hour exteriors, warm lamplit interiors, a night-blue window.
- Speed is sold with motion blur on the ground plane, not with shaky cam.

**For our reel:** every shot gets a push (`zoom 1.00 → 1.06–1.12`) and a base roll of 4–12° on exteriors.
Scene 14 (re-hook) is the exception: a snap zoom with a 6-frame freeze.

## 4. Inserts (how the product's phone UI appears)

1. **System-style cards over the story:** notification banners at the top ("Calling … attempt 47") and a social-post card in the
   middle, over a **blurred, darkened** copy of the shot. The cards pop in and update in steps (content builds up beat by beat).
2. **Tilted sticker labels:** bold upper-case words in a rounded pill, rotated −4…−8°, solid colour (black, yellow, red, blue)
   with an emoji, popping in on the beat ("NOTHING.", "ONE SHOT 💀", "ELIMINATED ☠").
3. **The floating phone:** for the product demo, a phone mockup sits centred over a blurred 3D story background, the real app
   UI plays inside it, and the camera pushes slowly in. The product appears *as part of the story* ("the family checks the app").
4. **Full-screen phone:** at the climax, the phone UI fills the frame.

**For our reel:**
- Radio cards (S10, S20), the stamp (S6, S23), the whiteboard (S15) and the timing tower (S21) use insert type 1 (a card over the blurred shot).
- "BONK", "LOL", "+5 s", "1 LAP AGO", "RESERVED 18" and "?" use type 2 (stickers).
- S24 → D1 is type 3 → 4: the phone on the Fan's face lights up, the camera dives in, and Part 2 plays **full screen**
  (the D-clips are recorded at 1080×1920). D-clips get a slow 1.00 → 1.04 push.

## 5. Audio layering

The reference's audio track is **silent** (integrated loudness −70 LUFS; the recording was made with the player muted, and a
mute icon is visible bottom-right). Its audio layering therefore **can't be measured** from this file. Our mix follows
REEL_SCRIPT §9 and the cinematography skill's audio rule instead:

1. Narrator VO on top, at −14 LUFS integrated for the master.
2. SFX as hits on cuts (whoosh, vine boom, bonk), 3–6 dB under the VO peak.
3. A quiet placeholder music bed (about −30 dB, ducked a further 6 dB under the voice). The user adds "iPhone Kupi" as the platform's in-app sound.
4. Deliberate silence for 0.5 s at the re-hook (S14 record scratch, then nothing).

## 6. End card layout

The blurred, darkened story shot from the start of the reel sits behind. Centred on top are a rounded app icon (~22 % of frame
width), the product name in white ExtraBold (~9 % width), and a smaller grey line under it ("on the App Store"). It's held
~3 s with a slow push.

**For our reel:** the blurred bedroom (S1 framing) behind; the GhostLap mark; the tagline "Watch any F1 race in 3D. Then rewrite
it."; the URL; the small disclaimer in the bottom-safe area (above 1660 px). The cut back to S1 uses the same bedroom, so the loop is seamless.

## 7. The five signature moves

1. **One word on screen at a time, exactly on the voice.**
2. **A cut on every new sentence or noun:** about 1.4 s median in the story, with four shots in the first 3 s.
3. **Every shot pushes in on a dutch tilt:** low-poly, soft shadows, warm light, nothing static.
4. **UI cards and tilted sticker labels pop over a blurred shot** to deliver the punchline as text.
5. **The product enters through a phone inside the story**, then takes over the screen, and ends on a centred icon + name card over the blurred story.

## 8. Moves mapped onto `plan.json`

| Move | Shots |
|---|---|
| 1 One-word captions | Every shot S01a–S24c and D01–D14 and END (caption track driven by word JSON) |
| 2 Cut per sentence/noun | Splits: S01 → S01a/b, S03 → S03a/b, S04 → S04a/b, S11 → S11a/b, S16 → S16a/b/c, S19 → S19a/b, S22 → S22a/b, S23 → S23a/b, S24 → S24a/b/c. Four set-ups in 0:00–0:03 (S01a, S01b, S02a, S02b) |
| 3 Push + dutch tilt | All 3D shots (`camera.push`, `camera.roll` in plan.json); S14 snap-zoom + freeze |
| 4 Cards / stickers over blur | Cards: S06, S10, S15, S20, S21, S23b. Stickers: S02b "BEEP BEEP", S05 "RESERVED 18", S07 "👀", S09 "1 LAP AGO", S16b "BONK", S18 "LOL", S21 "?", S22b "ONLY OVERTAKE 🏆" |
| 5 Product through the phone | S24b phone lights on the Fan's face → S24c dive → D01–D14 full screen → END card |
