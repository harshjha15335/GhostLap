# 3D Model and Asset Credits

## 3D Car Design References
- **Model**: "2026 Mercedes W17"
- **Author**: Dave Love / Tyler_Dave (https://sketchfab.com/Tyler_Dave)
- **Source**: https://sketchfab.com/3d-models/2026-mercedes-w17-b806f1e70aa343219e7158169549b97b
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/)
- **Usage**: The car model shown on every page. Decimated into three LODs (`w17-high/mid/low.glb`,
  built by `scripts/models/build-w17.mjs`), split into sub-assemblies for the exploded view, and
  re-skinned with each team's livery (other teams' liveries are GhostLap modifications, not the
  author's work). Modified from the original.

- **Model**: "F1 2026 concept (polygon model)"
- **Author**: Qvist_designs (https://sketchfab.com/Qvist_designs)
- **Source**: https://sketchfab.com/3d-models/f1-2026-concept-polygon-model-ea3bde709b1e4dc9b0ec8557d106ed42
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/)
- **Usage**: Reference proportions, aerodynamic sub-assemblies, and regulation contours for GhostLap 2026's procedural 3D model.

## Safety Car
- **Model**: "sedan-sports" from the **Car Kit** (v3.1)
- **Author**: Kenney (https://www.kenney.nl) — https://kenney.nl/assets/car-kit
- **License**: Creative Commons Zero (CC0 1.0) (http://creativecommons.org/publicdomain/zero/1.0/) — attribution not required, given with thanks
- **Usage**: `safety-car/safety-car.glb` (~22 KB, 1 primitive), the Race Lab safety car. Built by
  `scripts/models/build-safety-car.mjs`: palette texture baked to vertex colours, red body
  swatches repainted silver, meshes joined, meshopt-compressed. The light bar and "SAFETY CAR"
  lettering are added at runtime; no manufacturer or sponsor marks. (The real 2026 FIA safety
  cars are Mercedes-AMG road cars; GhostLap shows one generic coupé.)

## Albert Park (Melbourne) 2026 Circuit Environment
- **Map & Surroundings Data**: OpenStreetMap contributors (https://www.openstreetmap.org/copyright)
- **License**: Open Database License (ODbL 1.0) — "© OpenStreetMap contributors"
- **Usage**: Albert Park Lake & island outlines, sports ovals, Albert Park Golf Course, park roads/paths, Lakeside Stadium/MSAC/park buildings, St Kilda Road & Melbourne CBD skyline footprints/heights, boatsheds/jetties, and parkland tree locations extracted via `scripts/circuits/build_albert_park.py`.

- **3D Visual Reference**: "melbourne circuit"
- **Author**: amogusstrikesback2 (https://sketchfab.com/amogusstrikesback2)
- **Source**: https://sketchfab.com/3d-models/melbourne-circuit-747e7406b356449a83bbeb612264f4da
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/)
- **Usage**: Visual reference for pit building, grandstand proportions, and lakeside massing (original mesh not shipped).

- **3D Visual Reference**: "Albert Park Circuit Melbourne 2018 layout"
- **Author**: Dave Love SketchFab (https://sketchfab.com/Tyler_Dave)
- **Source**: https://sketchfab.com/3d-models/albert-park-circuit-melbourne-2018-layout-98baf7817404430f9caaa5cee7a1c7a7
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/)
- **Usage**: Visual reference for lakeside proportions only (pre-2021 layout and legacy signage not copied; original mesh not shipped).

### 2026 Trackside Partner Logo Atlas (`public/models/circuits/melbourne/ads.webp` & `ads_low.webp`)
Rasterised via `scripts/circuits/build_albert_park_logos.py` from official SVG files on Wikimedia Commons (trademarks belong to their respective owners; used for historical/editorial motorsport depiction of the 2026 Australian Grand Prix):

| Brand | Source (Wikimedia Commons) | Licence / Note |
| --- | --- | --- |
| **Qatar Airways** | https://commons.wikimedia.org/wiki/File:Qatar_Airways_logo.svg | Public domain (below threshold of originality) / trademark |
| **Formula 1** | https://commons.wikimedia.org/wiki/File:F1.svg | Public domain (below threshold of originality) / trademark |
| **Pirelli** | https://commons.wikimedia.org/wiki/File:Pirelli_-_logo_full_(Italy,_1997).svg | Public domain (below threshold of originality) / trademark |
| **Saudi Aramco** | https://commons.wikimedia.org/wiki/File:Saudi_aramco_logo.svg | Public domain (below threshold of originality) / trademark |
| **DHL** | https://commons.wikimedia.org/wiki/File:DHL_Logo.svg | Public domain (below threshold of originality) / trademark |
| **Heineken** | https://commons.wikimedia.org/wiki/File:Heineken_logo.svg | Public domain (below threshold of originality) / trademark |
| **Lenovo** | https://commons.wikimedia.org/wiki/File:Lenovo_logo_2015.svg | Public domain (below threshold of originality) / trademark |
| **LVMH** | https://commons.wikimedia.org/wiki/File:LVMH_logo.svg | Public domain (below threshold of originality) / trademark |
| **TAG Heuer** | https://commons.wikimedia.org/wiki/File:TAG_Heuer_Logo.svg | Public domain (below threshold of originality) / trademark |
| **MSC Cruises** | https://commons.wikimedia.org/wiki/File:MSC_Cruises_de_logo.svg | Public domain (below threshold of originality) / trademark |
| **Amazon Web Services (AWS)** | https://commons.wikimedia.org/wiki/File:Amazon_Web_Services_Logo.svg | Apache License 2.0 / trademark |
| **Salesforce** | https://commons.wikimedia.org/wiki/File:Salesforce.com_logo.svg | Public domain (below threshold of originality) / trademark |
| **American Express** | https://commons.wikimedia.org/wiki/File:American_Express_logo_(2018).svg | Public domain (below threshold of originality) / trademark |
| **Crypto.com** | Text fallback (no verified official SVG on Wikimedia Commons) | Rendered in plain bold sans-serif typography |


## Shanghai International Circuit (2026 Chinese GP) Environment
- **Map & Surroundings Data**: OpenStreetMap contributors (https://www.openstreetmap.org/copyright)
- **License**: Open Database License (ODbL 1.0) — "© OpenStreetMap contributors"
- **Usage**: Paddock lake, ponds/canals, car parks/plazas, Jiading roads/expressways, buildings, and green-belt trees extracted via `scripts/circuits/build_shanghai.py`.

- **3D Visual Reference**: "Shanghai International Circuit 2018 layout"
- **Author**: Dave Love SketchFab (https://sketchfab.com/Tyler_Dave)
- **Source**: https://sketchfab.com/3d-models/shanghai-international-circuit-2018-layout-4d3365f4de6442a5ae56e8807c518c4f
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/)
- **Usage**: Visual reference for Main Grandstand A canopy, twin wing bridges, and paddock pavilion proportions (original 1.37M-face mesh not shipped).

- **2026 Trackside Partner Logo Atlas**: `public/models/circuits/shanghai/ads.webp` & `ads_low.webp` — uses the same 13 verified Wikimedia Commons SVG logos + Crypto.com text fallback documented above.

## 3D Circuit Style Reference
- **Project**: F1TrackViewer / Boxlane
- **Author**: Makakashan (https://github.com/makakashan)
- **Source**: https://github.com/makakashan/F1TrackViewer · https://boxlane.pages.dev
- **License**: MIT License
- **Usage**: Diorama terrain block, racing line ribbon extrusion, kerb ramp profiles, and track environment generation techniques.

## Racetrack Geometry and Widths
- **Database**: TUMFTM racetrack-database
- **Author**: Institute of Automotive Technology, Technical University of Munich
- **Source**: https://github.com/TUMFTM/racetrack-database
- **License**: LGPL-3.0

## Team Liveries
- **Sources**: See `public/liveries/SOURCES.md` for individual team livery sheet attributions.

## Race & Telemetry Data
- **Source**: OpenF1 (https://openf1.org)

## Circuit de Barcelona-Catalunya and Circuit of the Americas (3D surroundings)
- **Models**: "circuit de catalunya" (https://sketchfab.com/3d-models/circuit-de-catalunya-3437118430674bee8f22b1416e2a57bf) and "circuit of the americas" (https://sketchfab.com/3d-models/circuit-of-the-americas-e1e94a86bba442309816bb7eb7fa1cb6)
- **Author**: amogusstrikesback2 (https://sketchfab.com/amogusstrikesback2)
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/), as stated by the uploader
- **Changes**: fitted onto the OpenF1 racing line (scale, rotation, smooth warp; `scripts/circuits/sketchfab/align.py`), objects standing on the racing surface removed, crowd cards and backdrop hills removed (COTA), meshes merged and simplified, textures reduced to WebP (`build-circuit.mjs`). Files: `circuits/catalunya/catalunya-{high,low}.glb`, `circuits/austin/austin-{high,low}.glb`.
- **Note**: the source files' material and texture names suggest they were extracted from a racing video game; the CC-BY licence is the uploader's claim and has not been verified with the original rights holder.

## Silverstone, Monza, Spa-Francorchamps, Hungaroring, Zandvoort, Red Bull Ring, Montréal, Sepang and Marina Bay (3D surroundings)
- **Models** (all by Dave Love SketchFab / Tyler_Dave, https://sketchfab.com/Tyler_Dave):
  - "Silverstone Circuit 2024 layout" (https://sketchfab.com/3d-models/silverstone-circuit-2024-layout-bbaf4b12d5244c76998fd44f771fc0b3)
  - "Autodromo Nazionale Monza Circuit 2020 layout" (https://sketchfab.com/3d-models/autodromo-nazionale-monza-circuit-2020-layout-25ed955115094de382935aa6d1a1e9c6)
  - "Circuit de Spa-Francorchamps 2022 layout" (https://sketchfab.com/3d-models/circuit-de-spa-francorchamps-2022-layout-ac681fbf548144498c130c3aa0adeb54)
  - "Hungaroring 2020 layout" (https://sketchfab.com/3d-models/hungaroring-2020-layout-33392c9fe6884df6b696ab84053fd0c7)
  - "Circuit Zandvoort 2023 layout" (https://sketchfab.com/3d-models/circuit-zandvoort-2023-layout-cba9c3284344481a97e0fe881f78eb7c)
  - "Redbull Ring 2025 Layout" (https://sketchfab.com/3d-models/redbull-ring-2025-layout-f73494f1cdad41678cb85c59057baeb9)
  - "Circuit Gilles Villeneuve Montreal 2019 layout" (https://sketchfab.com/3d-models/circuit-gilles-villeneuve-montreal-2019-layout-5875d33d5ddb44f4a6c1188ed6776fa8)
  - "Sepang International Circuit 2025 layout" (https://sketchfab.com/3d-models/sepang-international-circuit-2025-layout-590bf243480e43f18e588a3908daa4df)
  - "Marina Bay Street Circuit" (https://sketchfab.com/3d-models/marina-bay-street-circuit-e665d831c57546609d4c15287a6107b7)
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/), as stated by the uploader
- **Changes**: as for Catalunya/COTA above (fitted onto the OpenF1 racing line, objects on the racing surface removed, merged, simplified, WebP textures). Files: `circuits/<slug>/<slug>-{high,low}.glb` for silverstone, monza, spa-francorchamps, hungaroring, zandvoort, spielberg, montreal, kuala-lumpur, singapore.
- **Note**: the source files contain Assetto Corsa / Kunos Simulazioni branding textures, which suggests they were extracted from racing-game mods; the CC-BY licence is the uploader's claim and has not been verified with the original rights holders.

## Suzuka Circuit (3D surroundings)
- **Model**: "suzuka circuit" (https://sketchfab.com/3d-models/suzuka-circuit-1fd9788a3690435dbee84bc0fcbf132f)
- **Author**: amogusstrikesback2 (https://sketchfab.com/amogusstrikesback2)
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/), as stated by the uploader
- **Changes**: as for Catalunya/COTA above; backdrop sky/hills mesh removed. Files: `circuits/suzuka/suzuka-{high,low}.glb`.
- **Note**: as for Catalunya/COTA, the material names suggest extraction from a racing video game; the licence is the uploader's claim.

## Circuit de Monaco (3D surroundings, low-poly)
- **Model**: "Monaco GP racetrack" (https://sketchfab.com/3d-models/monaco-gp-racetrack-ebb9b9a0c19e4801815b19c55d14dea3)
- **Author**: narlankaaditya (https://sketchfab.com/narlankaaditya)
- **License**: Creative Commons Attribution (CC-BY 4.0) (http://creativecommons.org/licenses/by/4.0/)
- **Changes**: fitted onto the OpenF1 racing line, objects on the racing surface removed, compressed. Files: `circuits/monte-carlo/monte-carlo-{high,low}.glb`.
