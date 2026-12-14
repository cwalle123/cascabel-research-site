// A03 - electro-permanent magnet rails with contact charging.
DL.add({
  id: 'A03', fam: 'A', name: 'Magnet rails', tag: 'Two steel rails with electro-permanent magnets pull the skids home, hold with zero power and charge through the skids.',
  func: ['land', 'center', 'lock', 'charge', 'battery'], auto: 5, wild: 4, cost: 32000, turn: 65,
  foot: [3.0, 1.8], h: 1.0, poc: 'Two steel strips on plywood with off-the-shelf switchable permanent magnets, hand-flipped; charge by clamping a cable.',
  pros: ['Holds with no power if the grid dies', 'Contact charging while locked', 'No moving mechanics, tolerant to dirt rain'], cons: ['Magnets hardly correct yaw', 'Steel skids needed or steel shoes added', 'Magnetic field near compass'],
  hero: .45, cam: [2.0, 1.5, 2.4], look: [.3, .6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .6, RH = .07;
    const DECK = [0, DY + RH, 0], MX = .95;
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
    K.box(1.8, DY - .04, 1.5, M.dark, base, [0, (DY - .04) / 2, 0]);
    K.box(1.7, .04, 1.4, M.alu, base, [0, DY - .02, 0]);
    K.marker(.34, base, [0, DY, 0]);
    const pucks = [], rings = [], blue = K.mat(0x58b6ff, { emissive: 0x3f9fff, emissiveIntensity: .2, transparent: true, opacity: .8 });
    [-1, 1].forEach(s => {
      K.box(.95, RH, .2, M.steel, base, [0, DY + RH / 2, s * .25]);
      K.box(.9, .004, .022, M.yellow, base, [0, DY + RH + .002, s * .25 + .0]);
      for (let i = -2; i <= 2; i++) {
        const p = K.cyl(.036, .036, .006, M.dark, base, [i * .17, DY + RH + .003, s * .25 - .0], [0, 0, 0], 20); pucks.push(p);
        const r = K.torus(.04, .005, blue.clone(), base, [i * .17, DY + RH + .008, s * .25], [Math.PI / 2, 0, 0]); r.castShadow = false; rings.push(r);
      }
      K.box(.95, .03, .02, M.ledB.clone(), base, [0, DY + RH * .45, s * .352]);
    });
    const strips = world.children[world.children.length - 1];
    const rb = K.chargeBar(base, [-.4, DY - .02, .76], [0, 0, 0], .5);
    const pulse = (k, phase) => rings.forEach((r, i) => { const w = k ? 1 + .7 * ((phase * 3 + i * .15) % 1) : 1; r.scale.set(w, w, w); r.material.emissiveIntensity = k * 1.5 + .1; r.material.opacity = k ? .85 - .5 * ((phase * 3 + i * .15) % 1) : .2; });
    const col = h => { base.children.forEach(m => { if (m.material && m.material.emissive && m.material.userData.edge === undefined && m.geometry.parameters && m.geometry.parameters.height === .03) { m.material = m.material.clone(); m.material.emissive.setHex(h); m.material.color.setHex(h); } }); };
    mag(base);
    const P0 = { x: .16, z: .06, ry: .07 };
    return {
      reset() { kitReset(); pulse(0, 0); rb.set(.02); },
      steps: [
        { t: 'Approach', c: 'Drone touches down on the steel rails, slightly off centre.', d: 3, f: u => { K.approach(d, [P0.x, DECK[1], P0.z], u, undefined, P0.ry); } },
        { t: 'Pull in', c: 'Magnets switch on and drag the skids to the exact centre.', d: 1.8, f: u => { const m = K.seg(u, .1, 1); K.dronePose(d, [P0.x * (1 - m), DECK[1], P0.z * (1 - m)], P0.ry * (1 - m), 1 - K.seg(u, 0, .3)); pulse(1, u); } },
        { t: 'Latch', c: 'Magnets lock with no power; contacts start charging.', d: 1.3, f: u => { K.dronePose(d, DECK, 0, 0); pulse(u < .5 ? 1 : 0, u); rb.set(.1 + .5 * u); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out of the drone.', d: 1.5, f: u => { pulse(0, 0); rb.set(.6); K.dronePose(d, DECK, 0, 0); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack goes on charge, a full one slides in.', d: 2.2, f: u => { pulse(0, 0); rb.set(.6); K.dronePose(d, DECK, 0, 0); swapF(u); } },
        { t: 'Release', c: 'Reverse pulse frees the skids and the drone leaves.', d: 3, f: u => { pulse(u < .15 ? 1 : 0, u * 4); rb.set(.6 + .4 * u); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
