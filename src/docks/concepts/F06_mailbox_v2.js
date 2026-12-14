// F06 – Home smart mailbox v2: rain lid, bird spikes and charging contacts so the drone tops up while the parcel is handed over.
DL.add({
  id: 'F06', fam: 'F', name: 'Smart mailbox v2', tag: 'A garden mailbox with a rain-proof twin lid, bird spikes and charging pads: the drone tops up while it hands over.',
  func: ['land', 'center', 'lock', 'package', 'charge', 'shelter', 'weather'], auto: 5, wild: 2, cost: 14500, turn: 35,
  ground: 'grass', person: false, foot: [1.6, 1.0], h: 1.3, cam: [2.5, 1.7, 3.5], look: [0, .8, 0],
  round: 2, from: ['C10', 'A02', 'A08'],
  poc: 'Wooden post box with two hinged lid flaps, nails for bird deterrent, and two copper strips wired to a 24 V charger.',
  pros: ['Cheapest dock of the set, fits any garden', 'Drone tops up its battery during every delivery', 'Sealed twin lid keeps rain and birds out'],
  cons: ['One parcel at a time', 'No pack swap: longer trips need a bigger dock', 'Contacts need cleaning in salty air'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.15, dk = [0, DY, 0], g = K.group(world), bo = .135;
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
    // house behind + path
    K.box(3.4, 2.0, 1.8, M.white, g, [-.6, 1.0, -3.2]); K.box(3.6, .1, 2.1, M.red, g, [-.6, 2.15, -3.2]); K.box(.5, 1.0, .05, M.wood, g, [.4, .5, -2.28]); K.box(.5, .5, .02, M.glass, g, [-1.3, 1.1, -2.28]); K.box(.6, .02, 2.2, M.concrete, g, [.4, .01, -1.1]);
    const hatch = mkDeck(g, DY, 1.6, 1.0, M.wood);
    // cabinet with glass sides
    K.box(1.5, DY - .1, .04, M.wood, g, [0, (DY - .1) / 2 + .1, -.48]); [-1, 1].forEach(s => { K.box(.04, DY - .1, .9, M.glass, g, [s * .74, (DY - .1) / 2 + .1, 0]); K.box(.06, DY, .06, M.wood, g, [s * .75, DY / 2, .47]); K.box(.06, DY, .06, M.wood, g, [s * .75, DY / 2, -.47]); });
    K.box(1.6, .1, 1.0, M.dark, g, [0, .05, 0]); K.box(1.5, .35, .04, M.wood, g, [0, .27, .48]); K.box(1.5, .1, .04, M.wood, g, [0, DY - .1, .48]);
    // rain gutters, downspout, drip eave on the lid
    [-1, 1].forEach(s => K.box(.03, .04, 1.0, M.steel, g, [s * .82, DY - .06, 0])); K.cyl(.02, .02, .95, M.steel, g, [.84, .6, .35]); K.box(.64, .02, .03, M.steel, g, [0, DY + .015, .22]).visible = false;
    // bird spikes along the four rim strips
    [-1, 1].forEach(a => [-1, 1].forEach(b => { for (let i = 0; i < 9; i++) K.cone(.006, .07, M.steel, g, [a * (.4 + i * .045), DY + .035, b * .45]); }));
    // charging pads under the skids
    const pads = []; [-1, 1].forEach(s => [-1, 1].forEach(w => pads.push(K.box(.12, .014, .05, M.yellow, g, [w * .19, DY + .016, s * V.skidZ]))));
    const padsOn = on => pads.forEach(p => p.material = on ? M.ledG : M.yellow);
    const cbar = K.chargeBar(g, [.42, DY - .2, .52], [0, 0, 0], .3); const led = K.sphere(.03, M.ledO.clone(), g, [.62, DY - .1, .515]);
    K.screen(.2, .12, g, [-.45, DY - .2, .52], [0, 0, 0], M.ledB.clone());
    // front door (hinged at bottom) + sprung cradle
    const fd = K.group(g, [0, .5, .48]); K.box(.6, .5, .03, M.accent, fd, [0, .25, 0]); K.box(.3, .03, .03, M.dark, fd, [0, .45, .03]);
    const dr = K.group(g); K.box(.46, .02, .36, M.accent, dr, [0, 0, 0]); K.box(.46, .08, .02, M.accent, dr, [0, .04, .17]); K.box(.46, .08, .02, M.accent, dr, [0, .04, -.17]);
    const pole = K.cyl(.02, .02, 1, M.steel, g, [0, 0, -.3]), spring = K.cyl(.035, .035, 1, M.yellow, g, [0, 0, -.3]);
    K.person(g, [-1.5, 0, 1.3], .7);
    const low = DY - .55, up = DY + .04, outY = .5 + .04, clampS = () => {};
    const setDr = (y, z) => { dr.position.set(0, y, z); const L = Math.max(.02, y - .12); pole.scale.y = L; pole.position.y = .12 + L / 2; spring.scale.y = L * .6; spring.position.y = .12 + L * .3; spring.visible = pole.visible = z < .05; };
    const rest = sp => K.dronePose(d, dk, 0, sp);
    return {
      reset() { hatch(0); setDr(low, 0); fd.rotation.x = 0; led.material = M.ledO; padsOn(false); cbar.set(.3); K.toWorld(ctx, spare, [5, -5, 5], 0); spare.visible = false; K.toWorld(ctx, box2, [5, -5, 5], 0); box2.visible = false; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the mailbox roof.', d: 3, f: u => K.approach(d, dk, u, [-5, 5, -3]) },
        { t: 'Contact', c: 'Skids slide down the V-rails onto the charging pads; charging starts.', d: 1.5, f: u => { rest(1 - K.seg(u, 0, .6)); padsOn(u > .6); cbar.set(.3 + .05 * K.seg(u, .6, 1)); } },
        { t: 'Open lid', c: 'The twin rain lid slides apart while the drone keeps charging.', d: 1.4, f: u => { rest(0); padsOn(true); hatch(.2 * K.seg(u, .1, 1)); cbar.set(.35 + .1 * u); } },
        { t: 'Catch', c: 'A sprung cradle rises, catches the box and lowers it softly.', d: 2.6, f: u => { rest(0); padsOn(true); hatch(.2); const y = u < .5 ? K.lerp(low, up, K.seg(u, 0, .35)) : K.lerp(up, low, K.seg(u, .5, 1)); setDr(y, 0); if (u < .45) K.boxHome(d); else K.toWorld(ctx, d.box, [0, y + bo, 0]); cbar.set(.45 + .2 * u); } },
        { t: 'Seal', c: 'The lid closes tight, the resident gets a message and charging continues.', d: 1.6, f: u => { rest(0); padsOn(true); hatch(.2 * (1 - K.seg(u, 0, .6))); setDr(low, 0); K.toWorld(ctx, d.box, [0, low + bo, 0]); led.material = u > .6 ? M.ledG : M.ledO; cbar.set(.65 + .2 * u); } },
        { t: 'Present', c: 'The front door folds down and the drawer slides out to the resident.', d: 2.2, f: u => { rest(0); padsOn(true); fd.rotation.x = 1.55 * K.seg(u, 0, .4); const z = .85 * K.seg(u, .4, 1), y = low + (outY - low) * K.seg(u, .4, 1); setDr(y, z); K.toWorld(ctx, d.box, [0, y + bo, z]); led.material = M.ledG; cbar.set(.85 + .1 * u); } },
        { t: 'Depart', c: 'The resident takes the box; the drone lifts off with a topped-up battery.', d: 3, f: u => { fd.rotation.x = 1.55; setDr(outY, .85); d.box.visible = u < .2; K.toWorld(ctx, d.box, [0, outY + bo, .85]); padsOn(u < .1); led.material = M.ledG; cbar.set(.95); K.depart(d, dk, u, [5, 5, 3]); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
