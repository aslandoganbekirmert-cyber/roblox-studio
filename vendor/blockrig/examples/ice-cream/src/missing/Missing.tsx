// "The Missing Poster" (In this town / Bu kasabada): one composition per language, timed by the measured voice
// (in-this-town/make.py writes src/generated/missing-poster-<lang>.json). Every shot is a function of its local time.
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { applyLook, createLighting, TIMES, applyCamera, V } from "../kit";
import { act, place } from "../direction/performance";
import { refineView } from "../cast/characters";
import { buildIceCast } from "../cast/iceCast";
import { buildCharacter, faceSet } from "../cast/robloxLook";
import { sculptedHair } from "../cast/hair2";
import { tee, jeans } from "../cast/wardrobe";
import * as C from "../cast/clips";
import { buildStreet, buildKitchen, buildBedroom, posterCanvas, setPoster, clockCanvas, type Kid } from "./sets";
import TR from "../generated/missing-poster-tr.json";
import EN from "../generated/missing-poster-en.json";

type Beat = { shot: string; t0: number; t1: number; hit: number };
type Word = { w: string; hot: boolean; b: number; t0: number; t1: number };
type Spec = { lang: "en" | "tr"; title: string; dur: number; beats: Beat[]; words: Word[] };
export const SPECS: Record<string, Spec> = { tr: TR as Spec, en: EN as Spec };
export type MissingProps = { lang: "en" | "tr" };

// captions font (local file, Turkish glyphs included)
const fontWait = typeof document !== "undefined" ? delayRender("caption font") : 0;
if (typeof document !== "undefined") {
  Promise.all([
    new FontFace("Cap", `url(${staticFile("fonts/montserrat-latin-800-normal.woff2")})`, { weight: "800" }).load(),
    new FontFace("Cap", `url(${staticFile("fonts/montserrat-latin-ext-800-normal.woff2")})`, { weight: "800", unicodeRange: "U+0100-024F, U+1E00-1EFF" }).load(),
  ]).then((fs) => { fs.forEach((f) => (document.fonts as any).add(f)); continueRender(fontWait); }).catch(() => continueRender(fontWait));
}

const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const KIDS: Record<string, Kid> = {
  leo: { name: "Leo", skin: "#f0cdb0", hair: "#6b3f22", hat: "#8b3fd9", bg: "#cfe0f2" },
  mia: { name: "Mia", skin: "#fcf3f0", hair: "#6b3f22", bg: "#f6d7e3" },
  tom: { name: "Tom", skin: "#e0ac69", hair: "#2a1a14", bg: "#dfe8cf" },
  ana: { name: "Ana", skin: "#f5d0b5", hair: "#f2c14e", bg: "#efe2c6" },
  ben: { name: "Ben", skin: "#c68642", hair: "#1c1410", bg: "#d8d2ea" },
  zoe: { name: "Zoe", skin: "#f3d2c1", hair: "#c9502a", bg: "#cfe7e4" },
};
const SEEN = {
  en: { tomorrow: "TOMORROW", tom: "MAR 3", night: "LAST NIGHT", old: ["JUN 9", "OCT 21", "JAN 14", "AUG 2"] },
  tr: { tomorrow: "YARIN", tom: "3 MART", night: "DÜN GECE", old: ["9 HAZİRAN", "21 EKİM", "14 OCAK", "2 AĞUSTOS"] },
};

function useWorld(lang: "en" | "tr") {
  const { gl, scene } = useThree() as any;
  return useMemo(() => {
    applyLook(gl);
    const lighting = createLighting({ shadowSize: 22 }); scene.add(lighting.root);
    const street = buildStreet(), kitchen = buildKitchen(), bedroom = buildBedroom();
    scene.add(street.group, kitchen.group, bedroom.group);
    const cast = buildIceCast("classic");
    const mom = buildCharacter("Mom", { skin: "#f0cdb0", shirt: tee("#5c86c4", "✿", 12), pants: jeans("#3a3f55", "#222222", "#5c86c4", 13), hair: sculptedHair("long", "#6b3f22", { seed: 21 }), faces: faceSet({ lashes: true }), seed: 21 });
    const people = [cast.leo, cast.mia, cast.sam, cast.kids[0], cast.kids[1], cast.it, mom];
    for (const p of people) scene.add(p.rig.object);
    const S = SEEN[lang];
    const P = {
      leo: posterCanvas(KIDS.leo, S.tomorrow, lang, { seenRed: true }),
      tom: posterCanvas(KIDS.tom, S.tom, lang, { age: 0.8 }),
      old: [KIDS.ana, KIDS.ben, KIDS.zoe, KIDS.tom].map((k, i) => posterCanvas(k, S.old[i], lang, { age: 0.6 + 0.1 * i })),
      mia: posterCanvas(KIDS.mia, S.night, lang, { seenRed: true }),
      miaFade: [1, 0.8, 0.6, 0.42, 0.26, 0.12, 0].map((a) => posterCanvas(KIDS.mia, S.night, lang, { seenRed: true, nameAlpha: a })),
    };
    bedroom.clock.material = new THREE.MeshStandardMaterial({ roughness: 0.6, map: Object.assign(new THREE.CanvasTexture(clockCanvas(3, 0)), { colorSpace: THREE.SRGBColorSpace }) });
    return { lighting, street, kitchen, bedroom, cast, mom, people, P, scene };
  }, [gl, scene, lang]);
}

