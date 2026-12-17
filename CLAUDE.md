# Cascabel research site — notes for Claude

**The POC drone is Santanero Uno = engine design `N3c` (since 17 Dec 2026).**
Quad 22″: T-Motor MN501-S KV300 motors (mabrobotics.pl), T-Motor MF2211 22.4×8 folding props, Hobbywing XRotor 40A OPTO ESCs, 2× Turnigy 6S 16 Ah 20C,
Holybro Kakute H7 (PX4), DIY MG996R box release, nose camera + 2 down cameras on the outer side of the gear legs, dock rev E layout
(short 130 mm legs, box lowest, battery cassette in rails under the bottom plate, 4 PA12 landing cups, 16/12 mm skids 350 mm).
Engine result: €2,478 landed (€22 under the €2,500 cap), 26.4 min and 6.1 km in an 8 m/s wind with 2 kg, T/W 1.99, MTOW ≈ 9.5 kg.

- The 20″ X6212S + MF2009 build (P1 v0 / P1b, and the P1c–P1e dock variants) is superseded. Nothing of it was ordered.
- The engine (`src/garage/eng/`) marks N3c `status='poc'`; `promote.py N3c` writes it into the garage's P1 (`src/garage/data/site_extract.json`);
  the engineering page (`src/garage/uno/build.py`) defaults to N3c and goes to Orbit (`cwalle123/orbit`, branch `data`, `pages/drone-engineering.html`).
- Design research (`design/index.html`): the full build needs files outside this repo, so changes to `src/r2/site_r2.json` and `src/site_template.html`
  are also patched into the built page in place (replace the embedded JSON / text), then `python3 -I scripts/stamp.py "<what>"`.
- Garage dock = dock CAD rev E for N3c (17 Dec): `src/garage/pocdock.js` + generated `pocdock_mesh.js` (from cascabel-drone-site-planner `source/dock_cad_revD/export_garage.py`), 4 bottom casters, cones/cups, box-first drone (box hangs 365 mm under the plate; `boxFirst` in scene.js). The Site Planner's `sim/pocdock.js` is still the old rev A model: copy this pair there when it is updated.
- The digital twin (`cwalle123/cascabel_digital_twin`) is not updated to N3c yet (CJ's call, 17 Dec).
