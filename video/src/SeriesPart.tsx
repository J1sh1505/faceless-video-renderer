// One part of a series, 9:16. Props come from pipeline/build_part.py.
import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PartProps } from "./types";
import { SegmentView } from "./components/SegmentView";
import { Captions } from "./components/Captions";
import { DISPLAY, MONO } from "./components/fonts";

export const SeriesPart: React.FC<PartProps> = (props) => {
  const { lines, style, series, cta, audio, durationInFrames, showBadge } = props;
  return (
    <AbsoluteFill>
      <SegmentView lines={lines} style={style} world={props.world} end={durationInFrames} cta={cta} title={series.title} />
      <Captions lines={lines} style={style} hideRoles={["cta"]} />
      {props.hook && <HookText text={props.hook} accent={style.danger} />}
      {showBadge && <PartBadge part={series.part} title={series.title} accent={style.accent} />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

// "PART 1" pill: big for the first second so the series is obvious, then it settles at the top.
export const PartBadge: React.FC<{ part: number; title: string; accent: string }> = ({ part, title, accent }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = width / 1080;
  const k = interpolate(frame, [fps * 1.2, fps * 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(k, [0, 1], [1.5, 1]);
  return (
    <div style={{ position: "absolute", top: height * interpolate(k, [0, 1], [0.13, 0.1]), left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 * u, transform: `scale(${scale})`, background: "rgba(4,8,20,0.7)", border: `${3 * u}px solid ${accent}`, borderRadius: 999, padding: `${10 * u}px ${28 * u}px`, boxShadow: `0 0 ${24 * u}px ${accent}88` }}>
        <span style={{ fontFamily: DISPLAY, fontSize: 52 * u, color: "white", letterSpacing: 2 * u }}>PART {part}</span>
        <span style={{ fontFamily: MONO, fontSize: 28 * u, color: accent }}>{title.toUpperCase()}</span>
      </div>
    </div>
  );
};

// Big hook text for the first ~3 seconds, on the top third (above the captions, clear of the UI).
export const HookText: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = width / 1080;
  const end = fps * 3.2;
  if (frame > end) return null;
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
  const out = interpolate(frame, [end - 8, end], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", top: height * 0.2, left: 0, right: 0, display: "flex", justifyContent: "center", padding: `0 ${width * 0.08}px`, opacity: out }}>
      <div style={{ transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])}) rotate(${interpolate(pop, [0, 1], [-3, -1.5])}deg)`, background: accent, padding: `${12 * u}px ${26 * u}px`, borderRadius: 14 * u, boxShadow: `0 ${8 * u}px 0 #000` }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 74 * u, lineHeight: 1.04, color: "white", textAlign: "center", letterSpacing: 2 * u, textShadow: `0 ${4 * u}px 0 rgba(0,0,0,0.45)` }}>{text.toUpperCase()}</div>
      </div>
    </div>
  );
};
