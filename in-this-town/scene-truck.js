// ##################################################################################################
// #  SCENE   "Hide when the ice cream truck sings" - night street, a truck, a tall thing, two kids     #
// ##################################################################################################
const stage = makeStage({ sky: '#151d38', sun: .4, hemi: .42, ground: '#1d2540', shadow: [-30, 30, 26, -30], glow: .45, env: .07 }), { scene, camera } = stage;
const night = makeNightStreet(scene, stage, { lamps: [-27, -15, -3, 9, 21], twoSides: true });
const LAST = night.lamps[0], FOG = scene.fog;
const SW = .18;
const additive = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const beamGeo = (r, len) => once('beam' + r + len, () => { const g = new THREE.ConeGeometry(r, len, 28, 1, true); g.translate(0, -len / 2, 0); return g; });

// ---- doors that open (every house), shutters and a bolt on the house across the road
const DOORS = night.houses.map((h) => {
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.0), new THREE.MeshBasicMaterial({ color: '#030305' })); hole.position.set(-2.4, 2.2, 4.25); h.add(hole);
  const piv = group(h, -3.35, .2, 4.32); add(piv, block(1.9, 4.0, .12, { r: .05 }), h.userData.roof, .95, 2.0, 0); add(piv, ball(.15), '#ffd667', 1.6, 2.0, .1);
  return { h, piv, hole, set: (k) => { piv.rotation.y = 100 * D * k; hole.visible = k > .01; } };
});
const HOME = DOORS[6];                                                         // near side, x = -5.5: door at x -3.1, z 19.95
const ACROSS = DOORS[2];                                                       // far side, x = 0: door at x -2.4, z -12.9
const SHUT = [[1.45, -1], [3.55, 1]].map(([x, s]) => { const p = group(night.houses[2], x, 2.9, 4.3); add(p, block(1.0, 2.5, .12, { r: .04 }), '#5a3a6e', -s * .52, 0, 0); return { p, set: (k) => { p.rotation.y = s * 105 * D * k; } }; });
const bolt = add(ACROSS.piv, block(.55, .2, .16, { r: .05 }), '#e8c35a', 1.4, 2.6, .12);
const porch = new THREE.PointLight('#ffc779', 0, 14, 1.3); porch.position.set(-3.1, 6.4, 19.0); scene.add(porch);
const porchBulb = add(scene, ball(.28), new THREE.MeshBasicMaterial({ color: '#ffd99a' }), -3.1, 6.9, 19.6);
const WIN0 = night.win.color.clone();

// ---- the ice cream truck: front towards +x, serving window on the +z side
function makeTruck() {
  const g = group(scene), body = '#efe9dc', pink = '#ff7eb6';
  add(g, block(5.8, 4.4, 3.7, { r: .25 }), body, -1.1, 3.0, 0); add(g, block(5.9, .55, 3.76, { r: .1 }), pink, -1.1, 1.55, 0); add(g, block(5.9, .25, 3.76, { r: .08 }), pink, -1.1, 4.6, 0);
  add(g, block(2.7, 3.0, 3.5, { r: .3 }), body, 3.1, 2.3, 0); add(g, block(.12, 1.3, 3.0, { r: .05 }), '#141826', 4.42, 3.0, 0);
  for (const s of [-1, 1]) add(g, block(1.4, 1.1, .1, { r: .04 }), '#141826', 3.2, 3.0, s * 1.76);
  for (const x of [-2.7, 2.9]) for (const z of [-1.7, 1.7]) { add(g, tube(.74, .5, { seg: 20 }), '#1c1c22', x, .74, z, 90); add(g, tube(.32, .54), '#c9c9d1', x, .74, z, 90); }
  add(g, block(.3, .5, 3.6, { r: .1 }), '#b9b9c2', 4.5, .95, 0);
  add(g, block(3.0, 2.0, .14, { r: .05 }), pink, -1.4, 3.4, 1.85);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.5), new THREE.MeshBasicMaterial({ color: '#0a0610' })); hole.position.set(-1.4, 3.45, 1.93); g.add(hole);
  add(g, block(3.0, .14, 1.1, { r: .05 }), plastic('#ffffff', { map: stripes('#ff7eb6', '#ffffff', 6) }), -1.4, 4.75, 2.35, 22);
  add(g, block(3.0, .15, .6, { r: .05 }), '#ffffff', -1.4, 2.62, 2.15);
  add(g, lathe('trcone', [[0, 0], [.85, 2.1], [.95, 2.25], [0, 2.25]]), '#d9a05b', -1.1, 5.2, 0);
  const scoopMat = new THREE.MeshBasicMaterial({ color: '#ff8fc0' }); add(g, ball(1.0), scoopMat, -1.1, 7.85, 0);
  add(g, tube(.16, 1.0, { top: .55 }), '#a9adb8', 3.4, 4.3, 0, 0, 0, -62);
  const runA = new THREE.MeshBasicMaterial({ color: '#ff7eb6' }), runB = new THREE.MeshBasicMaterial({ color: '#ffd84a' });
  for (let i = 0; i < 10; i++) for (const z of [-1.92, 1.92]) add(g, ball(.13), i % 2 ? runA : runB, -3.8 + i * .6, 5.0, z);
  const headMat = new THREE.MeshBasicMaterial({ color: '#fff4d8' }), tailMat = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  for (const z of [-1.25, 1.25]) { add(g, ball(.3), headMat, 4.5, 1.75, z); add(g, block(.1, .5, .4, { r: .03 }), tailMat, -4.06, 2.0, z * 1.2); }
  const spot = new THREE.SpotLight('#fff1d0', 0, 55, .42, .6, 1.1); spot.position.set(4.7, 1.9, 0); spot.target.position.set(30, 0, 0); g.add(spot, spot.target);
  const beams = [-1.25, 1.25].map((z) => { const m = new THREE.Mesh(beamGeo(2.6, 18), additive('#fff2c8')); m.position.set(4.6, 1.75, z); m.rotation.z = Math.PI / 2; m.castShadow = false; g.add(m); return m; });
  const pinkL = new THREE.PointLight('#ff6fb0', 0, 10, 1.3); pinkL.position.set(-1.4, 3.6, 3.2); g.add(pinkL);
  const C = { head: new THREE.Color('#fff4d8').multiplyScalar(2.2), tail: new THREE.Color('#ff2a2a').multiplyScalar(1.8), off: new THREE.Color('#2a2622') };
  return {
    g, place(x, z, yaw) { g.visible = true; g.position.set(x, 0, z); g.rotation.y = yaw * D; },
    set(k, t = 0, blink = 1) {
      spot.intensity = 260 * k; beams.forEach((b) => { b.material.opacity = .055 * k; }); pinkL.intensity = 16 * k;
      headMat.color.copy(C.off).lerp(C.head, k); tailMat.color.copy(C.off).lerp(C.tail, Math.max(k, .25));
      const on = (Math.floor(t * 4) % 2) || !blink; runA.color.set(on ? '#ff7eb6' : '#3a2230').multiplyScalar(k > .5 ? (on ? 1.8 : 1) : .4); runB.color.set(!on ? '#ffd84a' : '#3a3220').multiplyScalar(k > .5 ? (!on ? 1.8 : 1) : .4);
      scoopMat.color.set('#ff8fc0').multiplyScalar(lerp(.35, 1.7, k));
    },
  };
}
const truck = makeTruck();

