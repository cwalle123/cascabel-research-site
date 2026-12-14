// A05 - ball-transfer bowl: skids roll on ball casters down to a flat centre plate, chocks rise.
DL.add({
  id: 'A05', fam: 'A', name: 'Ball bowl deck', tag: 'The drone lands on a dish of ball casters; its feet roll to the centre plate and corner chocks lock it.',
  func: ['land', 'center', 'lock', 'battery'], auto: 5, wild: 4, cost: 19000, turn: 60,
  foot: [3.2, 2.4], h: 1.0, poc: 'Shallow wooden dish with 40 cheap ball-transfer units from a hardware shop and four hand-set wooden chocks.',
  pros: ['Silent, passive centring with no actuators', 'Forgiving of 0.6 m landing error', 'Cheap off-the-shelf casters'], cons: ['Balls clog with sand and salt', 'Yaw still needs chocks', 'Drone can roll before locking in gusts'],
  hero: .4, cam: [2.2, 1.7, 2.8], look: [.2, .6, 0],
  build(ctx) {
    const { world, drone: d, THREE: T3 } = ctx, V = K.V1, M = K.M, DY = .6;
    const DECK = [0, DY, 0], MX = 1.05;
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
    const yb = r => r <= .5 ? DY : DY + .2 * Math.pow((r - .5) / .5, 2);
    K.cyl(.5, .55, DY, M.dark, base, [0, DY / 2, 0]);
    K.cyl(.5, .5, .02, M.alu, base, [0, DY - .01, 0]);
    const prof = [[.5, DY - .03]]; for (let r = .5; r <= 1.06; r += .08) prof.push([r, yb(r) - .03]); prof.push([1.08, yb(1.08) - .03], [1.08, .02]);
    K.lathe(prof, M.dark, base);
    const pts = []; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const x = i * .15, z = j * .15, r = Math.hypot(x, z); if (r > .52 && r < 1.02) pts.push([x, z, r]); }
    const im = new T3.InstancedMesh(new T3.SphereGeometry(.024, 10, 8), M.steel, pts.length), cm = new T3.InstancedMesh(new T3.CylinderGeometry(.034, .034, .03, 12), M.accent, pts.length), mx = new T3.Matrix4();
    pts.forEach((p, i) => { mx.makeTranslation(p[0], yb(p[2]) - .002, p[1]); im.setMatrixAt(i, mx); mx.makeTranslation(p[0], yb(p[2]) - .02, p[1]); cm.setMatrixAt(i, mx); });
    im.castShadow = cm.castShadow = true; base.add(im, cm);
    K.torus(1.08, .025, M.accent, base, [0, yb(1.08) - .03, 0], [Math.PI / 2, 0, 0]);
    const ch = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = K.box(.04, .05, .07, M.accent, base, [sx * .32, DY - .06, sz * .25]); ch.push([c, sx, sz]); }));
    const chocks = c => ch.forEach(([m, sx, sz]) => { m.position.y = DY - .06 + .085 * c; });
    mag(base);
    const L0 = [.55, .3], RY = .2;
    const slope = r => r > .5 ? Math.atan(.8 * (r - .5) / .25 * .5) : 0;
    const roll = (x, z, k) => { const r = Math.hypot(x, z) || 1e-3, th = slope(r) * k; return [r <= .5 ? DY : yb(r) + .024, [-th * z / r, th * x / r]]; };
    return {
      reset() { kitReset(); chocks(0); },
      steps: [
        { t: 'Approach', c: 'Drone lands anywhere on the ball dish.', d: 3, f: u => { const r = roll(L0[0], L0[1], 0); K.approach(d, [L0[0], r[0], L0[1]], u, undefined, RY); } },
        { t: 'Roll', c: 'Props stop; the skids roll on the balls to the centre plate.', d: 2.4, f: u => { const k = K.seg(u, 0, .2), m = K.seg(u, .15, 1), x = L0[0] * (1 - m), z = L0[1] * (1 - m), r = roll(x, z, k); K.dronePose(d, [x, r[0], z], RY, 1 - K.seg(u, 0, .3), r[1]); } },
        { t: 'Chock', c: 'Four chocks rise at the skid ends and square the drone up.', d: 1.5, f: u => { chocks(K.seg(u, 0, .7)); K.dronePose(d, DECK, RY * (1 - K.seg(u, .1, .8)), 0); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.5, f: u => { chocks(1); K.dronePose(d, DECK, 0, 0); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { chocks(1); K.dronePose(d, DECK, 0, 0); swapF(u); } },
        { t: 'Release', c: 'Chocks drop and the drone lifts off.', d: 2.8, f: u => { chocks(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
