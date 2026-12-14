// Props written by pipeline/build_part.py and pipeline/compile_series.py.

export type Word = { w: string; from: number; to: number };

// A cut inside a line: from this frame the picture switches to `shot` (until the next cut).
export type Cut = { from: number; shot: string; p: Record<string, any> };

export type Line = {
  text: string;
  shot: string; // a shot name from the world's shot library (see worlds/rank/shots.ts)
  p: Record<string, any>;
  role: "story" | "recap" | "cta";
  from: number; // frame the line starts being spoken
  to: number; // frame it ends
  shotTo?: number; // frame the last shot of this line ends (next line's start)
  cuts?: Cut[]; // extra cuts inside the line, in frames (first cut is the line's own shot)
  words: Word[];
};

export type Style = {
  accent: string;
  accent2: string;
  danger: string;
  captionKeys: string[];
};

export type PartProps = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  world: string;
  style: Style;
  series: { title: string; part: number; totalParts: number; next: number | null };
  cta: { youtube: string; nextPart: string; channel: string };
  showBadge: boolean;
  hook?: string; // big on-screen hook text for the first seconds
  audio: string | null; // path inside public/
  lines: Line[];
};

// One block of a compilation: lines + where it sits on the long timeline.
export type CompSegment = {
  kind: "coldOpen" | "intro" | "part" | "epilogue" | "outro";
  from: number; // frame on the compilation timeline
  durationInFrames: number;
  chapter?: string; // shown as a chapter card when set
  lines: Line[]; // frames are relative to the segment start
};

export type CompilationProps = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  world: string;
  style: Style;
  title: string;
  channel: string;
  audio: string | null;
  segments: CompSegment[];
};
