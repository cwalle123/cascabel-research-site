// C10 – customer smart mailbox at a home: compact drop-in with motorised lid.
DL.add({
  id: 'C10', fam: 'C', name: 'Home smart mailbox', tag: 'A compact garden mailbox: motor lid, soft catch, and a drawer that slides out to the resident.',
  func: ['land', 'package', 'shelter', 'weather'], auto: 5, wild: 2, cost: 9500, turn: 30,
  foot: [1.6, 1.1], h: 1.2, poc: 'A wooden post box with a hinged top and a plywood shelf; the lid is lifted by hand and the box set in.',
  pros: ['Cheapest, fits any garden', 'Resident collects any time, dry and locked'], cons: ['Holds one parcel at a time', 'Needs a clear sky above'],
  hero: .5, cam: [2.8, 2.0, 3.8], look: [0, .75, -.2],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 1.15, g = K.group(world), deck = [0, DY, 0];
    K.ground(g, 'grass', 14);
    // house behind + path
    K.box(3.4, 2.0, 1.8, K.M.white, g, [-.6, 1.0, -3.2]); const roof = K.box(3.6, .1, 2.1, K.M.red, g, [-.6, 2.15, -3.2]); roof.rotation.z = 0; K.box(.5, 1.0, .05, K.M.wood, g, [.4, .5, -2.28]); K.box(.5, .5, .02, K.M.glass, g, [-1.3, 1.1, -2.28]);
    K.box(.6, .02, 2.2, K.M.concrete, g, [.4, .01, -1.1]);
    // cabinet: wood body, glass sides so the mechanism shows
    const t = .08, Lx = 1.6, Lz = 1.0, hx = .26, hz = .2;
    [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, K.M.wood, g, [0, DY - t / 2, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.wood, g, [s * (hx + (Lx / 2 - hx) / 2), DY - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); });
    K.box(1.5, DY - .1, .04, K.M.wood, g, [0, (DY - .1) / 2 + .1, -.48]); [-1, 1].forEach(s => { K.box(.04, DY - .1, .9, K.M.glass, g, [s * .74, (DY - .1) / 2 + .1, 0]); K.box(.06, DY, .06, K.M.wood, g, [s * .75, DY / 2, .47]); K.box(.06, DY, .06, K.M.wood, g, [s * .75, DY / 2, -.47]); });
    K.box(1.6, .1, 1.0, K.M.dark, g, [0, .05, 0]); K.box(1.5, .35, .04, K.M.wood, g, [0, .27, .48]);
    K.box(1.5, .1, .04, K.M.wood, g, [0, DY - .1, .48]);
    const scr = K.screen(.34, .2, g, [.45, DY - .2 - .0, .52], [0, 0, 0], K.M.ledB.clone()); const led = K.sphere(.03, K.M.ledO.clone(), g, [.62, DY - .1, .515]);
    // front door hinged at bottom (folds down)
    const fd = K.group(g, [0, .5, .48]); K.box(.6, .5, .03, K.M.accent, fd, [0, .25, 0]); K.box(.3, .03, .03, K.M.dark, fd, [0, .45, .03]);
    // lid
    const lid = K.box(.58, .02, .46, K.M.accent, g, [0, DY - .1, 0]);
    // drawer / catcher
    const dr = K.group(g, [0, 0, 0]); K.box(.46, .02, .36, K.M.accent, dr, [0, 0, 0]); K.box(.46, .08, .02, K.M.accent, dr, [0, .04, .17]); K.box(.46, .08, .02, K.M.accent, dr, [0, .04, -.17]);
    const pole = K.cyl(.02, .02, 1, K.M.steel, g, [0, 0, -.3]); const spring = K.cyl(.035, .035, 1, K.M.yellow, g, [0, 0, -.3]);
    K.person(g, [1.6, 0, 1.4], Math.PI);
    const low = DY - .55, up = DY + .04, outY = .5 + .04, bo = .135;
    const setDr = (y, z) => { dr.position.set(0, y, z); const L = Math.max(.02, y - .12); pole.scale.y = L; pole.position.y = .12 + L / 2; spring.scale.y = L * .6; spring.position.y = .12 + L * .3; spring.visible = pole.visible = z < .05; };
    const lidO = o => { lid.position.x = o * .56; }, rest = sp => K.dronePose(d, deck, 0, sp);
    return {
      reset() { lidO(0); setDr(low, 0); fd.rotation.x = 0; led.material = K.M.ledO; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the mailbox roof.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open lid', c: 'Props stop and the motor lid slides open.', d: 1.4, f: u => { rest(1 - K.seg(u, 0, .4)); lidO(K.seg(u, .4, 1)); } },
        { t: 'Catch', c: 'A sprung cradle rises, catches the box and lowers it softly.', d: 2.6, f: u => { rest(0); lidO(1); const y = u < .5 ? K.lerp(low, up, K.seg(u, 0, .35)) : K.lerp(up, low, K.seg(u, .5, 1)); setDr(y, 0); if (u < .45) K.boxHome(d); else K.toWorld(ctx, d.box, [0, y + bo, 0]); } },
        { t: 'Lock', c: 'The lid closes and the resident gets a message.', d: 1.6, f: u => { rest(0); lidO(1 - K.seg(u, 0, .6)); setDr(low, 0); K.toWorld(ctx, d.box, [0, low + bo, 0]); led.material = u > .6 ? K.M.ledG : K.M.ledO; } },
        { t: 'Present', c: 'The front door folds down and the drawer slides out.', d: 2.2, f: u => { rest(0); lidO(0); fd.rotation.x = 1.55 * K.seg(u, 0, .4); const z = .85 * K.seg(u, .4, 1), y = low + (outY - low) * K.seg(u, .4, 1); setDr(y, z); K.toWorld(ctx, d.box, [0, y + bo, z]); led.material = K.M.ledG; } },
        { t: 'Depart', c: 'The resident takes the box; the drone lifts off and leaves.', d: 3, f: u => { fd.rotation.x = 1.55; lidO(0); setDr(outY, .85); d.box.visible = u < .2; K.toWorld(ctx, d.box, [0, outY + bo, .85]); K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
