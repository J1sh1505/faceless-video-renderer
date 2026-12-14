import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { SeriesPart } from "./SeriesPart";
import { Compilation } from "./Compilation";
import { CompilationProps, PartProps } from "./types";
import "./components/fonts";

// Size and length always come from the props the pipeline writes.
const meta: CalculateMetadataFunction<any> = ({ props }) => ({
  durationInFrames: props.durationInFrames, fps: props.fps, width: props.width, height: props.height,
});

const style = { accent: "#5ee7ff", accent2: "#b45cff", danger: "#ff3b5c", captionKeys: ["Z", "RANK", "SYSTEM"] };
const w = (text: string, from: number, to: number) => {
  const ws = text.split(" ");
  return ws.map((x, i) => ({ w: x, from: from + Math.round(((to - from) * i) / ws.length), to: from + Math.round(((to - from) * (i + 1)) / ws.length) }));
};

// Preview data for Remotion Studio (npm run studio). Real renders pass --props.
const demoPart: PartProps = {
  width: 1080, height: 1920, fps: 30, durationInFrames: 240, world: "rank", style,
  series: { title: "Example Series", part: 1, totalParts: 5, next: 2 },
  cta: { youtube: "Full story on YouTube", nextPart: "Comment PART 2", channel: "@YourChannel" },
  showBadge: true, audio: null,
  lines: [
    { text: "On your eighteenth birthday, the System gives you a rank.", shot: "hall_wide", p: {}, role: "story", from: 5, to: 100, shotTo: 120, words: w("On your eighteenth birthday, the System gives you a rank.", 5, 100) },
    { text: "Rank. Z.", shot: "rank_reveal", p: { letter: "Z", color: "#ff3b5c", glitch: true }, role: "story", from: 120, to: 170, shotTo: 240, words: w("Rank. Z.", 120, 170) },
  ],
};

const demoComp: CompilationProps = {
  width: 1920, height: 1080, fps: 30, durationInFrames: 240, world: "rank", style, title: "Example Series", channel: "@YourChannel", audio: null,
  segments: [{ kind: "part", from: 0, durationInFrames: 240, chapter: "I got Z", lines: demoPart.lines }],
};

export const Root: React.FC = () => (
  <>
    <Composition id="SeriesPart" component={SeriesPart as any} width={1080} height={1920} fps={30} durationInFrames={240}
      defaultProps={demoPart} calculateMetadata={meta} />
    <Composition id="Compilation" component={Compilation as any} width={1920} height={1080} fps={30} durationInFrames={240}
      defaultProps={demoComp} calculateMetadata={meta} />
  </>
);
