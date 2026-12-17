# Drone garage: handoff for the next Claude chat

> **17 Dec 2026: Santanero Uno is now engine design N3c (quad 22″ MN501-S + MF2211, rev E layout). See /CLAUDE.md. Lines below about the 20″ X6212S build are history.**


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

## Done 2026-12-14 (fixes)
- Inventory tiles no longer overlap in long slots (sensors, dock): `.tile` is square by padding (`height:0;padding-bottom:100%`), not aspect-ratio.
- Risks: each risk has `anim.loc` = `air` (flying, dock hidden), `drop` (on the ground at the customer, no dock), `base` (home base, its dock if fitted), `indoor`. `applyLoc()`/`dH()` in `scene.js`. Fixed stories: salt_motor and no_customer now play in the air, rain_salt at base, landing_people holds instead of landing, wrong_address lands at the wrong house.
- Mission panel: no scroll (fits 1280×720). Phase strip (machine vs person, click to jump), "now" card, 3 KPIs, Dock & energy card (swap / charge / by hand, live battery bar, dock functions), all steps in a collapsed `<details>`. Service phase plays the dock's own animation for auto-swap and charging docks.
- Outdoor scene: no cacti/trees on the road, in houses, in the car park, the pharmacy, the street or the customer's yard; houses no longer overlap.

