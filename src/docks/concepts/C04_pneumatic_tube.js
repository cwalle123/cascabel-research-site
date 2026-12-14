// C04 – pneumatic tube sucks the box indoors.
DL.add({
  id: 'C04', fam: 'C', name: 'Pneumatic parcel tube', tag: 'The box drops into a glass tube and is sucked down and through the wall into the building.',
  func: ['land', 'package', 'shelter', 'weather'], auto: 5, wild: 5, cost: 64000, turn: 40,
  foot: [2.4, 2.4], h: 2.4, poc: 'A 0.5 m plastic duct with a shop-vac at the end; the box is pushed in by hand and pulled through.',
  pros: ['Box travels any route indoors', 'Fully sealed against rain and dust'], cons: ['Large blower and noise', 'Fragile parcels need cushioned carrier'],
  hero: .5, cam: [-2.2, 3.4, 7.0], look: [1.6, 1.0, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = 2.0, g = K.group(world), R = .9, Y2 = 1.55, XE = 3.0;
    const t = .08, Lx = 2.2, hx = .26, hz = .2;
    [-1, 1].forEach(s => { K.box(Lx, t, Lx / 2 - hz, K.M.alu, g, [0, DY - t / 2, s * (hz + (Lx / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, K.M.alu, g, [s * (hx + (Lx / 2 - hx) / 2), DY - t / 2, 0]); K.box(.7, .012, .05, K.M.accent, g, [0, DY + .006, s * V.skidZ]); K.box(.1, DY - .08, .1, K.M.dark, g, [s * 1.0, (DY - .08) / 2, 0]); });
    // tube path
    const P = []; for (let y = DY; y > Y2; y -= .1) P.push([0, y, 0]);
    for (let a = 0; a <= 1.0001; a += 1 / 14) { const th = Math.PI + a * Math.PI / 2; P.push([R + R * Math.cos(th), Y2 + R * Math.sin(th), 0]); }
    for (let x = R + .1; x <= XE; x += .2) P.push([x, Y2 - R, 0]);
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const LT = cum[cum.length - 1];
    const at = s => { s = K.clamp(s, 0, LT); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), a = P[i - 1], b = P[i]; return { p: K.lerp3(a, b, k), t: new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0).normalize() }; };
    K.tube(P, .36, K.M.glass, g);
    for (let s = .4; s < LT; s += 1.1) { const q = at(s), r = K.torus(.37, .018, K.M.steel, g, q.p); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.t); }
    // wall + building
    const WX = 1.9, WH = 2.4, Yt = Y2 - R;
    K.box(.14, WH, 1.7, K.M.glass, g, [WX, WH / 2, -1.25]); K.box(.14, WH, 1.7, K.M.glass, g, [WX, WH / 2, 1.25]);
    K.box(.14, WH - Yt - .4, .8, K.M.glass, g, [WX, Yt + .4 + (WH - Yt - .4) / 2, 0]); K.box(.14, Yt - .4, .8, K.M.glass, g, [WX, (Yt - .4) / 2, 0]);
    K.torus(.4, .04, K.M.accent, g, [WX, Yt, 0], [0, Math.PI / 2, 0]);
    K.box(1.8, .05, 3.2, K.M.concrete, g, [3.0, 0, 0]); K.box(.1, WH, 3.2, K.M.glass, g, [3.95, WH / 2, 0]);
    // blower + catch tray + screen
    const fan = K.group(g, [3.6, Yt, 0]); K.cyl(.34, .34, .3, K.M.dark, fan, [0, 0, 0], [0, 0, Math.PI / 2]);
    const blades = K.group(fan, [-.16, 0, 0]); [0, 1, 2].forEach(i => K.box(.02, .56, .1, K.M.accent, blades, [0, 0, 0], [i * Math.PI / 3, 0, 0]));
    const cap = K.box(.04, .74, .74, K.M.accent, g, [XE + .22, Yt, 0]);
    K.box(.7, .04, .5, K.M.steel, g, [XE - .2, Yt - .3, 0]);
    K.box(1.0, .7, 1.1, K.M.white, g, [XE - .3, .35 , -1.0]); const scr = K.screen(.4, .22, g, [XE - .3, .95, -.43], [0, 0, 0], K.M.ledB.clone()); const led = K.sphere(.04, K.M.ledO.clone(), g, [XE - .8, .75, -.5]);
    K.person(g, [3.1, 0, 1.1], Math.PI);
    // rings of airflow
    const rings = []; for (let i = 0; i < 6; i++) rings.push(K.torus(.3, .015, K.M.ledB, g, [0, -9, 0]));
    const dL = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, -.1]), dR = K.box(.26, .02, .2, K.M.steel, g, [0, DY - .1, .1]);
    const deck = [0, DY, 0], hatch = o => { dL.position.z = -.1 - o; dR.position.z = .1 + o; };
    const rest = sp => K.dronePose(d, deck, 0, sp);
    const bpos = s => { const q = at(s); K.toWorld(ctx, d.box, q.p); };
    const flow = (u, on) => rings.forEach((r, i) => { const q = at(((u * 2.2 + i / 6) % 1) * LT); r.visible = on; r.position.set(...q.p); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.t); });
    const s0 = DY - .3 + 0, sEnd = LT - .2, start = DY - (DY + V.box.y) ;
    return {
      reset() { hatch(0); cap.position.y = Yt; fan.rotation.x = 0; flow(0, false); led.material = K.M.ledO; },
      steps: [
        { t: 'Approach', c: 'The drone flies in and lands over the tube mouth.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Open hatch', c: 'Props stop and the tube hatch slides open.', d: 1.4, f: u => { rest(1 - K.seg(u, 0, .4)); hatch(.2 * K.seg(u, .4, 1)); } },
        { t: 'Release', c: 'The box is released and sinks into the tube.', d: 1.5, f: u => { rest(0); hatch(.2); K.toWorld(ctx, d.box, [0, K.lerp(DY + V.box.y, DY - .45, K.seg(u, 0, 1)), 0]); } },
        { t: 'Suction', c: 'The hatch seals and the blower sucks the box through the wall.', d: 3.6, f: u => { rest(0); hatch(.2 * (1 - K.seg(u, 0, .12))); const s = K.lerp(.45, LT - .45, K.seg(u, .1, 1)); bpos(s); blades.rotation.x = u * 40; flow(u, true); } },
        { t: 'Arrive', c: 'The end gate opens and the box rolls onto the catch tray.', d: 1.8, f: u => { rest(0); hatch(0); bpos(LT - .45); const o = K.seg(u, 0, .4); cap.position.y = Yt - .8 * o; K.toWorld(ctx, d.box, [XE - .45 + .5 * K.seg(u, .3, 1) , Yt - .22 + .0, 0]); blades.rotation.x = 40 + u * 6; led.material = u > .4 ? K.M.ledG : K.M.ledO; } },
        { t: 'Depart', c: 'The drone spins up and leaves; the box waits indoors.', d: 3, f: u => { hatch(0); cap.position.y = Yt - .8 * (1 - K.seg(u, .1, .4)); K.toWorld(ctx, d.box, [XE + .05, Yt - .22, 0]); led.material = K.M.ledG; K.depart(d, deck, u); d.spin = K.clamp(u * 5); } },
      ]
    };
  }
});
