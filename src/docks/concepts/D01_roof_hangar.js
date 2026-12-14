// D01 – Rooftop full-auto hangar: clamshell roof, centring rails, gantry swapper, under-floor parcel conveyor.
DL.add({
  id: 'D01', fam: 'D', name: 'Rooftop robo-hangar', tag: 'Clamshell roof opens, drone lands on rails, a gantry swaps the pack while a conveyor under the floor swaps the parcel.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter', 'weather', 'multi'], auto: 5, wild: 4, cost: 148000, turn: 80,
  ground: 'roof', foot: [3.6, 2.8], h: 1.9, person: [-2.6, 1.7],
  poc: 'Plywood shed with a hand-lifted lid, two wooden skid rails, a hand-swapped cassette and a parcel shelf under the deck.',
  pros: ['Fully sheltered, drone never idles in rain or sun', 'Pack and parcel swapped in one visit', 'Rack charges spare packs between flights'],
  cons: ['Heavy roof loads and a lot of hardware', 'Many actuators to service', 'Needs building-owner permission'],
  hero: .5, cam: [2.6, 4.0, 4.4], look: [.3, .7, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .6, dk = [0, DY, 0];
    const base = K.group(world);
    const spare = K.cassette(world), box2 = K.parcel(world);
    const pos = o => o.parent === world ? [o.position.x, o.position.y, o.position.z] : [dk[0] + o.position.x, dk[1] + o.position.y, dk[2]];
    const swap = (u, oldOut, spF) => {
      const sl = [dk[0] + .3, dk[1] + V.cas.y, dk[2]], hm = [dk[0], dk[1] + V.cas.y, dk[2]];
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, oldOut); return; }
      if (u < .3) { K.casSlide(d, .3 * K.seg(u, 0, .3)); K.toWorld(ctx, spare, spF); }
      else if (u < .55) { K.toWorld(ctx, d.cas, K.lerp3(sl, oldOut, K.seg(u, .3, .55))); K.toWorld(ctx, spare, spF); }
      else { K.toWorld(ctx, d.cas, oldOut); K.toWorld(ctx, spare, u < .8 ? K.lerp3(spF, sl, K.seg(u, .55, .8)) : K.lerp3(sl, hm, K.seg(u, .8, 1))); }
    };
    const exch = (u, dn, outP, inF) => {
      const hm = [dk[0], dk[1] + V.box.y, dk[2]], lo = [dk[0], dk[1] + V.box.y - dn, dk[2]];
      if (u >= 1) { K.boxHome(d); K.toWorld(ctx, box2, outP); return; }
      if (u < .3) { K.toWorld(ctx, d.box, K.lerp3(hm, lo, K.seg(u, 0, .3))); K.toWorld(ctx, box2, inF); }
      else if (u < .6) { K.toWorld(ctx, d.box, K.lerp3(lo, outP, K.seg(u, .3, .6))); K.toWorld(ctx, box2, inF); }
      else { K.toWorld(ctx, d.box, outP); K.toWorld(ctx, box2, u < .8 ? K.lerp3(inF, lo, K.seg(u, .6, .8)) : K.lerp3(lo, hm, K.seg(u, .8, 1))); }
    };
    // ---- structure ----
    K.box(3.6, .06, 2.8, M.concrete, base, [0, .03, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.1, 1.64, .1, M.steel, base, [sx * 1.75, .88, sz * 1.35])));
    K.box(3.5, 1.5, .02, M.glass, base, [0, .8, -1.35]); K.box(.02, 1.5, 2.7, M.glass, base, [-1.75, .8, 0]); K.box(.02, 1.5, 2.7, M.glass, base, [1.75, .8, 0]);
    K.box(3.6, .06, .06, M.accent, base, [0, 1.68, -1.35]); K.box(3.6, .06, .06, M.accent, base, [0, 1.68, 1.35]);
    // conveyor + shelves for parcels (z axis)
    K.box(.5, .06, 2.4, M.dark, base, [0, .09, 0]);
    for (let i = -5; i <= 5; i++) K.box(.46, .01, .03, M.accent, base, [0, .125, i * .2]);
    K.box(.7, .04, .5, M.steel, base, [0, .1, 1.05]); K.box(.7, .04, .5, M.steel, base, [0, .1, -1.05]);
    K.screen(.3, .12, base, [0, .55, 1.3], [0, 0, 0], M.ledG);
    // deck rails under the skids, with legs, flared guides
    [-1, 1].forEach(s => {
      K.box(1.7, .06, .12, M.alu, base, [0, .57, s * .25]);
      [-1, 1].forEach(sx => K.box(.1, .51, .12, M.steel, base, [sx * .8, .3, s * .25]));
      [-1, 1].forEach(sx => K.box(.3, .05, .02, M.accent, base, [sx * .72, .63, s * .33], [0, -s * sx * .3, 0]));
    });
    const jaws = [];
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => jaws.push({ sx, m: K.box(.05, .06, .07, M.accent, base, [sx * .5, .64, sz * .25]) })));
    // battery rack (+x)
    K.box(.04, .6, 1.0, M.dark, base, [1.52, .95, 0]); [-1, 1].forEach(s => K.box(.05, .9, .05, M.steel, base, [1.52, .5, s * .5]));
    K.box(.45, .03, .9, M.steel, base, [1.3, .92, 0]); K.box(.45, .03, .9, M.steel, base, [1.3, 1.12, 0]);
    K.cassette(base, [1.3, .98, -.3]); K.cassette(base, [1.3, 1.18, -.3]);
    const bars = [-.3, 0, .3].map(z => K.chargeBar(base, [1.495, 1.3, z], [0, -Math.PI / 2, 0], .2));
    // gantry boom + hand
    K.box(1.0, .06, .08, M.steel, base, [1.25, 1.52, 0]); K.box(.1, .6, .1, M.steel, base, [1.72, 1.2, 0]);
    const boom = K.box(1, .04, .05, M.accent, base, [0, 1.5, 0]);
    const rod = K.box(.025, 1, .025, M.steel, base, [0, 1, 0]), hand = K.box(.05, .08, .14, M.accent, base, [0, 1, 0]);
    const grip = (x, y) => { hand.position.set(x, y, 0); rod.scale.y = 1.47 - y - .04; rod.position.set(x, (1.47 + y + .04) / 2, 0); const L = 1.75 - x; boom.scale.x = L; boom.position.x = x + L / 2; };
    const park = () => grip(1.62, 1.35);
    // clamshell roof
    const mkHalf = s => { const p = K.group(base, [0, 1.7, s * 1.35]); K.box(3.6, .04, 1.4, M.glass, p, [0, 0, -s * .7]); K.box(3.6, .06, .06, M.white, p, [0, 0, -s * 1.38]); K.box(.06, .06, 1.4, M.white, p, [-1.77, 0, -s * .7]); K.box(.06, .06, 1.4, M.white, p, [1.77, 0, -s * .7]); K.box(3.6, .03, .04, M.ledB, p, [0, .03, -s * 1.38]); return p; };
    const rA = mkHalf(1), rB = mkHalf(-1);
    const roof = o => { const a = 1.4 * K.ease(o); rA.rotation.x = a; rB.rotation.x = -a; };
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    const deck = [dk[0], DY, dk[2]];
    const outB = [0, .245, -1.05], inB = [0, .245, 1.05], rackOld = [1.3, .98, 0], rackSp = [1.3, 1.18, 0];
    return {
      reset() { roof(0); clamp(0); park(); K.toWorld(ctx, spare, rackSp); K.toWorld(ctx, box2, inB); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Roof opens', c: 'The clamshell roof folds open as the drone nears.', d: 2.2, f: u => roof(u) },
        { t: 'Approach', c: 'Drone descends through the open roof onto the rails.', d: 3.2, f: u => { roof(1); K.approach(d, deck, u, [-6, 5, -3]); } },
        { t: 'Centre and lock', c: 'Rails centre the skids and four jaws clamp them.', d: 1.8, f: u => { roof(1); K.dronePose(d, [0, DY + .03 * (1 - K.seg(u, 0, .5)), 0], 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .5, 1)); } },
        { t: 'Swap pack', c: 'The gantry hand pulls the old cassette and inserts a fresh one.', d: 4.2, f: u => {
          roof(1); clamp(1); K.dronePose(d, dk, 0, 0);
          if (u < .12) { const v = K.seg(u, 0, .12); grip(K.lerp(1.62, .19, v), K.lerp(1.35, .98, v)); swap(0, rackOld, rackSp); return; }
          const uu = (u - .12) / .88; swap(uu, rackOld, rackSp);
          const o = uu < .55 ? d.cas : spare, p = pos(o); grip(uu >= 1 ? dk[0] + .19 : p[0] + .19, uu >= 1 ? .98 : p[1]);
          bars.forEach((b, i) => b.set(i === 1 ? .35 + .65 * (1 - K.seg(uu, .5, 1)) * 0 + .3 * K.seg(uu, .55, 1) : 1));
        } },
        { t: 'Swap parcel', c: 'Parcel drops to the conveyor; a new one rides up into the drone.', d: 3.8, f: u => {
          roof(1); clamp(1); K.dronePose(d, dk, 0, 0); swap(1, rackOld, rackSp);
          const v = K.seg(u, 0, .25); grip(K.lerp(dk[0] + .19, 1.62, v), K.lerp(.98, 1.35, v));
          exch(u, .53, outB, inB);
        } },
        { t: 'Release', c: 'Jaws open, props spin up.', d: 1.4, f: u => { roof(1); park(); swap(1, rackOld, rackSp); exch(1, .53, outB, inB); clamp(1 - K.seg(u, 0, .5)); K.dronePose(d, dk, 0, K.seg(u, .3, 1)); } },
        { t: 'Depart', c: 'Drone lifts out through the roof with the new parcel.', d: 2.8, f: u => { roof(1); park(); swap(1, rackOld, rackSp); exch(1, .53, outB, inB); clamp(0); K.depart(d, deck, u, [6, 6, 3]); } },
        { t: 'Roof closes', c: 'Roof shuts; spare packs charge inside.', d: 2.2, f: u => { roof(1 - u); park(); swap(1, rackOld, rackSp); exch(1, .53, outB, inB); clamp(0); d.root.visible = true; K.dronePose(d, [6, 6, 3], 0, 1); bars.forEach(b => b.set(1)); } },
      ]
    };
  }
});
