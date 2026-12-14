// G03 - best-case detail: chilled battery cabinet + thermal check of every pack that is pulled or inserted (Aruba heat).
DL.add({
  id: 'G03', fam: 'G', round: 2, from: ['B02', 'A02'], name: 'Chilled pack cabinet', tag: 'Chilled air flows over the stored packs; an infrared gate checks every pack, so a hot pack is parked to cool before it is reused.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'weather'], auto: 5, wild: 3, cost: 54000, turn: 58,
  foot: [2.5, 1.8], h: 1.7, poc: 'A small cooler box with a computer fan over the packs and a handheld IR thermometer read before each insertion.',
  pros: ['Packs live at about 20 C even at 38 C ambient, so they last longer and charge faster', 'Hot pack from the flight is cooled before reuse', 'Thermal gate refuses a pack that is too hot or too cold'], cons: ['Chiller draws power (about 150 W) and needs service', 'Cabinet is taller than a plain magazine', 'Condensation must drain away'],
  hero: .5, cam: [.5, 1.7, 2.9], look: [.6, .95, 0],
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
    const k = mkKit(world, { mag: false }), DY = k.DY, Y = k.Y, MXW = k.MXW, base = k.base, spare = k.spare;
    // cabinet: three rows of packs, glass sides, chiller on top
    K.box(.4, Y - .2, .62, M.dark, base, [MXW + .01, (Y - .2) / 2, 0]);
    [-.15, -.05, .05, .15].forEach(dy => K.box(.38, .012, .6, M.white, base, [MXW + .01, Y + dy, 0]));
    K.box(.02, .34, .62, M.white, base, [MXW + .2, Y, 0]);
    [-1, 1].forEach(s => K.box(.38, .34, .012, M.glass, base, [MXW + .01, Y, s * .31]));
    [-.1, .1].forEach(dy => [-1, 1].forEach(s => K.cassette(base, [MXW, Y + dy, s * .16])));
    const chill = K.box(.4, .2, .62, M.white, base, [MXW + .01, Y + .27, 0]); K.box(.402, .03, .622, M.blue, base, [MXW + .01, Y + .2, 0]);
    K.torus(.14, .015, M.steel, base, [MXW + .01, Y + .375, 0], [Math.PI / 2, 0, 0]);
    const fan = K.group(base, [MXW + .01, Y + .372, 0]); for (let i = 0; i < 4; i++) K.box(.26, .006, .05, M.dark, fan, [0, 0, 0], [0, i * Math.PI / 4, 0]);
    k.bar = K.chargeBar(base, [MXW - .2, Y + .27, 0], [0, Math.PI / 2, 0], .4);
    // cold airflow streaks (rows) and down the back duct
    const am = K.mat(0x58b6ff, { transparent: true, opacity: .75, emissive: 0x3f9fff, emissiveIntensity: .8, depthWrite: false });
    const air = []; for (let r = -1; r <= 1; r++) [-1, 1].forEach(s => { for (let j = 0; j < 3; j++) air.push({ m: K.box(.07, .006, .012, am, world, [0, 0, 0]), y: Y + r * .1 + .045, z: s * .16 + (j - 1) * .03, o: j * .33 + (r + 1) * .1 + (s > 0 ? .17 : 0), h: 0 }); });
    for (let j = 0; j < 4; j++) air.push({ m: K.box(.012, .07, .012, am, world, [0, 0, 0]), z: (j - 1.5) * .12, o: j * .25, h: 1 });
    air.forEach(a => a.m.castShadow = false);
    const airF = (ph, on) => air.forEach(a => { const f = (ph + a.o) % 1; a.m.visible = on; if (a.h) a.m.position.set(MXW + .17, Y + .15 - f * .3, a.z); else a.m.position.set(MXW + .17 - f * .34, a.y, a.z); });
    // thermal gate
    const GX = .58, gate = K.group(base, [GX, 0, 0]);
    [-1, 1].forEach(s => K.box(.04, .56, .04, M.dark, gate, [0, DY + .28 - .0, s * .29]));
    K.box(.05, .04, .62, M.dark, gate, [0, Y + .19, 0]); K.sphere(.025, M.ledB, gate, [0, Y + .16, 0]);
    const plane = K.box(.006, .3, .56, K.mat(0xff9a2f, { transparent: true, opacity: .0, depthWrite: false, emissive: 0xff7a1a, emissiveIntensity: .6 }), gate, [0, Y, 0]); plane.castShadow = false;
    const scr = K.screen(.3, .16, base, [GX, Y + .3, 0]), tb = K.chargeBar(base, [GX, Y + .3, .02], [0, 0, 0], .24), tf = tb.g.children[1];
    tf.material = tf.material.clone();
    const reading = v => { tb.set(v); const hot = v > .6; tf.material.color.setHex(hot ? 0xff4040 : 0x2fff8a); tf.material.emissive.setHex(hot ? 0xff2020 : 0x2fff8a); };
    // heat overlays on the two moving packs
    const hm = () => K.mat(0xff3030, { transparent: true, opacity: .8, depthWrite: false }), ovD = K.box(.19, .004, .1, hm(), d.cas, [0, V.cas.h / 2 + .003, 0]), ovS = K.box(.19, .004, .1, hm(), spare, [0, V.cas.h / 2 + .003, 0]);
    ovD.castShadow = ovS.castShadow = false;
    hook(() => { if (ovD.parent) ovD.parent.remove(ovD); });
    const heat = (ov, t, vis) => { ov.visible = vis; ov.material.color.setHSL((1 - t) * .62, 1, .5); };
    const gateF = (px) => { plane.material.opacity = .45 * Math.max(0, 1 - Math.abs(px - GX) / .09); };
    return {
      reset() { k.reset(); airF(0, true); gateF(5); reading(.2); heat(ovD, .9, false); heat(ovS, .1, true); },
      steps: [
        { t: 'Approach', c: 'Aruba afternoon, 38 C. The pack cabinet hums: chilled air flows over the stored packs.', d: 3, f: u => { airF(u, true); heat(ovD, .9, false); heat(ovS, .1, true); k.appr(u); } },
        { t: 'Lock', c: 'Two bars square the drone up and the props stop.', d: 1.4, f: u => { airF(1 + u, true); k.lock(u); } },
        { t: 'Drop parcel', c: 'Hatch opens, box lowers into the locker.', d: 1.8, f: u => { airF(2 + u, true); k.drop(u); } },
        { t: 'Pull and scan', c: 'The hot flight pack slides out; the thermal overlay shows it glowing red.', d: 1.8, f: u => { airF(3 + u, true); k.pull(u); heat(ovD, .92, u > .3); reading(.2); } },
        { t: 'Swap, thermal gate', c: 'Both packs pass the infrared gate: old pack reads hot (red), fresh pack reads cool (green).', d: 3, f: u => {
          airF(4 + u, true); k.swap(u);
          const a = d.cas.position.x, b = spare.position.x; // before the end-of-swap identity swap, d.cas is the old pack
          if (u >= 1) { heat(ovD, .1, false); heat(ovS, .92, true); gateF(5); reading(.28); }
          else { heat(ovD, .92, true); heat(ovS, .1, true); gateF(Math.abs(a - GX) < Math.abs(b - GX) ? a : b); reading(u < .42 ? .92 : .28); }
        } },
        { t: 'Cool down', c: 'The hot pack is parked in a cooled bay; its glow fades red to blue before it is ever reused.', d: 2.4, f: u => { airF(5 + u * 2, true); k.swap(1); heat(ovD, .1, false); heat(ovS, K.lerp(.92, .12, K.seg(u, 0, 1)), true); reading(.28); k.bar.set(.12 + .6 * u); } },
        { t: 'Release', c: 'Bars retract; the drone leaves on a cool, fresh pack.', d: 2.6, f: u => { airF(7 + u, true); heat(ovD, .1, false); heat(ovS, .12, true); k.swap(1); k.release(u); } },
      ]
    };
  }
});
