// The ice cream truck cast: IceCast (full bodies, frame n = expression n) and IceFaces (the leads' faces up close).
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { applyLook, createLighting, TIMES, applyCamera, V } from "../kit";
import { act, place } from "../direction/performance";
import { refineView } from "../cast/characters";
import { buildIceCast, EXPRESSIONS } from "../cast/iceCast";
import * as C from "../cast/clips";
const STYLES = ["classic", "glossy", "anime"] as const;

const label: React.CSSProperties = { position: "absolute", color: "#fff", font: "800 44px sans-serif", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" };
function Canvas({ children }: { children: React.ReactNode }) {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{ antialias: true, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 4, 20] }}>{children}</ThreeCanvas>;
}
function useStage() {
  const { gl, scene } = useThree() as any;
  return useMemo(() => {
    applyLook(gl); scene.background = new THREE.Color("#7fb4ea");
    const lighting = createLighting({ shadowSize: 24 }); scene.add(lighting.root); lighting.update({ time: TIMES.day });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: "#6f8a4f", roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    return lighting;
  }, [gl, scene]);
}

function LineupScene() {
  const frame = useCurrentFrame(), { camera } = useThree();
  useStage();
  const cast = useMemo(() => buildIceCast(), []);
  const face = EXPRESSIONS[frame % EXPRESSIONS.length];
  const row = [cast.it, cast.kids[0], cast.sam, cast.leo, cast.mia, cast.kids[1], cast.kids[2]];
  row.forEach((q, i) => { place(q, (i - 3) * 3.3, i === 0 ? -2.5 : 0, 0); act(q, [{ clip: C.stand }], 0.5, q === cast.it ? "neutral" : face); });
  applyCamera(camera as THREE.PerspectiveCamera, { pos: V(0, 7.5, 31), target: V(0, 5.2, 0), fov: 40, shake: 0 }, frame);
  for (const a of row) refineView(a, camera, frame);
  return <>{row.map((q, i) => <primitive key={i} object={q.rig.object} />)}</>;
}
export const IceCast: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill>
    <Canvas><LineupScene /></Canvas>
    <div style={{ ...label, top: 60, left: 60 }}>{EXPRESSIONS[frame % EXPRESSIONS.length]}</div>
    <div style={{ ...label, bottom: 50, left: 0, right: 0, display: "flex", justifyContent: "space-around", fontSize: 34 }}>{["It", "kid", "Sam", "Leo", "Mia", "kid", "kid"].map((n, i) => <span key={i}>{n}</span>)}</div>
  </AbsoluteFill>;
};

function FacesScene() {
  const frame = useCurrentFrame(), { camera } = useThree();
  useStage();
  const style = STYLES[Math.floor(frame / 8) % 3];
  const cast = useMemo(() => buildIceCast(style), [style]);
  const leads = [cast.sam, cast.leo, cast.mia];
  leads.forEach((q, i) => { place(q, (i - 1) * 2.6, 0, 0); act(q, [{ clip: C.stand }], 0.5, EXPRESSIONS[frame % EXPRESSIONS.length]); });
  applyCamera(camera as THREE.PerspectiveCamera, { pos: V(0, 4.1, 9.5), target: V(0, 3.9, 0), fov: 30, shake: 0 }, frame);
  for (const a of leads) refineView(a, camera, frame);
  return <>{leads.map((q, i) => <primitive key={i} object={q.rig.object} />)}</>;
}
export const IceFaces: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill>
    <Canvas><FacesScene /></Canvas>
    <div style={{ ...label, top: 30, left: 40 }}>{STYLES[Math.floor(frame / 8) % 3]} · {EXPRESSIONS[frame % EXPRESSIONS.length]}</div>
  </AbsoluteFill>;
};
