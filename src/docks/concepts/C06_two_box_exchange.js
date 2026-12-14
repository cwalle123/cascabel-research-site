// C06 – two-box exchange: incoming box taken, outgoing order box clipped on in the same stop.
DL.add({
  id: 'C06', fam: 'C', name: 'Two-box shuttle exchange', tag: 'A shuttle with two cradles takes the delivered box down and lifts a new order box up into the clips.',
  func: ['land', 'package', 'multi', 'shelter'], auto: 5, wild: 4, cost: 58000, turn: 35,
  foot: [3.0, 1.8], h: 1.7, poc: 'Plywood table with a hole; one person lifts the old box out from below and clips the new box on by hand.',
  pros: ['Drone leaves with a paying load', 'One stop does delivery and pickup'], cons: ['Order box must be ready before landing', 'Shuttle needs precise alignment'],
  hero: .5, cam: [2.4, 1.25, 4.0], look: [0, .95, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 1.2, g = K.group(world), P = .95;
    const t = .08, Lx = 3.0, Lz = 1.8, hx = .26, hz = .2;
    [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, K.M.alu, g, [0, DY - t / 2, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.alu, g, [s * (hx + (Lx / 2 - hx) / 2), DY - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); [-1, 1].forEach(sx => K.box(.1, DY - .08, .1, K.M.dark, g, [sx * 1.4, (DY - .08) / 2, s * .8])); K.rod([-1.7, DY - .6, s * .32], [1.7, DY - .6, s * .32], .015, K.M.steel, g); });
    K.box(3.0, .06, 1.7, K.M.concrete, g, [0, .03, 0]);
    const scr = K.screen(.5, .28, g, [1.4, DY - .35, .92], [0, 0, 0], K.M.ledB.clone());
    // shuttle carriage with two lifting cradles
    const carr = K.group(g, [0, DY - .6, 0]); K.box(.5 + P, .05, .5, K.M.accent, carr, [P / 2, 0, 0]);
    const mk = x => { const c = K.group(carr, [x, 0, 0]); K.box(.3, .12, .3, K.M.dark, c, [0, .08, 0]); const pole = K.cyl(.02, .02, 1, K.M.steel, c, [0, .5, 0]); const pl = K.group(g, [0, 0, 0]); K.box(.46, .02, .36, K.M.accent, pl, [0, 0, 0]); K.box(.46, .015, .015, K.M.yellow, pl, [0, .015, .17]); return { c, pole, pl, x }; };
    const A = mk(0), B = mk(P);
    const spare = K.parcel(world, [P, 0, 0], K.M.cardboard);
    const dL = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, .1]);
    const lowY = DY - .41, upY = DY + .04, deck = [0, DY, 0];
    let s = 0;
    const cr = (C, y) => { const x = s + C.x; C.pl.position.set(x, y, 0); const base = DY - .52; C.pole.scale.y = Math.max(.01, y - base); C.pole.position.y = (y - base) / 2 + .12 - .0; C.pole.position.x = 0; };
    const setS = (v, ya, yb) => { s = v; carr.position.x = v; cr(A, ya); cr(B, yb); };
    const hatch = o => { dL.position.z = -.1 - o; dR.position.z = .1 + o; };
    const rest = sp => K.dronePose(d, deck, 0, sp);
    const bz = (obj, C, y) => K.toWorld(ctx, obj, [s + C.x, y + .135, 0]);
    return {
      reset() { d.box.children[0].material = K.M.white; spare.children[0].material = K.M.cardboard; hatch(0); setS(0, lowY, lowY); K.toWorld(ctx, spare, [P, lowY + .135, 0]); },
      steps: [
        { t: 'Approach', c: 'The drone flies in with the delivery box.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the deck hatch slides open.', d: 1.3, f: u => { rest(1 - K.seg(u, 0, .4)); hatch(.2 * K.seg(u, .4, 1)); } },
        { t: 'Take box', c: 'Cradle A rises, takes the delivery box and lowers it.', d: 2.4, f: u => { rest(0); hatch(.2); const y = K.lerp(lowY, upY, K.seg(u, 0, .3)) - (K.lerp(0, upY - lowY, K.seg(u, .5, 1))); const ya = u < .5 ? K.lerp(lowY, upY, K.seg(u, 0, .3)) : K.lerp(upY, lowY, K.seg(u, .5, 1)); setS(0, ya, lowY); if (u < .45) K.boxHome(d); else bz(d.box, A, ya); K.toWorld(ctx, spare, [P, lowY + .135, 0]); } },
        { t: 'Shuttle', c: 'The shuttle slides sideways: the new box moves under the drone.', d: 2.2, f: u => { rest(0); hatch(.2); setS(-P * K.seg(u, 0, 1), lowY, lowY); bz(d.box, A, lowY); bz(spare, B, lowY); } },
        { t: 'Clip on', c: 'Cradle B lifts the new box into the drone clips.', d: 2, f: u => { rest(0); hatch(.2); const yb = K.lerp(lowY, upY, K.seg(u, 0, .8)); setS(-P, lowY, yb); bz(d.box, A, lowY); if (u >= 1) { K.boxHome(d); d.box.children[0].material = K.M.cardboard; spare.children[0].material = K.M.white; setS(-P, lowY, lowY); bz(spare, A, lowY); } else bz(spare, B, yb); } },
        { t: 'Depart', c: 'Hatch closes and the drone leaves with the new order.', d: 3, f: u => { K.boxHome(d); d.box.children[0].material = K.M.cardboard; spare.children[0].material = K.M.white; setS(-P, lowY, lowY); hatch(.2 * (1 - K.seg(u, 0, .25))); bz(spare, A, lowY); K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