// a person's whole body see-through (Leo fading at 3 a.m.); restored every frame so frames stay independent
function setOpacity(o: THREE.Object3D, a: number) {
  o.traverse((m: any) => {
    if (!m.isMesh) return;
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      if (mat.userData.op == null) mat.userData.op = { t: mat.transparent, o: mat.opacity, d: mat.depthWrite };
      const k = mat.userData.op; mat.transparent = a < 1 ? true : k.t; mat.opacity = k.o * a; mat.depthWrite = a < 1 ? false : k.d;
    }
  });
}

function Scene({ lang }: MissingProps) {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), { camera } = useThree();
  const W = useWorld(lang), spec = SPECS[lang];
  const t = frame / fps;
  let bi = spec.beats.findIndex((b) => t < b.t1); if (bi < 0) bi = spec.beats.length - 1;
  const beat = spec.beats[bi], l = t - beat.t0, d = beat.t1 - beat.t0, h = beat.hit - beat.t0, k = sm(l / d);
  const { leo, mia, sam, kids, it } = W.cast, mom = W.mom, st = W.street, ki = W.kitchen, be = W.bedroom;
  for (const p of W.people) { p.rig.object.visible = false; setOpacity(p.rig.object, 1); }
  st.group.visible = ki.group.visible = be.group.visible = false;
  for (const s of st.slots) s.visible = true;
  const cam = { pos: V(0, 4.5, 10), target: V(0, 4, 0), fov: 50, shake: 0 };
  const shown: typeof W.people = [];
  const put = (p: any, x: number, z: number, ry: number, layers: any[], face: string, at = l) => { place(p, x, z, ry); act(p, layers, at, face); shown.push(p); };
  const S = C.stand;

  // ---- places
  const street = (night: boolean) => {
    st.group.visible = true;
    W.lighting.update({ time: night ? TIMES.night : TIMES.day });
    const flick = night ? (Math.sin(t * 37) > 0.93 ? 0.25 : 1) : 0;
    st.lamp.intensity = 260 * flick; if (night) W.lighting.hemi.intensity *= 2.4; (st.lampHead.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.5 * flick;
    st.group.traverse((m: any) => { if (m.name === "window") m.material.emissiveIntensity = night ? 0.9 : 0; });
    W.scene.fog = night ? new THREE.FogExp2("#0b1022", 0.018) : new THREE.FogExp2("#cfe2f5", 0.006);
    // default wall: Leo's poster in slot 0, old posters around, slot 5 empty
    setPoster(st.slots[0], W.P.leo); [1, 2, 3, 4, 6, 7, 8].forEach((i, n) => setPoster(st.slots[i], W.P.old[n % 4]));
    st.slots[5].visible = false; (st.slots[0].material as THREE.MeshStandardMaterial).opacity = 1;
  };
  const kitchen = (golden: boolean, plates: number) => {
    ki.group.visible = true; W.lighting.update({ time: golden ? TIMES.golden : TIMES.day });
    W.scene.fog = new THREE.FogExp2("#e8d8bc", 0.004);
    ki.plates.forEach((p, i) => { p.visible = plates === 3 || i !== 1; });
  };
  const bedroom = () => { be.group.visible = true; W.lighting.update({ time: TIMES.night }); W.lighting.hemi.intensity *= 2.2; W.scene.fog = new THREE.FogExp2("#0b1022", 0.01); };
  const lie = (p: any, x: number, zFeet: number, layers: any[], face: string) => {
    place(p, x, zFeet, 0); act(p, layers, l, face); p.rig.object.position.set(x, 2.15, zFeet); p.rig.object.rotation.set(-Math.PI / 2, 0, 0); shown.push(p);
  };

  switch (beat.shot) {
    case "hook": {
      street(false);
      put(leo, 1.0, -1.7, -0.35, [{ clip: S }], "terror");
      Object.assign(cam, { pos: lerpV(V(0.2, 4.4, 7.6), V(0.0, 4.2, 5.4), k), target: V(-0.1, 4.0, -2.5) });
      break;
    }
    case "mine": {
      street(false);
      put(leo, 1.0, -1.7, -0.35, [{ clip: S }], "terror");
      Object.assign(cam, { pos: lerpV(V(-0.6, 4.1, 3.0), V(-0.8, 4.05, 2.1), k), target: V(-1.1, 4.0, -3), fov: 48 });
      break;
    }
    case "tom": {
      street(false); setPoster(st.slots[0], W.P.tom);
      put(kids[0], 5 - l * 1.7, 0.3, -Math.PI / 2, [{ clip: C.walk, timePosition: l }], "neutral");
      put(kids[1], 7.5 - l * 1.7, 1.6, -Math.PI / 2, [{ clip: C.walk, timePosition: l + 0.3 }], "happy");
      Object.assign(cam, { pos: lerpV(V(-0.6, 4.4, 9), V(-1.0, 4.2, 6.5), k), target: V(-1.2, 3.9, -3) });
      break;
    }
    case "forgot": {
      street(false); setPoster(st.slots[0], W.P.tom);
      (st.slots[0].material as THREE.MeshStandardMaterial).opacity = 1 - 0.85 * sm((l - 0.3) / (d - 0.6));
      Object.assign(cam, { pos: lerpV(V(-1.1, 4.05, 1.4), V(-1.25, 4.0, 0.6), k), target: V(-1.3, 4.0, -3), fov: 48 });
      break;
    }
    case "sam": {
      street(false);
      put(leo, -1.0, 0.2, 0.55, h - l > 0.6 ? [{ clip: C.wave }] : [{ clip: S, fade: 0.3, at: h - 0.6 }], h - l > 0.6 ? "happy" : "worry");
      put(sam, 4.2 - l * 1.25, 1.7, -Math.PI / 2 + 0.25, [{ clip: C.walk, timePosition: l }], "neutral");
      Object.assign(cam, { pos: V(0.4, 4.6, 12.5), target: V(0.4, 3.6, 0.5) });
      break;
    }
    case "plates": {
      kitchen(false, 2);
      put(mom, 0, -3.7, 0, [{ clip: C.reachFwd }], "neutral");
      put(leo, -5.6, 1.8, 0.7, l < 1.2 ? [{ clip: C.run, timePosition: l }] : [{ clip: S }], l < 1.2 ? "worry" : (l > h ? "terror" : "worry"));
      Object.assign(cam, { pos: lerpV(V(-0.5, 8.2, 10.5), V(-0.4, 7.4, 8.4), sm((l - h + 0.3) * 2)), target: V(-1.2, 2.8, -1.2) });
      break;
    }
    case "lost": {
      kitchen(false, 2);
      put(mom, 1.7, 0.4, -0.95, [{ clip: S }], "happy");
      put(leo, -1.8, 0.9, 0.9, [{ clip: C.cower, fade: 0.4 }], "terror");
      Object.assign(cam, { pos: lerpV(V(0, 4.7, 9.5), V(0, 4.5, 8), k), target: V(0, 3.9, 0.4) });
      break;
    }
    case "mia": {
      kitchen(false, 2);
      const run = sm(l / Math.max(0.8, h));
      put(mia, 5.5 - 5.4 * run, 1.2, -Math.PI / 2, run < 1 ? [{ clip: C.run, timePosition: l }] : [{ clip: C.hug, fade: 0.3, at: h }], "happy");
      put(leo, -1.4, 1.0, 0.9, [{ clip: S }], l < h ? "gasp" : "happy");
      put(mom, 2.4, -3.8, -0.4, [{ clip: S }], "neutral");
      Object.assign(cam, { pos: V(0.6, 4.6, 9.4), target: V(0.6, 3.6, 0.5) });
      break;
    }
    case "abi": {
      kitchen(false, 2);
      put(mia, -0.2, 1.1, -Math.PI / 2 + 0.3, [{ clip: C.hug }], "happy");
      put(leo, -1.4, 1.0, 0.9, [{ clip: C.hug }], "happy");
      Object.assign(cam, { pos: lerpV(V(-0.2, 3.9, 5.6), V(-0.4, 3.8, 4.6), k), target: V(-0.8, 3.4, 1) });
      break;
    }
    case "night": {
      street(true);
      put(leo, 6.5 - 4.2 * sm(l / (d * 0.8)), 1.2, -Math.PI / 2 + 0.35, l < d * 0.8 ? [{ clip: C.walk, timePosition: l * 0.8 }] : [{ clip: S }], l < h ? "worry" : "gasp");
      put(it, -1.3, -1.5, Math.PI, [{ clip: C.reachFwd }], "neutral");
      st.slots[5].visible = true; setPoster(st.slots[5], W.P.mia); (st.slots[5].material as THREE.MeshStandardMaterial).color.set("#ffffff");
      Object.assign(cam, { pos: lerpV(V(3.4, 5.2, 13), V(2.8, 5.6, 11), k), target: V(0.4, 5.2, -2) });
      // its back hides the poster's face for now
      break;
    }
    case "peak": {
      street(true); st.slots[5].visible = true; setPoster(st.slots[5], W.P.mia);
      const turn = sm((l - (h - 1.6)) / 1.1), finger = l > h - 0.45;
      if (l < h + 0.6) {
        put(it, -1.3, -1.5, Math.PI * (1 - turn), finger ? [{ clip: C.shush, fade: 0.25, at: h - 0.45 }] : [{ clip: C.reachFwd }], "neutral");
        Object.assign(cam, { pos: lerpV(V(1.6, 4.8, 9), V(-0.4, 6.4, 4.4), sm(l / (h + 0.2))), target: V(-1.3, 8.2 + 1.2 * sm(l / h), -1.5) });
      } else {
        put(leo, 2.6, 2.2, -2.5, [{ clip: S }], "terror");
        Object.assign(cam, { pos: lerpV(V(0.3, 4.4, -1.0), V(0.6, 4.35, -0.6), sm((l - h - 0.6) / 1.2)), target: V(2.6, 4.05, 2.2), fov: 46 });
      }
      break;
    }
    case "hold": case "promise": case "fade": case "back": {
      bedroom();
      const fading = (beat.shot === "fade" && l > h - 0.2) || (beat.shot === "back" && l < h - 0.3);
      lie(leo, -1.55, -1.75, [{ clip: C.reachL }], beat.shot === "fade" ? "gasp" : beat.shot === "back" ? (l < h ? "gasp" : "neutral") : "worry");
      lie(mia, 1.55, -2.35, [{ clip: C.reachR }], beat.shot === "fade" ? "terror" : beat.shot === "back" ? (l < h - 0.3 ? "terror" : "happy") : beat.shot === "promise" ? "worry" : "worry");
      if (fading) setOpacity(leo.rig.object, 0.18 + 0.32 * Math.abs(Math.sin(t * 9)));
      if (beat.shot === "hold") Object.assign(cam, { pos: lerpV(V(0, 12.5, 4.5), V(0, 11.2, 2.6), k), target: V(0, 2, -4) });
      if (beat.shot === "promise") Object.assign(cam, { pos: lerpV(V(1.2, 7.4, -1.6), V(1.3, 6.8, -2.4), k), target: V(1.55, 2.2, -5.6), fov: 46 });
      if (beat.shot === "fade") Object.assign(cam, { pos: lerpV(V(-2.6, 8.0, 3.0), V(-1.6, 9.2, 2.2), sm((l - h + 0.4) * 1.5)), target: lerpV(V(-3.2, 6.6, -7.3), V(-1.55, 2.2, -4.4), sm((l - h + 0.4) * 1.5)) });
      if (beat.shot === "back") Object.assign(cam, { pos: lerpV(V(0, 9.4, 2.4), V(0, 8.6, 1.2), k), target: V(0, 2.1, -4.2), shake: l > h - 0.4 && l < h + 0.3 ? 0.04 : 0 });
      break;
    }
    case "morning": {
      kitchen(true, 2);
      put(mom, 0, -3.7, 0, [{ clip: S }], "happy");
      put(leo, -3.0, 1.3, 0.45, [{ clip: S }], l < h ? "neutral" : "happy");
      Object.assign(cam, { pos: V(-0.4, 5.2, 10.5), target: V(-0.8, 3.4, -1) });
      break;
    }
    case "two": {
      kitchen(true, 2);
      put(mom, 0, -3.7, 0, [{ clip: S }], "happy");
      put(leo, -3.6, 0.8, 0.9, [{ clip: S }], "worry");
      Object.assign(cam, { pos: lerpV(V(0.4, 7.8, 3.6), V(0.3, 7.0, 2.4), k), target: V(-0.4, 2.9, -1.4) });
      break;
    }
    case "who": {
      kitchen(true, 2);
      put(mom, 0, -3.7, 0, [{ clip: S }], "neutral");
      Object.assign(cam, { pos: lerpV(V(0, 5.0, 2.8), V(0, 4.9, 1.2), k), target: V(0, 4.8, -3.7), fov: 44 });
      break;
    }
    case "notmine": {
      street(false); st.slots[0].visible = false; st.slots[5].visible = true; setPoster(st.slots[5], W.P.mia);
      put(leo, 1.4, -1.4, -0.45, [{ clip: S }], "terror");
      Object.assign(cam, { pos: lerpV(V(0.2, 5.0, 8.4), V(-0.7, 5.8, 3.8), k), target: V(-0.8, 5.6, -3) });
      break;
    }
    case "forget": {
      street(false); st.slots[0].visible = false; st.slots[5].visible = true; setPoster(st.slots[5], W.P.mia);
      put(leo, 1.4, -1.4, 0, [{ clip: S }], l < h ? "worry" : "neutral");
      Object.assign(cam, { pos: lerpV(V(1.4, 4.25, 3.8), V(1.4, 4.2, 2.4), k), target: V(1.4, 4.1, -1.4), fov: 46 });
      break;
    }
    default: { // "name": Mia's poster fills the frame; her name fades away while we ask for it
      street(false); st.slots[0].visible = false; st.slots[5].visible = true;
      const fade = Math.min(W.P.miaFade.length - 1, Math.floor(sm((l - 0.8) / (d - 1.6)) * W.P.miaFade.length));
      setPoster(st.slots[5], W.P.miaFade[Math.max(0, fade)]);
      Object.assign(cam, { pos: lerpV(V(-1.3, 6.6, 2.0), V(-1.3, 6.6, 1.2), k), target: V(-1.3, 6.6, -3), fov: 44 });
    }
  }
  applyCamera(camera as THREE.PerspectiveCamera, cam, frame);
  for (const a of shown) refineView(a, camera, frame);
  return null;
}

