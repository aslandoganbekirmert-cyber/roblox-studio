// ##################################################################################################
// #  SETS   shared by every "In this town" story: beats, captions, title card, places, extra faces  #
// ##################################################################################################
const BEATS = SPEC.beats, WORDS = SPEC.words;
const beatAt = (t) => { let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1].t0) i++; return i; };
const beatOf = (shot) => BEATS.find((b) => b.shot === shot) || BEATS[0];
const wordsOf = (shot) => { const i = BEATS.findIndex((b) => b.shot === shot); return WORDS.filter((w) => w.b === i); };
const yawTo = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0) / D;
function show(K, p) { K.root.visible = true; pose(K, p); }

// ---- extra faces
Object.assign(FACES, {
  stare: { eyes: 'wide', brow: 0, lift: 0, mouth: 'none' },
  creep: { eyes: 'wide', brow: 8, lift: -4, mouth: 'teeth' },
  hush: { eyes: 'dot', brow: -18, lift: 16, mouth: 'line' },
});

// ---- captions: one word at a time, big, white with a dark outline; hot words are yellow
function makeWords(y = 1420, { hotColor = '#ffd84a', size: base = 112, hotSize = 138 } = {}) {
  const one = (text, hot) => {
    const size = Math.min(hot ? hotSize : base, 1500 / text.length), el = document.createElementNS('http://www.w3.org/2000/svg', 'text'), sh = el.cloneNode();
    for (const e of [sh, el]) { e.textContent = text; e.style.fontSize = size + 'px'; e.style.strokeWidth = size * .19 + 'px'; svg.append(e); }
    sh.style.fill = sh.style.stroke = 'rgba(20,14,18,.35)'; if (hot) el.style.fill = hotColor;
    return (t, w) => { const a = t - w.t0, on = a >= 0 && t < w.end, s = a < .07 ? lerp(1.3, .94, a / .07) : 1 + .05 * wobble(a - .07, 30, 9);
      for (const [e, o] of [[sh, size * .075], [el, 0]]) { e.style.display = on ? '' : 'none'; e.setAttribute('transform', `translate(540 ${(y + o).toFixed(1)}) scale(${s.toFixed(3)}) translate(0 ${(size * .35).toFixed(1)})`); } };
  };
  WORDS.forEach((w, i) => { w.end = Math.min(i < WORDS.length - 1 ? Math.min(WORDS[i + 1].t0, w.t1 + .6) : DUR, BEATS[w.b].t1 - .02); w.draw = one(w.w, w.hot); });   // a word never stays on across a cut
  return (t) => WORDS.forEach((w) => w.draw(t, w));
}
// ---- the rule, in a dark card at the top, all the way through
function makeTitle(text) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.append(g);
  g.innerHTML = `<rect x="90" y="300" width="900" height="150" rx="34" fill="#1b1a20" opacity=".82"/><text x="540" y="400" style="font-size:${Math.min(66, 1320 / text.length).toFixed(0)}px;stroke-width:0;fill:#fff">${text}</text>`;
  return (t) => { const k = back(clamp(t / .35)); g.setAttribute('transform', `translate(540 375) scale(${k.toFixed(3)}) translate(-540 -375)`); };
}

