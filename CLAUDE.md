# Cascabel research site — notes for Claude

**The POC drone is Santanero Uno, capsule version (since 23 Dec 2026).** Source of truth: `cwalle123/cascabel-engineering-team`, folder `cheap/` (README.md = numbers, cad.py = drone, pad.py = landing pad, parts.json = shopping list).
1.20 x 1.20 m, 9.16 kg with 2 kg, 8.3 km radius in 8 m/s wind, 37 min hover, lift 1.82 for seconds at the customer, EUR 2,512 delivered on Aruba. Lands by its down camera (24 Dec); no forward camera. Battery since 24 Dec, evening: Xingto 6S 36 Ah (upgrade: 40 Ah, same holder, +EUR 49, 9.2 km), shop figures, to be tested first. All calculated, nothing built.
- **Build page** (`build/`): all content in `src/poc/plan.py` + `src/poc/parts.json`; layout in `src/build/build.py`; pictures `build/img/`, drawings `build/files/` (copied from the team repo's `cheap/drawings/`).
- **Garage**: frame P1 in `src/garage/data/site_extract.json`; the 3D drone and pad come from `pocdock.js` + `pocdock_mesh.js`, which are made in the team repo (`cheap/pocdock.js`, `cheap/poc_mesh.py`) and are the same files as in the Site Planner. Swapping parts changes the numbers, not that 3D model. The record P1_N3c is the older plan.
- **Design research** (`design/index.html`): the full build needs files outside this repo, so change `src/site_template.html` / `src/r2/*` and the built page the same way (example: `scripts/poc_23dec.py`), then `python3 -I scripts/stamp.py "<what>"`. N3c and P2 stay there as history.
- Site Planner (private): https://claude.ai/artifact/YRm86naUxhx7H1GUP88Agc
- Not updated to this drone yet: `src/garage/eng/` (engine), `garage/uno/`, digital twin.

# Older notes (N3c, until 22 Dec 2026)
**The POC drone is Santanero Uno = engine design `N3c` (since 17 Dec 2026).**
Quad 22″: T-Motor MN501-S KV300 motors (mabrobotics.pl), T-Motor MF2211 22.4×8 folding props, Hobbywing XRotor 40A OPTO ESCs, 2× Turnigy 6S 16 Ah 20C,
Holybro Kakute H7 (PX4), DIY MG996R box release, nose camera + 2 down cameras on the outer side of the gear legs, dock rev E layout
(short 130 mm legs, box lowest, battery cassette in rails under the bottom plate, 4 PA12 landing cups, 16/12 mm skids 350 mm).
Engine result (with the rev E extras in the BOM since 17 Dec late: cups, 2S backup pack + ideal diode, XT90-S + socket plate): €2,556 landed (€56 over the €2,500 cap; €2,478 without them), 27.1 min and 6.2 km in an 8 m/s wind with 2 kg, T/W 1.73 with the 1800 µs motor cap, MTOW ≈ 9.55 kg.
- Prop-guard variants N3cG1-3 (aluminium ring, carbon strip ring, short duct) are in the engine as `new`, not promoted (17 Dec). The engine takes `extra_parts`, `extra_drag` and `guard` from a design JSON.

- The 20″ X6212S + MF2009 build (P1 v0 / P1b, and the P1c–P1e dock variants) is superseded. Nothing of it was ordered.
- The engine (`src/garage/eng/`) marks N3c `status='poc'`; `promote.py N3c` writes it into the garage's P1 (`src/garage/data/site_extract.json`);
  the engineering page (`src/garage/uno/build.py`) defaults to N3c and goes to Orbit (`cwalle123/orbit`, branch `data`, `pages/drone-engineering.html`).
- Design research (`design/index.html`): the full build needs files outside this repo, so changes to `src/r2/site_r2.json` and `src/site_template.html`
  are also patched into the built page in place (replace the embedded JSON / text), then `python3 -I scripts/stamp.py "<what>"`.
- Garage dock = dock CAD rev E for N3c (17 Dec): `src/garage/pocdock.js` + generated `pocdock_mesh.js` (from cascabel-drone-site-planner `source/dock_cad_revD/export_garage.py`), 4 bottom casters, cones/cups, box-first drone (box hangs 365 mm under the plate; `boxFirst` in scene.js). The Site Planner's `sim/pocdock.js` + `pocdock_mesh.js` are the same files (copied 17 Dec; `buildDrone()` there is the N3c rev E drone): keep both equal.
- Garage P1 = rev E: skids along x at z ±0.24 (same frame as the dock), cups as feet, box latched by its lid bar 365 mm under the plate, cassette 213 mm along x under the plate. Tiles of the parts in use on Santanero Uno carry a POC tag (`POC_IDS` in `src/garage/build.py`).
- The digital twin (`cwalle123/cascabel_digital_twin`) is not updated to N3c yet (CJ's call, 17 Dec).

