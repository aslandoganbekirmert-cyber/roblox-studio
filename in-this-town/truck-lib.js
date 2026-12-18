// ##################################################################################################
// #  TRUCK LIB   the ice cream truck world: night street with a home, the truck, "it", a kids' room   #
// #  A scene file defines SHOTS = { shot(a, h, t, len) -> [cam x,y,z, look x,y,z, fov] } and calls run() #
// ##################################################################################################
const stage = makeStage({ sky: '#151d38', sun: .4, hemi: .42, ground: '#1d2540', shadow: [-30, 30, 26, -30], glow: .45, env: .07 }), { scene, camera } = stage;
const night = makeNightStreet(scene, stage, { lamps: [-15, -3, 9, 21], twoSides: true });
const FOG = scene.fog, SW = .18, CUT = SPEC.cut ?? Infinity;
const additive = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const beamGeo = (r, len) => once('beam' + r + len, () => { const g = new THREE.ConeGeometry(r, len, 28, 1, true); g.translate(0, -len / 2, 0); return g; });

// faces that read as fear, not fun (the kit's "scared" has a wide open grin)
Object.assign(FACES, {
  terror: { eyes: 'wide', brow: -26, lift: 26, mouth: 'wavy' },
  gasp: { eyes: 'wide', brow: -22, lift: 22, mouth: 'o' },
  sleep: { eyes: 'closed', brow: 0, lift: 0, mouth: 'line' },
  hum: { eyes: 'closed', brow: -8, lift: 8, mouth: 'o' },
  eerie: { eyes: 'dot', brow: 6, lift: -6, mouth: 'smile' },
});

// ---- day / night (the morning after)
const NIGHT = { sky: new THREE.Color('#151d38'), sun: .4, hemi: .42, env: .07, hc: new THREE.Color('#6f86c9') };
function setDay(on) {
  scene.background.set(on ? '#a9d8f5' : '#151d38'); stage.sun.intensity = on ? 1.7 : NIGHT.sun; stage.sun.color.set(on ? '#fff2dc' : '#9fb8ff');
  stage.hemi.intensity = on ? 1.15 : NIGHT.hemi; stage.hemi.color.set(on ? '#ffffff' : '#6f86c9'); scene.environmentIntensity = on ? .3 : NIGHT.env;
  scene.fog = on ? new THREE.Fog('#a9d8f5', 45, 110) : FOG; night.moon.visible = !on;
  if (on) { night.lamps.forEach((L) => L.set(0)); night.win.color.set('#a9dcf7'); }
}

// ---- doors on every house; the home is the near-side house at x -5.5 (door at x -3.1, z 19.95)
const DOORS = night.houses.map((h) => {
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.0), new THREE.MeshBasicMaterial({ color: '#030305' })); hole.position.set(-2.4, 2.2, 4.25); h.add(hole);
  const piv = group(h, -3.35, .2, 4.32); add(piv, block(1.9, 4.0, .12, { r: .05 }), h.userData.roof, .95, 2.0, 0); add(piv, ball(.15), '#ffd667', 1.6, 2.0, .1);
  return { h, piv, hole, set: (k) => { piv.rotation.y = 100 * D * k; hole.visible = k > .01; } };
});
const HOME = DOORS[6], DOOR = [-3.1, 19.95];
const porch = new THREE.PointLight('#ffc779', 0, 14, 1.3); porch.position.set(-3.1, 6.4, 19.0); scene.add(porch);
const porchBulb = add(scene, ball(.28), new THREE.MeshBasicMaterial({ color: '#ffd99a' }), -3.1, 6.9, 19.6);
const WIN0 = night.win.color.clone();
const toyBike = group(scene, 4.2, 0, -8.6); for (const x of [-.9, .9]) add(toyBike, once('tyre', () => new THREE.TorusGeometry(.55, .1, 8, 24)), '#2a2a30', x, .62, 0); add(toyBike, block(1.9, .14, .14), '#e63946', 0, 1.0, 0, 0, 0, 10); toyBike.rotation.set(0, 30 * D, 80 * D); toyBike.position.y = .1;

