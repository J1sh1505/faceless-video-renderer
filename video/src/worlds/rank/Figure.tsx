// Original blocky character: toon shading, ink outlines, a neck, and a drawn face with expressions.
// Technique (toon ramp + inverted-hull outlines + canvas faces) follows the town-rule-reels skill.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Pose = "idle" | "walk" | "cheer" | "laugh" | "reach" | "sit" | "slump" | "grin" | "stand" | "point" | "arms";
export type Expr = "neutral" | "smile" | "grin" | "laugh" | "shocked" | "sad" | "determined" | "smug" | "evil" | "worried";
export type HairStyle = "short" | "spiky" | "long" | "cap" | "bald";

type Props = {
  position?: [number, number, number];
  rotationY?: number;
  body: string;
  trim?: string;
  pants?: string;
  skin?: string;
  hair?: string;
  hairStyle?: HairStyle;
  pose: Pose;
  expr?: Expr;
  t: number;
  seed?: number;
  eyeGlow?: number; // 0..1 glowing eyes (colour eyeColor)
  eyeColor?: string;
  dim?: number;
  scale?: number;
  lite?: boolean; // far crowd: no outlines, no legs
  robe?: boolean; // examiner: long robe instead of legs
  hat?: string; // tall hat colour
};

export const INK = "#0b0a12";

const RAMP = (() => {
  const d = new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const rbCache = new Map<string, THREE.BufferGeometry>();
// Soft bevelled block (toy-like), cached per size.
export const rbox = (w: number, h: number, d: number, r = 0.07): THREE.BufferGeometry => {
  const k = [w, h, d, r].join("|");
  if (!rbCache.has(k)) rbCache.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) * 0.3)));
  return rbCache.get(k)!;
};
const mats = new Map<string, THREE.Material>();
export const toon = (color: string, emissive = 0): THREE.Material => {
  const k = `${color}|${emissive}`;
  if (!mats.has(k)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0 });
    if (emissive) { m.emissive = new THREE.Color(color); m.emissiveIntensity = emissive; }
    mats.set(k, m);
  }
  return mats.get(k)!;
};
export const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

/** A box with an optional ink outline (inverted hull of constant thickness). */
export const Block: React.FC<{ size: [number, number, number]; color: string | THREE.Material | THREE.Material[]; position?: [number, number, number]; ink?: number | false; rotation?: [number, number, number] }> = ({ size, color, position = [0, 0, 0], ink = 0.03, rotation }) => {
  const [w, h, d] = size;
  const mat = typeof color === "string" ? toon(color) : color;
  return (
    <group position={position} rotation={rotation}>
      <mesh material={mat as any} geometry={rbox(w, h, d)} />
    </group>
  );
};

