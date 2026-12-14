// E01 – push-bars (A02) + revolver drum (B01) + locker hatch (C01) packed into one tidy machine.
DL.add({
  id: 'E01', fam: 'E', round: 2, from: ['A02', 'B01', 'C01'], name: 'Bars, drum & locker',
  tag: 'Four push-bars square the drone, a revolver drum swaps the pack, a hatch lowers the parcel into a customer locker.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'shelter', 'multi'], auto: 5, wild: 3, cost: 56000, turn: 42,
  foot: [2.6, 1.9], h: 1.9, poc: 'Plywood deck with hand-cranked bars, a printed hand-spun drum on a post, and one locker box under a hole.',
  pros: ['One compact machine does lock, swap and parcel drop', 'Five fresh packs ready', 'Customer collects any time'], cons: ['Three mechanisms to service', 'Drum sticks out 1.4 m on one side'],
  hero: .6, cam: [3.0, 2.3, 3.4], look: [.4, 1.0, .1],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.1, CY = DY + V.cas.y, deck = [0, DY, 0];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    // ---- deck with hole, plinth, legs ----
    const hx = .24, hz = .19, t = .05, X0 = -.95, X1 = 1.4, Z = .95;
    [-1, 1].forEach(s => K.box(X1 - X0, t, Z - hz, M.alu, base, [(X0 + X1) / 2, DY - t / 2, s * (hz + Z) / 2]));
    K.box(-hx - X0, t, 2 * hz, M.alu, base, [(X0 - hx) / 2, DY - t / 2, 0]); K.box(X1 - hx, t, 2 * hz, M.alu, base, [(X1 + hx) / 2, DY - t / 2, 0]);
    K.box(.95, DY - t, 1.9, M.dark, base, [.925, (DY - t) / 2, 0]);
    [-1, 1].forEach(sz => [-.9].forEach(x => K.box(.08, DY - t, .08, M.dark, base, [x, (DY - t) / 2, sz * .88])));
    K.marker(.4, base, [-.55, DY, .55]);
    [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    // ---- push bars (A02) ----
    const zb = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .76]); K.box(.9, .05, .04, M.accent, g, [0, .025, 0]); K.box(.9, .01, .045, M.rubber, g, [0, .008, 0]); K.box(.5, .1, .14, M.dark, g, [0, 0, s * .09]); K.sphere(.013, M.ledO.clone(), g, [.4, .056, 0], 8); return g; });
    const xb = [1, -1].map(s => { const g = K.group(base, [s * .8, DY, 0]); K.box(.04, .05, .7, M.accent, g, [0, .025, 0]); K.box(.04, .01, .72, M.rubber, g, [0, .008, 0]); K.box(.14, .1, .4, M.dark, g, [s * .09, 0, 0]); K.sphere(.013, M.ledO.clone(), g, [0, .056, .3], 8); return g; });
    const P0 = { x: .22, z: -.2, ry: .14 };
    const bars = c => {
      const bz = K.lerp(.76, .282, c), bx = K.lerp(.8, .30, c), gz = bz - .282, gx = bx - .30;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb[0].position.x = bx; xb[1].position.x = -bx;
      const k = c > .98 ? 0x2fff8a : 0xff7a1a; zb.concat(xb).forEach(g => g.children[g.children.length - 1].material.emissive.setHex(k));
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    // ---- hatch doors, lift, locker ----
    const dl = K.box(.24, .02, .4, M.steel, base, [-.12, DY - .03, 0]), dr = K.box(.24, .02, .4, M.steel, base, [.12, DY - .03, 0]);
    const hatch = o => { dl.position.x = -.12 - .26 * o; dr.position.x = .12 + .26 * o; };
    const LY = DY - .66, LD = LY + .03, LU = DY + .05;
    K.box(.74, .02, .75, M.dark, base, [0, LY, .575]); K.box(.74, .02, .75, M.dark, base, [0, DY - .1, .575]);
    K.box(.74, .02, .4, M.dark, base, [0, LY, .0]);
    [-1, 1].forEach(s => { K.box(.02, .56, .75, M.glass, base, [s * .37, LY + .28, .575]); K.box(.02, .56, .38, M.glass, base, [s * .37, LY + .28, .0]); });
    K.box(.74, .56, .02, M.glass, base, [0, LY + .28, -.2]);
    const cdoor = K.group(base, [-.37, LY + .28, .95]); K.box(.74, .54, .02, M.white, cdoor, [.37, 0, 0]); const cled = K.sphere(.025, M.ledO.clone(), cdoor, [.62, .18, .02]);
    const lift = K.group(base, [0, LD, 0]); K.box(.46, .02, .36, M.accent, lift, [0, -.01, 0]);
    const pole = K.box(.05, 1, .05, M.steel, base, [0, 0, .0]);
    const pusher = K.box(.3, .2, .02, M.accent, base, [0, LD + .1, -.2]);
    const setLift = y => { lift.position.y = y; pole.scale.y = y - LY; pole.position.y = (y + LY) / 2; };
    // ---- revolver drum (B01) ----
    const R = .17, DX = 1.18, AY = CY + R, drum = K.group(base, [DX, AY, 0]);
    K.box(.16, .32, .2, M.dark, base, [DX, DY + .16, 0]); K.box(.2, .15, .2, M.white, base, [DX + .34, CY, 0]);
    K.cyl(.05, .05, .26, M.accent, drum, [0, 0, 0], [0, 0, Math.PI / 2]);
    [-.12, .12].forEach(x => K.torus(.235, .012, M.steel, drum, [x, 0, 0], [0, Math.PI / 2, 0]));
    const lbar = [], lev = [.12, 1, .9, .95, 1, .85];
    for (let k = 0; k < 6; k++) {
      const f = k * Math.PI / 3, a = f + Math.PI / 6;
      K.box(.2, .095, .12, M.glass, drum, [0, -R * Math.cos(f), R * Math.sin(f)], [-f, 0, 0]);
      [-.12, .12].forEach(x => K.rod([x, 0, 0], [x, -.235 * Math.cos(a), .235 * Math.sin(a)], .006, M.steel, drum));
      lbar.push(K.chargeBar(drum, [0, -(R + .085) * Math.cos(f), (R + .085) * Math.sin(f)], [-f, 0, 0], .18));
      if (k !== 0 && k !== 1) K.cassette(drum, [0, -R * Math.cos(f), R * Math.sin(f)]).rotation.set(-f, 0, 0);
    }
    const inDrum = (o, k) => { const f = k * Math.PI / 3; drum.add(o); o.position.set(0, -R * Math.cos(f), R * Math.sin(f)); o.rotation.set(-f, 0, 0); };
    const hg = K.group(base), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, DX + .24); };
    const L = x => lbar.forEach((b, i) => b.set(i === 0 ? x : lev[i]));
    const hs = DX + .16;
    return {
      reset() { bars(0); hatch(0); setLift(LD); pusher.position.z = -.2; cdoor.rotation.y = 0; cled.material = M.ledO.clone(); drum.rotation.x = 0; inDrum(spare, 1); H(hs); L(.02); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the deck, a little off centre and crooked.', d: 3, f: u => { bars(0); K.approach(d, [P0.x, DY, P0.z], u, undefined, P0.ry); } },
        { t: 'Squeeze', c: 'Four push-bars close and fix the drone to the exact centre.', d: 1.8, f: u => { const p = bars(u); K.dronePose(d, [p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
        { t: 'Drop box', c: 'The hatch opens; a lift cradles the parcel and lowers it.', d: 2.2, f: u => {
          bars(1); hold(); hatch(K.seg(u, 0, .15)); const y = u < .4 ? K.lerp(LD, LU, K.seg(u, .1, .4)) : K.lerp(LU, LD, K.seg(u, .45, 1)); setLift(y);
          if (u < .42) K.boxHome(d); else K.toWorld(ctx, d.box, [0, y + .125, 0]); } },
        { t: 'Store', c: 'A pusher slides the box into the locker; the customer is told.', d: 1.8, f: u => {
          bars(1); hold(); setLift(LD); const bz = .6 * K.seg(u, 0, .55); K.toWorld(ctx, d.box, [0, LD + .125, bz]);
          pusher.position.z = u < .55 ? bz - .17 : K.lerp(.43, -.2, K.seg(u, .6, .9)); hatch(1 - K.seg(u, .6, 1)); cled.material = u > .6 ? M.ledG : M.ledO; cdoor.rotation.y = -1.4 * K.seg(u, .8, 1); } },
        { t: 'Pull', c: 'A hook rod grabs the handle and pulls the old pack out.', d: 2.2, f: u => {
          bars(1); hold(); hatch(0); pusher.position.z = -.2; K.toWorld(ctx, d.box, [0, LD + .125, .6]); cdoor.rotation.y = -1.4; cled.material = M.ledG;
          const a = K.seg(u, 0, .4), s = DX * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(hs, .125, a) : s + .125); } },
        { t: 'Index', c: 'The drum clicks one chamber round; a charged pack lines up.', d: 1.4, f: u => {
          bars(1); hold(); K.toWorld(ctx, d.box, [0, LD + .125, .6]); cdoor.rotation.y = -1.4; H(K.lerp(DX + .125, DX + .2, K.seg(u, 0, .25))); drum.rotation.x = Math.PI / 3 * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
        { t: 'Push', c: 'The rod pushes the fresh pack home; contacts mate.', d: 2.2, f: u => {
          bars(1); hold(); K.toWorld(ctx, d.box, [0, LD + .125, .6]); cdoor.rotation.y = -1.4; drum.rotation.x = Math.PI / 3; inDrum(d.cas, 0); L(.12);
          const s = DX * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(DX + .2, DX + .125, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, DX + .2, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { t: 'Release', c: 'Bars open, the customer takes the box, the drone leaves.', d: 3, f: u => {
          drum.rotation.x = Math.PI / 3; inDrum(spare, 0); H(DX + .2); L(.12 + .25 * u); hatch(0); cdoor.rotation.y = -1.4; d.box.visible = u < .1; K.toWorld(ctx, d.box, [0, LD + .125, .6 + .3 * K.seg(u, 0, .1)]); d.box.visible = u < .1;
          const c = 1 - K.seg(u, 0, .35); bars(c); K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
