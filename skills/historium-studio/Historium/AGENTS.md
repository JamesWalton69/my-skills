# Historium (`Historium`) — Agent Instructions

> Read [../AGENTS.md](../AGENTS.md) first for workspace-wide rules.

## 1. Brand Identity & Channels (Brand 3 in `faceless-shorts`)
- **Brand Name:** Historium (`@your-brand-handle` on IG/Threads; `OLD_CHANNEL_NAME` on YouTube)
- **Focus:** Illustrated 3D-world historical & invention story shorts (e.g., Brannock, Upjohn, Bowser, Hubbell).
- **Buffer Account:** `YOUR_BUFFER_ACCOUNT_EMAIL` (`3/3` active channels: YouTube, Instagram, Threads)
- **Object Storage:** Backblaze B2 S3 (`YOUR_B2_BUCKET` @ `s3.REGION.backblazeb2.com`)
- **Activepieces Project & Table:** `Historium's Project` (`YOUR_AP_PROJECT_ID`) → `Historium Shorts Queue` (`YOUR_AP_TABLE_ID`)
- **Credentials:** Stored in `.env` (includes Activepieces, Backblaze B2 S3, Buffer, Baserow `YOUR_BASEROW_TABLE_ID`, Discord webhook, and voice keys; parsed automatically by `../tools/brand_ops.py`).

## 2. Editorial & Production Rules
- Follow `engine/references/02_STORY_FORMULA.md` (45–65 s, one-sentence hook, no "once upon a time" or year-first opening, fact-checked claims, unique story check against `details.csv` before writing).
- Check every shot with automated gates (`npm run gates`) and contact sheets (`~0.5 s` intervals) before finalizing.
- Final MP4s must be **`<= 95 MB`** and saved in `videos/clips###.mp4`.

## 3. Assigned Engine (`engine/` — `3dfaceless` / `animated-shorts-kit`)
- **Exclusivity:** `engine/` belongs exclusively to `Historium`.
- **Docs to Read Before First Render:**
  - `engine/SKILL.md`
  - `engine/references/01_WORKFLOW.md` through `08_PREMIUM_LIGHT.md`
  - `engine/code/CODE_README.md`

## 4. End-to-End Production & Direct Upload Workflow

1. **Session-Start Check & Next Serial:**
   ```powershell
   python "C:/Coding/Projects/Social_Media Channels/faceless-shorts/tools/brand_ops.py" check --brand Historium
   python "C:/Coding/Projects/Social_Media Channels/faceless-shorts/tools/brand_ops.py" next-serial --brand Historium
   ```
   *(Current highest `sl_no` is `004` — `clips001.mp4` is published, and `clips002.mp4`–`clips004.mp4` are uploaded to Backblaze B2 and queued in `Historium Shorts Queue` for the daily 4:00 PM IST workflow — so the next new video is `005` → `videos/clips005.mp4`.)*
2. **Script, Voiceover (`-14 LUFS`), Bed & Word Timing (`tools/brand_ops.py tts-align`):**
   - Create `engine/code/src/videos/<nn>_<slug>/` by copying `_template` or `02_brannock` (`_template` + `02_brannock` show the exact `tsconfig.json`, `set.tsx`, `stage.ts`, `look.ts` structure; there is NO working local TTS inside `engine/code/src/engine/tools/` because legacy `align.py` needs missing `pocketsphinx`).
   - Write `script.txt` with `[shotname]` markers (see `src/videos/02_brannock/script.txt`).
   - Generate `public/<nn>_<slug>/voice.wav` (`44100 Hz` mono `-14 LUFS`), `public/<nn>_<slug>/bed.wav`, and `words.json` strictly via Cloud API TTS (`ElevenLabs` `.env` keys with auto-failover to `Deepgram Aura-2` + `Deepgram Nova-2` alignment; local `edge-tts` disabled):
     ```powershell
     python "C:/Coding/Projects/Social_Media Channels/faceless-shorts/tools/brand_ops.py" tts-align --brand Historium --script "src/videos/<nn>_<slug>/script.txt" --out-dir "public/<nn>_<slug>" --words-out "src/videos/<nn>_<slug>/words.json"
     ```
   - Point `AUDIO` in `src/videos/<nn>_<slug>/set.tsx` to `'<nn>_<slug>/voice.wav'` and `'<nn>_<slug>/bed.wav'`.
