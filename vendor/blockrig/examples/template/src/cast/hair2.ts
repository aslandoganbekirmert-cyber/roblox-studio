// Sculpted hair: soft tapered locks (flattened ribbons along curves) over a rounded volume, dark roots to light
// tips with a glossy band, plus the toon outline. Origin = top centre of the head (HairAttachment); the head is
// 1.2 tall, ~1.24 across, its front is -Z, the eyes sit ~0.55 below the top, so fringes stop above y = -0.36.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "blockrig/video";
import { outlined } from "./props";

type V3 = [number, number, number];
const v = (a: V3) => new THREE.Vector3(...a);

/** One lock: a curve through `pts`, radius r0 at the root tapering to a point, flattened to `flat` across. */
function lock(pts: V3[], r0: number, flat = 0.55, seg = 14, radial = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map(v), false, "centripetal");
  const g = new THREE.TubeGeometry(curve, seg, 1, radial, false);
  const pos = g.attributes.position, t = new Float32Array(pos.count);
  const p = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, c = curve.getPointAt(u), B = g.binormals[i], r = r0 * Math.pow(1 - u, 0.75) + 0.004;
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      p.fromBufferAttribute(pos, k); o.subVectors(p, c);
      const along = o.dot(B); o.addScaledVector(B, -along * (1 - flat)); // squash across the binormal: a ribbon
      p.copy(c).addScaledVector(o, r); pos.setXYZ(k, p.x, p.y, p.z); t[k] = u;
    }
  }
  g.setAttribute("strand", new THREE.BufferAttribute(t, 1));
  return g;
}
/** The rounded mass under the locks. */
function mass(sx: number, sy: number, sz: number, y: number, z = 0.04) {
  const g = new THREE.SphereGeometry(1, 28, 18); g.scale(sx, sy, sz); g.translate(0, y, z);
  const t = new Float32Array(g.attributes.position.count).fill(0.15); g.setAttribute("strand", new THREE.BufferAttribute(t, 1));
  return g;
}
function finish(parts: THREE.BufferGeometry[], colour: string, o: { tip?: string; gloss?: number } = {}) {
  const base = new THREE.Color(colour), root = base.clone().multiplyScalar(0.55), tip = o.tip ? new THREE.Color(o.tip) : base.clone().lerp(new THREE.Color("#ffffff"), 0.22);
  const geos = parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal" && k !== "strand") n.deleteAttribute(k); return n; });
  const m = mergeGeometries(geos)!; m.computeVertexNormals();
  const pos = m.attributes.position, s = m.attributes.strand, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = s.getX(i), y = pos.getY(i);
    c.copy(root).lerp(base, Math.min(1, u * 2.2)).lerp(tip, Math.max(0, u - 0.55) * 1.6);
    const glossBand = Math.exp(-Math.pow((y - 0.02) / 0.09, 2)) * (o.gloss ?? 0.35); // a shiny band across the crown
    c.lerp(new THREE.Color("#ffffff"), glossBand);
    c.toArray(col, i * 3);
  }
  m.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(m, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.02 }));
  mesh.castShadow = true;
  return outlined(mesh, 0.018);
}

// a fringe of n locks across the forehead, ending above the eyes; `part` sweeps them to one side
function fringe(n: number, o: { len?: number; part?: number; w?: number; seed?: number; spread?: number; rootY?: number } = {}) {
  const r = rng(o.seed ?? 1), out: THREE.BufferGeometry[] = [], spread = o.spread ?? 1.15;
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0 : i / (n - 1) - 0.5, x = k * spread, sweep = (o.part ?? 0.12) + (r() - 0.5) * 0.06, len = (o.len ?? 0.42) * (0.85 + r() * 0.3) * (1 - Math.abs(k) * 0.3);
    const ry = o.rootY ?? 0.16;
    out.push(lock([[x * 0.55, ry, -0.18], [x * 0.85, Math.min(ry, 0.06), -0.6], [x + sweep * 0.6, -0.12, -0.71], [x + sweep, -0.06 - len, -0.68]], o.w ?? 0.2, 0.45));
  }
  return out;
}
// locks falling around the head from the crown: `from`..`to` angle (0 = back), down to `drop`
function fall(n: number, from: number, to: number, drop: number, o: { r?: number; out?: number; flick?: number; seed?: number; w?: number } = {}) {
  const rr = rng(o.seed ?? 2), out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = from + (to - from) * (n === 1 ? 0.5 : i / (n - 1)) + (rr() - 0.5) * 0.12, sx = Math.sin(a), cz = Math.cos(a), R = o.r ?? 0.7, d = drop * (0.88 + rr() * 0.24);
    const fl = (o.flick ?? 0.12) * (rr() < 0.5 ? -1 : 1);
    out.push(lock([[sx * 0.3, 0.2, cz * 0.3], [sx * R, 0.02, cz * R], [sx * (R + 0.06), -d * 0.5, cz * (R + 0.06)], [sx * (R + (o.out ?? 0.1)) + fl * cz, -d, cz * (R + (o.out ?? 0.1)) - fl * sx]], o.w ?? 0.26, 0.55));
  }
  return out;
}
// tufts sticking up and out of the crown (volume, a bit of mess)
function tufts(n: number, seed = 3, h = 0.32) {
  const r = rng(seed), out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r(), R = 0.25 + r() * 0.2; out.push(lock([[Math.sin(a) * R * 0.5, 0.15, Math.cos(a) * R * 0.5], [Math.sin(a) * R, 0.3 + r() * 0.1, Math.cos(a) * R], [Math.sin(a) * (R + 0.3), 0.18 + h * r(), Math.cos(a) * (R + 0.3)]], 0.22, 0.5, 10)); }
  return out;
}