// ---- the ice cream truck: front towards +x, serving window (with a shutter) on the +z side
function makeTruck() {
  const g = group(scene), body = '#efe9dc', pink = '#ff7eb6';
  add(g, block(5.8, 4.4, 3.7, { r: .25 }), body, -1.1, 3.0, 0); add(g, block(5.9, .55, 3.76, { r: .1 }), pink, -1.1, 1.55, 0); add(g, block(5.9, .25, 3.76, { r: .08 }), pink, -1.1, 4.6, 0);
  add(g, block(2.7, 3.0, 3.5, { r: .3 }), body, 3.1, 2.3, 0); add(g, block(.12, 1.3, 3.0, { r: .05 }), '#141826', 4.42, 3.0, 0);
  for (const s of [-1, 1]) add(g, block(1.4, 1.1, .1, { r: .04 }), '#141826', 3.2, 3.0, s * 1.76);
  for (const x of [-2.7, 2.9]) for (const z of [-1.7, 1.7]) { add(g, tube(.74, .5, { seg: 20 }), '#1c1c22', x, .74, z, 90); add(g, tube(.32, .54), '#c9c9d1', x, .74, z, 90); }
  add(g, block(.3, .5, 3.6, { r: .1 }), '#b9b9c2', 4.5, .95, 0);
  add(g, block(3.0, 2.0, .14, { r: .05 }), pink, -1.4, 3.4, 1.85);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.5), new THREE.MeshBasicMaterial({ color: '#0a0610' })); hole.position.set(-1.4, 3.45, 1.93); g.add(hole);
  const shutter = add(g, block(2.55, 1.55, .08, { r: .03 }), plastic('#ffffff', { map: stripes('#ff7eb6', '#ffffff', 7) }), -1.4, 3.45, 1.98);
  add(g, block(3.0, .14, 1.1, { r: .05 }), plastic('#ffffff', { map: stripes('#ff7eb6', '#ffffff', 6) }), -1.4, 4.75, 2.35, 22);
  add(g, block(3.0, .15, .6, { r: .05 }), '#ffffff', -1.4, 2.62, 2.15);
  // a big painted sign on the side: a cone on pink, so it reads "ice cream" from any angle
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshStandardMaterial({ map: paint(128, 128, (c) => { c.fillStyle = '#ff7eb6'; c.beginPath(); c.arc(64, 64, 62, 0, TAU); c.fill(); c.fillStyle = '#d9a05b'; c.beginPath(); c.moveTo(42, 60); c.lineTo(86, 60); c.lineTo(64, 118); c.fill(); c.fillStyle = '#fff3f8'; c.beginPath(); c.arc(64, 50, 26, 0, TAU); c.fill(); }), roughness: .6, transparent: true }));
  sign.position.set(-3.6, 3.3, 1.9); g.add(sign); const sign2 = sign.clone(); sign2.position.z = -1.9; sign2.rotation.y = Math.PI; g.add(sign2);
  add(g, lathe('trcone', [[0, 0], [.85, 2.1], [.95, 2.25], [0, 2.25]]), '#d9a05b', -1.1, 5.2, 0);
  const scoopMat = new THREE.MeshBasicMaterial({ color: '#ff8fc0' }); add(g, ball(1.0), scoopMat, -1.1, 7.85, 0);
  add(g, tube(.16, 1.0, { top: .55 }), '#a9adb8', 3.4, 4.3, 0, 0, 0, -62);
  const runA = new THREE.MeshBasicMaterial({ color: '#ff7eb6' }), runB = new THREE.MeshBasicMaterial({ color: '#ffd84a' });
  for (let i = 0; i < 10; i++) for (const z of [-1.92, 1.92]) add(g, ball(.13), i % 2 ? runA : runB, -3.8 + i * .6, 5.0, z);
  const headMat = new THREE.MeshBasicMaterial({ color: '#fff4d8' }), tailMat = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  for (const z of [-1.25, 1.25]) { add(g, ball(.3), headMat, 4.5, 1.75, z); add(g, block(.1, .5, .4, { r: .03 }), tailMat, -4.06, 2.0, z * 1.2); }
  const spot = new THREE.SpotLight('#fff1d0', 0, 55, .42, .6, 1.1); spot.position.set(4.7, 1.9, 0); spot.target.position.set(30, 0, 0); g.add(spot, spot.target);
  const beams = [-1.25, 1.25].map((z) => { const m = new THREE.Mesh(beamGeo(2.6, 18), additive('#fff2c8')); m.position.set(4.6, 1.75, z); m.rotation.z = Math.PI / 2; m.castShadow = false; g.add(m); return m; });
  const pinkL = new THREE.PointLight('#ff6fb0', 0, 11, 1.2); pinkL.position.set(-1.4, 3.6, 3.4); g.add(pinkL);
  const C = { head: new THREE.Color('#fff4d8').multiplyScalar(2.2), tail: new THREE.Color('#ff2a2a').multiplyScalar(1.8), off: new THREE.Color('#2a2622') };
  return {
    g, place(x, z, yaw) { g.visible = true; g.position.set(x, 0, z); g.rotation.y = yaw * D; },
    open(k) { shutter.position.y = 3.45 + 1.5 * k; shutter.visible = k < .98; },
    set(k, t = 0) {
      spot.intensity = 260 * k; beams.forEach((b) => { b.material.opacity = .05 * k; }); pinkL.intensity = 22 * k;
      headMat.color.copy(C.off).lerp(C.head, k); tailMat.color.copy(C.off).lerp(C.tail, Math.max(k, .25));
      const on = Math.floor(t * 4) % 2; runA.color.set(on ? '#ff7eb6' : '#3a2230').multiplyScalar(k > .5 ? (on ? 1.8 : 1) : .4); runB.color.set(!on ? '#ffd84a' : '#3a3220').multiplyScalar(k > .5 ? (!on ? 1.8 : 1) : .4);
      scoopMat.color.set('#ff8fc0').multiplyScalar(lerp(.35, 1.7, k));
    },
  };
}
const truck = makeTruck();
const TRUCK = [-1.0, -1.5], WIN = [TRUCK[0] - 1.4, TRUCK[1] + 1.95];          // parked in front of the home; its window faces the home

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
  return { g, hip, legs, torso, arms, head, faceMat, glow, mat };
}
const thing = makeThing();
function poseThing({ x, z, y = 0, yaw = 0, lean = 0, step = 0, arms = [[4, 6], [4, 6]], nod = 0, turn = 0, tip = 0, glow = 1 }) {
  const T = thing; T.g.visible = true; T.g.position.set(x, y, z); T.g.rotation.y = yaw * D;
  T.legs[0].rotation.x = step * D; T.legs[1].rotation.x = -step * D; T.torso.rotation.x = lean * D;
  T.arms.forEach((A, i) => { A.rotation.set(-arms[i][0] * D, 0, (i ? 1 : -1) * arms[i][1] * D); });
  T.head.rotation.set(nod * D, turn * D, tip * D, 'YXZ');
  T.faceMat.color.setScalar(lerp(.5, 1.7, glow)); T.glow.intensity = 9 * glow;
}
// its arm alone (from the truck window, or across the floor): points along +z, fingers at the end
const ARM = group(scene); add(ARM, block(.34, .34, 4.2, { r: .1 }), thing.mat, 0, 0, -2.1); for (const f of [-1, 0, 1]) add(ARM, block(.11, .11, 1.2, { r: .05 }), thing.mat, f * .17, -.05, .5, 25, f * 10, 0);
function makeCone(parent, x, y, z, s = 1) { const g = group(parent, x, y, z); g.scale.setScalar(s); add(g, lathe('cone', [[0, -1.1], [.34, 0], [.38, .08], [0, .08]]), '#d9a05b'); add(g, ball(.42), '#ff8fc0', 0, .36, 0); return g; }
const armCone = makeCone(ARM, 0, -.1, 1.0, .9); armCone.rotation.x = 10 * D;
const looseCone = makeCone(scene, 0, 0, 0, .9);
// Sam's cap, his dropped cone and the puddle, on the near pavement in the morning
const CAP = group(scene, -2.6, SW, 5.5); HATS.cap(CAP, plastic('#e63946', { rough: .7 })); CAP.children.forEach((m) => { m.position.y -= .25; }); CAP.scale.setScalar(1.25);
const DROP = makeCone(scene, -1.2, .5, 5.9, .9); DROP.rotation.set(0, 0, 70 * D);
const MELT = add(scene, tube(.8, .05), '#ff8fc0', -.5, SW + .03, 6.0); MELT.scale.set(1, 1, .7);
const morningProps = [CAP, DROP, MELT];

