// A00 – reference concept (template for all others). Deck pad + V-rail centering + side cassette swapper + drop hatch.
DL.add({
  id: 'A00', fam: 'A', name: 'Reference swap pad', tag: 'Baseline: V-rails centre the skids, a side arm swaps the cassette, the box drops through a hatch.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge'], auto: 4, wild: 2, cost: 9000, turn: 75,
  foot: [2.0, 1.8], h: 0.9, poc: 'Plywood deck with two wooden V-rails, cassette swapped by hand, box unclipped by hand.',
  pros: ['Few moving parts', 'Every later dock can reuse the V-rails'], cons: ['Open to rain and sand', 'One spare pack only'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = .6;            // deck top height
    const base = K.group(world);
    K.box(2.0, DY, 1.8, K.M.dark, base, [0, DY / 2, 0]);           // plinth
    K.box(1.9, .02, 1.7, K.M.alu, base, [0, DY + .01, 0]);
    K.marker(.5, base, [0, DY + .02, 0]);
    // V-rails under each skid (open-top troughs)
    [-1, 1].forEach(s => { [-1, 1].forEach(w => K.box(.7, .06, .02, K.M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])); });
    // hatch for the box (two doors)
    const doorL = K.box(.22, .02, .34, K.M.steel, base, [-.11, DY + .021, 0]), doorR = K.box(.22, .02, .34, K.M.steel, base, [.11, DY + .021, 0]);
    // side swap arm on +x
    const arm = K.group(base, [1.0, DY + .2, 0]);
    K.box(.12, .4, .3, K.M.white, base, [1.0, DY + .2, 0]);
    const slide = K.box(.5, .03, .12, K.M.steel, arm, [-.3, .19, 0]);
    const spare = K.cassette(world);
    const bar = K.chargeBar(base, [1.0, DY + .3, .16], [0, 0, 0], .2);
    const deck = [0, DY + .02, 0];
    return {
      reset() { doorL.position.x = -.11; doorR.position.x = .11; slide.position.x = -.3; K.toWorld(ctx, spare, [1.0, DY + .41, 0]); bar.set(1); },
      // identity swap trick: when a swap ends, put d.cas back home (now the fresh pack) and park `spare` where the old pack went.
      steps: [
        { t: 'Approach', c: 'Drone flies in and finds the marker with its down camera.', d: 3, f: u => K.approach(d, deck, u) },
        { t: 'Centre', c: 'Skids slide down the orange V-rails to the exact centre.', d: 1.2, f: u => K.dronePose(d, [0, deck[1] + .03 * (1 - u), 0], 0, 1 - u) },
        { t: 'Pull pack', c: 'Side arm reaches in and pulls the flat cassette out.', d: 2, f: u => { slide.position.x = -.3 - .2 * K.seg(u, 0, .4); K.casSlide(d, .3 * K.seg(u, .4, 1)); } },
        { t: 'Drop box', c: 'Hatch opens and the box lowers into the locker.', d: 2, f: u => { const o = K.seg(u, 0, .3) * .2; doorL.position.x = -.11 - o; doorR.position.x = .11 + o; K.toWorld(ctx, d.box, [0, V.box.y + deck[1] - .45 * K.seg(u, .3, 1), 0]); } },
        { t: 'Push fresh pack', c: 'Arm swaps in the charged cassette; contacts mate.', d: 2.2, f: u => { K.toWorld(ctx, d.cas, K.lerp3([.3, V.cas.y + deck[1], 0], [1.0, DY + .41, -.3], K.seg(u, 0, .4))); K.toWorld(ctx, spare, K.lerp3([1.0, DY + .41, 0], [0, V.cas.y + deck[1], 0], K.seg(u, .4, 1))); bar.set(1 - u * .9); if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, [1.0, DY + .41, -.3]); } } },
        { t: 'Close & lift', c: 'Hatch closes, drone spins up and leaves.', d: 3, f: u => { const o = .2 * (1 - K.seg(u, 0, .3)); doorL.position.x = -.11 - o; doorR.position.x = .11 + o; d.box.visible = false; K.depart(d, deck, u); } },
      ]
    };
  }
});