// ---- it: twice as tall as a kid, black, three long fingers, a glowing blank face
function makeThing() {
  const g = group(scene), mat = new THREE.MeshStandardMaterial({ color: '#07070b', roughness: .85 });
  const hip = group(g, 0, 5.0, 0);
  const legs = [-1, 1].map((s) => { const L = group(hip, s * .42, 0, 0); add(L, block(.5, 5.0, .5, { r: .12, y0: -2.5 }), mat); return L; });
  const torso = group(hip); add(torso, block(1.5, 3.4, .8, { r: .22, y0: 1.7 }), mat);
  const arms = [-1, 1].map((s) => {
    const A = group(torso, s * .95, 3.1, 0); add(A, block(.34, 4.6, .34, { r: .1, y0: -2.3 }), mat);
    const hand = group(A, 0, -4.6, 0); for (const f of [-1, 0, 1]) add(hand, block(.11, 1.35, .11, { r: .05, y0: -.65 }), mat, f * .16, 0, 0, 12, 0, f * 9); return A;
  });
  const neck = group(torso, 0, 3.4, 0); add(neck, block(.3, .7, .3, { r: .1, y0: .35 }), mat);
  const head = group(neck, 0, .65, 0); add(head, block(1.3, 1.75, 1.1, { r: .32, y0: .87 }), mat);
  const faceMat = new THREE.MeshBasicMaterial({ map: paint(256, 340, (c) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 256, 340); c.fillStyle = '#f4f1ea'; c.beginPath(); c.ellipse(128, 170, 112, 158, 0, 0, TAU); c.fill();
    c.fillStyle = '#000'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(128 + s * 46, 132, 22, 44, s * .12, 0, TAU); c.fill(); }
    c.strokeStyle = '#000'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(58, 236); c.quadraticCurveTo(128, 262, 198, 236); c.stroke();
  }) });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.5), faceMat); face.position.set(0, .87, .57); head.add(face);
  const glow = new THREE.PointLight('#dfe8ff', 0, 8, 1.5); glow.position.set(0, .9, 1.4); head.add(glow);
  return { g, hip, legs, torso, arms, head, faceMat, glow };
}
const thing = makeThing();
function poseThing({ x, z, y = 0, yaw = 0, lean = 0, step = 0, arms = [[4, 6], [4, 6]], nod = 0, turn = 0, tip = 0, glow = 1 }) {
  const T = thing; T.g.visible = true; T.g.position.set(x, y, z); T.g.rotation.y = yaw * D;
  T.legs[0].rotation.x = step * D; T.legs[1].rotation.x = -step * D; T.torso.rotation.x = lean * D;
  T.arms.forEach((A, i) => { A.rotation.set(-arms[i][0] * D, 0, (i ? 1 : -1) * arms[i][1] * D); });
  T.head.rotation.set(nod * D, turn * D, tip * D, 'YXZ');
  T.faceMat.color.setScalar(lerp(.5, 1.7, glow)); T.glow.intensity = 9 * glow;
}
// its arm alone, reaching out of the truck window with a cone
const ARM = group(scene); { const m = thing.torso.children[0].material; add(ARM, block(.34, .34, 4.2, { r: .1 }), m, 0, 0, -2.1); for (const f of [-1, 0, 1]) add(ARM, block(.11, .11, 1.2, { r: .05 }), m, f * .17, -.05, .5, 25, f * 8, 0); }
function makeCone(parent, x, y, z, s = 1) { const g = group(parent, x, y, z); g.scale.setScalar(s); add(g, lathe('cone', [[0, -1.1], [.34, 0], [.38, .08], [0, .08]]), '#d9a05b'); add(g, ball(.42), '#ff8fc0', 0, .36, 0); return g; }
const armCone = makeCone(ARM, 0, -.1, 1.0, .9); armCone.rotation.x = 10 * D;