## Done 2026-12-14: prop vs dock clearance (audit clean)
`src/garage/test/audit.js` (run through `shot.py`, ~8 min headless) checks every frame (P1, P2, H1, V1-1) × 16 docks × 20 dock-animation steps. Prop disc = hub + farthest blade vertex (blade-angle independent), ±2 cm, 1 cm margin; a dock mesh only counts if its real triangles enter a disc, so hollow hangar shells are tested properly (the old bounding-box check flagged them falsely). **Result: 0 clashes** (was 16 pairs).
- `droneFit(drone, frame)` in `scene.js` measures the drone (prop discs, square reach, prop height, top); `buildGround(..., drone)` now gets the built drone and docks size themselves from it.
- Tower: guide pole on the deck corner with the most room from the props (pushed out on a bracket if needed).
- Swap dock / quick-swap rack: overhead gantry replaced by a side-loader arm that runs out of the rack at pack height, under the props (a vertical rod can't pass between prop discs: ~2 cm gap).
- Lander box: walls and lid sized to the props (`2·(sq+0.07)` wide, lid above prop plane and drone top).
- Hangars: clamshell radius from the drone; the weather mast moved behind the shell (it stood inside the closed lid).

## Known caveats
- About 35 prices are verified (estimate:false); the rest are agent estimates (many sites blocked scraping). Arrive Point size/price are not public. Risk precedents are unverified.
- Flight time and range are scaled from the research-site model, so they're estimates.
- Engineering time counts the longest task plus half of the rest (overlap assumed).

## Tutorial (15 Dec 2026)
- 16-step spotlight tutorial: steps in `src/garage/tour.js`, engine in `src/common/tour.js` (shared with the Dock Lab), injected by `build.py`. **?** button in the top-right bar; opens by itself on the first visit (localStorage `cascabel-garage-tour-seen`), never with `__TEST__` or `?notour`.
- Covers frames, slots, Compare, sort/filter, tiles, ⓘ details, the Dock slot (incl. Dock Lab docks), HUD, timeline, tools, Update/Loadouts/Undo/Reset, Risks, Mission, Dock Lab. **When you add a feature, add or edit a step there.** It restores the tab and slot it changed.

## Done 2026-12-16: POC dock in the garage
- New dock option `dock_poc_cabinet` (viz `poc_cabinet`): the Santanero Uno POC dock, same model as the private Site Planner. `src/garage/pocdock.js` is a COPY of `cascabel-drone-site-planner/source/web/sim/pocdock.js`: edit there, copy here, rebuild.
- 9 s dock cycle: land empty, bars centre + clamps, cassette swap, courier drawer restock, lift loads the box, release, take off. `buildGround()` passes `cassY` so the swap height follows the fitted drone's battery and stays under its props (audit: 0 clashes on P1, P2, H1, V1-1).
- Open task: the dock mechanism still has to be fully designed (see the Site Planner repo's CLAUDE.md, "OPEN TASK").

## Done 2026-12-16: Santanero Uno engineering page (`/garage/uno/`)
- Right-click (desktop) or long-press (touch) the **Santanero Uno** frame button → `garage/uno/` (hook at `renderFrames()` in `ui.js`, tour step 2 mentions it).
- Source `src/garage/uno/`: `app.html` (layout), `model.js` (own three.js model, every mesh has `userData.pid` = mass-model part id; colour modes Real/Material/Safety factor, explode, camera cones, CFD slice plane, STL export), `ui.js` (8 tabs, SVG charts, Mohr circles, coverage maps, landing-spot demo), `build.py`.
- Numbers: `src/garage/uno/analysis/analysis.py` (+ `params.json` researched inputs) → `uno_analysis.json`; CFD `lbm.c` / `lbm2.c` (D3Q19 LBM-LES, `CUBE=1` validation) → `cfd_*.json` + `.f32` slices. Rerun: `cd src/garage/uno/analysis && python3 analysis.py && cd .. && python3 -I build.py`.
- When real masses come in: edit `params.json` mass_g, rerun.

## Done 2026-12-16 (evening): multi-design engineering engine
- `src/garage/eng/`: `designs.py` (component library + design catalogue → `designs/*.json`), `engine.py` (one design JSON → full analysis JSON, ~4 s; `QUICK=1 PAYLOAD=x` → slider subset), `run_all.py` (all designs, payload sweep 0–2.5 kg, `out/compare.json`), `defaults.json` (air, cameras, LTE, route/cost model, requirements), `lbm.c` + `cfd_*` (Uno CFD; other designs use build-up × Uno CFD factor).
- Cost model = L2 route, calibrated to Santanero Uno's €2,485 (`route.calib_eur`).
- Page `garage/uno/`: design switcher (`?d=<id>`), Compare tab, payload slider on Overview, camera layout D (2 down cams on the outer side of the gear legs) is the default.
- New design = add a `design(...)` line in `designs.py` (and parts to MOT/PROP/BAT if new), rerun the three commands in the README.

## Done 2026-12-16 (night): N2c is the new Santanero Uno
- `src/garage/eng/promote.py N2c` wrote the engine result into `data/site_extract.json` P1 (geometry 22″ / 850 mm wheelbase / 1.17 m footprint, specs, cost €2,530, BOM, risks). Santanero Uno v0 is frozen in `eng/base_P1_v0.json` (designs.py uses it as the base for every Uno variant).
- Garage: P1 includes `cam_nose_legs` (new camera viz: nose + 2 leg down cams) and `props_mf2211`; battery tray on an 80 mm riser (`geometry.battery_riser_mm`).
- POC dock (`pocdock.js`): tower moved 50 mm out (z -0.71..-1.23), arm stages 0.32 m (stroke 0.777 m), default cassette height 0.5175 m; scene.js passes the real pack height when the pack sits above the props. Same change is needed in the Site Planner copy (cascabel-drone-site-planner/source/web/sim/pocdock.js).

## Done 2026-12-16 (late): back to the ordered build (engine design P1b)
- N2c was dropped the same evening: the v0 parts were already ordered on 14 Dec. `promote.py P1b` wrote the ordered build (X6212S, MF2009 20″, 50 A ESCs, Tarot release, 16/14 skids) + 2 leg down cameras + 80 mm battery riser into `data/site_extract.json` P1. N2c stays in the engine as an upgrade path (status 'new').
- Garage P1: `cam_nose_legs` kept, 22″ props option no longer included. Engineering page defaults to P1b.
- POC dock: tower back at z -0.66..-1.18, 0.30 m arm stages (stroke 0.727 m); cassette height 0.5175 m (riser) kept; drone model = P1b geometry (motors 0.3946 m out, 20.4″ props, prop plane ~0.44 m).

## 2026-12-16 (evening): engineering page off the public site
- The right-click link, home news items and `garage/uno/` were removed. The engine (`src/garage/eng/`) and the page source (`src/garage/uno/`) stay here; `uno/build.py OUT.html` builds ONE self-contained file (all designs embedded) that goes to the private Orbit repo, branch `data`, `pages/drone-engineering.html`. Orbit shows it inside the app.

## Done 2026-12-17 (late): rev E garage
- P1 drone (`boxFirst` + `bottom_cassette`): rev E gear (130 mm legs, skids along x at z ±0.24, 4 cups as feet at x ±0.15), box 400 along x with lid bar + 2 eyes (z ±0.115) latched by spring bolts in 2 posts under the plate (box bottom 365 mm under it), MG996R between the plates, cassette 213 x 122 mm in C-rails under the plate (x -0.04..0.17), XT90-S socket plate at the rear, 2S backup pack on the top plate; down cameras on the outer side of the legs (z).
- POC tags on the tiles of the parts in use on Santanero Uno (`POC_IDS`, `DATA.poc`).
- `pocdock.js`: `build(T, {noCups})` (default hides the dock's copy of the cups: the drone carries them), Vector3 anchors (pad, boxIn, tray, courier, stand), `buildDrone(T)` for the Site Planner.
