# GhostLap 2026

**A kinetic 3D debrief of the 2026 Formula 1 season, with a "What If?" ghost-car strategy simulator.**

**Live:** https://ghostlap.embarko.app

GhostLap replays every completed 2026 race in 3D from real [OpenF1](https://openf1.org) data, then lets you
change a strategy call (pit earlier, another tyre, one stop fewer) and race a ghost car against what really
happened. It runs offline-first: the browser never calls the OpenF1 API, it reads pre-built data bundles.

## What's inside

| Page | What you get |
| --- | --- |
| **Home** | Scroll-driven season story: standings, strategy picks and a physics pile of tyre compounds in the footer |
| **Circuits** | Every 2026 venue with its layout, flag-lettered name and race stats. 14 tracks have full 3D venue models, the rest get cartoon scenery (Baku, Mexico City and Miami built from OpenStreetMap) |
| **Race Lab** (`/replay`) | Full race replay with real car positions: timing tower, lap scrubber with pit/SC/penalty pins, broadcast/chase/top-down cameras with auto-cuts to incidents, live battle analysis, airflow and tyre-thermal overlays, safety car, weather and time of day |
| **What If?** | One-tap or custom pit-stop scenarios per driver. A ghost car runs the new strategy beside the real one, with a verdict on positions gained or lost |
| **Teams** | Constructors in championship order with stats, sparklines and a live 3D car per card (hover or tap 3D); each garage has an exploded, draggable W17 with upgrade markers |
| **Drivers** | Championship-order grid with a helmet reveal on hover, plus a stats page per driver |

Real-world facts (results, upgrades, power-unit usage) come only from the data; where there is none, the
site says "no data" rather than inventing it.

## Tech stack

React 18 + TypeScript (strict) + Vite, Tailwind, three.js via @react-three/fiber and drei, GSAP, Zustand,
React Router; Vitest for tests; Python 3 (standard library) for the data scripts. Each route owns at most
one WebGL canvas and is lazy-loaded.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck    # TypeScript
npm test             # Vitest
npm run build        # production build in dist/
npm run fetch-data   # refresh public/data/2026 from api.openf1.org (needs network)
```

Data lives in `public/data/2026/` (season, per-race JSON and binary position tracks), with an embedded
fallback in `src/data/seed/`. The shared data contract is `src/types/index.ts`.

## Project layout

```
src/
  components/   pages and scenes (landing, circuits, replay = Race Lab, teams, drivers, three, track)
  engine/       data loading, circuit geometry, race interpolation, real positions and the What If strategy simulator
  data/         circuit metadata and the embedded seed data
  store/        Zustand stores
  types/        shared data contract
scripts/        data fetchers and the circuit / car / driver-media build pipelines
public/         data bundles and compressed 3D models
docs/           design references and Race Lab notes
```

## AI agent workflow

This repo is set up for a multi-agent workflow. Claude Code runs as the Firstmate
supervisor and Gemini CLI runs the workers. See [docs/AGENT_SETUP.md](docs/AGENT_SETUP.md).
Agent rules live in [AGENTS.md](AGENTS.md); `CLAUDE.md` and `GEMINI.md` import it.

## Data sources and credits

| Source | Used for | Licence |
| --- | --- | --- |
| [OpenF1](https://openf1.org) | Season, race and lap data; circuit layouts from location telemetry | see openf1.org |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Albert Park (Melbourne) lake, islands, parkland roads/paths, sports ovals, golf course, buildings, St Kilda Rd & Melbourne CBD skyline, and trees aligned by `scripts/circuits/build_albert_park.py`; Shanghai International Circuit paddock lake, ponds/canals, plazas, roads, buildings, and trees aligned by `scripts/circuits/build_shanghai.py`; cartoon surroundings for Baku, Mexico City and Miami built by `scripts/circuits/baku/` | ODbL 1.0 (`© OpenStreetMap contributors`) |
| [TUMFTM/racetrack-database](https://github.com/TUMFTM/racetrack-database) | Real per-point track widths (centre lines from OpenStreetMap, widths from satellite imagery), aligned to the OpenF1 layouts by `scripts/track_widths.py` | LGPL-3.0 |
| [Boxlane / F1TrackViewer](https://github.com/makakashan/F1TrackViewer) | Inspiration for the 3D circuit layout approach (corner/kerb/run-off rules, diorama look); no code or assets copied verbatim | MIT |
| Sketchfab circuit and car models (CC-BY 4.0, authors listed in [`public/models/CREDITS.md`](public/models/CREDITS.md)) | The 3D circuit venues and the W17 car, rebuilt and compressed by `scripts/circuits/sketchfab/` and `scripts/models/` | CC-BY 4.0 (some CC0) |
| [flag-icons](https://github.com/lipis/flag-icons) (npm `flag-icons`) | Country flag SVGs used as the letter fill of race names on the Circuits page; bundled locally at build time, never hotlinked | MIT |
| Sketchfab visual references ([amogusstrikesback2](https://sketchfab.com/3d-models/melbourne-circuit-747e7406b356449a83bbeb612264f4da), [Dave Love — Melbourne](https://sketchfab.com/3d-models/albert-park-circuit-melbourne-2018-layout-98baf7817404430f9caaa5cee7a1c7a7), [Dave Love — Shanghai](https://sketchfab.com/3d-models/shanghai-international-circuit-2018-layout-4d3365f4de6442a5ae56e8807c518c4f)) | Visual proportion references for Melbourne pit complex & lakeside massing (original heavy meshes not shipped; see `public/models/CREDITS.md`) | CC-BY 4.0 |

Track widths: TUMFTM racetrack-database (LGPL-3.0) · Layout approach inspired by Boxlane/F1TrackViewer (MIT) · Map data: © OpenStreetMap contributors (ODbL).
Circuits without a model or OpenStreetMap build use procedural cartoon scenery.

Driver portraits and helmet images are © their owners. They are processed locally by `scripts/drivers/` into gitignored folders and are never committed (see [`public/drivers/SOURCES.md`](public/drivers/SOURCES.md)).

GhostLap is an unofficial fan project. It is not associated with Formula 1, the FIA or any team; F1, FORMULA 1 and related marks belong to their owners.
