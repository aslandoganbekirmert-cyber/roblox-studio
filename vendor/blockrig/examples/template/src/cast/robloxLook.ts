// Roblox look kit: everything a new character needs to read like a popular Roblox avatar, all original.
// Face Decals in three styles (classic / glossy / anime, 8 expressions), Roblox-style clothing shading, pyjamas,
// a beanie, a horror mask face and buildCharacter(). Hair lives in ./hair2 (sculptedHair). See the "characters" skill.
import * as THREE from "three";
import { createFace, createRig } from "blockrig";
import { avatarAmbient, followThrough } from "blockrig/video";
import { outlined } from "./props";
import { TEMPLATE } from "blockrig";
import type { Person } from "./characters";

export const EXPRESSIONS = ["neutral", "happy", "worry", "terror", "gasp", "sleep", "hum", "eerie"] as const;
export type Expr = typeof EXPRESSIONS[number];

// ---- faces: transparent 512² decals; eyes sit a little above the middle, like a classic Roblox face
const lighten = (c: string, k: number) => "#" + new THREE.Color(c).lerp(new THREE.Color("#ffffff"), k).getHexString();
export type FaceStyle = "classic" | "glossy" | "anime";
// per style: eye centre y, half-spacing, eye half-size (w,h), brow y, mouth y, mouth width
const GEO: Record<FaceStyle, { y: number; dx: number; w: number; h: number; by: number; my: number; mw: number }> = {
  classic: { y: 236, dx: 62, w: 20, h: 38, by: 176, my: 312, mw: 70 },
  glossy:  { y: 244, dx: 80, w: 42, h: 56, by: 166, my: 346, mw: 50 },
  anime:   { y: 238, dx: 84, w: 40, h: 50, by: 160, my: 340, mw: 56 },
};
export function drawFace(expr: string, o: { eye?: string; iris?: string; blush?: boolean; lashes?: boolean; style?: FaceStyle } = {}) {
  const st = o.style ?? "classic", G = GEO[st];
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!;
  const ink = "#1b1416", eye = o.eye ?? ink;
  g.lineCap = "round"; g.lineJoin = "round";
  const eyes = (kind: string) => {
    for (const s of [-1, 1]) {
      const x = 256 + s * G.dx, y = G.y;
      if (kind === "closed") { g.strokeStyle = ink; g.lineWidth = 16; g.beginPath(); g.arc(x, y - 8, G.w + 6, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); continue; }
      if (kind === "normal" && st === "classic") {   // the classic Roblox smile face: plain black ovals
        g.fillStyle = eye; g.beginPath(); g.ellipse(x, y, G.w, G.h, 0, 0, Math.PI * 2); g.fill();
      } else if (kind === "normal" && st === "glossy") {   // popular UGC look: dark glossy oval, big catch light, small one below, thin lid
        const gr = g.createLinearGradient(0, y - G.h, 0, y + G.h); gr.addColorStop(0, "#0c0809"); gr.addColorStop(.6, "#1d1416"); gr.addColorStop(1, o.iris ? lighten(o.iris, .15) : "#4a3530");
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, G.w, G.h, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - G.w * .3, y - G.h * .38, G.w * .34, G.h * .3, -.3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + G.w * .38, y + G.h * .42, G.w * .16, 0, Math.PI * 2); g.fill();
        g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, G.w + 3, G.h + 3, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      } else if (kind === "normal") {   // anime eye: coloured iris with a dark top, pupil, two catch lights, a thick upper lid
        const iris = o.iris ?? "#5a3a22", gr = g.createLinearGradient(0, y - 52, 0, y + 50);
        gr.addColorStop(0, "#120c0e"); gr.addColorStop(0.45, iris); gr.addColorStop(1, lighten(iris, 0.45));
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, y + 4, 46, 56, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = gr; g.beginPath(); g.ellipse(x + s * 4, y + 8, 36, 50, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#0d0809"; g.beginPath(); g.ellipse(x + s * 4, y + 10, 16, 24, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - 12 + s * 4, y - 14, 14, 17, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 14 + s * 4, y + 30, 7, 0, Math.PI * 2); g.fill();
        g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.ellipse(x, y + 4, 50, 58, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        g.lineWidth = 5; g.beginPath(); g.ellipse(x, y + 4, 48, 56, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
      } else {
      const w = kind === "wide" ? G.w * 1.25 : kind === "dot" ? G.w * .7 : G.w, h = kind === "wide" ? G.h * 1.2 : kind === "dot" ? G.w * .7 : G.h;
      if (kind === "wide") { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, y, w + 14, h + 12, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = ink; g.lineWidth = 9; g.stroke(); }
      g.fillStyle = eye; g.beginPath(); g.ellipse(x, y + (kind === "wide" ? 6 : 0), kind === "wide" ? w * .5 : w, kind === "wide" ? h * .5 : h, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - w * .28, y - h * .35 + (kind === "wide" ? 6 : 0), w * .22, h * .18, 0, 0, Math.PI * 2); g.fill();
      }
      if (o.lashes && kind !== "closed") { g.strokeStyle = ink; g.lineWidth = 9; for (const d of [0, 16]) { g.beginPath(); g.moveTo(x + s * (34 + d * .4), y - 40 + d * .9); g.lineTo(x + s * (60 + d * .6), y - 58 + d); g.stroke(); } }
    }
  };
  const brows = (tilt: number, lift = 0) => { if (st === "classic" && !tilt && !lift) return; g.strokeStyle = ink; g.lineWidth = st === "anime" ? 14 : 10; const L = st === "classic" ? 24 : 30; for (const s of [-1, 1]) { const x = 256 + s * G.dx; g.beginPath(); g.moveTo(x - L, G.by - lift + s * tilt * .7); g.lineTo(x + L, G.by - lift - s * tilt * .7); g.stroke(); } };
  const mouth = (kind: string) => { g.save(); const k = G.mw / 78; g.translate(256, G.my); g.scale(k, k); g.translate(-256, -350); mouthAt(kind, 1 / k); g.restore(); };
  const mouthAt = (kind: string, lw: number) => {
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = (st === "classic" ? 9 : 10) * lw;
    if (kind === "smile") { g.beginPath(); g.arc(256, 300, 78, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    if (kind === "grin") { g.beginPath(); g.moveTo(168, 318); g.quadraticCurveTo(256, 420, 344, 318); g.closePath(); g.fill(); g.fillStyle = "#ffffff"; g.fillRect(196, 322, 120, 20); }
    if (kind === "line") { g.beginPath(); g.moveTo(206, 360); g.lineTo(306, 360); g.stroke(); }
    if (kind === "wavy") { g.beginPath(); g.moveTo(186, 368); for (let i = 1; i <= 6; i++) g.lineTo(186 + i * 23.3, 368 + (i % 2 ? -14 : 0)); g.stroke(); }
    if (kind === "o") { g.beginPath(); g.ellipse(256, 370, 26, 32, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#7a1c2a"; g.beginPath(); g.ellipse(256, 378, 14, 14, 0, 0, Math.PI * 2); g.fill(); }
    if (kind === "scream") { g.beginPath(); g.ellipse(256, 380, 46, 62, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#b3263c"; g.beginPath(); g.ellipse(256, 412, 30, 24, 0, 0, Math.PI * 2); g.fill(); }
    if (kind === "creep") { g.beginPath(); g.moveTo(150, 320); g.quadraticCurveTo(256, 430, 362, 320); g.stroke(); g.lineWidth = 6; for (let i = 0; i < 7; i++) { const x = 178 + i * 26; g.beginPath(); g.moveTo(x, 335 + Math.sin(i / 6 * Math.PI) * 38); g.lineTo(x, 352 + Math.sin(i / 6 * Math.PI) * 44); g.stroke(); } }
  };
  if (o.blush) { g.fillStyle = "rgba(255,110,140,.35)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * (G.dx + 62), G.y + 58, 38, 22, 0, 0, Math.PI * 2); g.fill(); } }
  switch (expr) {
    case "happy": eyes("normal"); brows(-4, 8); mouth("grin"); break;
    case "worry": eyes("normal"); brows(-16, 4); mouth("wavy"); break;
    case "terror": eyes("wide"); brows(-22, 20); mouth("scream"); break;
    case "gasp": eyes("wide"); brows(-14, 18); mouth("o"); break;
    case "sleep": eyes("closed"); mouth("line"); break;
    case "hum": eyes("closed"); brows(-6, 4); mouth("o"); break;
    case "eerie": eyes("dot"); brows(10, -6); mouth("creep"); break;
    default: eyes("normal"); brows(0, 0); mouth("smile");
  }
  return c;
}
export type FaceOpts = { eye?: string; iris?: string; blush?: boolean; lashes?: boolean; style?: FaceStyle };
/** All 8 expressions as 512² decals; pass to buildCharacter({ faces }). Default style: classic (user choice, 2026-12-16). */
export const faceSet = (o: FaceOpts = {}) => Object.fromEntries(EXPRESSIONS.map((e) => [e, drawFace(e, { style: "classic", ...o })])) as Record<string, HTMLCanvasElement>;

// "It": a blank white mask with two tall black eyes and a thin smile, on a black head
export function maskFace() {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#f2efe6"; g.beginPath(); g.ellipse(256, 256, 200, 236, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#050507"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 82, 200, 38, 78, s * .12, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#050507"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(130, 350); g.quadraticCurveTo(256, 392, 382, 350); g.stroke();
  return c;
}

export const skin = (c: string) => ({ HeadColor3: c, TorsoColor3: c, LeftArmColor3: c, RightArmColor3: c, LeftLegColor3: c, RightLegColor3: c });
/** A BlockRig R15 character with shaded clothing, sculpted hair, a hat and a face Decal set. */
export function buildCharacter(name: string, o: { skin: string; shirt: any; pants: any; hair?: THREE.Object3D; hat?: THREE.Object3D; faces: Record<string, HTMLCanvasElement>; scale?: object; shape?: string; seed?: number; bodyColors?: any }): Person {
  const rig: any = createRig({ shape: (o.shape ?? "classic") as any, scale: o.scale as any, bodyColors: o.bodyColors ?? skin(o.skin), clothing: { shirt: o.shirt instanceof HTMLCanvasElement ? robloxShade(o.shirt, "shirt") : o.shirt, pants: o.pants instanceof HTMLCanvasElement ? robloxShade(o.pants, "pants") : o.pants }, outline: 0.035, shadows: true } as any);
  if (o.hair) rig.attachTo(o.hair, "HairAttachment");
  if (o.hat) rig.attachTo(o.hat, "HatAttachment");
  // hair and hats only cast shadows: self-shadowing on their curved surfaces shows as a pixel checker (shadow acne)
  for (const h of [o.hair, o.hat]) h?.traverse((m: any) => { if (m.isMesh) m.receiveShadow = false; });
  const face = createFace({ images: o.faces, size: 512 });
  const decal = rig.addFaceDecal(face);
  avatarAmbient(rig.object);
  return { rig, face, decal, name, loose: o.hair ? [followThrough(o.hair, { seed: o.seed })] : [] } as Person;
}

// a beanie: knit band, dome and a pom-pom (HatAttachment = top of the head)
export function beanie(colour: string, band = "#ffffff") {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.95 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.74, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.y = 0.75; dome.position.y = -0.05; g.add(outlined(dome));
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.3, 18), new THREE.MeshStandardMaterial({ color: band, roughness: 0.95 })); rim.position.y = -0.12; g.add(outlined(rim));
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: band, roughness: 1 })); pom.position.y = 0.55; g.add(outlined(pom));
  return g;
}


// ---- pyjamas on the classic Shirt/Pants template: a scattered moon-and-star print, white piping, buttons
import { TEMPLATE_SIZE } from "blockrig";
export function pyjamas(base: string, print = "#ffffff", seed = 1) {
  const [TW, TH] = TEMPLATE_SIZE as [number, number], T = TEMPLATE as any;
  const make = (top: boolean) => {
    const c = document.createElement("canvas"); c.width = TW; c.height = TH; const g = c.getContext("2d")!;
    const r = (() => { let a = seed * 9301 + (top ? 7 : 3); return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
    const faces: number[][] = [];
    if (top) for (const k of ["F", "B", "L", "R", "U", "D"]) faces.push(T.Torso[k]);
    for (const L of [T.RightLimb, T.LeftLimb]) for (const k of ["F", "B", "L", "R", "U", "D"]) faces.push(L[k]);
    for (const [x, y, w, h] of faces) {
      g.fillStyle = base; g.fillRect(x, y, w, h);
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(255,255,255,.14)"); gr.addColorStop(1, "rgba(0,0,0,.16)"); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      for (let i = 0; i < (w * h) / 650; i++) {
        const px = x + r() * w, py = y + r() * h; g.fillStyle = print; g.globalAlpha = 0.85;
        if (r() < 0.5) { g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(px + 3, py - 2, 5.5, 0, Math.PI * 2); g.fill(); }
        else { g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 2.4 : 6; g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } g.closePath(); g.fill(); }
        g.globalAlpha = 1;
      }
      g.restore();
    }
    if (top) {   // white piping at the collar and down the front, three buttons, cuffs
      const [fx, fy, fw, fh] = T.Torso.F; g.strokeStyle = "#ffffff"; g.lineWidth = 6;
      g.beginPath(); g.moveTo(fx + 8, fy + 3); g.lineTo(fx + fw / 2, fy + 34); g.lineTo(fx + fw - 8, fy + 3); g.stroke();
      g.beginPath(); g.moveTo(fx + fw / 2, fy + 34); g.lineTo(fx + fw / 2, fy + fh); g.stroke();
      for (let i = 0; i < 3; i++) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(fx + fw / 2 + 12, fy + 52 + i * 32, 6, 0, Math.PI * 2); g.fill(); }
      for (const L of [T.RightLimb, T.LeftLimb]) for (const k of ["F", "B", "L", "R"]) { const [x, y, w, h] = L[k]; g.fillStyle = "#ffffff"; g.fillRect(x, y + h - 14, w, 7); }
    } else for (const L of [T.RightLimb, T.LeftLimb]) for (const k of ["F", "B", "L", "R"]) { const [x, y, w, h] = L[k]; g.fillStyle = "#ffffff"; g.fillRect(x, y + h - 22, w, 7); g.fillStyle = "#f6f6f6"; g.fillRect(x, y + h - 12, w, 12); }
    return c;
  };
  return { shirt: make(true), pants: make(false) };
}

// ---- Roblox-style shading over any Shirt/Pants template: side shadows, armpit and crotch shade, folds at
// elbows/knees, a collar or waistband shadow. Popular catalog clothing is drawn this way; flat colour reads cheap.
export function robloxShade(src: HTMLCanvasElement, kind: "shirt" | "pants") {
  const T = TEMPLATE as any, g = src.getContext("2d")!;
  const side = (r: number[], a: number) => { const [x, y, w, h] = r; for (const [x0, x1] of [[x, x + w * .22], [x + w, x + w * .78]]) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), h); } };
  const fold = (x: number, y: number, w: number, k = .22) => { g.strokeStyle = `rgba(0,0,0,${k})`; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 7, x + w, y - 2); g.stroke(); g.strokeStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(x + 2, y + 4); g.quadraticCurveTo(x + w / 2, y + 11, x + w - 2, y + 2); g.stroke(); };
  for (const k of ["F", "B"]) side(T.Torso[k], .2);
  for (const L of [T.RightLimb, T.LeftLimb]) for (const k of ["F", "B", "L", "R"]) {
    const [x, y, w, h] = L[k]; side(L[k], .14);
    const mid = kind === "shirt" ? y + h * .48 : y + h * .5;  // elbow / knee
    fold(x + 4, mid - 6, w - 8); fold(x + 6, mid + 6, w - 12, .16);
    if (kind === "shirt") { const gr = g.createLinearGradient(0, y, 0, y + 26); gr.addColorStop(0, "rgba(0,0,0,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x, y, w, 26); }
  }
  const [fx, fy, fw, fh] = T.Torso.F;
  if (kind === "shirt") {   // collar shadow and two chest folds toward the armpits
    const gr = g.createLinearGradient(0, fy, 0, fy + 22); gr.addColorStop(0, "rgba(0,0,0,.28)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(fx, fy, fw, 22);
    g.strokeStyle = "rgba(0,0,0,.16)"; g.lineWidth = 2.5; for (const s of [-1, 1]) { const x0 = s < 0 ? fx + 8 : fx + fw - 8; g.beginPath(); g.moveTo(x0, fy + 40); g.quadraticCurveTo(fx + fw / 2 + s * 30, fy + 70, fx + fw / 2 + s * 24, fy + 96); g.stroke(); }
    fold(fx + 20, fy + fh - 18, fw - 40, .18);
  } else {   // waistband shadow and crotch folds
    const gr = g.createLinearGradient(0, fy + fh * .55, 0, fy + fh); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.2)"); g.fillStyle = gr; g.fillRect(fx, fy, fw, fh);
    g.strokeStyle = "rgba(0,0,0,.2)"; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(fx + fw / 2, fy + fh - 4); g.lineTo(fx + fw / 2 + s * 26, fy + fh - 30); g.stroke(); }
  }
  return src;
}
