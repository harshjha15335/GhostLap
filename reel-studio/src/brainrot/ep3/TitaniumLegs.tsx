import React, { useEffect } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import plan from "../../../brainrot/ep3/plan.json";
import vo from "../../../public/brainrot/ep3/vo/vo-uncensored.words.json";
import { PART1_EP3 } from "./ShotsEp3";
import { DemoShot } from "../scenes/DemoShot";
import { EndCard } from "../scenes/EndCard";
import { TitleSticker, WordCaption } from "../overlay/Overlays";
import { FPS, loadBrainrotFonts } from "../theme";
import { FOCUS, ROUTES, rateFor, trimFor } from "../LanceParkedIt";

/**
 * The third brain-rot reel (brainrot/ep3/plan.json): 1080×1920, 30 fps, ≤ 2:00. Same production as
 * LANCE PARKED IT and UNHINGED GP. Part 2 (the real website demo, D01–D14) and the end card reuse the
 * same clips, trims and rates; only the D01, D14 and END lines are new. Uncensored, placeholder bed only.
 */

type Word = { word: string; start: number; end: number; keyword?: boolean };
type Shot = (typeof plan.shots)[number];

const SHOTS = plan.shots as Shot[];
const PART2_START = SHOTS.find((s) => s.part === 2)!.from_frame;
const END_START = SHOTS.find((s) => s.part === 3)!.from_frame;

/** SFX cues per shot: [file, offset s, volume]. Same original synth library as reel 1 (CREDITS.md). */
const SFX: Record<string, [string, number, number][]> = {
  B01: [["whoosh", 0.5, 0.5]],
  B02: [["lock_chirp", 0.35, 0.6]],
  B03: [["bonk", 0.7, 0.7], ["engines_rise", 1.4, 0.4], ["stamp", 2.1, 0.5], ["stamp", 2.3, 0.5], ["ding", 2.55, 0.4]],
  B04: [["lock_chirp", 0.05, 0.6], ["ding", 0.35, 0.4], ["lock_chirp", 1.15, 0.5]],
  B05: [["lock_chirp", 0.05, 0.5], ["ding", 0.85, 0.4], ["engines_rise", 1.5, 0.7]],
  B06: [["whoosh", 0.1, 0.5], ["huh", 0.8, 0.5]],
  B07: [["heartbeat", 0, 0.5]],
  B08: [["engines_rise", 0.4, 0.7], ["air_horn", 0.6, 0.35]],
  B09: [["whoosh", 0.45, 0.5], ["whoosh", 0.9, 0.5], ["whoosh", 1.4, 0.5]],
  B10: [["engines_rise", 0, 0.45], ["lock_chirp", 1.45, 0.7], ["huh", 1.8, 0.5]],
  B11: [["bonk", 0.15, 0.95], ["bonk", 0.37, 0.8], ["crowd_ohh", 0.45, 0.5]],
  B12: [["siren", 0, 0.45]],
  B14: [["radio_beep", 0.1, 0.5]],
  B16: [["cash_register", 0.2, 0.3]],
  B17: [["ding", 0.2, 0.4], ["ding", 0.57, 0.4], ["ding", 0.93, 0.4], ["air_horn", 1.4, 0.35]],
  B18: [["engines_rise", 0, 0.6]],
  B19: [["whoosh", 0.3, 0.5], ["whoosh", 0.8, 0.5]],
  B20: [["ding", 0.1, 0.5]],
  B21: [["huh", 0.6, 0.55]],
  B22: [["record_scratch", 0.1, 0.6]],
  B23: [["crickets", 0.2, 0.5]],
  B24: [["whoosh", 0.3, 0.55]],
  B25: [["air_horn", 0.3, 0.55]],
  B26: [["crowd_ohh", 0.1, 0.35]],
  B27: [["heartbeat", 0, 0.5]],
  B28: [["whoosh", 0.1, 0.5], ["vine_boom", 0.47, 0.95], ["crowd_ohh", 0.8, 0.45]],
  B29: [["sputter", 0.4, 0.6]],
  B30: [["shutdown", 0.1, 0.5]],
  B31: [["reverse_beeps", 0, 0.55], ["bonk", 1.05, 0.6]],
  B32: [["stamp", 0.27, 0.8]],
  B33: [["sad_violin", 0.2, 0.4]],
  B35: [["whoosh", 0.2, 0.7]],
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

export const TitaniumLegs: React.FC = () => {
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
        const C = PART1_EP3[s.id];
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
      <Audio src={staticFile("brainrot/ep3/vo/vo-uncensored.mp3")} />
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
