// F04 – Car-park light-pole pair: two pads on twin poles share one swap rack in the middle, so a second drone can queue.
DL.add({
  id: 'F04', fam: 'F', name: 'Twin-pole car-park dock', tag: 'Two car-park light poles carry a pad each; one shared pack rack sits between them so a second drone can queue.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'multi'], auto: 5, wild: 3, cost: 88000, turn: 50,
  ground: 'asphalt', person: [-1.9, 2.3], foot: [5.9, 2.8], h: 4.6, cam: [2.0, 3.4, 9.6], look: [1.65, 2.1, 0],
  round: 2, from: ['D05', 'B02', 'B01'],
  poc: 'Two 4 m scaffold poles with plywood pads and one shared shelf of hand-swapped packs between them.',
  pros: ['One rack serves two pads: double the traffic for ~1.4x the cost', 'Second drone waits in a hover slot, no ground queue', 'Uses car-park lighting power and poles'],
  cons: ['Rack is a single point of failure', 'Two drones close together need strict airspace rules', 'Larger permit footprint'],
  hero: .6,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 2.8, dk = [0, DY, 0], XB = 3.3, dk2 = [XB, DY, 0];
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
    const hatch = mkDeck(world, DY, 2.4, 1.6, M.alu), clamp = mkJaws(world, DY), bars = mkStore(world, DY);
    const G = K.group(world, [XB, 0, 0], [0, Math.PI, 0]); mkDeck(G, DY, 2.4, 1.6, M.alu); mkStore(G, DY);
    const Y = DY + V.cas.y;
    K.box(.32, .46, .64, M.white, world, [1.65, Y - .05, 0]); K.box(.9, .08, 1.6, M.alu, world, [1.65, DY - .04, 0]); K.chargeBar(world, [1.65, Y + .22, .33], [0, 0, 0], .2);
    // twin poles with lamps + cross beam
    [-1.35, XB + 1.35].forEach((px, i) => { K.cyl(.1, .15, 4.4, M.steel, world, [px, 2.2, 0]); K.cyl(.26, .26, .12, M.dark, world, [px, .06, 0]); K.box(.9, .06, .2, M.steel, world, [px + (i ? -.4 : .4), 4.4, 0]); K.cyl(.2, .2, .05, M.ledB, world, [px + (i ? -.8 : .8), 4.35, 0]); });
    K.box(5.9, .1, .1, M.steel, world, [1.65, DY - .2, -.78]);
    // second drone queues above pad B and lands when the first leaves
    const d2 = K.makeDrone(); world.add(d2.root); d2.box.visible = true;
    // parcel lift + street lockers at pad A
    const cy = .62, LO = cy - DY, DN = V.box.y - LO, outL = [0, LO, -.9], inL = [0, LO, .9];
    const setCar = mkCar(world, DY, .5);
    [-1, 1].forEach(s => { K.box(.9, .5, .8, M.dark, world, [0, .25, s * 1.0]); const dr = mkLocker(world, 0, s * 1.0, .5, .62, .9, .8, M.white); K.box(.5, .4, .02, M.accent, dr, [0, .31, 0]); });
    const arm = mkArm(K.group(world), 1.45), parkY = Y;
    const q = u => K.dronePose(d2, [XB, DY + 1.2 + .03 * Math.sin(u * 14), 0], Math.PI, 1);
    return {
      reset() { hatch(0); clamp(0); setCar(V.box.y); arm.at(1.38, parkY, 0); K.toWorld(ctx, spare, [1.15, parkY, .18], 0); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); bars[0].set(.02); bars[1].set(1); q(0); },
      steps: [
        { t: 'Approach', c: 'Drone 1 lands on pad A; drone 2 waits in the hover slot over pad B.', d: 3.2, f: u => { K.approach(d, dk, u, [-6, 6, -4]); q(u); } },
        { t: 'Lock', c: 'V-rails centre it; jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); q(u); } },
        { t: 'Swap pack', c: 'The tray swaps the cassette with the shared middle rack.', d: 3.2, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); swapStep(u, arm, [1.15, V.cas.y, -.18], [1.15, V.cas.y, .18], parkY); bars[0].set(.02 + .15 * K.seg(u, .6, 1)); q(u); } },
        { t: 'Parcel down', c: 'Hatch opens; the box rides the lift to the street locker.', d: 3.8, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); armBack(u, arm, parkY); hatch(.2 * K.seg(u, 0, .1) * (1 - K.seg(u, .93, 1))); const uu = K.clamp((u - .1) / .83); exch(uu, DN, outL, inL); setCar(carC(uu, LO)); q(u); } },
        { t: 'Release', c: 'Jaws open and the props spin up; the rack is free again.', d: 1.3, f: u => { K.dronePose(d, dk, 0, K.seg(u, .3, 1)); clamp(1 - K.seg(u, 0, .7)); q(u); } },
        { t: 'Depart + next', c: 'Drone 1 leaves while drone 2 drops onto pad B.', d: 3.6, f: u => { K.depart(d, dk, u, [-6, 6, 4]); K.dronePose(d2, [XB, DY + 1.2 * (1 - K.seg(u, .2, 1)), 0], Math.PI, 1 - .8 * K.seg(u, .6, 1)); } },
      ]
    };
  }
});
