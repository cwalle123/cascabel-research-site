// C09 – gantry picker files boxes into a cubby rack.
DL.add({
  id: 'C09', fam: 'C', name: 'Gantry picker & cubby rack', tag: 'A picker head catches the box under the deck and files it into one of 20 cubbies.',
  func: ['land', 'package', 'multi', 'shelter'], auto: 5, wild: 5, cost: 140000, turn: 55,
  foot: [3.0, 2.4], h: 3.0, poc: 'A 3x2 plywood cubby shelf and a step ladder; the box is lowered by hand through a table hole and placed in a cubby.',
  pros: ['Stores many parcels in any order', 'Same machine can later feed other docks'], cons: ['Highest cost and complexity', 'Large rack footprint'],
  hero: .55, cam: [3.4, 3.8, 6.2], look: [0, 1.4, -.4],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 2.7, g = K.group(world), RZ = -1.02;
    const t = .08, Lx = 3.0, Lz = 2.2, hx = .26, hz = .2, deck = [0, DY, 0];
    [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, K.M.alu, g, [0, DY - t / 2, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.alu, g, [s * (hx + (Lx / 2 - hx) / 2), DY - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); });
    // rack: 5 columns x 4 rows
    K.box(2.8, 2.2, .02, K.M.dark, g, [0, 1.3, -1.28]);
    for (let r = 0; r <= 4; r++) K.box(2.8, .02, .56, K.M.steel, g, [0, .3 + r * .5, -1.02]);
    for (let c = -3; c <= 2; c++) K.box(.02, 2.0, .56, K.M.steel, g, [(c + .5) * .56 * 1 - .0 + 0, 1.3, -1.02]);
    const fills = [[-2, 0], [-1, 0], [1, 0], [-2, 1], [0, 1], [-1, 2], [2, 2], [0, 3], [-2, 3], [1, 3], [-1, 1]];
    fills.forEach(([c, r], i) => K.parcel(g, [c * .56 + .0, .31 + r * .5 + .125, -1.02], i % 3 ? K.M.cardboard : K.M.white).rotation.y = 0);
    const tc = 2, tr = 1, tx = tc * .56 - .0;
    const led = K.sphere(.035, K.M.ledO.clone(), g, [tx + .2, .3 + tr * .5 + .42, -.78]);
    const scr = K.screen(.5, .3, g, [-1.9, 1.5, -.9], [0, Math.PI / 2, 0], K.M.ledB.clone());
    // gantry: masts, beam, carriage, arm
    [-1, 1].forEach(s => { K.box(.08, DY - .15, .08, K.M.dark, g, [s * 1.62, (DY - .15) / 2, .45]); K.box(.1, DY - .08, .1, K.M.dark, g, [s * 1.4, (DY - .08) / 2, .95]); K.box(.1, DY - .08, .1, K.M.dark, g, [s * 1.4, (DY - .08) / 2, -.95]); });
    const beam = K.box(3.3, .07, .07, K.M.steel, g, [0, 0, .45]);
    const car = K.box(.3, .16, .12, K.M.accent, g, [0, 0, .45]);
    const arm = K.box(.1, .06, .3, K.M.dark, g, [0, 0, .3]);
    const base = K.box(.46, .02, .36, K.M.accent, g, [0, 0, 0]);
    const ext = K.group(g, [0, 0, 0]); K.box(.44, .02, .34, K.M.yellow, ext, [0, .004, 0]); K.box(.44, .012, .012, K.M.carbon, ext, [0, .016, .17]);
    const dL = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, .1]);
    const hatch = o => { dL.position.z = -.1 - o; dR.position.z = .1 + o; }, rest = sp => K.dronePose(d, deck, 0, sp);
    const low = DY - .41, up = DY + .04, rowY = .806 + tr * .5 - .0 + 0;
    let hx_ = 0, hy_ = low, he_ = 0;
    const head = (x, y, e) => { hx_ = x; hy_ = y; he_ = e; base.position.set(x, y, 0); ext.position.set(x, y, -e); beam.position.y = y - .2; car.position.set(x, y - .2, .45); arm.position.set(x, y - .2, .27); };
    const bx = () => K.toWorld(ctx, d.box, [hx_, hy_ + .135, -he_]);
    return {
      reset() { hatch(0); head(0, low, 0); led.material = K.M.ledO; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the rails.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the deck hatch slides open.', d: 1.3, f: u => { rest(1 - K.seg(u, 0, .4)); hatch(.2 * K.seg(u, .4, 1)); } },
        { t: 'Catch', c: 'The picker head rises, catches the box and lowers it.', d: 2.4, f: u => { rest(0); hatch(.2); const y = u < .5 ? K.lerp(low, up, K.seg(u, 0, .35)) : K.lerp(up, low, K.seg(u, .5, 1)); head(0, y, 0); if (u < .45) K.boxHome(d); else bx(); } },
        { t: 'Travel', c: 'The head glides along the gantry to the target cubby.', d: 3, f: u => { rest(0); hatch(.2 * (1 - K.seg(u, 0, .2))); head(K.lerp(0, tx, K.seg(u, 0, 1)), K.lerp(low, rowY, K.seg(u, 0, 1)), 0); bx(); } },
        { t: 'File', c: 'The fork slides the box into the cubby and retracts.', d: 2.8, f: u => { rest(0); hatch(0); const e = K.lerp(0, -RZ, K.seg(u, 0, .5)) * (1 - K.seg(u, .6, 1)) + (-RZ) * K.seg(u, .5, .6) * 0; const ee = u < .55 ? -RZ * K.seg(u, 0, .55) : -RZ * (1 - K.seg(u, .6, 1)); head(tx, rowY, ee); K.toWorld(ctx, d.box, [tx, rowY + .135, u < .58 ? -ee : RZ]); led.material = u > .8 ? K.M.ledG : K.M.ledO; } },
        { t: 'Depart', c: 'The head returns home and the drone leaves.', d: 3, f: u => { const r = K.seg(u, 0, .5); head(K.lerp(tx, 0, r), K.lerp(rowY, low, r), 0); hatch(0); K.toWorld(ctx, d.box, [tx, rowY + .135, RZ]); led.material = K.M.ledG; K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
