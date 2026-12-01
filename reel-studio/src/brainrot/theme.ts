import { continueRender, delayRender, staticFile } from "remotion";
import season from "./data/season-subset.json";

/** Locked style values (bible.md §5). */
export const PINK = "#FF2E93";
export const CYAN = "#00F0FF";
export const SAFE = { top: 220, right: 140, bottom: 260 } as const;
export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const PAL = {
  sunKey: "#FFB86B",
  sky: "#9BC7E8",
  skyLow: "#FFD9A8",
  asphalt: "#5A5E66",
  concrete: "#D9D4CC",
  carbon: "#1a1d22",
  tyre: "#16171a",
  grass: "#7FB25A",
} as const;

export type DriverCode = keyof typeof season.drivers;

export function driver(code: DriverCode) {
  const d = season.drivers[code];
  const t = season.teams[d.teamId as keyof typeof season.teams];
  return { code, number: d.number, teamId: d.teamId, color: t.color, team: t.name };
}

export const FONT = {
  caption: "BR Inter",
  title: "BR Anton",
  mono: "BR Mono",
} as const;

let fontsPromise: Promise<void> | null = null;

/** Load the vendored OFL fonts once (public/brainrot/fonts) and hold the render until they're ready. */
export function loadBrainrotFonts() {
  if (fontsPromise) return fontsPromise;
  const handle = delayRender("brainrot fonts");
  const faces = [
    new FontFace(FONT.caption, `url(${staticFile("brainrot/fonts/Inter-Variable.ttf")})`, { weight: "100 900" }),
    new FontFace(FONT.title, `url(${staticFile("brainrot/fonts/Anton-Regular.ttf")})`),
    new FontFace(FONT.mono, `url(${staticFile("brainrot/fonts/JetBrainsMono-Variable.ttf")})`, { weight: "100 800" }),
  ];
  fontsPromise = Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((err) => {
      // Fail loudly: a render with fallback fonts must never pass silently.
      throw err;
    });
  return fontsPromise;
}