// ---- park at the west end: swings under the last streetlight
function makeSwing(x, z) {
  const g = group(scene, x, 0, z), red = '#c0392b';
  for (const s of [-1, 1]) for (const f of [-1, 1]) add(g, tube(.15, 7.7), red, s * 3.6, 3.75, f * .9, f * 13);
  add(g, tube(.16, 7.8), red, 0, 7.45, 0, 0, 0, 90);
  const seats = [-1.4, 1.4].map((sx) => { const P = group(g, sx, 7.3, 0); for (const c of [-.6, .6]) add(P, tube(.04, 5.0), '#9aa0a8', c, -2.5, 0); add(P, block(1.4, .16, .62, { r: .05 }), '#2c2f38', 0, -5.0, 0); return P; });
  return { g, seats };
}
const SWING = makeSwing(-31, -13);
PROPS.tree(scene, -36, -16, 1.2, '#3f8f3a'); PROPS.bush(scene, -24.5, -12, 1.1);
// the lost boy's cap and his dropped cone, on the near pavement
const CAP = group(scene, 12.4, SW, 5.8); HATS.cap(CAP, plastic('#2f7be0', { rough: .7 })); CAP.children.forEach((m) => { m.position.y -= .25; });
const DROP = makeCone(scene, 13.6, .5, 6.1, .8); DROP.rotation.set(0, 0, 70 * D);
const MELT = add(scene, tube(.7, .05), '#ff8fc0', 14.4, SW + .03, 6.2); MELT.scale.set(1, 1, .7);

// ---- a kid's bedroom, far away from the street (x 200)
const RX = 200;
function makeBedroom() {
  const g = group(scene, RX, 0, 0);
  const planks = paint(64, 256, (c) => { c.fillStyle = '#6b4a35'; c.fillRect(0, 0, 64, 256); c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, 64, 2); }); planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(1, 4);
  add(g, block(18, .4, 14, { r: .02, shade: 0 }), plastic('#ffffff', { map: planks }), 0, -.2, 0);
  const paper = paint(64, 64, (c) => { c.fillStyle = '#2a3058'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#323a6a'; c.fillRect(0, 0, 32, 64); }); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(9, 1);
  add(g, block(18, 11, .4, { r: .02, shade: 0 }), plastic('#ffffff', { map: paper }), 0, 5.5, -7); add(g, block(.4, 11, 14, { r: .02, shade: 0 }), plastic('#ffffff', { map: paper }), -9, 5.5, 0);
  const glass = new THREE.MeshBasicMaterial({ color: '#33467e' });
  add(g, block(3.5, 3.9, .2, { r: .05 }), '#e9e4da', 3.5, 5.6, -6.75); const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.4), glass); pane.position.set(3.5, 5.6, -6.6); g.add(pane);
  add(g, block(3.0, .12, .12), '#e9e4da', 3.5, 5.6, -6.55); add(g, block(.12, 3.4, .12), '#e9e4da', 3.5, 5.6, -6.55);
  const curt = [-1, 1].map((s) => add(g, block(1.1, 4.6, .25, { r: .1 }), '#7b2d5a', 3.5 + s * 2.2, 5.4, -6.4));
  const bed = group(g, -3.5, 0, -2.8), wood = '#5b3d2e';
  for (const x of [-1.7, 1.7]) for (const z of [-2.9, 2.9]) add(bed, tube(.18, 1.8), wood, x, .9, z);
  add(bed, block(3.9, .5, 6.3, { r: .08 }), wood, 0, 1.95, 0); add(bed, block(3.6, .8, 6.0, { r: .22 }), '#eeeef2', 0, 2.6, 0);
  add(bed, block(4.1, 3.4, .3, { r: .1 }), wood, 0, 2.7, -3.2); add(bed, block(2.6, .55, 1.2, { r: .26 }), '#f7f7fa', 0, 3.25, -2.3);
  const sheet = group(bed); add(sheet, block(3.85, .3, 4.3, { r: .15 }), '#3b5bdb', 0, 3.05, .9); for (const s of [-1, 1]) add(sheet, block(.12, 1.1, 4.3, { r: .05 }), '#3b5bdb', s * 1.95, 2.55, .9);
  const thrown = group(bed); add(thrown, block(3.9, .55, 1.6, { r: .25 }), '#3b5bdb', 0, 3.1, 2.4, 0, 0, 4); add(thrown, block(3.6, .4, 1.0, { r: .2 }), '#3b5bdb', .3, 2.55, 3.2, -40);
  add(g, tube(3.0, .06, { seg: 30 }), '#7c3446', 1.8, .03, 1.8); add(g, ball(.55), '#f5c542', 0.6, .55, 3.6);
  const rock = group(g, 5.6, 0, -1.2); rock.rotation.y = -30 * D;
  for (const s of [-1, 1]) { add(rock, block(.18, .2, 3.0, { r: .08 }), wood, s * .95, .12, 0); add(rock, tube(.1, 1.7), wood, s * .95, 1.0, .8); add(rock, tube(.1, 3.6), wood, s * .95, 2.0, -.8); add(rock, block(.2, .15, 1.9, { r: .06 }), wood, s * 1.0, 2.75, 0); }
  add(rock, block(2.1, .25, 2.0, { r: .08 }), '#8a3b3b', 0, 1.9, 0); add(rock, block(2.0, 2.4, .22, { r: .08 }), wood, 0, 3.3, -.9, -8);
  const moonL = new THREE.PointLight('#7f93ff', 10, 26, 1.2); moonL.position.set(3.5, 6, -4); g.add(moonL);
  const fill = new THREE.PointLight('#5a68b0', 5, 22, 1.3); fill.position.set(3, 3, 7); g.add(fill);
  const sweep = new THREE.SpotLight('#fff1c8', 0, 60, .3, .55, 1.0); sweep.position.set(3.5, 5.6, -18); g.add(sweep, sweep.target);
  return { g, glass, curt, sheet, thrown, rock, moonL, fill, sweep, lights: [moonL, fill, sweep] };
}
const room = makeBedroom();
function roomSet({ empty = false, sweepX = null, t = 0 }) {
  room.sheet.visible = !empty; room.thrown.visible = empty;
  room.rock.rotation.x = empty ? 9 * D * Math.sin(t * 2.6) : 0;
  room.lights.forEach((L) => { L.visible = true; });
  if (sweepX === null) { room.sweep.intensity = 0; room.glass.color.set('#33467e'); }
  else { room.sweep.intensity = 900; room.sweep.target.position.set(sweepX, 0, 1); room.glass.color.set('#33467e').lerp(new THREE.Color('#fff1c8'), clamp(1 - Math.abs(sweepX - 3.5) / 7)).multiplyScalar(1.4); }
}

