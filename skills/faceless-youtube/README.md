# Faceless Shorts Engine (Zero-Template Autonomous Generator)

Narrated faceless vertical shorts (1080×1920, 30 FPS for YouTube Shorts, TikTok, and Instagram Reels) made **100% in code on your computer**.

No paid AI video tools, no stock subscriptions, no API keys, and **ZERO recycled templates**.

---

## 🤖 Instructions for AI Agents (OpenCode, Claude, Antigravity, Cursor)

If you are an AI agent reading this repository, follow these operating rules strictly:

1. **Zero Template Usage**: Never recycle pre-baked scene templates or static room boxes across videos. Every video must have bespoke 3D meshes (organs, cells, planets, mechanisms) or custom hand-drawn stickman actions tailored word-for-word to the narration.
2. **The 6 Visual Styles**:
   - `deep-dive` — Photorealistic 3D science & body explainers (Zack D. Films style: organs, blood vessels, PBR lighting).
   - `stick-story` — Stick-figure survival steps ("What would you do if...?") with acting eyes, day/night lighting, and gold step cards.
   - `tall-tale` — Funny true stories: 2D cartoon characters with variable ink outlines moving in a sunny 3D world.
   - `inside-out` — Flat 2D anatomical x-ray cutaways with neon cyan accents and punchy kinetic words.
   - `night-file` — True crime and unsolved mysteries: dark 3D rooms, single spotlight, red-glowing subject silhouettes.
   - `paper-atlas` — History told with parchment maps, animated crimson routes, and gold date ribbons.
3. **Audio Pipeline**:
   - **TTS**: Generate natural, expressive voiceover using **Kokoro-82M** via `python scripts\voice.py <proj> --voice am_michael`.
   - **Word Alignment**: Match word timestamps to exact milliseconds using **local Faster-Whisper** via `python scripts\words.py <proj>`.

---

## 💻 System Prerequisites (Target PC / Laptop)

