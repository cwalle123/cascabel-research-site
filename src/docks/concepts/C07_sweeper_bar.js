// C07 – sweeper bar pushes the box into side lockers.
DL.add({
  id: 'C07', fam: 'C', name: 'Sweeper bar & side lockers', tag: 'A bar sweeps the dropped box along a lane and a paddle pushes it into the chosen side locker.',
  func: ['land', 'package', 'multi'], auto: 5, wild: 3, cost: 32000, turn: 40,
  foot: [4.6, 2.6], h: 1.6, poc: 'Flat plywood deck, a wooden push-stick and two open crates at the side; you sweep the box by hand.',
  pros: ['No lifting, only sliding', 'Lockers can be added along the lane'], cons: ['Long footprint', 'Box scuffs on the lane'],
  hero: .55, cam: [1.4, 4.8, 4.6], look: [1.4, .7, .2],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = .9, g = K.group(world);
    // deck and lane
    K.box(5.0, .1, 1.0, K.M.alu, g, [1.2, DY - .05, 0]); [-1, 1].forEach(s => { K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); K.box(4.6, .05, .03, K.M.accent, g, [1.4, DY + .025, s * .38]); });
    K.box(5.0, DY - .1, .9, K.M.dark, g, [1.2, (DY - .1) / 2, 0]);
    // sweeper rail slot + bar
    K.box(3.2, .012, .06, K.M.carbon, g, [1.0, DY + .002, 0]);
    const bar = K.group(g, [-.3, DY, 0]); K.box(.05, .0, .0, K.M.accent, bar); const barM = K.box(.04, .22, .3, K.M.accent, bar, [0, .0, 0]); barM.position.y = -.2;
    K.box(.1, .12, .1, K.M.dark, bar, [-.04, -.2, 0]); const led = K.sphere(.02, K.M.ledO, bar, [0, -.07, 0]);
    // lockers: 3 stations each side at x = 1.0, 1.8, 2.6; target = x 1.8, +z side
    const lock = [];
    [1.0, 1.8, 2.6].forEach(x => [-1, 1].forEach(sz => {
      const tgt = x === 1.8 && sz === 1;
      K.box(.64, .04, .6, K.M.steel, g, [x, DY - .02, sz * .75]); K.box(.64, .3, .02, K.M.white, g, [x, DY + .15, sz * 1.05]);
      [-1, 1].forEach(sx => K.box(.02, .3, .6, K.M.white, g, [x + sx * .32, DY + .15, sz * .75])); K.box(.66, .02, .62, K.M.glass, g, [x, DY + .31, sz * .75]);
      const door = K.group(g, [x - .3, DY + .15, sz * .48]); K.box(.6, .28, .02, tgt ? K.M.glass : K.M.dark, door, [.3, 0, 0]);
      const l = K.sphere(.025, K.M.ledO.clone(), g, [x + .25, DY + .27, sz * .485]); lock.push({ door, l, tgt, sz, x });
    }));
    const T = lock.find(l => l.tgt);
    // paddle at x=1.8 on -z side
    const pad = K.box(.3, .2, .03, K.M.accent, g, [1.8, DY + .12, -.55]);
    const scr = K.screen(.4, .24, g, [3.2, DY + .35, .0], [0, -Math.PI / 2, 0], K.M.ledB.clone());
    K.person(g, [3.3, 0, 1.5], Math.PI);
    const deck = [0, DY, 0], by = DY + .125, rest = sp => K.dronePose(d, deck, 0, sp);
    const setBar = (x, up) => { bar.position.x = x; barM.position.y = -.2 + .22 * up; bar.children[2].position.y = -.2 + .22 * up; };
    const place = (x, z) => K.toWorld(ctx, d.box, [x, by, z || 0]);
    return {
      reset() { setBar(-.3, 0); pad.position.z = -.55; lock.forEach(l => { l.door.rotation.y = 0; l.l.material = K.M.ledO; }); },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the rails.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Release', c: 'Props stop; the drone lets the box drop onto the deck.', d: 1.6, f: u => { rest(1 - K.seg(u, 0, .5)); K.toWorld(ctx, d.box, [0, K.lerp(DY + V.box.y, by, K.seg(u, .5, .9)), 0]); } },
        { t: 'Sweep', c: 'The sweeper bar rises behind the box and pushes it along the lane.', d: 3, f: u => { rest(0); const up = K.seg(u, 0, .15), x = .5 * 0 + K.lerp(-.3, 1.8 - .22, K.seg(u, .15, 1)); setBar(x, up); place(Math.max(0, x + .22)); } },
        { t: 'Side push', c: 'A paddle shoves the box sideways into the free locker.', d: 2, f: u => { rest(0); setBar(1.58, 1); const p = K.seg(u, .1, .9); pad.position.z = -.55 + .85 * p; place(1.8, 0 + .78 * p); T.door.rotation.y = 0; } },
        { t: 'Lock', c: 'Bar and paddle retract; the locker door locks and lights green.', d: 2, f: u => { rest(0); const r = K.seg(u, 0, .6); setBar(1.58 - 1.9 * r, 1 - K.seg(u, .5, .8)); pad.position.z = .3 - .85 * r; place(1.8, .78); T.l.material = u > .6 ? K.M.ledG : K.M.ledO; } },
        { t: 'Depart', c: 'The customer opens the locker as the drone leaves.', d: 3, f: u => { setBar(-.3, 0); pad.position.z = -.55; T.l.material = K.M.ledG; T.door.rotation.y = 1.3 * K.seg(u, .1, .5); d.box.visible = u < .6; place(1.8, .78 + .25 * K.seg(u, .4, .6)); K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