// ---- people
const leo = makeKid({ shirt: '#22c55e', hoodie: true, pants: '#3a3f55', shoes: '#ff4b3e', sole: '#ffffff', hat: ['beanie', '#a855f7', '#ffffff'], hair: ['short', '#5a3520'], badge: ['bolt', '#a855f7'], sleeveBand: '#ffffff', face: { plaster: true } });
const mia = makeKid({ shirt: '#ffd84a', dungarees: '#ff6f91', pants: '#ff6f91', hair: ['buns', '#5a3520'], shoes: '#ffffff', face: { blush: true, brow: '#5a3520' } }); mia.root.scale.setScalar(.8);
const boy = makeKid({ shirt: '#ff5040', pants: '#2c3e66', hat: ['cap', '#2f7be0'], hair: ['short', '#7a4a28'], shoes: '#ffffff' });
const RUNNERS = [
  { shirt: '#ff6f91', pants: '#2c6fb0', hair: ['bob', '#f2b632'], glasses: '#2a2a33' },
  { shirt: '#16b3c9', pants: '#59507a', skin: '#a56b46', hair: ['swoop', '#2a1a14'], badge: ['star', '#ffffff'] },
  { shirt: '#8d4dff', stripe: '#ffffff', pants: '#2b4a8f', skin: '#c98d5f', hair: ['pony', '#4a2a18'] },
].map((s) => makeKid({ shoes: '#ffffff', ...s }));
const ALL = [leo, mia, boy, ...RUNNERS]; ALL.forEach((k) => scene.add(k.root));
// Leo's torch, in his right hand
const torch = group(leo.elbowR, 0, -1.0, .15); add(torch, tube(.17, .9), '#2b2f3a', 0, -.1, 0);
const lensMat = new THREE.MeshBasicMaterial({ color: '#3a3530' }); add(torch, ball(.18), lensMat, 0, -.58, 0);
const tSpot = new THREE.SpotLight('#fff1d0', 0, 30, .3, .55, 1.2); tSpot.position.set(0, -.62, 0); tSpot.target.position.set(0, -12, 0); torch.add(tSpot, tSpot.target);
const tBeam = new THREE.Mesh(beamGeo(1.5, 9), additive('#fff3cf')); tBeam.position.y = -.62; tBeam.castShadow = false; torch.add(tBeam);
const torchOn = (k) => { torch.visible = true; tSpot.intensity = 60 * k; tBeam.material.opacity = .07 * k; lensMat.color.set(k > .5 ? '#fff4d0' : '#3a3530').multiplyScalar(k > .5 ? 2 : 1); };

