// G05 - best-case detail: camera ring scans every prop; a gripper swaps a damaged one.
DL.add({
  id: 'G05', fam: 'G', round: 2, from: ['A02', 'B03'], name: 'Prop inspection ring', tag: 'A ring around the landed drone carries a camera that checks each propeller; a gripper on the same carriage swaps a damaged blade.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'weather'], auto: 5, wild: 4, cost: 62000, turn: 62,
  foot: [2.6, 1.8], h: 0.8, poc: 'A hand-turned ring with a phone camera; the swap is a person with a prop wrench, guided by the photo.',
  pros: ['Catches chipped blades before they cause a crash', 'Swaps a prop in about 4 s with no human visit', 'Inspection log per flight feeds predictive maintenance'], cons: ['Most complex mechanism of the family (cost near the top of the 50 k budget)', 'Blade tray holds only a few spares', 'Camera needs clean lens (air-knife helps)'],
  hero: .5, cam: [1.9, 1.7, -2.4], look: [.45, .55, -.1],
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
    const k = mkKit(world, { MX: 1.05 }), DY = k.DY, base = k.base, RY = DY + V.propY, R = .8, D2R = Math.PI / 180;
    // ring on four posts
    K.torus(R, .015, M.steel, base, [0, RY + .0, 0], [Math.PI / 2, 0, 0]);
    [45, 135, 225, 315].forEach(a => K.box(.04, RY - DY, .04, M.dark, base, [Math.cos(a * D2R) * R, DY + (RY - DY) / 2 - .0, Math.sin(a * D2R) * R]));
    // carriage: camera + gripper arm
    const C = K.group(world), th = a => { C.position.set(Math.cos(a * D2R) * R, RY, Math.sin(a * D2R) * R); C.rotation.y = -a * D2R; };
    K.box(.1, .06, .12, M.white, C, [0, 0, 0]); K.box(.05, .05, .06, M.dark, C, [-.06, 0, 0]); K.sphere(.014, M.ledB, C, [-.09, 0, 0], 10);
    K.box(.14, .1, .14, M.dark, C, [.14, -.02, 0]); K.box(.14, .006, .14, M.white, C, [.14, .035, 0]); // blade bin / tray
    const beam = K.box(.35, .01, .1, K.mat(0x58b6ff, { transparent: true, opacity: 0, emissive: 0x3f9fff, emissiveIntensity: 1, depthWrite: false }), C, [-.255, 0, 0]); beam.castShadow = false;
    const G = K.group(C, [0, .09, 0]), arm = K.box(1, .02, .03, M.steel, G, [0, 0, 0]), head = K.group(G), rod = K.box(.012, .1, .012, M.accent, head, [0, -.05, 0]);
    K.box(.03, .012, .05, M.dark, head, [0, -.1, 0]);
    const held = K.box(.406, .006, .03, K.mat(0x2a3038), head, [0, -.105, 0]); held.rotation.y = 0;
    const hm = K.mat(0xff4040, { emissive: 0xff2020, emissiveIntensity: .8 }), crack = K.box(.04, .008, .03, hm, d.props[5], [.17, .006, 0]);
    hook(() => { if (crack.parent) crack.parent.remove(crack); d.props[5].visible = true; });
    const grip = (ext, dn, hv, hc) => { const L = Math.max(.01, ext + .03); arm.scale.x = L; arm.position.x = -L / 2 + .0 + (-.0); head.position.set(-ext, -.08 * dn + 0, 0); held.visible = hv > 0; if (hv) { held.material = hv === 1 ? M.carbon : M.accent; held.position.y = -.105 + (hc || 0); } rod.position.y = -.05; };
    const pr = d.props[5];
    const gripF = u => { // absolute: u 0..1 over the swap step
      const ext = u < .14 ? .353 * K.seg(u, 0, .14) : u < .3 ? .353 : u < .45 ? K.lerp(.353, -.14, K.seg(u, .3, .45)) : u < .58 ? -.14 : u < .74 ? K.lerp(-.14, .353, K.seg(u, .58, .74)) : u < .89 ? .353 : K.lerp(.353, 0, K.seg(u, .89, 1));
      const dn = K.seg(u, .14, .22) * (1 - K.seg(u, .22, .3)) + (K.seg(u, .74, .81) * (1 - K.seg(u, .81, .89))) + K.seg(u, .45, .5) * (1 - K.seg(u, .5, .58)) * 0;
      const hv = u >= .22 && u < .5 ? 1 : u >= .52 && u < .81 ? 2 : 0;
      grip(ext, dn, hv, 0); held.rotation.y = 330 * D2R;
      pr.visible = !(u >= .22 && u < .81); crack.visible = u < .22;
    };
    const idle = () => { grip(0, 0, 0); pr.visible = true; crack.visible = false; };
    // status screen with six dots
    const scr = K.group(base, [-.92, DY + .75, 0], [0, Math.PI / 2, 0]); K.box(.36, .12, .02, M.dark, scr, [0, 0, 0]); K.box(.04, .75, .04, M.dark, base, [-.94, DY + .375, 0]);
    const dots = []; for (let i = 0; i < 6; i++) dots.push(K.sphere(.022, M.dark, scr, [-.13 + i * .052, 0, .016], 10));
    const setDots = (n, bad) => dots.forEach((m, i) => { m.material = i < n ? (i === 5 && bad ? M.ledR : M.ledG) : M.dark; });
    const arms = [30, 90, 150, 210, 270, 330];
    const scan = u => { const a = K.lerp(30, 330, K.seg(u, .05, .95)); th(a); let n = 0; arms.forEach((p, i) => { if (a >= p - 4) n = i + 1; }); setDots(n, u >= .9); beam.material.opacity = Math.max.apply(null, arms.map(p => Math.max(0, 1 - Math.abs(a - p) / 9))) * .55; if (u >= .9) beam.material.color.setHex(0xff4040), beam.material.emissive.setHex(0xff2020); else beam.material.color.setHex(0x58b6ff), beam.material.emissive.setHex(0x3f9fff); };
    return {
      reset() { k.reset(); th(30); idle(); setDots(0); beam.material.opacity = 0; },
      steps: [
        { t: 'Approach', c: 'The drone lands inside the inspection ring; the camera carriage waits at the side.', d: 3, f: u => { th(30); idle(); setDots(0); k.appr(u); } },
        { t: 'Lock', c: 'Two bars square the drone up and the props stop.', d: 1.3, f: u => { th(30); k.lock(u); } },
        { t: 'Scan props', c: 'The camera rides round the ring and checks each of the six props; five pass, the sixth shows a chipped tip.', d: 3.4, f: u => { k.hold(); k.place(1); idle(); crack.visible = true; scan(u); } },
        { t: 'Swap prop', c: 'The gripper lifts the damaged blade into a bin, takes a fresh one from the tray and fits it.', d: 4, f: u => { k.hold(); k.place(1); th(330); beam.material.opacity = 0; setDots(6, u < .81); gripF(u); if (u >= .81) setDots(6, false); } },
        { t: 'Drop parcel', c: 'Hatch opens, box lowers into the locker.', d: 1.6, f: u => { th(330); idle(); setDots(6, false); k.drop(u); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.2, f: u => k.pull(u) },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2, f: u => k.swap(u) },
        { t: 'Release', c: 'Bars retract and the drone leaves with six good props.', d: 2.4, f: u => k.release(u) },
      ]
    };
  }
});
