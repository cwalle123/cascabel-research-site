# Round 2 brief (read fully)
CJ rated round 1 (ratings_r1.txt). What he LOVES (20): compact fixed docks (avg 5.8 m² footprint, 1.8 m tall, ~€50k ideal cost),
full automation, fast turnaround (~50 s), moderate wildness (3/5), POSITIVE mechanical locking (push-bars A02, magnet rails A03,
yaw turntable A06, suction carriage A07, locating pins A08, hook clamps + wind fence A10), almost every battery swapper
(revolver B01, rack shuttle B02, robot arm B03, magazine elevator B04, carousel ring B05, belly drop-in B06, overhead gantry B09),
package hand-off built into existing buildings/streets (locker hatch C01, through-wall conveyor C03, rooftop winch C05,
two-box exchange C06, gantry cubby rack C09, home smart mailbox C10, lamp-post dock D05).
MAYBE: big enclosures/infrastructure (hangar, hive, silo, tower, solar relay), passive centring (funnel, ball bowl), tether, rotary tower, pneumatic tube, sweeper.
NOPE: anything mobile (van, rover, sea buoy), catching the drone in mid-air (robot arm catch, nets), tall elevator shafts, fold-out wall arms.
=> Round 2 = compact, fixed, fully automatic, mechanical locks, best-case details. Footprint ≤ ~2.6 × 2.6 m and ≤ 2.2 m tall unless the idea needs a building.
Look at the loved files in concepts/ for style and reuse their mechanisms (read a few, e.g. A02, B01, C03, D05).
Same contract and rules as round 1 (core.js bottom; A00 example; identity swap trick; absolute poses; K.approach first, K.depart last;
5–9 steps, 12–20 s; nothing through spinning prop discs; box needs a hole/recess/raised rails; no top-level declarations outside DL.add).
Add `round: 2` and `from: ['A02','B01',...]` (the round-1 ids it builds on) to every concept's meta.
Quality bar: brief but good-looking visual sketch, max 1 fix pass per concept. If an idea turns out weak, drop it and say so.
Test: `python3 -I test.py <FAM>` → out/sheet_<FAM>.png (view with Read). Final report ≤ 80 words.
