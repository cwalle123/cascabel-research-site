// F07 – Hospital rooftop dock: chilled (cold-chain) locker, staff hatch on the corridor side, priority light.
DL.add({
  id: 'F07', fam: 'F', name: 'Hospital cold-chain dock', tag: 'A rooftop dock above a ward: the box drops into a chilled locker that staff open from the corridor; a beacon marks priority.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter', 'multi'], auto: 5, wild: 3, cost: 96000, turn: 55,
  ground: 'pavers', person: false, foot: [3.4, 3.4], h: 3.8, cam: [1.8, 3.1, 8.0], look: [.5, 1.7, 0],
  round: 2, from: ['C01', 'C06', 'D01'],
  poc: 'A plywood roof deck over a hatch, a domestic fridge-freezer with a flap cut in its side as the chilled locker, and a hand-swapped cassette.',
  pros: ['Medicines, blood and samples stay at 2-8 degrees from roof to staff hand', 'Staff never leave the corridor; roof stays sealed', 'Second locker takes outgoing specimens on the same trip'],
  cons: ['Medical-device and aviation-authority approvals', 'Cooling unit and backup power add cost', 'Must be redundant: a hospital cannot lose its only route'],
  hero: .55,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 3.0, dk = [0, DY, 0];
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
    const hatch = mkDeck(world, DY, 3.4, 3.4, M.concrete), clamp = mkJaws(world, DY), bars = mkStore(world, DY);
    // ward shell (back, left, right walls; front open cut-away)
    K.box(4.6, .1, 3.4, M.concrete, world, [.6, .05, 0]); K.box(3.4, DY - .08, .12, M.white, world, [0, (DY - .08) / 2, -1.7]); K.box(.12, DY - .08, 3.4, M.white, world, [-1.7, (DY - .08) / 2, 0]);
    K.box(.12, 1.0, 3.4, M.white, world, [1.7, .5, 0]); K.box(.12, DY - 1.9, 3.4, M.white, world, [1.7, 1.9 + (DY - 1.9 - .08) / 2, 0]); [-1, 1].forEach(s => K.box(.12, .9, 1.4, M.white, world, [1.7, 1.45, s * 1.0]));
    K.box(3.4, .22, .04, M.blue, world, [0, DY - .35, -1.62]);
    // chilled locker (right, deep, staff hatch at the wall) and outgoing locker (left)
    const cy = 1.13, LO = cy - DY, DN = V.box.y - LO, outL = [1.15, LO, 0], inL = [-1.0, LO, 0];
    const frost = K.mat(0x9fd8ff, { transparent: true, opacity: .4, roughness: .1, depthWrite: false });
    K.box(1.1, .95, .7, M.dark, world, [1.15, .5, 0]); K.box(1.1, .05, .7, M.dark, world, [1.15, .975, 0]); K.box(1.1, .04, .7, M.white, world, [1.15, 1.58, 0]);
    [-1, 1].forEach(s => K.box(1.1, .6, .04, frost, world, [1.15, 1.28, s * .33])); K.box(.04, .6, .7, frost, world, [.6, 1.28, 0]).visible = false;
    K.box(.5, .24, .5, M.white, world, [1.15, 1.72, 0]); K.cyl(.1, .1, .03, M.dark, world, [1.15, 1.86, 0]); K.screen(.22, .12, world, [.6, 1.66, .0], [0, -Math.PI / 2, 0], M.ledB);
    const hat = K.group(world, [1.76, 1.0, 0]); K.box(.03, .55, .6, M.accent, hat, [0, .275, 0]);
    K.box(.9, .95, .6, M.dark, world, [-1.0, .5, 0]); K.box(.9, .05, .6, M.dark, world, [-1.0, .975, 0]); K.box(.9, .04, .6, M.white, world, [-1.0, 1.58, 0]); [-1, 1].forEach(s => K.box(.9, .6, .03, M.glass, world, [-1.0, 1.28, s * .31]));
    K.screen(.22, .12, world, [-.54, 1.5, 0], [0, Math.PI / 2, 0], M.ledG);
    // priority beacon on the roof corner, staff + pass-through light
    K.cyl(.04, .04, .5, M.steel, world, [-1.5, DY + .25, 1.5]); const beacon = K.sphere(.1, M.ledO.clone(), world, [-1.5, DY + .58, 1.5]);
    const pl = K.sphere(.05, M.ledO.clone(), world, [1.76, 1.75, .45]);
    K.person(world, [2.5, 0, 0], -Math.PI / 2);
    const setCar = mkCar(world, DY, 1.0);
    const arm = mkArm(K.group(world), 1.45), parkY = DY + V.cas.y;
    const flash = (u, on) => { beacon.material.emissiveIntensity = on ? (Math.sin(u * 60) > 0 ? 2.2 : .2) : .4; pl.material = M.ledO; };
    return {
      reset() { hatch(0); clamp(0); setCar(V.box.y); arm.at(1.38, parkY, 0); K.toWorld(ctx, spare, [1.15, parkY, .18], 0); K.toWorld(ctx, box2, [-1.0, DY + LO, 0], 0); hat.rotation.z = 0; beacon.material.emissiveIntensity = .4; pl.material = M.ledO; bars[0].set(.02); bars[1].set(1); },
      steps: [
        { t: 'Approach', c: 'The drone lands on the hospital roof; the priority beacon flashes.', d: 3, f: u => { K.approach(d, dk, u, [-6, 7, -4]); flash(u, 1); } },
        { t: 'Lock', c: 'V-rails centre it; jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); flash(u, 1); } },
        { t: 'Swap pack', c: 'A tray swaps the battery cassette with the roof store.', d: 3.0, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); swapStep(u, arm, [1.15, V.cas.y, -.18], [1.15, V.cas.y, .18], parkY); bars[0].set(.02 + .15 * K.seg(u, .6, 1)); bars[1].set(1 - .9 * K.seg(u, .5, 1)); flash(u, 1); } },
        { t: 'Lower', c: 'The box rides the rails into the chilled locker; the outgoing specimen box rises.', d: 3.8, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); armBack(u, arm, parkY); hatch(.2 * K.seg(u, 0, .1) * (1 - K.seg(u, .93, 1))); const uu = K.clamp((u - .1) / .83); exch(uu, DN, outL, inL); setCar(carC(uu, LO)); flash(u, 1); } },
        { t: 'Staff hatch', c: 'A chime calls the nurse; the corridor hatch opens and she takes the box.', d: 2.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); hatch(0); exch(1, DN, outL, inL); setCar(V.box.y); beacon.material.emissiveIntensity = .4; pl.material = u > .15 ? M.ledG : M.ledR; hat.rotation.z = -1.5 * K.seg(u, .15, .4) * (1 - K.seg(u, .8, 1)); const p = K.seg(u, .4, .8); K.toWorld(ctx, d.box, [1.15 + 1.0 * p, cy + .15 * p, 0], 0); d.box.visible = u < .85; } },
        { t: 'Depart', c: 'Jaws open; the drone leaves with the outgoing specimens.', d: 2.8, f: u => { d.box.visible = false; pl.material = M.ledG; clamp(1 - K.seg(u, 0, .25)); K.depart(d, dk, u, [-6, 7, 4]); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
