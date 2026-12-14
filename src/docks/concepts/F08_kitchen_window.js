// F08 – Restaurant kitchen-window dock: ledge deck outside the kitchen wall; an insulated box exchange runs through a window to the pass counter.
DL.add({
  id: 'F08', fam: 'F', name: 'Kitchen-window dock', tag: 'A ledge dock outside the kitchen: insulated boxes swap through a window tunnel, the outgoing food box is loaded from the kitchen side.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter'], auto: 5, wild: 2, cost: 38000, turn: 50,
  ground: 'pavers', person: false, foot: [3.2, 1.8], h: 2.0, cam: [-.2, 2.4, 8.0], look: [-1.4, 1.35, 0],
  round: 2, from: ['C06', 'C03', 'B01'],
  poc: 'A plywood ledge bolted under a kitchen window, a hand-swapped cassette and a roller tray through the open window.',
  pros: ['Hot food leaves straight from the pass: no walking to a pickup point', 'Insulated box keeps food warm and drinks cold', 'Pack swap and parcel exchange share one compact ledge'],
  cons: ['Needs an outside wall at kitchen height with a window opening', 'Grease and steam near the ledge need a cover and cleaning', 'Neighbour noise at meal times'],
  hero: .55,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.5, dk = [0, DY, 0];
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
    const hatch = mkDeck(world, DY, 3.2, 1.8, M.alu), clamp = mkJaws(world, DY), bars = mkStore(world, DY);
    // ledge supports + insulated cabinet with the lift
    [-1, 1].forEach(s => { K.box(.08, DY - .08, .08, M.dark, world, [1.5, (DY - .08) / 2, s * .8]); K.box(.08, DY - .08, .08, M.dark, world, [-1.5, (DY - .08) / 2, s * .8]); });
    K.box(.9, .88, .8, M.white, world, [0, .44, 0]); K.box(.9, .04, .8, M.steel, world, [0, .98, 0]);
    [-1, 1].forEach(s => { K.box(.9, .5, .03, M.glass, world, [0, 1.25, s * .4]); });
    K.box(.03, .5, .8, M.glass, world, [.45, 1.25, 0]);
    // window tunnel + wall + kitchen
    K.box(1.3, .04, 1.0, M.steel, world, [-1.1, .98, 0]); [-1, 1].forEach(s => K.box(1.3, .5, .03, M.glass, world, [-1.1, 1.25, s * .5])); K.box(1.3, .03, 1.0, M.white, world, [-1.1, 1.5, 0]).visible = false;
    const wx = (y0, y1, z0, z1) => K.box(.14, y1 - y0, z1 - z0, M.concrete, world, [-1.75, (y0 + y1) / 2, (z0 + z1) / 2]);
    wx(0, 2.9, -1.8, -.55); wx(0, 2.9, .55, 1.8); wx(0, .85, -.55, .55); wx(1.45, 2.9, -.55, .55);
    const shut = K.box(.03, .6, 1.1, M.accent, world, [-1.66, 1.15, 0]);
    K.box(2.5, .1, 3.6, M.concrete, world, [-3.0, .05, 0]); K.box(2.5, 2.9, .12, M.white, world, [-3.0, 1.45, -1.8]); K.box(.12, 2.9, 3.6, M.white, world, [-4.25, 1.45, 0]);
    K.box(1.3, 1.0, 1.9, M.steel, world, [-2.45, .5, 0]); K.box(1.3, .04, 1.9, M.alu, world, [-2.45, 1.02, 0]); K.box(.9, .35, 1.4, M.steel, world, [-2.6, 2.3, 0]); K.box(.8, .02, 1.2, M.ledO.clone(), world, [-2.6, 2.1, 0]);
    K.box(.6, .9, .8, M.dark, world, [-3.6, .45, 1.2]); K.box(.6, .04, .8, M.alu, world, [-3.6, .92, 1.2]);
    K.person(world, [-3.4, 0, -.2], Math.PI / 2);
    const scr = K.screen(.34, .2, world, [-1.0, 1.9, -.82], [0, 0, 0], M.ledB.clone()), led = K.sphere(.04, M.ledO.clone(), world, [-1.66, 1.6, .45]);
    // box exchange: car in the cabinet lowers to the pass counter height and slides through the tunnel
    const cy = 1.13, LO = cy - DY, DN = V.box.y - LO, outL = [-2.4, LO, -.35], inL = [-2.4, LO, .35];
    const setCar = mkCar(world, DY, .98);
    const arm = mkArm(K.group(world), 1.45), parkY = DY + V.cas.y;
    const food = [-3.4, DY + LO, .8];
    return {
      reset() { hatch(0); clamp(0); setCar(V.box.y); shut.position.y = 1.15; arm.at(1.38, parkY, 0); K.toWorld(ctx, spare, [1.15, parkY, .18], 0); K.toWorld(ctx, box2, food, 0); led.material = M.ledO; bars[0].set(.02); bars[1].set(1); },
      steps: [
        { t: 'Approach', c: 'The drone lands on the ledge outside the kitchen window.', d: 3, f: u => K.approach(d, dk, u, [4, 5, -4]) },
        { t: 'Lock', c: 'V-rails centre it; jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); } },
        { t: 'Swap pack', c: 'A tray swaps the battery cassette with the ledge store.', d: 3.0, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); swapStep(u, arm, [1.15, V.cas.y, -.18], [1.15, V.cas.y, .18], parkY); bars[0].set(.02 + .15 * K.seg(u, .6, 1)); bars[1].set(1 - .9 * K.seg(u, .5, 1)); } },
        { t: 'Kitchen loads', c: 'The chef packs the food box and slides it to the pass; the window shutter opens.', d: 2.0, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); armBack(u, arm, parkY); shut.position.y = 1.15 + .6 * K.seg(u, .5, 1); K.toWorld(ctx, box2, K.lerp3(food, [-2.4, DY + LO, .35], K.seg(u, 0, .6)), 0); } },
        { t: 'Exchange', c: 'The hatch opens; the delivery box drops to the pass and the food box rises into the drone.', d: 4.0, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); shut.position.y = 1.75; hatch(.2 * K.seg(u, 0, .1) * (1 - K.seg(u, .93, 1))); const uu = K.clamp((u - .1) / .83); exch(uu, DN, outL, inL); setCar(carC(uu, LO)); } },
        { t: 'Handover', c: 'The shutter closes; the kitchen screen shows the new delivery.', d: 1.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); hatch(0); exch(1, DN, outL, inL); setCar(V.box.y); shut.position.y = 1.15 + .6 * (1 - K.seg(u, 0, .6)); led.material = u > .5 ? M.ledG : M.ledO; } },
        { t: 'Depart', c: 'Jaws open; the drone leaves with the hot food.', d: 2.8, f: u => { shut.position.y = 1.15; led.material = M.ledG; clamp(1 - K.seg(u, 0, .25)); K.depart(d, dk, u, [4, 5, 4]); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
