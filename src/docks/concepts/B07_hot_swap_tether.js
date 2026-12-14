// B07 – Hot swap: a tether plug keeps the drone alive on dock power while a two-bay shuttle swaps the cassette.
DL.add({
  id: 'B07', fam: 'B', name: 'Hot-swap tether', tag: 'A plug powers the drone on the ground so it never reboots during the pack swap.',
  func: ['land', 'center', 'lock', 'battery', 'charge'], auto: 5, wild: 4, cost: 49000, turn: 40,
  foot: [2.6, 1.5], h: 1.1, poc: 'Keep the drone on a bench power supply with a wire; swap the pack by hand with the drone still powered.',
  pros: ['No reboot, GPS lock and mission data survive', 'Dock can run a full self-test while plugged'], cons: ['Extra connector on the drone and a moving plug arm', 'Power hand-over electronics are demanding'],
  hero: .5, cam: [.8, 1.6, 3.4], look: [.1, .85, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = .5, CY = DY + V.cas.y, M = K.M;
    const deck = [0, DY, 0], deckOff = [.05, DY, .04];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const pad = (x0, x1, dz, solid = true) => {
      if (solid) K.box(x1 - x0, DY - .02, dz, M.dark, base, [(x0 + x1) / 2, (DY - .02) / 2, 0]);
      K.box(x1 - x0, .02, dz, M.alu, base, [(x0 + x1) / 2, DY - .01, 0]);
      K.marker(.46, base, [0, DY, 0]);
      [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    };
    const mkHook = (par) => {
      const g = K.group(par || base), h = K.box(.03, .05, .05, M.accent, g, [0, CY, 0]), r = K.box(1, .016, .016, M.accent, g, [0, CY, 0]);
      return (x, x0, z) => { g.visible = x != null; if (x == null) return; g.position.z = z || 0; h.position.x = x; span(r, x0, x); };
    };
    const path = (pts, u) => { const n = pts.length - 1, x = K.clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return K.lerp3(pts[i], pts[i + 1], K.ease(x - i)); };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const S = {
      appr: c => ({ t: 'Approach', c: c || 'The drone flies in and spots the pad marker.', d: 3, f: u => K.approach(d, deckOff, u) }),
      ctr: c => ({ t: 'Centre', c: c || 'Skids slide down the V-rails and the props stop.', d: 1.2, f: u => K.dronePose(d, K.lerp3(deckOff, deck, K.ease(u)), 0, 1 - K.seg(u, 0, .6)) }),
      lift: c => ({ t: 'Lift off', c: c || 'Props spin up and the drone leaves with a fresh pack.', d: 3, f: u => { K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } }),
    };

    pad(-1.3, 1.4, 1.5);
    const bays = K.group(base, [.86, 0, 0]);
    [0, .28].forEach(z => { K.box(.24, .02, .14, M.steel, bays, [0, CY - .055, z]); K.box(.22, .01, .012, M.accent, bays, [0, CY - .042, z - .07]); K.box(.22, .01, .012, M.accent, bays, [0, CY - .042, z + .07]); });
    K.box(.3, .02, .7, M.dark, bays, [0, CY - .075, .14]); K.box(.2, CY - DY - .09, .5, M.white, bays, [0, (DY + CY - .09) / 2, .14]);
    const bars = [K.chargeBar(bays, [0, CY - .1, .0 + .08], [0, 0, 0], .15), K.chargeBar(bays, [0, CY - .1, .28 + .08], [0, 0, 0], .15)];
    K.box(.22, .09, .2, M.white, base, [1.2, CY, 0]);
    K.box(.1, .8, .1, M.dark, base, [-1.0, DY + .4, 0]); K.box(.2, .1, .14, M.accent, base, [-1.0, DY + .82, 0]);
    const plug = K.box(.06, .05, .05, M.accent, base, [0, 0, 0]), led = K.sphere(.014, M.ledG.clone(), base, [0, 0, 0]);
    const cable = K.tube([[-1, DY + .8, 0], [-.6, DY + .5, 0], [-.3, DY + .31, 0]], .012, M.dark, base);
    const pl = k => { const p = K.lerp3([-.75, DY + .55, 0], [-.255, DY + .31, 0], k); plug.position.set(...p); led.position.set(p[0], p[1] + .04, p[2]);
      cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1, DY + .8, 0], [-1.0 + .3 + .2 * k, DY + .8 - .3 * (1 - k), 0], [p[0] - .12, p[1] + .05 * (1 - k), 0], p].map(a => new THREE.Vector3(...a))), 24, .012, 8, false);
      K.glow(led, k > .98 ? 2 : .2); };
    const sp = spare; sp.rotation.set(0, 0, 0);
    const hk = mkHook(), H = x => hk(x, 1.1);
    const sb = z => { bays.position.z = z; bars[0].set(z < -.1 ? .12 : .02); bars[1].set(z < -.1 ? .02 : 1); };
    return {
      reset() { sb(0); H(1.0); pl(0); K.toWorld(ctx, sp, [.86, CY, .28]); },
      steps: [
        S.appr(), S.ctr(),
        { t: 'Plug in', c: 'A power plug arm docks with the drone; it now runs on dock power.', d: 1.6, f: u => { hold(); sb(0); pl(K.seg(u, 0, 1)); K.toWorld(ctx, sp, [.86, CY, .28]); } },
        { t: 'Pull', c: 'The hook pulls the old pack into the empty bay while the drone stays awake.', d: 2.2, f: u => {
          hold(); pl(1); sb(0); K.toWorld(ctx, sp, [.86, CY, .28]); const s = .86 * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Slide bays', c: 'The bay shuttle slides sideways to bring the charged pack in line.', d: 1.6, f: u => {
          hold(); pl(1); H(K.lerp(.985, 1, K.seg(u, 0, .2))); const z = -.28 * K.seg(u, .15, 1); sb(z); K.toWorld(ctx, d.cas, [.86, CY, z]); K.toWorld(ctx, sp, [.86, CY, .28 + z]); } },
        { t: 'Insert', c: 'The hook pushes the fresh pack in; contacts mate without a reboot.', d: 2.2, f: u => {
          hold(); pl(1); sb(-.28); K.toWorld(ctx, d.cas, [.86, CY, -.28]);
          const s = .86 * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(1, .985, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, 1, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); K.toWorld(ctx, sp, [.86, CY, -.28]); } else K.toWorld(ctx, sp, [s, CY, 0]); } },
        { t: 'Unplug', c: 'The plug lets go; the drone is already on its new battery.', d: 1.2, f: u => { hold(); sb(-.28); H(1); K.toWorld(ctx, sp, [.86, CY, -.28]); pl(1 - K.seg(u, 0, 1)); } },
        { ...S.lift('Old pack charges in the bay; the drone leaves.'), f: u => { hold(); sb(-.28); H(1); K.toWorld(ctx, sp, [.86, CY, -.28]); pl(0); bars[0].set(.12 + .2 * u); S.lift().f(u); } },
      ]
    };
  }
});
