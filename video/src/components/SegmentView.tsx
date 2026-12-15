// Renders the picture for a list of timed lines: 3D world + 2D overlays + cut flashes.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Line, Style } from "../types";
import { DS } from "../design";
import { ComicWorld } from "../worlds2d/ComicWorld";
import { TownWorld } from "../worlds/town/TownWorld";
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



// Cinematic finish: soft bloom, vignette, subtle film grain (same for 3D and 2D).
const Grade: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <AbsoluteFill style={{ backdropFilter: "blur(7px)", WebkitBackdropFilter: "blur(7px)", maskImage: "linear-gradient(to bottom, #000 0%, transparent 26%, transparent 66%, #000 100%)", WebkitMaskImage: "linear-gradient(to bottom, #000 0%, transparent 26%, transparent 66%, #000 100%)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, rgba(255,236,200,${DS.grade.bloom}) 0%, transparent 55%)`, mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 55%, rgba(4,6,16,${DS.grade.vignette}) 100%)` }} />
    <AbsoluteFill style={{ opacity: DS.grade.grain, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 97} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#gr)" /></svg>
    </AbsoluteFill>
  </>
);

export const SegmentView: React.FC<{
  lines: Line[]; style: Style; world: string; end: number;
  cta?: { youtube: string; nextPart: string; channel: string }; title?: string; absOffset?: number;
}> = ({ lines, style, world, end, cta, title, absOffset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { st, line, frameInShot } = shotAt(lines, frame, fps, end);
  st.abs += absOffset;
  const flash = st.p.flash && frameInShot < 5 ? [0.85, 0.6, 0.35, 0.15, 0.05][frameInShot] : 0;
  // Transition into the shot: hard cut, push-in, dip from dark, or whip pan. Chosen per cut in the story.
  const tr = st.p.trans as string | undefined, fi = frameInShot;
  let wrap: React.CSSProperties = {};
  if (tr === "push" && fi < 10) wrap = { transform: `scale(${1 + 0.07 * (1 - fi / 10)})` };
  if (tr === "whip" && fi < 6) wrap = { transform: `translateX(${(1 - fi / 6) * 9}%) scale(1.06)`, filter: `blur(${(1 - fi / 6) * 14}px)` };
  const dip = tr === "dip" && fi < 12 ? 0.85 * (1 - fi / 12) : 0;
  const flashColor = st.p.flash === "red" ? style.danger : "#ffffff";
  return (
    <AbsoluteFill style={{ background: "#05060d" }}>
      <AbsoluteFill style={wrap}>
      {world === "rank2d" ? (
        <ComicWorld st={st} accent={style.accent} danger={style.danger} />
      ) : (
        <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.05, far: 400 }}>
          {world === "town"
            ? <TownWorld st={st} accent={style.accent} accent2={style.accent2} danger={style.danger} />
            : <RankWorld st={st} accent={style.accent} accent2={style.accent2} danger={style.danger} />}
        </ThreeCanvas>
      )}
      </AbsoluteFill>
      <Grade frame={frame} />
      <Overlays st={st} style={style} frameInShot={frameInShot} text={line.text} cta={cta} title={title} />
      {dip > 0 && <AbsoluteFill style={{ background: "#05060d", opacity: dip }} />}
      {flash > 0 && <AbsoluteFill style={{ background: flashColor, opacity: flash }} />}
    </AbsoluteFill>
  );
};
