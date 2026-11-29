# GhostLap Baku reel (Remotion)

A 1:52 vertical reel (1080×1920, 30 fps) about the 2026 Azerbaijan Grand Prix, built with
[Remotion](https://www.remotion.dev). Every number on screen comes from GhostLap's race data
(0.196 s margin, the safety car on laps 31–38, and the simulator results P2 → P1 −16.33 s and
P9 → P3 −28.73 s, labelled "GhostLap simulation"). Captions come from
`public/captions/ghostlap-baku-reel.srt`, which matches the voiceover script word for word.

## Commands

```bash
npm ci
npm run dev      # Remotion Studio (copies the W17 model first)
npm run render   # out/ghostlap-baku-reel.mp4
```

On a machine without a GPU add `--gl=swangle` to the render command. A 4-core machine renders
the whole reel in roughly 10–15 minutes.

To render on GitHub instead: Actions → **Render GhostLap Baku Reel** → Run workflow. It renders
four parts in parallel and joins them; download `ghostlap-baku-reel` from the run's Artifacts.

## Voiceover

The reel has no audio yet. Add `public/audio/voiceover.wav` and set `HAS_VOICEOVER = true` in
`src/scenes/BakuMainScene.tsx`.

## Assets and licences

- Car: GhostLap's own W17 model (`public/models/w17-high.glb` at the repo root, copied in by
  `npm run assets`), based on "2026 Mercedes W17" by Dave Love / Tyler_Dave (Sketchfab), CC-BY 4.0, modified (see
  `public/models/CREDITS.md`). Other teams are shown in their team colour without decals.
- Remotion is free for individuals and companies of up to three people; larger companies need a
  [company licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- Unofficial fan project, not affiliated with Formula 1.
