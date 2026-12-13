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

## Next changes (requested by CJ, not done yet)
1. **Label the category icons** at the top of the inventory. They're only pictures now; give each a short label (e.g. "Battery", "Camera", "Dock") under or on the icon, auto-fit like the tile names (`fitNames()` in `ui.js`), keeping the visual-first look.
2. **Animate the docks** in the 3D scene (`buildGround()` in `scene.js`). Each dock option should move and do its job, e.g.:
   - swap dock: gantry arm slides over, pulls the battery cassette out sideways, takes a fresh pack from the rack, pushes it in;
   - rooftop hangar: clamshell lids close and open around the drone;
   - charging pad: contacts glow or charge with a pulse, LEDs fill;
   - cradle: box slides into the hook or funnel;
   - marker mat: down-camera detection ring or landing guide.
   Loop these in the main `loop()` the way the risk effects tick (`R.userData.update(t)`), and add a "Run dock" play button in the bottom tools bar.

## Known caveats
- Most add-on prices and all product looks are agent estimates, not checked. Risk precedents are unverified.
- Flight time and range are scaled from the research-site model, so they're estimates.
- Engineering time counts the longest task plus half of the rest (overlap assumed).
