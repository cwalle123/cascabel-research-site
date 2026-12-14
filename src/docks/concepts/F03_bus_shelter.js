// F03 – Bus-shelter roof dock: the shelter roof is the landing deck; parcels are lowered to pickup lockers under the shelter.
DL.add({
  id: 'F03', fam: 'F', name: 'Bus-shelter roof dock', tag: 'The roof of a street bus shelter is the dock; parcels glide down to pickup lockers inside.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'multi'], auto: 5, wild: 3, cost: 52000, turn: 50,
  ground: 'pavers', person: [-1.0, 1.4], foot: [3.4, 1.9], h: 2.9, cam: [3.0, 1.9, 5.6], look: [0, 1.25, -.2],
  round: 2, from: ['D05', 'C01', 'B02'],
  poc: 'A kit bus shelter with a plywood roof deck, a hand-swapped cassette and a wooden chute to a lockable crate.',
  pros: ['Shelters already stand where people live and wait', 'Lockers double as a 24/7 pickup point', 'Roof is unreachable for vandals'],
  cons: ['Roof load and wind lift on a light shelter', 'Shelter contracts with the city', 'Drone noise at a public stop'],
  hero: .55,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 2.6, dk = [0, DY, 0];
    const W = l => K.droneWorld(d, l), YW = () => d.root.rotation.y;
    const spare = K.cassette(world), box2 = K.parcel(world);
    const P = o => o.parent === world ? o.position.clone() : W([o.position.x, o.position.y, o.position.z]);
    const swap = (u, oL, sL) => {
      const sl = [.3, V.cas.y, 0], hm = [0, V.cas.y, 0], yw = YW();
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, W(oL), yw); return; }
      if (u < .3) { K.casSlide(d, .3 * K.seg(u, 0, .3)); K.toWorld(ctx, spare, W(sL), yw); }
      else if (u < .55) { K.toWorld(ctx, d.cas, W(K.lerp3(sl, oL, K.seg(u, .3, .55))), yw); K.toWorld(ctx, spare, W(sL), yw); }
      else { K.toWorld(ctx, d.cas, W(oL), yw); K.toWorld(ctx, spare, W(u < .8 ? K.lerp3(sL, sl, K.seg(u, .55, .8)) : K.lerp3(sl, hm, K.seg(u, .8, 1))), yw); }
    };
    const exch = (u, dn, oL, iL) => {
      const hm = [0, V.box.y, 0], lo = [0, V.box.y - dn, 0], yw = YW();
      if (u >= 1) { K.boxHome(d); K.toWorld(ctx, box2, W(oL), yw); return; }
      if (u < .3) { K.toWorld(ctx, d.box, W(K.lerp3(hm, lo, K.seg(u, 0, .3))), yw); K.toWorld(ctx, box2, W(iL), yw); }
      else if (u < .6) { K.toWorld(ctx, d.box, W(K.lerp3(lo, oL, K.seg(u, .3, .6))), yw); K.toWorld(ctx, box2, W(iL), yw); }
      else { K.toWorld(ctx, d.box, W(oL), yw); K.toWorld(ctx, box2, W(u < .8 ? K.lerp3(iL, lo, K.seg(u, .6, .8)) : K.lerp3(lo, hm, K.seg(u, .8, 1))), yw); }
    };
    const mkArm = (g, tx) => {
      const tray = K.box(.26, .02, .17, M.accent, g), boom = K.box(1, .04, .05, M.steel, g), fin = K.box(.02, .07, .17, M.accent, g);
      return { at(ax, y, z) { tray.position.set(ax, y - .05, z); fin.position.set(ax + .12, y - .02, z); const len = Math.max(.02, tx - ax - .12); boom.scale.x = len; boom.position.set(ax + .12 + len / 2, y - .05, z); }, loc(w) { g.updateMatrixWorld(true); return g.worldToLocal(w.clone()); } };
    };
    const swapStep = (u, arm, oL, sL, parkY) => {
      const Y = arm.loc(W([0, V.cas.y, 0])).y;
      if (u < .12) { swap(0, oL, sL); const s = K.seg(u, 0, .12); arm.at(K.lerp(1.38, .3, s), K.lerp(parkY, Y, s), 0); return; }
      const uu = (u - .12) / .88; swap(uu, oL, sL);
      if (uu >= 1) { arm.at(.3, Y, 0); return; }
      const p = arm.loc(P(uu < .55 ? d.cas : spare)); arm.at(Math.max(.3, p.x), p.y, p.z);
    };
    const armBack = (u, arm, parkY) => { const Y = arm.loc(W([0, V.cas.y, 0])).y, s = K.seg(u, 0, .4); arm.at(K.lerp(.3, 1.38, s), K.lerp(Y, parkY, s), 0); };
    // landing deck with parcel hatch (returns hatch(o) 0..0.2), V-rails under the skids
    const mkDeck = (par, y, Lx, Lz, m) => {
      const t = .08, hx = .26, hz = .2;
      [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, m, par, [0, y - t / 2, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, m, par, [s * (hx + (Lx / 2 - hx) / 2), y - t / 2, 0]); K.box(.7, .012, .05, M.accent, par, [0, y + .006, s * V.skidZ]); [-1, 1].forEach(w => K.box(.5, .05, .015, M.accent, par, [0, y + .03, s * V.skidZ + w * .055], [w * .5, 0, 0])); });
      const l = K.box(.54, .02, .2, M.steel, par, [0, y - .01, -.1]), r = K.box(.54, .02, .2, M.steel, par, [0, y - .01, .1]);
      return o => { l.position.z = -.1 - o; r.position.z = .1 + o; };
    };
    const mkJaws = (par, y) => { const j = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => j.push({ sx, m: K.box(.05, .06, .07, M.accent, par, [sx * .5, y + .04, sz * .25]) }))); return o => j.forEach(q => q.m.position.x = q.sx * (.5 - .19 * o)); };
    // parcel lift: 4 guide rails + carriage; setCar(c) follows a box whose local centre height is c
    const mkCar = (par, y, bot) => {
      [-1, 1].forEach(a => [-1, 1].forEach(b => K.rod([a * .3, bot, b * .27], [a * .3, y - .08, b * .27], .012, M.steel, par)));
      const car = K.group(par, [0, y, 0]); K.box(.5, .03, .4, M.accent, car, [0, 0, 0]); [-1, 1].forEach(s => K.box(.5, .06, .02, M.accent, car, [0, .045, s * .19]));
      return c => { car.position.y = y + Math.min(c, V.box.y - .1) - .125 - .015; };
    };
    const carC = (u, LO) => u < .3 ? K.lerp(V.box.y, LO, K.seg(u, 0, .3)) : u < .8 ? LO : K.lerp(LO, V.box.y, K.seg(u, .8, 1));
    // open-sided pack store on +x of the pad (slots at x=1.15, z=+-.18); returns charge bars
    const mkStore = (par, y) => {
      const Y = y + V.cas.y;
      K.box(.04, .36, .64, M.white, par, [1.47, Y + .04, 0]); K.box(.62, .03, .64, M.white, par, [1.2, Y + .16, 0]); K.box(.5, .03, .62, M.dark, par, [1.15, Y - .065, 0]); K.box(.5, .03, .62, M.dark, par, [1.15, Y - .27, 0]);
      K.cassette(par, [1.15, Y - .2, -.18]); K.cassette(par, [1.15, Y - .2, .18]); [-1, 1].forEach(s => K.box(.5, .3, .012, M.glass, par, [1.18, Y - .06, s * .32]));
      return [K.chargeBar(par, [1.44, Y + .06, -.18], [0, -Math.PI / 2, 0], .12), K.chargeBar(par, [1.44, Y + .06, .18], [0, -Math.PI / 2, 0], .12)];
    };
    // open-toward-shaft locker box: side = +1 sits at +z. floor top at fy.
    const mkLocker = (par, cx, cz, fy, h, w, dp, m) => {
      K.box(w, .05, dp, M.dark, par, [cx, fy - .025, cz]); K.box(w, .04, dp, m, par, [cx, fy + h, cz]);
      [-1, 1].forEach(s => K.box(.04, h, dp, m, par, [cx + s * w / 2, fy + h / 2, cz]));
      const sg = Math.sign(cz); K.box(w, h, .03, M.glass, par, [cx, fy + h / 2, cz + sg * (dp / 2)]);
      return K.group(par, [cx, fy, cz + sg * dp / 2]);
    };
    const hatch = mkDeck(world, DY, 3.4, 1.9, M.alu), clamp = mkJaws(world, DY), bars = mkStore(world, DY);
    // shelter frame, glass back + side
    [-1, 1].forEach(a => [-1, 1].forEach(b => K.cyl(.04, .04, DY - .08, M.steel, world, [a * 1.65, (DY - .08) / 2, b * .9])));
    K.box(3.3, 1.8, .03, M.glass, world, [0, 1.0, -.92]); K.box(.03, 1.8, 1.8, M.glass, world, [-1.67, 1.0, 0]); K.box(3.4, .12, .04, M.dark, world, [0, 2.0, -.92]);
    K.box(3.4, .06, 1.9, M.white, world, [0, 0.03, 0]);
    // lockers under the shelter (open toward the street while the box is delivered)
    const cy = 1.03, LO = cy - DY, DN = V.box.y - LO, outL = [-.85, LO, -.52], inL = [.85, LO, -.52];
    const flaps = [], lk = [[-.85, M.accent, M.ledO], [.85, M.green, M.ledG]];
    lk.forEach(([x, fm, lm]) => {
      K.box(.7, .84, .5, M.dark, world, [x, .48, -.55]); mkLocker(world, x, -.55, .9, .55, .7, .5, M.white);
      const fg = K.group(world, [x, .9, -.3]); K.box(.7, .55, .02, fm, fg, [0, .275, 0]); K.box(.12, .03, .03, M.dark, fg, [0, .45, .02]); flaps.push(fg);
      K.screen(.24, .1, world, [x, 1.6, -.86], [0, 0, 0], lm.clone());
    });
    K.box(.6, .05, .35, M.wood, world, [.0, .45, .55]).visible = false;
    const setCar = mkCar(world, DY, .95);
    const arm = mkArm(K.group(world), 1.45), parkY = DY + V.cas.y;
    const fl = (a, b) => { flaps[0].rotation.x = 1.5 * a; flaps[1].rotation.x = 1.5 * b; };
    return {
      reset() { hatch(0); clamp(0); setCar(V.box.y); arm.at(1.38, parkY, 0); K.toWorld(ctx, spare, [1.15, parkY, .18], 0); K.toWorld(ctx, box2, [.85, DY + LO, -.52], 0); fl(0, 0); bars[0].set(.02); bars[1].set(1); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the bus-shelter roof.', d: 3.2, f: u => K.approach(d, dk, u, [-6, 6, -4]) },
        { t: 'Lock', c: 'V-rails centre it; jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); } },
        { t: 'Swap pack', c: 'A tray exchanges the cassette with the roof store.', d: 3.2, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); swapStep(u, arm, [1.15, V.cas.y, -.18], [1.15, V.cas.y, .18], parkY); bars[0].set(.02 + .15 * K.seg(u, .6, 1)); bars[1].set(1 - .9 * K.seg(u, .5, 1)); } },
        { t: 'Lower', c: 'Hatch opens; the box rides the rails down and slides into the free locker.', d: 4.2, f: u => {
          K.dronePose(d, dk, 0, 0); clamp(1); armBack(u, arm, parkY); hatch(.2 * K.seg(u, 0, .1) * (1 - K.seg(u, .93, 1)));
          const uu = K.clamp((u - .1) / .83); exch(uu, DN, outL, inL); setCar(carC(uu, LO));
          fl(K.seg(u, .3, .4) * (1 - K.seg(u, .75, .85)), K.seg(u, .45, .55) * (1 - K.seg(u, .85, .95))); } },
        { t: 'Notify', c: 'Locker doors lock; the resident gets a code on their phone.', d: 1.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); hatch(0); exch(1, DN, outL, inL); setCar(V.box.y); fl(0, 0); } },
        { t: 'Depart', c: 'Jaws open; the drone leaves with the outgoing parcel.', d: 3.0, f: u => { clamp(1 - K.seg(u, 0, .25)); K.depart(d, dk, u, [-6, 6, 4]); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
