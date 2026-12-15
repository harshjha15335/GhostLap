#!/usr/bin/env node
/**
 * Records Part 2 of "LANCE PARKED IT" (D01–D14) from the real GhostLap website, desktop layout.
 *
 * - Source: the live site (default https://ghostlap.embarko.app, hash routes) or any base URL
 *   (e.g. a local `npm run dev` at http://localhost:5173 with --base).
 * - Desktop viewport 1440×900 at deviceScaleFactor 1.5 (2160×1350 frames), so Remotion can punch
 *   in on the panel that matters and stay sharp in a 1080×1920 reel (decision in plan.json).
 * - Frame-exact capture: an init script takes over the page's clock (performance.now, Date,
 *   requestAnimationFrame, timers; the timesnap technique). After set-up, each video frame steps
 *   the clock by 1/30 s, applies that frame's scripted input, and screenshots. The site renders
 *   every frame fully however slow software WebGL is, so clips are smooth 30 fps. CSS transitions
 *   (wall clock) are slowed with the DevTools Animation domain to match the capture speed.
 * - The site draws its own pink hand cursor; mouse moves are interpolated per frame.
 * - Nothing on the page is edited or mocked: no DOM changes, no data changes. Each shot asserts
 *   the feature it depends on (text actually on screen) and fails loudly if it's missing.
 *
 * Usage (from reel-studio/):
 *   node brainrot/demo/record.mjs [--base URL] [--only D04,D08] [--out public/brainrot/demo]
 * Writes <out>/Dxx.mp4, <out>/D01-first.jpg and <out>/record-log.json.
 * Uses the preinstalled Playwright; no tracing is started.
 */
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]?.startsWith("--") ? true : all[i + 1] ?? true]] : acc), []),
);
const BASE = (args.base || "https://ghostlap.embarko.app").replace(/\/$/, "");
const OUT = path.resolve(args.out || "public/brainrot/demo");
const ONLY = args.only ? String(args.only).split(",") : null;
const VIEW = { width: 1440, height: 900 };
const DPR = 1.5;
const FPS = 30;
const url = (route) => `${BASE}/#${route}`;
fs.mkdirSync(OUT, { recursive: true });

/* ------------------------------ page clock ------------------------------- */

const CLOCK = `(() => {
  const rNow = performance.now.bind(performance), rDate = Date.now, rRAF = window.requestAnimationFrame.bind(window), rCAF = window.cancelAnimationFrame.bind(window);
  const rST = window.setTimeout.bind(window), rCT = window.clearTimeout.bind(window), rSI = window.setInterval.bind(window), rCI = window.clearInterval.bind(window);
  const C = (window.__vclock = { manual: false, t: 0, base: 0, dbase: 0, raf: new Map(), timers: new Map(), id: 1e6 });
  performance.now = () => (C.manual ? C.base + C.t : rNow());
  Date.now = () => (C.manual ? C.dbase + C.t : rDate());
  window.requestAnimationFrame = (cb) => { if (!C.manual) return rRAF(cb); const id = C.id++; C.raf.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => { if (C.raf.has(id)) C.raf.delete(id); else rCAF(id); };
  window.setTimeout = (cb, ms = 0, ...a) => { if (!C.manual) return rST(cb, ms, ...a); const id = C.id++; C.timers.set(id, { due: C.t + Math.max(0, ms), cb: () => (typeof cb === 'function' ? cb(...a) : 0) }); return id; };
  window.setInterval = (cb, ms = 0, ...a) => { if (!C.manual) return rSI(cb, ms, ...a); const id = C.id++; const iv = Math.max(1, ms); C.timers.set(id, { due: C.t + iv, every: iv, cb: () => cb(...a) }); return id; };
  window.clearTimeout = (id) => { if (C.timers.has(id)) C.timers.delete(id); else rCT(id); };
  window.clearInterval = (id) => { if (C.timers.has(id)) C.timers.delete(id); else rCI(id); };
  C.start = () => { C.base = rNow(); C.dbase = rDate(); C.t = 0; C.manual = true; };
  C.step = (dt) => {
    const end = C.t + dt;
    for (let guard = 0; guard < 2000; guard++) {
      let next = null;
      for (const [id, tm] of C.timers) if (tm.due <= end && (!next || tm.due < next[1].due)) next = [id, tm];
      if (!next) break;
      const [id, tm] = next; C.t = Math.max(C.t, tm.due);
      if (tm.every) tm.due += tm.every; else C.timers.delete(id);
      try { tm.cb(); } catch (e) { console.error(e); }
    }
    C.t = end;
    const q = [...C.raf.values()]; C.raf.clear();
    for (const cb of q) { try { cb(C.base + C.t); } catch (e) { console.error(e); } }
  };
})();`;

