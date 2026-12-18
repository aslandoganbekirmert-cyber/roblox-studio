// ##################################################################################################
// #  SCENE   "Never count the kids after dark" - night street, five kids at play, one too many       #
// ##################################################################################################
const stage = makeStage({ sky: '#1c2748', sun: .4, hemi: .42, ground: '#1d2540', shadow: [-26, 26, 26, -30], glow: .4, env: .07 }), { scene, camera } = stage;
const night = makeNightStreet(scene, stage, { lamps: [-15, -3, 9, 21], twoSides: true });
const LAMP = night.lamps[1];                                                    // the one the sixth kid stands under
const porch = new THREE.PointLight('#ffc779', 0, 14, 1.3); porch.position.set(-3.1, 6.4, 19.2); scene.add(porch);
add(scene, ball(.28), glowing('#ffd99a', 1.5), -3.1, 6.9, 19.75);

// ---- people
const hero = makeKid({ shirt: '#22c55e', hoodie: true, pants: '#3a3f55', shoes: '#ff4b3e', sole: '#ffffff', hat: ['beanie', '#a855f7', '#ffffff'], hair: ['short', '#5a3520'], badge: ['bolt', '#a855f7'], sleeveBand: '#ffffff', face: { plaster: true } });
const sis = makeKid({ shirt: '#ffd84a', dungarees: '#ff6f91', pants: '#ff6f91', hair: ['buns', '#5a3520'], shoes: '#ffffff', face: { blush: true, brow: '#5a3520' } }); sis.root.scale.setScalar(.8);
const odd = makeOddKid();
const KIDS = [
  { shirt: '#ff5040', pants: '#2c3e66', hat: ['cap', '#2f7be0'], hair: ['short', '#7a4a28'] },
  { shirt: '#ff6f91', pants: '#2c6fb0', hair: ['bob', '#f2b632'], glasses: '#2a2a33' },
  { shirt: '#16b3c9', pants: '#59507a', skin: '#a56b46', hair: ['swoop', '#2a1a14'], badge: ['star', '#ffffff'] },
  { shirt: '#ffffff', dungarees: '#3b73c8', pants: '#3b73c8', hair: ['spiky', '#c9502a'], face: { freckles: true } },
  { shirt: '#8d4dff', stripe: '#ffffff', pants: '#2b4a8f', skin: '#c98d5f', hair: ['pony', '#4a2a18'] },
].map((s) => makeKid({ shoes: '#ffffff', ...s }));
const ALL = [hero, sis, odd, ...KIDS]; ALL.forEach((k) => scene.add(k.root));

// ---- places and times
const SW = .18;                                                                 // pavement height
const SIS = [-2.4, 5.6], HERO = [-3.9, 5.9], ODD = [-2.6, -6.7], DOOR = [-3.1, 18.7], ODD_DOOR = [-.9, 18.5];
const C = [.4, -1.2], RX = 4.2, RZ = 2.3;                                       // the loop the kids run around
const T_SIX = beatOf('count2').hit, T_RUN = beatOf('run').t0, T_THREE = beatOf('door').hit;
const ang = (k, t) => Math.min(t, T_SIX) * .8 + k * TAU / 5;
const kidAt = (k, t) => [C[0] + RX * Math.cos(ang(k, t)), C[1] + RZ * Math.sin(ang(k, t))];
const NUMS = wordsOf('count1').slice(-5).map((w) => w.t0);                      // when she says one..five
const pointing = (t) => { let k = -1; NUMS.forEach((t0, i) => { if (t >= t0 - .12) k = i; }); return k; };

// the kids: running a loop until "six", then frozen, turned towards the sixth one
function kids(t) {
  KIDS.forEach((K, k) => {
    const [x, z] = kidAt(k, t), a = ang(k, t);
    if (t < T_SIX) show(K, { ...POSES.run(t * 15 + k * 1.7), x, z, yaw: Math.atan2(-RX * Math.sin(a), RZ * Math.cos(a)) / D, face: k % 2 ? 'happy' : 'grin' });
    else { const turn = smooth(T_SIX, T_SIX + .5, t), y0 = Math.atan2(-RX * Math.sin(a), RZ * Math.cos(a)) / D, y1 = yawTo(x, z, ODD[0], ODD[1]);
      show(K, { ...mix(POSES.land(), POSES.stand(t * .2, k), smooth(T_SIX, T_SIX + .4, t)), x, z, yaw: lerp(y0, y1, turn), face: t < T_SIX + .3 ? 'shock' : k % 2 ? 'scared' : 'worry' }); }
  });
}
function oddKid(t, face = 'stare', tip = 0, turnToSis = 0) {
  show(odd, { ...POSES.stand(t * .05), x: ODD[0], z: ODD[1], y: SW, yaw: lerp(0, yawTo(ODD[0], ODD[1], SIS[0], SIS[1]), turnToSis), face, head: [0, 0, tip], armL: [0, 3, 2], armR: [0, 3, 2] });
}
const lampOn = (t) => smooth(.55, .75, t - beatOf('hook').t0);

