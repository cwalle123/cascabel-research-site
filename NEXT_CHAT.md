# Cascabel: handoff for the next Claude chat (18 Dec 2026)

Paste this file into a new chat. Repos: `cwalle123/cascabel-research-site` (public, GitHub Pages) and `cwalle123/cascabel-drone-site-planner` (private). Read each repo's `CLAUDE.md` first. CJ wants short replies, euros, step-by-step publishing (usage limits), and a short progress update with time left after each step.

## Where things stand
- **POC = Santanero Uno = engine design N3c**: quad 22″ (T-Motor MN501-S KV300, MF2211 props), XRotor 40A, 2× Turnigy 6S 16 Ah in a cassette under the bottom plate, box-first layout (130 mm legs, box hangs lowest, 365 mm under the plate). €2,509 landed (€9 over the €2,500 cap), 26.2 min and 6.0 km in an 8 m/s (28.8 km/h) wind with 2 kg.
- **Dock = CAD rev E**, one model shared by the garage and the Site Planner: `src/garage/pocdock.js` = planner `source/web/sim/pocdock.js` (keep both files equal).
- **Done 18 Dec:**
  - The garage's Mission tab is now a Site Planner link, and the Site Planner card and button are gone from Home.
  - Box latch: self-latching and animated. The 2 lid eyes go into fork funnels and spring bolts click through them; at the customer the MG996R pulls both bolts. The dock goes x-ray while it loads the box.
  - The forward camera moved to the front edge of the top plate (it used to sit in the cassette's pull path).
  - At the customer the box touches down first and the legs stay 24 cm up.
  - The floating LTE dongle and other unseated parts are fixed.
  - POC info is updated on Home and Design research, and the POC 3D hero and 3D sheet draw N3c box-first.
  - P2 is flagged "values need rechecking". P1 is N3c and is current.
  - **The battery swap is manual (no motors).** A yellow T-handle on a push-pull rod moves the red spring hook. Push in ~40 mm and the hook clicks behind the 6 mm catch pin on the cassette end cap; pull out 290 mm; the red trigger lifts the hook (Bowden cable); slide the 2-lane tray with its L-handle (bracket on the tray wall, vertical grip in front); release the trigger onto the fresh cassette; push it all the way in; trigger again and pull back ~40 mm.
  - All four dock handles (T-handle, tray grip, drawer pull, load lever) end ~0.71–0.72 m in front of the pad centre, past the prop tips (0.585 m). Handle lengths are set in `pocdock.js` (the drawer pull by stretching the `sled` mesh vertices at Y ≥ 679 by +14 mm).
  - `source/poc_dock.md` (planner repo) describes the manual swap step by step.
- **Not doable from CJ's main account:** the Site Planner artifact (slug `85bb9f0f…`) belongs to his other Claude account. The repo's `Cascabel Site Planner.html` is current.

## Tasks, in order
1. **Box latch review.** Is the current release the best approach? It uses 2 PETG posts at z ±115 mm, fork cheeks 17 mm apart with 45° funnels, 8 mm bevelled spring bolts through 2 steel lid eyes, and 1 MG996R pulling both bolts by Bowden cables.
   - Compare it with hooks, a single centre pin, an electro-permanent magnet, two servos, or a commercial release (Tarot/Gremsy).
   - Check the placement: funnel capture range vs. dock lift tolerance, bolt shear at 2.5 kg × gust and landing g's, servo force vs. spring plus friction under load, and the cable route past the cassette (x −40..173 mm, z ±61 mm).
   - Add a "box locked" sensor check. Recommend changes and update the model in both repos.
2. **Battery position and balance.** Compute N3c's centre of gravity from real masses (`src/garage/eng/designs/N3c.json` + BOM).
   - The cassette is off-centre (x −40..173 mm, centre ≈ +66 mm); the box hangs at x 0.
   - Check the CG offset empty, loaded and after release, the per-motor thrust split, hover headroom, and CG height.
   - If the offset is too big, propose recentring the cassette or ballast, and check that the dock swap path still fits.
3. **Manual swap check.** Check the 290 mm stroke, the hook/pin forces (XT90-S mates at ~30–50 N), and that the hook's rest position (40 mm back) clears the drone on landing. Add a close-up or x-ray view during the swap so the hook clicking onto the catch pin is easy to see.
4. **Visual check of the 18 Dec dock changes**: no screenshot was taken after the last fix (tray-handle bracket on the tray wall, drawer pull lengthened). Render the garage dock in the swap phase and confirm nothing floats or clips.
5. **Floating-part audit** after any model change: every mesh must touch its mount within 2 mm. Test hooks are `__garage.testDrone()` / `testCam()` with `window.__TEST__=1`; the audit idea is in CLAUDE.md.
6. Optional:
   - Recheck P2's values.
   - Update the 8 Dec P1-vs-P2 table on Design research.
   - Check Home's "54.5 h first build" figure for N3c.
   - Point the design page's POC 3D button back to its own viewer: it now draws box-first correctly, and today the button sends P1 to the garage.

## Publishing
- **Research site:** edit `src/…`, run `python3 -I src/garage/build.py && python3 -I src/home/build.py`. Design research changes are patched straight into `design/index.html` and the matching src file. Then run `python3 -I scripts/stamp.py "note"`, commit and push.
- **Planner:** run `python3 -I source/stamp_version.py "note"` and `python3 -I source/build_standalone.py source/web "Cascabel Site Planner.html"`, then commit and push. The artifact can only be republished from CJ's other account.
