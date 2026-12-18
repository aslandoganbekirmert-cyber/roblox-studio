// ##################################################################################################
// #  SCENE   PART 1: the rule, Sam, Mia walks to the music, Leo pulls her back, locked out, CUT          #
// ##################################################################################################
const LEO_BED = RX - 2.2, MIA_BED = RX + 2.2;
const AT_DOOR = [[-4.0, 15.4], [-2.2, 15.3]];
const lightsOut = (a, t0) => {          // lamps go out one by one (with the pops), then the truck, then the windows
  night.lamps.forEach((L, j) => L.set(a < t0 + j * .22 ? flicker(a * 3, j, .3) : 0));
  return a >= t0 + 4 * .22;
};
const SHOTS = {
  hook(a, h, t, len) {   // under the bed; a long black hand slides across the floor towards him
    roomSet({ sweepX: lerp(9, -9, clamp(a / len)), t });
    underBed(leo, LEO_BED, 'terror', t);
    ARM.visible = true; ARM.position.set(RX + 1.8 - 1.4 * smooth(0, len, a), .26, -.1); ARM.rotation.set(0, -90 * D, 0);
    return [...track(a, [[0, [RX + 1.0, 1.15, 4.6, RX - 1.5, .7, -.4]], [4, [RX + .6, 1.05, 4.0, RX - 1.6, .7, -.4]]]), 56];
  },
  sam(a, h, t) {   // last summer: Sam at the window, the hand gives him a cone
    truck.place(TRUCK[0], TRUCK[1], 0); truck.set(1, t); truck.open(1);
    const out = smooth(h - 1.0, h - .1, a);
    ARM.visible = true; ARM.position.set(WIN[0], 3.5, lerp(-.8, 1.9, out)); ARM.rotation.set(8 * D, 0, 0);
    show(sam, { ...POSES.stand(t), x: WIN[0] + .9, z: 3.3, yaw: 212, armL: [lerp(10, 66, out), 10, 30], armR: [lerp(10, 66, out), 10, 30], face: 'happy', head: [-8, 0, 0] });
    return [...track(a, [[0, [-11.5, 4.8, 7.8, -2.0, 3.3, 1.8]], [3, [-10.8, 4.7, 7.4, -2.0, 3.3, 1.8]]]), 44];
  },
  cap(a, h, t) {   // the morning after: his cap on the pavement, the kids staring
    setDay(true); morningProps.forEach((p) => { p.visible = true; });
    CAP.rotation.set(-10 * D, 30 * D, 0);
    [[-4.6, 3.4, 15], [-2.6, 2.8, 0], [-.4, 3.4, -15]].forEach(([x, z, y], i) => show(KIDS[i], { ...POSES.stand(t, i), x, z, yaw: y, head: [26, 0, 0], face: i === 1 ? 'gasp' : 'worry' }));
    return [...track(a, [[0, [.8, 6.4, 13.6, -2.2, 2.6, 4.6]], [3, [.4, 6.2, 12.8, -2.2, 2.6, 4.6]]]), 50];
  },
  hide(a, h, t) {   // nine o'clock: Leo and Mia under their beds, the lights sweep past
    roomSet({ sweepX: a > h - .3 ? lerp(9, -9, clamp((a - h + .3) / 1.8)) : null, t });
    underBed(leo, LEO_BED, 'worry', t); underBed(mia, MIA_BED, 'worry', t, .8);
    return [...track(a, [[0, [RX, 1.4, 8.0, RX, .8, -.4]], [3, [RX, 1.3, 7.3, RX, .8, -.4]]]), 62];
  },
  empty(a, h, t) {   // Leo looks over: her bed is empty, the window is open
    if (a < h - .15) { roomSet({ t }); underBed(leo, LEO_BED, 'worry', t); return [RX - 1.0, 1.0, 2.7, LEO_BED, .8, -.3, 46]; }
    roomSet({ empty: [false, true], open: true, t });
    return [...track(a - h, [[0, [MIA_BED + .6, 3.8, 7.6, MIA_BED, 4.0, -5]], [2, [MIA_BED + .4, 3.7, 6.8, MIA_BED, 4.0, -5]]]), 56];
  },
  walk(a, h, t) {   // Mia, asleep, walking towards the music
    truck.place(TRUCK[0], TRUCK[1], 0); truck.set(1, t);
    if (a < h - .1) {
      show(mia, { ...sleepwalk(t), x: -2.8, z: 12.2 - .8 * a, yaw: 180 });
      return [...track(a, [[0, [-3.6, 3.2, 19.2, -2.6, 2.6, 1]], [3, [-3.5, 3.1, 18.8, -2.6, 2.6, 1]]]), 44];
    }
    show(mia, { ...sleepwalk(t), x: -2.8, z: 10.6 - .7 * (a - h), yaw: 180 });
    return [-2.5, 3.5, 6.4, -2.8, 3.1, 10.2, 40];
  },
  ran(a, h, t, len) {   // Leo grabs his torch and runs out
    porch.intensity = 18; HOME.set(.9);
    const go = smooth(h - .3, len + .5, a), z = 18.3 - 8 * go;
    if (go < .02) show(leo, { ...POSES.stand(t), x: -3.1, z, yaw: 180, armR: [lerp(10, 40, smooth(0, h - .5, a)), 4, 20], face: 'focus' });
    else show(leo, { ...POSES.run(t * 17), x: -3.1, z, yaw: 180, armR: [32, 10, 10], face: 'focus' });
    torchOn(smooth(h - .8, h - .6, a));
    return [...track(a, [[0, [-1.2, 3.9, 9.0, -3.1, 3.3, 17]], [3, [-1.5, 3.7, 8.2, -3.1, 3.2, 15]]]), 50];
  },
  hand(a, h, t) {   // the window opens; a long black hand holds out a cone; Mia lifts her hand
    truck.place(TRUCK[0], TRUCK[1], 0); truck.set(1, t); truck.open(smooth(.05, .5, a));
    const out = smooth(.4, h, a);
    ARM.visible = true; ARM.position.set(WIN[0], 3.5, lerp(-.8, 2.0, out)); ARM.rotation.set(8 * D, 0, 0);
    show(mia, { ...POSES.stand(t * .3), x: WIN[0], z: 3.4, yaw: 165, armR: [lerp(10, 72, smooth(h, h + .9, a)), 4, 10], face: 'sleep', head: [-10, 0, 0] });
    return [...track(a, [[0, [5.4, 4.6, 8.8, -2.2, 3.1, 1.8]], [3, [4.8, 4.5, 8.2, -2.2, 3.1, 1.8]]]), 46];
  },
  pull(a, h, t) {   // Leo pulls her back just in time; the cone falls
    truck.place(TRUCK[0], TRUCK[1], 0); truck.set(1, t); truck.open(1);
    const k = smooth(h - .25, h + .45, a), lz = 4.6 + 2.2 * k;
    ARM.visible = true; ARM.position.set(WIN[0], 3.5, lerp(2.0, 1.2, k)); ARM.rotation.set(8 * D, 0, 0); armCone.visible = a < h - .1;
    if (a >= h - .1) { const f = clamp((a - h + .1) / .5); looseCone.visible = true; looseCone.position.set(WIN[0], lerp(3.4, .45, f * f), 2.9); looseCone.rotation.set(0, 0, f * 1.4); }
    show(leo, { ...POSES.stand(t), x: WIN[0] + .3, z: lz, yaw: 180, armL: [72, 14, 30], armR: [72, 14, 30], lean: -8 * k, face: 'terror' }); torchOn(0); torch.visible = false;
    show(mia, { ...POSES.stand(t), x: WIN[0] + .2, z: lz - 1.0, yaw: 180, armR: [lerp(72, 10, k), 4, 10], lean: -10 * k, face: a < h ? 'sleep' : 'gasp' });
    return [...track(a, [[0, [4.6, 4.4, 1.6, -2.2, 3.2, 5.0]], [3, [4.4, 4.3, 1.9, -2.2, 3.2, 5.3]]]), 46];
  },
  locked(a, h, t) {   // home: the door won't open
    porch.intensity = 18 * flicker(t, 7, .5);
    const shake = Math.sin(t * 40) * smooth(.2, .4, a) * (1 - smooth(h + .4, h + .6, a));
    show(leo, { ...POSES.stand(t), x: -3.6, z: 18.6, yaw: 8, armR: [84, -12, 12 + 10 * shake], lean: 3 * shake, head: [0, -70, 0], face: 'terror' });
    show(mia, { ...POSES.stand(t, 1), x: -1.9, z: 17.0, yaw: 292, armL: [60, 30, 70], face: 'terror' });
    return [...track(a, [[0, [-8.6, 5.0, 19.0, -2.9, 3.4, 17.6]], [3, [-8.3, 4.9, 19.0, -2.9, 3.4, 17.6]]]), 62];
  },
  out(a, h, t) {   // from the door: every light on the street goes out behind them
    truck.place(TRUCK[0], TRUCK[1], 0);
    const allOut = lightsOut(a, .3); truck.set(allOut ? 0 : 1, t); if (allOut) night.win.color.set('#000000');
    porch.intensity = allOut ? 0 : 6;
    show(leo, { ...POSES.stand(t), x: AT_DOOR[0][0], z: AT_DOOR[0][1], yaw: 0, face: 'terror', head: [0, a > .5 ? 30 : 0, 0] });
    show(mia, { ...POSES.stand(t, 1), x: AT_DOOR[1][0], z: AT_DOOR[1][1], yaw: 0, face: 'terror', head: [0, a > .6 ? -25 : 0, 0] });
    return [...track(a, [[0, [-3.1, 6.6, 19.6, -3.0, 3.0, 4]], [3, [-3.1, 6.5, 19.6, -3.0, 3.0, 5]]]), 64];
  },
  behind(a, h, t) {   // in the dark the music starts again, right behind them. Three fingers on Leo's shoulder. CUT
    night.lamps.forEach((L) => L.set(0)); night.win.color.set('#000000');
    truck.place(TRUCK[0], TRUCK[1], 0); truck.set(a > wordsOf('behind')[3].t0 - BEATS[beatAt(t)].t0 ? .55 * flicker(t, 3, .6) : 0, t);
    const reach = smooth(h - .7, h - .05, a);
    poseThing({ x: -4.4, z: 12.4, yaw: 0, arms: [[lerp(0, 42, reach), lerp(4, -6, reach)], [4, 6]], glow: 0 });
    show(leo, { ...POSES.stand(t), x: AT_DOOR[0][0], z: AT_DOOR[0][1], yaw: 0, face: a < h ? 'terror' : 'gasp', head: [0, 0, 0] });
    show(mia, { ...POSES.stand(t, 1), x: AT_DOOR[1][0], z: AT_DOOR[1][1], yaw: 0, face: 'terror', armL: [55, 30, 70] });
    return [...track(a, [[0, [-3.1, 4.4, 19.6, -3.1, 3.0, 12]], [h, [-3.2, 4.4, 19.6, -3.3, 3.1, 12]], [h + .3, [-3.5, 4.4, 19.4, -3.8, 3.3, 12]]]), 58];
  },
};
run(SHOTS);
