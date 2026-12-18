// ##################################################################################################
// #  SCENE   PART 2: the morning that never came. Every kid is gone, Mia hums the song, "You're late."    #
// ##################################################################################################
const AT_DOOR = [[-4.0, 15.4], [-2.2, 15.3]];
const atDoor = (t, faces, yaw = 0) => { show(leo, { ...POSES.stand(t), x: AT_DOOR[0][0], z: AT_DOOR[0][1], yaw, face: faces[0] }); show(mia, { ...POSES.stand(t, 1), x: AT_DOOR[1][0], z: AT_DOOR[1][1], yaw, face: faces[1] }); };
const allDark = () => { night.lamps.forEach((L) => L.set(0)); night.win.color.set('#000000'); };
const SHOTS = {
  recap(a, h, t) {   // same picture as the end of part 1: it is right behind them
    allDark(); truck.place(TRUCK[0], TRUCK[1], 0); truck.set(.5 * flicker(t, 3, .6), t);
    poseThing({ x: -4.4, z: 12.4, yaw: 0, arms: [[42, -6], [4, 6]], glow: 0 });
    atDoor(t, ['terror', 'terror']);
    return [...track(a, [[0, [-3.1, 4.4, 19.6, -3.1, 3.0, 12]], [3, [-3.1, 4.3, 19.4, -3.1, 3.0, 12]]]), 52];
  },
  gone(a, h, t) {   // the lights come back: the truck is gone
    night.lamps.forEach((L, j) => L.set(a < .15 + j * .12 ? 0 : flicker(a * 3, j, .3)));
    atDoor(t, ['gasp', 'sleep'], 180);
    return [...track(a, [[0, [-3.1, 6.6, 19.6, -3.0, 3.0, 4]], [3, [-3.1, 6.5, 19.6, -3.0, 3.0, 2]]]), 64];
  },
  street(a, h, t) {   // every front door on the street stands open
    DOORS.forEach((d, i) => { if (d !== HOME) d.set(smooth(i * .08, .5 + i * .08, a)); });
    return [...track(a, [[0, [2, 4.2, 6.5, -8, 3, -16]], [3, [1, 4.1, 6.0, -9, 3, -16]]]), 44];
  },
  beds(a, h, t) {   // empty beds, blankets thrown back, the window open
    roomSet({ empty: [true, true], open: true, t });
    return [...track(a, [[0, [RX + .5, 5.0, 9.5, RX, 2.6, -3]], [3, [RX + .2, 4.8, 8.6, RX, 2.6, -3]]]), 58];
  },
  warning(a, h, t) {   // Leo understands
    night.lamps.forEach((L, j) => L.set(flicker(t, j, .3)));
    show(leo, { ...POSES.stand(t), x: -3.1, z: 15.6, yaw: 180, face: a < h ? 'worry' : 'terror', head: [4, 0, 0] });
    return [...track(a, [[0, [-3.1, 4.4, 8.4, -3.1, 4.2, 15.6]], [3, [-3.1, 4.4, 9.0, -3.1, 4.2, 15.6]]]), 36];
  },
  calling(a, h, t) {   // far down the street: a line of kids in pyjamas following the truck
    truck.place(-52 - 1.2 * a, -1.5, 180); truck.set(1, t);
    [sam, ...KIDS].forEach((K, i) => show(K, { ...sleepwalk(t + i * .3), x: -40 + i * 2.6 - 1.2 * a, z: -1.2 + (i % 2) * .8, yaw: 270 }));
    return [...track(a, [[0, [-14, 4.2, 4, -42, 3, -1]], [3, [-15, 4.1, 4, -42, 3, -1]]]), 30];
  },
  humming(a, h, t) {   // Mia, eyes closed, humming the song
    night.lamps.forEach((L, j) => L.set(flicker(t, j, .3)));
    show(mia, { ...POSES.stand(t * .4, 1), x: -2.2, z: 15.3, yaw: 180, face: 'hum', head: [0, 0, 8 * Math.sin(t * 2.2)] });
    return [...track(a, [[0, [-2.2, 3.7, 10.2, -2.2, 3.5, 15.3]], [3, [-2.2, 3.7, 10.8, -2.2, 3.5, 15.3]]]), 34];
  },
  door(a, h, t) {   // behind them, their own front door slowly opens
    night.lamps.forEach((L, j) => L.set(flicker(t, j, .3))); HOME.set(.85 * smooth(.2, h + .3, a));
    show(leo, { ...POSES.stand(t), x: -4.6, z: 15.6, yaw: 180, face: 'worry' }); show(mia, { ...POSES.stand(t, 1), x: -1.6, z: 15.6, yaw: 180, face: 'hum' });
    return [...track(a, [[0, [-3.1, 4.8, 5.8, -3.1, 4.2, 17]], [3, [-3.1, 4.7, 6.4, -3.1, 4.2, 17]]]), 50];
  },
  late(a, h, t) {   // it bends out of the doorway: "You're late." Then Mia, holding a cone, smiling
    night.lamps.forEach((L, j) => L.set(flicker(t, j, .3))); HOME.set(.85);
    if (a < h + .6) {
      const e = smooth(0, h, a);
      poseThing({ x: -3.1, z: lerp(20.6, 18.4, e), yaw: 180, lean: lerp(0, 22, e), arms: [[10, 8], [10, 8]], tip: a > h ? 18 : 0, nod: 12, glow: smooth(h - .3, h, a) });
      show(leo, { ...POSES.stand(t), x: -4.6, z: 15.6, yaw: 180, face: 'terror' }); show(mia, { ...POSES.stand(t, 1), x: -1.6, z: 15.6, yaw: 180, face: 'hum' });
      return [...track(a, [[0, [-3.1, 5.4, 6.8, -3.1, 6.6, 16]], [3, [-3.1, 5.3, 7.4, -3.1, 6.8, 16]]]), 52];
    }
    miaCone.visible = true;
    show(mia, { ...POSES.stand(t * .4, 1), x: -2.2, z: 15.3, yaw: 180, armR: [62, -30, 45], face: "eerie" });
    return [-2.2, 3.4, 9.6, -2.2, 2.9, 15.3, 42];
  },
};
run(SHOTS);
