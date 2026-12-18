// "The Missing Poster": three places built around the origin (only one is visible per shot), the posters and
// the wall clock. All original, drawn in code; seeded so every frame renders the same.
import * as THREE from "three";
import { rng } from "blockrig/video";
import { drawFace } from "../cast/robloxLook";

const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
function box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D, ry = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = true; b.receiveShadow = true; parent.add(b); return b;
}
function canvas(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// boards, planks, tiles: a base colour with seeded lines and grain
function planks(base: string, line: string, n: number, seed: number, vertical = true, w = 512, h = 512) {
  return canvas(w, h, (g) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const k = (i / n) * (vertical ? w : h); g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.08})`; vertical ? g.fillRect(k, 0, w / n, h) : g.fillRect(0, k, w, h / n); g.fillStyle = line; vertical ? g.fillRect(k, 0, 3, h) : g.fillRect(0, k, w, 3); }
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.06)"; g.fillRect(r() * w, r() * h, 2 + r() * 10, 1.5); }
  });
}
function tiles(a: string, b: string, n: number) {
  return canvas(512, 512, (g) => { const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = "rgba(0,0,0,.15)"; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); } });
}
const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };

// ---- posters: MISSING, a portrait of the kid (blocky head + our classic face), name, last seen
export type Kid = { name: string; skin: string; hair: string; hat?: string; bg: string };
const TXT = {
  en: { missing: "MISSING", seen: "LAST SEEN:", call: "HAVE YOU SEEN THIS CHILD?" },
  tr: { missing: "KAYIP", seen: "SON GÖRÜLME:", call: "BU ÇOCUĞU GÖRDÜNÜZ MÜ?" },
};
export function posterCanvas(kid: Kid, seen: string, lang: "en" | "tr", o: { age?: number; nameAlpha?: number; seenRed?: boolean } = {}) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 720; const g = c.getContext("2d")!, T = TXT[lang], age = o.age ?? 0;
  g.fillStyle = age > 0.5 ? "#e8dcb8" : "#f6f1e4"; g.fillRect(0, 0, 512, 720);
  g.font = "900 104px 'Arial Black', sans-serif"; g.textAlign = "center"; g.fillStyle = "#c4161c"; g.fillText(T.missing, 256, 120);
  g.fillStyle = kid.bg; g.fillRect(96, 150, 320, 300);
  // portrait: a blocky head with hair (or a hat), the kid's own classic face, shoulders
  g.fillStyle = kid.skin; g.beginPath(); g.roundRect(166, 214, 180, 180, 34); g.fill();
  g.fillStyle = kid.hat ?? kid.hair; g.beginPath(); g.roundRect(156, 186, 200, kid.hat ? 82 : 62, 28); g.fill();
  if (kid.hat) { g.fillStyle = "#ffffff"; g.fillRect(156, 246, 200, 22); g.beginPath(); g.arc(256, 180, 22, 0, Math.PI * 2); g.fill(); }
  g.drawImage(drawFace("neutral", { style: "classic" }), 166, 214, 180, 180);
  g.fillStyle = "#5d6b80"; g.beginPath(); g.roundRect(120, 404, 272, 60, 20); g.fill();
  g.strokeStyle = "#1d1d1d"; g.lineWidth = 6; g.strokeRect(96, 150, 320, 300);
  g.globalAlpha = o.nameAlpha ?? 1; g.fillStyle = "#151515"; g.font = "900 88px 'Arial Black', sans-serif"; g.fillText(kid.name.toUpperCase(), 256, 548); g.globalAlpha = 1;
  g.font = "800 30px 'Arial Black', sans-serif"; g.fillStyle = "#333"; g.fillText(T.seen, 256, 600);
  g.font = "900 44px 'Arial Black', sans-serif"; g.fillStyle = o.seenRed ? "#c4161c" : "#222"; g.fillText(seen, 256, 650);
  g.font = "800 22px 'Arial Black', sans-serif"; g.fillStyle = "#555"; g.fillText(T.call, 256, 700);
  if (age > 0) { const r = rng(9); for (let i = 0; i < 260 * age; i++) { g.fillStyle = `rgba(120,90,40,${0.05 + r() * 0.12})`; g.beginPath(); g.arc(r() * 512, r() * 720, 4 + r() * 26, 0, Math.PI * 2); g.fill(); } }
  return c;
}
export function posterMesh(w = 1.7) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 720 / 512), new THREE.MeshStandardMaterial({ roughness: 0.9, transparent: true }));
  m.receiveShadow = true; return m;
}
export const setPoster = (m: THREE.Mesh, c: HTMLCanvasElement) => {
  const mat = m.material as THREE.MeshStandardMaterial;
  if (mat.userData.src === c) return; mat.userData.src = c;
  mat.map?.dispose(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.map = t; mat.needsUpdate = true;
};

// ---- the street: sidewalk, road, a board fence covered in posters, a lamp post, houses and trees behind
export function buildStreet() {
  const g = new THREE.Group(); g.name = "street";
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 14), std("#3b3d44", { roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 9); road.receiveShadow = true; g.add(road);
  for (let i = -8; i <= 8; i++) box(2.2, 0.02, 0.3, std("#e8e2c8"), i * 5, 0.03, 9, g);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), new THREE.MeshStandardMaterial({ map: rep(tiles("#b9b6ad", "#adaaa1", 8), 10, 1), roughness: 0.9 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.02, -1); walk.receiveShadow = true; g.add(walk);
  box(80, 0.3, 0.4, std("#9a978e"), 0, 0.15, 3, g); // kerb
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), std("#56703f", { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0, -34); grass.receiveShadow = true; g.add(grass);
  // fence: vertical boards, a top rail, posts
  const fenceMat = new THREE.MeshStandardMaterial({ map: rep(planks("#8a6844", "#4a3622", 16, 3), 3, 1), roughness: 0.9 });
  box(22, 8, 0.35, fenceMat, 0, 4, -3.2, g); box(22.4, 0.35, 0.6, std("#5e4328"), 0, 8.1, -3.2, g);
  for (const x of [-11, -5.5, 0, 5.5, 11]) box(0.5, 8.6, 0.6, std("#5e4328"), x, 4.3, -3.0, g);
  // lamp post with a warm head (the light itself is added per shot)
  box(0.3, 11, 0.3, std("#2c3038", { metalness: 0.4 }), 3.2, 5.5, -1.5, g); box(1.8, 0.25, 0.3, std("#2c3038"), 2.5, 11, -1.5, g);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.6), new THREE.MeshStandardMaterial({ color: "#fff1c4", emissive: "#ffcf73", emissiveIntensity: 0 })); head.position.set(1.8, 10.8, -1.5); head.name = "lampHead"; g.add(head);
  const lamp = new THREE.PointLight("#ffc46b", 0, 30, 1.6); lamp.position.set(1.2, 10.2, -0.6); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.name = "lamp"; g.add(lamp);
  // houses behind the fence: walls, a pitched roof, windows that light at night
  const r = rng(4);
  [[-15, "#d9c7a7", "#7a3b32"], [-4, "#a9c2d6", "#3e4c66"], [8, "#e2d4be", "#5b4636"], [19, "#c7d6b5", "#704237"]].forEach(([x, wall, roof]: any, i) => {
    const h = new THREE.Group(); h.position.set(x, 0, -16 - r() * 3); g.add(h);
    box(9, 8, 8, std(wall), 0, 4, 0, h);
    const roofG = new THREE.CylinderGeometry(0.01, 6.8, 4, 4, 1); roofG.rotateY(Math.PI / 4); roofG.scale(1, 1, 0.86);
    const rf = new THREE.Mesh(roofG, std(roof)); rf.position.y = 10; rf.castShadow = true; h.add(rf);
    for (const [wx, wy] of [[-2.4, 5.6], [2.4, 5.6], [-2.4, 2.4]]) { const w = box(1.8, 1.8, 0.2, new THREE.MeshStandardMaterial({ color: "#2c3a4f", emissive: "#ffcf73", emissiveIntensity: 0 }), wx, wy, 4.05, h); w.name = "window"; }
    box(1.6, 3, 0.2, std("#6e4a2e"), 2.4, 1.5, 4.05, h);
    void i;
  });
  for (const x of [-9, 14]) { box(0.6, 5, 0.6, std("#5a3e26"), x, 2.5, -8, g); const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(3, 0), std("#3f6b34", { flatShading: true })); leaf.position.set(x, 7, -8); leaf.castShadow = true; g.add(leaf); }
  // posters on the fence: slots (x, y, tilt); 0 = Leo's, 5 = the one It puts up (Mia's)
  const slots: THREE.Mesh[] = [];
  [[-1.3, 4.0, 0.03], [-4.3, 3.6, -0.05], [2.2, 3.9, 0.04], [-7.6, 4.2, 0.02], [5.0, 3.5, -0.03], [-1.3, 6.6, -0.02], [8.6, 4.1, 0.05], [-4.6, 6.4, 0.04], [3.4, 6.5, -0.05]].forEach(([x, y, tilt]) => {
    const p = posterMesh(); p.position.set(x, y, -3.0); p.rotation.z = tilt; g.add(p); slots.push(p);
  });
  return { group: g, slots, lamp, lampHead: head };
}

// ---- the kitchen: tiled floor, two walls, a window, cabinets, a table with chairs, plates
export function buildKitchen() {
  const g = new THREE.Group(); g.name = "kitchen";
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshStandardMaterial({ map: rep(tiles("#d9d2c3", "#b6ab98", 8), 2, 2), roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wallMat = new THREE.MeshStandardMaterial({ map: rep(planks("#e9d9b0", "#cdbb92", 24, 5), 2, 1), roughness: 0.95 });
  box(18, 10, 0.3, wallMat, 0, 5, -6.5, g); box(0.3, 10, 16, wallMat, -9, 5, 1.5, g); box(0.3, 10, 16, wallMat, 9, 5, 1.5, g);
  box(18, 0.6, 0.35, std("#8a6a4a"), 0, 0.3, -6.3, g);
  const win = box(4, 3, 0.1, new THREE.MeshStandardMaterial({ color: "#bfe3ff", emissive: "#bfe3ff", emissiveIntensity: 0.8 }), 3.5, 6, -6.3, g); win.castShadow = false; win.name = "kWindow";
  box(4.4, 0.25, 0.4, std("#ffffff"), 3.5, 4.4, -6.2, g); box(0.15, 3, 0.15, std("#ffffff"), 3.5, 6, -6.25, g);
  // cabinets and counter along the back wall, upper cabinets
  for (let i = 0; i < 4; i++) { box(2.2, 3, 2, std("#6f9a8a"), -7.5 + i * 2.3, 1.5, -5.4, g); box(0.5, 0.12, 0.12, std("#d8d8d8", { metalness: 0.6 }), -7.5 + i * 2.3, 2.6, -4.35, g); }
  box(9.6, 0.3, 2.2, std("#efe9dd"), -4.1, 3.15, -5.4, g);
  for (let i = 0; i < 3; i++) box(2.2, 2.2, 1.2, std("#7aa595"), -7.5 + i * 2.3, 7.6, -5.8, g);
  // table + chairs
  const wood = std("#9b6b43");
  box(6, 0.3, 3.4, wood, 0, 2.7, -1, g); for (const [x, z] of [[-2.7, -2.4], [2.7, -2.4], [-2.7, 0.4], [2.7, 0.4]]) box(0.3, 2.6, 0.3, wood, x, 1.3, z, g);
  const cloth = box(6.2, 0.05, 2.0, std("#c9473f"), 0, 2.88, -1, g); cloth.castShadow = false;
  for (const [x, z, ry] of [[-1.8, -3.4, 0], [1.8, -3.4, 0], [-4, -1, Math.PI / 2]]) { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch); box(1.6, 0.25, 1.6, wood, 0, 1.7, 0, ch); box(1.6, 2.2, 0.25, wood, 0, 2.9, -0.7, ch); for (const [a, b] of [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]]) box(0.2, 1.7, 0.2, wood, a, 0.85, b, ch); }
  // plates: up to three seats along the table edge
  const plates: THREE.Group[] = [];
  for (const x of [-1.8, 0, 1.8]) {
    const p = new THREE.Group(); p.position.set(x, 2.93, -1.4); g.add(p);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.08, 28), std("#ffffff", { roughness: 0.35 })); disc.castShadow = true; p.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 6, 28), std("#3d6fb3", { roughness: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.05; p.add(rim);
    box(0.08, 0.04, 0.9, std("#c9c9c9", { metalness: 0.7, roughness: 0.3 }), 0.75, 0.02, 0, p); plates.push(p);
  }
  const lamp = new THREE.PointLight("#ffe2b0", 30, 26, 1.5); lamp.position.set(0, 9, -1); g.add(lamp);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.8, 16, 1, true), std("#ffcf8a", { emissive: "#ffb85a", emissiveIntensity: 0.6, side: THREE.DoubleSide })); shade.position.set(0, 9.4, -1); g.add(shade);
  return { group: g, plates };
}

// ---- the kids' bedroom: two beds side by side, a window with moonlight, a wall clock
export function clockCanvas(h: number, m: number) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2b2b2b"; g.stroke();
  g.fillStyle = "#2b2b2b"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  const hand = (a: number, len: number, w: number, col: string) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 60, 12, "#111"); hand(m / 60 * Math.PI * 2, 92, 8, "#111"); hand((m / 60) * Math.PI * 2 + 0.6, 96, 3, "#c4161c");
  return c;
}
export function buildBedroom() {
  const g = new THREE.Group(); g.name = "bedroom";
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshStandardMaterial({ map: rep(planks("#8a6243", "#5b3e29", 10, 8, false), 2, 2), roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wall = std("#5a6f9e");
  box(18, 11, 0.3, wall, 0, 5.5, -7.5, g); box(0.3, 11, 16, wall, -9, 5.5, 0, g); box(0.3, 11, 16, wall, 9, 5.5, 0, g);
  const win = box(3.4, 3.6, 0.1, new THREE.MeshStandardMaterial({ color: "#20305a", emissive: "#5d7bd6", emissiveIntensity: 0.5 }), 5.5, 6.5, -7.3, g); win.castShadow = false;
  box(0.15, 3.6, 0.15, std("#e8e8e8"), 5.5, 6.5, -7.25, g); box(3.4, 0.15, 0.15, std("#e8e8e8"), 5.5, 6.5, -7.25, g);
  const moon = new THREE.SpotLight("#8fa8ff", 60, 40, 0.6, 0.6, 1.2); moon.position.set(5.5, 9, -6.5); moon.target.position.set(0, 0, 0); moon.castShadow = true; g.add(moon, moon.target);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), new THREE.MeshStandardMaterial({ roughness: 0.6 })); clock.position.set(-3.5, 7.2, -7.3); g.add(clock);
  const sheets = ["#e9718d", "#3f7fd1"];
  // beds: head at the back wall (z = -7), lying length along +Z; tops at y = 1.7
  [[1.55, 0], [-1.55, 1]].forEach(([x, k]) => {
    box(2.7, 1.2, 6.4, std("#7a5236"), x, 0.6, -3.9, g); box(2.7, 2.6, 0.3, std("#7a5236"), x, 1.3, -7.1, g);
    box(2.5, 0.45, 6.2, std("#f2efe8"), x, 1.42, -3.9, g);
    box(1.8, 0.4, 1.1, std("#ffffff"), x, 1.8, -6.3, g);
  });
  const blankets = [0, 1].map((k) => box(2.6, 0.5, 4.1, new THREE.MeshStandardMaterial({ map: rep(tiles(sheets[k], new THREE.Color(sheets[k]).multiplyScalar(0.85).getStyle(), 6), 1, 2), roughness: 0.95 }), k ? -1.55 : 1.55, 2.0, -1.9, g));
  box(1.6, 1.6, 1.4, std("#6a4a33"), -5.4, 0.8, -6.4, g); const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), std("#ffe7a8", { emissive: "#ffcf6a", emissiveIntensity: 0.5 })); lampB.position.set(-5.4, 2.1, -6.4); g.add(lampB);
  const warm = new THREE.PointLight("#ffbb66", 6, 10, 2); warm.position.set(-5.4, 2.6, -6); g.add(warm);
  return { group: g, clock, blankets };
}
