// A02 - four push-bars squeeze the drone to the exact centre; hatch drops the parcel.
DL.add({
  id: 'A02', fam: 'A', name: 'Four push-bars', tag: 'Four motorised bars close like a vice on the skids, fixing x, z and yaw to millimetres.',
  func: ['land', 'center', 'lock', 'package', 'battery'], auto: 5, wild: 2, cost: 21000, turn: 70,
  foot: [3.0, 2.2], h: 1.0, poc: 'Plywood deck with four wooden bars on two threaded rods turned by a hand crank; parcel lifted off by hand.',
  pros: ['Fixes position and yaw very precisely', 'Simple robust linear actuators', 'Doubles as clamp during the swap'], cons: ['Needs landing within about 0.4 m', 'Bars wear skid tubes', 'Four actuators to maintain'],
  hero: .45, cam: [2.2, 1.8, 2.6], look: [.3, .6, 0],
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
    K.box(1.9, DY - .05, 1.7, M.dark, base, [0, (DY - .05) / 2, 0]);
    const W = 1.9, D = 1.7, hx = .24, hz = .19, t = .05;
    [1, -1].forEach(s => K.box(W, t, D / 2 - hz, M.alu, base, [0, DY - t / 2, s * (D / 2 + hz) / 2]));
    [1, -1].forEach(s => K.box(W / 2 - hx, t, 2 * hz, M.alu, base, [s * (W / 2 + hx) / 2, DY - t / 2, 0]));
    K.box(.52, .01, .4, M.dark, base, [0, DY - .35, 0]);   // locker floor
    const dl = K.box(.24, .02, .4, M.steel, base, [-.12, DY - .03, 0]), dr = K.box(.24, .02, .4, M.steel, base, [.12, DY - .03, 0]);
    K.marker(.3, base, [-.55, DY, .5]);
    // bars
    const zb = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .76]); K.box(.9, .05, .04, M.accent, g, [0, .025, 0]); K.box(.9, .01, .045, M.rubber, g, [0, .008, -s * .001]); K.box(.5, .1, .14, M.dark, g, [0, .0, s * .09]); K.sphere(.013, M.ledO.clone(), g, [.4, .056, 0], 8); return g; });
    const xb = [1, -1].map(s => { const g = K.group(base, [s * .8, DY, 0]); K.box(.04, .05, .7, M.accent, g, [0, .025, 0]); K.box(.04, .01, .72, M.rubber, g, [0, .008, 0]); K.box(.14, .1, .4, M.dark, g, [s * .09, 0, 0]); K.sphere(.013, M.ledO.clone(), g, [0, .056, .3], 8); return g; });
    [-1, 1].forEach(s => { K.box(.03, .02, 1.5, M.steel, base, [s * .6, DY + .001, 0]); K.box(1.5, .02, .03, M.steel, base, [0, DY + .001, s * .6]); });
    mag(base);
    const P0 = { x: .22, z: -.2, ry: .14 };
    const place = c => {
      const bz = K.lerp(.76, .282, c), bx = K.lerp(.8, .30, c), gz = bz - .282, gx = bx - .30;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb[0].position.x = bx; xb[1].position.x = -bx;
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    const ledAll = k => { zb.concat(xb).forEach(g => g.children[g.children.length - 1].material.emissive.setHex(k ? 0x2fff8a : 0xff7a1a)); };
    const hatch = o => { dl.position.x = -.12 - .26 * o; dr.position.x = .12 + .26 * o; };
    return {
      reset() { kitReset(); hatch(0); place(0); ledAll(0); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the pad, a little off centre and crooked.', d: 3, f: u => { place(0); K.approach(d, [P0.x, DY, P0.z], u, undefined, P0.ry); } },
        { t: 'Squeeze', c: 'Four bars close and push the drone to the exact centre.', d: 2.2, f: u => { const c = K.seg(u, 0, 1), p = place(c); K.dronePose(d, [p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); ledAll(u > .95); } },
        { t: 'Drop parcel', c: 'Hatch opens and the parcel lowers into the locker.', d: 2, f: u => { place(1); K.dronePose(d, DECK, 0, 0); ledAll(1); hatch(K.seg(u, 0, .2) * (1 - K.seg(u, .85, 1))); K.toWorld(ctx, d.box, [0, V.box.y + DY - .4 * K.seg(u, .2, .85), 0]); } },
        { t: 'Pull pack', c: 'Side arm slides the battery cassette out.', d: 1.5, f: u => { place(1); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack is parked, a full one pushed in.', d: 2.2, f: u => { place(1); swapF(u); } },
        { t: 'Release', c: 'Bars retract and the drone flies off.', d: 2.8, f: u => { place(1 - K.seg(u, 0, .35)); ledAll(u < .1); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
