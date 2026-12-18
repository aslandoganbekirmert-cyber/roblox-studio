// ##################################################################################################
// #  SCENE   "In this town" - one rule, one street, one hero. Beats and word timings come from SPEC.  #
// #  SPEC = { beats: [{ shot, t0, t1, hit }], words: [{ w, t0, t1, hot }], title }                   #
// ##################################################################################################
const stage = makeStage({ sky: '#7cc6ff', shadow: [-26, 26, 26, -30] }), { scene, camera } = stage;

makeDayStreet(scene);
for (const [x, y, z, s] of [[-14, 26, -48, 1.6], [6, 30, -55, 2], [22, 24, -46, 1.4]]) PROPS.cloud(scene, x, y, z, s);

// ---- the people
const HERO = { shirt: '#22c55e', hoodie: true, pants: '#3a3f55', shoes: '#ff4b3e', sole: '#ffffff', hat: ['beanie', '#a855f7', '#ffffff'], hair: ['short', '#5a3520'], badge: ['bolt', '#a855f7'], sleeveBand: '#ffffff', face: { plaster: true } };
const LIAR = { shirt: '#ff5040', pants: '#2c3e66', hat: ['cap', '#2f7be0'], hair: ['short', '#7a4a28'], shoes: '#ffffff', face: { freckles: true, brow: '#7a4a28' } };
const hero = makeKid(HERO), liar = makeKid(LIAR), mom = makeKid({ shirt: '#e85d75', skirt: '#3a4f80', pants: '#3a4f80', hair: ['long', '#3b2418'], shoes: '#3a4f80', face: { brow: '#3b2418', blush: true } });
const kids = [
  makeKid({ shirt: '#ff6f91', pants: '#2c6fb0', hair: ['bob', '#f2b632'], glasses: '#2a2a33', face: { brow: '#c98a1a' } }),
  makeKid({ shirt: '#16b3c9', pants: '#59507a', skin: '#a56b46', hair: ['swoop', '#2a1a14'], badge: ['star', '#ffffff'], shoes: '#ffffff' }),
  makeKid({ shirt: '#ffffff', dungarees: '#3b73c8', pants: '#3b73c8', hair: ['spiky', '#c9502a'], face: { freckles: true, brow: '#b5431d' } }),
];
mom.root.scale.setScalar(1.24);
const ALL = [hero, liar, mom, ...kids]; ALL.forEach((k) => scene.add(k.root));
const pieces = makePieces(LIAR); scene.add(pieces.root); setFace(pieces.kid, 'dizzy');

// the cookie jar (mom's right hand) and the cookie (hero's right hand)
const glass = new THREE.MeshStandardMaterial({ color: '#d8f3ff', transparent: true, opacity: .5, roughness: .1 });
const jar = group(mom.trunk, 1.55, 3.3, .5); jar.scale.setScalar(1.25); add(jar, tube(.5, 1.1), glass, 0, 0, 0); add(jar, tube(.56, .22), '#ff5d5d', 0, .64, 0); add(jar, ball(.09), '#b07a3c', .15, -.48, .1);
const cookie = group(hero.trunk, .75, 2.25, 1.05); add(cookie, tube(.55, .16, { seg: 24 }), '#c98a3e', 0, 0, 0, 90);
for (const [x, y] of [[-.2, .16], [.22, -.06], [-.03, -.27], [.26, .26], [-.3, -.12]]) add(cookie, ball(.09), '#3a2010', x, y, .1);

// ---- where people stand
const HP = [.8, 1.5];                                                           // the hero
const SPOT = { mom: [-3.6, -2.4], k0: [2.6, -2.8], k1: [4.4, -.6], k2: [-1.2, -4.6] };
const POP = [1.6, -1.2];                                                        // where the liar pops

// ---- timing helpers
const popT = beatOf('hook').hit;
const puffs = makePuffs(scene, [[POP[0], 2.2, POP[1], popT, 1.3, 14]]);

