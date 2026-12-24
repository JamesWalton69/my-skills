---
name: dossierroom-studio
description: End-to-end BEANMEN animated story Shorts studio for Dossier Room (Remotion + React Three Fiber hybrid 3D/2D sets, Montserrat active-word yellow captions, Cloud API TTS with Deepgram alignment, -14 LUFS mastering, title-hook linter, Cloudinary upload, Activepieces queue sync, and Buffer publishing). Use whenever asked to plan, script, render, verify, queue, or publish Dossier Room BEANMEN Shorts.
---

# Dossier Room Studio (`dossierroom-studio`)

Self-contained agent skill for building, verifying, queueing, and publishing **BEANMEN animated Shorts** (`1080×1920`, `45–75 s`, `-14 LUFS`, `<= 95 MB`) powered by Remotion + React Three Fiber + Three.js.

Read [`START_HERE.md`](START_HERE.md) for the operating manual and [`PROMPT.txt`](PROMPT.txt) for a ready-to-paste batch prompt.

## What's Included

| Path | Purpose |
|---|---|
| `START_HERE.md` | Complete autonomous A-to-Z workflow (setup, hook linting, rendering, upload, queue/publish, verification) |
| `PROMPT.txt` | Ready copy-paste prompt template to request `N` new videos |
| `tools/brand_ops.py` | CLI: `check`, `next-serial`, `queue`, `publish`, `sync-table` (env-var sanitized) |
| `Dossierroom/.env.example` | Credential template (never commit real `.env` files) |
| `Dossierroom/details.csv.example` | Catalog CSV header template |
| `Dossierroom/engine/` | Full Remotion + R3F BEANMEN engine (`src/`, `scripts/`, `locations/`, `stories/`, `public/music/`, `public/sfx/`) |

## Execution Contract (Strict A-to-Z — No Local Handoffs)

**You MUST execute EVERY step yourself on the current machine/sandbox:** research → fact-check → `check_hook.py` title lint → story JSON → Cloud TTS + word alignment → **full `1080×1920` MP4 render** → visual contact-sheet inspection → auto-compress `<= 95 MB` → Cloudinary upload → update `details.csv` + Activepieces queue table.

- **Never** return a source-only `.zip`, partial batch, or "extract and run locally" instructions.
- **Auto-discovered credentials:** `tools/brand_ops.py` locates `Dossierroom/.env`, `Dossierroom.env`, `./.env`, `/mnt/data/.env`, or env vars (`CLOUDINARY_*`, `BUFFER_API_KEY`, `ACTIVEPIECES_API_KEY`, `ELEVENLABS_API_KEY*`, `DEEPGRAM_API_KEY`, `DISCORD_WEBHOOK_URL`, `AP_PROJECT_ID`, `AP_TABLE_ID`). Never print secret values.
- **Cloud voices ONLY:** `scripts/tts.py` calls `brand_ops.cloud_tts_synthesize()` (ElevenLabs primary → Deepgram Aura-2 failover + Nova-2 word timestamps). Never use local `edge-tts` or Kokoro.
- **Headless Linux VPS support:** `remotion.config.ts`, `scripts/make.ts`, `scripts/make_wide.ts`, and `scripts/locations.ts` auto-select `swangle` software WebGL on Linux (`REMOTION_GL` env override available, `angle` on Windows/macOS).

## Quick Workflow ("Make N Videos")

1. **Setup (once):** Node.js LTS (`20+`/`22+`), `cd Dossierroom/engine && npm install`, Python `3.10+`, `ffmpeg`/`ffprobe`, copy `Dossierroom/.env.example` → `Dossierroom/.env` and `Dossierroom/details.csv.example` → `Dossierroom/details.csv`. Set `AP_PROJECT_ID` / `AP_TABLE_ID` when syncing Activepieces.
2. **Pre-flight:**
   ```bash
   python tools/brand_ops.py check --brand Dossierroom
   python tools/brand_ops.py next-serial --brand Dossierroom
   ```
3. **Hook lint (mandatory):** Every title must pass `check_hook.py` (bans horror words, enforces `What/Why/How/Could/Who/When/Would/If` or `?`, `<= 100` chars):
   ```bash
   python Dossierroom/engine/scripts/check_hook.py "Why Warships Were Painted Like Zebras"
   ```
4. **Render:**
   ```bash
   cd Dossierroom/engine
   npm run make -- stories/<slug>.json
   ```
   Extract a contact sheet via `ffmpeg` and visually inspect every frame (framing, props, `#ffe042` active-word captions).
5. **Upload & Queue:**
   ```bash
   python tools/brand_ops.py queue --brand Dossierroom --file Dossierroom/engine/out/<slug>/<slug>.mp4 --title "<Title>" --style beanmen --caption "<Caption>"
   ```

## Security

No `.env` files, API keys, webhooks, cloud names, personal emails, or private Activepieces IDs are included in this skill.
