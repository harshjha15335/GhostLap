# Story bible: LANCE PARKED IT (locked)

Built with the `story-bible` skill from REEL_SCRIPT.md §2. **Every scene, prop and caption copies these descriptors
word for word.** Change a descriptor here first, then list the shots it affects (plan.json) and re-render only those.

## 1. Logline, tone, format
- **Logline:** A Lance Stroll superfan narrates the dumbest Grand Prix ever, where his hero's broken Aston Martin accidentally decides the whole race.
- **Tone:** Deadpan, chaotic, affectionate roast. The narrator *loves* Lance; everyone else gets roasted.
- **Format:** 1:55 (3450 frames), vertical 1080×1920, 30 fps. Part 1 (0:00–1:00) is a fictional race; Part 2 (1:00–1:50) is a real website demo; the end card runs 1:50–1:55 and loops into scene 1.

## 2. Cast

Drivers appear **only as cars and helmets**, never as faces or likenesses. Helmets are plain, in team colour plus a white
stripe, with no real helmet designs. The race numbers and team colours below come from `public/data/2026/season.json`.

| id | Role | Locked descriptor |
|---|---|---|
| `FAN` | Narrator (fictional, resembles no real person) | Low-poly teen boy, slim, oversized hoodie in Aston green `#229971` with a big white "18" on the back, dark-grey joggers, white socks, messy dark-brown hair (chunky faceted tufts), simple flat face with two dot eyes and no other features, wired white earphones, phone in hand |
| `STR18` | Lance's car | GhostLap low-poly F1 car in Aston green `#229971`, number 18 in white on a dark plate, helmet green with a white stripe; the "tractor" extras are a black smoke puff, a wobbling front-left wheel, and a yellow "STINKY" pine-tree air freshener hanging from the halo |
| `ALO14` | Alonso's car | Same car in Aston green `#229971`, number 14, helmet blue `#1868DB` with a yellow stripe |
| `OCO31` | Ocon's car | Same car in Haas grey `#9C9FA2`, number 31, helmet white with a red stripe |
| `RUS63` | Russell's car | Same car in Mercedes teal `#00D7B6` on a silver-grey body, number 63, helmet dark blue |
| `ANT12` | Kimi Antonelli's car | Same car in Mercedes teal `#00D7B6` on silver-grey, number 12, helmet white with teal |
| `VER3` | Verstappen's car | Same car in Red Bull blue `#4781D7`, number 3, helmet navy with an orange stripe |
| `LEC16` / `HAM44` | Ferrari cars | Same car in Ferrari red `#ED1131`, numbers 16 and 44; helmets white (16) and yellow (44) |
| `PIA81` | Piastri's car | Same car in McLaren papaya `#F47600`, number 81, helmet blue with orange |
| `NOR` | Lando's car | Same car in McLaren papaya `#F47600`, number **1** per season.json (the screenplay says #4; see the open question), helmet yellow |
| `SC` | Safety car | Low-poly silver-grey hatchback-coupé with a red/amber light bar on the roof that strobes; "SAFETY CAR" in plain black type on the side; no manufacturer badge |
| `STEWARD` / `OFFICIAL` | Desk figures | Low-poly adult in a plain navy blazer with a white shirt and a flat face (dot eyes), seen from the chest up behind the desk; no badge or logo |
| `STRATEGISTS` | Ferrari pit-wall crew | 4 low-poly figures in plain red shirts and black headsets, seen from behind and the side; heads turn in sync |
| `RADIO` | Team-radio card | Black rounded card, a white waveform that spikes, the car number in a team-colour chip, the line in white bold; swears shown as `[BLEEP]` |
| `TOWER` | Timing tower | Dark translucent column, rows of position, team-colour chip, 3-letter code, gap; JetBrains Mono for the numbers |

### Car base (every car)
GhostLap's own procedural F1 car geometry (ported read-only from `src/components/three/carGeometry.ts` into
`reel-studio/src/brainrot/car/`), flat-shaded, low detail, body in the team colour, carbon parts `#1a1d22`, matte black
tyres with **no sidewall lettering**, race number on the nose and the engine cover. **No team, sponsor, tyre, F1 or FIA logos.**

