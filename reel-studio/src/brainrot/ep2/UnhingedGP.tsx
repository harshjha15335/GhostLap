import React, { useEffect } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import plan from "../../../brainrot/ep2/plan.json";
import vo from "../../../public/brainrot/ep2/vo/vo-uncensored.words.json";
import { PART1_EP2 } from "./ShotsEp2";
import { DemoShot } from "../scenes/DemoShot";
import { EndCard } from "../scenes/EndCard";
import { TitleSticker, WordCaption } from "../overlay/Overlays";
import { FPS, loadBrainrotFonts } from "../theme";
import { FOCUS, ROUTES, rateFor, trimFor } from "../LanceParkedIt";

/**
 * The second brain-rot reel (brainrot/ep2/plan.json): 1080×1920, 30 fps, ≤ 2:00. Same production as
 * LANCE PARKED IT. Part 2 (the real website demo, D01–D14) and the end card are reused untouched:
 * same clips, same per-shot trims and rates, same VO audio, same relative timing.
 * Uncensored with the placeholder bed only (owner); no song is baked in.
 */

type Word = { word: string; start: number; end: number; keyword?: boolean };
type Shot = (typeof plan.shots)[number];

const SHOTS = plan.shots as Shot[];
const PART2_START = SHOTS.find((s) => s.part === 2)!.from_frame;
const END_START = SHOTS.find((s) => s.part === 3)!.from_frame;

/** SFX cues per shot: [file, offset s, volume]. Same original synth library as reel 1 (CREDITS.md). */
const SFX: Record<string, [string, number, number][]> = {
  A01: [["ding", 0.2, 0.4]],
  A02: [["radio_beep", 0.05, 0.5], ["radio_beep", 0.35, 0.5], ["radio_beep", 0.65, 0.5], ["radio_beep", 0.95, 0.5]],
  A03: [["heartbeat", 0, 0.55]],
  A05: [["huh", 0.3, 0.55]],
  A06: [["engines_rise", 0.2, 0.7], ["air_horn", 0.25, 0.35]],
  A08: [["ding", 0.1, 0.5]],
  A09: [["sputter", 0, 0.55]],
  A10: [["huh", 0.4, 0.6]],
  A12: [["shutdown", 0.3, 0.6]],
  A13: [["bonk", 0.45, 0.6], ["bonk", 1.6, 0.6]],
  A14: [["whoosh", 0.1, 0.55]],
  A15: [["gavel", 0.25, 0.9], ["stamp", 0.33, 0.8]],
  A16: [["heartbeat", 0, 0.5]],
  A17: [["record_scratch", 0.05, 0.4]],
  A19: [["bonk", 0.08, 0.95], ["crowd_ohh", 0.2, 0.5]],
  A20: [["siren", 0, 0.45]],
  A21: [["cash_register", 0.3, 0.55]],
  A22: [["record_scratch", 1.2, 0.7]],
  A24: [["crickets", 0.1, 0.5]],
  A25: [["ding", 0.1, 0.5]],
  A26: [["whoosh", 0.15, 0.5], ["whoosh", 0.65, 0.5], ["whoosh", 1.1, 0.5]],
  A28: [["sad_violin", 0.1, 0.4]],
  A29: [["vine_boom", 0.1, 0.85]],
  A30: [["air_horn", 0.65, 0.4]],
  A31: [["vine_boom", 0.35, 1.0], ["crowd_ohh", 0.5, 0.45]],
  A32: [["air_horn", 0.1, 0.55]],
  A33: [["cash_register", 0.2, 0.5]],
  A34: [["stamp", 0.27, 0.8]],
  A35: [["record_scratch", 0, 0.6]],
  A36: [["sad_kazoo", 0.2, 0.5]],
  A38: [["whoosh", 0.2, 0.7]],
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

export const UnhingedGP: React.FC = () => {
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
        const C = PART1_EP2[s.id];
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
      <Audio src={staticFile("brainrot/ep2/vo/vo-uncensored.mp3")} />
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
