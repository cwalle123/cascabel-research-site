# Drone garage: handoff for the next Claude chat

**Live:** https://cwalle123.github.io/cascabel-research-site/garage/ (repo `cwalle123/cascabel-research-site`, branch `main`).
**Private copy:** artifact https://claude.ai/artifact/CxEQtkdh9HQEsHAKyhRj8a (republish from `garage/index.html`).

## What it is
A Rocket League-style garage for the POC drone **Santanero Uno** (P1, Quad 20"). The 3D factory hall fills the screen and a see-through inventory floats on the left. Each tile is a mini 3D render of a part, with its name. Clicking a tile swaps the part on the 3D drone.
- Bases: P1 (stock), P2, V1 hexa. Live cost vs cap (€2,500 POC / €5,000 V1), plus flight time, radius, days to Aruba and a one-line timeline. Details open on tap: the HUD, the ⓘ button, the build report.
- 15 slots, 84 options. **Risks tab** (CJ likes it as it is, so leave it): 40 risks shown as icon tiles with name and score, a heatmap, a 3D animation per risk, and equip buttons for the parts that lower each risk.

## Files (`src/garage/`)
| File | Role |
|---|---|
| `scene.js` | three.js r160: factory, `buildDrone()` (one group per slot), `buildGround()` (dock, tools, autonomy rings), risk effects, `makeThumbs()` (tile renders) |
| `ui.js` | state, inventory, HUD, timeline, report, risks (`RI` icon set, `RMAP` risk→part effects) |
| `app.html` | layout and CSS (`__DATA__`/`__CODE__` placeholders) |
| `update.js` | shared Update button |
| `build.py` | builds `garage/index.html` + `garage/version.json` |
| `data/options.json` | parts: cost, mass, lead time, dev weeks, pros/cons, `viz` key |
| `data/looks.json` | real product size, colours and mount point per part |
| `data/risks.json` | risk catalogue |

**Rebuild:** `python3 -I src/garage/build.py && python3 -I src/home/build.py`. To re-stamp every section, use `python3 -I scripts/stamp.py "note"`. Then commit and push.
**Test headless:** Playwright with swiftshader; route `cdn.jsdelivr.net/npm/three@0.160.0/` to a local `npm i three@0.160.0`, set `window.__TEST__=1`, wait for `window.__thumbsDone`, then call `__garage.renderOnce()` before screenshots.

## Done 2026-12-14
- Category icons carry short labels (`tag` in `build.py` slots, `fitCats()` in `ui.js`).
- Docks animate (`DK.userData.anim(u, t, drone, baseY)` in `buildGround()`, ticked in `loop()`; 9 s cycle `DOCK_S`). Swap dock: gantry pulls the pack out sideways, docks it in the rack, pushes a fresh one in. Hangar: clamshell closes/opens + beacon. Charge pad: land, contacts glow, pulse, LED bar fills. Cradle: land in funnel, box slides onto the plate. Marker mat: down-camera cone, detection box locks, guide rings, land. Cardboard: land + dust ring.
- "Run dock" toggle in the bottom tools bar (disabled with no dock). Test hook: `__garage.dockAt(u)`.

## Done 2026-12-14 (big update)
- **Parts**: 176 researched options (`data/options.json`, merged by agents' JSON): absolute `cost_eur`/`mass_g` (delta = vs frame default), `price_abs`, `mass_abs`, `score_poc`/`score_v1`, `supplier_tier`, `maker`, `why`, `specs`. Slot comparison notes in `data/slot_notes.json` (Compare button).
- **Filter + sort** per slot (`sortFilter()`, `renderFilter()` in `ui.js`).
- **H1 · Hexa 17″** (Tarot X6 class, cap €3,500) in `data/site_extract.json` + `build.py` frames.
- **Mounting**: clearance pass at end of `buildDrone()` (motor risers for wide parts, thin parts pulled inward, guards below prop plane); cameras mount ahead of / behind the box. Audit script idea: loop every frame × option, check prop discs and camera rays vs the box (was clean: 708 checks).
- **Docks**: 16 concepts, `scale` 1-5, `functions`, `stage`, `family`; new viz `tower`, `drop_box`, `lander_box` (+ pole box) with animations.
- **Risks**: 46 (`data/risks.json`), each with `anim` {env, drone_effect, steps, with_mitigation}; outdoor Aruba scene (`buildOutdoor`), 8 s story loop (`applyRA`), captions `#rCap`, mitigated outcome via `riskStory()`.
- **Mission tab**: `setMission()/missionTick()` in `scene.js`, pharmacy from `data/pharmacy.json` (Botica di Servicio Maria: shapes/colours only, no text/photos: the source must stay private), autonomy L0-L4 changes who does what + staff-min per delivery.
- Test hooks (`window.__TEST__`): `__garage.dockAt(u)`, `renderRiskAt(u)`, `missionAt(sec)`, `__gdata`, `__THREE`.

## Known caveats
- About 35 prices are verified (estimate:false); the rest are agent estimates (many sites blocked scraping). Arrive Point size/price are not public. Risk precedents are unverified.
- Flight time and range are scaled from the research-site model, so they're estimates.
- Engineering time counts the longest task plus half of the rest (overlap assumed).
