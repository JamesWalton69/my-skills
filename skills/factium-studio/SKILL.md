---
name: factium-studio
description: End-to-end 3D animated story Shorts studio for Factium / knowledgerium powered by headless Blender 4.4+/5.x Eevee, procedural rigged mannequins (CC0 UAL1_Standard.glb), Cloud API TTS (ElevenLabs + Deepgram Nova-2 alignment), Title Case #FFE042 active-word captions, -14 LUFS mastering, Cloudinary upload, Activepieces queue sync, and Buffer publishing. Use whenever asked to plan, script, animate, render, verify, queue, or publish Factium Blender 3D Shorts.
---

# Factium Studio (`factium-studio`)

Self-contained agent skill for building, verifying, queueing, and publishing **narrated 3D animated story Shorts in headless Blender** (`1080×1920`, `45–59 s`, `-14 LUFS`, `<= 95 MB`) with zero external 3D asset purchases required (`add_mannequin()` uses the bundled CC0 `UAL1_Standard.glb` rig + 43 animations).

Read [`START_HERE.md`](START_HERE.md) for the operating manual, [`PROMPT.txt`](PROMPT.txt) for a copy-paste batch prompt, and [`knowledgerium/engine/ENGINE_GUIDE.md`](knowledgerium/engine/ENGINE_GUIDE.md) for the full Blender kit API reference.

## What's Included

| Path | Purpose |
|---|---|
| `START_HERE.md` | Complete autonomous A-to-Z workflow (Blender auto-find, Cloud VO, stills QA, render, `finish.py`, queue/verify) |
| `PROMPT.txt` | Ready copy-paste prompt template to request `N` new videos |
| `tools/brand_ops.py` | CLI: `check`, `next-serial`, `queue`, `publish`, `sync-table` (env-var sanitized) |
| `knowledgerium/.env.example` | Credential template (never commit real `.env` files) |
| `knowledgerium/details.csv.example` | Catalog CSV header template |
| `knowledgerium/engine/` | Full Blender toolkit (`scripts/kit.py`, `rig.py`, `vo_elevenlabs.py`, `captions.py`, `finish.py`, `find_blender.py`, `stills.py`, `assets/UAL1_Standard.glb`, `examples/`, `references/`, `templates/`) |

## Execution Contract (Strict A-to-Z — No Local Handoffs)

**You MUST execute EVERY step yourself on the current machine/sandbox:** research → fact-check → `script.md` → Cloud API voiceover (`vo_elevenlabs.py`) → procedural Blender `story.py` → `build` + QA stills inspection → **full `1080×1920` headless Blender render** → `finish.py` (Title Case `#FFE042` captions + `-14 LUFS` + `<= 95 MB`) → visual contact-sheet inspection → Cloudinary upload → update `details.csv` + Activepieces queue table.

- **Never** return a source-only `.zip`, partial batch, or "extract and run locally" instructions.
- **Auto-discovered credentials:** `tools/brand_ops.py` locates `knowledgerium/.env`, `knowledgerium.env`, `./.env`, `/mnt/data/.env`, or env vars (`CLOUDINARY_*`, `BUFFER_API_KEY`, `ACTIVEPIECES_API_KEY`, `ELEVENLABS_API_KEY*`, `DEEPGRAM_API_KEY`, `DISCORD_WEBHOOK_URL`, `AP_PROJECT_ID`, `AP_TABLE_ID`). Never print secret values.
- **Cloud voices ONLY:** Always use `knowledgerium/engine/scripts/vo_elevenlabs.py` (ElevenLabs primary + Deepgram Aura-2 failover + Nova-2 alignment). Never use local Kokoro (`voiceover.py`).
- **Cross-platform Blender:** Detect via `python knowledgerium/engine/scripts/find_blender.py`. On headless Linux VPS without a display server, run Blender via `xvfb-run -a` (or EGL when GPU drivers are present).

## Quick Workflow ("Make N Videos")

1. **Setup (once):** Blender `4.4+` (tested on `5.3`), Python `3.10+` (`Pillow` optional for tile sheets), `ffmpeg`/`ffprobe`, copy `knowledgerium/.env.example` → `knowledgerium/.env` and `knowledgerium/details.csv.example` → `knowledgerium/details.csv`. Set `AP_PROJECT_ID` / `AP_TABLE_ID` when syncing Activepieces.
2. **Pre-flight:**
   ```bash
   python knowledgerium/engine/scripts/find_blender.py
   python tools/brand_ops.py check --brand knowledgerium
   python tools/brand_ops.py next-serial --brand knowledgerium
   ```
3. **Script & Cloud VO (`< 60 s`):**
   ```bash
   python knowledgerium/engine/scripts/vo_elevenlabs.py episodes/<slug>/script.md --out episodes/<slug> --speed 1.14
   ```
4. **Build, QA Stills, Render & Finish:**
   ```bash
   BLENDER=$(python knowledgerium/engine/scripts/find_blender.py)
   "$BLENDER" -b --factory-startup -P episodes/<slug>/story.py -- episodes/<slug>/out build
   "$BLENDER" -b episodes/<slug>/out/scene.blend -P knowledgerium/engine/scripts/stills.py -- episodes/<slug>/out/stills <t1> <t2> ...
   # Visually inspect stills, fix exposure/framing/water reflections, then:
   "$BLENDER" -b --factory-startup -P episodes/<slug>/story.py -- episodes/<slug>/out/final final
   python knowledgerium/engine/scripts/finish.py episodes/<slug>/out/final episodes/<slug>/<slug>.mp4 --vo episodes/<slug>/vo.mp3 --timing episodes/<slug>/vo_timing.json --mix episodes/<slug>/mix.json --sheet
   ```
5. **Upload & Queue:**
   ```bash
   python tools/brand_ops.py queue --brand knowledgerium --file episodes/<slug>/<slug>.mp4 --title "<Title>" --style blender-3d --caption "<Caption>"
   ```

## Security

No `.env` files, API keys, webhooks, cloud names, personal emails, or private Activepieces IDs are included in this skill.
