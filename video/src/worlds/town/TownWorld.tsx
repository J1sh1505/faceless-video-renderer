// "In this town" street world: a bright, bevelled-block town with a school at the end of the road.
// A hidden twist lives under the road (p.cat 1..3). All original assets, drawn in code.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Figure, rbox, Block } from "../rank/Figure";
import { ShotState } from "../rank/shots";
import { townCamera } from "./shots";
import { DS } from "../../design";

const solid = (color: string, rough = 0.8) => <meshStandardMaterial color={color} roughness={rough} />;
const PASTELS = ["#ffb3b3", "#ffd9a0", "#fff0a0", "#b8e6b0", "#a8d8f0", "#d4b8f0", "#ffc4e0"];
const SKINS = ["#e9c3a0", "#c68e62", "#8d5a3b", "#f1d2b6", "#a86f4c"];
const HAIRS = ["#1b1b22", "#4a2f1c", "#b88a4a", "#7a1f1f", "#2b3a8a"];
const COATS = ["#e8456b", "#3b8fe8", "#ffb43a", "#47b27a", "#8a5bd0", "#f08a3c"];

function skyTex() {
  const c = document.createElement("canvas"); c.width = 4; c.height = 256;
  const g = c.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#5fb4ff"); gr.addColorStop(0.7, "#bfe4ff"); gr.addColorStop(1, "#fff1d6");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function signTex(text: string) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const g = c.getContext("2d")!; g.fillStyle = "#ffe23a"; g.fillRect(0, 0, 512, 160);
  g.fillStyle = "#1b2a5a"; g.font = "900 110px Fredoka, Anton, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 86);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const House: React.FC<{ x: number; z: number; c: string; s?: number; side: number }> = ({ x, z, c, s = 1, side }) => (
  <group position={[x, 0, z]} scale={s} rotation={[0, side * 0.2, 0]}>
    <mesh position={[0, 2, 0]} geometry={rbox(6, 4, 6, 0.25)}>{solid(c)}</mesh>
    <mesh position={[0, 4.7, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[5, 2.6, 4]} />{solid("#c8553d")}</mesh>
    <mesh position={[-side * 3.01, 2.4, 0.2]} geometry={rbox(0.12, 1.6, 1.4, 0.05)}>{solid("#bfe9ff", 0.2)}</mesh>
    <mesh position={[-side * 3.01, 1.2, 2.0]} geometry={rbox(0.12, 2.2, 1.2, 0.05)}>{solid("#8a5a3b")}</mesh>
  </group>
);
const Tree: React.FC<{ x: number; z: number; s?: number }> = ({ x, z, s = 1 }) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.28, 0.36, 1.8, 8]} />{solid("#7a5230")}</mesh>
    <mesh position={[0, 2.8, 0]}><icosahedronGeometry args={[1.6, 1]} />{solid("#4fbf5a")}</mesh>
    <mesh position={[0.5, 3.8, 0.2]}><icosahedronGeometry args={[1.1, 1]} />{solid("#62d06b")}</mesh>
  </group>
);
const Cloud: React.FC<{ x: number; y: number; z: number; s: number }> = ({ x, y, z, s }) => (
  <group position={[x, y, z]} scale={s}>
    {[[0, 0, 0, 2], [2, -0.3, 0, 1.5], [-2, -0.2, 0, 1.6], [0.8, 0.8, 0, 1.4]].map(([a, b, c, r], i) => (
      <mesh key={i} position={[a, b, c]}><icosahedronGeometry args={[r, 1]} /><meshBasicMaterial color="#ffffff" /></mesh>
    ))}
  </group>
);

