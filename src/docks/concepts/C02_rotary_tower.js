// C02 – rotary locker tower (turret) with pickup windows.
DL.add({
  id: 'C02', fam: 'C', name: 'Rotary locker tower', tag: 'The box drops into a rotating drum of cells; the drum turns a cell to the pickup window.',
  func: ['land', 'package', 'shelter', 'weather'], auto: 5, wild: 5, cost: 118000, turn: 45,
  foot: [2.6, 2.6], h: 2.7, poc: 'A hand-turned lazy-susan shelf of 6 plywood cells under a deck hole; pull the box out of the window by hand.',
  pros: ['Many parcels in a tiny footprint', 'Window can face any street'], cons: ['Heavy rotating drum', 'Costly bearings and motor'],
  hero: .55, cam: [5.8, 4.4, 6.4], look: [0, 1.3, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 2.6, g = K.group(world), lv = 1.0;
    const t = .08, Lx = 2.4, hx = .26, hz = .2;
    [-1, 1].forEach(s => { K.box(Lx, t, Lx / 2 - hz, K.M.alu, g, [0, DY - t / 2, s * (hz + (Lx / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.alu, g, [s * (hx + (Lx / 2 - hx) / 2), DY - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); });
    K.cyl(1.4, 1.4, .1, K.M.dark, g, [0, .05, 0], null, 48);
    K.cyl(1.3, 1.3, DY - .3, K.M.glass, g, [0, (DY - .3) / 2 + .1, 0], null, 48);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; K.cyl(.035, .035, DY - .1, K.M.dark, g, [Math.cos(a) * 1.3, (DY - .1) / 2, Math.sin(a) * 1.3]); }
    K.cyl(1.36, 1.36, .2, K.M.dark, g, [0, DY - .18, 0], null, 48);
    // turret drum
    const turret = K.group(g, [0, lv, 0]);
    const ringP = y => [[.55, y], [1.12, y], [1.12, y + .03], [.55, y + .03], [.55, y]];
    K.lathe(ringP(0), K.M.steel, turret); K.lathe(ringP(.43), K.M.steel, turret);
    K.lathe([[1.12, 0], [1.12, .46], [1.1, .46], [1.1, 0]], K.M.accent, turret);
    const leds = [];
    for (let i = 0; i < 8; i++) {
      const p = K.group(turret, [0, 0, 0], [0, i * Math.PI / 4 + Math.PI / 8, 0]);
      K.box(.58, .43, .02, K.M.white, p, [.835, .215, 0]);
      const c = K.group(turret, [0, 0, 0], [0, i * Math.PI / 4, 0]);
      leds.push(K.sphere(.03, K.M.ledO.clone(), c, [1.06, .3, 0]));
    }
    // window with sliding door + screen + customer
    const wy = lv + .22;
    K.box(.7, .05, .05, K.M.accent, g, [0, wy + .27, 1.33]); K.box(.7, .05, .05, K.M.accent, g, [0, wy - .27, 1.33]);
    [-1, 1].forEach(s => K.box(.05, .54, .05, K.M.accent, g, [s * .35, wy, 1.33]));
    const win = K.box(.64, .5, .02, K.M.white, g, [0, wy, 1.355]);
    const scr = K.screen(.34, .2, g, [.85, wy + .55, 1.34], [0, .5, 0]);
    K.person(g, [0, 0, 2.5], Math.PI);
    // lift in core
    [-1, 1].forEach(s => K.rod([0, .1, s * .3], [0, DY - .1, s * .3], .012, K.M.steel, g));
    const lift = K.group(g, [0, DY - .2, 0]);
    K.box(.46, .02, .36, K.M.accent, lift, [0, 0, 0]);
    [-1, 1].forEach(s => K.box(.06, .03, .14, K.M.accent, lift, [0, 0, s * .24]));
    const push = K.box(.02, .2, .28, K.M.accent, lift, [-.22, .11, 0]);
    const dL = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, .1]);
    const deck = [0, DY, 0], bOff = .01 + .125, liftLow = lv + .02;
    const inT = x => { turret.add(d.box); d.box.position.set(x, .155, 0); d.box.rotation.set(0, 0, 0); d.box.visible = true; };
    const hatch = o => { dL.position.z = -.1 - o; dR.position.z = .1 + o; };
    const rest = () => K.dronePose(d, deck, 0, 0);
    return {
      reset() { hatch(0); lift.position.y = DY - .2; push.position.x = -.22; turret.rotation.y = 0; win.position.y = wy; leds.forEach(l => l.material = K.M.ledO); },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the rails.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the deck hatch slides open.', d: 1.5, f: u => { K.dronePose(d, deck, 0, 1 - K.seg(u, 0, .4)); hatch(.2 * K.seg(u, .4, 1)); } },
        { t: 'Release', c: 'The lift rises and the box is released onto it.', d: 1.2, f: u => { rest(); hatch(.2); const y = DY - .2 + .22 * K.seg(u, 0, .6); lift.position.y = y; K.toWorld(ctx, d.box, [0, Math.max(y + bOff + .01, DY + V.box.y - .05 * K.seg(u, .5, 1)), 0]); } },
        { t: 'Lower', c: 'The lift carries the box down into the drum.', d: 2.2, f: u => { rest(); hatch(.2); const y = K.lerp(DY + .02, liftLow, K.seg(u, 0, 1)); lift.position.y = y; K.toWorld(ctx, d.box, [0, y + bOff, 0]); } },
        { t: 'Push into cell', c: 'A pusher slides the box into an empty cell.', d: 1.6, f: u => { rest(); hatch(.2); lift.position.y = liftLow; const s = K.seg(u, 0, .7), r = K.seg(u, .7, 1); push.position.x = -.22 + .85 * s - .85 * r; inT(.85 * s); } },
        { t: 'Rotate', c: 'The drum turns the cell to the pickup window.', d: 2.4, f: u => { rest(); push.position.x = -.22; const c = K.seg(u, 0, .4); lift.position.y = K.lerp(liftLow, DY - .2, c); hatch(.2 * (1 - K.seg(u, .5, 1))); turret.rotation.y = -Math.PI / 2 * K.seg(u, .1, 1); inT(.85); leds[0].material = u > .9 ? K.M.ledG : K.M.ledO; } },
        { t: 'Present', c: 'The window opens and the box slides out to the customer.', d: 2, f: u => { rest(); hatch(0); lift.position.y = DY - .2; turret.rotation.y = -Math.PI / 2; leds[0].material = K.M.ledG; win.position.y = wy + .5 * K.seg(u, 0, .35); K.toWorld(ctx, d.box, [0, lv + .155, .85 + .7 * K.seg(u, .35, 1)], Math.PI / 2); } },
        { t: 'Depart', c: 'The customer takes the box; the drone leaves.', d: 3, f: u => { hatch(0); lift.position.y = DY - .2; turret.rotation.y = -Math.PI / 2; win.position.y = wy + .5 * (1 - K.seg(u, .5, .8)); d.box.visible = false; K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
