---
name: reel-quality-audit
description: Mandatory audit / re-audit loop for any reel or 3D scene before it is presented — renders review frames, scores them against the reference reels and the environment rules, fixes everything below the bar, and repeats until it passes. Use before every hand-off of a reel, a shot, or a scene.
version: 1.0.0
---

# Reel quality audit (audit → fix → re-audit)

Nothing is "done" until it passes this loop twice in a row with no changes in between.

## 0. Compare against the real thing
Every review still is saved next to its paired reference frame (`reel-studio/reference/frames/`,
pairs listed in `AUDIT.md`) as one side-by-side image. Judge the pair, not the still alone. The
user approves the style frames before the full build; after that, any shot whose pair looks
clearly worse than the approved style frames fails check 5.

## 1. Render the review set
For every shot in the shot list render, at full 1080×1920:
- the first, middle and last frame of the shot, and
- a 1-second clip around its most important moment (impact, overtake, title in).
Save them under `reel-studio/out/audit/<pass-N>/<shot-id>/`. Look at each still at 100 %.

## 2. Score each shot (0–2 per line; a shot passes with all 2s)
| # | Check | 2 = pass |
|---|---|---|
| 1 | Environment (skill photorealistic-f1-environment §7) | all five checks pass |
| 2 | Collisions | nothing intersects the track, cars, stands or each other; no floating / sunk objects; nothing in the water |
| 3 | Motion | camera and subject both move; no frozen frame > 0.5 s; wheels spin; cars follow their real lines |
| 4 | Framing | subject readable at phone size; titles and captions inside the safe zones; exploded parts 100 % inside the frame |
| 5 | Reference match | side by side with reference A, B or C (named in the shot list) the framing, light and text style look like the same series |
| 6 | Truth | every on-screen / spoken claim is in the race data or a cited source; simulations are labelled |
| 7 | Text | spelling, numbers and driver names checked against the data; captions in sync (±2 frames) |
| 8 | Technical | no z-fighting, aliasing shimmer, popping LODs, texture stretching, black frames or dropped frames |

## 3. Fix, then re-audit
- List every check below 2 with the frame it fails on and the fix.
- Fix all of them, re-render the review set as pass N+1, re-score everything (not only the
  fixed shots — fixes break neighbours).
- Stop only when a full pass scores 2 everywhere **and** a second full pass with no code changes
  confirms it (deterministic render).

## 4. Report
Hand off with: the final pass's score table, the review stills (paths), what was changed in each
pass, and any limitation you could not fix (with why). Never claim a check passed that you did
not look at.
