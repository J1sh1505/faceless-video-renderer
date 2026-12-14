// Full-story compilation: cold open -> intro -> every part (badges/CTAs cut) -> new epilogue -> outro.
// The 3D world is re-rendered at the target aspect, so 16:9 is a real widescreen picture, not a frame
// around a vertical video. Props come from pipeline/compile_series.py.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CompilationProps } from "./types";
import { SegmentView } from "./components/SegmentView";
import { Captions } from "./components/Captions";
import { DISPLAY, MONO } from "./components/fonts";

export const Compilation: React.FC<CompilationProps> = (props) => {
  const { segments, style, audio, title, channel } = props;
  return (
    <AbsoluteFill style={{ background: "#05060d" }}>
      {segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.durationInFrames} name={`${seg.kind}${seg.chapter ? `: ${seg.chapter}` : ""}`}>
          <SegmentView lines={seg.lines} style={style} world={props.world} end={seg.durationInFrames} title={title}
            cta={{ youtube: "New episodes every week", nextPart: "", channel }} absOffset={seg.from / props.fps} />
          <Captions lines={seg.lines} style={style} hideRoles={["cta"]} />
          {seg.chapter && <ChapterCard text={seg.chapter} accent={style.accent} />}
          {seg.kind === "coldOpen" && <Tag text="COMING UP" color={style.danger} />}
        </Sequence>
      ))}
      <Progress segments={segments} total={props.durationInFrames} accent={style.accent} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

const ChapterCard: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const inn = spring({ frame, fps, config: { damping: 14 } });
  const out = interpolate(frame, [fps * 2.2, fps * 2.7], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: width * 0.06, top: height * (height > width ? 0.1 : 0.08), opacity: out, transform: `translateX(${interpolate(inn, [0, 1], [-60, 0])}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 30 * u, color: accent, letterSpacing: 8 * u }}>CHAPTER</div>
      <div style={{ fontFamily: DISPLAY, fontSize: 84 * u, color: "white", textShadow: `0 0 ${24 * u}px ${accent}` }}>{text.toUpperCase()}</div>
      <div style={{ height: 4 * u, width: interpolate(inn, [0, 1], [0, 420 * u]), background: accent }} />
    </div>
  );
};

const Tag: React.FC<{ text: string; color: string }> = ({ text, color }) => {
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  return <div style={{ position: "absolute", top: height * 0.06, right: width * 0.05, fontFamily: MONO, fontSize: 30 * u, color: "white", background: color, padding: `${6 * u}px ${16 * u}px`, letterSpacing: 6 * u }}>{text}</div>;
};

// thin bar with chapter ticks: tells long-form viewers how far in they are
const Progress: React.FC<{ segments: CompilationProps["segments"]; total: number; accent: string }> = ({ segments, total, accent }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const h = Math.max(4, height * 0.005);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "rgba(255,255,255,0.12)" }}>
      <div style={{ width: (frame / total) * width, height: h, background: accent }} />
      {segments.filter((s) => s.chapter).map((s, i) => (
        <div key={i} style={{ position: "absolute", left: (s.from / total) * width, top: 0, width: 3, height: h, background: "#000" }} />
      ))}
    </div>
  );
};