| Dependency | Minimum Version | Windows / DOS Verification | Installation |
| :--- | :--- | :--- | :--- |
| **Python** | 3.10+ | `python --version` | From [python.org](https://python.org) (check "Add to PATH") |
| **Node.js** | 20+ or 22+ | `node -v` | From [nodejs.org](https://nodejs.org) |
| **FFmpeg** | Any modern build | `ffmpeg -version` | In system PATH (or `winget install Gyan.FFmpeg`) |
| **Browser** | Chrome or Edge | Automatic detection | Standard Windows install |

> [!NOTE]
> **Hardware Support**: Runs smoothly on an **Intel Core i5 6th Gen with 8 GB RAM** (or any modern laptop). Kokoro-82M and Faster-Whisper run entirely on CPU using less than 900 MB RAM combined.

---

## ⚡ Automated Quick Setup (DOS / Windows CMD)

Simply run the batch setup file in the root directory:
```bat
setup.bat
```

Or install the dependencies manually in one command:
```cmd
pip install kokoro-onnx faster-whisper soundfile numpy scipy edge-tts
```

---

## 🔄 Complete 5-Step Production Pipeline

When directed to create a video from a topic or a list of topics, execute these 5 steps for each video:

### Step 1: Create a New Video Scaffold
Run the project creator from the skill root:
```cmd
python scripts\new_video.py <style> <project-name> --dir <output-directory>
```
*Example:*
```cmd
python scripts\new_video.py deep-dive swallow-battery --dir shorts
python scripts\new_video.py stick-story elevator-survival --dir shorts
```

### Step 2: Write the Script (`script.json`)
Open the newly created `<project-name>/script.json` and write 8–12 punchy, conversational lines:
- Conversational narration (write the way friends actually talk).
- Highlight 1–2 emphasis words per cut with asterisks (`*`) for kinetic yellow captions:
  ```json
  {
    "title": "What If You Swallowed a Battery?",
    "voice": "am_michael",
    "speed": 1.0,
    "lead": 0.4,
    "outro": 0.8,
    "gap": 0.28,
    "lines": [
      {
        "text": "What actually happens inside your body if you swallow a button battery?",
        "caps": "WHAT *ACTUALLY | *HAPPENS | IF YOU *SWALLOW A BATTERY?"
      }
    ]
  }
  ```

### Step 3: Synthesize Speech & Align Word Timings
Navigate into the skill folder and run the 2-step audio engine:
```cmd
python scripts\voice.py <path_to_project> --voice am_michael
python scripts\words.py <path_to_project>
```
*Outputs:*
- `data/narration.wav`: Studio-quality speech audio.
- `data/lines.json`: Line start/end timestamps.
- `data/words.json`: Frame-exact millisecond timestamps for every spoken word.

### Step 4: Write Bespoke Animation Shots (`src/shots.js`)
Edit `<project-name>/src/shots.js`:
- Build completely custom 3D models or 2D actions matched directly to the narration cuts.
- Rig camera choreography (orbit turns, tracking dollies, cutaways).
- Add sound cue events on impact words: `emitCue('whoosh', 0.8)`.
- Use `look2d.js` HUD elements (infographic cards, ECG lines, danger gauges) in negative screen space above character heads so text never collides with faces.

### Step 5: Sound Mix, Visual QA, and Final Render
Inside the `<project-name>` folder, execute:

1. **Verify Shots & Extract Audio Cues**:
   ```cmd
   node tools\capture.mjs check
   node tools\capture.mjs cues
   ```
2. **Synthesize Procedural Sound Effects & Audio Bed**:
   ```cmd
   python tools\mix.py .
   ```
   *Creates `data/mix.wav` with ducked voiceover, sub-bass drops, whooshes, and impact hits.*
3. **Visual Quality Check (Contact Sheet)**:
   ```cmd
   node tools\capture.mjs sheet review\all.jpg 0.5 10
   ```
   *Inspect the generated JPEG contact sheet to confirm no clipping, proper lighting, and clean camera angles.*
4. **Render Final 1080×1920 MP4 Video**:
   ```cmd
   node tools\capture.mjs video renders\<project-name>.mp4
   ```

---

## 🎨 Voice Library (Kokoro-82M)

Select any of these high-fidelity voices in `script.json` or pass via `--voice`:

| Voice ID | Accent & Tone | Recommended Style |
| :--- | :--- | :--- |
| `am_michael` | US Male, authoritative, steady, cinematic | `deep-dive` (Flagship 3D) |
| `am_puck` | US Male, playful, punchy, energetic | `stick-story` & `tall-tale` |
| `af_heart` | US Female, warm, clear, documentary | `deep-dive` & `inside-out` |
| `bm_george` | British Male, BBC-style documentary narrator | `paper-atlas` & `deep-dive` |
| `am_fenrir` | US Male, deep, resonant, serious | `night-file` (True Crime) |
| `af_bella` | US Female, bright, conversational | `tall-tale` & `inside-out` |

---

## 📂 Repository Layout

```
faceless-shorts/
├── README.md               # This master guide
├── SKILL.md                # AI Agent skill definition
├── setup.bat               # Automated 1-click Windows/DOS installer
├── scripts/
│   ├── new_video.py        # Cross-platform project scaffolder
│   ├── voice.py            # Kokoro-82M offline TTS generator
│   ├── words.py            # Local Faster-Whisper word alignment engine
│   └── edge_voice.py       # Instant Edge-TTS fallback
└── styles/
    ├── deep-dive/          # Zack D. Films 3D engine + example
    ├── stick-story/        # Stickman survival engine + example
    ├── tall-tale/          # 2D cartoon in 3D world engine + example
    ├── inside-out/         # Flat 2D x-ray engine + example
    ├── night-file/         # Atmospheric dark 3D mystery engine + example
    └── paper-atlas/        # Historical cut-paper map engine + example
```