// ---- the street by day: road along x, houses behind (z -17), trees, bushes, clouds. Returns the houses
function makeDayStreet(scene, { twoSides = false } = {}) {
  const street = makeStreet(scene, { road: 9, length: 160 }); street.rotation.y = Math.PI / 2;
  const houses = [[-22, '#9fd3f0', '#35507a'], [-11, '#f4c95d', '#8c3b3b'], [0, '#ff9f8a', '#5a3a6e'], [11, '#b6e3a0', '#2f5d8a'], [22, '#f7e7c6', '#8c3b3b']].map(([x, c, r]) => { const h = PROPS.house(scene, x, -17, 0, c, r); h.userData.roof = r; return h; });
  for (const x of [-16.5, -5.5, 5.5, 16.5]) PROPS.tree(scene, x, -11.5, 1.15, x % 2 ? '#58b947' : '#4fae45');
  for (const x of [-20, -8, 3, 14, 25]) PROPS.bush(scene, x, -9.4, 1.1);
  if (twoSides) {   // the near side of the street, facing the far side (front doors towards -z)
    for (const [x, c, r] of [[-16.5, '#c8b6ff', '#3d3a6e'], [-5.5, '#f4c95d', '#8c3b3b'], [5.5, '#9fd3f0', '#35507a'], [16.5, '#ffb38a', '#6e3a3a']]) { const h = PROPS.house(scene, x, 24, 180, c, r); h.userData.roof = r; houses.push(h); }
    for (const x of [-14, 8, 19]) PROPS.tree(scene, x, 17.5, 1.1);
  }
  return { street, houses };
}

// ---- a street lamp with its own light and a warm pool on the road. set(k) dims it (0 = off)
function streetLamp(scene, x, z, { color = '#ffcf87', power = 34, reach = 22 } = {}) {
  const g = group(scene, x, 0, z);
  add(g, tube(.16, 9.4, { top: .12 }), '#30333d', 0, 4.7, 0); add(g, block(.24, .24, 2.6, { r: .08 }), '#30333d', 0, 9.3, 1.2);
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6) });
  const head = new THREE.Mesh(block(1.1, .34, .9, { r: .14 }), lampMat); head.position.set(0, 9.05, 2.3); g.add(head);
  const light = new THREE.PointLight(color, power, reach, 1.4); light.position.set(0, 8.6, 2.4); g.add(light);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), new THREE.MeshBasicMaterial({ map: paint(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,190,110,.55)'); r.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, .05, 2.4); g.add(pool);
  const base = new THREE.Color(color).multiplyScalar(1.6), off = new THREE.Color('#3a3530');
  return { g, set: (k) => { light.intensity = power * k; lampMat.color.copy(off).lerp(base, k); pool.material.opacity = k; } };
}
// a deterministic flicker: 1 most of the time, short dips to dark. amount 0..1
const flicker = (t, seed = 0, amount = 1) => { const n = Math.sin(t * 37 + seed) * Math.sin(t * 13.3 + seed * 2.1) * Math.sin(t * 5.1 + seed * .7); return 1 - amount * clamp((n - .18) * 3.2); };

// ---- the street at night: blue sky, glowing windows, lamps on the far pavement
function makeNightStreet(scene, stage, { lamps = [-15, -3, 9, 21], twoSides = false } = {}) {
  stage.sun.color.set('#9fb8ff'); stage.sun.intensity = .4; stage.hemi.intensity = .42; stage.scene.environmentIntensity = .07; stage.hemi.color.set('#6f86c9'); stage.hemi.groundColor.set('#1d2540');
  const day = makeDayStreet(scene, { twoSides });
  const win = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(1.15) });
  day.houses.forEach((h, i) => { for (const [a, b] of [[-2.5, 6.8], [2.5, 6.8], [2.5, 2.9]]) if ((i + a + b) % 3 !== 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.2), win); m.position.set(a, b, 4.2); h.add(m); } });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6d8').multiplyScalar(1.3) })); moon.position.set(-14, 34, -60); scene.add(moon);
  scene.fog = new THREE.Fog('#1c2748', 30, 75);
  return { ...day, win, moon, lamps: lamps.map((x) => streetLamp(scene, x, -9.2)) };
}

// ---- "the sixth kid": a pale, plain, slightly too tall copy of a kid. Not gory, just wrong
function makeOddKid() {
  const K = makeKid({ skin: '#dcd7cf', shirt: '#e9e7e2', pants: '#5f636e', shoes: '#34343a', sole: '#34343a', face: { brow: '#8d8a84' } });
  K.root.scale.set(1.08, 1.16, 1.08); return K;
}
