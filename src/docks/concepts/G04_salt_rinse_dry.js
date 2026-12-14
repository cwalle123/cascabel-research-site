// G04 - best-case detail: fresh-water rinse and warm-air dry of the motors after coastal flights (salt).
DL.add({
  id: 'G04', fam: 'G', round: 2, from: ['A02', 'A10'], name: 'Salt rinse and dry', tag: 'After landing a spray bar sweeps fine fresh-water mist over the motors, then a warm fan dries them before the swap.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'weather', 'charge'], auto: 5, wild: 3, cost: 52000, turn: 60,
  foot: [2.8, 2.0], h: 0.9, poc: 'Plywood deck, a garden pump sprayer held by hand over the motors, then a hair-dryer-style heat gun.',
  pros: ['Washes salt off motors and arms every flight, so corrosion stops', 'Stopped props: spray never hits a spinning blade', 'Only adds about 12 s to the turnaround'], cons: ['Needs a small water tank and a drain', 'Fresh water supply or refill every few days', 'Heater draws power'],
  hero: .45, cam: [3.0, 2.2, 3.2], look: [-.1, .6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const hook = fn => { const o = new THREE.Object3D(); o.geometry = { dispose: fn }; world.add(o); }; // runs when the concept is torn down
    const mkKit = (P, o = {}) => {
      const DY = o.DY || .6, MX = o.MX || .95, Y = DY + V.cas.y, MXW = MX, WALL = MXW + .185, cx = { world: P }, DECK = [0, DY, 0];
      const spare = K.cassette(P), NEW = [MXW, Y, -.16], OLD = [MXW, Y, .16];
      const mkHead = () => { const g = K.group(P); K.box(.04, .07, .16, M.accent, g, [0, 0, 0]); const r = K.box(1, .03, .03, M.steel, g, [0, 0, 0]); return { at(x, y, z, b) { g.position.set(x, y, z); const L = Math.max(.01, b - x); r.scale.x = L; r.position.x = L / 2; } }; };
      const h1 = mkHead(), h2 = mkHead(), base = K.group(P), k = { DY, Y, MXW, DECK, base, cx, spare, P0: o.P0 || { x: 0, z: -.2, ry: .12 } };
      if (o.plinth !== false) K.box(1.9, DY - .05, 1.7, M.dark, base, [0, (DY - .05) / 2, 0]);
      const W = 1.9, D = 1.7, hx = .24, hz = .19, t = .05;
      [1, -1].forEach(s => K.box(W, t, D / 2 - hz, M.alu, base, [0, DY - t / 2, s * (D / 2 + hz) / 2]));
      [1, -1].forEach(s => K.box(W / 2 - hx, t, 2 * hz, M.alu, base, [s * (W / 2 + hx) / 2, DY - t / 2, 0]));
      const dl = K.box(.24, .02, .4, M.steel, base, [-.12, DY - .03, 0]), dr = K.box(.24, .02, .4, M.steel, base, [.12, DY - .03, 0]);
      K.marker(.3, base, [-.55, DY, .5]);
      k.zb = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .76]); K.box(.9, .05, .04, M.accent, g, [0, .025, 0]); K.box(.9, .01, .045, M.rubber, g, [0, .008, 0]); K.box(.5, .1, .14, M.dark, g, [0, 0, s * .09]); g.userData.led = K.sphere(.013, M.ledO.clone(), g, [.4, .056, 0], 8); return g; });
      k.bar = { set() {} };
      if (o.mag !== false) {
        K.box(.36, .03, .62, M.dark, base, [MXW + .02, Y - .065, 0]); K.box(.03, .3, .62, M.white, base, [MXW + .2, Y + .05, 0]);
        K.box(.4, .03, .62, M.white, base, [MXW + .02, Y + .16, 0]); K.box(.2, Y - .08, .56, M.dark, base, [MXW + .1, (Y - .08) / 2, 0]);
        [-1, 1].forEach(s => K.box(.36, .2, .012, M.glass, base, [MXW + .02, Y + .05, s * .31]));
        k.bar = K.chargeBar(base, [MXW + .02, Y + .19, 0], [0, Math.PI / 2, 0], .4);
        [-1, 1].forEach(s => K.sphere(.014, M.ledG, base, [MXW - .17, Y + .13, s * .27]));
      }
      const place = c => { const bz = K.lerp(.76, .282, c), gz = bz - .282; k.zb[0].position.z = bz; k.zb[1].position.z = -bz; return [k.P0.x, K.clamp(k.P0.z, -gz, gz), k.P0.ry * (1 - K.seg(c, .2, 1))]; };
      const led = on => k.zb.forEach(g => g.userData.led.material.emissive.setHex(on ? 0x2fff8a : 0xff7a1a));
      const hatch = v => { dl.position.x = -.12 - .26 * v; dr.position.x = .12 + .26 * v; };
      const hold = () => K.dronePose(d, DECK, 0, 0);
      k.place = place; k.led = led; k.hatch = hatch; k.hold = hold;
      k.reset = () => { K.toWorld(cx, spare, NEW); h1.at(MXW + .14, Y, 0, WALL); h2.at(MXW + .14, Y, -.16, WALL); k.bar.set(.02); hatch(0); place(0); led(0); };
      k.appr = (u, from) => K.approach(d, [k.P0.x, DY, k.P0.z], u, from, k.P0.ry);
      k.lock = u => { const p = place(K.seg(u, 0, 1)); K.dronePose(d, [p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); led(u > .95); };
      k.drop = u => { place(1); hold(); led(1); hatch(K.seg(u, 0, .2) * (1 - K.seg(u, .85, 1))); K.toWorld(cx, d.box, [0, V.box.y + DY - .4 * K.seg(u, .2, .85), 0]); };
      k.pull = u => { place(1); hold(); led(1); const a = K.seg(u, 0, .4), s = .34 * K.seg(u, .4, 1); K.casSlide(d, s); h1.at(K.lerp(MXW + .14, .14, a) + s, Y, 0, WALL); h2.at(MXW + .14, Y, -.16, WALL); };
      k.swap = u => {
        place(1); hold(); led(1);
        const a = K.seg(u, 0, .3), b = K.seg(u, .3, .75), c = K.seg(u, .75, 1);
        const o2 = K.lerp3([.34, Y, 0], OLD, a), n = K.lerp3(NEW, [0, Y, 0], b);
        K.toWorld(cx, d.cas, o2); K.toWorld(cx, spare, n);
        h1.at(o2[0] + .14, o2[1], o2[2], WALL); h2.at(K.lerp(n[0] + .14, MXW + .14, c), Y, n[2], WALL);
        k.bar.set(.02 + .1 * a);
        if (u >= 1) { K.casHome(d); K.toWorld(cx, spare, OLD); }
      };
      k.release = (u, u0 = 0) => { const v = K.clamp((u - u0) / (1 - u0)); place(1 - K.seg(v, 0, .35)); led(v < .1); k.bar.set(.12 + .7 * v); d.box.visible = false; K.depart(d, DECK, v); d.spin = K.seg(v, 0, .25); };
      return k;
    };
    const k = mkKit(world), DY = k.DY, base = k.base;
    const mistM = K.mat(0x9fd3ff, { transparent: true, opacity: .28, depthWrite: false }), dropM = K.mat(0x3f9fff, { transparent: true, opacity: .85, emissive: 0x2b7fb8, emissiveIntensity: .4 });
    [-1, 1].forEach(s => K.box(2.0, .03, .05, M.steel, base, [0, DY + .015, s * .93]));
    const sb = K.group(world), noz = [-.6, -.4, -.2, 0, .2, .4, .6], cones = [], drops = [];
    K.box(.07, .06, 1.9, M.steel, sb, [0, DY + .75, 0]);
    [-1, 1].forEach(s => { K.box(.07, .78, .07, M.white, sb, [0, DY + .39, s * .93]); K.box(.14, .04, .1, M.dark, sb, [0, DY + .04, s * .93]); });
    noz.forEach((z, i) => { K.cyl(.012, .018, .05, M.accent, sb, [0, DY + .7, z]); const c = K.cone(.09, .27, mistM, sb, [0, DY + .565, z], undefined, 14, true); c.castShadow = false; cones.push(c); for (let j = 0; j < 3; j++) { const m = K.sphere(.009, dropM, sb, [0, 0, z], 6); m.castShadow = false; drops.push({ m, z, o: (i * .13 + j * .33) % 1, dx: ((i + j * 2) % 3 - 1) * .03 }); } });
    const barX = u => u < .12 ? K.lerp(.9, .6, K.seg(u, 0, .12)) : u < .48 ? K.lerp(.6, -.6, K.seg(u, .12, .48)) : u < .52 ? -.6 : u < .88 ? K.lerp(-.6, .6, K.seg(u, .52, .88)) : K.lerp(.6, .9, K.seg(u, .88, 1));
    const spray = (u, ph) => { const x = barX(u), on = u > .1 && u < .9; sb.position.x = x; cones.forEach(c => c.visible = on); drops.forEach(p => { p.m.visible = on; p.m.position.set(p.dx, DY + .7 - ((ph * 2.5 + p.o) % 1) * .27, p.z); }); };
    // salt crystals on the motors (drone is at the deck, yaw 0)
    const saltM = K.mat(0xffffff, { roughness: .6 }), salt = [];
    V.arms.forEach(a => { const r = a * Math.PI / 180; for (let j = 0; j < 3; j++) salt.push({ m: K.box(.016, .012, .016, saltM, world, [Math.cos(r) * V.armR + (j - 1) * .02, DY + V.propY - .035 + (j % 2) * .02, Math.sin(r) * V.armR + (j - 1) * .015]), x: Math.cos(r) * V.armR }); });
    const saltF = (vis, minX) => salt.forEach(s => s.m.visible = vis && minX > s.x - .05);
    // warm-air fan unit at -x
    const fan = K.group(base, [-1.04, DY + .32, 0]), fb = K.group(fan);
    K.box(.22, .64, .74, M.white, base, [-1.15, DY + .32, 0]); K.torus(.29, .03, M.steel, fan, [0, 0, 0], [0, Math.PI / 2, 0]);
    for (let i = 0; i < 4; i++) K.box(.012, .52, .07, M.dark, fb, [0, 0, 0], [i * Math.PI / 4, 0, 0]);
    const warm = K.box(.02, .42, .5, K.mat(0xff9a2f, { transparent: true, opacity: .0, emissive: 0xff7a1a, emissiveIntensity: .9, depthWrite: false }), fan, [.03, 0, 0]); warm.castShadow = false;
    const am = K.mat(0xffe6c8, { transparent: true, opacity: .5, depthWrite: false }), air = [];
    for (let i = 0; i < 14; i++) air.push({ m: K.box(.22, .012, .016, am, world, [0, 0, 0]), y: DY + .14 + (i % 5) * .1, z: -.34 + ((i * .37) % 1) * .68, o: i * .071 });
    air.forEach(a => a.m.castShadow = false);
    const dry = (on, ph) => { fb.rotation.x = ph * 30; warm.material.opacity = on ? .45 : 0; air.forEach(a => { a.m.visible = on; a.m.position.set(-.9 + ((ph * 1.5 + a.o) % 1) * 1.7, a.y, a.z); }); };
    return {
      reset() { k.reset(); spray(0, 0); saltF(false, 9); dry(false, 0); },
      steps: [
        { t: 'Approach', c: 'The drone lands after a coastal flight, salt spray on its motors.', d: 3, f: u => { spray(0, 0); k.appr(u); } },
        { t: 'Lock', c: 'Two bars square the drone up and the props stop.', d: 1.3, f: u => k.lock(u) },
        { t: 'Drop parcel', c: 'Hatch opens, box lowers into the locker (kept dry). Salt crystals show on the motors.', d: 1.8, f: u => { k.drop(u); saltF(true, 9); } },
        { t: 'Rinse', c: 'A spray bar sweeps fine fresh-water mist over every motor; the salt dissolves and drains away.', d: 3, f: u => { k.hold(); const x = barX(u), mn = u < .48 ? x : -.6; spray(u, u + 3); saltF(true, mn); } },
        { t: 'Dry', c: 'A warm fan blows the motors dry before the pack swap.', d: 2.4, f: u => { k.hold(); spray(0, 0); saltF(false, 9); dry(u > 0 && u < 1, u * 2); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.2, f: u => { dry(false, 0); k.pull(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2, f: u => k.swap(u) },
        { t: 'Release', c: 'Bars retract and the clean drone flies off.', d: 2.6, f: u => k.release(u) },
      ]
    };
  }
});
