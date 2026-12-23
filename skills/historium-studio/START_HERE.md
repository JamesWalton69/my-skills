# Historium Studio Kit — Complete Agent Operating Manual

This self-contained kit lets **any AI agent** plan, script, voice, animate, render, verify, upload, and log **Historium HQ** (`3dfaceless` / `animated-shorts-kit`) YouTube Shorts, Instagram Reels, and Threads posts end-to-end.

> **Security Note:** Real API keys are intentionally **excluded** from this `.zip`. To enable Cloud TTS, Backblaze B2 uploads, Buffer publishing, Activepieces table sync, and Discord alerts, copy your real `Historium/.env` into `Historium/.env` (matching `Historium/.env.example`) before running `tts-align`, `queue`, `publish`, or live `check`. Never print `.env` values.

---

## 1. Brand Identity & Live Targets

| Property | Value |
|---|---|
| Brand Key / Folder | `Historium` |
| YouTube | **Historium HQ** (`YOUR_YOUTUBE_CHANNEL_ID`, `@your-channel-handle`) |
| Instagram / Threads | `@your-brand-handle` |
| Engine | `3dfaceless` (`animated-shorts-kit`: Remotion + React Three Fiber + Three.js + 2D chars on 3D toon sets) |
| Object Storage | Backblaze B2 S3 bucket `YOUR_B2_BUCKET` (`s3.REGION.backblazeb2.com`, prefix `Historium/`) |
| Activepieces Project | `Historium's Project` (`YOUR_AP_PROJECT_ID`) |
| Activepieces Table | `Historium Shorts Queue` (`YOUR_AP_TABLE_ID`) |
| Daily Publisher Flow | `YOUR_AP_FLOW_ID` (*7:00 PM IST*, `ENABLED`) — picks lowest `sl_no` row with `status=ready`, `done!=yes` |
| Output Naming | `Historium/videos/clips###.mp4` (`1080×1920`, `<= 95 MB`, `-14 LUFS`, 45–65 s) |

### What Actually Works (Month-1 Data)
- **`3dfaceless` is Historium's moat:** `23.8s` IG avg watch time (2×+ higher than clipping/legacy brands), `2.12%` YT like rate, `592` IG avg views, `549` YT avg views.
- Keep camera holds **`<= 2.5s`**, keep motion in ~90% of frames, keep captions in **natural Title/Sentence Case** (never `.toLowerCase()`), and lead every YouTube title with the **paradox, puzzle, or concrete stakes** — never `Person — Object`.

---

## 2. Folder Layout

```text
Historium-Studio-Kit/
├── START_HERE.md                  <- You are here (master guide)
├── PROMPT.txt                     <- Copy-paste prompt for the user
├── tools/
│   ├── brand_ops.py               <- CLI: check, next-serial, tts-align, queue, publish, sync-table
│   └── verify_historium.py        <- CLI: state, mp4, postcheck
└── Historium/
    ├── AGENTS.md                  <- Brand-specific notes
    ├── details.csv                <- Local catalog snapshot (always reconcile live first!)
    ├── .env.example               <- Credential format template (drop real .env here)
    ├── assets/                    <- Brand avatar & banner
    ├── videos/                    <- Save final clips###.mp4 here
    └── engine/
        ├── SKILL.md               <- Engine overview
        ├── library/               <- 20 characters + environment specs
        ├── references/            <- 01_WORKFLOW..08_PREMIUM_LIGHT (MUST read 02, 03, 06, 08)
        └── code/
            ├── package.json       <- Run `npm install` once here
            ├── remotion.config.ts <- Uses VIDEO & REMOTION_LOOK env vars
            ├── public/            <- Put `<nn>_<slug>/voice.wav` and `bed.wav` here
            └── src/
                ├── engine/        <- Shared studio engine (do NOT fork per video)
                └── videos/        <- `_template`, `01_example`, + `02_brannock`..`14_canary_box`
```

---

## 3. Prerequisites (One-Time Setup)

1. **Node.js LTS (v20+ / v22+)** + `cd Historium/engine/code && npm install`
2. **Python 3.10+** + `ffmpeg` & `ffprobe` on `PATH`
   - Optional: `pip install pillow` (for `sheet.py` contact sheets)
3. **Credentials:** Place your real `Historium/.env` at `Historium/.env`.

---

## 4. Mandatory Workflow: "Make N Videos"

