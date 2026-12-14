import { Config } from "@remotion/cli/config";

// Software WebGL works everywhere (no GPU needed). On a machine with a GPU, "angle" is faster.
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