/* ------------------------------- timeline -------------------------------- */

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** A shot timeline. Times are in video seconds; events can be added while capturing (run()). */
function timeline() {
  const ev = [];
  let cursor = { x: VIEW.width / 2, y: VIEW.height / 2 };
  const api = {
    events: ev,
    /** glide the cursor to (x,y), arriving at `at` after `dur` seconds */
    move(x, y, at, dur = 0.6) {
      ev.push({ from: at - dur, to: at, kind: "move", a: { ...cursor }, b: { x, y } });
      cursor = { x, y };
      return api;
    },
    click(at) {
      ev.push({ from: at, to: at, kind: "click" });
      return api;
    },
    down(at) {
      ev.push({ from: at, to: at, kind: "down" });
      return api;
    },
    up(at) {
      ev.push({ from: at, to: at, kind: "up" });
      return api;
    },
    /** glide onto a box centre, then click */
    tapBox(box, at, dur = 0.6) {
      api.move(box.x + box.width / 2, box.y + box.height / 2, at, dur);
      api.click(at + 0.15);
      return api;
    },
    /** scroll the window by dy CSS px between `at` and `at+dur` */
    scroll(dy, at, dur) {
      ev.push({ from: at, to: at + dur, kind: "scroll", dy });
      return api;
    },
    /** run an async function once at `at` (e.g. resolve a box that only exists by then) */
    run(at, fn) {
      ev.push({ from: at, to: at, kind: "run", fn });
      return api;
    },
  };
  return api;
}

