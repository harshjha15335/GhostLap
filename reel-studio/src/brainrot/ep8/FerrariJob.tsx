import React, { useEffect } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import plan from "../../../brainrot/ep8/plan.json";
import vo from "../../../public/brainrot/ep8/vo/vo-uncensored.words.json";
import { PART1_EP8 } from "./ShotsEp8";
import { DemoShot } from "../scenes/DemoShot";
import { EndCard } from "../scenes/EndCard";
import { TitleSticker, WordCaption } from "../overlay/Overlays";
import { FPS, loadBrainrotFonts } from "../theme";
import { FOCUS, ROUTES, rateFor, trimFor } from "../LanceParkedIt";

/**
 * The seventh brain-rot reel (brainrot/ep8/plan.json): 1080×1920, 30 fps, ≤ 2:00. Same production as
 * reels 1–7. Part 2 (the real website demo, D01–D14) and the end card reuse the same clips, trims and
 * rates; only the D14 and END lines are new. Uncensored, placeholder bed only.
 */

type Word = { word: string; start: number; end: number; keyword?: boolean };
type Shot = (typeof plan.shots)[number];

const SHOTS = plan.shots as Shot[];
const PART2_START = SHOTS.find((s) => s.part === 2)!.from_frame;
const END_START = SHOTS.find((s) => s.part === 3)!.from_frame;

/** SFX cues per shot: [file, offset s, volume]. Same original synth library as reel 1 (CREDITS.md). */
const SFX: Record<string, [string, number, number][]> = {
  F01: [["siren", 0.0, 0.35], ["stamp", 0.93, 0.55]],
  F02: [["huh", 0.4, 0.35], ["whoosh", 1.17, 0.45], ["ding", 1.2, 0.35]],
  F03: [["whoosh", 0.0, 0.5]],
  F04: [["sputter", 0.2, 0.5], ["sad_kazoo", 1.1, 0.4]],
  F05: [["whoosh", 1.27, 0.5], ["vine_boom", 1.45, 0.55], ["air_horn", 1.8, 0.4]],
  F06: [["engines_rise", 0.0, 0.4], ["bonk", 1.73, 0.6], ["vine_boom", 1.75, 0.6], ["huh", 2.45, 0.4]],
  F07: [["record_scratch", 0.05, 0.4]],
  F08: [["stamp", 0.1, 0.5], ["stamp", 0.93, 0.5], ["stamp", 2.17, 0.5]],
  F09: [["whoosh", 0.0, 0.5]],
  F10: [["ding", 0.63, 0.4], ["vine_boom", 1.37, 0.5]],
  F11: [["ding", 0.1, 0.4], ["ding", 1.13, 0.4], ["record_scratch", 2.87, 0.45]],
  F12: [["engines_rise", 0.2, 0.35], ["ding", 1.2, 0.45]],
  F13: [["radio_beep", 0.1, 0.35], ["cash_register", 1.17, 0.4]],
  F14: [["whoosh", 0.4, 0.5], ["bonk", 0.97, 0.65], ["vine_boom", 0.98, 0.6]],
  F15: [["crickets", 0.3, 0.45], ["sad_violin", 1.8, 0.4]],
  F16: [["whoosh", 0.0, 0.5]],
  F17: [["sad_kazoo", 0.3, 0.35], ["ding", 1.3, 0.4]],
  F18: [["ding", 0.1, 0.35], ["ding", 0.27, 0.35], ["ding", 0.43, 0.35], ["ding", 0.6, 0.35], ["air_horn", 0.77, 0.45]],
  F19: [["engines_rise", 0.0, 0.35], ["vine_boom", 1.4, 0.7], ["sputter", 1.6, 0.45]],
  F20: [["whoosh", 0.9, 0.45], ["bonk", 1.27, 0.65], ["crowd_ohh", 1.4, 0.35]],
  F21: [["whoosh", 1.0, 0.4], ["stamp", 1.67, 0.6], ["huh", 1.9, 0.4]],
  F22: [["reverse_beeps", 0.5, 0.35], ["bonk", 1.23, 0.65], ["vine_boom", 1.25, 0.55]],
  F23: [["whoosh", 0.95, 0.5], ["record_scratch", 1.05, 0.45], ["crowd_ohh", 1.4, 0.35]],
  F24: [["whoosh", 0.0, 0.5]],
  F25: [["ding", 0.1, 0.35], ["ding", 0.3, 0.35], ["ding", 0.57, 0.35], ["ding", 0.77, 0.35], ["vine_boom", 1.83, 0.5]],
  F26: [["engines_rise", 0.0, 0.5], ["vine_boom", 0.53, 0.55]],
  F27: [["engines_rise", 0.0, 0.35], ["bonk", 0.8, 0.35], ["bonk", 1.2, 0.35]],
  F28: [["shutdown", 0.15, 0.4], ["stamp", 1.03, 0.6], ["sad_kazoo", 1.3, 0.4]],
  F29: [["siren", 0.1, 0.3], ["huh", 0.5, 0.4]],
  F30: [["engines_rise", 0.1, 0.4], ["whoosh", 1.2, 0.45]],
  F31: [["radio_beep", 0.05, 0.45], ["radio_beep", 1.7, 0.45], ["snore", 3.4, 0.3]],
  F32: [["stamp", 0.1, 0.35], ["stamp", 0.27, 0.35], ["stamp", 0.43, 0.35], ["stamp", 0.6, 0.35], ["stamp", 0.77, 0.35], ["stamp", 0.93, 0.35], ["ding", 1.27, 0.45]],
  F34: [["whoosh", 0.05, 0.7]],
};

/** Caption track: the word being spoken (held through short gaps), one at a time. Same as reel 1. */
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
  return (
    <WordCaption
      word={w.word.replace(/[.,!?:;…]+$/g, "")}
      keyword={w.keyword}
      startFrame={Math.round(w.start * FPS)}
      y={frame >= END_START ? 1570 : frame >= PART2_START ? 1360 : 1152}
    />
  );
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

export const FerrariJob: React.FC = () => {
  useEffect(() => {
    void loadBrainrotFonts();
  }, []);
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const words = vo.words as Word[];
  const speaking = words.some((w) => t >= w.start - 0.05 && t <= w.end + 0.1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s) => {
        const C = PART1_EP8[s.id];
        return (
          <Sequence key={s.id} from={s.from_frame} durationInFrames={s.frames} name={s.id}>
            {s.part === 1 && C ? <C /> : null}
            {s.part === 2 ? <DemoShot id={s.id} route={ROUTES[s.id]} focus={FOCUS[s.id]} trimStart={Math.round(trimFor(s.id) * FPS)} rate={rateFor(s.id, s.dur_s)} /> : null}
            {s.part === 3 ? <EndCard /> : null}
          </Sequence>
        );
      })}

      <Titles />
      <Captions words={words} />

      {/* audio */}
      <Audio src={staticFile("brainrot/ep8/vo/vo-uncensored.mp3")} />
      {SHOTS.flatMap((s) =>
        (SFX[s.id] ?? []).map(([name, off, vol], i) => (
          <Sequence key={`${s.id}-${name}-${i}`} from={s.from_frame + Math.round(off * FPS)} layout="none">
            <Audio src={staticFile(`brainrot/sfx/${name}.wav`)} volume={vol * 0.7} />
          </Sequence>
        )),
      )}
      <Audio src={staticFile("brainrot/sfx/music_bed.wav")} loop volume={() => interpolate(speaking ? 1 : 0, [0, 1], [0.12, 0.06])} />
    </AbsoluteFill>
  );
};
