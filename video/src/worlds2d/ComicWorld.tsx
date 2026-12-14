// 2D manhwa-style renderer for the same shots/params as the 3D world. Everything is drawn as SVG in code:
// parallax hall, light rays, halftone, crowd silhouettes, crystal, busts, speed lines and screen shake.
import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { ShotState } from "../worlds/rank/shots";
import { Bust, Expr2, LOOKS } from "./Bust";

type Mood = { top: string; bot: string; ray: string; hall: string; hall2: string; crowd: string; floor: string };
const MOODS: Record<string, Mood> = {
  gold: { top: "#69b6ff", bot: "#ffe6b8", ray: "#fff2c4", hall: "#f4ecdc", hall2: "#d7c9a8", crowd: "#6a5a7a", floor: "#f0e2c2" },
  red: { top: "#14040c", bot: "#9a2034", ray: "#ff6a6a", hall: "#7a2a3a", hall2: "#4a1424", crowd: "#1d0a14", floor: "#5a1a2a" },
  dark: { top: "#08051a", bot: "#40205a", ray: "#9a7aff", hall: "#3a2a5a", hall2: "#241a3e", crowd: "#120c22", floor: "#2a1c48" },
  dusk: { top: "#3a3a8a", bot: "#f2906a", ray: "#ffd0a0", hall: "#e8b8a0", hall2: "#b87a80", crowd: "#4a3050", floor: "#e8b090" },
};
const RANK_COLORS: Record<string, string> = { S: "#ffd54a", A: "#4ade80", B: "#5aa8ff", C: "#c08cff", F: "#9aa0ac", Z: "#ff3b5c" };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const COATS = ["#d94f5c", "#3b6fd9", "#e9a93a", "#47b27a", "#8a5bd0", "#f08a3c", "#2fb5b5", "#e8e1d0", "#c43f8a"];

const W = 1080, H = 1920;