3. **Generate Timeline, Verify Gates & Render Preview Still (`engine/code/`):**
   ```powershell
   python src/engine/tools/timeline.py "src/videos/<nn>_<slug>/script.txt" "src/videos/<nn>_<slug>/words.json" "public/<nn>_<slug>/voice.wav" "src/videos/<nn>_<slug>/timeline.ts"
   npx tsx --tsconfig "src/videos/<nn>_<slug>/tsconfig.json" src/engine/check/gates.ts
   $env:VIDEO="<nn>_<slug>"; $env:REMOTION_LOOK="full"; npx remotion still src/index.ts Preview out/<slug>_still.png --frame=60
   ```
   *(Always set `$env:VIDEO="<nn>_<slug>"` — otherwise `remotion.config.ts` defaults to `01_example`! Also avoid `npm run still:full` on Windows PowerShell because `package.json` uses POSIX env syntax.)*
4. **Render Final 1080p MP4:**
   ```powershell
   $env:VIDEO="<nn>_<slug>"; $env:REMOTION_LOOK="full"; npx remotion render src/index.ts Video "out/<slug>_1080p.mp4" --codec h264 --concurrency=1 --timeout=300000
   ```
5. **Publish Directly (Saves `videos/clips###.mp4` → Uploads to Backblaze B2 `YOUR_B2_BUCKET` with 7-day native download auth URL → Buffer YT+IG+Threads → Updates `details.csv` + Activepieces Table `YOUR_AP_TABLE_ID`):**
   ```powershell
   python "C:/Coding/Projects/Social_Media Channels/faceless-shorts/tools/brand_ops.py" publish --brand Historium --file "C:/Coding/Projects/Social_Media Channels/faceless-shorts/Historium/engine/code/out/<slug>_1080p.mp4" --title "Video Title" --caption "Full caption #shorts" --style 3dfaceless --mode shareNow
   ```
   - To publish an already-rendered file in `videos/` (e.g. `clips001.mp4`–`clips004.mp4`), pass `--file "C:/Coding/Projects/Social_Media Channels/faceless-shorts/Historium/videos/clips001.mp4"` (`brand_ops.py` auto-keeps serial `001`).
   - For multi-video batches, use `--mode schedule --schedule-at "<ISO>"` or `--mode queue` unless asked to publish all immediately.

## 5. Activepieces Workflows
- **Active Daily Workflow (`YOUR_AP_FLOW_ID` — *Historium — Video Publisher (7:00 PM IST)*):** `ENABLED` (`LOCKED`) in `Historium's Project` (`YOUR_AP_PROJECT_ID`), scheduled daily at `7:00 PM IST` (`0 19 * * *` `Asia/Kolkata`, targeting peak Gen-Z evening viewing). Reads `Historium Shorts Queue` (`YOUR_AP_TABLE_ID`), selects the lowest-`sl_no` eligible `ready` row (`done != yes`), verifies the MP4 exists in Backblaze B2 (`YOUR_B2_BUCKET/Historium/`), generates a 24-hour Backblaze B2 native download authorization URL (`HEAD`+`GET` compatible for Buffer) using the Project Store keys, locks the row (`status=publishing`), publishes via Buffer to YouTube + Instagram Reel + Threads, waits 5 minutes, confirms all 3 posts are `sent`, marks the row `published` / `done=yes` with all 3 URLs (`step_22`), and sends a completion alert to the Historium Discord webhook (`step_23`).
- **Queueing without immediate publish:** To stage future videos for the 7:00 PM IST workflow instead of posting immediately, upload `Historium/clips###.mp4` to Backblaze B2 (`YOUR_B2_BUCKET`), add the row to `details.csv` (`status=ready`, `done=no`), and run `python tools/brand_ops.py sync-table --brand Historium`.
- **Legacy Draft (`RBzFp7msDZBmKDArfZIgf` — *Afternoon Publisher*):** Remains an unused `DISABLED` draft wired to legacy Storj S3; do not enable or use it.


## v2 Channel & Episode 013+ Rules (`Historium HQ`)

- **YouTube Channel:** Renamed from `OLD_CHANNEL_NAME` -> **Historium HQ** (`YOUR_YOUTUBE_CHANNEL_ID`, `@your-channel-handle`; Instagram/Threads `@your-brand-handle`).
- **Titles:** Always lead YouTube titles with the paradox/anomaly/stakes — never `Person — Object`.
- **Engine (`src/engine/render/Video.tsx`):** Preserves proper-noun Title Case in captions (removed `.toLowerCase()`).
- **Episode 013+ Formula & Pacing:** Break `[mock]->[spread]` monotony (`references/02_STORY_FORMULA.md`) and keep camera holds `<= 2.5s` (`references/03_CAMERA_GRAMMAR.md`). Use Cloud API voices only (`brand_ops.py tts-align --tts cloud`).
