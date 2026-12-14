// C08 – vertical parcel elevator into the building.
DL.add({
  id: 'C08', fam: 'C', name: 'Parcel elevator shaft', tag: 'The box drops into a glass lift car that rides down the building to a mailroom counter.',
  func: ['land', 'package', 'shelter', 'weather'], auto: 5, wild: 4, cost: 95000, turn: 50,
  foot: [2.4, 2.0], h: 5.0, poc: 'A rope-and-pulley dumbwaiter in a stairwell with a hatch in the roof; hoisted by hand.',
  pros: ['Parcels arrive straight where staff work', 'Fully inside, no weather exposure'], cons: ['Needs a free shaft through every floor', 'Building works and fire-code approval'],
  hero: .5, cam: [5.0, 4.4, 8.4], look: [-.2, 2.2, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, R = 4.4, g = K.group(world), SH = .9;
    // building cut-away: 3 floor slabs, glass side wall, back wall
    const floors = [0, 1.45, 2.9];
    floors.forEach(y => K.box(3.6, .1, 3.2, K.M.concrete, g, [-.4, y, 0]));
    K.box(3.6, .12, 3.2, K.M.concrete, g, [-.4, R - .06, 0]); K.box(.1, R, 3.2, K.M.glass, g, [-2.2, R / 2, 0]); K.box(3.6, R, .1, K.M.concrete, g, [-.4, R / 2, -1.6]);
    // roof deck around the shaft hole
    const t = .08, Lx = 2.4, Lz = 1.8, hx = .26, hz = .2, deck = [0, R, 0];
    [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, K.M.alu, g, [0, R - t / 2 + .12, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.alu, g, [s * (hx + (Lx / 2 - hx) / 2), R - t / 2 + .12, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, R + .126, s * V.skidZ]); });
    deck[1] = R + .12;
    const DY = deck[1];
    // shaft: glass tube with four steel posts and rails
    K.box(.62, R, .02, K.M.glass, g, [0, R / 2, .3]); K.box(.62, R, .02, K.M.glass, g, [0, R / 2, -.3]); K.box(.02, R, .6, K.M.glass, g, [.31, R / 2, 0]); K.box(.02, R, .6, K.M.glass, g, [-.31, R / 2, 0]);
    [-1, 1].forEach(a => [-1, 1].forEach(b => K.box(.04, R, .04, K.M.steel, g, [a * .32, R / 2, b * .32])));
    // car
    const car = K.group(g, [0, DY - .35, 0]); K.box(.56, .03, .5, K.M.accent, car, [0, 0, 0]); K.box(.56, .03, .5, K.M.accent, car, [0, .5, 0]);
    [-1, 1].forEach(a => [-1, 1].forEach(b => K.box(.03, .5, .03, K.M.accent, car, [a * .27, .25, b * .24])));
    const push = K.box(.4, .22, .02, K.M.accent, car, [0, .13, -.22]); const cdoor = K.box(.5, .44, .02, K.M.glass, car, [0, .25, .245]);
    const cable = K.cyl(.01, .01, 1, K.M.dark, g, [0, 0, 0]);
    // mailroom on floor 1: counter, screen, pickup door in shaft front
    const FY = floors[1] + .05, carLow = FY + .75;
    const gate = K.box(.5, .5, .02, K.M.accent, g, [0, carLow + .26, .33]);
    K.box(1.2, .7, .9, K.M.white, g, [0, FY + .35 - .0, 1.1]); K.box(1.3, .05, 1.0, K.M.wood, g, [0, FY + .72, 1.1]); const scr = K.screen(.4, .24, g, [.9, FY + 1.0, 1.4], [0, -.4, 0], K.M.ledB.clone()); const led = K.sphere(.04, K.M.ledO.clone(), g, [-.5, FY + .78, 1.3]);
    K.person(g, [-1.0, FY, 1.9], Math.PI); K.person(g, [1.3, 0, 2.5], Math.PI);
    const dL = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, .1]);
    const hatch = o => { dL.position.z = -.1 - o; dR.position.z = .1 + o; }, rest = sp => K.dronePose(d, deck, 0, sp);
    const carTop = DY - .4, cy = y => { car.position.y = y; const L = Math.max(.01, R + .4 - (y + .55)); cable.scale.y = L; cable.position.y = y + .55 + L / 2; }, bo = .015 + .125;
    return {
      reset() { hatch(0); cy(carTop); push.position.z = -.22; gate.position.y = carLow + .26; cdoor.position.y = .25; led.material = K.M.ledO; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the roof deck.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the roof hatch slides open.', d: 1.3, f: u => { rest(1 - K.seg(u, 0, .4)); hatch(.2 * K.seg(u, .4, 1)); } },
        { t: 'Release', c: 'The box drops gently into the waiting lift car.', d: 1.5, f: u => { rest(0); hatch(.2); K.toWorld(ctx, d.box, [0, K.lerp(DY + V.box.y, carTop + bo, K.seg(u, 0, 1)), 0]); } },
        { t: 'Descend', c: 'The hatch closes and the car rides down the shaft.', d: 3.6, f: u => { rest(0); hatch(.2 * (1 - K.seg(u, 0, .12))); const y = K.lerp(carTop, carLow, K.seg(u, .1, 1)); cy(y); K.toWorld(ctx, d.box, [0, y + bo, 0]); } },
        { t: 'Unload', c: 'The mailroom gate opens and a pusher moves the box to the counter.', d: 2.4, f: u => { rest(0); hatch(0); cy(carLow); gate.position.y = carLow + .26 + .5 * K.seg(u, 0, .2); cdoor.position.y = .25 + .5 * K.seg(u, 0, .2); const p = K.seg(u, .2, .9); push.position.z = -.22 + .95 * p; K.toWorld(ctx, d.box, [0, carLow + bo, .0 + .95 * p]); led.material = u > .9 ? K.M.ledG : K.M.ledO; } },
        { t: 'Reset', c: 'The car goes back up and the drone leaves.', d: 3, f: u => { hatch(0); push.position.z = -.22; gate.position.y = carLow + .26; cdoor.position.y = .25; cy(K.lerp(carLow, carTop, K.seg(u, 0, .6))); led.material = K.M.ledG; K.toWorld(ctx, d.box, [0, carLow + bo, .95]); K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
