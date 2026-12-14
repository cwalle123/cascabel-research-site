// E04 – yaw turntable (A06) + robot arm (B03) + cubby rack (C09): the arm swaps the pack AND files the parcel in a customer cubby.
DL.add({
  id: 'E04', fam: 'E', round: 2, from: ['A06', 'B03', 'C09'], name: 'Turntable, arm & cubbies',
  tag: 'A locked turntable turns the drone to face one robot arm; the arm swaps the pack and files the parcel into a customer cubby.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi', 'weather'], auto: 5, wild: 4, cost: 68000, turn: 55,
  foot: [2.6, 2.4], h: 1.6, poc: 'Plywood turntable turned by hand, a hobby 6-axis arm on a post, and a six-cell wooden rack for packs and parcels.',
  pros: ['Lands nose-to-wind, then turns to face the arm', 'One arm does both pack and parcel', 'Six parcel cubbies for customers'], cons: ['Arm in the middle of the dock is the busiest part', 'Box must slide out sideways along its rails', 'Largest footprint of the hybrids'],
  hero: .55, cam: [3.4, 2.8, 3.8], look: [.9, .7, -.2],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .9, CY = DY + V.cas.y, Yb = DY + .175, RY0 = 2.3, LZ = .07;
    const base = K.group(world), spare = K.cassette(world);
    const path = (pts, u) => { const n = pts.length - 1, x = K.clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return K.lerp3(pts[i], pts[i + 1], K.ease(x - i)); };
    // ---- turntable (A06) ----
    K.cyl(.62, .7, DY - .08, M.dark, base, [0, (DY - .08) / 2, 0]);
    K.torus(.8, .025, M.accent, base, [0, DY - .05, 0], [Math.PI / 2, 0, 0]);
    const tt = K.group(world);
    K.cyl(.78, .78, .05, M.alu, tt, [0, DY - .025, 0], null, 48);
    K.box(.5, .004, .1, M.accent, tt, [.5, DY + .002, 0]); K.cone(.08, .14, M.accent, tt, [.68, DY + .004, 0], [0, 0, -Math.PI / 2]).scale.y = .6;
    [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, tt, [0, DY + .03, s * .25 + w * .045], [w * .5, 0, 0])));
    const hs = []; [-1, 1].forEach(s => [-.24, .24].forEach(x => { K.box(.05, .07, .03, M.dark, tt, [x, DY + .035, s * .36]); const hg = K.group(tt, [x, DY + .045, s * .34]); K.box(.04, .025, .12, M.accent, hg, [0, 0, -s * .06]); K.box(.04, .04, .02, M.accent, hg, [0, -.02, -s * .11]); hs.push([hg, s]); }));
    const hooks = c => hs.forEach(([g, s]) => g.rotation.x = s * Math.PI / 2 * (1 - c));
    const ledr = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; ledr.push(K.sphere(.012, M.ledB.clone(), base, [Math.cos(a) * .8, DY - .05, Math.sin(a) * .8], 8)); }
    const glow = (k, c) => ledr.forEach((l, i) => K.glow(l, k * (.4 + .6 * ((i / 24 + c) % 1))));
    const place = (ry, lz, y) => { tt.rotation.y = ry; K.dronePose(d, [Math.sin(ry) * lz, y, Math.cos(ry) * lz], ry, 0); };
    // ---- rack plinth + robot arm (B03) ----
    const BX = 1.05, L1 = .7, L2 = .7, SY = DY + .4, R = .8;
    K.box(1.3, DY - .03, 2.5, M.dark, base, [1.2, (DY - .03) / 2, 0]); K.box(1.3, .02, 2.5, M.alu, base, [1.2, DY - .04, 0]);
    K.cyl(.14, .16, .28, M.dark, base, [BX, DY + .11, 0]);
    const A = K.group(base, [BX, DY + .25, 0]); K.cyl(.12, .12, .06, M.accent, A, [0, 0, 0]); K.box(.12, .15, .12, M.white, A, [0, .075, 0]);
    const sh = K.group(A, [0, .15, 0]); K.cyl(.06, .06, .1, M.accent, sh, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(L1, .07, .08, M.white, sh, [L1 / 2, 0, 0]);
    const el = K.group(sh, [L1, 0, 0]); K.cyl(.05, .05, .1, M.accent, el, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(L2, .05, .03, M.white, el, [L2 / 2, 0, 0]);
    const wr = K.group(el, [L2, 0, 0]); K.cyl(.035, .035, .05, M.accent, wr, [0, 0, 0], [Math.PI / 2, 0, 0]);
    K.box(.15, .04, .03, M.alu, wr, [.075, 0, 0]); K.box(.025, .075, .12, M.accent, wr, [.1625, 0, 0]);
    const arm = C => { const dx = C[0] - BX, dz = C[2], dist = Math.hypot(dx, dz), r = Math.max(.15, dist - .285), h = C[1] - SY;
      const D = Math.min(Math.hypot(r, h), L1 + L2 - .01), E = Math.acos(K.clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
      const al = Math.atan2(h, r) + Math.acos(K.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
      A.rotation.y = Math.atan2(-dz, dx); sh.rotation.z = al; el.rotation.z = -(Math.PI - E); wr.rotation.z = -(al - (Math.PI - E));
      return Math.atan2(dz, -dx); };
    const hand = (o, C) => K.toWorld(ctx, o, C, arm(C));
    const sp = (deg, y) => { const a = deg * Math.PI / 180; return { p: [BX + R * Math.cos(a), y, R * Math.sin(a)], ry: Math.PI - a, a }; };
    const slots = []; [60, 90, 120].forEach(g => [CY, CY + .14].forEach(y => slots.push(sp(g, y))));
    const SS = slots[0], SE = slots[4], bars = [];
    slots.forEach((s, i) => { K.box(.24, .01, .14, M.steel, base, [s.p[0], s.p[1] - .05, s.p[2]], [0, s.ry, 0]);
      const b = K.chargeBar(base, [BX + (R + .15) * Math.cos(s.a), s.p[1], (R + .15) * Math.sin(s.a)], [0, s.ry, 0], .08); b.set(i === 4 ? .02 : .9); bars.push(b);
      if (i !== 0 && i !== 4) K.cassette(base, s.p).rotation.set(0, s.ry, 0); });
    const back = s => [s.p[0] - .17 * Math.cos(s.a), s.p[1] + .1, s.p[2] - .17 * Math.sin(s.a)];
    const put = (o, s) => K.toWorld(ctx, o, s.p, s.ry);
    // ---- cubby rack (C09 idea, curved around the arm) ----
    const RC = .95, yc0 = DY + .18, yc1 = DY + .52;
    let tDoor, tLed;
    [-60, -90, -120].forEach(deg => [yc0, yc1].forEach(yc => {
      const a = deg * Math.PI / 180, cg = K.group(base, [BX + RC * Math.cos(a), yc, RC * Math.sin(a)], [0, Math.PI - a, 0]);
      K.box(.54, .02, .42, M.steel, cg, [0, -.145, 0]); K.box(.54, .02, .42, M.steel, cg, [0, .145, 0]);
      [-1, 1].forEach(s => K.box(.54, .29, .012, M.glass, cg, [0, 0, s * .21]));
      const dg = K.group(cg, [-.27, .135, 0]); K.box(.012, .27, .4, M.white, dg, [0, -.135, 0]); const led = K.sphere(.022, M.ledO.clone(), dg, [-.012, -.05, .14], 10);
      if (deg === -90 && yc === yc0) { tDoor = dg; tLed = led; } else if ((deg + yc * 7 | 0) % 3) K.parcel(cg, [0, -.02 + .0, 0], (deg === -60) ? M.cardboard : M.white);
    }));
    const Qt = [BX, yc0, -RC], Ct = [BX, yc0, -RC + .09], door = o => { tDoor.rotation.z = -1.4 * o; };
    const C0 = [.9, CY + .5, .5], W1 = [.75, CY + .08, 0], W2 = [.85, Yb + .1, -.25];
    const hold = () => place(0, 0, DY);
    const boxIn = s => { K.boxHome(d); d.box.position.x = s; };
    const boxCell = () => K.toWorld(ctx, d.box, Qt, Math.PI - (-Math.PI / 2));
    return {
      reset() { place(RY0, LZ, DY); hooks(0); glow(.3, 0); arm(C0); put(spare, SS); bars[4].set(.02); bars[0].set(.9); door(0); tLed.material = M.ledO.clone(); },
      steps: [
        { t: 'Approach', c: 'The turntable pre-turns to the wind; the drone lands nose-to-wind.', d: 2.8, f: u => { tt.rotation.y = RY0; K.approach(d, [Math.sin(RY0) * LZ, DY, Math.cos(RY0) * LZ], u, undefined, RY0); } },
        { t: 'Centre & hook', c: 'Skids settle on the V-rails and hooks fold over them.', d: 1.6, f: u => { place(RY0, LZ * (1 - K.seg(u, 0, .6)), DY); d.spin = 1 - K.seg(u, 0, .5); hooks(K.seg(u, .5, 1)); } },
        { t: 'Rotate', c: 'The locked table turns the drone until its pack and parcel face the arm.', d: 2, f: u => { hooks(1); place(RY0 * (1 - K.seg(u, 0, 1)), 0, DY); glow(1.3, u * 2); } },
        { t: 'Take parcel', c: 'The arm grips the parcel and slides it out along its rails.', d: 1.6, f: u => {
          hooks(1); hold(); const s = .5 * K.seg(u, .55, 1); arm(u < .55 ? path([C0, [.7, Yb + .1, .1], [.09, Yb, 0]], u / .55) : [.09 + s, Yb, 0]); boxIn(s); } },
        { t: 'File parcel', c: 'It carries the parcel into a free cubby; the customer is told.', d: 2.4, f: u => {
          hooks(1); hold(); const C = u < .57 ? path([[.59, Yb, 0], W2, [BX, yc0 + .12, -.45], Ct], K.seg(u, 0, .55)) : path([Ct, [BX, yc0 + .12, -.45], C0], K.seg(u, .6, 1));
          arm(C); if (u < .57) { const dx = C[0] - BX, dz = C[2], r = Math.hypot(dx, dz) || 1; K.toWorld(ctx, d.box, [C[0] + .09 * dx / r, C[1], C[2] + .09 * dz / r], arm(C)); } else boxCell();
          tLed.material = u > .6 ? M.ledG : M.ledO; door(K.seg(u, .75, 1)); } },
        { t: 'Pull pack', c: 'The arm clamps the pack handle and draws the old pack out.', d: 1.6, f: u => {
          hooks(1); hold(); boxCell(); tLed.material = M.ledG; door(1); put(spare, SS); const s = .5 * K.seg(u, .5, 1);
          arm(u < .5 ? path([C0, W1, [0, CY, 0]], u / .5) : [s, CY, 0]); K.casSlide(d, s); } },
        { t: 'Park & fetch', c: 'It parks the old pack on the shelf and brings back a charged one.', d: 3.4, f: u => {
          hooks(1); hold(); boxCell(); tLed.material = M.ledG; door(1);
          if (u < .45) { const v = u / .45, C = path([[.5, CY, 0], [1.0, CY + .2, .45], back(SE), SE.p], v); put(spare, SS); hand(d.cas, C); d.cas.rotation.y = arm(C); bars[4].set(v > .9 ? .12 : .02); }
          else { const v = (u - .45) / .55; put(d.cas, SE); bars[4].set(.12); const C = path([back(SE), [1.1, CY + .2, .5], back(SS), SS.p, back(SS), [1.0, CY + .15, .3], [.5, CY, 0]], v); arm(C); if (v < .5) put(spare, SS); else hand(spare, C); bars[0].set(v < .5 ? .9 : .02); } } },
        { t: 'Insert', c: 'The arm pushes the fresh pack home and retreats.', d: 1.8, f: u => {
          hooks(1); hold(); boxCell(); tLed.material = M.ledG; door(1); put(d.cas, SE); bars[4].set(.12); bars[0].set(.02); const s = .5 * (1 - K.seg(u, 0, .7));
          arm(u < .7 ? [s, CY, 0] : path([[0, CY, 0], W1, C0], K.seg(u, .7, 1)));
          if (u >= 1) { K.casHome(d); put(spare, SE); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { t: 'Release', c: 'Hooks open and the drone leaves; the customer collects the parcel.', d: 2.6, f: u => {
          hold(); arm(C0); put(spare, SE); bars[4].set(.12 + .2 * u); bars[0].set(.02); tLed.material = M.ledG; door(1); boxCell(); hooks(1 - K.seg(u, 0, .12)); K.depart(d, [0, DY, 0], u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
