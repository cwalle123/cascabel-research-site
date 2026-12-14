// F02 – Shop-window dock: a low roof unit on a pharmacy-style shop; the box drops through the roof onto a conveyor that runs to the counter.
DL.add({
  id: 'F02', fam: 'F', name: 'Shop-window dock', tag: 'A low roof unit on a corner shop: pack swap on the roof, parcel lowered inside and carried by belt to the counter.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter'], auto: 5, wild: 2, cost: 44000, turn: 50,
  ground: 'pavers', person: false, foot: [3.4, 3.4], h: 3.8, cam: [4.2, 3.0, 7.4], look: [0, 1.7, 0],
  round: 2, from: ['C03', 'B01', 'A02'],
  poc: 'Plywood roof deck over an existing shop hatch, a hand-swapped cassette and a short roller ramp down to the counter.',
  pros: ['Staff never go outside or climb', 'Roof unit is only 0.6 m high', 'Belt and counter hatch use ordinary shop fittings'],
  cons: ['Needs a flat roof with a core-drilled hatch', 'Landlord and fire-code approval', 'Belt must be sealed against rain'],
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
    // shop shell (cut-away: back + left wall, glass front, open right side)
    K.box(3.4, .1, 3.4, M.concrete, world, [0, .05, 0]); K.box(3.4, DY - .08, .12, M.white, world, [0, (DY - .08) / 2, -1.7]); K.box(.12, DY - .08, 3.4, M.white, world, [-1.7, (DY - .08) / 2, 0]);
    K.box(3.4, DY - .5, .04, M.glass, world, [0, (DY - .5) / 2 + .1, 1.7]); K.box(3.4, .12, .12, M.dark, world, [0, DY - .1, 1.7]);
    K.box(.5, .14, .06, M.green, world, [-1.0, DY - .45, 1.78]); K.box(.14, .5, .06, M.green, world, [-1.0, DY - .45, 1.78]);
    K.box(.5, .06, .5, M.steel, world, [1.45, DY + .5, 1.2], [0, 0, 0]).visible = false;
    // counter, belts, staff
    K.box(3.0, 1.0, .6, M.wood, world, [0, .55, -1.35]); K.box(3.0, .04, .64, M.white, world, [0, 1.07, -1.35]);
    K.box(.5, .94, 1.3, M.dark, world, [0, .52, -.82]); K.box(.44, .02, 1.3, M.carbon, world, [0, 1.0, -.82]); K.box(.5, .94, .9, M.dark, world, [0, .52, .85]); K.box(.44, .02, .9, M.carbon, world, [0, 1.0, .85]);
    const stripes = []; for (let i = 0; i < 7; i++) stripes.push(K.box(.44, .004, .03, M.accent, world, [0, 1.012, 0]));
    const belt = o => stripes.forEach((s, i) => { s.position.z = -1.42 + ((i * .2 + o) % 1.4); });
    K.screen(.4, .24, world, [-.9, 1.4, -1.5], [0, 0, 0], M.ledB); const led = K.sphere(.04, M.ledO.clone(), world, [.42, 1.12, -1.2]);
    K.person(world, [-1.0, 0, -.7], 0); K.box(.5, 1.0, .3, M.white, world, [-1.3, .5, -1.5]).visible = false;
    for (let k = 0; k < 4; k++) K.box(.5, .05, .25, M.white, world, [1.0, .5 + k * .45, -1.5]);
    const cy = 1.165, LO = cy - DY, DN = V.box.y - LO, outL = [0, LO, -1.15], inL = [0, LO, .85];
    const setCar = mkCar(world, DY, 1.05);
    const arm = mkArm(K.group(world), 1.45), parkY = DY + V.cas.y;
    return {
      reset() { hatch(0); clamp(0); setCar(V.box.y); arm.at(1.38, parkY, 0); K.toWorld(ctx, spare, [1.15, parkY, .18], 0); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); belt(0); led.material = M.ledO; bars[0].set(.02); bars[1].set(1); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the low roof unit above the shop.', d: 3.2, f: u => K.approach(d, dk, u, [-6, 7, -3]) },
        { t: 'Lock', c: 'V-rails centre it; jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); } },
        { t: 'Swap pack', c: 'A tray swaps the battery cassette with the roof store.', d: 3.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); swapStep(u, arm, [1.15, V.cas.y, -.18], [1.15, V.cas.y, .18], parkY); bars[0].set(.02 + .15 * K.seg(u, .6, 1)); bars[1].set(1 - .9 * K.seg(u, .5, 1)); } },
        { t: 'Lower', c: 'Roof hatch opens; the box rides the guide rails down into the shop.', d: 3.0, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); armBack(u, arm, parkY); hatch(.2 * K.seg(u, 0, .1) * (1 - K.seg(u, .93, 1))); const uu = K.clamp((u - .1) / .83); exch(uu, DN, outL, inL); setCar(carC(uu, LO)); belt(uu * 1.4); } },
        { t: 'Counter', c: 'The belt stops at the counter hatch; the screen calls the staff.', d: 1.6, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); hatch(0); exch(1, DN, outL, inL); setCar(V.box.y); led.material = u > .3 ? M.ledG : M.ledO; } },
        { t: 'Depart', c: 'Jaws open and the drone leaves with the new parcel.', d: 3.0, f: u => { clamp(1 - K.seg(u, 0, .25)); led.material = M.ledG; K.depart(d, dk, u, [-6, 7, 4]); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
