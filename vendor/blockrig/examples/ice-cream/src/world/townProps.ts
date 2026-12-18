// Reusable props for the "In this town" stories, all original and code-built (Roblox-like: blocky, smooth plastic,
// toon outlines). Units are studs; Y up; a prop's front faces +Z (towards a camera in front of the cast).
// Mirror (Ayna), cake/candles/balloons/party hat/photo (Fazla Mum), bus/stop sign (Gece Otobüsü), door/porch/dog
// (Geri Dönen Köpek). Animated parts take the time `t` so frames stay pure.
import * as THREE from "three";
import { outlined } from "../cast/props";

const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
function box(p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, line = true) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(line ? outlined(b, 0.02) : b); return b;
}
function cyl(p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 24) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; p.add(c); return c;
}
function label(text: string, w: number, h: number, o: { bg?: string; fg?: string; size?: number; font?: string } = {}) {
  const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d")!;
  g.fillStyle = o.bg ?? "#ffffff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = o.fg ?? "#111";
  g.font = `900 ${o.size ?? 120}px ${o.font ?? "'Arial Black', sans-serif"}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- Ayna: a framed wall mirror. Put a mirrored copy of the actor behind the glass (`reflect`) for the
// "reflection moves first" gag; `fog(text)` writes backwards letters on fogged glass.
export function mirror(w = 2.6, h = 3.4) {
  const g = new THREE.Group(); g.name = "mirror";
  box(g, w + 0.4, h + 0.4, 0.2, mat("#d8c07a", { metalness: 0.5, roughness: 0.35 }), 0, 0, -0.1);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: "#9fb4c4", metalness: 0.9, roughness: 0.08, transparent: true, opacity: 0.25 }));
  glass.position.z = 0.02; g.add(glass);
  const fogC = document.createElement("canvas"); fogC.width = 512; fogC.height = Math.round(512 * h / w);
  const fogT = new THREE.CanvasTexture(fogC); fogT.colorSpace = THREE.SRGBColorSpace;
  const fogM = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: fogT, transparent: true, opacity: 0 })); fogM.position.z = 0.03; g.add(fogM);
  return {
    group: g, glass,
    /** a mirrored copy of `obj` standing `depth` behind the glass (scale.x = -1 flips it like a reflection) */
    reflect(obj: THREE.Object3D, depth: number) { obj.scale.x = -1; obj.position.z = -depth; obj.rotation.y = Math.PI; g.add(obj); return obj; },
    /** fog amount 0..1 and letters (written backwards, from the inside) revealed up to `reveal` 0..1 */
    fog(amount: number, text = "", reveal = 1) {
      (fogM.material as THREE.MeshBasicMaterial).opacity = amount;
      const c = fogC.getContext("2d")!; c.clearRect(0, 0, fogC.width, fogC.height);
      c.fillStyle = "rgba(235,240,245,.85)"; c.fillRect(0, 0, fogC.width, fogC.height);
      if (text) {
        c.save(); c.translate(fogC.width, 0); c.scale(-1, 1); // backwards
        c.globalCompositeOperation = "destination-out"; c.font = "900 96px 'Arial Black', sans-serif"; c.textAlign = "center";
        const n = Math.ceil(text.length * reveal); c.fillText(text.slice(0, n), fogC.width / 2, fogC.height * 0.45); c.restore();
      }
      fogT.needsUpdate = true;
    },
  };
}
export function sink() {
  const g = new THREE.Group(); g.name = "sink";
  box(g, 3.2, 3, 1.8, mat("#f2f2f2"), 0, 1.5, 0); box(g, 3.4, 0.25, 2, mat("#dadde2", { roughness: 0.3 }), 0, 3.1, 0);
  const basin = cyl(g, 0.8, 0.6, 0.2, mat("#c9d6e0", { roughness: 0.2 }), 0, 3.2, 0.1); basin.scale.z = 0.7;
  box(g, 0.2, 0.7, 0.2, mat("#cfd3d8", { metalness: 0.8, roughness: 0.25 }), 0, 3.55, -0.65); box(g, 0.18, 0.18, 0.6, mat("#cfd3d8", { metalness: 0.8, roughness: 0.25 }), 0, 3.85, -0.4);
  return g;
}

// ---- Fazla Mum: a cake with n candles (flames flicker with t; `out` = candles blown out, except `keep`)
export function cake(n = 8, topper = "7") {
  const g = new THREE.Group(); g.name = "cake";
  cyl(g, 1.25, 1.25, 0.12, mat("#ffffff", { roughness: 0.3 }), 0, 0.06, 0, 32);
  cyl(g, 1.0, 1.0, 0.8, mat("#f7c6d9"), 0, 0.52, 0, 32); cyl(g, 1.03, 1.03, 0.14, mat("#ffffff"), 0, 0.92, 0, 32);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(["#ff5a7a", "#5ac8ff", "#ffd84a"][i % 3])); s.position.set(Math.cos(a) * 1.0, 0.6, Math.sin(a) * 1.0); g.add(s); }
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = Math.cos(a) * 0.65, z = Math.sin(a) * 0.65;
    cyl(g, 0.05, 0.05, 0.5, mat(["#5ac8ff", "#ff8fb1", "#ffe066", "#8be08b"][i % 4]), x, 1.24, z, 10);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), new THREE.MeshBasicMaterial({ color: "#ffcf5a" })); f.position.set(x, 1.62, z); g.add(f); flames.push(f);
  }
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: label(topper, 1, 1, { bg: "#00000000", fg: "#ffd84a", size: 420 }), transparent: true }));
  tp.position.set(0, 1.55, 0.05); g.add(tp);
  const glow = new THREE.PointLight("#ffb347", 4, 8, 2); glow.position.y = 2; g.add(glow);
  return {
    group: g,
    update(t: number, o: { out?: boolean; keep?: number } = {}) {
      let lit = 0;
      flames.forEach((f, i) => { const on = !o.out || i === o.keep; f.visible = on; if (on) { lit++; const k = 1 + 0.15 * Math.sin(t * 23 + i * 1.7); f.scale.set(1, k, 1); } });
      glow.intensity = 0.6 * lit;
    },
  };
}
export function balloon(color: string, h = 7) {
  const g = new THREE.Group(); g.name = "balloon";
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 16), mat(color, { roughness: 0.25 })); b.scale.y = 1.2; b.position.y = h; b.castShadow = true; g.add(outlined(b, 0.02));
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, h - 0.8, 4), mat("#eeeeee")); s.position.y = (h - 0.8) / 2; g.add(s);
  return { group: g, update(t: number, seed = 0) { b.position.x = 0.08 * Math.sin(t * 1.3 + seed); b.rotation.z = 0.06 * Math.sin(t * 1.1 + seed); } };
}
/** cone hat for HatAttachment */
export function partyHat(color = "#ff5a7a", stripe = "#ffd84a") {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 18), mat(color)); c.position.y = 0.5; g.add(outlined(c, 0.02));
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 18), mat(stripe)); r.rotation.x = Math.PI / 2; r.position.y = 0.35; g.add(r);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(stripe)); pom.position.y = 1.02; g.add(pom);
  return g;
}
/** a Polaroid: white frame, the picture is any canvas (render a still, or draw one) */
export function polaroid(picture: HTMLCanvasElement | null, caption = "") {
  const c = document.createElement("canvas"); c.width = 420; c.height = 500; const g = c.getContext("2d")!;
  g.fillStyle = "#fbfaf5"; g.fillRect(0, 0, 420, 500); g.fillStyle = "#1c1c22"; g.fillRect(24, 24, 372, 372);
  if (picture) g.drawImage(picture, 24, 24, 372, 372);
  g.fillStyle = "#333"; g.font = "700 34px 'Marker Felt', 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText(caption, 210, 455);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.castShadow = true; return m;
}

// ---- Gece Otobüsü: a school bus (body, windows, wheels, open interior seats) and a stop sign
export function bus() {
  const g = new THREE.Group(); g.name = "bus";
  const yellow = mat("#f5b81c", { roughness: 0.45 }), black = mat("#1b1b1f"), glass = new THREE.MeshStandardMaterial({ color: "#1d2a3a", emissive: "#ffd98a", emissiveIntensity: 0, roughness: 0.1, metalness: 0.3 });
  box(g, 7, 5, 22, yellow, 0, 3.6, 0); box(g, 7.1, 0.4, 22.1, black, 0, 2.2, 0); box(g, 6, 2.5, 3, yellow, 0, 2.4, 12.4);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const w = box(g, 0.1, 1.8, 2.2, glass, s * 3.52, 4.6, -8.5 + i * 2.8, false); w.name = "busWindow"; }
  box(g, 5.6, 2, 0.1, glass, 0, 4.6, 11.02, false);
  for (const [x, z] of [[-3.1, -7], [3.1, -7], [-3.1, 8.5], [3.1, 8.5]]) { const wh = cyl(g, 1.1, 1.1, 0.8, black, x, 1.1, z, 20); wh.rotation.z = Math.PI / 2; }
  for (const s of [-1, 1]) box(g, 0.6, 0.4, 0.2, new THREE.MeshStandardMaterial({ color: "#fff6d0", emissive: "#fff2b0", emissiveIntensity: 1.2 }), s * 2.2, 2.6, 13.95, false);
  return g;
}
/** the inside of the bus for interior shots: floor, walls with windows, two rows of seats */
export function busInterior(rows = 7) {
  const g = new THREE.Group(); g.name = "busInterior";
  box(g, 7, 0.2, 24, mat("#4b4f57"), 0, 0, 0, false);
  for (const s of [-1, 1]) { box(g, 0.3, 2.2, 24, mat("#e7c25a"), s * 3.5, 1.1, 0, false); box(g, 0.3, 2.4, 24, mat("#e7c25a"), s * 3.5, 6.0, 0, false); }
  box(g, 7, 0.3, 24, mat("#ece7da"), 0, 7.3, 0, false);
  for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.4), new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#e8f2ff", emissiveIntensity: 1 })); l.position.set(0, 7.1, -10 + i * 2.2); g.add(l); }
  for (let i = 0; i < rows; i++) for (const s of [-1, 1]) {
    const seat = new THREE.Group(); seat.position.set(s * 2.0, 0, -8 + i * 2.8); g.add(seat);
    box(seat, 2.6, 0.5, 1.4, mat("#2f5a8f"), 0, 1.7, 0); box(seat, 2.6, 2.0, 0.35, mat("#2f5a8f"), 0, 2.8, -0.6);
  }
  return g;
}
export function stopSign(name: string) {
  const g = new THREE.Group(); g.name = "stopSign";
  cyl(g, 0.12, 0.12, 8, mat("#8d939b", { metalness: 0.6, roughness: 0.35 }), 0, 4, 0, 12);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 0.1), [mat("#1d5ea8"), mat("#1d5ea8"), mat("#1d5ea8"), mat("#1d5ea8"), new THREE.MeshStandardMaterial({ map: label(name.toUpperCase(), 2.6, 1.3, { bg: "#1d5ea8", fg: "#ffffff", size: 150 }) }), mat("#1d5ea8")]);
  plate.position.y = 7.6; plate.castShadow = true; g.add(outlined(plate, 0.02));
  return g;
}

// ---- Geri Dönen Köpek: a front door (opens with `open` 0..1) with a peephole, a porch with a light, and a dog
export function frontDoor(color = "#8a2f2f") {
  const g = new THREE.Group(); g.name = "frontDoor";
  box(g, 0.5, 8, 0.6, mat("#f2efe6"), -2.2, 4, 0); box(g, 0.5, 8, 0.6, mat("#f2efe6"), 2.2, 4, 0); box(g, 4.9, 0.5, 0.6, mat("#f2efe6"), 0, 8.2, 0);
  const hinge = new THREE.Group(); hinge.position.set(-1.95, 0, 0); g.add(hinge);
  box(hinge, 3.9, 7.9, 0.3, mat(color), 1.95, 3.95, 0);
  for (const [y, h] of [[5.6, 2.4], [2.2, 2.4]]) box(hinge, 2.9, h, 0.1, mat(new THREE.Color(color).multiplyScalar(0.8).getStyle()), 1.95, y, 0.17, false);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat("#d8b45a", { metalness: 0.8, roughness: 0.3 })); knob.position.set(3.4, 3.8, 0.3); hinge.add(knob);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), mat("#d8b45a", { metalness: 0.8 })); hole.position.set(1.95, 6.2, 0.17); hinge.add(hole);
  return { group: g, update(open: number) { hinge.rotation.y = -open * 1.6; } };
}
export function porch() {
  const g = new THREE.Group(); g.name = "porch";
  box(g, 12, 0.6, 6, mat("#9a7a58"), 0, 0.3, 2.5); box(g, 12, 0.3, 1.2, mat("#8a6a48"), 0, 0.15, 6);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.4), new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf73", emissiveIntensity: 1.5 })); lamp.position.set(3, 7, 0.4); g.add(lamp);
  const light = new THREE.PointLight("#ffc46b", 40, 16, 1.6); light.position.set(3, 6.8, 1.4); light.castShadow = true; g.add(light);
  const mat_ = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), mat("#6b4a2e")); mat_.rotation.x = -Math.PI / 2; mat_.position.set(0, 0.62, 1.8); g.add(mat_);
  return { group: g, light };
}
/** an original blocky dog. update(t, o): wag, breathing, head tilt; `still` = the wrong dog that never moves */
export function dog(coat = "#c8904f", o: { muddy?: boolean } = {}) {
  const g = new THREE.Group(); g.name = "dog";
  const fur = mat(coat, { roughness: 0.8 }), dark = mat(new THREE.Color(coat).multiplyScalar(0.55).getStyle(), { roughness: 0.8 });
  const body = new THREE.Group(); body.position.y = 1.4; g.add(body);
  box(body, 1.3, 1.1, 2.4, fur, 0, 0, 0);
  for (const [x, z] of [[-0.42, 0.85], [0.42, 0.85], [-0.42, -0.85], [0.42, -0.85]]) box(g, 0.38, 1.0, 0.38, fur, x, 0.5, z);
  const head = new THREE.Group(); head.position.set(0, 2.25, 1.25); g.add(head);
  box(head, 1.1, 1.0, 1.0, fur, 0, 0, 0); box(head, 0.6, 0.45, 0.55, mat(new THREE.Color(coat).lerp(new THREE.Color("#ffffff"), 0.4).getStyle()), 0, -0.2, 0.7);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat("#1b1416", { roughness: 0.3 })); nose.position.set(0, -0.05, 1.0); head.add(nose);
  const eyes: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat("#141012", { roughness: 0.2 })); e.position.set(s * 0.27, 0.15, 0.51); head.add(e); eyes.push(e);
    const ear = box(head, 0.3, 0.6, 0.18, dark, s * 0.55, 0.15, -0.05); ear.rotation.z = s * 0.2;
  }
  const tail = new THREE.Group(); tail.position.set(0, 1.7, -1.2); g.add(tail); box(tail, 0.18, 0.18, 0.8, dark, 0, 0.2, -0.3).rotation.x = 0.7;
  if (o.muddy) for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15 + (i % 3) * 0.06, 8, 6), mat("#4a3524", { roughness: 1 })); m.position.set(((i * 37) % 10 - 5) * 0.12, 1.0 + ((i * 13) % 5) * 0.1, ((i * 53) % 10 - 5) * 0.22); g.add(m); }
  return {
    group: g, head, eyes,
    update(t: number, u: { still?: boolean; glow?: number } = {}) {
      if (u.still) { tail.rotation.y = 0; head.rotation.set(0, 0, 0); body.scale.y = 1; }
      else { tail.rotation.y = 0.6 * Math.sin(t * 14); head.rotation.z = 0.15 * Math.sin(t * 1.3); body.scale.y = 1 + 0.03 * Math.sin(t * 5); }
      for (const e of eyes) { const m = e.material as THREE.MeshStandardMaterial; m.emissive.set("#ffffff"); m.emissiveIntensity = u.glow ?? 0; }
    },
  };
}
