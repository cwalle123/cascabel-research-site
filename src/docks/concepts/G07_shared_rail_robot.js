// G07 - best-case detail: two pads share one swap robot that rides a rail between them; the second drone waits locked in the queue.
DL.add({
  id: 'G07', fam: 'G', round: 2, from: ['B02', 'A10', 'A02'], name: 'Two pads, one rail robot', tag: 'Two landing pads sit either side of one shuttle robot on a rail; the robot swaps drone one, then drone two waits its turn.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi'], auto: 5, wild: 3, cost: 68000, turn: 70,
  foot: [2.4, 3.2], h: 0.9, poc: 'Two plywood pads with a hand-pushed trolley on a rail between them; drone two simply waits on its pad while the trolley is busy.',
  pros: ['Two drones served for about 1.3x the cost of one dock', 'Queue costs nothing: the waiting drone is already locked on its pad', 'One pack rack and one robot are shared'], cons: ['Second drone waits roughly 25 s extra', 'Footprint of 7.7 m2 is above the 5.8 m2 favourite', 'Robot is a single point of failure for both pads'],
  hero: .4, cam: [3.6, 3.2, 4.3], look: [.4, .5, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .5, CY = DY + V.cas.y, YR = CY - .012, XC = .84, XR = 1.2, ZA = -.85, ZB = .85;
    const d2 = K.makeDrone(); world.add(d2.root);
    const base = K.group(world), zk = i => (i - 2.5) * .12;
    const spA = K.cassette(world), spB = K.cassette(world);
    // deck
    K.box(2.35, DY - .05, 3.2, M.dark, base, [.325, (DY - .05) / 2, 0]);
    K.box(1.7, .05, .3, M.alu, base, [0, DY - .025, 0]); K.box(.65, .05, 3.2, M.alu, base, [1.175, DY - .025, 0]);
    const doors = {}, hooksP = {}, leds = {};
    [ZA, ZB].forEach(zc => {
      [1, -1].forEach(s => K.box(1.7, .05, .51, M.alu, base, [0, DY - .025, zc + s * .445]));
      [1, -1].forEach(s => K.box(.61, .05, .38, M.alu, base, [s * .545, DY - .025, zc]));
      doors[zc] = [K.box(.24, .02, .4, M.steel, base, [-.12, DY - .03, zc]), K.box(.24, .02, .4, M.steel, base, [.12, DY - .03, zc])];
      K.marker(.28, base, [-.55, DY, zc + .5]);
      [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, zc + s * V.skidZ + w * .045], [w * .5, 0, 0])));
      const hs = []; [-1, 1].forEach(s => [-.2, .2].forEach(x => { K.box(.05, .075, .03, M.dark, base, [x, DY + .0375, zc + s * .33]); const hg = K.group(base, [x, DY + .075, zc + s * .31]); K.box(.04, .025, .1, M.accent, hg, [0, 0, -s * .05]); K.box(.04, .04, .02, M.accent, hg, [0, -.02, -s * .09]); hs.push([hg, s]); }));
      hooksP[zc] = hs; leds[zc] = K.sphere(.035, M.ledO, base, [-.78, DY + .04, zc - .55], 12);
    });
    // rail, rack, bays
    K.box(.16, .04, 3.0, M.steel, base, [XC, DY + .02, 0]); K.box(.26, .01, .78, M.steel, base, [XR, CY - .0585, 0]); K.box(.26, .012, .78, M.steel, base, [XR, CY + .07, 0]); K.box(.02, .2, .78, M.dark, base, [1.33, CY, 0]);
    for (let i = 0; i <= 6; i++) K.box(.22, .1, .006, M.steel, base, [XR, CY, (i - 3) * .12]);
    const bars = []; for (let i = 0; i < 6; i++) { bars.push(K.chargeBar(base, [1.345, CY, zk(i)], [0, Math.PI / 2, 0], .09)); if (i === 2 || i === 3) K.cassette(base, [XR, YR, zk(i)]); }
    const bl = (a4, a0, a5, a1, chg = 0) => { bars[0].set(a0 ? .02 : 1); bars[1].set(a1 ? .02 : 1); bars[2].set(.9); bars[3].set(1); bars[4].set(a4 ? .12 + chg : .02); bars[5].set(a5 ? .12 + chg : .02); };
    // shuttle
    const sh = K.group(base), tg = K.box(.2, .008, .1, M.accent, sh, [XC, CY - .0455, 0]);
    K.box(.24, .02, .14, M.steel, sh, [XC, CY - .06, 0]); K.box(.14, CY - .07 - DY, .12, M.white, sh, [XC, (DY + CY - .07) / 2, 0]); K.box(.05, .07, .1, M.white, sh, [1.05, CY, 0]);
    const hg = K.group(sh), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; hr.scale.x = Math.max(.002, Math.abs(x - 1.03)); hr.position.x = (x + 1.03) / 2; };
    const tongue = (tx, dip) => { tg.position.x = tx; tg.position.y = CY - .0455 - .014 * dip; };
    const cx = { world };
    const pose2 = (p, ry, sp) => { K.dronePose(d2, p, ry, sp); d2.props.forEach(q => { q.children[0].visible = sp < .3; q.userData.disc.material.opacity = sp * .22; }); };
    const dA = [0, DY, ZA], dB = [0, DY, ZB], dAo = [.05, DY, ZA + .04], dBo = [.05, DY, ZB + .04];
    const hset = (zc, c) => hooksP[zc].forEach(([g, s]) => g.rotation.x = s * Math.PI / 2 * (1 - c));
    const hatch = (zc, v) => { doors[zc][0].position.x = -.12 - .26 * v; doors[zc][1].position.x = .12 + .26 * v; };
    const dropBox = (dd, zc, v) => { hatch(zc, K.seg(v, 0, .2) * (1 - K.seg(v, .85, 1))); K.toWorld(cx, dd.box, [0, V.box.y + DY - .4 * K.seg(v, .2, .85), zc]); };
    const lockAt = (zc, dd, set, u) => { set(K.lerp3(zc < 0 ? dAo : dBo, zc < 0 ? dA : dB, K.ease(u)), 0, 1 - K.seg(u, 0, 1)); };
    // swap phases (B02 mechanism), parametrised by pad
    const mkSwap = (zp, dd, spr, bo, bf, hold) => {
      const ZO = zk(bo), ZF = zk(bf);
      return {
        pull(u) { hold(); sh.position.z = zp; tongue(XC, 0); K.toWorld(cx, spr, [XR, YR, ZF]); const s = .84 * K.seg(u, .4, 1); K.casSlide(dd, s); H(u < .4 ? K.lerp(1, .125, K.seg(u, 0, .4)) : s + .125); },
        park(u) { hold(); H(1); K.toWorld(cx, spr, [XR, YR, ZF]); const z = K.lerp(zp, ZO, K.seg(u, 0, .4)), e = K.seg(u, .4, .65), dp = K.seg(u, .65, .8), r = K.seg(u, .8, 1); sh.position.z = z; tongue(XC + .36 * (e - r), dp); K.toWorld(cx, dd.cas, [XC + .36 * e, CY - .012 * dp, z]); },
        fetch(u) { hold(); H(1); K.toWorld(cx, dd.cas, [XR, YR, ZO]); const zz = u < .78 ? K.lerp(ZO, ZF, K.seg(u, 0, .35)) : K.lerp(ZF, zp, K.seg(u, .78, 1)), e = K.seg(u, .35, .5), lf = K.seg(u, .5, .6), r = K.seg(u, .6, .78); sh.position.z = zz; tongue(XC + .36 * (e - r), K.seg(u, .3, .35) * (1 - lf)); K.toWorld(cx, spr, [XR - .36 * r, CY - .012 * (1 - lf), u < .6 ? ZF : zz]); },
        insert(u) { hold(); sh.position.z = zp; tongue(XC, 0); const s = .84 * (1 - K.seg(u, .12, .75)); H(u < .12 ? K.lerp(1, .965, K.seg(u, 0, .12)) : u < .75 ? s + .125 : K.lerp(.125, 1, K.seg(u, .75, 1))); if (u >= 1) { K.casHome(dd); K.toWorld(cx, spr, [XR, YR, ZO]); } else { K.toWorld(cx, dd.cas, [XR, YR, ZO]); K.toWorld(cx, spr, [s, CY, zp]); } },
      };
    };
    const holdA = () => { pose2(dA, 0, 0); }, holdB = () => K.dronePose(d, dB, 0, 0);
    const swA = mkSwap(ZA, d2, spA, 4, 0, () => { holdA(); holdB(); }), swB = mkSwap(ZB, d, spB, 5, 1, () => { d2.root.visible = false; holdB(); });
    const two = (a, b, u, split) => u < split ? a(u / split) : b((u - split) / (1 - split));
    const idle = () => { sh.position.z = 0; tongue(XC, 0); H(1); };
    return {
      reset() { d2.root.visible = true; idle(); K.toWorld(cx, spA, [XR, YR, zk(0)]); K.toWorld(cx, spB, [XR, YR, zk(1)]); hset(ZA, 0); hset(ZB, 0); hatch(ZA, 0); hatch(ZB, 0); leds[ZA].material = M.ledO; leds[ZB].material = M.ledO; bl(0, 0, 0, 0); pose2([-6, 5, 3], 0, 1); },
      steps: [
        { t: 'Two arrive', c: 'Two drones land on two pads either side of the swap robot.', d: 3.2, f: u => { idle(); pose2(K.lerp3([-6, 5, 3], dAo, 0), 0, 1); K.approach(d2, dAo, K.clamp(u / .9), [-6, 5, 3]); K.approach(d, dBo, K.clamp((u - .1) / .9), [-6, 5, -3]); d2.props.forEach(q => { q.children[0].visible = false; q.userData.disc.material.opacity = .22; }); } },
        { t: 'Lock and drop', c: 'Rails centre both drones, hooks fold over the skids, both parcels drop through their hatches.', d: 2.2, f: u => { idle(); const c = K.seg(u, 0, .4); lockAt(ZA, d2, (p, r, s) => pose2(p, r, s), c); lockAt(ZB, d, (p, r, s) => K.dronePose(d, p, r, s), c); hset(ZA, K.seg(u, .3, .6)); hset(ZB, K.seg(u, .3, .6)); const v = K.seg(u, .55, 1); dropBox(d2, ZA, v); dropBox(d, ZB, v); leds[ZA].material = M.ledO; leds[ZB].material = M.ledO; } },
        { t: 'Robot pulls pack 1', c: 'The shuttle serves pad 1 first (green); pad 2 waits its turn (amber). It hooks the old pack and parks it in a bay.', d: 3, f: u => { leds[ZA].material = M.ledG; bl(u > .85, 0, 0, 0); two(swA.pull, swA.park, u, .4); } },
        { t: 'Fresh pack into 1', c: 'It fetches a full pack and pushes it into drone 1.', d: 2.8, f: u => { leds[ZA].material = M.ledG; bl(1, u > .4, 0, 0); two(swA.fetch, swA.insert, u, .55); } },
        { t: 'Drone 1 leaves, robot to 2', c: 'Hooks open and drone 1 lifts off while the shuttle already runs to pad 2 and pulls its old pack.', d: 3.6, f: u => {
            leds[ZB].material = u > .4 ? M.ledG : M.ledO; leds[ZA].material = M.ledB; bl(1, 1, u > .85, 0); hset(ZA, 1 - K.seg(u, 0, .2)); hatch(ZA, 0); d2.box.visible = false; K.toWorld(cx, spA, [XR, YR, zk(4)]);
            const v = K.clamp((u - .2) / .8), sp = K.seg(v, 0, .25); const hov = [dA[0], dA[1] + 1.6, dA[2]], to = [6, 6, -3];
            if (v < .4) pose2(K.lerp3(dA, hov, K.ease(v / .4)), 0, sp); else pose2(K.lerp3(hov, to, K.ease((v - .4) / .6)), 0, 1);
            two(swB.pull, swB.park, u, .4); } },
        { t: 'Fresh pack into 2', c: 'Same robot, same rack: a full pack goes into drone 2.', d: 2.6, f: u => { d2.root.visible = false; leds[ZB].material = M.ledG; leds[ZA].material = M.ledB; bl(1, 1, 1, u > .4); K.toWorld(cx, spA, [XR, YR, zk(4)]); two(swB.fetch, swB.insert, u, .55); } },
        { t: 'Drone 2 leaves', c: 'Hooks open, drone 2 lifts off. Both packs now charge in the rack.', d: 2.4, f: u => { d2.root.visible = false; leds[ZB].material = M.ledB; bl(1, 1, 1, 1, .25 * u); idle(); K.toWorld(cx, spA, [XR, YR, zk(4)]); K.toWorld(cx, spB, [XR, YR, zk(5)]); K.casHome(d); hset(ZB, 1 - K.seg(u, 0, .3)); hatch(ZB, 0); d.box.visible = false; const v = K.clamp((u - .3) / .7); K.depart(d, dB, v, [6, 6, 3]); d.spin = K.seg(v, 0, .25); } },
      ]
    };
  }
});
