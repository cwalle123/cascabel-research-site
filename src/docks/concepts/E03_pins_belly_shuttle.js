// E03 – locating pins (A08) + belly drop-in pack (B06) + two-box shuttle exchange (C06): one under-deck shuttle does pack AND parcels.
DL.add({
  id: 'E03', fam: 'E', round: 2, from: ['A08', 'B06', 'C06'], name: 'Pins, belly pack & shuttle',
  tag: 'Cone pins square the drone; one shuttle under the deck swaps the parcel, drops in a fresh pack, and clips on the next order.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi'], auto: 5, wild: 4, cost: 62000, turn: 50,
  foot: [2.6, 1.6], h: 1.4, poc: 'Plywood table with a hole: a person lifts the old parcel and pack out from below and clips on the next ones by hand.',
  pros: ['Everything happens through one hole in the deck', 'Nothing sticks out sideways', 'Drone leaves with a paying load and a fresh pack'], cons: ['Long shuttle under the deck', 'Pack has to be swapped before the new box goes on', 'Many precise alignments'],
  hero: .5, cam: [2.0, 2.4, 4.4], look: [0, .9, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.3, CY = DY + V.cas.y, deck = [0, DY, 0];
    const CARY = DY - .6, YB = CARY + .04, FD = YB + .004, FU = CY - .047, lowY = DY - .42, upY = DY + .045, PK = .5, CX = 1.0;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    // ---- deck with hole, legs, back wall, rails ----
    const t = .08, hx = .26, hz = .2, XL = 1.3, ZL = .8;
    [-1, 1].forEach(s => K.box(2 * XL, t, ZL - hz, M.alu, g, [0, DY - t / 2, s * (hz + ZL) / 2]));
    [-1, 1].forEach(s => K.box(XL - hx, t, 2 * hz, M.alu, g, [s * (hx + XL) / 2, DY - t / 2, 0]));
    [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, g, [0, DY + .03, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.08, DY - t, .08, M.dark, g, [sx * 1.22, (DY - t) / 2, sz * .72])));
    K.box(2.5, DY - t, .03, M.dark, g, [0, (DY - t) / 2, -.77]); [-1, 1].forEach(s => K.box(.03, DY - t, 1.5, M.dark, g, [s * 1.27, (DY - t) / 2, 0]));
    K.box(2.6, .04, 1.6, M.concrete, g, [0, .02, 0]);
    K.marker(.34, g, [-.95, DY, .55]);
    [-1, 1].forEach(s => K.rod([-1.25, CARY - .05, s * .34], [1.25, CARY - .05, s * .34], .015, M.steel, g));
    // ---- A08 pins ----
    const pins = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const p = K.group(g, [sx * .8, DY + .012, sz * .25]); K.box(.18, .06, .1, M.dark, p, [sx * .09, 0, 0]); K.cone(.026, .12, M.accent, p, [-sx * .03, 0, 0], [0, 0, sx * Math.PI / 2], 16); K.sphere(.01, M.ledO.clone(), p, [sx * .12, .035, 0], 8); pins.push([p, sx]); }));
    const setPins = c => { const px = K.lerp(.8, .3, c); pins.forEach(([p, sx]) => { p.position.x = sx * px; p.children[2].material.emissive.setHex(c > .98 ? 0x2fff8a : 0xff7a1a); }); return px - .3; };
    // ---- hatch ----
    const dl = K.box(.52, .02, .2, M.steel, g, [0, DY - .1, -.1]), dr = K.box(.52, .02, .2, M.steel, g, [0, DY - .1, .1]);
    const hatch = o => { dl.position.z = -.1 - .22 * o; dr.position.z = .1 + .22 * o; };
    // ---- carriage: box cradle A (x0), pack station (PK), box cradle C (CX) ----
    const carr = K.group(g, [0, CARY, 0]); K.box(1.55, .05, .5, M.accent, carr, [.5, 0, 0]);
    const mkCr = x => { const pl = K.box(.46, .02, .36, M.accent, carr, [x, 0, 0]); K.box(.46, .015, .015, M.yellow, carr, [x, .0, .17]).userData.k = 1; const pole = K.box(.05, 1, .05, M.steel, carr, [x, 0, 0]); return y => { pl.position.y = y - CARY - .01; pole.scale.y = Math.max(.01, y - CARY - .04); pole.position.y = (y - CARY + .03) / 2 - .0; }; };
    const crA = mkCr(0), crC = mkCr(CX);
    const bed = K.group(carr, [PK, .04, 0]);
    [0, .28].forEach(z => K.box(.26, .02, .14, M.steel, bed, [0, 0, z])); K.box(.3, .02, .7, M.dark, bed, [0, -.02, .14]);
    const fork = K.box(.22, .012, .1, M.accent, carr, [PK, 0, 0]), col = K.box(.05, 1, .05, M.accent, carr, [PK, 0, 0]);
    const setFork = y => { fork.position.y = y - CARY; col.scale.y = Math.max(.01, y - CARY - .03); col.position.y = (y - CARY + .03) / 2; };
    const SLOT = YB + .051, boxY = y => y + .135;
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    let cx = 0;
    const car = v => { cx = v; carr.position.x = v; };
    const P0 = { x: .06, z: .07, ry: .05 };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const spareSlot = () => K.toWorld(ctx, spare, [cx + PK, SLOT, bed.position.z - .0 + (bed.position.z < -.1 ? 0 : .28)]);
    return {
      reset() { car(0); hatch(0); setPins(0); crA(lowY); crC(lowY); setFork(FD); bed.position.z = 0; mats(0); K.toWorld(ctx, nb, [CX, boxY(lowY), 0]); K.toWorld(ctx, spare, [PK, SLOT, .28]); },
      steps: [
        { t: 'Approach', c: 'The drone lands on the deck, a little off centre, carrying the parcel.', d: 3, f: u => { setPins(0); K.approach(d, [P0.x, DY, P0.z], u, undefined, P0.ry); } },
        { t: 'Pins in', c: 'Four cone pins drive into the skid ends and square the drone.', d: 1.6, f: u => { const gp = setPins(K.seg(u, 0, 1)), c = K.seg(u, 0, 1); K.dronePose(d, [K.clamp(P0.x, -gp, gp), DY, P0.z * (1 - c)], P0.ry * (1 - c), 1 - K.seg(u, 0, .3)); } },
        { t: 'Take parcel', c: 'The hatch opens; a cradle rises, takes the parcel and lowers it.', d: 2.4, f: u => {
          setPins(1); hold(); hatch(K.seg(u, 0, .2)); const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1)); crA(y);
          if (u < .47) K.boxHome(d); else K.toWorld(ctx, d.box, [0, boxY(y), 0]); } },
        { t: 'Shuttle', c: 'The shuttle slides sideways so the pack lift sits under the hatch.', d: 1.2, f: u => { setPins(1); hold(); hatch(1); car(-PK * K.seg(u, 0, 1)); crA(lowY); K.toWorld(ctx, d.box, [cx, boxY(lowY), 0]); spareSlot(); } },
        { t: 'Swap pack', c: 'Fork lowers the old pack, the bed shuffles, the fork lifts a charged one in.', d: 3.2, f: u => {
          setPins(1); hold(); hatch(1); car(-PK); crA(lowY); K.toWorld(ctx, d.box, [cx, boxY(lowY), 0]);
          const sh = -.28 * K.seg(u, .45, .65); bed.position.z = sh; const px = cx + PK;
          let fy = FD;
          if (u < .2) { fy = K.lerp(FD, FU, K.seg(u, 0, .2)); K.casHome(d); K.toWorld(ctx, spare, [px, SLOT, .28]); }
          else if (u < .45) { fy = K.lerp(FU, FD, K.seg(u, .2, .45)); K.toWorld(ctx, d.cas, [px, fy + .047, 0]); K.toWorld(ctx, spare, [px, SLOT, .28]); }
          else if (u < .65) { K.toWorld(ctx, d.cas, [px, SLOT, sh]); K.toWorld(ctx, spare, [px, SLOT, .28 + sh]); }
          else { fy = u < .88 ? K.lerp(FD, FU, K.seg(u, .65, .88)) : K.lerp(FU, FD, K.seg(u, .88, 1)); K.toWorld(ctx, d.cas, [px, SLOT, -.28]); K.toWorld(ctx, spare, [px, u < .88 ? fy + .047 : FU + .047, 0]); }
          setFork(fy); if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, [px, SLOT, -.28]); } } },
        { t: 'Shuttle', c: 'The shuttle slides again: the new order box moves under the hatch.', d: 1.2, f: u => {
          setPins(1); hold(); hatch(1); car(-PK - PK * K.seg(u, 0, 1)); bed.position.z = -.28; setFork(FD); crA(lowY); K.casHome(d); K.toWorld(ctx, d.box, [cx, boxY(lowY), 0]); K.toWorld(ctx, nb, [cx + CX, boxY(lowY), 0]); K.toWorld(ctx, spare, [cx + PK, SLOT, -.28]); } },
        { t: 'Clip on', c: 'Cradle C lifts the new order box into the drone clips.', d: 2, f: u => {
          setPins(1); hold(); hatch(1); car(-2 * PK); bed.position.z = -.28; setFork(FD); K.casHome(d); K.toWorld(ctx, spare, [cx + PK, SLOT, -.28]);
          const y = u < .7 ? K.lerp(lowY, upY, K.seg(u, 0, .7)) : K.lerp(upY, lowY, K.seg(u, .75, 1)); crC(y); crA(lowY);
          if (u >= .72) { mats(1); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); } else { mats(0); K.toWorld(ctx, d.box, [cx, boxY(lowY), 0]); K.toWorld(ctx, nb, [cx + CX, boxY(y), 0]); } } },
        { t: 'Release', c: 'Hatch closes, pins retract, and the drone leaves with the new order.', d: 2.8, f: u => {
          car(-2 * PK); bed.position.z = -.28; setFork(FD); crA(lowY); crC(lowY); mats(1); K.casHome(d); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); K.toWorld(ctx, spare, [cx + PK, SLOT, -.28]);
          hatch(1 - K.seg(u, 0, .25)); setPins(1 - K.seg(u, .1, .35)); K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