Follow this exact loop for every video requested. **Never skip Step 1 (Pre-Flight Verification) or Step 7 (Post-Flight Verification).**

### Step 1 — Pre-Flight Verification (What's Done, What's Uploaded, Next Serial)
Run from the kit root (`Historium-Studio-Kit/`):

```bash
python tools/verify_historium.py state
python tools/brand_ops.py check --brand Historium
python tools/brand_ops.py next-serial --brand Historium
```

- Read `safe_next_sl_no` (e.g. `014` → `clips014.mp4`) and `next_episode_folder_prefix` (e.g. `15` → `src/videos/15_<slug>/`).
- **Always use the highest number across BOTH `details.csv` AND Activepieces `Historium Shorts Queue`** (`safe_next_sl_no`). Never overwrite or reuse a serial.
- **Check `used_titles` and `existing_episode_folders`:** never repeat any previously covered invention or person.
- If `csv_vs_ap_mismatches` is non-empty, inspect and resolve before queuing new rows.

### Step 2 — Read Engine Rules & Plan Topics
Read before writing scripts:
- `Historium/engine/references/02_STORY_FORMULA.md` (hook, arc, **v2 5-structure rotation**)
- `Historium/engine/references/03_CAMERA_GRAMMAR.md` (camera holds `<= 2.5s`, travel instead of cut)
- `Historium/engine/references/06_CHECKS.md` (hard gates)
- `Historium/engine/references/08_PREMIUM_LIGHT.md` (`REMOTION_LOOK=full`)
- Copy patterns from recent episodes: `src/videos/14_canary_box/` and `src/videos/13_hanway/` (and `_template/`).

**Topic & Script Checklist:**
1. Fact-check every date, number, and name against real history.
2. Rotate across the 5 v2 structures (never repeat `[mock] -> [spread]` back-to-back):
   - Mystery / forensics first
   - Rivalry / race against disaster
   - Butterfly-effect chain reaction
   - Impossible constraint / cover-up
   - Contrarian flip
3. **Length:** 45–65 s (~145–230 words, `3.3–3.8` words/s). One-sentence contradiction hook; **no** "once upon a time" or year-first opener. End 0.1–0.5 s after the final punchline (no "subscribe").
4. **Title:** Paradox/anomaly/stakes first, natural Title Case (`<= 100` chars).
5. **Caption:** Engaging 2–3 line summary + `#history #science #inventions #didyouknow #historium #shorts`.

### Step 3 — Generate Cloud Voiceover (`-14 LUFS`), Bed & Word Timing
Create `Historium/engine/code/src/videos/<nn>_<slug>/script.txt` with `[shotname]` markers (see `14_canary_box/script.txt`).

**Cloud API voices ONLY** (ElevenLabs primary → automatic Deepgram Aura-2 failover + Deepgram Nova-2 word alignment). **Never** use local `edge-tts` or Kokoro.

```bash
python tools/brand_ops.py tts-align \
  --brand Historium \
  --script "Historium/engine/code/src/videos/<nn>_<slug>/script.txt" \
  --out-dir "Historium/engine/code/public/<nn>_<slug>" \
  --words-out "Historium/engine/code/src/videos/<nn>_<slug>/words.json" \
  --tts cloud
```

### Step 4 — Build Episode, Generate Timeline & Run Automated Gates
Copy `Historium/engine/code/src/videos/14_canary_box/` (or `_template/`) → `Historium/engine/code/src/videos/<nn>_<slug>/`.
Update:
- `set.tsx` (`AUDIO` → `'<nn>_<slug>/voice.wav'` and `'<nn>_<slug>/bed.wav'`, plus props/set)
- `stage.ts` (staging, paths, gaze, cast from `engine/library/characters/`)
- `takes.ts` (continuous camera moves, holds `<= 2.5s`)
- `look.ts` & `solids.ts`

Then inside `Historium/engine/code/`:

```bash
python src/engine/tools/timeline.py \
  "src/videos/<nn>_<slug>/script.txt" \
  "src/videos/<nn>_<slug>/words.json" \
  "public/<nn>_<slug>/voice.wav" \
  "src/videos/<nn>_<slug>/timeline.ts"

npx tsx --tsconfig "src/videos/<nn>_<slug>/tsconfig.json" src/engine/check/gates.ts
```

**Do NOT render until `gates.ts` passes cleanly.**

