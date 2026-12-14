// Manhwa-style character bust drawn as SVG: pointed jaw, big glossy eyes, cel-shaded skin, spiky hair, ink outline.
import React from "react";

export type Expr2 = "neutral" | "smile" | "grin" | "laugh" | "shocked" | "sad" | "worried" | "determined" | "smug" | "evil";
export type Look2 = { skin: string; hair: string; hairStyle: "spiky" | "short" | "long" | "cap" | "bald" | "robe"; jacket: string; trim: string; iris: string };

export const LOOKS: Record<string, Look2> = {
  hero: { skin: "#f0c8a4", hair: "#16182a", hairStyle: "spiky", jacket: "#233a7a", trim: "#7fe6ff", iris: "#3a7bff" },
  kai: { skin: "#d49a6a", hair: "#5a3420", hairStyle: "short", jacket: "#d6641c", trim: "#ffd54a", iris: "#9a5a22" },
  mia: { skin: "#f6d9c0", hair: "#6a1f34", hairStyle: "long", jacket: "#b0306e", trim: "#ffd0e8", iris: "#c0306a" },
  dax: { skin: "#9a6440", hair: "#14171a", hairStyle: "cap", jacket: "#2f7a52", trim: "#d8ffd0", iris: "#2a8a5a" },
  examiner: { skin: "#e2b894", hair: "#e8e0d0", hairStyle: "robe", jacket: "#f6f0e4", trim: "#e8b84a", iris: "#6a5a2a" },
};

const INK = "#0b0a12";
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const HEAD = "M-168,-118 Q-176,-236 0,-244 Q176,-236 168,-118 L150,62 Q118,190 0,236 Q-118,190 -150,62 Z";

type Props = {
  id: string; x: number; y: number; s?: number; expr?: Expr2; glow?: boolean; t?: number; flip?: boolean; uid: string; tilt?: number; dim?: number;
};

