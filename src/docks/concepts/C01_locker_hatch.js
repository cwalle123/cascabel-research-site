// C01 – deck hatch drops the box into a locker bank with customer doors.
DL.add({
  id: 'C01', fam: 'C', name: 'Hatch & locker bank', tag: 'A deck hatch opens, a lift lowers the box to a free locker, the customer opens that door.',
  func: ['land', 'package', 'shelter'], auto: 5, wild: 3, cost: 52000, turn: 40,
  foot: [2.4, 2.0], h: 2.6, poc: 'Plywood deck with a hole over one hand-opened locker; the box is lowered by hand into the locker.',
  pros: ['Customer picks up any time', 'Deck stays small and clean'], cons: ['Fixed locker count', 'Lift shaft needs maintenance'],
  hero: .5, cam: [5.6, 4.2, 6.6], look: [0, 1.1, .3],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 2.3, g = K.group(world);
    const deckF = (Lx, Lz, hx, hz) => { const t = .08, zs = Lz / 2 - hz, xs = Lx / 2 - hx;
      [-1, 1].forEach(s => { K.box(Lx, t, zs, K.M.alu, g, [0, DY - t / 2, s * (hz + zs / 2)]); K.box(xs, t, 2 * hz, K.M.alu, g, [s * (hx + xs / 2), DY - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); }); };
    deckF(2.4, 1.8, .26, .2);
    // locker bank under the deck: 3 columns x 4 rows on the +z and -z side of a central shaft
    K.box(2.3, 2.1, .02, K.M.dark, g, [0, 1.2, -.8]);
    const rowH = .5, rows = 4, lock = [];
    [-1, 0, 1].forEach(c => { for (let r = 0; r < rows; r++) {
      const y = .3 + r * rowH + rowH / 2, x = c * .76;
      K.box(.74, .02, .6, K.M.steel, g, [x, y - rowH / 2 + .01, .5]);
      const door = K.group(g, [x - .35, y, .81]);
      K.box(.68, rowH - .04, .02, (c === 0 && r === 1) ? K.M.glass : K.M.white, door, [.35, 0, 0]);
      const led = K.sphere(.025, K.M.ledO.clone(), door, [.6, .15, .02]);
      lock.push({ door, led, tgt: c === 0 && r === 1 }); } });
    const T = lock.find(l => l.tgt), rowY = .3 + 1 * rowH + rowH / 2;
    K.box(2.4, .3, .6, K.M.dark, g, [0, .15, .5]); K.box(2.4, .08, .8, K.M.dark, g, [0, DY - .12, .5]);
    const scr = K.screen(.5, .3, g, [1.0, DY - .45, .84]);
    [-1.12, 1.12].forEach(x => K.box(.06, 2.2, .06, K.M.dark, g, [x, 1.2, .8]));
    const person = K.person(g, [-.3, 0, 1.7], Math.PI);
    // shaft: lift platform + pusher
    [-.3, .3].forEach(z => [-.3, .3].forEach(x => K.rod([x, .3, z * .6], [x, DY - .1, z * .6], .012, K.M.steel, g)));
    const lift = K.group(g, [0, DY - .2, 0]); K.box(.5, .02, .4, K.M.accent, lift, [0, 0, 0]);
    const push = K.box(.3, .22, .02, K.M.accent, lift, [0, .12, -.18]);
    const dL = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, .1]);
    const deck = [0, DY, 0], by = DY + V.box.y;
    const pose = (u, sp) => K.dronePose(d, deck, 0, sp);
    return {
      reset() { dL.position.z = -.1; dR.position.z = .1; lift.position.y = DY - .2; push.position.z = -.18; lock.forEach(l => { l.door.rotation.y = 0; K.glow(l.led, .4); l.led.material = K.M.ledO.clone(); }); scr.visible = true; person.visible = true; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands on the rails.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the deck hatch slides open.', d: 1.6, f: u => { pose(u, 1 - K.seg(u, 0, .4)); const o = K.seg(u, .4, 1) * .2; dL.position.z = -.1 - o; dR.position.z = .1 + o; } },
        { t: 'Release', c: 'The lift rises and the box is released onto it.', d: 1.6, f: u => { dL.position.z = -.3; dR.position.z = .3; pose(1, 0); lift.position.y = DY - .2 + .22 * K.seg(u, 0, .5); K.toWorld(ctx, d.box, [0, by - .05 * K.seg(u, .4, .7) - .22 * 0 + 0, 0]); const bx = d.box.position; bx.y = DY + V.box.y - .05 * K.seg(u, .4, .7); } },
        { t: 'Lower', c: 'The lift carries the box down to a free locker.', d: 2.2, f: u => { pose(1, 0); const y = K.lerp(DY - .2 + .22, rowY - .13 + .02, K.seg(u, 0, 1)); lift.position.y = y; K.toWorld(ctx, d.box, [0, y + .12 + .125, 0]); } },
        { t: 'Store', c: 'A pusher slides the box into the locker.', d: 1.8, f: u => { pose(1, 0); lift.position.y = rowY - .11; const s = K.seg(u, 0, .6), r = K.seg(u, .6, 1); push.position.z = -.18 + .6 * s - .6 * r; K.toWorld(ctx, d.box, [0, rowY + .015, .0 + .55 * s]); } },
        { t: 'Notify', c: 'Hatch closes, the locker light turns green, the customer is told.', d: 2.2, f: u => { pose(1, 0); push.position.z = -.18; K.toWorld(ctx, d.box, [0, rowY + .015, .55]); const c = K.seg(u, 0, .4); lift.position.y = K.lerp(rowY - .11, DY - .2, c); dL.position.z = -.3 + .2 * K.seg(u, .5, 1); dR.position.z = .3 - .2 * K.seg(u, .5, 1); T.led.material = u > .5 ? K.M.ledG : K.M.ledO; T.door.rotation.y = -1.4 * K.seg(u, .75, 1); } },
        { t: 'Depart', c: 'The customer takes the box; the drone lifts off and leaves.', d: 3.2, f: u => { dL.position.z = -.1; dR.position.z = .1; lift.position.y = DY - .2; T.door.rotation.y = -1.4; T.led.material = K.M.ledG; d.box.visible = u < .15; K.toWorld(ctx, d.box, [0, rowY + .015, .55 + .3 * K.seg(u, 0, .15)]); K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
