// G06 - best-case detail: customer-facing front (status screen, PIN door, light ring around the pad).
DL.add({
  id: 'G06', fam: 'G', round: 2, from: ['A02', 'C01', 'C10'], name: 'Customer front and light ring', tag: 'A light ring shows the dock state, a status screen and a PIN keypad sit on the front, and the glass locker door opens for the customer.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'weather'], auto: 5, wild: 3, cost: 50000, turn: 55, person: false,
  foot: [2.4, 1.8], h: 0.9, poc: 'Plywood dock with a glass-fronted drawer, a cheap tablet as screen and a strip of LED tape round the pad.',
  pros: ['Customer sees at a glance whether the drone is landing, swapping or ready', 'PIN door is safe: nobody can reach the pad or props', 'Ring works as a visible landing aid for the drone camera too'], cons: ['Customer area needs a clear 1.5 m in front', 'Screen and keypad need weatherproofing and sun-readable brightness', 'One locker only; two orders need a wait'],
  hero: .75, cam: [3.0, 2.0, 4.4], look: [0, .6, .5],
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
    const k = mkKit(world, { DY: .8, plinth: false }), DY = k.DY, base = k.base, cx = k.cx;
    // body with a front cavity (the locker)
    K.box(1.9, DY - .05, .55, M.dark, base, [0, (DY - .05) / 2, -.575]);
    [-1, 1].forEach(s => K.box(.65, DY - .05, 1.7, M.dark, base, [s * .625, (DY - .05) / 2, 0]));
    K.box(.6, .1, 1.15, M.steel, base, [0, .05, .275]);
    const door = K.group(base, [-.3, .43, .86]); K.box(.6, .62, .02, M.glass, door, [.3, 0, 0]); K.box(.6, .03, .03, M.accent, door, [.3, .31, 0]); K.box(.6, .03, .03, M.accent, door, [.3, -.31, 0]); K.box(.03, .62, .03, M.accent, door, [.585, 0, 0]);
    const scr = K.screen(.5, .32, base, [.625, .5, .875]), sf = scr.children[1];
    const kp = K.group(base, [-.625, .5, .87]); K.box(.4, .34, .03, M.dark, kp, [0, 0, 0]);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) K.box(.07, .05, .012, M.steel, kp, [(c - 1) * .09, -.1 + (3 - r) * .06 - .07, .02]);
    const pinLed = K.sphere(.02, M.ledO.clone(), kp, [0, .13, .02], 10);
    const ringM = K.mat(0x58b6ff, { emissive: 0x3f9fff, emissiveIntensity: 1.3 }), ring = K.torus(.74, .012, ringM, base, [0, DY + .012, 0], [Math.PI / 2, 0, 0]);
    const setS = (c, ph = 0) => { const h = { b: 0x58b6ff, o: 0xff9a2f, g: 0x2fff8a }[c]; ringM.color.setHex(h); ringM.emissive.setHex(h); ringM.emissiveIntensity = 1.1 + .5 * Math.sin(ph * 12); sf.material = { b: M.ledB, o: M.ledO, g: M.ledG }[c]; };
    const push = K.box(.5, .2, .02, M.accent, world, [0, 0, 0]), cust = K.person(world, [0, 0, 2.7], Math.PI);
    const BY = .225, LY = V.box.y + DY;
    const boxAt = (y, z) => K.toWorld(cx, d.box, [0, y, z]);
    const dropB = u => { k.place(1); k.hold(); k.led(1); k.hatch(K.seg(u, 0, .2) * (1 - K.seg(u, .85, 1))); boxAt(K.lerp(LY, BY, K.seg(u, .2, .8)), 0); push.position.set(0, BY, -.2); };
    const slideB = u => { k.place(1); k.hold(); const z = .55 * K.seg(u, 0, 1); boxAt(BY, z); push.position.set(0, BY, z - .18); };
    const pickup = u => {
      const cz = u < .3 ? K.lerp(2.7, 1.4, K.seg(u, 0, .3)) : u < .8 ? 1.4 : K.lerp(1.4, 2.7, K.seg(u, .8, 1));
      cust.position.set(0, 0, cz); push.position.set(0, BY, .37);
      const o = K.seg(u, .5, .65) * (1 - K.seg(u, .75, .85)); door.rotation.y = -1.5 * o;
      pinLed.material = u > .5 ? M.ledG : M.ledO;
      if (u < .6) boxAt(BY, .55); else if (u < .7) boxAt(BY, K.lerp(.55, .8, K.seg(u, .6, .7))); else boxAt(K.lerp(BY + 0, .95, K.seg(u, .7, .78)), cz - .3 + (u < .7 ? 0 : 0));
      if (u >= .7) d.box.position.z = Math.max(cz - .3, .8 * (1 - K.seg(u, .7, .78)) + (cz - .3) * K.seg(u, .7, .78));
    };
    return {
      reset() { k.reset(); door.rotation.y = 0; cust.position.set(0, 0, 2.7); push.position.set(0, BY, -.2); setS('b'); pinLed.material = M.ledO; },
      steps: [
        { t: 'Approach', c: 'Blue ring and screen: drone incoming. The customer already got a message.', d: 3, f: u => { setS('b', u); k.appr(u); } },
        { t: 'Lock', c: 'Ring turns orange: two bars square the drone up and the props stop.', d: 1.3, f: u => { setS('o', u); k.lock(u); } },
        { t: 'Drop parcel', c: 'Hatch opens and the box lowers into the locker behind the glass door.', d: 1.8, f: u => { setS('o', u); dropB(u); } },
        { t: 'Slide to door', c: 'A pusher slides the box forward to the customer door; the screen says parcel ready.', d: 1.3, f: u => { setS(u > .6 ? 'g' : 'o', u); k.hatch(0); slideB(u); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.2, f: u => { setS('g', u); k.pull(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2, f: u => { setS('g', u); k.swap(u); } },
        { t: 'Customer pickup', c: 'The customer keys the PIN, the glass door opens and the box is taken; the door closes again.', d: 3.4, f: u => { setS('g', u); pickup(u); } },
        { t: 'Release', c: 'Ring flashes green, then blue: bars retract and the drone flies off.', d: 2.4, f: u => { setS(u < .5 ? 'g' : 'b', u); pickup(1); k.release(u); } },
      ]
    };
  }
});
