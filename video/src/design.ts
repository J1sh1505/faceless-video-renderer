// Design system for every video: one place for colours, type scale and card styles.
// Static look lives here; per-scene content (text, timings, shots) lives in the story file.
export const DS = {
  color: {
    caption: "#ffffff", captionKey: "#ffe23a",
    ink: "#0a0c18",
    paper: "#fff8e8",
    gold: "#ffd54a",
    danger: "#ff3b5c",
    system: "#5ee7ff",
    void: "#b45cff",
  },
  radius: { card: 28, pill: 999 },
  caption: { sizeVertical: 0.052, stroke: 0.0105, topVertical: 0.62 },
  // Rank letters get a fixed colour so a viewer learns the ladder.
  rank: { F: "#9aa0ac", C: "#c08cff", B: "#5aa8ff", A: "#4ade80", S: "#ffd54a", SS: "#ff9d3a", SSS: "#ff5a3a", Z: "#ff3b5c" } as Record<string, string>,
  // Camera: tiny handheld drift so no shot is ever dead still.
  drift: { pos: 0.07, look: 0.05, speed: 0.9 },
  // Grade: one cinematic finish on top of every world (3D or 2D).
  grade: { vignette: 0.42, grain: 0.07, bloom: 0.16 },
};
