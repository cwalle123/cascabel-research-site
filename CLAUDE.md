# Cascabel research site — notes for Claude

**The POC drone is Santanero Uno = engine design `N3c` (since 17 Dec 2026).**
Quad 22″: T-Motor MN501-S KV300 motors (mabrobotics.pl), T-Motor MF2211 22.4×8 folding props, Hobbywing XRotor 40A OPTO ESCs, 2× Turnigy 6S 16 Ah 20C,
Holybro Kakute H7 (PX4), DIY MG996R box release, nose camera + 2 down cameras on the outer side of the gear legs, dock rev E layout
(short 130 mm legs, box lowest, battery cassette in rails under the bottom plate, 4 PA12 landing cups, 16/12 mm skids 350 mm).
Engine result (with the rev E extras in the BOM since 17 Dec late: cups, 2S backup pack + ideal diode, XT90-S + socket plate): €2,509 landed (€9 over the €2,500 cap; €2,478 without them), 26.2 min and 6.0 km in an 8 m/s wind with 2 kg, T/W 1.97, MTOW ≈ 9.55 kg.
- Prop-guard variants N3cG1-3 (aluminium ring, carbon strip ring, short duct) are in the engine as `new`, not promoted (17 Dec). The engine takes `extra_parts`, `extra_drag` and `guard` from a design JSON.

- The 20″ X6212S + MF2009 build (P1 v0 / P1b, and the P1c–P1e dock variants) is superseded. Nothing of it was ordered.
- The engine (`src/garage/eng/`) marks N3c `status='poc'`; `promote.py N3c` writes it into the garage's P1 (`src/garage/data/site_extract.json`);
  the engineering page (`src/garage/uno/build.py`) defaults to N3c and goes to Orbit (`cwalle123/orbit`, branch `data`, `pages/drone-engineering.html`).
- Design research (`design/index.html`): the full build needs files outside this repo, so changes to `src/r2/site_r2.json` and `src/site_template.html`
  are also patched into the built page in place (replace the embedded JSON / text), then `python3 -I scripts/stamp.py "<what>"`.
- Garage dock = dock CAD rev E for N3c (17 Dec): `src/garage/pocdock.js` + generated `pocdock_mesh.js` (from cascabel-drone-site-planner `source/dock_cad_revD/export_garage.py`), 4 bottom casters, cones/cups, box-first drone (box hangs 365 mm under the plate; `boxFirst` in scene.js). The Site Planner's `sim/pocdock.js` + `pocdock_mesh.js` are the same files (copied 17 Dec; `buildDrone()` there is the N3c rev E drone): keep both equal.
- Garage P1 = rev E: skids along x at z ±0.24 (same frame as the dock), cups as feet, box latched by its lid bar 365 mm under the plate, cassette 213 mm along x under the plate. Tiles of the parts in use on Santanero Uno carry a POC tag (`POC_IDS` in `src/garage/build.py`).
- The digital twin (`cwalle123/cascabel_digital_twin`) is not updated to N3c yet (CJ's call, 17 Dec).