// ---- the kids' room (far from the street, at x 200): two beds side by side, a window over Mia's bed
const RX = 200;
function makeBed(parent, x, blanket) {
  const bed = group(parent, x, 0, -2.8), wood = '#5b3d2e', bm = plastic(blanket);
  for (const bx of [-1.7, 1.7]) for (const z of [-2.9, 2.9]) add(bed, tube(.18, 1.8), wood, bx, .9, z);
  add(bed, block(3.9, .5, 6.3, { r: .08 }), wood, 0, 1.95, 0); add(bed, block(3.6, .8, 6.0, { r: .22 }), '#eeeef2', 0, 2.6, 0);
  add(bed, block(4.1, 3.4, .3, { r: .1 }), wood, 0, 2.7, -3.2); add(bed, block(2.6, .55, 1.2, { r: .26 }), '#f7f7fa', 0, 3.25, -2.3);
  const sheet = group(bed); add(sheet, block(3.85, .3, 4.3, { r: .15 }), bm, 0, 3.05, .9); for (const s of [-1, 1]) add(sheet, block(.12, 1.1, 4.3, { r: .05 }), bm, s * 1.95, 2.55, .9);
  const thrown = group(bed); add(thrown, block(3.9, .55, 1.6, { r: .25 }), bm, 0, 3.1, 2.4, 0, 0, 4); add(thrown, block(3.6, .4, 1.0, { r: .2 }), bm, .3, 2.55, 3.2, -40);
  return { bed, sheet, thrown, set: (empty) => { sheet.visible = !empty; thrown.visible = empty; } };
}
function makeBedroom() {
  const g = group(scene, RX, 0, 0);
  const planks = paint(64, 256, (c) => { c.fillStyle = '#8a6448'; c.fillRect(0, 0, 64, 256); c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, 64, 2); }); planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(1, 4);
  add(g, block(20, .4, 16, { r: .02, shade: 0 }), plastic('#ffffff', { map: planks }), 0, -.2, 0);
  const paper = paint(64, 64, (c) => { c.fillStyle = '#2a3058'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#323a6a'; c.fillRect(0, 0, 32, 64); }); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(10, 1);
  add(g, block(20, 11, .4, { r: .02, shade: 0 }), plastic('#ffffff', { map: paper }), 0, 5.5, -7); add(g, block(.4, 11, 16, { r: .02, shade: 0 }), plastic('#ffffff', { map: paper }), -10, 5.5, 0); add(g, block(.4, 11, 16, { r: .02, shade: 0 }), plastic('#ffffff', { map: paper }), 10, 5.5, 0);
  const glass = new THREE.MeshBasicMaterial({ color: '#33467e' });
  add(g, block(3.5, 3.9, .2, { r: .05 }), '#e9e4da', 2.3, 6.6, -6.75); const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.4), glass); pane.position.set(2.3, 6.6, -6.6); g.add(pane);
  const sash = group(g, 2.3, 6.6, -6.5); add(sash, block(3.0, .12, .12), '#e9e4da'); add(sash, block(.12, 3.4, .12), '#e9e4da');
  const curt = [-1, 1].map((s) => { const p = group(g, 2.3 + s * 1.75, 8.6, -6.35); add(p, block(1.1, 4.4, .2, { r: .1, y0: -2.2 }), '#7b2d5a'); return p; });
  const beds = [makeBed(g, -2.2, '#2f9e44'), makeBed(g, 2.2, '#e64980')];                         // Leo's (green), Mia's (pink)
  add(g, ball(.5), '#f5c542', 4.6, .5, 3.4); add(g, block(1.2, .9, .9, { r: .15 }), '#4dabf7', -5.6, .45, 2.4, 0, 20, 0);
  const moonL = new THREE.PointLight('#8193ff', 12, 26, 1.2); moonL.position.set(2.3, 6.4, -4); g.add(moonL);
  const fill = new THREE.PointLight('#5a68b0', 7, 24, 1.3); fill.position.set(0, 3, 8); g.add(fill);
  const sweep = new THREE.SpotLight('#fff1c8', 0, 60, .3, .55, 1.0); sweep.position.set(2.3, 6.6, -18); g.add(sweep, sweep.target);
  return { g, glass, sash, curt, beds, lights: [moonL, fill, sweep], sweep };
}
const room = makeBedroom();
function roomSet({ empty = [false, false], open = false, sweepX = null, t = 0 }) {
  room.lights.forEach((L) => { L.visible = true; });
  room.beds.forEach((b, i) => b.set(empty[i]));
  room.sash.visible = !open; room.curt.forEach((p, i) => { p.rotation.x = open ? (-.25 - .18 * Math.sin(t * 4 + i * 1.3)) : 0; p.rotation.z = open ? .1 * Math.sin(t * 3 + i) : 0; });
  if (sweepX === null) { room.sweep.intensity = 0; room.glass.color.set(open ? '#0b1026' : '#33467e'); }
  else { room.sweep.intensity = 45; room.sweep.target.position.set(sweepX, 0, 1); room.glass.color.set('#33467e').lerp(new THREE.Color('#fff1c8'), clamp(1 - Math.abs(sweepX - 2.3) / 7)).multiplyScalar(1.4); }
}