export const TownWorld: React.FC<{ st: ShotState; accent: string; accent2: string; danger: string }> = ({ st }) => {
  const { camera, scene } = useThree();
  const { shot, t, abs, p } = st;
  const bg = useMemo(() => skyTex(), []);
  scene.background = bg;
  useMemo(() => { scene.fog = new THREE.Fog("#e8f4ff", 60, 140); }, [scene]); // eslint-disable-line
  const sign = useMemo(() => signTex("SCHOOL"), []);

  const cam = townCamera(st);
  const dr = DS.drift, ph = abs * dr.speed;
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(cam.pos[0] + Math.sin(ph * 1.7) * dr.pos, cam.pos[1] + Math.sin(ph * 1.3 + 1) * dr.pos * 0.6, cam.pos[2] + Math.sin(ph * 0.9 + 2) * dr.pos);
  pc.fov = cam.fov; pc.near = 0.05; pc.far = 300; pc.updateProjectionMatrix();
  pc.lookAt(new THREE.Vector3(cam.look[0] + Math.sin(ph * 1.1) * dr.look, cam.look[1] + Math.sin(ph * 1.5 + 3) * dr.look, cam.look[2]));
  scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

  const catStage: number = p.cat || 0; // 1 tail twitch, 2 road turns tabby, 3 head wakes
  const crowdMode: string = p.crowd || "jump"; // jump | freeze | scream | none
  const heroMode: string = p.hero || "walk"; // walk | idle | jump | frozen
  const roadColor = catStage >= 2 ? "#e8913a" : "#6b6f7a";
  const bob = (seed: number, amp = 1.5, speed = 3.2) => Math.abs(Math.sin(abs * speed + seed)) * amp;

  const kids = useMemo(() => Array.from({ length: 16 }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (1.4 + (i % 4) * 1.1), z: 10 - Math.floor(i / 2) * 4.5 - (i % 3),
    body: COATS[i % COATS.length], skin: SKINS[i % SKINS.length], hair: HAIRS[i % HAIRS.length],
  })), []);

  return (
    <>
      <ambientLight color="#fff4e0" intensity={1.05} />
      <hemisphereLight args={["#cfe8ff", "#e9d6a8", 1.0]} />
      <directionalLight position={[-18, 30, 20]} color="#fff0cf" intensity={2.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.04}
        shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-40} shadow-camera-near={1} shadow-camera-far={110} />

      {/* ground, road, pavements */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -10]}><planeGeometry args={[200, 120]} />{solid("#8fd16a")}</mesh>
      <mesh position={[0, 0.02, -8]} geometry={rbox(6.4, 0.3, 64, 0.1)}>{solid(roadColor, catStage >= 2 ? 0.55 : 0.9)}</mesh>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[0, 0.2, 20 - i * 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.35, 1.8]} /><meshStandardMaterial color={catStage >= 2 ? "#7a3d12" : "#ffffff"} roughness={0.9} /></mesh>)}
      {[-4.2, 4.2].map((x) => <mesh key={x} position={[x, 0.1, -8]} geometry={rbox(2, 0.25, 64, 0.08)}>{solid("#e8e2d2")}</mesh>)}

      {/* houses, trees, clouds */}
      {[[-10, 16], [-10.5, 4], [-10, -8], [-10.5, -20], [10, 14], [10.5, 2], [10, -10], [10.5, -22]].map(([x, z], i) => (
        <House key={i} x={x} z={z} c={PASTELS[i % PASTELS.length]} side={x < 0 ? -1 : 1} s={1 + (i % 3) * 0.12} />
      ))}
      {[[-7, 20], [7, 9], [-7, -3], [7, -16], [-7, -14], [-14, 10], [14, -2]].map(([x, z], i) => <Tree key={i} x={x} z={z} s={0.9 + (i % 3) * 0.2} />)}
      {[[-20, 24, -40, 2.4], [18, 28, -50, 3], [-5, 30, -60, 3.4], [24, 22, 0, 2]].map(([x, y, z, s], i) => <Cloud key={i} x={x} y={y} z={z} s={s} />)}

      {/* school */}
      <group position={[0, 0, -36]}>
        <mesh position={[0, 4, 0]} geometry={rbox(22, 8, 7, 0.4)}>{solid("#d96c4a")}</mesh>
        <mesh position={[0, 9.2, 0]} geometry={rbox(23, 2, 8, 0.4)}>{solid("#7a3d2b")}</mesh>
        <mesh position={[0, 11.4, 1]} geometry={rbox(7, 3.6, 3, 0.3)}>{solid("#e8b84a")}</mesh>
        <mesh position={[0, 5.6, 3.7]}><planeGeometry args={[8, 2.5]} /><meshBasicMaterial map={sign} /></mesh>
        <mesh position={[0, 1.9, 3.6]} geometry={rbox(3, 3.8, 0.4, 0.1)}>{solid("#5a3a24")}</mesh>
        {[-8, -5, 5, 8].map((x) => <mesh key={x} position={[x, 5, 3.55]} geometry={rbox(2, 2.2, 0.3, 0.1)}>{solid("#bfe9ff", 0.2)}</mesh>)}
      </group>

      {/* the cat under the road: tail twitch, tabby road, head that wakes */}
      {catStage >= 1 && (
        <mesh position={[3.9, 0.6 + (catStage === 1 ? 0.5 + Math.sin(abs * 9) * 0.35 : 1.0), 4]} rotation={[0, 0, Math.sin(abs * 7) * 0.2]} geometry={rbox(1.4, 3.2, 1.2, 0.5)}>{solid("#e8913a")}</mesh>
      )}
      {catStage >= 3 && (
        <group position={[0, 4.2, -13]}>
          <mesh geometry={rbox(8, 6.4, 5, 1.2)}>{solid("#e8913a")}</mesh>
          {[-3, 3].map((x) => <mesh key={x} position={[x, 3.7, 0]} rotation={[0, 0, x < 0 ? 0.3 : -0.3]}><coneGeometry args={[1.3, 2.2, 4]} />{solid("#e8913a")}</mesh>)}
          {[-1.9, 1.9].map((x) => (
            <group key={x} position={[x, 0.7, 2.55]}>
              <mesh><sphereGeometry args={[1.05, 20, 14]} /><meshBasicMaterial color="#d8ff7a" /></mesh>
              <mesh position={[0, 0, 0.8]} scale={[0.35, 1, 0.5]}><sphereGeometry args={[0.8, 12, 10]} /><meshBasicMaterial color="#10131f" /></mesh>
            </group>
          ))}
          <mesh position={[0, -1.1, 2.55]} scale={[1, 0.5, 0.4]}><sphereGeometry args={[0.7, 12, 10]} /><meshBasicMaterial color="#f2a4b4" /></mesh>
        </group>
      )}

      {/* the new kid, Milo */}
      <Figure
        position={[0, 0.2 + (heroMode === "jump" ? bob(1.3, 1.8) : 0), p.heroZ ?? 6]} rotationY={Math.PI} scale={1.3}
        body="#3b8fe8" trim="#ffd54a" skin="#e8bf9a" hair="#4a2c18" hairStyle="short" pants="#2a3350"
        pose={heroMode === "walk" ? "walk" : heroMode === "jump" ? "cheer" : "idle"}
        expr={p.expr ?? "worried"} t={t} seed={4}
      />

      {/* everyone else */}
      {crowdMode !== "none" && kids.map((k, i) => {
        const y = crowdMode === "freeze" ? 1.7 : crowdMode === "scream" ? bob(i, 2.6, 5) : bob(i * 0.9, 1.5 + (i % 3) * 0.2);
        return (
          <Figure key={i} position={[k.x, 0.2 + y, k.z]} rotationY={crowdMode === "freeze" || crowdMode === "scream" ? 0 : Math.PI} scale={1.15}
            body={k.body} trim="#ffffff" skin={k.skin} hair={k.hair} hairStyle={(["short", "spiky", "long", "cap"] as const)[i % 4]} pants="#2a3350"
            pose="cheer" expr={crowdMode === "freeze" ? "shocked" : crowdMode === "scream" ? "shocked" : "grin"} t={t} seed={i + 2} />
        );
      })}
    </>
  );
};
