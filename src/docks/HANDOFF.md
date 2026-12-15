# Dock Lab handoff (Cascabel, 14 Dec 2026)

**Goal now:** Round 3 = many variations of the **V1 Cube** dock (CJ's favourite finalist; it may be a rectangle/box too) → CJ picks the best V1 dock → then simplify that pick into the cheapest reliable, easy-to-build **POC dock** (Gamma supplies or parts realistically available on Aruba).

**Page:** "Cascabel Dock Lab · V1" artifact, slug `ddaeaa97-e451-4ac0-a729-5aaf46a94e56` (https://claude.ai/artifact/UNi4QqTwymdBN8HerJyzWH). It is **public**: every publish needs `shared_live:"public"` + `artifact_title:"Cascabel Dock Lab · V1"` (get_artifact first for base_version). Declares `db`; CJ's ratings live in doc `ratings/main` ({rate:{id:'love'|'maybe'|'nope'}, t}) → read with db_get, never ask him to paste.

**Source:** this folder (`src/docks/` of cwalle123/cascabel-research-site). Not linked on the site yet (add to the site only when CJ says everything is done).
- `core.js` kit K (V1 hexa model, helpers, concept contract at bottom) · `app.js`/`app.html` player + UI (browse, swipe & rate, filters, phone layout, cloud ratings) · `concepts/*.js` one DL.add per concept (66 now).
- Setup: `npm i three@0.160.0` here; `python3 -m playwright install chromium` if needed.
- Build: `python3 -I build.py` → out/index.html (publish this file with publish_files). Check all: `python3 -I chk.py` (prints `[] []` when clean). Family contact sheet: `python3 -I test.py <FAM> [ids]` → out/sheet_*.png. Page shot: `python3 -I shotfull.py out/x.png 1280 760 7000 '#V01'`.

**What CJ likes (2 rounds of ratings):** compact fixed docks, full automation, fast turnaround, mechanical locks, revolver battery drum (B01/E01/E08), two-box exchange (C06/E03/E08), self-cleaning deck (G02), rooftop winch (C05/E05). Lock chosen for V1: **push-bars** (A02). Dislikes: mobile docks, mid-air capture, tall shafts, fold-out arms, bus shelter/twin poles/kitchen window, salt rinse.
**Finalists (fam 'V', round 3):** V01 Cube (picked), V02 Belly, V03 Roof. V01 = `concepts/V01_cube.js` (1.5 m cube, push-bars, 6-pack revolver on +x, two-box shuttle, front staff door, self-clean deck).

**Round 3 plan (cheap):** 2–3 Sonnet agents, ~6 variants each, fam `'K'` "Cube variants", meta `round: 4`, `from:['V01',...]`; each agent reads `BRIEF_R3.md` + `concepts/V01_cube.js` and varies one axis: shape/size (rectangle, low-wide, tall-narrow, 1.2 m mini), battery store (revolver vs rack vs magazine, 4–12 packs), parcel path (front door vs side locker vs through-wall vs customer drawer), roof/cover (open frame vs sliding lid vs none), multi-drone (2 pads on one long box). In app.js add `K: 'Cube variants'` to FAM and a rounds chip `['4','Cube variants']`, make round 4 sort first and auto-select. Publish, then ask CJ to rate (swipe) and read the db.
**Then POC:** strip the chosen V1 variant to hand-operated/cheap parts (plywood/MDF, aluminium angle, drawer slides, hinges, bolts, 12 V bits); keep push-bar idea if simple (hand lever) or replace by V-rails; give a parts list with € prices and where to buy (Gamma NL / Aruba stores — verify by searching, don't guess), build steps, and a 3D POC concept in the same page.

**CJ's working style:** token-saver skill (ultra-short replies, cheapest capable model for agents), short progress update + ETA after each milestone, brief visuals first (drop weak ideas, no long polishing), phone-friendly page, euros, log Cascabel results to the team log (cwalle123/cascabel-founders-team-log, `log/clifton/2026-12-14-1530-dock-lab-v1.md` holds today's entry), never mix Wallé Trust topics into Cascabel.

## Status 14 Dec 23:45 — round 4 published
- 18 Cube variants live on the page (fam `K`, round 4, `concepts/K01..K18_*.js`, brief `BRIEF_R4.md`): K01–06 shape/size/cover, K07–12 battery store, K13–18 parcel path + twin pad.
- app.js: `K: 'Cube variants'`, chip `★ Cube variants`, rounds ≥3 sort newest first, round 4 auto-selects. test.py temp shot is per-process (parallel agents).
- Last published version `1797288321-2213`.
- **Next:** CJ rates (swipe) → read db `ratings/main` → CJ picks V1 winner → POC dock. POC drone is **Santanero Uno** (P1, Quad 20"), see team-log `notes/poc-market-research.md`; size the POC dock for it, not the V1 hexa.

## Status 15 Dec 00:30 — best case + on the site
- CJ's round-4 loves: K01, K13, K16, K18 → built **W01 'V1 Best Case'** (fam W, round 5): long low box + push-bars + self-clean + 6-pack revolver + roof winch → chute → 4 side lockers.
- Live on the site: https://cwalle123.github.io/cascabel-research-site/garage/docks/ (Garage top bar → "Dock Lab"). Curated mode by default (`BEST` in app.js: W01, K01, K18, K16, K13, V01); "Show all explored options" reveals the rest.
- Build for site: `cd src/docks && python3 -I build.py site` (writes garage/docks/index.html).
- **Next:** simplify W01 into a cheap POC dock for Santanero Uno (Gamma / Aruba parts, verified € prices).

## Status 15 Dec 02:30 — styled like garage, clearance-checked, in garage
- Dock Lab UI restyled to the garage look; "Dock Lab" is a tab in the garage tab bar.
- `clear.py` = prop/skid clearance checker for the 6 BEST docks (0 issues, min prop gap 6.3 cm). Cube family frames grew to ~2.0×1.7 m; W01 2.2×1.6 m, deck 0.68 m.
- Garage Dock slot has 6 `dock_lab_*` options (viz `lab_box`), lean V1 costs in `src/garage/data/dock_lab_costs.json` (estimates, not yet supplier-verified): W01 €2.450, K01 €2.150, K18 €2.000, K16 €1.900, K13 €2.150, V01 €2.050 — also set as `cost` in those concepts.

## Tutorial (15 Dec 2026)
- 10-step tutorial: steps in `src/docks/tour.js`, engine `src/common/tour.js`, injected by `build.py`; **Tutorial** button in the header (just "?" under 440 px). First visit opens it once (localStorage `cascabel-docks-tour-seen`). Covers best list, info chips/dots, rating, More details, animation bar, all concepts + filters, Swipe & rate, back to the garage. Update the steps when the UI changes.
