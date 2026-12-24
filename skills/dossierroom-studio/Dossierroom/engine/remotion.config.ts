import { Config } from "@remotion/cli/config";

type GlRenderer = "swangle" | "angle" | "egl" | "swiftshader" | "vulkan" | "angle-egl";
const glOverride = process.env.REMOTION_GL as GlRenderer | undefined;
if (glOverride) {
  Config.setChromiumOpenGlRenderer(glOverride);
} else if (process.platform === "darwin" || process.platform === "win32") {
  // GPU acceleration (Metal on macOS, Direct3D on Windows).
  Config.setChromiumOpenGlRenderer("angle");
} else {
  // Headless Linux / CPU-only fallback: SwiftShader-on-ANGLE.
  Config.setChromiumOpenGlRenderer("swangle");
}

Config.setDelayRenderTimeoutInMilliseconds(300000);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setConcurrency(null);
