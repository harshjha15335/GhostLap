import React, { useEffect } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import plan from "../../brainrot/plan.json";
import voUncensored from "../../public/brainrot/vo/vo-uncensored.words.json";
import voClean from "../../public/brainrot/vo/vo-clean.words.json";
import { PART1 } from "./scenes/ShotsPart1";
import { DemoShot, type Focus } from "./scenes/DemoShot";
import { EndCard } from "./scenes/EndCard";
import { TitleSticker, WordCaption } from "./overlay/Overlays";
import { FPS, loadBrainrotFonts } from "./theme";

/**
 * LANCE PARKED IT: 1080×1920, 30 fps, 3450 frames. plan.json is the single source of truth for
 * shot boundaries (snapped to the VO word timestamps). Props pick the cut:
 *   cut "uncensored" (TikTok) | "clean" (Reels/Shorts: clean swap + bleep), music on/off.
 * No song is ever baked in: the bed is an original quiet placeholder; the user adds
 * "iPhone Kupi" as the platform's licensed in-app sound.
 */

export type LanceProps = { cut: "uncensored" | "clean"; music: boolean };

type Word = { word: string; start: number; end: number; keyword?: boolean; bleep?: boolean };
type Shot = (typeof plan.shots)[number];

const SHOTS = plan.shots as Shot[];
const PART2_START = SHOTS.find((s) => s.part === 2)!.from_frame;
const END_START = SHOTS.find((s) => s.part === 3)!.from_frame;

/** Punch-in targets on the 1440×900 page, per D-shot (set from the recordings). */
export const FOCUS: Record<string, Focus | undefined> = {
  D01: { x: 240, y: 40, w: 960 },
  D02: { x: 100, y: 150, w: 900 },
  D03: { x: 1010, y: 280, w: 420 },
  D04: { x: 300, y: 80, w: 1000 },
  D05: { x: 200, y: 40, w: 900 },
  D06: { x: 700, y: 120, w: 740 },
  D07: { x: 820, y: 220, w: 620 },
  D08: { x: 1030, y: 300, w: 410 },
  D09: { x: 1030, y: 300, w: 410 },
  D10: { x: 150, y: 600, w: 860 },
  D11: { x: 880, y: 150, w: 560 },
  D12: { x: 40, y: 280, w: 900 },
  D13: { x: 20, y: 560, w: 700 },
  D14: { x: 200, y: 200, w: 700 },
};

/** Recorded clip lengths (s), from public/brainrot/demo/record-log.json. */
export const CLIP_S: Record<string, number> = {
  D01: 6.5, D02: 3.2, D03: 3.2, D04: 5.4, D05: 3.4, D06: 4.4, D07: 3.4, D08: 5.6, D09: 5.4, D10: 3.8, D11: 4.2, D12: 4.0, D13: 3.6, D14: 5.0,
};
const TRIM_S = 0.5;
/** Per-shot clip start (s): D02 starts once the Interlagos 3D model has loaded (its slot is only 1 s). */
const TRIM: Record<string, number> = { D02: 2.1 };
export const trimFor = (id: string) => TRIM[id] ?? TRIM_S;
/** Playback rate per D-shot: stretch slightly (≥0.75×) if the clip is short for its slot; D09 runs 1.6× so the verdict lands in its 3.1 s slot; D14 1× in its 4.3 s slot: ~2.8 s of helmet hover, then Lance's page (P23, 0 points) under "Zero points. Still my king." */
export const rateFor = (id: string, slotS: number) => (id === "D09" ? 1.6 : id === "D14" ? 1.0 : Math.min(1, Math.max(0.75, (CLIP_S[id] - trimFor(id)) / slotS)));

export const ROUTES: Record<string, string> = {
  D01: "/", D02: "/circuits", D03: "/circuits", D04: "/replay/spa-francorchamps", D05: "/replay/spa-francorchamps", D06: "/replay/spa-francorchamps",
  D07: "/replay/spa-francorchamps", D08: "/replay/spa-francorchamps", D09: "/replay/spa-francorchamps", D10: "/replay/spa-francorchamps", D11: "/replay",
  D12: "/teams/aston-martin", D13: "/teams/aston-martin", D14: "/drivers",
};

