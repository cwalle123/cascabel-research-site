// C05 – rooftop winch: the dock lowers the box down the facade to a ground-floor door.
DL.add({
  id: 'C05', fam: 'C', name: 'Rooftop winch lowering', tag: 'The drone stays on the roof; a guided tray winches the box down the facade to a ground-floor hatch.',
  func: ['land', 'package', 'shelter', 'multi'], auto: 5, wild: 4, cost: 42000, turn: 45,
  foot: [2.4, 2.0], h: 3.6, poc: 'A hand winch and a bucket on a rope down a balcony; the box is lifted out by hand at the bottom.',
  pros: ['Drone never flies near people', 'Works on existing buildings'], cons: ['Wind can swing the tray', 'Needs a facade door and rails'],
  hero: .5, cam: [4.2, 3.6, 7.2], look: [-.2, 1.6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, R = 3.4, FX = -.6, CX = .55, g = K.group(world);
    // building cut-away: floor, roof, back wall, one side wall, facade with ground door
    K.box(3.2, .1, 4, K.M.concrete, g, [FX - 1.6, .0, 0]); K.box(3.2, .12, 4, K.M.concrete, g, [FX - 1.6, R - .06, 0]); K.box(.12, R, 4, K.M.concrete, g, [FX - 3.2, R / 2, 0]); K.box(3.2, R, .12, K.M.concrete, g, [FX - 1.6, R / 2, -2]);
    const dy0 = .85, dy1 = 1.4;
    K.box(.12, R, 1.65, K.M.concrete, g, [FX, R / 2, -1.175]); K.box(.12, R, 1.65, K.M.concrete, g, [FX, R / 2, 1.175]);
    K.box(.12, R - dy1, .7, K.M.concrete, g, [FX, dy1 + (R - dy1) / 2, 0]); K.box(.12, dy0, .7, K.M.concrete, g, [FX, dy0 / 2, 0]);
    // cantilever deck with hole at x=CX
    const t = .08, Lx = 2.0, Lz = 1.8, hx = .26, hz = .2;
    [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, K.M.alu, g, [CX, R - t / 2, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.alu, g, [CX + s * (hx + (Lx / 2 - hx) / 2), R - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [CX, R + .006, s * V.skidZ]); K.rod([FX, R - 1.1, s * .8], [CX + .5, R - t, s * .8], .03, K.M.dark, g); K.rod([CX + s * .2, R - .02, 0], [CX + s * .2, R - .02, 0], .01, K.M.dark, g); });
    // winch drum under the deck
    const drumG = K.group(g, [CX, R - .3, .6]); K.cyl(.1, .1, .6, K.M.accent, drumG, [0, 0, 0], [0, 0, Math.PI / 2]); K.box(.04, .04, .2, K.M.white, drumG, [0, .1, 0]); K.box(.5, .06, .06, K.M.dark, g, [CX, R - .38, .6]);
    // guide rails and tray
    const trayTop = R - .5, trayLow = dy0 - .02;
    [-1, 1].forEach(s => K.rod([CX, .1, s * .42], [CX, R - .08, s * .42], .018, K.M.steel, g));
    const tray = K.group(g, [CX, trayTop, 0]); K.box(.46, .02, .36, K.M.accent, tray, [0, 0, 0]);
    [-1, 1].forEach(s => { K.box(.46, .08, .02, K.M.accent, tray, [0, .04, s * .17]); K.box(.06, .06, .1, K.M.dark, tray, [0, .0, s * .39]); });
    const cab = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = K.cyl(.006, .006, 1, K.M.dark, g, [0, 0, 0]); cab.push([c, sx * .3, sz * .28]); K.box(.08, .01, .1, K.M.dark, tray, [sx * .27, 0, sz * .24]); }));
    const setTray = y => { tray.position.y = y; cab.forEach(([c, dx, dz]) => { const top = R - .12, L = top - y; c.scale.y = L; c.position.set(CX + dx, y + L / 2, dz); }); drumG.rotation.x = -(R - y) * 3; };
    const push = K.box(.02, .18, .26, K.M.accent, tray, [.22, .11, 0]);
    // ground door, bridge, bay
    const door = K.box(.03, .55, .68, K.M.accent, g, [FX + .09, dy0 + .27, 0]);
    const bridge = K.box(.9, .03, .46, K.M.steel, g, [FX - .45, dy0 - .015, 0]);
    K.box(1.2, .85, 1.2, K.M.white, g, [FX - 1.3, .425, 0]); K.box(1.2, .04, 1.3, K.M.wood, g, [FX - 1.3, dy0 - .0, 0]);
    const scr = K.screen(.4, .24, g, [FX - 1.6, dy0 + .6, -1.0], [0, 0, 0], K.M.ledB.clone());
    const led = K.sphere(.04, K.M.ledO.clone(), g, [FX + .08, dy1 + .1, .45]);
    const deck = [CX, R, 0], dL = K.box(.26, .02, .2, K.M.steel, g, [CX, R - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [CX, R - .1, .1]);
    const hatch = o => { dL.position.z = -.1 - o; dR.position.z = .1 + o; };
    const rest = sp => K.dronePose(d, deck, 0, sp), bo = .01 + .125;
    const brg = k => { bridge.position.x = FX - 1.0 + 1.0 * k; };
    return {
      reset() { hatch(0); setTray(trayTop); push.position.x = .22; door.position.y = dy0 + .27; brg(0); led.material = K.M.ledO; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the roof deck.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the hatch slides open.', d: 1.4, f: u => { rest(1 - K.seg(u, 0, .4)); hatch(.2 * K.seg(u, .4, 1)); } },
        { t: 'Release', c: 'The box is released into the guided tray below.', d: 1.6, f: u => { rest(0); hatch(.2); K.toWorld(ctx, d.box, [CX, K.lerp(R + V.box.y, trayTop + bo, K.seg(u, 0, 1)), 0]); } },
        { t: 'Lower', c: 'The winch pays out and the tray rides the rails down.', d: 3.6, f: u => { rest(0); hatch(.2 * (1 - K.seg(u, 0, .1))); const y = K.lerp(trayTop, trayLow, K.seg(u, .05, 1)); setTray(y); K.toWorld(ctx, d.box, [CX, y + bo, 0]); } },
        { t: 'Transfer', c: 'The door opens, a bridge extends and the tray pushes the box in.', d: 2.6, f: u => { rest(0); setTray(trayLow); door.position.y = dy0 + .27 + .55 * K.seg(u, 0, .2); brg(K.seg(u, .15, .4)); const p = K.seg(u, .4, .9); push.position.x = .22 - 1.5 * p; K.toWorld(ctx, d.box, [CX - 1.5 * p, trayLow + bo, 0]); } },
        { t: 'Secure', c: 'The bridge retracts, the door closes and the light turns green.', d: 1.4, f: u => { rest(0); setTray(trayLow); K.toWorld(ctx, d.box, [CX - 1.5, trayLow + bo, 0]); push.position.x = .22 - 1.5 * (1 - K.seg(u, 0, .5)); brg(1 - K.seg(u, .3, .6)); door.position.y = dy0 + .27 + .55 * (1 - K.seg(u, .6, 1)); led.material = u > .5 ? K.M.ledG : K.M.ledO; } },
        { t: 'Depart', c: 'Tray winds back up and the drone leaves.', d: 3, f: u => { hatch(0); setTray(K.lerp(trayLow, trayTop, K.seg(u, 0, .6))); brg(0); push.position.x = .22; led.material = K.M.ledG; K.toWorld(ctx, d.box, [FX - 1.3, dy0 + bo + .02, 0]); K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