// ---- places and times
const HOME_AT = [[-4.0, 18.3], [-2.2, 18.2]], SPLIT = [[-5.7, 17.4], [-.7, 17.3]];
const MIA_AT = [-27.6, -6.4], LEO_FOUND = [-25.9, -5.9];
const wordAt = (shot, i) => wordsOf(shot)[i] ? wordsOf(shot)[i].t0 : beatOf(shot).hit;
const swingAng = (t) => 20 * Math.sin(t * 2.5);
function miaOnSwing(t, face = 'smile') {
  const P = SWING.seats[0], a = swingAng(t); P.rotation.x = a * D;
  const px = -31 - 1.4, py = 7.3 - 5 * Math.cos(a * D), pz = -13 + 5 * Math.sin(a * D);
  show(mia, { ...POSES.sit(t), x: px, y: py - .05, z: pz + .1, yaw: 0, tilt: a * .8, face, head: [0, 10 * Math.sin(t * .7), 0] });
}
const walk = (t, s = 0) => { const p = POSES.run(t * 9 + s); return { ...p, legL: p.legL.map((v) => v * .5), legR: p.legR.map((v) => v * .5), armL: [p.armL[0] * .4, 8, 20], lean: 4, twist: p.twist * .4, face: 'worry' }; };
const thingWalk = (t) => 16 * Math.sin(t * 2.2);

