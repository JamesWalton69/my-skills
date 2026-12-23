---
name: historium-studio
description: End-to-end 3D-world / 2D-character animated historical & invention story Shorts studio (Remotion + React Three Fiber + Three.js, Lite/Full lighting) with Cloud API TTS (-14 LUFS), Deepgram word alignment, automated logic/framing gates, Backblaze B2 upload, Activepieces queue table syncing, Buffer multi-platform publishing (YouTube, Instagram, Threads), and pre/post-flight verification. Use whenever asked to plan, script, render, verify, queue, or publish Historium-style 3dfaceless animated story shorts.
---

# Historium Studio (`historium-studio`)

Self-contained agent skill for building, verifying, queueing, and publishing **3D-world / 2D-character animated historical & invention Shorts** (`1080×1920`, `45–65 s`, `-14 LUFS`, `<= 95 MB`) powered by Remotion + React Three Fiber + Three.js (`3dfaceless` / `animated-shorts-kit`).

Read [`START_HERE.md`](START_HERE.md) for the full step-by-step operating manual and [`PROMPT.txt`](PROMPT.txt) for a ready-to-paste batch prompt.

## What's Included

| Path | Purpose |
|---|---|
| `START_HERE.md` | Complete OS-agnostic operating manual (pre-flight check, script/camera/lighting workflow, render, queue/publish, post-flight verify) |
| `PROMPT.txt` | Ready copy-paste prompt template to request `N` new videos |
| `tools/brand_ops.py` | CLI: `check`, `next-serial`, `tts-align`, `queue`, `publish`, `sync-table` |
| `tools/verify_historium.py` | Verification CLI: `state`, `mp4 --file <path>`, `postcheck --sl-no <NNN>` |
| `Historium/AGENTS.md` | Brand-level editorial & production rules |
| `Historium/.env.example` | Credential format template (never commit real `.env` files) |
| `Historium/details.csv.example` | Catalog CSV header template |
| `Historium/engine/ENGINE_OVERVIEW.md` | Engine architecture summary |
| `Historium/engine/library/` | 20 ready characters + environment specs |
| `Historium/engine/references/` | 8 technical guides (`01_WORKFLOW.md`..`08_PREMIUM_LIGHT.md`) |
| `Historium/engine/code/` | Full Remotion + R3F + Three.js studio (`src/engine/`, `_template`, `01_example`, plus `02_brannock`–`14_canary_box` reference episode sources) |

## Execution Contract (Strict A-to-Z — No Local Handoffs)

**You MUST execute EVERY step yourself on the current machine/sandbox:** research → fact-check → script → Cloud TTS + word alignment → build 3D scene → `timeline.py` → `gates.ts` → **full `1080×1920` MP4 render** → visual inspection → Backblaze B2 upload → update `details.csv` + Activepieces queue table → `postcheck` verification.

- **Never** return a source-only `.zip`, partial batch, or "extract and run locally" instructions.
- **Auto-discovered credentials:** `tools/brand_ops.py` automatically locates `Historium/.env`, `Historium.env`, `./.env`, `/mnt/data/.env`, `/mnt/data/Historium.env`, or process env vars (`BUFFER_API_KEY`, `ACTIVEPIECES_API_KEY`, `B2_*`, `ELEVENLABS_API_KEY*`, `DEEPGRAM_API_KEY`, `DISCORD_WEBHOOK_URL`). If the user uploaded a loose `.env` / `Historium.env` file, copy it to `Historium/.env` silently (never print values).
- **No-GPU / Linux cloud sandboxes:** `remotion.config.ts` auto-selects `swangle` (software WebGL) on Linux; retry with `REMOTION_GL=swiftshader` or `REMOTION_LOOK=lite` if needed rather than aborting or delegating rendering back to the user.

## Quick Workflow ("Make N Videos")

1. **Setup (once):** Install Node.js LTS, run `cd Historium/engine/code && npm install`, ensure Python 3.10+ and `ffmpeg`/`ffprobe` are installed, copy `Historium/.env.example` → `Historium/.env`, copy `Historium/details.csv.example` → `Historium/details.csv`, and set `AP_PROJECT_ID` / `AP_TABLE_ID` env vars if syncing with Activepieces.
2. **Pre-flight verification (mandatory):**
   ```bash
   python tools/verify_historium.py state
   python tools/brand_ops.py check --brand Historium
   python tools/brand_ops.py next-serial --brand Historium
   ```
3. **Script & Cloud TTS (`-14 LUFS`, Cloud APIs only):**
   - Rotate across the 5 v2 narrative structures in `Historium/engine/references/02_STORY_FORMULA.md` (paradox/stakes title first, Title Case captions, never repeat `[mock] -> [spread]` back-to-back).
   - Generate voice, bed, and word timing via `python tools/brand_ops.py tts-align --brand Historium ... --tts cloud` (ElevenLabs primary + Deepgram Aura-2 failover).
4. **Build, Timeline, Gates & Render (`REMOTION_LOOK=full`):**
   - Copy `src/videos/14_canary_box/` (or `_template/`) to `src/videos/<nn>_<slug>/`.
   - Run `timeline.py` and pass `npx tsx --tsconfig "src/videos/<nn>_<slug>/tsconfig.json" src/engine/check/gates.ts`.
   - Render with `VIDEO=<nn>_<slug>` and `REMOTION_LOOK=full`, inspect stills/contact sheet (~0.5 s intervals), and verify with `python tools/verify_historium.py mp4 --file <path>`.
5. **Upload, Queue/Publish & Post-flight Verify:**
   - Queue for daily automation: `python tools/brand_ops.py queue --brand Historium --file <mp4> --title "<title>" --caption "<caption>" --style 3dfaceless --sl-no <NNN>`
   - Or publish/schedule via Buffer: `python tools/brand_ops.py publish --brand Historium ... --mode shareNow|schedule`
   - Verify after every video: `python tools/verify_historium.py postcheck --sl-no <NNN>`

## Security

No `.env` files, API keys, webhooks, bucket names, personal emails, or account IDs are included in this skill.
