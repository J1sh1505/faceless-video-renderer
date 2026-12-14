// "Awakening Ceremony": a bright, golden coming-of-age hall for rank / leveling-system stories (three.js).
// Everything is posed from (shot, t) so any frame renders the same every time.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Expr, Figure, HairStyle, Pose, toon } from "./Figure";
import { DS } from "../../design";
import { cameraFor, ShotState } from "./shots";

type Mood = { sky: [string, string]; amb: string; ambI: number; sun: string; sunI: number; fog: string; hemiSky: string; hemiGround: string };
const MOODS: Record<string, Mood> = {
  gold: { sky: ["#7fc4ff", "#ffe2b0"], amb: "#fff3dc", ambI: 1.0, sun: "#ffd9a0", sunI: 2.4, fog: "#ffe7bd", hemiSky: "#cfe8ff", hemiGround: "#ffe2b8" },
  red: { sky: ["#1b0610", "#8a1c2c"], amb: "#ffb3b3", ambI: 0.75, sun: "#ff5a55", sunI: 1.8, fog: "#5a1020", hemiSky: "#ff8080", hemiGround: "#400810" },
  dark: { sky: ["#0a0716", "#3a1d4d"], amb: "#b9a6e8", ambI: 0.7, sun: "#9a7aff", sunI: 1.4, fog: "#2a1a40", hemiSky: "#8d7ae0", hemiGround: "#1a1030" },
  dusk: { sky: ["#3a3a8a", "#f08a6a"], amb: "#ffd0c0", ambI: 0.85, sun: "#ff9a70", sunI: 2.0, fog: "#d98a78", hemiSky: "#a8b0ff", hemiGround: "#ffc9a0" },
};
const Billboard: React.FC<{ text: string; color: string }> = ({ text, color }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 384;
    const g = c.getContext("2d")!;
    g.fillStyle = "#12142a"; g.fillRect(0, 0, 1024, 384);
    g.strokeStyle = color; g.lineWidth = 14; g.strokeRect(14, 14, 996, 356);
    g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
    const lines = text.split("|"); const size = lines.length > 1 ? 130 : 190;
    g.font = `900 ${size}px Fredoka, Anton, sans-serif`;
    lines.forEach((t, i) => g.fillText(t, 512, 192 + (i - (lines.length - 1) / 2) * (size * 1.05)));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [text, color]);
  return (
    <group position={[0, 9.5, -8]}>
      <mesh><boxGeometry args={[13.2, 5.1, 0.4]} /><meshToonMaterial color="#2a2d4a" /></mesh>
      <mesh position={[0, 0, 0.22]}><planeGeometry args={[12.8, 4.8]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {[-5, 5].map((x) => <mesh key={x} position={[x, -5.2, 0]}><boxGeometry args={[0.5, 5.4, 0.5]} /><meshToonMaterial color="#2a2d4a" /></mesh>)}
    </group>
  );
};
const skyCache = new Map<string, THREE.Texture>();
function skyTex(a: string, b: string) {
  const k = a + b;
  if (!skyCache.has(k)) {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, a); gr.addColorStop(1, b);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; skyCache.set(k, t);
  }
  return skyCache.get(k)!;
}

const RANK_COLORS: Record<string, string> = { S: "#ffd54a", A: "#4ade80", B: "#5aa8ff", C: "#c08cff", F: "#9aa0ac", Z: "#ff3b5c" };

type Actor = { body: string; trim: string; skin: string; hair: string; hairStyle: HairStyle; pants: string; name: string };
const ACTORS: Record<string, Actor> = {
  hero: { name: "Ren", body: "#233a7a", trim: "#7fe6ff", skin: "#e8bf9a", hair: "#1a1a24", hairStyle: "spiky", pants: "#242838" },
  kai: { name: "Kai", body: "#d6641c", trim: "#ffd54a", skin: "#c78a5e", hair: "#4a2c18", hairStyle: "short", pants: "#3a2a22" },
  mia: { name: "Mia", body: "#b0306e", trim: "#ffd0e8", skin: "#f1d2b6", hair: "#5a1f2a", hairStyle: "long", pants: "#2c2036" },
  dax: { name: "Dax", body: "#2f7a52", trim: "#d8ffd0", skin: "#8d5a3b", hair: "#101010", hairStyle: "cap", pants: "#1f2b25" },
};