export const Bust: React.FC<Props> = ({ id, x, y, s = 1, expr = "neutral", glow = false, t = 0, flip = false, uid, tilt = 0, dim = 0 }) => {
  const L = LOOKS[id] ?? LOOKS.hero;
  const skin = shade(L.skin, 1 - dim * 0.5), skinD = shade(L.skin, 0.8 - dim * 0.4), hair = shade(L.hair, 1 - dim * 0.4), jacket = shade(L.jacket, 1 - dim * 0.5);
  const blink = ((t * 30) % 110) < 4 && !glow;
  const bob = Math.sin(t * 2.2 + id.length) * 4;
  const e = expr;
  const open = e === "shocked" ? 1.2 : e === "determined" ? 0.72 : e === "smug" ? 0.78 : e === "laugh" ? 0 : 1;
  const browIn = e === "evil" ? 26 : e === "determined" ? 20 : e === "worried" || e === "sad" ? -22 : e === "shocked" ? -30 : e === "smug" ? 10 : 0;
  const browOut = e === "evil" ? -14 : e === "determined" ? -6 : e === "worried" || e === "sad" ? 16 : e === "shocked" ? -30 : e === "smug" ? -12 : 0;
  const eye = (cx: number, side: number) => {
    const iris = glow ? "#ff2a3c" : L.iris;
    return (
      <g transform={`translate(${cx},-8)`}>
        {blink || e === "laugh" ? (
          <path d={e === "laugh" ? "M-44,10 Q0,-40 44,10" : "M-44,6 Q0,26 44,6"} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <ellipse rx={46} ry={56 * open} fill="#fff" stroke={INK} strokeWidth={9} />
            <ellipse rx={32} ry={46 * open} cy={4} fill={iris} />
            <ellipse rx={glow ? 12 : 16} ry={glow ? 30 : 24 * open} cy={4} fill={glow ? "#fff" : INK} />
            <ellipse rx={11} ry={13} cx={-12} cy={-14} fill="#fff" />
            <ellipse rx={5} ry={6} cx={14} cy={20} fill="#fff" opacity={0.8} />
            {(e === "determined" || e === "smug") && <path d="M-50,-34 L50,-34 L50,-12 L-50,-12 Z" fill={skin} stroke="none" />}
            <path d={`M-50,${-26 * open} Q0,${-62 * open} 50,${-26 * open}`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
          </>
        )}
        {/* brow */}
        <path d={`M${-52 * side},${-80 + browOut} L${52 * side},${-80 + browIn} L${52 * side},${-64 + browIn} L${-52 * side},${-64 + browOut} Z`} fill={hair} stroke={INK} strokeWidth={5} transform={`scale(${side},1)`} />
      </g>
    );
  };
  const mouth = (() => {
    const c = { stroke: INK, strokeWidth: 10, fill: "none", strokeLinecap: "round" as const };
    switch (e) {
      case "smile": return <path d="M-46,128 Q0,166 46,128" {...c} />;
      case "smug": return <path d="M-44,134 Q10,150 52,112" {...c} />;
      case "sad": return <path d="M-40,152 Q0,118 40,152" {...c} />;
      case "worried": return <path d="M-44,142 Q-22,124 0,142 Q22,160 44,142" {...c} />;
      case "shocked": return <ellipse cy={144} rx={24} ry={34} fill={INK} />;
      case "determined": return <path d="M-38,140 L38,140" {...c} />;
      case "grin": case "laugh": return (<g><path d="M-62,116 L62,116 Q58,184 0,192 Q-58,184 -62,116 Z" fill="#3a0e18" stroke={INK} strokeWidth={9} /><path d="M-52,120 L52,120 L48,140 L-48,140 Z" fill="#fff" /><ellipse cy={176} rx={26} ry={11} fill="#e0566b" /></g>);
      case "evil": return (<g><path d="M-74,112 Q0,100 74,112 Q64,196 0,200 Q-64,196 -74,112 Z" fill="#2a0810" stroke={INK} strokeWidth={9} />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-60 + i * 20},112 L${-50 + i * 20},112 L${-55 + i * 20},146 Z`} fill="#fff" />)}</g>);
      default: return <path d="M-34,138 L34,138" {...c} />;
    }
  })();
  const hairBack = L.hairStyle === "long" ? <path d="M-190,-120 Q-230,120 -170,330 L-90,300 L90,300 L170,330 Q230,120 190,-120 Q0,-300 -190,-120 Z" fill={hair} stroke={INK} strokeWidth={9} /> : null;
  const hairFront = (() => {
    const st = { fill: hair, stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const };
    switch (L.hairStyle) {
      case "spiky": return <path d="M-176,-100 L-210,-230 L-120,-190 L-110,-300 L-40,-215 L10,-330 L60,-215 L130,-300 L140,-190 L220,-230 L176,-100 Q150,-150 100,-150 L40,-110 L-30,-150 L-90,-110 L-150,-150 Z" {...st} />;
      case "short": return <path d="M-178,-90 Q-196,-250 0,-258 Q196,-250 178,-90 Q150,-170 80,-150 Q10,-120 -50,-170 Q-120,-150 -178,-90 Z" {...st} />;
      case "long": return <path d="M-180,-60 Q-200,-260 0,-262 Q200,-260 180,-60 Q160,-170 90,-160 Q20,-110 -40,-176 Q-130,-160 -180,-60 Z" {...st} />;
      case "cap": return (<g><path d="M-182,-96 Q-186,-262 0,-268 Q186,-262 182,-96 Z" fill={jacket} stroke={INK} strokeWidth={9} /><path d="M-182,-96 L182,-96 L250,-70 L-250,-70 Z" fill={shade(L.jacket, 0.8)} stroke={INK} strokeWidth={9} /></g>);
      case "robe": return <path d="M-130,-236 L0,-380 L130,-236 Z" fill="#e8b84a" stroke={INK} strokeWidth={9} />;
      default: return null;
    }
  })();
  const body = L.hairStyle === "robe"
    ? <path d="M-420,520 L-330,300 Q-160,246 -60,232 L60,232 Q160,246 330,300 L420,520 Z" fill={jacket} stroke={INK} strokeWidth={10} />
    : <path d="M-400,520 L-330,306 Q-160,250 -60,236 L60,236 Q160,250 330,306 L400,520 Z" fill={jacket} stroke={INK} strokeWidth={10} />;
  return (
    <g transform={`translate(${x},${y + bob}) rotate(${tilt}) scale(${flip ? -s : s},${s})`}>
      {hairBack}
      {body}
      <path d="M-60,236 L0,330 L60,236" fill={L.trim} stroke={INK} strokeWidth={8} opacity={0.95} />
      <path d="M-300,330 Q-160,290 -60,300" stroke={L.trim} strokeWidth={10} fill="none" opacity={0.7} />
      <rect x={-46} y={170} width={92} height={80} fill={skinD} stroke={INK} strokeWidth={8} />
      <clipPath id={`h${uid}`}><path d={HEAD} /></clipPath>
      <path d={HEAD} fill={skinD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g clipPath={`url(#h${uid})`}><path d={HEAD} fill={skin} transform="translate(-34,-8) scale(0.98)" /></g>
      <path d="M-170,-40 Q-210,0 -170,50 M170,-40 Q210,0 170,50" stroke={INK} strokeWidth={9} fill={skin} />
      {eye(-76, 1)}{eye(76, -1)}
      <path d="M-10,70 L-2,86 L12,84" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {(e === "laugh" || e === "grin" || e === "evil") && <><ellipse cx={-104} cy={92} rx={34} ry={14} fill="#ff7088" opacity={0.4} /><ellipse cx={104} cy={92} rx={34} ry={14} fill="#ff7088" opacity={0.4} /></>}
      {e === "worried" && <path d="M150,-90 Q176,-40 150,-30 Q124,-40 150,-90 Z" fill="#9ad8ff" stroke={INK} strokeWidth={5} />}
      {mouth}
      {hairFront}
    </g>
  );
};