export type HairStyle2 = "fluffy" | "long" | "twintails" | "underBeanie" | "curly" | "bob";
export function sculptedHair(style: HairStyle2, colour: string, o: { seed?: number; tip?: string; tie?: string } = {}) {
  const s = o.seed ?? 1, P: THREE.BufferGeometry[] = [];
  const extra: THREE.Object3D[] = [];
  if (style === "fluffy") {
    P.push(mass(0.78, 0.46, 0.8, -0.02)); P.push(...tufts(9, s, 0.35));
    P.push(...fringe(9, { seed: s, part: 0.16, w: 0.24 })); P.push(...fall(9, -1.75, 1.75, 0.8, { seed: s + 1, out: 0.12 }));
    for (const sx of [-1, 1]) P.push(lock([[sx * 0.55, 0.05, -0.35], [sx * 0.72, -0.25, -0.42], [sx * 0.7, -0.62, -0.38]], 0.2, 0.5));
  } else if (style === "underBeanie") {
    P.push(...fringe(8, { seed: s, part: 0.1, len: 0.34, w: 0.24, rootY: -0.04 })); P.push(...fall(8, -1.6, 1.6, 0.6, { seed: s + 1, r: 0.64, w: 0.24 }));
  } else if (style === "long" || style === "bob") {
    const drop = style === "long" ? 2.1 : 0.95;
    P.push(mass(0.8, 0.47, 0.82, -0.06));
    P.push(...fringe(10, { seed: s, part: 0.05, w: 0.21 }));
    P.push(...fall(13, -2.0, 2.0, drop, { seed: s + 1, out: 0.16, w: 0.3 }));
    for (const sx of [-1, 1]) P.push(lock([[sx * 0.5, 0.08, -0.45], [sx * 0.74, -0.3, -0.5], [sx * 0.78, -drop * 0.7, -0.4], [sx * 0.7, -drop * 0.85, -0.42]], 0.24, 0.5));
  } else if (style === "twintails") {
    P.push(mass(0.8, 0.47, 0.82, -0.06));  // no low tufts: they lie on the mass and z-fight (a checker on the crown)
    P.push(...fringe(10, { seed: s, part: -0.04, w: 0.21 }));
    P.push(...fall(9, -1.5, 1.5, 0.55, { seed: s + 1, w: 0.26 }));
    for (const sx of [-1, 1]) {
      P.push(lock([[sx * 0.5, 0.05, -0.45], [sx * 0.72, -0.3, -0.52], [sx * 0.72, -0.6, -0.44]], 0.18, 0.5));
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2, dx = Math.cos(a) * 0.12, dz = Math.sin(a) * 0.12;
        P.push(lock([[sx * 0.78, -0.12, 0.25], [sx * (1.05 + dx), -0.22, 0.32 + dz], [sx * (1.2 + dx * 1.4), -0.75, 0.3 + dz], [sx * (1.08 + dx), -1.3, 0.22 + dz]], 0.24, 0.8)); }
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.06, 8, 18), new THREE.MeshStandardMaterial({ color: o.tie ?? "#ffd84a", roughness: 0.5 }));
      tie.position.set(sx * 0.92, -0.17, 0.28); tie.rotation.y = Math.PI / 2; extra.push(outlined(tie, 0.015));
    }
  } else if (style === "curly") {
    const r = rng(s); const g = new THREE.Group();
    P.push(mass(0.86, 0.6, 0.88, 0.02));
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, b = r() * 1.3, R = 0.82; const q = new THREE.SphereGeometry(0.22 + r() * 0.08, 12, 9); q.translate(Math.sin(a) * Math.sin(b) * R, 0.02 + Math.cos(b) * 0.55 - 0.1, Math.cos(a) * Math.sin(b) * R * (Math.cos(a) < -0.3 && b > 0.9 ? 0.2 : 1)); q.setAttribute("strand", new THREE.BufferAttribute(new Float32Array(q.attributes.position.count).fill(0.5 + r() * 0.3), 1)); P.push(q); }
    void g;
  }
  const mesh = finish(P, colour, { tip: o.tip });
  if (!extra.length) return mesh;
  const grp = new THREE.Group(); grp.add(mesh, ...extra); return grp;
}