### Step 5 — Visual Still Check & Full 1080p Render
Always set **both** `VIDEO=<nn>_<slug>` and `REMOTION_LOOK=full` (otherwise Remotion falls back to `01_example` / `lite`).

**Linux / macOS (bash):**
```bash
cd Historium/engine/code
VIDEO="<nn>_<slug>" REMOTION_LOOK=full npx remotion still src/index.ts Preview "out/<slug>_still.png" --frame=60
VIDEO="<nn>_<slug>" REMOTION_LOOK=full npx remotion render src/index.ts Video "out/<slug>_1080p.mp4" --codec h264 --concurrency=1 --timeout=300000
```

**Windows (PowerShell):**
```powershell
cd Historium/engine/code
$env:VIDEO="<nn>_<slug>"; $env:REMOTION_LOOK="full"
npx remotion still src/index.ts Preview "out/<slug>_still.png" --frame=60
npx remotion render src/index.ts Video "out/<slug>_1080p.mp4" --codec h264 --concurrency=1 --timeout=300000
```

Then visually inspect stills (and a contact sheet every ~0.5 s using `src/engine/tools/sheet.py` or `ffmpeg`) — confirm:
- No props floating/sinking, no camera inside heads/walls, legible Title Case captions centered safely above bottom UI.
- Frame `0–1.5s` is visually compelling (acts as your Shorts/Reels cover!).

Then verify the rendered MP4 technically:
```bash
python tools/verify_historium.py mp4 --file "Historium/engine/code/out/<slug>_1080p.mp4"
```

### Step 6 — Upload, Write the Next Table Rows & Queue (or Publish)
> **Default for `N >= 1` videos:** Use **`queue`** so the live `7:00 PM IST` Activepieces flow (`YOUR_AP_FLOW_ID`) publishes strictly **1 video/day** automatically!

```bash
python tools/brand_ops.py queue \
  --brand Historium \
  --file "Historium/engine/code/out/<slug>_1080p.mp4" \
  --title "Your Paradox-First Title" \
  --caption "Your full caption #history #science #inventions #didyouknow #historium #shorts" \
  --style 3dfaceless \
  --sl-no <NNN>
```

What `queue` does automatically in one step:
1. Auto-compresses to `<= 95 MB` if oversized and saves `Historium/videos/clips<NNN>.mp4`.
2. Uploads to Backblaze B2 S3 (`YOUR_B2_BUCKET/Historium/clips<NNN>.mp4`).
3. Upserts the row in **`Historium/details.csv`** (`status=ready, done=no`).
4. Upserts the next row in **Activepieces `Historium Shorts Queue` (`YOUR_AP_TABLE_ID`)** with `media_url`, `status=ready`, `done=no`.
5. Sends a Discord alert.

Only use `publish` when the user explicitly asks to **post immediately** or **schedule directly in Buffer**:
- Immediate single post: `python tools/brand_ops.py publish --brand Historium --file ... --mode shareNow` *(enforces strict 1/day IST + 24h rolling gap across YT+IG+Threads!)*
- Schedule specific slots: `python tools/brand_ops.py publish --brand Historium --file ... --mode schedule --schedule-at "2026-12-28T13:30:00Z"`

### Step 7 — Mandatory Post-Flight Verification
After **every** video uploaded/queued/published:

```bash
python tools/verify_historium.py postcheck --sl-no <NNN>
```

Confirm `"ok": true`, `"local_mp4_exists": true`, `"in_details_csv": true`, `"in_activepieces": true`, and `"ap_has_media_url": true`.
When finished with the whole batch, run `python tools/verify_historium.py state` one last time and report a clean table of:
- `sl_no` (`clips###.mp4`)
- Episode folder (`<nn>_<slug>`)
- Title + narrative structure used
- Duration, resolution, size MB, LUFS
- `details.csv` + Activepieces `Historium Shorts Queue` + B2/Buffer status!

---

## 5. If Rendering in a Cloud Sandbox Without GPU
If your environment cannot run Remotion headless Chromium WebGL fast enough to render full 1080p MP4s, still execute Steps 1–4 (verify live state, research/fact-check, script, Cloud TTS + `words.json`, build `src/videos/<nn>_<slug>/`, run `gates.ts`), generate preview stills if possible, and hand back the episode source files + exact local `render` & `brand_ops.py queue` commands so the user can render locally in seconds. **Never claim a video was rendered or uploaded unless you actually verified the MP4 and `postcheck` JSON.**