// ---- people. Leo (green hoodie, purple beanie), Mia (pink pyjamas), Sam (red cap), the neighbours' kids
const leo = makeKid({ shirt: '#22c55e', hoodie: true, pants: '#3a3f55', shoes: '#ff4b3e', sole: '#ffffff', hat: ['beanie', '#a855f7', '#ffffff'], hair: ['short', '#5a3520'], badge: ['bolt', '#a855f7'], sleeveBand: '#ffffff', face: { plaster: true } });
const mia = makeKid({ shirt: '#ffb3d1', stripe: '#ffffff', pants: '#ffb3d1', hair: ['buns', '#5a3520'], shoes: '#ffffff', face: { blush: true, brow: '#5a3520' } }); mia.root.scale.setScalar(.8);
const sam = makeKid({ shirt: '#ffd84a', pants: '#2c3e66', hat: ['cap', '#e63946'], hair: ['short', '#7a4a28'], shoes: '#ffffff', face: { freckles: true } });
const KIDS = [
  { shirt: '#ff6f91', pants: '#2c6fb0', hair: ['bob', '#f2b632'], glasses: '#2a2a33' },
  { shirt: '#16b3c9', pants: '#59507a', skin: '#a56b46', hair: ['swoop', '#2a1a14'], badge: ['star', '#ffffff'] },
  { shirt: '#8d4dff', stripe: '#ffffff', pants: '#2b4a8f', skin: '#c98d5f', hair: ['pony', '#4a2a18'] },
  { shirt: '#ffffff', dungarees: '#3b73c8', pants: '#3b73c8', hair: ['spiky', '#c9502a'], face: { freckles: true } },
].map((s) => makeKid({ shoes: '#ffffff', ...s }));
const ALL = [leo, mia, sam, ...KIDS]; ALL.forEach((k) => scene.add(k.root));
// Leo's torch: a dim lens (no bloom ball) and a beam
const torch = group(leo.elbowR, 0, -1.0, .15); add(torch, tube(.17, .9), '#2b2f3a', 0, -.1, 0);
const lensMat = new THREE.MeshBasicMaterial({ color: '#3a3530' }); add(torch, tube(.19, .08), lensMat, 0, -.58, 0);
const tSpot = new THREE.SpotLight('#fff1d0', 0, 30, .3, .55, 1.2); tSpot.position.set(0, -.62, 0); tSpot.target.position.set(0, -12, 0); torch.add(tSpot, tSpot.target);
const tBeam = new THREE.Mesh(beamGeo(1.4, 8), additive('#fff3cf')); tBeam.position.y = -.62; tBeam.castShadow = false; torch.add(tBeam);
const torchOn = (k) => { torch.visible = true; tSpot.intensity = 60 * k; tBeam.material.opacity = .045 * k; lensMat.color.set(k > .5 ? '#fff4d0' : '#3a3530'); };
const miaCone = makeCone(mia.elbowR, 0, -1.05, .35, .9); miaCone.rotation.x = 145 * D;