// ------------------------------------------------------------------ faces
const P: Record<Expr, { brow: [number, number]; eye: number; mouth: string; blush?: boolean }> = {
  neutral: { brow: [0, 0], eye: 1, mouth: "line" },
  smile: { brow: [-4, 0], eye: 1, mouth: "smile" },
  grin: { brow: [-8, -2], eye: 1.05, mouth: "big" },
  laugh: { brow: [-10, -6], eye: 0, mouth: "big", blush: true },
  shocked: { brow: [-18, -18], eye: 1.3, mouth: "o" },
  sad: { brow: [-14, 10], eye: 0.95, mouth: "frown" },
  worried: { brow: [-12, 8], eye: 1.05, mouth: "wavy" },
  determined: { brow: [12, -4], eye: 0.85, mouth: "line" },
  smug: { brow: [6, -6], eye: 0.85, mouth: "smirk" },
  evil: { brow: [16, -8], eye: 1, mouth: "evil" },
};
const faceCache = new Map<string, THREE.Texture>();
function faceTex(skin: string, e: Expr, blink: boolean, glow: string | null): THREE.Texture {
  const key = `${skin}|${e}|${blink}|${glow}`;
  const hit = faceCache.get(key);
  if (hit) return hit;
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = skin; g.fillRect(0, 0, S, S);
  g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = "round"; g.lineJoin = "round";
  const p = P[e];
  const eyes: [number, number][] = [[84, 116], [172, 116]];
  eyes.forEach(([x, y]) => {
    if (glow) {
      g.fillStyle = "#000"; g.beginPath(); g.ellipse(x, y, 22, 26, 0, 0, Math.PI * 2); g.fill();
      g.shadowColor = glow; g.shadowBlur = 24; g.fillStyle = glow;
      g.beginPath(); g.ellipse(x, y, 9, 14, 0, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0; g.fillStyle = INK;
      return;
    }
    if (blink || p.eye === 0) {
      g.lineWidth = 10; g.beginPath();
      if (p.eye === 0) { g.moveTo(x - 18, y + 6); g.quadraticCurveTo(x, y - 14, x + 18, y + 6); } else { g.moveTo(x - 17, y + 2); g.quadraticCurveTo(x, y + 12, x + 17, y + 2); }
      g.stroke(); return;
    }
    g.beginPath(); g.ellipse(x, y, 15 * p.eye, 22 * p.eye, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - 5, y - 9, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
    if (e === "determined") { g.fillStyle = skin; g.fillRect(x - 24, y - 34, 48, 22); g.fillStyle = INK; }
  });
  eyes.forEach(([x], i) => {
    const s = i === 0 ? 1 : -1;
    const inner = 70 + p.brow[0], outer = 70 + p.brow[1];
    const xi = x + 20 * s, xo = x - 22 * s;
    g.beginPath(); g.moveTo(xo, outer); g.lineTo(xi, inner); g.lineTo(xi, inner + 12); g.lineTo(xo, outer + 12); g.closePath(); g.fill();
  });
  if (p.blush) { g.fillStyle = "rgba(255,90,110,0.45)"; g.beginPath(); g.ellipse(58, 160, 22, 12, 0, 0, Math.PI * 2); g.ellipse(198, 160, 22, 12, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; }
  const my = 184;
  g.lineWidth = 9;
  if (p.mouth === "line") { g.beginPath(); g.moveTo(106, my); g.lineTo(150, my); g.stroke(); }
  if (p.mouth === "smile") { g.beginPath(); g.moveTo(96, my - 6); g.quadraticCurveTo(128, my + 22, 160, my - 6); g.stroke(); }
  if (p.mouth === "smirk") { g.beginPath(); g.moveTo(100, my + 2); g.quadraticCurveTo(140, my + 10, 162, my - 12); g.stroke(); }
  if (p.mouth === "frown") { g.beginPath(); g.moveTo(100, my + 12); g.quadraticCurveTo(128, my - 10, 156, my + 12); g.stroke(); }
  if (p.mouth === "wavy") { g.beginPath(); g.moveTo(94, my); g.bezierCurveTo(108, my - 12, 116, my + 12, 128, my); g.bezierCurveTo(140, my - 12, 150, my + 12, 162, my); g.stroke(); }
  if (p.mouth === "o") { g.beginPath(); g.ellipse(128, my + 6, 16, 22, 0, 0, Math.PI * 2); g.fill(); }
  if (p.mouth === "big" || p.mouth === "evil") {
    g.beginPath(); g.moveTo(84, my - 16); g.lineTo(172, my - 16); g.quadraticCurveTo(168, my + 30, 128, my + 32); g.quadraticCurveTo(88, my + 30, 84, my - 16); g.fill();
    g.fillStyle = "#ffffff";
    if (p.mouth === "evil") { for (let i = 0; i < 6; i++) { const x = 92 + i * 13; g.beginPath(); g.moveTo(x, my - 14); g.lineTo(x + 12, my - 14); g.lineTo(x + 6, my); g.fill(); } }
    else { g.fillRect(97, my - 12, 62, 10); g.fillStyle = "#d9566b"; g.beginPath(); g.ellipse(128, my + 18, 18, 8, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = INK;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  faceCache.set(key, t);
  return t;
}

// ------------------------------------------------------------------ character
export const Figure: React.FC<Props> = ({
  position = [0, 0, 0], rotationY = 0, body, trim = "#ffffff", pants = "#2a2e3d", skin = "#e9c3a0", hair = "#1b1b22",
  hairStyle = "short", pose, expr, t, seed = 0, eyeGlow = 0, eyeColor = "#ff2a3c", dim = 0, scale = 1, lite = false, robe = false, hat,
}) => {
  const ph = seed * 1.7;
  let bob = Math.sin(t * 2 + ph) * 0.015;
  let armL = 0, armR = 0, legL = 0, legR = 0, lean = 0, headTilt = 0, headTurn = 0, sitY = 0, armSpread = 0;
  if (pose === "walk") {
    const s = Math.sin(t * 7 + ph);
    legL = s * 0.5; legR = -s * 0.5; armL = -s * 0.45; armR = s * 0.45; bob = Math.abs(Math.cos(t * 7 + ph)) * 0.06;
  } else if (pose === "cheer") {
    bob = Math.max(0, Math.sin(t * 9 + ph)) * 0.3;
    armL = -2.7 + Math.sin(t * 12 + ph) * 0.25; armR = -2.7 - Math.sin(t * 12 + ph) * 0.25;
  } else if (pose === "stand") { // stands up and claps
    armL = -1.0; armR = -1.0; armSpread = Math.abs(Math.sin(t * 10 + ph)) * 0.5; bob = Math.max(0, Math.sin(t * 6 + ph)) * 0.08;
  } else if (pose === "laugh") {
    lean = 0.22 + Math.sin(t * 14 + ph) * 0.08; armL = -0.4; armR = -1.3 + Math.sin(t * 14 + ph) * 0.15;
    headTilt = -0.25 + Math.sin(t * 16 + ph) * 0.1; bob = Math.abs(Math.sin(t * 14 + ph)) * 0.05;
  } else if (pose === "point") {
    armR = -1.5; headTilt = -0.1; lean = Math.sin(t * 14 + ph) * 0.05;
  } else if (pose === "reach") {
    armR = -1.45; armL = 0.1;
  } else if (pose === "grin") {
    armR = -1.2 - Math.sin(t * 3) * 0.1; headTilt = -0.12; headTurn = 0.15;
  } else if (pose === "arms") { // examiner: arms out to the crowd
    armL = -1.2; armR = -1.2; armSpread = 0.9;
  } else if (pose === "sit") {
    legL = -1.5; legR = -1.5; sitY = -0.55; armL = -0.2; armR = -0.2;
  } else if (pose === "slump") {
    lean = 0.28; headTilt = 0.3; armL = 0.12; armR = 0.12;
  } else {
    headTurn = Math.sin(t * 0.7 + ph) * 0.12;
  }
  const face: Expr = expr ?? (pose === "laugh" ? "laugh" : pose === "cheer" || pose === "stand" ? "grin" : pose === "grin" ? "smug" : pose === "point" ? "laugh" : pose === "slump" ? "sad" : "neutral");
  const blink = eyeGlow === 0 && ((t * 30 + seed * 37) % 105) < 4;
  const k = 1 - dim * 0.8;
  const c = (hex: string) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const S = c(skin), B = c(body), H = c(hair), Pn = c(pants);
  const faceMat = useMemo(() => new THREE.MeshToonMaterial({ gradientMap: RAMP }), []);
  const tex = faceTex(S, face, blink, eyeGlow > 0.05 ? eyeColor : null);
  if (faceMat.map !== tex) { faceMat.map = tex; faceMat.needsUpdate = true; }
  faceMat.emissive.set(eyeGlow > 0.05 ? "#ffffff" : "#000000");
  faceMat.emissiveMap = eyeGlow > 0.05 ? tex : null;
  faceMat.emissiveIntensity = eyeGlow * 0.35;
  const skinM = toon(S);
  const headMats = [skinM, skinM, skinM, skinM, faceMat, skinM];
  const ink: number | false = lite ? false : 0.028;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, bob + sitY, 0]}>
        {robe ? (
          <Block size={[0.82, 1.0, 0.5]} color={B} position={[0, 0.5, 0]} ink={ink} />
        ) : !lite && [[-0.17, legL], [0.17, legR]].map(([x, r], i) => (
          <group key={i} position={[x, 0.95, 0]} rotation={[r, 0, 0]}>
            <Block size={[0.32, 0.92, 0.34]} color={Pn} position={[0, -0.46, 0]} ink={ink} />
            <Block size={[0.34, 0.12, 0.42]} color={c("#15161c")} position={[0, -0.88, 0.04]} ink={ink} />
          </group>
        ))}
        <group position={[0, 0.95, 0]} rotation={[lean, 0, 0]}>
          <Block size={[0.74, 0.95, 0.42]} color={B} position={[0, 0.48, 0]} ink={ink} />
          <Block size={[0.12, 0.93, 0.02]} color={toon(c(trim), 0.3)} position={[0, 0.48, 0.215]} ink={false} />
          {!lite && <Block size={[0.62, 0.16, 0.2]} color={B} position={[0, 0.98, -0.15]} ink={ink} />}
          {/* neck */}
          <Block size={[0.28, 0.3, 0.28]} color={S} position={[0, 1.08, 0]} ink={ink} />
          {[[-0.49, armL, 0.08 + armSpread], [0.49, armR, -0.08 - armSpread]].map(([x, r, z], i) => (
            <group key={i} position={[x, 0.88, 0]} rotation={[r, 0, z]}>
              <Block size={[0.23, 0.8, 0.27]} color={B} position={[0, -0.38, 0]} ink={ink} />
              <Block size={[0.21, 0.16, 0.23]} color={S} position={[0, -0.86, 0]} ink={ink} />
            </group>
          ))}
          <group position={[0, 1.22, 0]} rotation={[headTilt, headTurn, 0]}>
            <group position={[0, 0.32, 0]}>
              <mesh material={headMats as any} geometry={rbox(0.62, 0.62, 0.58, 0.1)} />
            </group>
            <Hair style={hairStyle} color={H} ink={ink} />
            {hat && <Block size={[0.5, 0.55, 0.5]} color={c(hat)} position={[0, 0.98, 0]} ink={ink} />}
          </group>
        </group>
      </group>
    </group>
  );
};

const Hair: React.FC<{ style: HairStyle; color: string; ink: number | false }> = ({ style, color, ink }) => {
  if (style === "bald") return null;
  if (style === "cap") {
    return (<>
      <Block size={[0.68, 0.18, 0.64]} color={color} position={[0, 0.69, 0]} ink={ink} />
      <Block size={[0.6, 0.05, 0.3]} color={color} position={[0, 0.62, 0.4]} ink={ink} />
    </>);
  }
  const base = (<>
    <Block size={[0.68, 0.14, 0.64]} color={color} position={[0, 0.69, 0]} ink={ink} />
    <Block size={[0.68, 0.46, 0.12]} color={color} position={[0, 0.46, -0.3]} ink={ink} />
    <Block size={[0.66, 0.1, 0.08]} color={color} position={[0, 0.6, 0.29]} ink={ink} />
  </>);
  if (style === "spiky") {
    const sp: [number, number, number, number][] = [[-0.22, 0.2, 0.1, 0.35], [0.05, 0.28, -0.05, -0.15], [0.25, 0.2, 0.05, -0.4], [-0.05, 0.22, -0.2, 0.1], [0.2, 0.16, -0.22, -0.3]];
    return (<>{base}{sp.map(([x, h, z, r], i) => <Block key={i} size={[0.2, h, 0.2]} color={color} position={[x, 0.75 + h / 2, z]} rotation={[z, 0, r]} ink={ink} />)}
      <Block size={[0.22, 0.2, 0.08]} color={color} position={[-0.18, 0.52, 0.3]} ink={ink} /></>);
  }
  if (style === "long") return (<>{base}<Block size={[0.72, 0.75, 0.14]} color={color} position={[0, 0.28, -0.33]} ink={ink} />
    <Block size={[0.1, 0.6, 0.5]} color={color} position={[-0.34, 0.35, -0.05]} ink={ink} /><Block size={[0.1, 0.6, 0.5]} color={color} position={[0.34, 0.35, -0.05]} ink={ink} /></>);
  return base;
};
