// F05 – Rooftop parapet dock: an 8-bay rack with a rail shuttle swaps the pack; a winch lowers the box down the facade to a ground-floor door.
DL.add({
  id: 'F05', fam: 'F', name: 'Parapet rack + facade winch', tag: 'On the roof edge a rack shuttle swaps packs; a winch tray carries the parcel down the facade to a ground-floor door.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'multi', 'shelter'], auto: 5, wild: 3, cost: 74000, turn: 60,
  ground: 'pavers', person: [2.3, 1.8], foot: [2.9, 1.8], h: 3.9, cam: [3.8, 3.2, 6.8], look: [-.2, 2.0, 0],
  round: 2, from: ['B02', 'C05', 'A08'],
  poc: 'Plywood cantilever on a balcony rail, a hand-pushed shelf with six packs and a rope-and-bucket parcel lift to the ground.',
  pros: ['Drone never flies near pedestrians', 'Rack holds eight packs: many swaps without a refill', 'Works on existing buildings with a ground-floor door'],
  cons: ['Facade rails and door need building consent', 'Wind can swing the tray', 'Shuttle needs millimetre alignment to each bay'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, R = 3.4, FX = -.6, dk = [0, R, 0], Y = R + V.cas.y;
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
    const g = K.group(world);
    // building cut-away + parapet
    K.box(3.2, .1, 4, M.concrete, g, [FX - 1.6, 0, 0]); K.box(3.2, .12, 4, M.concrete, g, [FX - 1.6, R - .06, 0]); K.box(.12, R, 4, M.concrete, g, [FX - 3.2, R / 2, 0]); K.box(3.2, R, .12, M.concrete, g, [FX - 1.6, R / 2, -2]);
    const dy0 = .85, dy1 = 1.4;
    K.box(.12, R, 1.65, M.concrete, g, [FX, R / 2, -1.175]); K.box(.12, R, 1.65, M.concrete, g, [FX, R / 2, 1.175]); K.box(.12, R - dy1, .7, M.concrete, g, [FX, dy1 + (R - dy1) / 2, 0]); K.box(.12, dy0, .7, M.concrete, g, [FX, dy0 / 2, 0]);
    K.box(.12, .4, 4, M.concrete, g, [FX, R + .2, 0]);
    const hatch = mkDeck(g, R, 2.9, 1.8, M.alu), clamp = mkJaws(g, R);
    [-1, 1].forEach(s => { K.rod([FX, R - 1.1, s * .8], [1.0, R - .08, s * .8], .03, M.steel, g); });
    // 8-bay rack on the deck, shuttle arm
    K.box(.52, .03, 1.1, M.dark, g, [1.15, Y - .065, 0]); K.box(.6, .03, 1.1, M.white, g, [1.2, Y + .16, 0]); K.box(.04, .36, 1.1, M.white, g, [1.47, Y + .04, 0]); K.box(.5, .03, 1.1, M.dark, g, [1.15, Y - .27, 0]);
    K.box(.5, .3, .012, M.glass, g, [1.18, Y - .06, .56]); K.box(.5, .3, .012, M.glass, g, [1.18, Y - .06, -.56]);
    const bz = k => (k - 3.5) * .13, oz = bz(1), sz = bz(6), bars = [];
    for (let k = 0; k < 8; k++) { bars.push(K.chargeBar(g, [1.44, Y + .06, bz(k)], [0, -Math.PI / 2, 0], .08)); if (k !== 1 && k !== 6) K.cassette(g, [1.15, Y, bz(k)]); }
    bars.forEach((b, i) => b.set(i === 1 ? .02 : .95));
    const arm = mkArm(K.group(g), 1.45);
    // winch drum, rails, tray
    const CX = 0, trayTop = R - .5, trayLow = dy0 - .02, bo = .135;
    const drumG = K.group(g, [CX, R - .3, .6]); K.cyl(.1, .1, .6, M.accent, drumG, [0, 0, 0], [0, 0, Math.PI / 2]); K.box(.5, .06, .06, M.dark, g, [CX, R - .38, .6]);
    [-1, 1].forEach(q => K.rod([CX, .1, q * .42], [CX, R - .08, q * .42], .018, M.steel, g));
    const tray = K.group(g, [CX, trayTop, 0]); K.box(.46, .02, .36, M.accent, tray, [0, 0, 0]);
    [-1, 1].forEach(q => { K.box(.46, .08, .02, M.accent, tray, [0, .04, q * .17]); K.box(.06, .06, .1, M.dark, tray, [0, 0, q * .39]); });
    const cab = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz2 => { const c = K.cyl(.006, .006, 1, M.dark, g, [0, 0, 0]); cab.push([c, sx * .3, sz2 * .28]); K.box(.08, .01, .1, M.dark, tray, [sx * .27, 0, sz2 * .24]); }));
    const setTray = y => { tray.position.y = y; cab.forEach(([c, dx, dz]) => { const top = R - .12, L = top - y; c.scale.y = L; c.position.set(CX + dx, y + L / 2, dz); }); drumG.rotation.x = -(R - y) * 3; };
    const push = K.box(.02, .18, .26, M.accent, tray, [.22, .11, 0]);
    // ground door, bridge, receiving bay
    const door = K.box(.03, .55, .68, M.accent, g, [FX + .09, dy0 + .27, 0]);
    const bridge = K.box(.45, .03, .46, M.steel, g, [FX - .3, dy0 - .015, 0]); const brg = k => { bridge.position.x = FX - .9 + .6 * k; };
    K.box(1.2, .85, 1.2, M.white, g, [FX - 1.0, .425, 0]); K.box(1.2, .04, 1.3, M.wood, g, [FX - 1.0, dy0, 0]);
    K.screen(.4, .24, g, [FX - 1.0, dy0 + .6, -1.0], [0, 0, 0], M.ledB.clone()); const led = K.sphere(.04, M.ledO.clone(), g, [FX + .08, dy1 + .1, .45]);
    // shuttle swap path (see plan: park -> under pack -> bay -> spare bay -> drone -> park)
    const Z = (a, b) => K.seg(swapU, a, b); let swapU = 0;
    const shuttle = u => {
      swapU = u; const S = Z;
      const ax = u < .08 ? K.lerp(1.38, .3, S(0, .08)) : u < .3 ? .3 : u < .4 ? K.lerp(.3, 1.15, S(.3, .4)) : u < .48 ? K.lerp(1.15, .3, S(.4, .48)) : u < .58 ? .3 : u < .66 ? K.lerp(.3, 1.15, S(.58, .66)) : u < .74 ? K.lerp(1.15, .3, S(.66, .74)) : u < .92 ? .3 : K.lerp(.3, 1.38, S(.92, 1));
      const az = u < .48 ? oz * S(.16, .3) : u < .74 ? K.lerp(oz, sz, S(.48, .58)) : sz * (1 - S(.74, .84));
      arm.at(ax, Y, az);
      if (u < .08) K.casHome(d); else if (u < .16) K.casSlide(d, .3 * S(.08, .16)); else if (u < .3) K.toWorld(ctx, d.cas, [.3, Y, oz * S(.16, .3)], 0); else K.toWorld(ctx, d.cas, [K.lerp(.3, 1.15, S(.3, .4)), Y, oz], 0);
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, [1.15, Y, oz], 0); return; }
      if (u < .66) K.toWorld(ctx, spare, [1.15, Y, sz], 0);
      else if (u < .74) K.toWorld(ctx, spare, [K.lerp(1.15, .3, S(.66, .74)), Y, sz], 0);
      else if (u < .84) K.toWorld(ctx, spare, [.3, Y, sz * (1 - S(.74, .84))], 0);
      else K.toWorld(ctx, spare, [.3 * (1 - S(.84, .92)), Y, 0], 0);
      bars[1].set(.02 + .1 * S(.45, .6)); bars[6].set(u > .7 ? .05 : .95);
    };
    return {
      reset() { hatch(0); clamp(0); setTray(trayTop); push.position.x = .22; door.position.y = dy0 + .27; brg(0); led.material = M.ledO; arm.at(1.38, Y, 0); K.toWorld(ctx, spare, [1.15, Y, sz], 0); },
      steps: [
        { t: 'Approach', c: 'The drone lands on the roof-edge deck behind the parapet.', d: 3, f: u => K.approach(d, dk, u, [5, 7, -4]) },
        { t: 'Lock', c: 'V-rails centre it; hook clamps grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); } },
        { t: 'Rack swap', c: 'The shuttle pulls the pack, parks it in a free bay, fetches a charged one and inserts it.', d: 4.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); shuttle(u); } },
        { t: 'Release', c: 'The hatch opens and the box drops into the guided tray.', d: 1.5, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); shuttle(1); hatch(.2 * K.seg(u, 0, .35)); K.toWorld(ctx, d.box, [CX, K.lerp(R + V.box.y, trayTop + bo, K.seg(u, .3, 1)), 0]); } },
        { t: 'Lower', c: 'The winch pays out and the tray rides the rails down the facade.', d: 3.2, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); shuttle(1); hatch(.2 * (1 - K.seg(u, 0, .1))); const y = K.lerp(trayTop, trayLow, K.seg(u, .05, 1)); setTray(y); K.toWorld(ctx, d.box, [CX, y + bo, 0]); } },
        { t: 'Transfer', c: 'The door opens, a bridge extends and the tray pushes the box in.', d: 2.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); shuttle(1); setTray(trayLow); door.position.y = dy0 + .27 + .55 * K.seg(u, 0, .2); brg(K.seg(u, .15, .4)); const p = K.seg(u, .4, .9); push.position.x = .22 - 1.6 * p; K.toWorld(ctx, d.box, [CX - 1.6 * p, trayLow + bo, 0]); } },
        { t: 'Secure', c: 'Bridge retracts, the door closes and the light turns green.', d: 1.3, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); shuttle(1); setTray(trayLow); K.toWorld(ctx, d.box, [CX - 1.6, trayLow + bo, 0]); push.position.x = .22 - 1.6 * (1 - K.seg(u, 0, .5)); brg(1 - K.seg(u, .3, .6)); door.position.y = dy0 + .27 + .55 * (1 - K.seg(u, .6, 1)); led.material = u > .6 ? M.ledG : M.ledO; } },
        { t: 'Depart', c: 'The tray winds back up and the drone leaves.', d: 3, f: u => { shuttle(1); setTray(K.lerp(trayLow, trayTop, K.seg(u, 0, .6))); brg(0); push.position.x = .22; led.material = M.ledG; K.toWorld(ctx, d.box, [CX - 1.6, trayLow + bo + .02, 0]); clamp(1 - K.seg(u, 0, .2)); K.depart(d, dk, u, [5, 7, 4]); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