/** SFX cues per shot: [file, offset s, volume]. All files are original synths (CREDITS.md). */
const SFX: Record<string, [string, number, number][]> = {
  S02a: [["reverse_beeps", 0, 0.55]],
  S04a: [["sputter", 0, 0.6]],
  S04b: [["sputter", 0.2, 0.4]],
  S05: [["lock_chirp", 1.8, 0.7]],
  S06: [["gavel", 0.25, 0.9], ["stamp", 0.33, 0.8]],
  S07: [["vine_boom", 0.25, 0.85]],
  S08: [["siren", 0, 0.45]],
  S09: [["tape_rewind", 0.1, 0.55]],
  S10: [["sad_kazoo", 0.15, 0.4]],
  S11a: [["whoosh", 0, 0.6]],
  S11b: [["ding", 0.1, 0.55]],
  S12: [["accordion", 0.1, 0.55]],
  S13: [["heartbeat", 0, 0.6]],
  S14: [["record_scratch", 0, 0.9]],
  S15: [["sad_kazoo", 0.1, 0.55]],
  S16b: [["bonk", 0.08, 0.95]],
  S16c: [["crowd_ohh", 0, 0.5]],
  S17: [["engines_rise", 0, 0.5]],
  S18: [["shutdown", 0.6, 0.6]],
  S19a: [["sad_violin", 0.1, 0.45]],
  S20: [["radio_beep", 0.05, 0.6]],
  S21: [["huh", 0.4, 0.6]],
  S22a: [["air_horn", 0.6, 0.55]],
  S22b: [["crickets", 0.3, 0.5]],
  S23a: [["stamp", 0.2, 0.6]],
  S23b: [["stamp", 0.27, 0.8], ["cash_register", 0.5, 0.6]],
  S24a: [["snore", 0, 0.5]],
  S24c: [["whoosh", 1.6, 0.7]],
};

/** Caption track: the word being spoken (held through short gaps), one at a time. */
const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let i = -1;
  for (let j = 0; j < words.length; j++) {
    if (words[j].start <= t) i = j;
    else break;
  }
  if (i < 0) return null;
  const w = words[i];
  const next = words[i + 1];
  const holdUntil = next ? Math.min(next.start, w.end + 0.45) : w.end + 0.6;
  if (t > holdUntil) return null;
  const display = w.bleep ? w.word.replace(/ass$/i, "🤬") : w.word;
  return <WordCaption word={display.replace(/[.,!?:;…]+$/g, "")} keyword={w.keyword} startFrame={Math.round(w.start * FPS)} y={frame >= END_START ? 1570 : frame >= PART2_START ? 1360 : 1152} />;
};

/** Title stickers: consecutive shots with the same text keep one sticker (pops once). */
const Titles: React.FC = () => {
  const groups: { text: string; from: number; to: number }[] = [];
  for (const s of SHOTS) {
    const text = s.title_sticker;
    if (!text) continue;
    const last = groups[groups.length - 1];
    if (last && last.text === text && last.to === s.from_frame) last.to = s.from_frame + s.frames;
    else groups.push({ text, from: s.from_frame, to: s.from_frame + s.frames });
  }
  return (
    <>
      {groups.map((g, i) => (
        <Sequence key={i} from={g.from} durationInFrames={g.to - g.from} layout="none">
          <TitleSticker text={g.text} rot={i % 2 ? 3 : -4} />
        </Sequence>
      ))}
    </>
  );
};

export const LanceParkedIt: React.FC<LanceProps> = ({ cut, music }) => {
  useEffect(() => {
    void loadBrainrotFonts();
  }, []);
  const vo = cut === "clean" ? voClean : voUncensored;
  const frame = useCurrentFrame();
  // music bed: quiet, ducked further while the voice speaks
  const t = frame / FPS;
  const speaking = (vo.words as Word[]).some((w) => t >= w.start - 0.05 && t <= w.end + 0.1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s) => {
        const C = PART1[s.id];
        return (
          <Sequence key={s.id} from={s.from_frame} durationInFrames={s.frames} name={s.id}>
            {s.part === 1 && C ? <C /> : null}
            {s.part === 2 ? <DemoShot id={s.id} route={ROUTES[s.id]} focus={FOCUS[s.id]} trimStart={Math.round(trimFor(s.id) * FPS)} rate={rateFor(s.id, s.dur_s)} /> : null}
            {s.part === 3 ? <EndCard /> : null}
          </Sequence>
        );
      })}

      <Titles />
      <Captions words={vo.words as Word[]} />

      {/* audio */}
      <Audio src={staticFile(`brainrot/vo/vo-${cut}.mp3`)} />
      {SHOTS.flatMap((s) =>
        (SFX[s.id] ?? []).map(([name, off, vol], i) => (
          <Sequence key={`${s.id}-${name}-${i}`} from={s.from_frame + Math.round(off * FPS)} layout="none">
            <Audio src={staticFile(`brainrot/sfx/${name}.wav`)} volume={vol * 0.7} />
          </Sequence>
        )),
      )}
      {music && (
        <Audio
          src={staticFile("brainrot/sfx/music_bed.wav")}
          loop
          volume={() => interpolate(speaking ? 1 : 0, [0, 1], [0.12, 0.06])}
        />
      )}
    </AbsoluteFill>
  );
};
