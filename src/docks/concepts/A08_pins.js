// A08 - V-rails for z, conical pins driven into the skid ends for x and yaw.
DL.add({
  id: 'A08', fam: 'A', name: 'Locating pins', tag: 'Four conical pins drive into the open skid ends, pushing the drone to the exact spot and locking it like a dowel.',
  func: ['land', 'center', 'lock', 'battery'], auto: 5, wild: 3, cost: 24000, turn: 65,
  foot: [3.0, 1.8], h: 1.0, poc: 'Wood V-rails plus two hand-slid tapered dowels that you push into the skid ends.',
  pros: ['Repeatable position to under a millimetre', 'Pins carry load in all directions', 'Compact actuators'], cons: ['Needs socket-ended skids on the drone', 'Pins can jam with dirt', 'Depends on a good V-rail first'],
  hero: .45, cam: [2.0, 1.6, 2.5], look: [.3, .6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .6;
    const DECK = [0, DY, 0], MX = .95;
    // ---- shared swap kit: magazine at +x, two pusher heads, spare cassette ----
    const Y = DECK[1] + V.cas.y, X0 = DECK[0], Z0 = DECK[2], MXW = X0 + MX, WALL = MXW + .185;
    const spare = K.cassette(world), NEW = [MXW, Y, Z0 - .16], OLD = [MXW, Y, Z0 + .16];
    const mkHead = () => { const g = K.group(world); K.box(.04, .07, .16, M.accent, g, [0, 0, 0]); const r = K.box(1, .03, .03, M.steel, g, [0, 0, 0]); return { at(x, y, z, b) { g.position.set(x, y, z); const L = Math.max(.01, b - x); r.scale.x = L; r.position.x = L / 2; } }; };
    const h1 = mkHead(), h2 = mkHead();
    let bar;
    const mag = par => {
      const g = K.group(par);
      K.box(.36, .03, .62, M.dark, g, [MXW + .02, Y - .065, Z0]);
      K.box(.03, .3, .62, M.white, g, [MXW + .2, Y + .05, Z0]);
      K.box(.4, .03, .62, M.white, g, [MXW + .02, Y + .16, Z0]);
      K.box(.2, Y - .08, .56, M.dark, g, [MXW + .1, (Y - .08) / 2, Z0]);
      [-1, 1].forEach(s => K.box(.36, .2, .012, M.glass, g, [MXW + .02, Y + .05, Z0 + s * .31]));
      bar = K.chargeBar(g, [MXW + .02, Y + .19, Z0], [0, Math.PI / 2, 0], .4);
      [-1, 1].forEach(s => K.sphere(.014, M.ledG, g, [MXW - .17, Y + .13, Z0 + s * .27]));
      return g;
    };
    const kitReset = () => { K.toWorld(ctx, spare, NEW); h1.at(MXW + .14, Y, Z0, WALL); h2.at(MXW + .14, Y, Z0 - .16, WALL); bar.set(.02); };
    const pullF = u => { const a = K.seg(u, 0, .4), s = .34 * K.seg(u, .4, 1); K.casSlide(d, s); h1.at(K.lerp(MXW + .14, X0 + .14, a) + s, Y, Z0, WALL); h2.at(MXW + .14, Y, Z0 - .16, WALL); };
    const swapF = u => {
      const a = K.seg(u, 0, .3), b = K.seg(u, .3, .75), c = K.seg(u, .75, 1);
      const o = K.lerp3([X0 + .34, Y, Z0], OLD, a), n = K.lerp3(NEW, [X0, Y, Z0], b);
      K.toWorld(ctx, d.cas, o); K.toWorld(ctx, spare, n);
      h1.at(o[0] + .14, o[1], o[2], WALL); h2.at(K.lerp(n[0] + .14, MXW + .14, c), Y, n[2], WALL);
      bar.set(.02 + .1 * a);
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, OLD); }
    };
    const chgF = u => bar.set(.12 + .7 * u);
    const mkHooks = (par, y, xs, zc = .31, len = .1) => {
      const hs = [];
      [-1, 1].forEach(s => xs.forEach(x => {
        K.box(.05, .07, .03, M.dark, par, [x, y + .035, s * (zc + .02)]);
        const hg = K.group(par, [x, y + .045, s * zc]);
        K.box(.04, .025, len, M.accent, hg, [0, 0, -s * len / 2]); K.box(.04, .04, .02, M.accent, hg, [0, -.02, -s * (len - .01)]);
        hs.push([hg, s]);
      }));
      return { set(c) { hs.forEach(([g, s]) => g.rotation.x = s * Math.PI / 2 * (1 - c)); } };
    };
    // ---- end kit ----
    const base = K.group(world);
    K.box(1.8, DY - .05, 1.5, M.dark, base, [0, (DY - .05) / 2, 0]);
    K.box(1.8, .05, 1.5, M.alu, base, [0, DY - .025, 0]);
    K.marker(.3, base, [-.5, DY, .45]);
    [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .03, s * .25 + w * .045], [w * .5, 0, 0])));
    const pins = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const g = K.group(base, [sx * .8, DY + .012, sz * .25]); K.box(.18, .06, .1, M.dark, g, [sx * .09, -.0, 0]); const c = K.cone(.026, .12, M.accent, g, [-sx * .03, 0, 0], [0, 0, sx * Math.PI / 2], 16); K.sphere(.01, M.ledO.clone(), g, [sx * .12, .035, 0], 8); pins.push([g, sx]); }));
    mag(base);
    const P0 = { x: .06, z: .07, ry: .05 };
    const set = c => { const px = K.lerp(.8, .3, c); pins.forEach(([g, sx]) => { g.position.x = sx * px; g.children[2].material.emissive.setHex(c > .98 ? 0x2fff8a : 0xff7a1a); }); return px - .3; };
    return {
      reset() { kitReset(); set(0); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the V-rails, a little off.', d: 3, f: u => { set(0); K.approach(d, [P0.x, DY + .03, P0.z], u, undefined, P0.ry); } },
        { t: 'Settle', c: 'Skids slide down the V-rails; props stop.', d: 1.2, f: u => { set(0); const m = K.seg(u, 0, 1); K.dronePose(d, [P0.x, DY + .03 * (1 - m), P0.z * (1 - m)], P0.ry * (1 - m), 1 - u); } },
        { t: 'Pins in', c: 'Four cone pins drive into the skid ends and square the drone.', d: 1.8, f: u => { const g = set(K.seg(u, 0, 1)); K.dronePose(d, [K.clamp(P0.x, -g, g), DY, 0], 0, 0); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.5, f: u => { set(1); K.dronePose(d, DECK, 0, 0); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { set(1); K.dronePose(d, DECK, 0, 0); swapF(u); } },
        { t: 'Release', c: 'Pins retract and the drone flies off.', d: 2.8, f: u => { set(1 - K.seg(u, 0, .15)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