const SKINS = ["#e9c3a0", "#c68e62", "#8d5a3b", "#f1d2b6", "#a86f4c", "#5e3b28"];
const HAIRS = ["#1b1b22", "#4a2f1c", "#b88a4a", "#2a2a2a", "#7a1f1f", "#d9d2c5", "#2b3a8a"];
const COATS = ["#d94f5c", "#3b6fd9", "#e9a93a", "#47b27a", "#8a5bd0", "#f08a3c", "#2fb5b5", "#e8e1d0", "#c43f8a"];

// ---- stands: tiers of seats with spectators
const TIERS = [0, 1, 2, 3];
const SPECS = TIERS.flatMap((ti) => {
  const r = 12.5 + ti * 2.3, n = 22 + ti * 4;
  return Array.from({ length: n }, (_, i) => {
    const a = THREE.MathUtils.degToRad(-118 + (236 * (i + 0.5)) / n);
    const x = Math.sin(a) * r, z = -Math.cos(a) * r - 1.5, y = 0.9 + ti * 0.95;
    const h = (ti * 31 + i * 17) % 97;
    return { x, y, z, rot: Math.atan2(-x, -(z + 1.5)), coat: COATS[h % COATS.length], skin: SKINS[(h * 7) % SKINS.length], hair: HAIRS[(h * 3) % HAIRS.length], seed: h, tall: 0.9 + (h % 5) * 0.04 };
  });
});

const Spectator: React.FC<{ s: (typeof SPECS)[number]; t: number; mood: string; glow: boolean }> = ({ s, t, mood, glow }) => {
  const ph = s.seed * 0.9;
  const cheer = mood === "cheer", laugh = mood === "laugh", gasp = mood === "gasp", stand = mood === "stand";
  const bob = cheer ? Math.max(0, Math.sin(t * 9 + ph)) * 0.28 : laugh ? Math.abs(Math.sin(t * 13 + ph)) * 0.1 : stand ? Math.max(0, Math.sin(t * 5 + ph)) * 0.05 : Math.sin(t * 2 + ph) * 0.02;
  const arm = cheer ? -2.7 + Math.sin(t * 12 + ph) * 0.3 : stand ? -1.0 : gasp ? -2.2 : laugh ? -1.0 : 0.1;
  const spread = cheer ? 0.3 : gasp ? 0.2 : stand ? Math.abs(Math.sin(t * 10 + ph)) * 0.6 : 0;
  const body = toon(s.coat), skin = toon(s.skin), hair = toon(s.hair);
  const eye = glow ? toon("#ff2a3c", 1.6) : toon("#15151d");
  return (
    <group position={[s.x, s.y + bob + (stand ? 0.35 : 0), s.z]} rotation={[0, s.rot, 0]} scale={s.tall}>
      <mesh material={body} position={[0, 0.55, 0]}><boxGeometry args={[0.8, 1.0, 0.46]} /></mesh>
      <mesh material={skin} position={[0, 1.38, 0]}><boxGeometry args={[0.7, 0.66, 0.62]} /></mesh>
      <mesh material={hair} position={[0, 1.76, -0.02]}><boxGeometry args={[0.76, 0.16, 0.68]} /></mesh>
      <mesh material={eye} position={[-0.16, 1.42, 0.32]}><boxGeometry args={[0.1, glow ? 0.1 : 0.13, 0.02]} /></mesh>
      <mesh material={eye} position={[0.16, 1.42, 0.32]}><boxGeometry args={[0.1, glow ? 0.1 : 0.13, 0.02]} /></mesh>
      {(laugh || cheer) && <mesh material={toon("#3a1018")} position={[0, 1.2, 0.32]}><boxGeometry args={[0.22, 0.1, 0.02]} /></mesh>}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 0.52, 0.95, 0]} rotation={[arm, 0, -sx * (0.1 + spread)]}>
          <mesh material={body} position={[0, -0.4, 0]}><boxGeometry args={[0.24, 0.8, 0.28]} /></mesh>
        </group>
      ))}
    </group>
  );
};