## 3. Locations

| id | Descriptor | Time and light |
|---|---|---|
| `BEDROOM` | The Fan's small room: a single bed with a grey duvet, a dark-blue wall with a pink-cyan-purple RGB LED strip along the ceiling, a "#18" poster (green with a big white 18, nothing else), a small desk shrine of green "18" merch (cap, mini car, flag), a TV on the dresser | Night; warm practical lamp plus pulsing RGB, deep-blue window |
| `CIRCUIT` | A made-up city street circuit: grey asphalt with white edge lines, red/white kerbs, light-grey concrete walls with blank pastel wraps (no text), low-poly pastel buildings and palm-like trees behind the fence | Golden hour; warm low sun, long soft shadows |
| `RUNOFF` | A painted tarmac run-off beside the circuit, with a white-lined parking bay and the words "RESERVED 18" painted inside it | Golden hour, top-down |
| `HAIRPIN` | A tight 180° corner of `CIRCUIT`, tyre wall, a small low-poly grandstand of blocky fans | Golden hour |
| `PITLANE` / `PITEXIT` / `PITENTRY` | Pit lane with grey garages, painted box positions, white pit-exit line, a green/red pit-exit light | Golden hour |
| `PITWALL` | The Ferrari-red pit-wall gantry only: a red bench, 4 monitors with abstract graphs, the `STRATEGISTS` | Golden hour, shaded |
| `STEWARDS` | A beige office: a wood desk, a gavel, a red rubber stamp, paper sheets, a plain grey wall with a clock | Interior, cool fluorescent light |
| `PHONE` | The Fan's phone screen: the real GhostLap landing page (Part 2 footage) | Screen glow |

## 4. Props
`STINKY` air freshener (yellow pine tree, black "STINKY" text) · the "RESERVED 18" bay · the stamp (red, imprints "OCON · 5 s"
or "APPROVED") · the whiteboard ("PLAN A: NO" / "PLAN B: ALSO NO", red marker) · the MADRID blueprint (a blue sheet with a
squiggly white track and "MADRID") · confetti (papaya, white and gold) · the Alonso dash showing "LOL" · the thought bubble
(contract + "?") · the rain cloud · the 👀 bubble · the Fan's phone (black slab, rounded).

## 5. Style
- **Medium:** low-poly 3D, flat-shaded faceted geometry, saturated colours, soft shadows (PCF soft), warm key light plus cool fill, light bloom on emissives. It matches EDIT_SPEC §3.
- **Palette:** golden-hour amber `#FFB86B` key, sky `#9BC7E8`, asphalt `#5A5E66`, concrete `#D9D4CC`, plus the team colours. GhostLap accents: pink `#FF2E93`, cyan `#00F0FF`.
- **Lens language:** a 35–50 mm equivalent, close to the subject; every shot pushes in; exteriors on a 4–12° dutch tilt; the re-hook snap-zooms.
- **Type:** VO captions in Inter Black, white, black outline, keyword pink. Title stickers in Anton, tilted pills. Data in JetBrains Mono.
- **Negatives:** no photoreal textures, no real logos or wordmarks, no real faces or helmet designs, no FIA/F1 marks, no Pirelli lettering, nothing from the reference video.

## 6. Rules (never change)
1. The **"FICTIONAL RACE · SATIRE"** tag sits top-left (x 48, y 236, inside the safe zone) for all of Part 1 (frames 0–1799), readable at phone size.
2. Team identity comes from colour and number only.
3. Radio lines are obviously jokes, never presented as real quotes; swears are bleeped in the clean cut.
4. Part 2 shows only real app screens and real data; nothing is edited or mocked.
5. Screen direction: the race runs left → right in every side shot; the Fan faces camera-left in the bedroom.
6. Captions stay inside the safe zones: top 220 px, right 140 px, bottom 260 px.
7. Voice: deadpan "Stroll fan" narrator, fast; the voice id and settings are recorded at STOP 2.