// ---- captions: up to three words at a time, the spoken word pops, story words in yellow, dialogue in its colour
const SPEAKER: Record<string, string> = { lost: "#ffc2d6", who: "#ffc2d6", abi: "#b8e6ff", promise: "#b8e6ff" };
function Captions({ spec, t }: { spec: Spec; t: number }) {
  const bi = spec.beats.findIndex((b) => t < b.t1); if (bi < 0) return null;
  const words = spec.words.filter((w) => w.b === bi);
  const chunks: Word[][] = []; let cur: Word[] = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?…]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const ci = chunks.findIndex((c, i) => t < (chunks[i + 1]?.[0].t0 ?? Infinity)); const chunk = chunks[ci];
  if (!chunk || t < chunk[0].t0 - 0.05) return null;
  const base = SPEAKER[spec.beats[bi].shot] ?? "#ffffff";
  const up = (s: string) => spec.lang === "tr" ? s.toLocaleUpperCase("tr") : s.toUpperCase();
  return <div style={{ position: "absolute", left: 60, right: 60, top: "63%", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", fontFamily: "Cap, 'Arial Black', sans-serif", fontWeight: 800, fontSize: 92, lineHeight: 1.12, textAlign: "center" }}>
    {chunk.map((w, i) => {
      const on = t >= w.t0 - 0.03, now = on && t < w.t1 + 0.08, pop = now ? 1 + 0.12 * Math.max(0, 1 - (t - w.t0) / 0.12) : 1;
      return <span key={i} style={{ color: w.hot ? "#ffd84a" : base, opacity: on ? 1 : 0.55, transform: `scale(${pop})`, display: "inline-block", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,.55)" }}>{up(w.w)}</span>;
    })}
  </div>;
}

export const Missing: React.FC<MissingProps> = ({ lang }) => {
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), spec = SPECS[lang], t = frame / fps;
  const last = spec.beats[spec.beats.length - 1], dark = t > last.t0 ? 0.55 * sm((t - last.t0) / 1.5) : 0;
  const flash = spec.beats.filter((b) => ["mine", "peak", "who", "notmine"].includes(b.shot)).reduce((a, b) => a + Math.max(0, 1 - Math.abs(t - b.hit) / 0.12), 0);
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{ antialias: true, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }} camera={{ fov: 50, position: [0, 4, 10] }}>
      <Scene lang={lang} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)" }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${dark})` }} />
    {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${0.35 * Math.min(1, flash)})` }} />}
    <Captions spec={spec} t={t} />
  </AbsoluteFill>;
};
export const missingFrames = (lang: string, fps: number) => Math.ceil(SPECS[lang].dur * fps);