const GOLD = "#e8b84a";
// Procedural textures (no image files): marble with veins and stone blocks, drawn once to a canvas.
let _marble: THREE.Texture | null = null, _stone: THREE.Texture | null = null;
function noiseCanvas(size: number, base: string, vein: string, veins: number, blocks: number) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!;
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,100,70,${0.025 + rnd() * 0.04})`; g.beginPath(); g.arc(rnd() * size, rnd() * size, 4 + rnd() * 22, 0, 7); g.fill(); }
  g.strokeStyle = vein; for (let i = 0; i < veins; i++) { g.lineWidth = 0.6 + rnd() * 1.6; g.globalAlpha = 0.18 + rnd() * 0.25; g.beginPath(); let x = rnd() * size, y = rnd() * size; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - 0.35) * 90; y += (rnd() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
  if (blocks) { g.strokeStyle = "rgba(90,70,40,0.55)"; g.lineWidth = 3; const n = size / blocks; for (let i = 0; i <= blocks; i++) { g.beginPath(); g.moveTo(i * n, 0); g.lineTo(i * n, size); g.moveTo(0, i * n); g.lineTo(size, i * n); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const marbleTex = () => (_marble ||= (() => { const t = noiseCanvas(512, "#f6efdf", "#b9a77f", 38, 4); t.repeat.set(10, 10); return t; })());
const stoneTex = () => (_stone ||= (() => { const t = noiseCanvas(256, "#efe5cf", "#a89a76", 10, 0); t.repeat.set(1, 4); return t; })());
const MARBLE = "#f3ecdc";

export const RankWorld: React.FC<{ st: ShotState; accent: string; accent2: string; danger: string }> = ({ st, danger, accent }) => {
  const { camera, scene } = useThree();
  const { shot, t, abs, p } = st;
  const mood = MOODS[p.mood || "gold"];
  useMemo(() => { scene.fog = new THREE.Fog(mood.fog, 34, 90); }, [scene]); // eslint-disable-line
  scene.background = skyTex(mood.sky[0], mood.sky[1]);
  (scene.fog as THREE.Fog).color.set(mood.fog);

  // every mesh casts and receives soft shadows
  scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const cam = cameraFor(st);
  const pc = camera as THREE.PerspectiveCamera;
  const dr = DS.drift, ph = st.abs * dr.speed;
  const dx = Math.sin(ph * 1.7) * dr.pos, dy = Math.sin(ph * 1.3 + 1) * dr.pos * 0.6, dz = Math.sin(ph * 0.9 + 2) * dr.pos;
  pc.position.set(cam.pos[0] + dx, cam.pos[1] + dy, cam.pos[2] + dz);
  pc.fov = cam.fov; pc.near = 0.05; pc.far = 300;
  pc.updateProjectionMatrix();
  pc.lookAt(new THREE.Vector3(cam.look[0] + Math.sin(ph * 1.1) * dr.look, cam.look[1] + Math.sin(ph * 1.5 + 3) * dr.look, cam.look[2]));
  if (cam.roll) pc.rotateZ(cam.roll);

  const letter: string | undefined = p.letter;
  const rankColor = new THREE.Color(letter ? RANK_COLORS[letter] ?? accent : p.crystal && p.crystal !== "black" ? p.crystal : accent);
  const isBlack = p.crystal === "black";
  const flare = p.flare ?? (p.beam ? 1.6 : 0.6);
  const shake = p.shake ? Math.sin(abs * 60) * 0.05 : 0;
  const crowdMood: string = p.crowd || "still";
  const evilGlow = !!p.crowdEvil;

  const who: string | undefined = p.who;
  const queue: string[] = p.queue || [];
  const chosen: number = p.chosen || 0;
  const chosenEvil = !!p.chosenEvil;
  const actorPose: Pose = p.pose || (who && (shot === "hands" || shot === "face" || shot === "face_side") ? "reach" : "idle");
  const eyeGlow = p.glow ? Math.min(1, 0.4 + t * 2) : 0;
  const expr: Expr | undefined = p.expr;

  return (
    <>
      <ambientLight color={mood.amb} intensity={mood.ambI} />
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, 1.1]} />
      <directionalLight position={[-14, 24, 16]} color={mood.sun} intensity={mood.sunI} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.04}
        shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-near={1} shadow-camera-far={70} />
      <pointLight position={[0, 4.4, 0]} color={isBlack ? "#7a4dff" : rankColor} intensity={30 * flare} distance={26} decay={1.4} />

      {/* floor: marble with a gold sun inlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[60, 72]} /><meshToonMaterial color="#ffffff" map={marbleTex()} /></mesh>
      {[4.5, 7.5, 10.5].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.2]}><ringGeometry args={[r, r + (i === 1 ? 0.3 : 0.14), 96]} /><meshBasicMaterial color={GOLD} /></mesh>
      ))}
      {/* red carpet from the queue to the dais */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9]}><planeGeometry args={[3.2, 18]} /><meshToonMaterial color="#b8283c" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.7, 0.04, 9]}><planeGeometry args={[0.18, 18]} /><meshBasicMaterial color={GOLD} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.7, 0.04, 9]}><planeGeometry args={[0.18, 18]} /><meshBasicMaterial color={GOLD} /></mesh>

      {/* dais with steps */}
      {[[4.6, 0.35], [3.8, 0.7], [3.0, 1.0]].map(([r, h], i) => (
        <mesh key={i} position={[0, h / 2, -1.2]}><cylinderGeometry args={[r, r + 0.2, h, 8]} /><meshToonMaterial color={i === 2 ? "#fff6e4" : MARBLE} /></mesh>
      ))}
      <mesh position={[0, 1.02, -1.2]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.7, 1.9, 8]} /><meshBasicMaterial color={GOLD} /></mesh>
      <mesh position={[0, 1.6, -1.2]}><cylinderGeometry args={[0.55, 0.75, 1.2, 8]} /><meshToonMaterial color="#e5d6b0" /></mesh>

      {/* the crystal */}
      <group position={[shake, 3.9 + Math.sin(abs * 1.4) * 0.1, -1.2]} rotation={[0, abs * 0.7, 0]}>
        <mesh scale={[1, 1.6, 1]}>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial color={isBlack ? "#15101f" : rankColor.clone().multiplyScalar(0.7)} emissive={isBlack ? "#5b2bd9" : rankColor} emissiveIntensity={isBlack ? 0.6 : 0.5 + flare * 0.35}
            transparent opacity={0.9} flatShading metalness={0.15} roughness={0.2} />
        </mesh>
        <mesh scale={[1.3, 2.05, 1.3]}><octahedronGeometry args={[1.05, 0]} /><meshBasicMaterial color={isBlack ? "#8a5bff" : rankColor} wireframe transparent opacity={0.4} /></mesh>
      </group>
      <mesh position={[0, 3.9, -1.2]} rotation={[Math.PI / 2 + 0.35, abs * 0.4, 0]}><torusGeometry args={[2.2, 0.04, 8, 80]} /><meshBasicMaterial color={isBlack ? "#8a5bff" : rankColor} /></mesh>

      {/* beam of light when a rank lands */}
      {p.beam && (
        <mesh position={[0, 11, 1.0]}>
          <cylinderGeometry args={[0.9, 1.5, 20, 24, 1, true]} />
          <meshBasicMaterial color={rankColor} transparent opacity={0.16 * Math.min(1, t * 4)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* sun shafts */}
      {[-9, -3, 4, 10].map((x, i) => (
        <mesh key={i} position={[x * 0.9, 12, -8 + i * 1.5]} rotation={[0.18, 0, x * 0.012]}>
          <cylinderGeometry args={[0.6, 3.2, 26, 12, 1, true]} />
          <meshBasicMaterial color={mood.sun} transparent opacity={p.mood && p.mood !== "gold" ? 0.05 : 0.11} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* dressing: stone urns with flowers and lantern strings around the dais */}
      {[[-6.5, 3.5], [6.5, 3.5], [-8.5, -3], [8.5, -3], [-5, -6], [5, -6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.55, 0.38, 1.1, 14]} /><meshToonMaterial color="#d9c8a4" map={stoneTex()} /></mesh>
          <mesh position={[0, 1.15, 0]}><sphereGeometry args={[0.55, 14, 10]} /><meshToonMaterial color={["#e8456b", "#ffb43a", "#7ad06a"][i % 3]} /></mesh>
        </group>
      ))}
      {Array.from({ length: 14 }, (_, i) => {
        const x = -12 + i * 1.85, y = 10.5 - Math.sin((i / 13) * Math.PI) * 1.4;
        return <mesh key={i} position={[x, y, -3]}><sphereGeometry args={[0.22, 10, 8]} /><meshBasicMaterial color={["#ffd66b", "#ff9b6b", "#fff1c1"][i % 3]} /></mesh>;
      })}

      {/* in-world billboard: big flat high-contrast text */}
      {p.board && <Billboard text={String(p.board)} color={p.boardColor || "#ffe23a"} />}

      {/* pillars + banners */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = THREE.MathUtils.degToRad(-120 + i * 30);
        const x = Math.sin(a) * 11.2, z = -Math.cos(a) * 11.2 - 1.5;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 8, 0]}><boxGeometry args={[1.3, 16, 1.3]} /><meshToonMaterial color="#ffffff" map={stoneTex()} /></mesh>
            <mesh position={[0, 16.2, 0]}><boxGeometry args={[1.8, 0.5, 1.8]} /><meshToonMaterial color={GOLD} /></mesh>
            <group rotation={[0, Math.atan2(-x, -(z + 1.5)), 0]}>
              <mesh position={[0, 11.5, 0.75]}><planeGeometry args={[1.9, 8]} /><meshToonMaterial color={i % 2 ? "#233a9a" : "#a8223a"} side={THREE.DoubleSide} /></mesh>
              <mesh position={[0, 11.5, 0.77]}><planeGeometry args={[0.5, 6.4]} /><meshBasicMaterial color={GOLD} /></mesh>
              <mesh position={[0, 8.9, 0.78]} rotation={[0, 0, Math.PI / 4]}><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial color={GOLD} /></mesh>
            </group>
          </group>
        );
      })}

      {/* stands: stepped marble tiers + crowd */}
      {TIERS.map((ti) => (
        <mesh key={ti} position={[0, 0, -1.5]} geometry={tierGeo(12.0 + ti * 2.3, 14.3 + ti * 2.3, 0.9 + ti * 0.95)}><meshToonMaterial color={ti % 2 ? "#e7dcc3" : MARBLE} /></mesh>
      ))}
      {SPECS.map((s, i) => <Spectator key={i} s={s} t={t} mood={crowdMood} glow={evilGlow} />)}

      {/* floating lanterns / confetti */}
      {Array.from({ length: 46 }, (_, i) => {
        const a = i * 2.399, r = 3 + ((i * 7919) % 100) / 100 * 13;
        const fall = !!p.confetti;
        const y = fall ? 14 - ((abs * (2 + (i % 5) * 0.5) + i * 1.3) % 14) : 1 + ((abs * (0.5 + (i % 4) * 0.2) + i * 0.9) % 12);
        const col = fall ? COATS[i % COATS.length] : "#ffd98a";
        return (
          <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r - 4]} rotation={[abs * 2 + i, abs * 1.3, 0]}>
            <boxGeometry args={fall ? [0.22, 0.04, 0.14] : [0.12, 0.12, 0.12]} />
            <meshBasicMaterial color={col} />
          </mesh>
        );
      })}

      {/* examiner */}
      {(p.examiner || shot === "examiner" || shot === "wide_crane" || shot === "wide_low") && (
        <Figure position={[3.4, 1.0, -0.6]} rotationY={shot === "examiner" ? 0.35 : -0.2} scale={1.25} body="#f6f0e4" trim="#e8b84a" pants="#e6dcc4" skin="#d9a982" hair="#d9d2c5" hairStyle="bald" pose={shot === "examiner" ? "arms" : "idle"} expr="smile" robe hat="#e8b84a" t={t} seed={5} />
      )}

      {/* queue of waiting kids along the carpet */}
      {queue.map((id, i) => {
        const a = ACTORS[id];
        const z = 5.2 + i * 1.9 - (p.advance ? Math.min(t, 1) * 1.9 : 0);
        return <Figure key={id} position={[0, 0, z]} rotationY={Math.PI} scale={1.2} {...a} pose={p.advance ? "walk" : "idle"} expr={id === "hero" ? "worried" : "smile"} t={t} seed={a.name.length * 3} />;
      })}

      {/* the one at the crystal */}
      {who && (
        <Figure position={[0, 1.0, 1.0]} rotationY={Math.PI} scale={1.25} {...ACTORS[who]} pose={actorPose} expr={expr ?? (p.glow ? "evil" : undefined)} eyeGlow={eyeGlow} eyeColor={danger} t={t} seed={ACTORS[who].name.length} />
      )}

      {/* the ascended: S ranks standing together at stage left */}
      {Array.from({ length: chosen }, (_, i) => {
        const id = ["kai", "mia", "dax"][i];
        return <Figure key={id} position={[-6.2 + i * 0.4, 0, 2.2 + i * 2.0]} rotationY={0.7} scale={1.25} {...ACTORS[id]} pose="idle" expr={chosenEvil ? "evil" : "grin"} eyeGlow={chosenEvil ? 1 : 0} eyeColor={danger} t={t} seed={i + 11} />;
      })}
    </>
  );
};

const tierCache = new Map<string, THREE.BufferGeometry>();
function tierGeo(rIn: number, rOut: number, h: number) {
  const k = `${rIn}|${rOut}|${h}`;
  if (!tierCache.has(k)) {
    const a0 = THREE.MathUtils.degToRad(90 - 122), a1 = THREE.MathUtils.degToRad(90 + 122);
    const s = new THREE.Shape();
    s.absarc(0, 0, rOut, a0, a1, false);
    s.absarc(0, 0, rIn, a1, a0, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 });
    g.rotateX(-Math.PI / 2);
    tierCache.set(k, g);
  }
  return tierCache.get(k)!;
}
