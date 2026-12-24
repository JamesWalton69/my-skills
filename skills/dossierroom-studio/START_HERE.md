# Dossier Room BEANMEN Studio — Operating Manual

Follow this sequence end-to-end whenever asked to generate `N` new videos for **Dossier Room** (`style=beanmen`).

## 1. Environment Check (once per machine)
- Node.js `20+`/`22+`, Python `3.10+`, `ffmpeg`/`ffprobe`.
- Install JS dependencies: `cd Dossierroom/engine && npm install`.
- Ensure credentials exist via `Dossierroom/.env` (see `.env.example`) or environment variables (`AP_PROJECT_ID`, `AP_TABLE_ID`, `CLOUDINARY_*`, `ELEVENLABS_API_KEY*`, `DEEPGRAM_API_KEY`, `BUFFER_API_KEY`).
- On headless Linux VPS, Remotion automatically uses `swangle` software WebGL (override via `REMOTION_GL=swiftshader` if needed).

## 2. Pre-flight Check
```bash
python tools/brand_ops.py check --brand Dossierroom
python tools/brand_ops.py next-serial --brand Dossierroom
```
Read `Dossierroom/details.csv` first so you never repeat a previously published topic.

## 3. Story Selection & Title Hook Rule
- Every title **must pass**: `python Dossierroom/engine/scripts/check_hook.py "<Title>"`.
- Month-1 data proved question/stakes hooks (`What`/`Why`/`How`/`Could`) outperform declarative titles by **5.5x–18.7x**.
- Avoid horror words (`scary`, `ghost`, `spooky`, `creepy`, `haunted`, `horror`).
- Target `12–22` punchy shots (`~45–75 s`), fast visual cuts, strong props/FX, and 3D `location` sets (`street`, `plains`, etc.) mixed with 2D stylized scenes and bold `bigtext`/`map` inserts.

## 4. Render & Visual Inspection
```bash
cd Dossierroom/engine
npm run make -- stories/<slug>.json
```
Optional fast QA stills before full render:
```bash
npm run make -- stories/<slug>.json --stills
```
After rendering:
1. Check `ffprobe` (`1080×1920`, H.264/AAC) and integrated loudness (`~-14 LUFS`).
2. Extract a contact sheet (`ffmpeg -i <mp4> -vf "fps=1/6,scale=270:-1,tile=5x2" -frames:v 1 sheet.jpg`) and visually inspect captions (`#ffe042` active-word highlight), framing, props, and transitions.

## 5. Compress, Upload & Queue
`brand_ops.py queue` automatically compresses files `> 95 MB`, saves `Dossierroom/videos/clips<NNN>.mp4`, uploads to Cloudinary, updates `Dossierroom/details.csv`, and syncs the Activepieces queue table:
```bash
python tools/brand_ops.py queue \
  --brand Dossierroom \
  --file Dossierroom/engine/out/<slug>/<slug>.mp4 \
  --title "<Title>" \
  --style beanmen \
  --caption "<Caption with hashtags>"
```
Verify `details.csv` and Activepieces show `status=ready`, `done=no`, and the live Cloudinary URL.
