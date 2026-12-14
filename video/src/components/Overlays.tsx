// 2D layers drawn over the 3D world: rank letters, System windows, countdown, cards, glitch.
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useVideoConfig } from "remotion";
import { Style } from "../types";
import { ShotState } from "../worlds/rank/shots";
import { DISPLAY, MONO } from "./fonts";

const RANK_COL: Record<string, string> = { S: "#ffd54a", A: "#4ade80", B: "#5aa8ff", C: "#c08cff", F: "#9aa0ac", SS: "#ff9d3a", SSS: "#ff5a3a", Z: "#ff3b5c" };

type Props = { st: ShotState; style: Style; frameInShot: number; text: string; cta?: { youtube: string; nextPart: string; channel: string }; title?: string };

export const Overlays: React.FC<Props> = ({ st, style, frameInShot, text, cta, title }) => {
  const { fps, width, height } = useVideoConfig();
  const v = height > width;
  const u = Math.min(width, height) / 1080; // 1 unit = 1px at 1080 short side
  const { shot, p, t } = st;
  const pop = spring({ frame: frameInShot, fps, config: { damping: 11, stiffness: 160 } });
  const layers: React.ReactNode[] = [];

  if (p.letter) {
    const s = spring({ frame: frameInShot, fps, config: { damping: 9, stiffness: 150 } });
    const color = p.color || RANK_COL[p.letter] || style.accent;
    const size = 470 * u;
    const jitter = p.glitch ? (random(`g${frameInShot}`) - 0.5) * 30 * u * (frameInShot % 5 < 2 ? 1 : 0) : 0;
    layers.push(
      <AbsoluteFill key="rank" style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: v ? height * 0.15 : height * 0.06 }}>
        <div style={{ fontFamily: MONO, fontSize: 44 * u, letterSpacing: 18 * u, color: "white", opacity: s, textShadow: `0 0 ${20 * u}px ${color}, 0 3px 0 #000` }}>RANK</div>
        <div style={{ position: "relative", transform: `scale(${interpolate(s, [0, 1], [2.4, 1])})`, opacity: Math.min(1, s * 1.5) }}>
          {p.glitch && <Letter ch={p.letter} size={size} color="#00e5ff" dx={-12 * u + jitter} opacity={0.7} />}
          {p.glitch && <Letter ch={p.letter} size={size} color="#ff2a6d" dx={12 * u - jitter} opacity={0.7} />}
          <Letter ch={p.letter} size={size} color={color} dx={jitter} opacity={1} glow />
        </div>
      </AbsoluteFill>,
    );
  }

  if (p.glitch || p.warn) {
    const n = 3;
    layers.push(
      <AbsoluteFill key="glitch" style={{ pointerEvents: "none" }}>
        {Array.from({ length: n }, (_, i) => {
          const r1 = random(`b${i}-${Math.floor(frameInShot / 2)}`), r2 = random(`h${i}-${Math.floor(frameInShot / 2)}`);
          return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: r1 * height, height: 4 + r2 * 26 * u, background: i % 2 ? style.danger : "#00e5ff", opacity: 0.35, mixBlendMode: "screen", transform: `translateX(${(r2 - 0.5) * 80 * u}px)` }} />;
        })}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 45%, ${style.danger}55 100%)` }} />
      </AbsoluteFill>,
    );
  }

  if (shot === "system_window") {
    const color = p.warn ? style.danger : style.accent;
    const body: string = p.body || text;
    const chars = Math.floor(Math.max(0, frameInShot - 6) * 1.6);
    const w = v ? width * 0.8 : width * 0.5;
    layers.push(
      <AbsoluteFill key="sys" style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: v ? height * 0.2 : height * 0.16 }}>
        <div style={{
          width: w, transform: `scaleY(${interpolate(pop, [0, 1], [0.02, 1])})`, opacity: Math.min(1, pop * 2),
          background: "rgba(6,14,30,0.78)", border: `${3 * u}px solid ${color}`, boxShadow: `0 0 ${40 * u}px ${color}, inset 0 0 ${30 * u}px ${color}55`,
          borderRadius: 10 * u, overflow: "hidden",
        }}>
          <div style={{ background: `${color}33`, borderBottom: `${2 * u}px solid ${color}`, padding: `${14 * u}px ${24 * u}px`, fontFamily: MONO, fontSize: 34 * u, color, letterSpacing: 6 * u }}>
            ◆ {p.title || "SYSTEM"}
          </div>
          <div style={{ padding: `${34 * u}px ${30 * u}px`, fontFamily: MONO, fontSize: 50 * u, lineHeight: 1.3, color: "white", whiteSpace: "pre-wrap", textShadow: `0 0 ${12 * u}px ${color}` }}>
            {body.slice(0, chars)}
            <span style={{ opacity: frameInShot % 16 < 8 ? 1 : 0, color }}>▌</span>
          </div>
        </div>
      </AbsoluteFill>,
    );
  }

  if (shot === "countdown") {
    const left = Math.max(0, (p.from ?? 259200) - Math.floor(t));
    const hh = String(Math.floor(left / 3600)).padStart(2, "0");
    const mm = String(Math.floor((left % 3600) / 60)).padStart(2, "0");
    const ss = String(left % 60).padStart(2, "0");
    layers.push(
      <AbsoluteFill key="cd" style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: v ? height * 0.2 : height * 0.18 }}>
        <div style={{ fontFamily: MONO, fontSize: 40 * u, color: style.danger, letterSpacing: 10 * u, opacity: pop }}>RANK Z ACTIVATES IN</div>
        <div style={{ fontFamily: MONO, fontSize: 170 * u, color: "white", transform: `scale(${interpolate(pop, [0, 1], [1.4, 1])})`, textShadow: `0 0 ${30 * u}px ${style.danger}, 0 0 ${80 * u}px ${style.danger}` }}>
          {hh}:{mm}:{ss}
        </div>
      </AbsoluteFill>,
    );
  }

  if (p.vignette) {
    layers.push(<AbsoluteFill key="vg" style={{ background: `radial-gradient(ellipse at center, transparent 30%, ${p.vignette}${Math.round(Math.min(1, t / 0.8) * 150).toString(16).padStart(2, "0")} 100%)` }} />);
  }

  if (shot === "end_card" && cta) {
    const isPart = !!cta.nextPart;
    layers.push(
      <AbsoluteFill key="end" style={{ alignItems: "center", justifyContent: "center", background: "rgba(3,5,12,0.55)", gap: 26 * u, paddingBottom: height * 0.12 }}>
        {isPart && <div style={{ fontFamily: DISPLAY, fontSize: 150 * u, color: "white", transform: `scale(${pop})`, textShadow: `0 0 ${40 * u}px ${style.accent}` }}>{cta.nextPart.replace(/"/g, "").toUpperCase()}?</div>}
        {!isPart && <div style={{ fontFamily: DISPLAY, fontSize: 120 * u, color: "white", transform: `scale(${pop})`, textAlign: "center", textShadow: `0 0 ${40 * u}px ${style.accent}` }}>SUBSCRIBE</div>}
        <div style={{ fontFamily: MONO, fontSize: 40 * u, color: style.accent, opacity: spring({ frame: frameInShot - 8, fps }), letterSpacing: 4 * u }}>▶ {cta.youtube.toUpperCase()}</div>
        <div style={{ fontFamily: MONO, fontSize: 36 * u, color: "white", opacity: spring({ frame: frameInShot - 14, fps }) }}>{cta.channel}</div>
      </AbsoluteFill>,
    );
  }

  if (shot === "title_card" && title) {
    layers.push(
      <AbsoluteFill key="title" style={{ alignItems: "center", justifyContent: "center", background: "rgba(3,5,12,0.45)", padding: 80 * u }}>
        <div style={{ fontFamily: MONO, fontSize: 40 * u, color: style.accent, letterSpacing: 14 * u, opacity: pop }}>THE FULL STORY</div>
        <div style={{ fontFamily: DISPLAY, fontSize: 150 * u, lineHeight: 1, color: "white", textAlign: "center", transform: `scale(${interpolate(pop, [0, 1], [1.3, 1])})`, textShadow: `0 0 ${40 * u}px ${style.accent2}` }}>{title.toUpperCase()}</div>
      </AbsoluteFill>,
    );
  }

  return <>{layers}</>;
};

const Letter: React.FC<{ ch: string; size: number; color: string; dx: number; opacity: number; glow?: boolean }> = ({ ch, size, color, dx, opacity, glow }) => (
  <div style={{
    position: glow ? "relative" : "absolute", inset: 0, fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color, opacity,
    transform: `translateX(${dx}px)`, mixBlendMode: glow ? "normal" : "screen",
    textShadow: glow ? `0 0 ${size * 0.08}px ${color}, 0 0 ${size * 0.25}px ${color}, 0 ${size * 0.02}px 0 #000` : "none",
    textAlign: "center",
  }}>{ch}</div>
);
