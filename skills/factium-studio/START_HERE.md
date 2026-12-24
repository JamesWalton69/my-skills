# Factium Blender 3D Studio — Operating Manual

Follow this sequence end-to-end whenever asked to generate `N` new Blender Shorts for **Factium (`knowledgerium`, `style=blender-3d`)**.

## 1. Environment Check (once per machine)
- Blender `4.4+` (tested on `5.3`). Locate with `python knowledgerium/engine/scripts/find_blender.py`.
- Python `3.10+`, `ffmpeg`/`ffprobe`.
- Credentials via `knowledgerium/.env` (see `.env.example`) or env vars (`AP_PROJECT_ID`, `AP_TABLE_ID`, `CLOUDINARY_*`, `ELEVENLABS_API_KEY*`, `DEEPGRAM_API_KEY`, `BUFFER_API_KEY`).
- Headless Linux VPS: wrap Blender with `xvfb-run -a` if no GPU/EGL display exists.

## 2. Pre-flight Check
```bash
python knowledgerium/engine/scripts/find_blender.py
python tools/brand_ops.py check --brand knowledgerium
python tools/brand_ops.py next-serial --brand knowledgerium
```
Read `knowledgerium/details.csv` first so you never repeat a previously published topic.

## 3. Script & Cloud VO (`vo_elevenlabs.py`)
- Aim for `12` punchy lines (`~115–145` words, `45–58 s` total so it fits comfortably under 60 s).
- Lead with a `What Happens If` / `Why` / `How` curiosity hook.
- Generate VO + word alignment (Cloud APIs ONLY — never local Kokoro):
```bash
python knowledgerium/engine/scripts/vo_elevenlabs.py knowledgerium/episodes/<slug>/script.md --out knowledgerium/episodes/<slug> --speed 1.14
```

## 4. Build Procedural Scene & Inspect Stills (Mandatory)
- Use `add_mannequin(name, height, color, clips, joint_color)` from `scripts/kit.py` (bundled CC0 `UAL1_Standard.glb`, 43 animations — zero external assets needed!).
- Build ground, sky (`exposure=-1.35` golden hour), architectural props, and glowing head `marker()` status orbs.
- Keep `WATER_M` roughness `>= 0.24` and `flash(..., size<=0.2)` to avoid giant point-light mirror discs on water.
- Run `build`, render 1 mid-shot still per narration line with `stills.py`, and inspect every shot visually before full rendering.

## 5. Full Render & Finish (`-14 LUFS`, Title Case `#FFE042` Captions)
- Tip for faster crisp renders: `8–12` EEVEE TAA samples at `1080×1920` renders cleanly and `~2x` faster than `32`.
- Renders are resumable (`use_overwrite=False`, `use_placeholder=True`). Delete 0-byte placeholders before resuming with `--resume`.
- Finish with `finish.py` (burns Title Case yellow active-word captions, mixes music/SFX, masters to `-14 LUFS`, guards `<= 95 MB`, outputs `ffprobe` JSON + `_sheet.jpg`):
```bash
python knowledgerium/engine/scripts/finish.py \
  knowledgerium/episodes/<slug>/out/final \
  knowledgerium/episodes/<slug>/<slug>.mp4 \
  --vo knowledgerium/episodes/<slug>/vo.mp3 \
  --timing knowledgerium/episodes/<slug>/vo_timing.json \
  --sheet
```
Always inspect `_sheet.jpg` **plus** the final 5-second crane-up strip to catch any camera/prop collisions.

## 6. Upload & Queue
```bash
python tools/brand_ops.py queue \
  --brand knowledgerium \
  --file knowledgerium/episodes/<slug>/<slug>.mp4 \
  --title "<Title>" \
  --style blender-3d \
  --caption "<Caption with hashtags>"
```
Confirm `knowledgerium/details.csv` and Activepieces show `status=ready`, `done=no`, and the live Cloudinary URL.