// ---- shots: each returns a camera [x, y, z, lookX, lookY, lookZ] and poses everybody it shows
const SHOTS = {
  hook(a, h, t) {
    const f0 = [-1.6, -1.2];
    if (a < h) show(liar, { ...mix({ ...POSES.stand(t), face: 'grin' }, { ...POSES.shrug(), face: 'awkward' }, smooth(h - 1.1, h - .8, a)), x: POP[0], z: POP[1], yaw: -35, face: a > h - .25 ? 'shock' : a > h - 1 ? 'awkward' : 'grin' });
    show(kids[0], { ...(a < h ? POSES.stand(t, 1) : mix(POSES.stand(t, 1), POSES.panic(t, 1), smooth(h, h + .2, a))), x: f0[0], z: f0[1], yaw: 35, face: a < h ? 'smile' : 'scared' });
    return track(a, [[0, [0, 5.6, 13.5, 0, 3.6, -1.2]], [h, [0, 5.2, 10.5, .3, 3.4, -1.2]], [h + .25, [.4, 5.0, 9.4, .8, 3.0, -1.2]], [9, [.4, 5.0, 9.0, .8, 3.0, -1.2]]]);
  },
  honest(a, h, t) {
    show(hero, { ...POSES.stand(t), x: 0, z: 1, face: 'worry', head: [-4, 0, 6] });
    show(kids[0], { ...POSES.point(t, 0), x: -2.8, z: -2.2, yaw: yawTo(-2.8, -2.2, 0, 1), face: 'happy' });
    show(kids[1], { ...POSES.point(t, 2), x: 2.8, z: -2.4, yaw: yawTo(2.8, -2.4, 0, 1), face: 'yell2' });
    show(kids[2], { ...POSES.cheer(t, 1), x: -.6, z: -5, yaw: 10, face: 'happy' });
    return track(a, [[0, [0, 5.6, 11.5, 0, 4.0, -1]], [9, [0, 5.2, 9.2, 0, 4.2, -1]]]);
  },
  mom(a, h, t) {
    const flip = smooth(h - .1, h + .2, a);
    jar.rotation.z = -Math.PI * flip;
    show(mom, { ...POSES.stand(t), armR: [168, -8 + 4 * Math.sin(t * 5), 14], armL: [-12, 44, 96], lean: -2, x: 0, z: -2, face: a < h ? 'focus' : 'yell', head: [-6, 0, 0] });
    return track(a, [[0, [0, 4.4, 13, .6, 6.2, -2]], [h, [0, 4.4, 11.4, .8, 6.6, -2]], [9, [0, 4.4, 11, .8, 6.6, -2]]]);
  },
  look(a, h, t) {
    const turn = smooth(h - .25, h, a);
    crowd(t, turn, a < h ? 'focus' : 'focus');
    show(hero, { ...POSES.stand(t), x: HP[0], z: HP[1], face: a < h - .3 ? 'smile' : a < h ? 'awkward' : 'shock', head: [0, lerp(0, -20, smooth(h - .4, h, a)), 0] });
    return track(a, [[0, [0, 7.6, 18, 0, 3.6, -1.6]], [h - .05, [.2, 7.0, 15.5, .2, 3.8, -1]], [h + .12, [HP[0], 5.8, 8.6, HP[0], 5.1, HP[1]]], [9, [HP[0], 5.8, 8.2, HP[0], 5.1, HP[1]]]]);
  },
  lie(a, h, t) {
    crowd(t, 1, a < h ? 'focus' : 'shock');
    const brace = smooth(h - .1, h + .1, a);
    show(hero, { ...mix({ ...POSES.stand(t), face: 'awkward' }, { legL: [22, 6, 44], legR: [22, 6, 44], armL: [112, 30, 128], armR: [112, 30, 128], lean: 8, head: [4, 0, 0], sq: .94 }, brace), x: HP[0], z: HP[1], face: a < h ? 'awkward' : 'wince' });
    const sh = a > h ? .05 * Math.sin(a * 60) * Math.exp(-(a - h) * 1.5) : 0;
    return track(a, [[0, [HP[0], 6.2, 10.2, HP[0], 4.9, HP[1]]], [9, [HP[0], 6.0, 9.2, HP[0], 4.7, HP[1]]]]).map((v, i) => i < 3 ? v + sh : v);
  },
  nothing(a, h, t) {
    crowd(t, 1, 'shock');
    const look = smooth(.1, .5, a);
    show(hero, { ...mix({ legL: [22, 6, 44], legR: [22, 6, 44], armL: [112, 30, 128], armR: [112, 30, 128], lean: 8, head: [4, 0, 0], sq: .94 }, { ...POSES.stand(t), armL: [62, 12, 70], armR: [62, 12, 70], head: [24, 0, 0] }, look), x: HP[0], z: HP[1], face: a < .2 ? 'wince' : a < 1.1 ? 'shock' : 'sideeye' });
    return track(a, [[0, [HP[0], 5.9, 11.5, HP[0], 4.4, -.5]], [9, [HP[0], 5.9, 10.5, HP[0], 4.4, -.5]]]);
  },
  reveal(a, h, t, len) {
    crowd(t, 1, 'shock');
    const bite = smooth(len - .9, len - .5, a);
    cookie.visible = bite > 0;
    show(hero, { ...POSES.stand(t), armR: [lerp(0, 120, bite), lerp(5, -6, bite), lerp(6, 110, bite)], x: HP[0], z: HP[1], face: a < .6 ? 'sideeye' : 'grin', head: [-4, lerp(-10, 0, smooth(0, .6, a)), 4] });
    return track(a, [[0, [HP[0], 6.1, 9.6, HP[0], 5.0, HP[1]]], [9, [HP[0], 6.2, 7.6, HP[0], 5.1, HP[1]]]]);
  },
  cta(a, h, t) {
    crowd(t, 1, 'shock');
    cookie.visible = true;
    const chew = Math.abs(Math.sin(a * 9));
    show(hero, { ...POSES.stand(t), armR: [120, -6, 110], x: HP[0], z: HP[1], face: a > .5 && a < .75 ? 'blink' : chew > .5 ? 'happy' : 'grin', head: [-4 + 3 * chew, 0, 4] });
    return track(a, [[0, [HP[0], 6.2, 7.6, HP[0], 5.1, HP[1]]], [9, [HP[0], 6.4, 9.6, HP[0], 4.8, HP[1]]]]);
  },
};
// mom and the kids, turned towards the hero by `turn` (0..1)
function crowd(t, turn, face) {
  const at = (K, [x, z], s, base) => show(K, { ...POSES.stand(t, s), x, z, yaw: lerp(base, yawTo(x, z, HP[0], HP[1]), turn), face });
  at(mom, SPOT.mom, 0, 10); at(kids[0], SPOT.k0, 1, -10); at(kids[1], SPOT.k1, 2, -20); at(kids[2], SPOT.k2, 3, 0);
}


const drawWords = makeWords(), titleDraw = makeTitle(SPEC.title);
function renderAt(t) {
  const i = beatAt(t), b = BEATS[i], a = t - b.t0, h = b.hit - b.t0, len = b.t1 - b.t0;
  ALL.forEach((k) => { k.root.visible = false; }); pieces.root.visible = false; jar.rotation.x = 0; cookie.visible = false;
  const c = SHOTS[b.shot](a, h, t, len);
  if (b.shot === 'hook') popPieces(pieces, t - popT, [POP[0], 0, POP[1]], 0);
  puffs(t);
  camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld();
  stage.render();
  drawWords(t); titleDraw(t);
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
