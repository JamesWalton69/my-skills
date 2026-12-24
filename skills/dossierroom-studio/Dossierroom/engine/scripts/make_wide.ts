import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { StorySchema } from "../src/schema.js";
import { buildTimeline } from "../src/timeline.js";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const flag = (k: string) => args.includes(k);
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("usage: tsx scripts/make_wide.ts <story.json> [--stills] [--preview]");
  process.exit(1);
}

const storyPath = path.resolve(root, file);
const story = StorySchema.parse(JSON.parse(fs.readFileSync(storyPath, "utf8")));
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const slug = slugify(story.title) || path.basename(storyPath, ".json");
const outDir = path.join(root, "out", slug);
fs.mkdirSync(outDir, { recursive: true });
const log = (s: string) => console.log(`▸ ${s}`);
const totalWords = story.shots.reduce((n, s) => n + s.say.split(/\s+/).filter(Boolean).length, 0);
log(`"16:9 ${story.title}" — ${story.shots.length} shots, ${totalWords} words`);

const timelinePath = path.join(outDir, "timeline.json");
const python = fs.existsSync("C:\\Python312\\python.exe") ? "C:\\Python312\\python.exe" : "python";
let timeline: ReturnType<typeof buildTimeline>;
if (flag("--skip-tts") && fs.existsSync(timelinePath)) {
  timeline = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
} else {
  if (!flag("--skip-tts")) {
    execFileSync(python, [path.join(root, "scripts", "tts.py"), storyPath, outDir, story.voice, story.rate], { stdio: "inherit" });
  }
  const wordsPath = path.join(outDir, "words.json");
  const voicePath = path.join(outDir, "voice.json");
  const words = JSON.parse(fs.readFileSync(fs.existsSync(wordsPath) ? wordsPath : voicePath, "utf8"));
  const pubWav = path.join(root, "public", "narration", `${slug}.wav`);
  const audioFile = fs.existsSync(pubWav) ? `narration/${slug}.wav` : null;
  timeline = buildTimeline(story, words, audioFile, null);
}
const chromiumOptions = { gl: (process.env.REMOTION_GL || (process.platform === "linux" ? "swangle" : "angle")) as "angle" | "swangle" | "swiftshader" | "egl" | "vulkan" | "angle-egl" };
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir: path.join(root, "public") });
const inputProps = timeline as unknown as Record<string, unknown>;
const composition = await selectComposition({ serveUrl, id: "Story16x9", inputProps, chromiumOptions });

if (flag("--stills")) {
  const dir = path.join(outDir, "stills-16x9");
  fs.mkdirSync(dir, { recursive: true });
  for (const s of timeline.shots) {
    const f = s.from + Math.floor(s.duration * 0.6);
    const out = path.join(dir, `shot${String(s.index).padStart(2, "0")}.png`);
    await renderStill({ composition, serveUrl, frame: f, output: out, inputProps, scale: 0.5, chromiumOptions });
  }
  log(`stills-16x9 → ${path.relative(root, dir)}`);
  process.exit(0);
}

const rawOut = path.join(outDir, "raw-16x9.mp4");
const preview = flag("--preview");
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: rawOut, inputProps, chromiumOptions,
  scale: preview ? 0.5 : 1, crf: preview ? 28 : 18, audioBitrate: "192k", concurrency: 2,
});
const ffmpeg = execFileSync(python, ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"]).toString().trim();
const final = path.join(outDir, `${slug}-16x9${preview ? "-preview" : ""}.mp4`);
execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-i", rawOut, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.0:LRA=7", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", final]);
fs.rmSync(rawOut);
log(`done → ${path.relative(root, final)}`);
void pathToFileURL;
