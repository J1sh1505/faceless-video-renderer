// QA stills without re-bundling for every frame.
//   node scripts/stills.mjs <Composition> <props.json> <outDir> <frame,frame,...> [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [comp, propsFile, outDir, framesArg, scaleArg] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(propsFile, "utf8"));
const browserExecutable = process.env.REMOTION_BROWSER || (fs.existsSync("/opt/pw-browsers/chromium_headless_shell") ? "/opt/pw-browsers/chromium_headless_shell" : null);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id: comp, inputProps, browserExecutable, chromiumOptions });
fs.mkdirSync(outDir, { recursive: true });
for (const f of framesArg.split(",").map(Number)) {
  const output = path.join(outDir, `f${String(f).padStart(5, "0")}.jpg`);
  await renderStill({ serveUrl, composition, inputProps, frame: f, output, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scaleArg || 0.5), browserExecutable, chromiumOptions });
  console.log(output);
}