// ---- shots: each returns [camera x, y, z, look x, y, z, fov]
const SHOTS = {
  hook(a, h, t) {
    if (a < h) {   // the truck rolls down the street, lit up; every window glows
      truck.place(9 - 2.0 * a, -1.5, 180); truck.set(1, t);
      return [...track(a, [[0, [0, 11, 17, 2, 2.5, -5]], [6, [-1, 9.6, 15.5, 2, 2.6, -5]]]), 58];
    }
    const b = a - h; roomSet({ sweepX: lerp(12, -10, clamp(b / 2.2)), t });   // under the bed, its lights sweep past the window
    show(leo, { air: true, x: RX - 3.5, y: -1.62, z: -3.1, yaw: 0, tilt: 90, head: [-72, 6 * Math.sin(t * 2), 0], armL: [165, 18, 30], armR: [165, 18, 30], face: b > .5 ? 'scared' : 'shock' });
    return [...track(b, [[0, [RX + .2, 1.0, 5.2, RX - 3.3, .8, -.3]], [3, [RX - .6, .95, 4.2, RX - 3.4, .8, -.3]]]), 50];
  },
  cone(a, h, t) {   // last summer: a boy at the window, and a long black hand gives him a cone
    truck.place(12, -1.5, 0); truck.set(1, t, 0);
    const out = smooth(h - .9, h, a); ARM.visible = true; ARM.position.set(10.6, 3.55, lerp(-.8, 1.7, out)); ARM.rotation.set(8 * D, 0, 0);
    show(boy, { ...POSES.stand(t), x: 9.4, z: 3.1, yaw: 180, armL: [lerp(10, 70, out), 10, 30], armR: [lerp(10, 70, out), 10, 30], face: a < h ? 'happy' : 'grin', head: [-8, 0, 0] });
    return [...track(a, [[0, [19.6, 4.8, 9.0, 10.2, 3.5, 1.6]], [4, [18.8, 4.6, 8.4, 10.2, 3.5, 1.6]]]), 48];
  },
  cap(a, h, t) {   // only his cap left, still rocking, and the truck driving away
    truck.place(18 + 6 * a, -1.5, 0); truck.set(.6, t, 0);
    CAP.rotation.set(-14 * D + 9 * D * Math.exp(-2.2 * a) * Math.sin(a * 9), 30 * D, 0);
    return [...track(a, [[0, [8.2, 2.3, 10.8, 13.2, .7, 5.0]], [3, [8.8, 2.0, 10.2, 13.2, .6, 5.1]]]), 48];
  },
  nine(a, h, t) {   // nine o'clock: the music starts, the truck lights up
    truck.place(6, -1.5, 0); const k = smooth(h - .05, h + .15, a) * (a < h + .5 ? .6 + .4 * flicker(a * 3, 2, 1) : 1); truck.set(k, t);
    return [...track(a, [[0, [14.5, 3.4, 8.6, 6, 3.6, -1.5]], [h, [13.6, 3.6, 7.8, 6, 3.8, -1.5]], [4, [12.8, 4.0, 7.0, 6, 4.0, -1.5]]]), 54];
  },
  runhome(a, h, t, len) {   // every kid runs home, doors slam behind them
    truck.place(-34, -1.5, 0); truck.set(1, t);
    const plan = [[-13.4, -8, 6.2], [-2.4, 1, 6.8], [8.6, 6, 6.0]];
    RUNNERS.forEach((K, i) => { const [dx, x0, z0] = plan[i], k = smooth(0, len - .35, a + i * .06), x = lerp(x0, dx, k), z = lerp(z0, -12.2, k);
      if (k < .985) show(K, { ...POSES.run(t * 16 + i * 2), x, z, y: (z > 4.5 && z < 7.5) || (z < -4.5 && z > -7.5) ? SW : 0, yaw: yawTo(x0, z0, dx, -12.2), face: 'scared' }); });
    [1, 2, 3].forEach((j) => DOORS[j].set(1 - smooth(len - .3, len - .1, a)));
    return [...track(a, [[0, [-1, 4.4, 15, -1, 3.4, -8]], [3, [-1.2, 4.8, 13.6, -1, 3.4, -9]]]), 56];
  },
  lock(a, h, t) {
    const t0 = beatOf('lock').t0, tShut = wordAt('lock', 1) - t0, tDoors = wordAt('lock', 2) - t0, tLock = wordAt('lock', 3) - t0;
    SHUT.forEach((S) => S.set(1 - smooth(tShut - .12, tShut + .02, a)));
    ACROSS.set(1 - smooth(tDoors - .12, tDoors + .02, a)); bolt.position.x = lerp(1.4, 2.05, smooth(tLock - .05, tLock + .08, a));
    if (a < tDoors - .1) return [2.5, 3.4, -7.6, 2.5, 3.1, -13, 46];
    return [...track(a - tDoors, [[0, [-1.3, 2.9, -8.4, -1.6, 2.4, -13]], [2, [-1.2, 2.8, -9.2, -1.6, 2.4, -13]]]), 44];
  },
  sister(a, h, t) {   // Mia, alone on the swings under the last streetlight
    miaOnSwing(t, 'smile');
    return [...track(a, [[0, [-24.2, 5.2, -.8, -31.5, 3.6, -12.5]], [5, [-25.2, 4.8, -2.6, -31.8, 3.6, -12.6]]]), 52];
  },
  flash(a, h, t) {   // Leo grabs the torch
    porch.intensity = 18; const up = smooth(h - .5, h - .1, a);
    show(leo, { ...POSES.stand(t), x: -3.1, z: 17.4, yaw: 180, armR: [lerp(10, 78, up), 4, lerp(40, 10, up)], face: 'focus', head: [4, 0, 0] });
    torchOn(smooth(h - .05, h + .05, a));
    return [...track(a, [[0, [.6, 4.8, 10.4, -3.1, 3.4, 17.4]], [3, [.2, 4.7, 11.2, -3.1, 3.5, 17.4]]]), 48];
  },
  turn(a, h, t) {   // the truck turns onto their street at the far end, Leo walking towards the park
    const u = smooth(0, h + .6, a), phi = u * 90, x = 36 + 8 * Math.cos(phi * D), z = -9.5 + 8 * Math.sin(phi * D);
    truck.place(x, z, -90 - phi); truck.set(1, t);
    const lx = -12 - 1.2 * a; show(leo, { ...walk(t), x: lx, z: 1.5, yaw: -90, head: [0, lerp(0, 70, smooth(h - .3, h + .2, a)), 0], armR: [28, 4, 10], face: a > h ? 'scared' : 'worry' }); torchOn(1);
    return [...track(a, [[0, [-24, 4.6, 6.0, 24, 3.2, -4]], [3, [-23.4, 4.5, 5.8, 24, 3.2, -4]]]), 34];
  },
  closer1(a, h, t) {   // it stands in the road, black against the headlights
    truck.place(30, -1.5, 180); truck.set(1, t);
    poseThing({ x: 16 - .6 * smooth(h - .2, h + .4, a), z: 0, yaw: -90, step: smooth(h - .2, h + .4, a) * 14, arms: [[3, 5], [3, 5]], tip: 8 });
    show(leo, { ...POSES.stand(t), x: -17, z: 5.2, y: SW, yaw: 90, armR: [72, 4, 10], face: 'scared' }); torchOn(1);
    return [...track(a, [[0, [-23.2, 4.4, 3.0, 16, 5.0, 0]], [2, [-23.0, 4.4, 2.9, 15, 5.0, 0]]]), 17];
  },
  closer2(a, h, t) {
    truck.place(30, -1.5, 180); truck.set(1, t);
    if (a < h + .35) {   // closer, under a lamp that is failing
      night.lamps[3].set(flicker(t, 4, .8));
      poseThing({ x: 8.5 - .8 * smooth(h - .2, h + .3, a), z: -2.2, yaw: -95, step: 14 * smooth(h - .3, h + .2, a), tip: 14, arms: [[3, 5], [3, 5]] });
      show(leo, { ...POSES.stand(t), x: -17, z: 5.2, y: SW, yaw: 90, armR: [72, 4, 10], face: 'scared' }); torchOn(1);
      return [-23.0, 4.4, 2.9, 8, 5.2, -2.2, 24];
    }
    show(leo, { ...POSES.stand(t), x: -17, z: 5.2, y: SW, yaw: lerp(90, -60, smooth(h + .5, h + 1.1, a)), armR: [72, 4, 10], face: 'scared', head: [-4, 0, 0] }); torchOn(1);
    return [-13.2, 4.6, 8.4, -17, 4.2, 5.2, 44];
  },
  found(a, h, t) {   // under the last streetlight
    LAST.set(flicker(t, 1, .4));
    show(mia, { ...POSES.stand(t), x: MIA_AT[0], z: MIA_AT[1], y: SW, yaw: 55, face: a < h ? 'worry' : 'shock', armR: [40, 10, 10] });
    show(leo, { ...POSES.stand(t), x: LEO_FOUND[0], z: LEO_FOUND[1], y: SW, yaw: -110, armR: [72, 4, 10], armL: [lerp(10, 55, smooth(h - .3, h + .2, a)), 6, 10], face: 'worry' }); torchOn(1);
    return [...track(a, [[0, [-31.8, 4.6, .2, -26.7, 3.2, -6.2]], [3, [-31.2, 4.4, -.6, -26.7, 3.2, -6.2]]]), 46];
  },
  run(a, h, t, len) {   // run!
    truck.place(30, -1.5, 180); truck.set(1, t);
    poseThing({ x: 6, z: -1, yaw: -100, step: thingWalk(t), tip: 14 });
    const k = .42 * smooth(0, len + .8, a), p = (q) => [lerp(q[0], -3.1, k), lerp(q[1], 18, k)];
    const [lx, lz] = p(LEO_FOUND), [mx, mz] = p(MIA_AT);
    show(leo, { ...POSES.run(t * 17), x: lx, z: lz, y: 0, yaw: 52, armR: [72, 30, 10], face: 'scared' }); torchOn(1);
    show(mia, { ...POSES.run(t * 19 + 1), x: mx + 1.2, z: mz - 1.4, y: 0, yaw: 52, face: 'scared', armL: [70, 30, 10] });
    const cx = (lx + mx) / 2, cz = (lz + mz) / 2;
    return [cx + 9.5, 4.2, cz + 3.5, cx, 2.8, cz, 52];
  },
  pound(a, h, t) {   // they pound on their door; nobody answers
    porch.intensity = 18 * flicker(t, 7, .25);
    const knock = (s) => { const b = Math.max(0, Math.sin(t * 15 + s)); return { armL: [140 + 25 * b, 8, 30], armR: [140 + 25 * Math.max(0, Math.sin(t * 15 + s + 2)), 8, 30] }; };
    show(leo, { ...POSES.stand(t), ...knock(0), x: HOME_AT[0][0], z: HOME_AT[0][1], yaw: 0, face: 'yell' });
    show(mia, { ...POSES.stand(t), ...knock(1), x: HOME_AT[1][0], z: HOME_AT[1][1], yaw: 6, face: 'scared' }); torch.visible = false; torchOn(0);
    return [...track(a, [[0, [3.6, 5.4, 12.8, -3.1, 3.8, 19.2]], [4, [3.0, 5.3, 13.6, -3.1, 3.8, 19.2]]]), 50];
  },
  blackout(a, h, t) {   // then the last light goes out
    const off = smooth(h - .05, h + .1, a), pre = a < h ? flicker(t * 2, 7, .8) : 0;
    porch.intensity = 18 * pre; night.lamps.forEach((L) => L.set((1 - off) * flicker(t, 2, .5)));
    show(leo, { ...POSES.stand(t), x: HOME_AT[0][0], z: HOME_AT[0][1], yaw: 160, face: 'scared' }); show(mia, { ...POSES.stand(t), x: HOME_AT[1][0], z: HOME_AT[1][1], yaw: 190, face: 'scared' });
    DARK = smooth(h + .05, h + .25, a); STARS = DARK;
    return [-1.5, 6.4, 8.5, -3.1, 4.2, 19, 52];
  },
  back(a, h, t) {   // when it came back, every door on the street was open
    night.win.color.set('#000000'); night.lamps.forEach((L, i) => L.set(.55 * flicker(t, i, .4)));
    DOORS.forEach((d) => { if (d !== HOME) d.set(1); });
    DARK = 1 - smooth(0, .35, a);
    return [...track(a, [[0, [-3, 9.5, 12.5, -3, 3, -13]], [4, [-3, 8.6, 10.5, -3, 3, -13]]]), 54];
  },
  beds(a, h, t) {   // every bed was empty
    roomSet({ empty: true, t });
    return [...track(a, [[0, [RX + 5.5, 4.4, 6.6, RX - 3, 2.6, -2.6]], [3, [RX + 4.6, 4.2, 5.6, RX - 3, 2.6, -2.6]]]), 52];
  },
  twist1(a, h, t) {   // they were never hiding from the truck
    night.win.color.set('#000000'); porch.intensity = 8 * flicker(t, 3, .5);
    show(leo, { ...POSES.stand(t), x: HOME_AT[0][0], z: HOME_AT[0][1], yaw: 172, face: 'shock', armR: [60, 4, 10] }); torchOn(.7);
    show(mia, { ...POSES.stand(t, 1), x: HOME_AT[1][0], z: HOME_AT[1][1], yaw: 188, face: 'scared' });
    return [...track(a, [[0, [-1.0, 4.6, 12.0, -3.1, 4.0, 18.3]], [3, [-1.2, 4.5, 13.0, -3.1, 4.0, 18.3]]]), 46];
  },
  twist2(a, h, t) {   // the song told it where to find them
    night.win.color.set('#000000'); truck.place(12, -1.5, 180); truck.set(1, t);
    if (a < h - .15) return [...track(a, [[0, [3.2, 4.2, 9.5, 11, 4.6, -1.5]], [2, [3.8, 4.4, 8.6, 11, 4.8, -1.5]]]), 44];
    poseThing({ x: 6.5, z: 2.2, yaw: 0, turn: lerp(80, 0, smooth(h - .1, h + .1, a)), tip: 10, glow: 1 });
    return [...track(a - h, [[0, [4.2, 3.2, 11.5, 6.5, 8.2, 2.2]], [2, [4.4, 3.4, 10.6, 6.5, 8.4, 2.2]]]), 48];
  },
  door(a, h, t, len) {   // Leo's door slowly opens
    night.win.color.set('#000000'); porch.intensity = 6 * flicker(t, 5, .6);
    HOME.set(.72 * smooth(.2, len, a));
    show(leo, { ...POSES.stand(t), x: SPLIT[0][0], z: SPLIT[0][1], yaw: 20, armR: [72, 4, 10], face: 'shock' }); torchOn(1);
    show(mia, { ...POSES.stand(t, 1), x: SPLIT[1][0], z: SPLIT[1][1], yaw: -20, face: 'scared', armL: [50, 20, 60] });
    return [...track(a, [[0, [-3.1, 6.4, 8.6, -3.1, 3.6, 19.9]], [3, [-3.1, 6.2, 9.8, -3.1, 3.6, 19.9]]]), 46];
  },
  monster(a, h, t) {   // "you're late."
    night.win.color.set('#000000'); HOME.set(.72);
    const out = smooth(0, h - .2, a), snap = smooth(h - .02, h + .08, a);
    poseThing({ x: -3.1, y: -3.0, z: lerp(24.4, 23.4, out), yaw: 180, lean: 62, nod: -42, tip: lerp(lerp(0, 14, out), 38, snap), arms: [[70, 22], [70, 22]], glow: 1 });
    show(leo, { ...POSES.stand(t), x: SPLIT[0][0], z: SPLIT[0][1] - .2, yaw: 20, armR: [30, 4, 10], face: 'scared', lean: -6 }); torchOn(1);
    show(mia, { ...POSES.stand(t, 1), x: SPLIT[1][0], z: SPLIT[1][1] - .2, yaw: -20, face: 'scared', lean: -6 });
    END = smooth(h + .85, h + .9, a);
    const c0 = [-3.1, 6.2, 9.8, -3.1, 3.8, 19.6], c1 = [-3.1, 5.8, 11.0, -3.3, 4.3, 19.2];
    return [...c0.map((v, i) => lerp(v, c1[i], smooth(h - .5, h + .15, a))), lerp(46, 40, snap)];
  },
};