export const ComicWorld: React.FC<{ st: ShotState; accent: string; danger: string }> = ({ st, accent, danger }) => {
  const { shot, t, dur, abs, p } = st;
  const { width, height } = useVideoConfig();
  const k = ease(t / Math.max(dur, 0.2));
  const M = MOODS[p.mood || "gold"];
  const rankCol = p.crystal === "black" ? "#7a4dff" : p.letter ? RANK_COLORS[p.letter] : p.crystal && p.crystal !== "black" ? p.crystal : accent;
  const dark = p.crystal === "black";
  const who: string | undefined = p.who;
  const expr: Expr2 = (p.expr as Expr2) ?? (p.glow ? "evil" : who === "hero" ? "neutral" : "smile");
  const crowdMood: string = p.crowd || "still";
  const shake = p.shake ? Math.sin(abs * 70) * 10 : p.flash && t < 0.2 ? Math.sin(abs * 90) * 8 : 0;
  const flip = !!p.flip;

  // camera per shot: zoom and drift
  const cam = (() => {
    switch (shot) {
      case "wide_crane": return { z: lerp(1.35, 1.0, k), x: 0, y: lerp(-120, 0, k), r: 0 };
      case "wide_low": return { z: lerp(1.0, 1.18, k), x: 0, y: lerp(160, 60, k), r: lerp(-2, 1, k) };
      case "banner_up": return { z: lerp(1.1, 1.3, k), x: 0, y: lerp(260, 380, k), r: 0 };
      case "crystal_orbit": return { z: lerp(1.5, 1.75, k), x: 0, y: 40, r: lerp(-3, 3, k) };
      case "crystal_close": return { z: lerp(2.2, 2.6, k), x: 0, y: 70, r: flip ? 2 : -2 };
      case "stands": return { z: lerp(1.05, 1.25, k), x: lerp(-60, 60, k) * (flip ? -1 : 1), y: 0, r: 0 };
      case "lineup": return { z: lerp(1.0, 1.15, k), x: lerp(40, -40, k), y: 0, r: 0 };
      case "queue_back": return { z: lerp(1.15, 1.0, k), x: 0, y: 0, r: 0 };
      case "face": case "face_side": return { z: lerp(1.0, 1.1, k), x: 0, y: 0, r: 0 };
      case "eyes": return { z: lerp(1.0, 1.12, k), x: 0, y: 0, r: p.tilt ? (flip ? -5 : 5) : 0 };
      case "chosen_row": return { z: lerp(1.0, 1.2, k), x: 0, y: 0, r: 0 };
      case "examiner": return { z: lerp(1.05, 1.2, k), x: 0, y: 0, r: 0 };
      default: return { z: lerp(1.2, 1.0, k), x: 0, y: 0, r: 0 };
    }
  })();

  const crystalShot = ["crystal_orbit", "crystal_close", "hands"].includes(shot);
  const wideShot = ["wide_crane", "wide_low", "banner_up", "system_window", "end_card", "title_card", "queue_back", "lineup", "stands", "examiner"].includes(shot);
  const faceShot = ["face", "face_side", "eyes"].includes(shot);
  const cx = 540, cy = crystalShot ? 760 : wideShot ? 820 : 800;
  const csize = crystalShot ? 300 : 150;

  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={M.top} /><stop offset="1" stopColor={M.bot} /></linearGradient>
          <radialGradient id="glow"><stop offset="0" stopColor={rankCol} stopOpacity={0.95} /><stop offset="1" stopColor={rankCol} stopOpacity={0} /></radialGradient>
          <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="11" cy="11" r="3.4" fill="#000" opacity="0.16" /></pattern>
        </defs>
        <rect width={W} height={H} fill="url(#sky)" />
        <g transform={`translate(${540 + shake},${960}) rotate(${cam.r}) scale(${cam.z}) translate(${-540 + cam.x},${-960 + cam.y})`}>
          <Rays M={M} abs={abs} />
          <Hall M={M} abs={abs} shot={shot} flip={flip} />
          {(wideShot || shot === "chosen_row") && <Crowd M={M} t={t} mood={crowdMood} evil={!!p.crowdEvil} big={shot === "stands"} flip={flip} />}
          <Stage M={M} />
          {!faceShot && shot !== "chosen_row" && shot !== "examiner" && <Crystal x={cx} y={cy} size={csize} color={rankCol} dark={dark} abs={abs} beam={!!p.beam} t={t} />}
          {shot === "hands" && <Hand x={540} y={1160} skin={LOOKS[who || "kai"].skin} t={t} color={rankCol} flip={flip} />}
          {(shot === "lineup" || shot === "queue_back" || shot === "wide_crane" || shot === "wide_low") && (p.queue || []).map((id: string, i: number, arr: string[]) => (
            <Bust key={id} uid={`q${id}`} id={id} x={540 + (shot === "lineup" ? (i - (arr.length - 1) / 2) * 190 : (i - (arr.length - 1) / 2) * 120)} y={shot === "lineup" ? 1200 - i * 30 : 1500 - i * 20} s={shot === "lineup" ? 0.56 - i * 0.02 : 0.34 + i * 0.03}
              expr={id === "hero" ? "worried" : "smile"} t={t} flip={i % 2 === 1} />
          ))}
          {shot === "queue_back" && <Bust uid="qb" id={(p.queue || ["hero"])[(p.queue || ["hero"]).length - 1]} x={400} y={1380} s={0.8} expr="worried" t={t} dim={0.2} />}
          {faceShot && who && <Face who={who} expr={expr} glow={!!p.glow} shot={shot} t={t} k={k} flip={flip} rankCol={rankCol} />}
          {shot === "chosen_row" && (
            <>
              {Array.from({ length: p.chosen || 3 }, (_, i) => (
                <Bust key={i} uid={`c${i}`} id={["kai", "mia", "dax"][i]} x={230 + i * 310} y={940 + (i === 1 ? -50 : 0)} s={0.7 - (i === 1 ? 0 : 0.06)} expr={p.chosenEvil ? "evil" : "grin"} glow={!!p.chosenEvil} t={t} flip={i === 2} />
              ))}
            </>
          )}
          {shot === "examiner" && <ExaminerShot t={t} rankCol={rankCol} />}
          {p.confetti && <Confetti abs={abs} />}
        </g>
        <rect width={W} height={H} fill="url(#dots)" opacity={p.mood === "red" ? 0.9 : 0.55} />
        {(p.letter || p.flash || p.glitch || p.beam) && <SpeedLines abs={abs} color={p.mood === "red" ? "#ffffff" : "#ffffff"} t={t} />}
        {(shot === "eyes") && (<><rect x={0} y={0} width={W} height={300} fill="#000" /><rect x={0} y={1400} width={W} height={H - 1400} fill="#000" /></>)}
        <rect width={W} height={H} fill="none" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

const Rays: React.FC<{ M: Mood; abs: number }> = ({ M, abs }) => (
  <g opacity={0.22} style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI - Math.PI + Math.sin(abs * 0.3 + i) * 0.04 + 0.1;
      const x2 = 540 + Math.cos(a) * 1600, y2 = 520 + Math.sin(a) * -1600;
      return <polygon key={i} points={`540,420 ${x2 - 60},${y2} ${x2 + 60},${y2}`} fill={M.ray} opacity={i % 2 ? 0.55 : 1} />;
    })}
  </g>
);

