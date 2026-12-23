import {Config} from '@remotion/cli/config';
import path from 'path';
import webpack from 'webpack';
type GlRenderer = 'swangle' | 'angle' | 'egl' | 'swiftshader' | 'vulkan' | 'angle-egl';
const glOverride = process.env.REMOTION_GL as GlRenderer | undefined;
if (glOverride) {
  Config.setChromiumOpenGlRenderer(glOverride);
} else if (process.platform === 'darwin' || process.platform === 'win32') {
  // GPU acceleration (Metal on macOS, Direct3D on Windows).
  Config.setChromiumOpenGlRenderer('angle');
} else {
  // Headless Linux / cloud sandbox without GPU: software WebGL via SwiftShader-on-ANGLE.
  Config.setChromiumOpenGlRenderer('swangle');
}
// Allow generous timeout for complex 3D street frames (shadow map, textures, post effects), especially on CPU/software WebGL.
Config.setDelayRenderTimeoutInMilliseconds(300000);
// @story = src/videos/<VIDEO>.
// LIGHT: REMOTION_LOOK=lite (default) | full. "full" swaps engine/chars for engine/chars_full (face light + brush line weight).
Config.overrideWebpackConfig((c) => {
  const v = process.env.VIDEO || '01_example';
  const full = process.env.REMOTION_LOOK === 'full';
  const plugins = full ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|\/)chars\/(rig|charparts|faceLight)$/, (r: any) => { r.request = r.request.replace(/chars\/(rig|charparts|faceLight)$/, 'chars_full/$1'); })] : c.plugins;
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/videos', v)}}};
});