// ---- shots
const SHOTS = {
  hook(a, h, t) {
    night.lamps.forEach((L, i) => L.set(smooth(.4 + i * .4, .55 + i * .4, a) * flicker(a, i, .5 * (1 - smooth(1, 2.6, a)))));
    kids(t); show(sis, { ...POSES.stand(t), x: SIS[0], z: SIS[1], y: SW, yaw: 180 }); show(hero, { ...POSES.stand(t, 2), x: HERO[0], z: HERO[1], y: SW, yaw: 160 });
    return track(a, [[0, [1, 12, 17.5, 0, 2.4, -4]], [9, [.6, 10.5, 15.5, 0, 2.6, -4]]]);
  },
  sister(a, h, t) {
    kids(t); show(sis, { ...POSES.point(t, 0), x: SIS[0], z: SIS[1], y: SW, yaw: 200, face: 'grin', head: [-6, 10, 0] });
    show(hero, { ...POSES.stand(t, 2), x: HERO[0], z: HERO[1], y: SW, yaw: 205, face: 'smile', head: [14, 0, 0], armL: [50, 10, 90], armR: [50, 10, 90] });
    return track(a, [[0, [5.8, 4.0, 1.6, -2.6, 3.0, 5.6]], [9, [5.0, 3.9, 2.4, -2.6, 3.0, 5.6]]]);
  },
  count1(a, h, t) {
    kids(t); const k = pointing(t), tgt = k < 0 ? C : kidAt(k, t);
    show(sis, { ...POSES.stand(t), armR: [k < 0 ? 10 : 92, 4, 0], x: SIS[0], z: SIS[1], y: SW, yaw: yawTo(SIS[0], SIS[1], tgt[0], tgt[1]), face: 'grin' });
    show(hero, { ...POSES.stand(t, 2), x: HERO[0], z: HERO[1], y: SW, yaw: 200, face: 'smile', head: [14, 0, 0], armL: [50, 10, 90], armR: [50, 10, 90] });
    return track(a, [[0, [-4.6, 5.8, 15.5, -.4, 2.2, -2]], [9, [-4.4, 5.6, 14.2, -.4, 2.2, -2.2]]]);
  },
  count2(a, h, t) {
    kids(t); const on = smooth(h - .05, h + .05, a);
    LAMP.set(on * flicker(t, 3, .6));
    oddKid(t, 'stare');
    const tgt = a < h ? kidAt(Math.floor(a / Math.max(.3, h) * 5) % 5, t) : ODD;
    show(sis, { ...POSES.stand(t), armR: [92, 4, 0], x: SIS[0], z: SIS[1], y: SW, yaw: yawTo(SIS[0], SIS[1], tgt[0], tgt[1]), face: a < h ? 'grin' : 'shock' });
    show(hero, { ...POSES.stand(t, 2), x: HERO[0], z: HERO[1], y: SW, yaw: lerp(200, yawTo(HERO[0], HERO[1], ODD[0], ODD[1]), smooth(h, h + .3, a)), face: a < h ? 'smile' : 'shock' });
    return track(a, [[0, [-4.4, 5.6, 14.2, -.4, 2.2, -2.2]], [h, [-4.3, 5.6, 13.6, -.8, 2.4, -2.6]], [h + .35, [.8, 7.6, -.8, ODD[0], 5.0, ODD[1]]], [9, [.4, 7.3, -2.0, ODD[0], 5.0, ODD[1]]]]);
  },
  freeze(a, h, t) {
    kids(t); LAMP.set(flicker(t, 3, .5)); oddKid(t, a > 1.2 ? 'creep' : 'stare', 0, 0);
    show(sis, { ...POSES.stand(t), x: SIS[0], z: SIS[1], y: SW, yaw: 180, face: 'scared' }); show(hero, { ...POSES.stand(t, 2), x: HERO[0], z: HERO[1], y: SW, yaw: 175, face: 'shock' });
    return track(a, [[0, [2.6, 7.4, 12.5, -1.6, 2.6, -4.5]], [9, [2.2, 7.0, 11.0, -1.8, 2.8, -5]]]);
  },
  name(a, h, t) {
    kids(t); LAMP.set(flicker(t, 3, .9));
    const tip = 26 * smooth(.2, 1.4, a);
    oddKid(t, a < h ? 'stare' : 'creep', tip, smooth(.1, 1.0, a));
    return track(a, [[0, [-2.0, 5.6, -.2, ODD[0], 5.3, ODD[1]]], [9, [-2.3, 5.6, -1.6, ODD[0], 5.3, ODD[1]]]]);
  },
  run(a, h, t, len) {
    kids(t); LAMP.set(flicker(t, 3, .6)); oddKid(t, 'creep', 26, 1);
    const k = smooth(0, len + .2, a), go = (p0) => [lerp(p0[0], DOOR[0] + (p0 === HERO ? -.8 : .8), k), lerp(p0[1], DOOR[1], k)];
    const [hx, hz] = go(HERO), [sx, sz] = go(SIS);
    show(hero, { ...POSES.run(t * 17), x: hx, z: hz, y: hz < 7.5 && hz > 4.5 ? SW : 0, yaw: yawTo(HERO[0], HERO[1], DOOR[0], DOOR[1]), face: 'scared', armR: [60, 30, 20] });
    show(sis, { ...POSES.run(t * 19 + 1), x: sx, z: sz, y: sz < 7.5 && sz > 4.5 ? SW : 0, yaw: yawTo(SIS[0], SIS[1], DOOR[0], DOOR[1]), face: 'scared', armL: [60, 30, 20] });
    const mx = (hx + sx) / 2, mz = (hz + sz) / 2;
    return [mx + 7.5, 4.6, mz - 3.2, mx, 3.0, mz];
  },
  door(a, h, t) {
    porch.intensity = 22 * flicker(t, 7, a > h ? .7 : .15);
    const pant = .04 * Math.sin(t * 9);
    show(hero, { ...POSES.stand(t), x: DOOR[0] - .9, z: DOOR[1], yaw: 180, sq: 1 - pant, face: a < h - .9 ? 'worry' : a < h ? 'hush' : 'shock', armR: a > h - 1 && a < h ? [80, -20, 10] : [0, 5, 6], head: [a < h ? 6 : -4, a > h - 1 ? -20 : 0, 0] });
    show(sis, { ...POSES.stand(t, 1), x: DOOR[0] + .8, z: DOOR[1] - .2, yaw: 186, sq: 1 + pant, face: 'worry' });
    if (a > h) show(odd, { ...POSES.stand(t * .05), x: ODD_DOOR[0], z: ODD_DOOR[1], yaw: 200, face: 'creep', head: [0, 0, 22] });
    return track(a, [[0, [-3.1, 5.0, 9.6, -3.1, 4.0, 19]], [h, [-3.0, 5.0, 10.6, -2.8, 4.0, 19]], [h + .3, [-1.9, 5.4, 11.2, -1.4, 4.9, ODD_DOOR[1]]], [9, [-1.8, 5.4, 11.8, -1.4, 4.9, ODD_DOOR[1]]]]);
  },
  cta(a, h, t) {
    porch.intensity = 22 * flicker(t, 7, .9);
    show(odd, { ...POSES.stand(t * .05), x: ODD_DOOR[0], z: ODD_DOOR[1], yaw: 200, face: 'creep', head: [0, 0, 22 + 6 * smooth(0, 2, a)] });
    show(hero, { ...POSES.stand(t), x: DOOR[0] - .9, z: DOOR[1], yaw: 180, face: 'shock' }); show(sis, { ...POSES.stand(t, 1), x: DOOR[0] + .8, z: DOOR[1] - .2, yaw: 186, face: 'worry' });
    return track(a, [[0, [-1.8, 5.4, 11.8, -1.4, 4.9, ODD_DOOR[1]]], [9, [-1.2, 5.6, 14.4, ODD_DOOR[0], 5.4, ODD_DOOR[1]]]]);
  },
};

// ---- fade to black at the very end
const fade = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); fade.setAttribute('width', 1080); fade.setAttribute('height', 1920); fade.setAttribute('fill', '#000'); svg.prepend(fade);
const drawWords = makeWords(), titleDraw = makeTitle(SPEC.title);

function renderAt(t) {
  const i = beatAt(t), b = BEATS[i], a = t - b.t0, h = b.hit - b.t0, len = b.t1 - b.t0;
  ALL.forEach((k) => { k.root.visible = false; });
  night.lamps.forEach((L) => L.set(1)); porch.intensity = 0;
  if (b.shot !== 'hook') night.lamps.forEach((L, j) => { if (L !== LAMP) L.set(flicker(t, j, .25)); });
  if (b.shot === 'hook' || b.shot === 'sister' || b.shot === 'count1') LAMP.set(b.shot === 'hook' ? 1 : flicker(t, 3, .3));
  const c = SHOTS[b.shot](a, h, t, len);
  camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld();
  stage.render();
  fade.setAttribute('opacity', smooth(DUR - .7, DUR - .05, t).toFixed(3));
  drawWords(t); titleDraw(t);
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