// ---- blackout, stars, the hard cut at the end
let DARK = 0, STARS = 0, END = 0;
const dark = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); dark.setAttribute('width', 1080); dark.setAttribute('height', 1920); dark.setAttribute('fill', '#000'); svg.prepend(dark);
const stars = document.createElementNS('http://www.w3.org/2000/svg', 'g'); { const r = rng(9); for (let i = 0; i < 40; i++) stars.innerHTML += `<circle cx="${(r() * 1080).toFixed(0)}" cy="${(80 + r() * 900).toFixed(0)}" r="${(1.2 + r() * 2.4).toFixed(1)}" fill="#dfe6ff"/>`; } dark.after(stars);
const drawWords = makeWords(1230, { hotColor: '#EC1C24', size: 104, hotSize: 120 }), titleDraw = makeTitle(SPEC.title);

function renderAt(t) {
  const i = beatAt(t), b = BEATS[i], a = t - b.t0, h = b.hit - b.t0, len = b.t1 - b.t0;
  ALL.forEach((k) => { k.root.visible = false; }); torch.visible = false; thing.g.visible = false; ARM.visible = false; truck.g.visible = false; truck.set(0);
  night.lamps.forEach((L, j) => L.set(flicker(t, j, .2))); porch.intensity = 0; night.win.color.copy(WIN0);
  DOORS.forEach((d) => d.set(0)); SHUT.forEach((S) => S.set(1)); bolt.position.x = 1.4; HOME.set(0);
  room.lights.forEach((L) => { L.visible = false; }); DARK = 0; STARS = 0; END = 0;
  SWING.seats.forEach((P, j) => { P.rotation.x = 4 * D * Math.sin(t * 1.3 + j); });
  if (['hook', 'cone', 'cap', 'nine', 'runhome', 'lock'].includes(b.shot)) SWING.seats.forEach((P) => { P.rotation.x = 0; });
  const c = SHOTS[b.shot](a, h, t, len);
  scene.fog = room.lights[0].visible ? null : FOG;
  porchBulb.material.color.set(porch.intensity > 1 ? '#ffd99a' : '#3a3428').multiplyScalar(porch.intensity > 1 ? 1.6 : 1);
  camera.fov = c[6] || 58; camera.updateProjectionMatrix();
  camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld();
  stage.render();
  dark.setAttribute('opacity', Math.max(DARK * .97, END).toFixed(3)); stars.setAttribute('opacity', (STARS * (1 - END)).toFixed(3));
  drawWords(t); titleDraw(t);
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