// a kid lying under a bed, head up: x is the bed's centre
const underBed = (K, x, face, t, s = 1) => show(K, { air: true, x, y: s < 1 ? -1.2 : -1.62, z: -3.1, yaw: 0, tilt: 90, head: [-72, 6 * Math.sin(t * 2), 0], armL: [165, 18, 30], armR: [165, 18, 30], face });
const sleepwalk = (t) => { const p = POSES.run(t * 5); return { legL: p.legL.map((v) => v * .35), legR: p.legR.map((v) => v * .35), armL: [24, 8, 10], armR: [24, 8, 10], lean: 2, head: [6, 0, 4 * Math.sin(t * 1.3)], face: 'sleep' }; };

// ---- overlays: black, the PART badge over the title, the end card
const ns = 'http://www.w3.org/2000/svg';
const dark = document.createElementNS(ns, 'rect'); dark.setAttribute('width', 1080); dark.setAttribute('height', 1920); dark.setAttribute('fill', '#000'); svg.prepend(dark);
const partBadge = document.createElementNS(ns, 'g'); partBadge.innerHTML = SPEC.part ? `<rect x="400" y="214" width="280" height="74" rx="37" fill="#EC1C24"/><text x="540" y="268" style="font-size:44px;stroke-width:0;fill:#fff">${SPEC.part}</text>` : ''; svg.append(partBadge);
const endCard = document.createElementNS(ns, 'g'); svg.append(endCard);
if (SPEC.end) endCard.innerHTML = `<text x="540" y="930" style="font-size:190px;stroke-width:0;fill:#fff">${SPEC.end[0]}</text><text x="540" y="1060" style="font-size:72px;stroke-width:0;fill:#EC1C24">${SPEC.end[1]} →</text>`;
let DARK = 0;
const drawWords = makeWords(1230, { hotColor: '#EC1C24', size: 104, hotSize: 120 }), titleDraw = makeTitle(SPEC.title);

