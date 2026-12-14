// B06 – Belly drop-in: hatch opens in the deck, a lift lowers the old pack straight down and raises a fresh one up from a sliding bed.
DL.add({
  id: 'B06', fam: 'B', name: 'Belly drop-in', tag: 'The pack drops straight down through a deck hatch; a lift brings the new one up from below.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'shelter'], auto: 5, wild: 4, cost: 64000, turn: 40,
  foot: [1.7, 1.5], h: 1.1, poc: 'A plywood deck with a hole and a hand-cranked jack that lifts a tray with the pack up and down.',
  pros: ['Compact, mechanisms hidden and weatherproof below the deck', 'Straight vertical moves are simple and precise'], cons: ['Needs a drone redesign: pack must drop from the belly, parcel box must move', 'Deep pit needed under the deck'],
  hero: .6, cam: [2.4, 1.7, 2.7], look: [0, .75, 0],
  build(ctx) {
//DY=1.0
    const { world, drone: d } = ctx, V = K.V1, DY = 1.0, CY = DY + V.cas.y, M = K.M;
    const deck = [0, DY, 0], deckOff = [.05, DY, .04];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const pad = (x0, x1, dz, solid = true) => {
      if (solid) K.box(x1 - x0, DY - .02, dz, M.dark, base, [(x0 + x1) / 2, (DY - .02) / 2, 0]);
      K.box(x1 - x0, .02, dz, M.alu, base, [(x0 + x1) / 2, DY - .01, 0]);
      K.marker(.46, base, [0, DY, 0]);
      [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    };
    const mkHook = (par) => {
      const g = K.group(par || base), h = K.box(.03, .05, .05, M.accent, g, [0, CY, 0]), r = K.box(1, .016, .016, M.accent, g, [0, CY, 0]);
      return (x, x0, z) => { g.visible = x != null; if (x == null) return; g.position.z = z || 0; h.position.x = x; span(r, x0, x); };
    };
    const path = (pts, u) => { const n = pts.length - 1, x = K.clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return K.lerp3(pts[i], pts[i + 1], K.ease(x - i)); };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const S = {
      appr: c => ({ t: 'Approach', c: c || 'The drone flies in and spots the pad marker.', d: 3, f: u => K.approach(d, deckOff, u) }),
      ctr: c => ({ t: 'Centre', c: c || 'Skids slide down the V-rails and the props stop.', d: 1.2, f: u => K.dronePose(d, K.lerp3(deckOff, deck, K.ease(u)), 0, 1 - K.seg(u, 0, .6)) }),
      lift: c => ({ t: 'Lift off', c: c || 'Props spin up and the drone leaves with a fresh pack.', d: 3, f: u => { K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } }),
    };

    d.box.visible = false;
    const HX = .14, HZ = .09, YB = DY - .6;
    K.box(1.7, DY - .02, 1.5, M.glass, base, [0, (DY - .02) / 2, 0]);
    K.box(1.7, .02, 1.5, M.dark, base, [0, .01, 0]);
    K.box(.66, .02, 1.5, M.alu, base, [-.52, DY - .01, 0]); K.box(.66, .02, 1.5, M.alu, base, [.52, DY - .01, 0]);
    [-1, 1].forEach(s => K.box(.38, .02, .66, M.alu, base, [0, DY - .01, s * (HZ + .33)]));
    [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    K.marker(.4, base, [.0, DY + .005, .0]);
    const dl = K.box(.3, .012, .09, M.steel, base, [0, DY + .006, 0]), dr = K.box(.3, .012, .09, M.steel, base, [0, DY + .006, 0]);
    const door = k => { dl.position.z = -.045 - .09 * k; dr.position.z = .045 + .09 * k; };
    const bed = K.group(base, [0, YB, 0]);
    [0, .28].forEach(z => K.box(.26, .02, .14, M.steel, bed, [0, 0, z]));
    K.box(.3, .02, .7, M.dark, bed, [0, -.02, .14]);
    const bars = [K.chargeBar(bed, [0, -.05, .08], [0, 0, 0], .14), K.chargeBar(bed, [0, -.05, .36], [0, 0, 0], .14)];
    [-.45, -.1, .25].forEach(z => { K.cassette(base, [-.6, DY - .3, z]); K.chargeBar(base, [-.6, DY - .36, z], [0, Math.PI / 2, 0], .09).set(.9); });
    const fork = K.box(.22, .012, .1, M.accent, base, [0, 0, 0]), col = K.box(.05, 1, .05, M.accent, base, [0, 0, 0]);
    const FU = CY - .047, FD = YB + .004;
    const fk = y => { fork.position.set(0, y, 0); col.scale.y = y - .03; col.position.set(0, (y + .03) / 2, 0); };
    const sb = z => { bed.position.z = z; bars[0].set(z < -.1 ? .12 : .02); bars[1].set(z < -.1 ? .02 : 1); };
    return {
      reset() { d.box.visible = false; door(0); fk(FD); sb(0); K.toWorld(ctx, spare, [0, YB + .051, .28]); },
      steps: [
        S.appr('The drone flies in without a parcel and lands on the hatch deck.'), S.ctr(),
        { t: 'Open hatch', c: 'The hatch opens and the lift rises to cradle the pack from below.', d: 1.8, f: u => { hold(); sb(0); door(K.seg(u, 0, .4)); fk(K.lerp(FD, FU, K.seg(u, .4, 1))); K.toWorld(ctx, spare, [0, YB + .051, .28]); } },
        { t: 'Drop', c: 'The latch lets go and the old pack is lowered straight down.', d: 2, f: u => {
          hold(); sb(0); door(1); const y = K.lerp(FU, FD, K.seg(u, .15, 1)); fk(y); K.toWorld(ctx, d.cas, [0, y + .047, 0]); K.toWorld(ctx, spare, [0, YB + .051, .28]); } },
        { t: 'Shuffle', c: 'The bed slides sideways and a charged pack lines up under the hatch.', d: 1.6, f: u => {
          hold(); door(1); fk(FD); const z = -.28 * K.seg(u, 0, 1); sb(z); K.toWorld(ctx, d.cas, [0, YB + .051, z]); K.toWorld(ctx, spare, [0, YB + .051, .28 + z]); } },
        { t: 'Raise', c: 'The lift pushes the fresh pack up into the drone until the contacts mate.', d: 2.4, f: u => {
          hold(); door(1); sb(-.28); K.toWorld(ctx, d.cas, [0, YB + .051, -.28]);
          const y = K.lerp(FD, FU, K.seg(u, 0, 1)); fk(y);
          if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, [0, YB + .051, -.28]); } else K.toWorld(ctx, spare, [0, y + .047, 0]); } },
        { t: 'Lift off', c: 'The lift retracts, the hatch closes and the drone leaves.', d: 3, f: u => {
          hold(); sb(-.28); K.toWorld(ctx, spare, [0, YB + .051, -.28]); fk(K.lerp(FU, FD, K.seg(u, 0, .25))); door(1 - K.seg(u, .25, .45)); bars[0].set(.12 + .2 * u); S.lift().f(u); } },
      ]
    };
  }
});
