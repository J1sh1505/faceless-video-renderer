// Word-synced captions: 1-3 words per card, upper case, key words in the accent colour.
// Placed in the Shorts/Reels/TikTok safe zone (clear of the right-side buttons and bottom caption).
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Line, Style } from "../types";
import { ROUND } from "./fonts";
import { DS } from "../design";

type Chunk = { words: string[]; from: number; to: number };

export function chunkLine(line: Line, max = 3): Chunk[] {
  const out: Chunk[] = [];
  let cur: Line["words"] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur.map((w) => w.w), from: cur[0].from, to: cur[cur.length - 1].to });
    cur = [];
  };
  for (const w of line.words) {
    cur.push(w);
    if (cur.length >= max || /[.,!?;:]$/.test(w.w)) flush();
  }
  flush();
  return out;
}

const clean = (w: string) => w.replace(/[^A-Za-z0-9'\-]/g, "").toUpperCase();

export const Captions: React.FC<{ lines: Line[]; style: Style; hideRoles?: string[] }> = ({ lines, style, hideRoles = [] }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const vertical = height > width;
  let active: Chunk | null = null;
  for (const ln of lines) {
    if (hideRoles.includes(ln.role)) continue;
    for (const c of chunkLine(ln)) {
      if (frame >= c.from && frame < Math.max(c.to, c.from + 6)) active = c;
    }
  }
  if (!active) return null;
  const pop = spring({ frame: frame - active.from, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
  const size = vertical ? height * 0.056 : height * 0.08;
  const keys = new Set(style.captionKeys.map((k) => k.toUpperCase()));
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: vertical ? height * DS.caption.topVertical : height * 0.78,
      display: "flex", justifyContent: "center", padding: `0 ${width * (vertical ? 0.14 : 0.2)}px`,
    }}>
      <div style={{
        fontFamily: ROUND, fontWeight: 700, fontSize: size, lineHeight: 1.05, textAlign: "center", color: DS.color.caption,
        transform: `scale(${interpolate(pop, [0, 1], [0.72, 1])}) translateY(${interpolate(pop, [0, 1], [18, 0])}px)`,
        WebkitTextStroke: `${size * 0.13}px #000`, paintOrder: "stroke fill",
        textShadow: `0 ${size * 0.09}px 0 #000`, letterSpacing: size * 0.02,
      }}>
        {active.words.map((w, i) => {
          const c = clean(w);
          return (
            <span key={i} style={{ color: keys.has(c) ? DS.color.captionKey : DS.color.caption }}>
              {c}{i < active!.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};