function run(SHOTS) {
  function renderAt(t) {
    const i = beatAt(Math.min(t, CUT - .001)), b = BEATS[i], a = Math.min(t, CUT - .001) - b.t0, h = b.hit - b.t0, len = b.t1 - b.t0;
    ALL.forEach((k) => { k.root.visible = false; }); torch.visible = false; miaCone.visible = false; thing.g.visible = false; ARM.visible = false; looseCone.visible = false;
    truck.g.visible = false; truck.set(0); truck.open(0); setDay(false); morningProps.forEach((p) => { p.visible = false; }); toyBike.visible = false;
    night.lamps.forEach((L, j) => L.set(flicker(t, j, .2))); porch.intensity = 0; night.win.color.copy(WIN0);
    DOORS.forEach((d) => d.set(0)); room.lights.forEach((L) => { L.visible = false; }); DARK = 0;
    const c = SHOTS[b.shot](a, h, t, len);
    scene.fog = room.lights[0].visible ? null : scene.fog;
    porchBulb.material.color.set(porch.intensity > 1 ? '#ffd99a' : '#3a3428').multiplyScalar(porch.intensity > 1 ? 1.6 : 1);
    camera.fov = c[6] || 58; camera.updateProjectionMatrix();
    camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld();
    stage.render();
    const after = t >= CUT;
    dark.setAttribute('opacity', (after ? 1 : DARK).toFixed(3));
    endCard.style.display = after && SPEC.end ? '' : 'none';
    if (after) { const k = back(clamp((t - CUT - .25) / .35)); endCard.setAttribute('transform', `translate(540 980) scale(${k.toFixed(3)}) translate(-540 -980)`); }
    partBadge.style.display = after ? 'none' : '';
    drawWords(after ? -1 : t); titleDraw(after ? -1 : t);
  }
  window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
  renderAt(window.__hfThreeTime || 0);
}
