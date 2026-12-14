// Renders the picture for a list of timed lines: 3D world + 2D overlays + cut flashes.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Line, Style } from "../types";
import { ComicWorld } from "../worlds2d/ComicWorld";
import { RankWorld } from "../worlds/rank/RankWorld";
import { ShotState } from "../worlds/rank/shots";
import { Overlays } from "./Overlays";

type Piece = { from: number; shot: string; p: Record<string, any>; line: Line };
function pieces(lines: Line[]): Piece[] {
  const out: Piece[] = [];
  lines.forEach((ln, i) => {
    out.push({ from: i === 0 ? 0 : ln.from, shot: ln.shot, p: ln.p || {}, line: ln });
    (ln.cuts || []).forEach((c) => out.push({ from: c.from, shot: c.shot, p: c.p || {}, line: ln }));
  });
  return out.sort((a, b) => a.from - b.from);
}

export function shotAt(lines: Line[], frame: number, fps: number, end: number) {
  const ps = pieces(lines);
  let i = 0;
  for (let k = 0; k < ps.length; k++) if (ps[k].from <= frame) i = k;
  const cur = ps[i];
  const stop = ps[i + 1]?.from ?? end;
  const st: ShotState = { shot: cur.shot, p: cur.p, t: (frame - cur.from) / fps, dur: (stop - cur.from) / fps, abs: frame / fps };
  return { st, line: cur.line, index: i, frameInShot: frame - cur.from };
}



export const SegmentView: React.FC<{
  lines: Line[]; style: Style; world: string; end: number;
  cta?: { youtube: string; nextPart: string; channel: string }; title?: string; absOffset?: number;
}> = ({ lines, style, world, end, cta, title, absOffset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { st, line, frameInShot } = shotAt(lines, frame, fps, end);
  st.abs += absOffset;
  const flash = st.p.flash && frameInShot < 5 ? [0.85, 0.6, 0.35, 0.15, 0.05][frameInShot] : 0;
  const flashColor = st.p.flash === "red" ? style.danger : "#ffffff";
  return (
    <AbsoluteFill style={{ background: "#05060d" }}>
      {world === "rank2d" ? (
        <ComicWorld st={st} accent={style.accent} danger={style.danger} />
      ) : (
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.05, far: 400 }}>
          <RankWorld st={st} accent={style.accent} accent2={style.accent2} danger={style.danger} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.32) 100%)" }} />
      <Overlays st={st} style={style} frameInShot={frameInShot} text={line.text} cta={cta} title={title} />
      {flash > 0 && <AbsoluteFill style={{ background: flashColor, opacity: flash }} />}
    </AbsoluteFill>
  );
};
