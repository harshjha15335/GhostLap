# Drivers page image sources

Every driver image used on the Drivers page, where it came from, and its status.

> Driver portraits and helmet images © Formula 1 / respective teams. Unofficial fan project, not affiliated with Formula 1.

The page shows this credit line. Using these images is the project owner's decision, for a
credited, non-commercial fan / competition entry. The images are **not committed to git**: they are
downloaded and processed locally (see "Rebuild" below) into gitignored folders.

## Rebuild

```sh
python3 scripts/drivers/fetch_portraits.py          # official portraits -> scripts/drivers/source/<CODE>/portrait.png
# helmet photos: download the image URLs listed below into scripts/drivers/source/_raw/<CODE>/
# (file names as in scripts/drivers/helmet_sources.json), then
pip install "rembg[cpu]" && python3 scripts/drivers/prep_helmets.py   # -> scripts/drivers/source/<CODE>/helmet.png
python3 scripts/drivers/process_driver_media.py     # -> public/drivers/<code>/*.webp + src/components/drivers/media.generated.json
```

Better helmet image later? Save a transparent cut-out as `scripts/drivers/source/<CODE>/helmet.png`,
tune `scripts/drivers/align_overrides.json` if needed, and rerun `process_driver_media.py`.

## Portraits

All 22: official formula1.com 2026 driver portraits, front view, transparent full-body cut-outs, 1336-1608 x 3840 px originals
(media.formula1.com image CDN), season 2026. Processed to 4:5 head-and-shoulders WebP at 1600 and 800 px tall.

| Driver | Code | Team | Source URL |
|---|---|---|---|
| Pierre Gasly | GAS | Alpine | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/alpine/piegas01/2026alpinepiegas01front.png |
| Franco Colapinto | COL | Alpine | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/alpine/fracol01/2026alpinefracol01front.png |
| Fernando Alonso | ALO | Aston Martin | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/astonmartin/feralo01/2026astonmartinferalo01front.png |
| Lance Stroll | STR | Aston Martin | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/astonmartin/lanstr01/2026astonmartinlanstr01front.png |
| Gabriel Bortoleto | BOR | Audi | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/audi/gabbor01/2026audigabbor01front.png |
| Nico Hulkenberg | HUL | Audi | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/audi/nichul01/2026audinichul01front.png |
| Sergio Perez | PER | Cadillac | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/cadillac/serper01/2026cadillacserper01front.png |
| Valtteri Bottas | BOT | Cadillac | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/cadillac/valbot01/2026cadillacvalbot01front.png |
| Charles Leclerc | LEC | Ferrari | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/ferrari/chalec01/2026ferrarichalec01front.png |
| Lewis Hamilton | HAM | Ferrari | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/ferrari/lewham01/2026ferrarilewham01front.png |
| Esteban Ocon | OCO | Haas F1 Team | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/haasf1team/estoco01/2026haasf1teamestoco01front.png |
| Oliver Bearman | BEA | Haas F1 Team | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/haasf1team/olibea01/2026haasf1teamolibea01front.png |
| Lando Norris | NOR | McLaren | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/mclaren/lannor01/2026mclarenlannor01front.png |
| Oscar Piastri | PIA | McLaren | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/mclaren/oscpia01/2026mclarenoscpia01front.png |
| Kimi Antonelli | ANT | Mercedes | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/mercedes/andant01/2026mercedesandant01front.png |
| George Russell | RUS | Mercedes | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/mercedes/georus01/2026mercedesgeorus01front.png |
| Liam Lawson | LAW | Racing Bulls | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/racingbulls/lialaw01/2026racingbullslialaw01front.png |
| Arvid Lindblad | LIN | Racing Bulls | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/racingbulls/arvlin01/2026racingbullsarvlin01front.png |
| Max Verstappen | VER | Red Bull Racing | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/redbullracing/maxver01/2026redbullracingmaxver01front.png |
| Isack Hadjar | HAD | Red Bull Racing | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/redbullracing/isahad01/2026redbullracingisahad01front.png |
| Alexander Albon | ALB | Williams | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/williams/alealb01/2026williamsalealb01front.png |
| Carlos Sainz | SAI | Williams | https://media.formula1.com/image/upload/v1740000001/common/f1/2026/williams/carsai01/2026williamscarsai01front.png |

## Helmets

Season 2026 (main) helmet designs. Searched first on the team's official site and shop and the
driver's own site and store, then on official helmet-maker / F1 memorabilia pages, then
helmetarchive.com (the four helmets kept from the first pass). Most images are product photos of
the licensed Bell 1:2 / team mini-helmet replicas of the 2026 season design, sold by the team or
the driver. Backgrounds are removed with rembg (isnet-general-use); helmet pixels are never
repainted, generated or upscaled by us. Drivers without a usable image show a
"2026 helmet · coming soon" panel in the reveal. Retrieved 2026-11-28.

| Driver | Code | Status | Publisher | Page | Image URL | Date | View | Notes |
|---|---|---|---|---|---|---|---|---|
| Kimi Antonelli | ANT | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1495x1600 |
| George Russell | RUS | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1811x1951 |
| Lando Norris | NOR | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1149x1603 |
| Oscar Piastri | PIA | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 324x355 (soft at 1600 px) |
| Charles Leclerc | LEC | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1243x1347 |
| Lewis Hamilton | HAM | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 286x363 (soft at 1600 px) |
| Isack Hadjar | HAD | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1722x2000 |
| Arvid Lindblad | LIN | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1384x1600 |
| Carlos Sainz | SAI | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 477x607 |
| Nico Hulkenberg | HUL | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1360x1600 |
| Gabriel Bortoleto | BOR | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1224x1600 |
| Valtteri Bottas | BOT | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1600x1558 |
| Sergio Perez | PER | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 647x810 |
| Max Verstappen | VER | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 630x809 |
| Alexander Albon | ALB | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 520x590 (soft at 1600 px) |
| Pierre Gasly | GAS | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 277x316 (soft at 1600 px) |
| Esteban Ocon | OCO | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 591x649 |
| Fernando Alonso | ALO | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 260x276 (soft at 1600 px) |
| Lance Stroll | STR | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 355x417 (soft at 1600 px) |
| Franco Colapinto | COL | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 259x277 (soft at 1600 px) |
| Oliver Bearman | BEA | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 1280x1480 |
| Liam Lawson | LAW | clean | supplied by the project owner (source not stated) | — | — | 2026-12-01 | straight front | transparent cut-out, 308x329 (soft at 1600 px) |

Reserves and one-off substitutes in the 2026 data (not shown on the page): Yuki Tsunoda
(TSU, Racing Bulls, 3 race entries), Ryo Hirakawa (HIR, Haas, 1), Rafael Câmara (CAM, Haas, 1).