async function capture(page, id, seconds, tl) {
  const dir = fs.mkdtempSync(path.join(OUT, `.${id}-`));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Animation.enable");
  const n = Math.round(seconds * FPS);
  const scrollY0 = await page.evaluate(() => window.scrollY);
  const done = new Set();
  await page.evaluate(() => window.__vclock.start());
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const t = i / FPS + 1e-6;
    for (let k = 0; k < tl.events.length; k++) {
      const e = tl.events[k];
      if (done.has(k) || t < e.from) continue;
      if (e.kind === "move") {
        const p = ease(Math.min(1, Math.max(0, (t - e.from) / Math.max(1e-6, e.to - e.from))));
        await page.mouse.move(e.a.x + (e.b.x - e.a.x) * p, e.a.y + (e.b.y - e.a.y) * p);
        if (t >= e.to) done.add(k);
      } else if (e.kind === "scroll") {
        const p = ease(Math.min(1, (t - e.from) / Math.max(1e-6, e.to - e.from)));
        const before = tl.events.slice(0, k).filter((x) => x.kind === "scroll").reduce((s, x) => s + x.dy, 0);
        await page.evaluate((y) => window.scrollTo(0, y), scrollY0 + before + e.dy * p);
        if (t >= e.to) done.add(k);
      } else {
        done.add(k);
        if (e.kind === "click") {
          await page.mouse.down();
          await page.mouse.up();
        } else if (e.kind === "down") await page.mouse.down();
        else if (e.kind === "up") await page.mouse.up();
        else await e.fn();
      }
    }
    await page.evaluate(() => window.__vclock.step(1000 / 30));
    await page.screenshot({ path: path.join(dir, `${String(i).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92, timeout: 120000 });
    // keep CSS transitions in step with video time: 33.3 ms of video per real ms spent per frame
    if (i % 5 === 4) {
      const perFrame = (Date.now() - t0) / (i + 1);
      await cdp.send("Animation.setPlaybackRate", { playbackRate: Math.min(1, 1000 / FPS / perFrame) }).catch(() => {});
    }
  }
  const secs = (Date.now() - t0) / 1000;
  const dst = path.join(OUT, `${id}.mp4`);
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(dir, "%05d.jpg"), "-vf", "format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-movflags", "+faststart", dst], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`${id}: ffmpeg failed`);
  if (id === "D01") fs.copyFileSync(path.join(dir, "00000.jpg"), path.join(OUT, "D01-first.jpg"));
  fs.rmSync(dir, { recursive: true, force: true });
  return { frames: n, seconds: +(n / FPS).toFixed(2), captureSeconds: +secs.toFixed(1), file: path.relative(process.cwd(), dst) };
}

/* -------------------------------- checks --------------------------------- */

async function text(page, selector = "body") {
  return (await page.locator(selector).first().innerText()).replace(/\s+/g, " ").trim();
}
function expectText(haystack, needle, what) {
  const m = needle instanceof RegExp ? haystack.match(needle) : haystack.includes(needle) ? [needle] : null;
  if (!m) throw new Error(`feature check failed: ${what} (expected ${needle})`);
  return m[0];
}
async function box(locator) {
  await locator.waitFor({ state: "visible", timeout: 30000 });
  const b = await locator.boundingBox();
  if (!b) throw new Error("element has no box");
  return b;
}
const settle = (page, ms) => page.waitForTimeout(ms);

/* -------------------------------- shots ---------------------------------- */
// set-up runs on the real clock; capture() runs on the stepped clock. ~1 s of handles over plan.json.

/** Circuit shots use Interlagos: one of the circuits built on a real 3D track model (owner's request). */
const SHOWCASE_CARD = /S[ÃA]O\s*PAULO\s*GRAND\s*PRIX/i;
async function openInspector(page, cardName = SHOWCASE_CARD) {
  await page.goto(url("/circuits"), { waitUntil: "domcontentloaded" });
  await settle(page, 5000);
  const card = page.locator("article,li,div", { hasText: cardName }).filter({ has: page.getByRole("button", { name: /INSPECT 3D/i }) }).last();
  await card.scrollIntoViewIfNeeded();
  await settle(page, 800);
  return card;
}
/** Replay shots use the 2026 Belgian GP at Spa (real 3D track model; SC laps 1–4, VSC 18 and 20–21). */
const REPLAY = "spa-francorchamps";
async function openReplay(page) {
  await page.goto(url(`/replay/${REPLAY}?autoplay=1`), { waitUntil: "domcontentloaded" });
  await settle(page, 14000);
  expectText(await text(page), /BELGIAN GRAND PRIX/i, "replay loaded");
}

const SHOTS = {
  async D01(page) {
    await page.goto(url("/"), { waitUntil: "domcontentloaded" });
    await settle(page, 7000);
    const shows = expectText(await text(page), /REWRITE\s*THE\s*RACE/i, "landing hero");
    const tl = timeline().move(720, 560, 0.5, 0.5).scroll(1500, 0.6, 5.4);
    return { ...(await capture(page, "D01", 6.5, tl)), shows };
  },
  async D02(page) {
    const card = await openInspector(page);
    const b = await box(card.getByRole("button", { name: /INSPECT 3D/i }));
    const c = await capture(page, "D02", 3.2, timeline().tapBox(b, 0.6, 0.55));
    return { ...c, shows: expectText(await text(page), /Interlagos/i, "Interlagos inspector opened (3D track model)") };
  },
  async D03(page) {
    const card = await openInspector(page);
    await card.getByRole("button", { name: /INSPECT 3D/i }).click();
    await settle(page, 4000);
    const b = await box(page.getByRole("radio", { name: /Qualifying/i }));
    const c = await capture(page, "D03", 3.2, timeline().tapBox(b, 0.5, 0.45));
    return { ...c, shows: expectText(await text(page), /POLE[\s\S]{0,60}/i, "qualifying analysis") };
  },
  async D11(page) {
    // Madrid's 38 overtakes, shown on the Race Lab card for R14 (no Madring 3D view: owner's request)
    await page.goto(url("/replay"), { waitUntil: "domcontentloaded" });
    await settle(page, 5000);
    const row = page.getByText(/^Spanish$/).first();
    await row.scrollIntoViewIfNeeded();
    await settle(page, 600);
    const bRow = await box(row);
    const tl = timeline().tapBox(bRow, 0.5, 0.45);
    let shows = "";
    tl.run(1.2, async () => {
      shows = expectText(await text(page), /OVERTAKES\s*38/i, "Madring overtakes = 38 on the R14 card (madring.json summary.overtakeCount)");
      const b = await box(page.getByText(/^OVERTAKES$/i).first());
      tl.move(b.x + b.width + 40, b.y + 30, 2.2, 0.8);
    });
    const c = await capture(page, "D11", 4.2, tl);
    return { ...c, shows };
  },
  async D04(page) {
    await openReplay(page);
    const c = await capture(page, "D04", 5.4, timeline().move(980, 420, 1.6, 1.4));
    return { ...c, shows: (await text(page)).match(/LAP \d+\/57/)?.[0] };
  },
  async D05(page) {
    await openReplay(page);
    const auto = page.locator('[title^="Auto-cut"]:visible').first();
    if ((await auto.getAttribute("aria-pressed")) !== "true") await auto.click();
    const b = await box(page.locator('[aria-label="VSC laps 20–21"]').first()); // mid-race chaos (the SC is laps 1–4)
    const c = await capture(page, "D05", 3.4, timeline().tapBox(b, 0.6, 0.55));
    return { ...c, shows: expectText(await text(page), /VIRTUAL SAFETY CAR/i, "VSC jump") + " · " + (await text(page)).match(/LAP \d+\/57/)?.[0] };
  },
  async D06(page) {
    await openReplay(page);
    const air = page.locator('[title^="Airflow"]:visible').first();
    const th = page.locator('[title^="Thermal"]:visible').first();
    if ((await air.getAttribute("aria-pressed")) === "true") await air.click();
    if ((await th.getAttribute("aria-pressed")) === "true") await th.click();
    await settle(page, 1200);
    const ba = await box(air);
    const bt = await box(th);
    const c = await capture(page, "D06", 4.4, timeline().tapBox(ba, 0.5, 0.45).tapBox(bt, 2.2, 0.4));
    return { ...c, shows: expectText(await text(page), /DIRTY AIR[\s\S]{0,40}/i, "dirty-air readout") };
  },
  async D07(page) {
    await openReplay(page);
    // Spa runs behind the safety car on laps 1–4 (no battles yet): jump the timeline to lap 8 first
    const track = await box(page.locator('[aria-label="Race position"]').first());
    await page.mouse.click(track.x + track.width * (7.5 / 44), track.y + track.height / 2);
    await settle(page, 6000);
    const panel = page.locator('[aria-label="Battle analysis"]');
    const shows = expectText(await text(page, '[aria-label="Battle analysis"]'), /BATTLE[\s\S]{0,140}/i, "battle analysis panel");
    const b = await box(panel);
    return { ...(await capture(page, "D07", 3.4, timeline().move(b.x + b.width * 0.55, b.y + b.height * 0.4, 1.0, 0.9))), shows };
  },
  async D08(page) {
    await openReplay(page);
    const whatIf = page.getByText("WHAT IF?", { exact: false }).first();
    const bw = await box(whatIf);
    // on Spa the longer race title pushes the toolbar so WHAT IF? sits half off the right edge: glide the cursor
    // onto its visible part, then press the element itself (Playwright brings it into reach)
    const tl = timeline().move(Math.min(bw.x + bw.width / 2, 1425), bw.y + bw.height / 2, 0.5, 0.45);
    tl.run(0.65, async () => whatIf.click());
    // the preset button only exists once the drawer is open: resolve it on the stepped clock
    tl.run(1.4, async () => {
      const b = await box(page.locator('[aria-label="One-tap scenarios"] button').first());
      tl.move(b.x + b.width / 2, b.y + b.height / 2, 2.0, 0.5).click(2.15);
    });
    const c = await capture(page, "D08", 5.6, tl);
    return { ...c, shows: expectText(await text(page, '[aria-label="Verdict"]'), /VERDICT[\s\S]{0,220}/i, "What If verdict") };
  },
  async D09(page) {
    await openReplay(page);
    await page.getByText("WHAT IF?", { exact: false }).first().click();
    await settle(page, 2000);
    const byo = page.locator('[aria-label="Build your own scenario"]');
    // bring the build-your-own block to the top of the drawer so every control is on screen
    await byo.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await settle(page, 1000);
    const select = byo.locator("select").first();
    const lec = await select.locator("option", { hasText: /LEC/ }).first().getAttribute("value");
    const pauseLap = byo.locator('input[type="range"]').first(); // "PAUSE LAP · reality until here", laps 1–56
    const bSel = await box(select);
    const bLap = await box(pauseLap);
    const bAdd = await box(byo.getByRole("button", { name: /ADD STOP/i }));
    const min = Number(await pauseLap.getAttribute("min")) || 1;
    const max = Number(await pauseLap.getAttribute("max")) || 56;
    const xAt = (lap) => bLap.x + ((lap - min) / Math.max(1, max - min)) * bLap.width;
    const y = bLap.y + bLap.height / 2;
    const tl = timeline().tapBox(bSel, 0.45, 0.4);
    // a native <select> popup can't be driven by mouse in headless Chromium; selectOption fires the same change
    tl.run(0.75, async () => select.selectOption(lec));
    // drag the pause-lap thumb from where it sits to lap 20 (the VSC window, laps 20–21)
    tl.run(0.95, async () => {
      const cur = Number(await pauseLap.inputValue());
      tl.move(xAt(cur), y, 1.25, 0.25).down(1.3).move(xAt(20), y, 1.9, 0.55).up(1.95);
    });
    tl.run(2.0, async () => {
      if ((await pauseLap.inputValue()) !== "20") await pauseLap.fill("20"); // same value the drag sets
    });
    tl.tapBox(bAdd, 2.45, 0.4);
    // after a driver is picked the launch button reads "REPLAY THE CHANGE" (before: "LAUNCH GHOST")
    tl.run(2.7, async () => {
      const b = await box(byo.getByRole("button", { name: /LAUNCH GHOST|REPLAY THE CHANGE/i }));
      tl.move(b.x + b.width / 2, b.y + b.height / 2, 3.15, 0.4).click(3.3);
    });
    const c = await capture(page, "D09", 5.4, tl);
    const lap = await pauseLap.inputValue().catch(() => "?");
    const verdict = await text(page, '[aria-label="Verdict"]').catch(() => "");
    return { ...c, pauseLap: lap, shows: expectText(verdict, /LECLERC[\s\S]{0,220}/i, "own-scenario verdict for Leclerc") };
  },
  async D10(page) {
    await openReplay(page);
    // Spa: penalty pin on lap 9, retirement pin on lap 25 (lap 1 sits under the SC marker; lap 13 is covered by the lap-9 popover)
    const bp = await box(page.locator('[aria-label="Lap 9 Penalty"]:visible').first());
    const bd = await box(page.locator('[aria-label="Lap 25 Retirement"]:visible').first());
    let shows = "";
    // tapping a pin filters the timeline to that driver ("HAM ONLY"); clear the filter before the retirement pin
    const tl = timeline()
      .tapBox(bp, 0.5, 0.45)
      .run(1.2, async () => (shows += (await text(page)).match(/PENALTY\s+LAP[\s\S]{0,120}/i)?.[0] ?? ""))
      .run(1.3, async () => {
        const clear = await box(page.locator('[title="Show every driver\'s events"]:visible').first());
        tl.move(clear.x + clear.width / 2, clear.y + clear.height / 2, 1.7, 0.35).click(1.8);
        tl.run(2.0, async () => {
          const r = await box(page.locator('[aria-label="Lap 25 Retirement"]:visible').first());
          tl.move(r.x + r.width / 2, r.y + r.height / 2, 2.45, 0.4).click(2.55);
          tl.run(3.3, async () => (shows += " | " + ((await text(page)).match(/RETIREMENT\s+LAP[\s\S]{0,120}/i)?.[0] ?? "")));
        });
      });
    const c = await capture(page, "D10", 3.8, tl);
    expectText(shows, /PENALTY\s+LAP\s+\d+/i, "penalty pin popover");
    expectText(shows, /RETIREMENT\s+LAP\s+\d+/i, "retirement pin popover");
    return { ...c, shows };
  },
  async D12(page) {
    await page.goto(url("/teams/aston-martin"), { waitUntil: "domcontentloaded" });
    await settle(page, 8000);
    const shows = expectText(await text(page), /EXPLODED ASSEMBLY[\s\S]{0,40}/i, "exploded assembly");
    const label = page.getByText(/EXPLODED ASSEMBLY/i).first();
    await label.scrollIntoViewIfNeeded();
    await settle(page, 1200);
    const b = await box(label);
    const cx = b.x + 300;
    const cy = b.y + 240;
    // drag to turn the car (the site says "Drag to turn and tilt")
    const tl = timeline().move(cx, cy, 0.4, 0.35).down(0.45).move(cx + 300, cy - 30, 2.6, 2.1).up(2.65);
    return { ...(await capture(page, "D12", 4.0, tl)), shows };
  },
  async D13(page) {
    await page.goto(url("/teams/aston-martin"), { waitUntil: "domcontentloaded" });
    await settle(page, 7000);
    const chart = page.getByText(/^POINTS PROGRESSION$/i).first();
    await chart.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, -140);
    await settle(page, 1500);
    const b = await box(chart);
    const c = await capture(page, "D13", 3.6, timeline().move(b.x + 200, b.y + 170, 0.5, 0.45).move(b.x + 600, b.y + 110, 2.6, 2.0));
    return { ...c, shows: expectText(await text(page), /POINTS PROGRESSION/i, "team points chart") };
  },
  async D14(page) {
    // the Drivers grid's helmet reveal on Lance's card (cursor over the face floods the helmet in), then his page
    await page.goto(url("/drivers"), { waitUntil: "domcontentloaded" });
    await settle(page, 6000);
    const card = page.locator('a[href$="/drivers/str"]').first();
    await card.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 120);
    await settle(page, 1200);
    const b = await box(card);
    const cx = b.x + b.width / 2;
    const tl = timeline()
      .move(cx - b.width * 0.3, b.y + b.height * 0.25, 0.45, 0.4)
      .move(cx + b.width * 0.22, b.y + b.height * 0.45, 1.3, 0.9)
      .move(cx - b.width * 0.15, b.y + b.height * 0.35, 2.3, 0.8)
      .move(cx, b.y + b.height * 0.4, 3.0, 0.25)
      .click(3.3);
    const c = await capture(page, "D14", 5.0, tl);
    return { ...c, shows: expectText(await text(page), /LANCE[\s\S]{0,10}STROLL/i, "Stroll driver page after the helmet reveal") };
  },
};

/* ---------------------------------- run ----------------------------------- */

const browser = await chromium.launch({
  proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"],
});
const logPath = path.join(OUT, "record-log.json");
const prev = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, "utf8")) : { shots: {} };
const log = { base: BASE, viewport: VIEW, deviceScaleFactor: DPR, fps: FPS, method: "stepped page clock + per-frame screenshots", shots: { ...prev.shots } };
let failed = 0;
for (const id of Object.keys(SHOTS).sort()) {
  if (ONLY && !ONLY.includes(id)) continue;
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: DPR });
  await ctx.addInitScript(CLOCK);
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  console.log(`${id}: set-up`);
  try {
    const res = await SHOTS[id](page);
    log.shots[id] = { ok: true, recordedAt: new Date().toISOString(), ...res, pageErrors: errors };
    console.log(`${id} ok  ${res.frames} frames (${res.seconds}s video, ${res.captureSeconds}s capture) | ${String(res.shows).slice(0, 120)}`);
  } catch (e) {
    failed++;
    log.shots[id] = { ok: false, recordedAt: new Date().toISOString(), error: e.message.split("\n")[0], pageErrors: errors };
    await page.screenshot({ path: path.join(OUT, `${id}-FAILED.png`) }).catch(() => {});
    console.log(`${id} FAILED: ${e.message.split("\n")[0]}`);
  }
  await ctx.close();
  fs.writeFileSync(logPath, JSON.stringify(log, null, 2));
}
await browser.close();
process.exit(failed ? 1 : 0);
