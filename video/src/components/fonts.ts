import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Both fonts are SIL Open Font License (see public/fonts/OFL-*.txt), bundled so renders never hit the network.
export const DISPLAY = "Anton";
export const ROUND = "Fredoka";
export const MONO = "JetBrains Mono";

loadFont({ family: DISPLAY, url: staticFile("fonts/Anton.woff2"), weight: "400" });
loadFont({ family: MONO, url: staticFile("fonts/JetBrainsMono-ExtraBold.woff2"), weight: "800" });
loadFont({ family: ROUND, url: staticFile("fonts/Fredoka-Bold.woff2"), weight: "700" });
