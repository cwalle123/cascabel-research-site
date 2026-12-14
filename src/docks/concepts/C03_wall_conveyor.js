// C03 – conveyor carries the box through a wall to a shop counter.
DL.add({
  id: 'C03', fam: 'C', name: 'Through-wall conveyor', tag: 'The box is dropped on a belt that runs through a wall flap to the shop counter.',
  func: ['land', 'package', 'shelter'], auto: 5, wild: 3, cost: 36000, turn: 35,
  foot: [4.6, 2.4], h: 2.6, poc: 'A plywood ramp or roller chute from a window sill to a table; the box is slid by hand.',
  pros: ['Shop staff never go outside', 'Simple, robust belt'], cons: ['Needs a shop wall at deck height', 'Wall opening needs a seal'],
  hero: .5, cam: [-1.2, 4.0, 5.6], look: [1.5, .7, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 1.0, g = K.group(world), WX = 1.6;
    [-1, 1].forEach(s => { K.box(2.6, .08, 1.4, K.M.alu, g, [.3, DY - .04 - .0, s * (.2 + .7)]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006 + 0, s * V.skidZ]); K.box(3.6, .05, .02, K.M.accent, g, [1.1, DY + .02, s * .21]); });
    [-1, 1].forEach(s => { K.box(.1, DY - .08, .1, K.M.dark, g, [-.9, (DY - .08) / 2, s * 1.3]); K.box(.1, DY - .08, .1, K.M.dark, g, [1.4, (DY - .08) / 2, s * 1.3]); });
    K.box(3.7, .05, .4, K.M.dark, g, [1.15, DY - .055, 0]);
    // belt slats
    const slats = []; for (let i = 0; i < 32; i++) slats.push(K.box(.06, .02, .38, i % 4 ? K.M.carbon : K.M.accent, g, [0, DY - .02, 0]));
    const belt = x => slats.forEach((s, i) => { const L = 3.84; s.position.x = -.75 + (((i * .12 + x) % L) + L) % L; });
    // scanner arch
    [-1, 1].forEach(s => K.box(.04, .55, .04, K.M.dark, g, [.9, DY + .27, s * .27])); K.box(.06, .05, .6, K.M.dark, g, [.9, DY + .55, 0]);
    const scan = K.box(.01, .012, .5, K.M.ledR.clone(), g, [.9, DY + .1, 0]); scan.visible = false;
    // wall
    const WH = DY + .75;
    K.box(.15, WH, 1.28, K.M.concrete, g, [WX, WH / 2, -.96]); K.box(.15, WH, 1.28, K.M.concrete, g, [WX, WH / 2, .96]);
    K.box(.15, WH - DY - .5, .66, K.M.concrete, g, [WX, DY + .5 + (WH - DY - .5) / 2, 0]); K.box(.15, DY, .66, K.M.concrete, g, [WX, DY / 2, 0]);
    [-1, 1].forEach(s => K.box(.17, .5, .03, K.M.accent, g, [WX, DY + .25, s * .335]));
    const shut = K.box(.03, .48, .64, K.M.accent, g, [WX - .1, DY + .25, 0]);
    // shop interior
    K.box(2.2, .05, 3.2, K.M.concrete, g, [2.75, .0, 0]); K.box(.1, WH, 3.2, K.M.concrete, g, [3.8, WH / 2, 0]);
    K.box(1.2, DY - .08, 1.2, K.M.wood, g, [2.5, (DY - .08) / 2, 0]); K.box(1.2, .05, 1.3, K.M.white, g, [2.5, DY - .055, 0]);
    K.box(.05, .1, .45, K.M.accent, g, [2.9, DY + .02, 0]);
    const scr = K.screen(.4, .24, g, [3.0, DY + .45, -.55], [0, -Math.PI / 2, 0], K.M.ledB.clone());
    const led = K.sphere(.035, K.M.ledO.clone(), g, [3.0, DY + .2, .55]);
    K.person(g, [3.45, 0, 0], -Math.PI / 2);
    const deck = [0, DY, 0], by = DY + .01 + V.box.h / 2;
    const pose = sp => K.dronePose(d, deck, 0, sp);
    const place = x => K.toWorld(ctx, d.box, [x, by, 0]);
    const bx = u => 2.75 * K.seg(u, 0, 1);
    return {
      reset() { shut.position.y = DY + .25; belt(0); scan.visible = false; led.material = K.M.ledO; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands beside the belt.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Land', c: 'Props stop; the belt waits between the skids.', d: 1.2, f: u => pose(1 - K.seg(u, 0, .8)) },
        { t: 'Release', c: 'The drone lets go and the box drops onto the belt.', d: 1.3, f: u => { pose(0); K.toWorld(ctx, d.box, [0, K.lerp(DY + V.box.y, by, K.seg(u, .2, .6)), 0]); } },
        { t: 'Convey', c: 'The belt scans the box and carries it through the wall flap.', d: 3.6, f: u => { pose(0); const x = bx(u); belt(x); place(x); shut.position.y = DY + .25 + .5 * K.seg(u, .25, .45) * (1 - K.seg(u, .8, 1)); scan.visible = x > .6 && x < 1.2; } },
        { t: 'Deliver', c: 'The flap closes and the counter screen calls the staff.', d: 1.6, f: u => { pose(0); belt(2.75); place(2.75); shut.position.y = DY + .25; led.material = u > .3 ? K.M.ledG : K.M.ledO; } },
        { t: 'Depart', c: 'The drone spins up and leaves.', d: 3, f: u => { belt(2.75); place(2.75); led.material = K.M.ledG; K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