const Hall: React.FC<{ M: Mood; abs: number; shot: string; flip: boolean }> = ({ M, abs, shot, flip }) => (
  <g>
    {/* far arches */}
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${540 + i * 300 + Math.sin(abs * 0.2) * 14},0)`}>
        <rect x={-62} y={180} width={124} height={1000} fill={M.hall} stroke="#0b0a12" strokeWidth={6} />
        <rect x={-62} y={150} width={124} height={44} fill="#e8b84a" stroke="#0b0a12" strokeWidth={6} />
        <path d={`M-48,196 L48,196 L48,${shot === "banner_up" ? 820 : 640} L0,${shot === "banner_up" ? 900 : 700} L-48,${shot === "banner_up" ? 820 : 640} Z`} fill={i % 2 ? "#233a9a" : "#a8223a"} stroke="#0b0a12" strokeWidth={5} />
        <rect x={-8} y={230} width={16} height={shot === "banner_up" ? 520 : 340} fill="#e8b84a" />
      </g>
    ))}
    <rect x={-400} y={1130} width={1900} height={900} fill={M.floor} />
    <ellipse cx={540} cy={1260} rx={760} ry={150} fill="none" stroke="#e8b84a" strokeWidth={10} opacity={0.8} />
    <path d="M440,1200 L640,1200 L860,1920 L220,1920 Z" fill="#b8283c" stroke="#0b0a12" strokeWidth={6} />
  </g>
);

const Crowd: React.FC<{ M: Mood; t: number; mood: string; evil: boolean; big: boolean; flip: boolean }> = ({ M, t, mood, evil, big, flip }) => {
  const rows = big ? 4 : 3;
  return (
    <g>
      {Array.from({ length: rows }, (_, r) => {
        const n = 11 + r * 2, y0 = big ? 760 + r * 190 : 930 + r * 70, s = big ? 1.0 + r * 0.25 : 0.55 + r * 0.1;
        return Array.from({ length: n }, (_, i) => {
          const h = (r * 37 + i * 17) % 97;
          const x = ((i + 0.5) / n) * 1500 - 210 + (r % 2) * 40;
          const ph = h * 0.9;
          const bob = mood === "cheer" ? Math.max(0, Math.sin(t * 9 + ph)) * 26 * s : mood === "laugh" ? Math.abs(Math.sin(t * 13 + ph)) * 12 * s : mood === "stand" ? 30 * s : Math.sin(t * 2 + ph) * 3;
          const arms = mood === "cheer" || mood === "gasp" || mood === "stand";
          const col = evil ? "#2a0a14" : COATS[h % COATS.length];
          return (
            <g key={`${r}-${i}`} transform={`translate(${x},${y0 - bob}) scale(${s})`}>
              {arms && <><path d="M-34,40 L-60,-40" stroke="#0b0a12" strokeWidth={22} strokeLinecap="round" /><path d="M34,40 L60,-40" stroke="#0b0a12" strokeWidth={22} strokeLinecap="round" /></>}
              <path d="M-44,120 Q-44,40 0,36 Q44,40 44,120 Z" fill={col} stroke="#0b0a12" strokeWidth={6} />
              <circle cy={-4} r={34} fill={evil ? "#3a1020" : ["#e9c3a0", "#c68e62", "#8d5a3b", "#f1d2b6"][h % 4]} stroke="#0b0a12" strokeWidth={6} />
              <path d={`M-34,-8 Q0,-${52 + (h % 3) * 6} 34,-8 L34,-20 Q0,-48 -34,-20 Z`} fill={["#1b1b22", "#4a2f1c", "#b88a4a", "#7a1f1f"][h % 4]} stroke="#0b0a12" strokeWidth={5} />
              {evil ? (<><circle cx={-12} cy={0} r={6} fill="#ff2a3c" /><circle cx={12} cy={0} r={6} fill="#ff2a3c" /></>) : (<><circle cx={-12} cy={0} r={4} fill="#111" /><circle cx={12} cy={0} r={4} fill="#111" /></>)}
            </g>
          );
        });
      })}
    </g>
  );
};

const Stage: React.FC<{ M: Mood }> = ({ M }) => (
  <g>
    <path d="M300,1190 L780,1190 L840,1260 L240,1260 Z" fill="#fff6e4" stroke="#0b0a12" strokeWidth={7} />
    <path d="M240,1260 L840,1260 L900,1330 L180,1330 Z" fill={M.hall} stroke="#0b0a12" strokeWidth={7} />
    <rect x={500} y={1050} width={80} height={140} fill="#e5d6b0" stroke="#0b0a12" strokeWidth={6} />
  </g>
);

const Crystal: React.FC<{ x: number; y: number; size: number; color: string; dark: boolean; abs: number; beam: boolean; t: number }> = ({ x, y, size, color, dark, abs, beam, t }) => {
  const sx = 0.78 + Math.abs(Math.sin(abs * 0.9)) * 0.22;
  const base = dark ? "#1a1230" : color;
  return (
    <g transform={`translate(${x},${y + Math.sin(abs * 1.4) * 8})`}>
      <circle r={size * 2.2} fill="url(#glow)" opacity={dark ? 0.45 : 0.8} />
      {beam && <rect x={-size * 0.5} y={-1700} width={size} height={1900} fill={color} opacity={0.2 * Math.min(1, t * 4)} />}
      <g transform={`scale(${sx},1)`}>
        <polygon points={`0,${-size * 1.55} ${size * 0.9},0 0,${size * 1.55} ${-size * 0.9},0`} fill={base} stroke="#0b0a12" strokeWidth={9} strokeLinejoin="round" />
        <polygon points={`0,${-size * 1.55} ${size * 0.9},0 0,${size * 0.1}`} fill="#fff" opacity={dark ? 0.1 : 0.42} />
        <polygon points={`0,${size * 1.55} ${-size * 0.9},0 0,${size * 0.1}`} fill="#000" opacity={0.28} />
        <polygon points={`${-size * 0.9},0 0,${-size * 1.55} 0,${size * 0.1}`} fill="#fff" opacity={dark ? 0.05 : 0.2} />
      </g>
      <ellipse rx={size * 1.5} ry={size * 0.38} transform={`rotate(${-18 + Math.sin(abs) * 4})`} fill="none" stroke={dark ? "#9a7aff" : color} strokeWidth={8} opacity={0.9} />
      <ellipse rx={size * 1.9} ry={size * 0.5} transform={`rotate(${14 - Math.sin(abs * 0.8) * 4})`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />
    </g>
  );
};

const Hand: React.FC<{ x: number; y: number; skin: string; t: number; color: string; flip: boolean }> = ({ x, y, skin, t, color, flip }) => {
  const reach = ease(t / 0.45);
  return (
    <g transform={`translate(${x + lerp(260, 20, reach) * (flip ? -1 : 1)},${y - lerp(0, 240, reach)}) rotate(${(flip ? 1 : -1) * lerp(35, 8, reach)})`}>
      {reach > 0.9 && Array.from({ length: 3 }, (_, i) => <circle key={i} cx={0} cy={-190} r={60 + ((t * 120 + i * 50) % 150)} fill="none" stroke={color} strokeWidth={10} opacity={1 - ((t * 120 + i * 50) % 150) / 150} />)}
      <path d="M-70,140 L-60,-40 L60,-40 L70,140 Z" fill={skin} stroke="#0b0a12" strokeWidth={8} />
      {[-52, -17, 17, 52].map((fx, i) => <rect key={i} x={fx - 15} y={-150 - (i === 1 || i === 2 ? 22 : 0)} width={30} height={120} rx={15} fill={skin} stroke="#0b0a12" strokeWidth={7} />)}
      <rect x={-92} y={-30} width={34} height={72} rx={17} fill={skin} stroke="#0b0a12" strokeWidth={7} transform="rotate(-30 -75 0)" />
      <rect x={-85} y={130} width={170} height={240} fill="#d6641c" stroke="#0b0a12" strokeWidth={8} />
    </g>
  );
};

const Face: React.FC<{ who: string; expr: Expr2; glow: boolean; shot: string; t: number; k: number; flip: boolean; rankCol: string }> = ({ who, expr, glow, shot, t, k, flip, rankCol }) => {
  if (shot === "eyes") {
    const s = 3.3;
    return <Bust uid="eyes" id={who} x={540} y={850 + 8 * s} s={s} expr={expr} glow={glow} t={t} tilt={0} />;
  }
  const side = shot === "face_side";
  return (
    <g>
      <circle cx={540} cy={800} r={520} fill={rankCol} opacity={0.22} />
      <Bust uid="face" id={who} x={540 + (side ? -40 : 40) * (flip ? -1 : 1)} y={820 - k * 20} s={1.42} expr={expr} glow={glow} t={t} flip={side ? !flip : flip} tilt={side ? -3 : 3} />
    </g>
  );
};

const ExaminerShot: React.FC<{ t: number; rankCol: string }> = ({ t }) => (
  <g>
    <circle cx={540} cy={820} r={460} fill="#fff2c4" opacity={0.45} />
    <Bust uid="ex" id="examiner" x={540} y={900} s={1.25} expr="smile" t={t} />
    <path d="M60,1300 L-200,1050 M1020,1300 L1280,1050" stroke="#0b0a12" strokeWidth={46} strokeLinecap="round" />
  </g>
);

const SpeedLines: React.FC<{ abs: number; color: string; t: number }> = ({ abs, color, t }) => {
  const f = Math.floor(abs * 24);
  const op = Math.max(0, 0.55 - t * 1.2);
  if (op <= 0) return null;
  return (
    <g opacity={op}>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 + random(`s${i}${f % 3}`) * 0.05;
        const r1 = 420 + random(`r${i}${f % 3}`) * 160, r2 = 1500;
        return <polygon key={i} points={`${540 + Math.cos(a) * r1},${860 + Math.sin(a) * r1} ${540 + Math.cos(a - 0.025) * r2},${860 + Math.sin(a - 0.025) * r2} ${540 + Math.cos(a + 0.025) * r2},${860 + Math.sin(a + 0.025) * r2}`} fill={color} />;
      })}
    </g>
  );
};

const Confetti: React.FC<{ abs: number }> = ({ abs }) => (
  <g>
    {Array.from({ length: 40 }, (_, i) => {
      const x = (i * 197) % 1080, y = ((abs * (260 + (i % 5) * 60) + i * 91) % 1300) + 60;
      return <rect key={i} x={x} y={y} width={16} height={9} fill={COATS[i % COATS.length]} transform={`rotate(${abs * 300 + i * 40} ${x} ${y})`} />;
    })}
  </g>
);
