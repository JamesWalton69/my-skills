# my-skills

A personal collection of reusable **Agent Skills** (`SKILL.md`) for social brand automation, faceless YouTube strategy & $0 code-driven video production, **Historium (`3dfaceless`)** animated story shorts production & publishing, AI-assisted stream clipping, bulk Google Drive → Google Photos uploads, and lecture video → verified LaTeX PDF conversion across **OpenCode**, **AntiGravity**, **Claude Code**, **Codex**, and **Gemini CLI**.

---

## Included Skills

| Skill | Summary | Entry Point |
|---|---|---|
| **`social-brand-setup`** | Exhaustive Shorts niche research, branding, social profiles, Buffer and optional object storage/Hark Pro; integrated or parent-only installation. | [`skills/social-brand-setup/SKILL.md`](skills/social-brand-setup/SKILL.md) |
| **`hark-pro-setup`** | Standalone Hark Pro account setup or optional child of social-brand-setup. | [`skills/hark-pro-setup/SKILL.md`](skills/hark-pro-setup/SKILL.md) |
| **`object-storage-setup`** | Standalone private object storage provisioning or optional child of social-brand-setup. | [`skills/object-storage-setup/SKILL.md`](skills/object-storage-setup/SKILL.md) |
| **`faceless-youtube`** | Unified creator strategy & local video production skill combining `faceless-creator` (2026–2027 YPP compliance, market/RPM math, hooks, packaging, audits) and `faceless-shorts` ($0 code-rendered vertical Shorts in 6 visual styles using Three.js, headless Chrome, Kokoro TTS, Whisper timing, and FFmpeg). | [`skills/faceless-youtube/SKILL.md`](skills/faceless-youtube/SKILL.md) |
| **`stream-clips`** | Finds top livestreams/VODs by topic, transcribes audio locally with Whisper, flags volume and chat spikes, selects viral moments (`reaction`, `skill`, `funny`, `reveal`, `take`, `tip`, `story`), and exports 9:16 captioned clips (`stack`, `crop`, `blur` at `-14 LUFS`) with `POSTING.md` metadata. | [`skills/stream-clips/SKILL.md`](skills/stream-clips/SKILL.md) |
| **`historium-studio`** | End-to-end 3D-world / 2D-character animated historical & invention story Shorts studio (`3dfaceless` / Remotion + R3F + Three.js, Lite/Full lighting) with Cloud API TTS (`-14 LUFS`), automated logic/framing gates, Backblaze B2 upload, Activepieces queue table sync, Buffer multi-platform publishing, and pre/post-flight verification. | [`skills/historium-studio/SKILL.md`](skills/historium-studio/SKILL.md) |
| **`dossierroom-studio`** | End-to-end BEANMEN animated story Shorts studio for Dossier Room (Remotion + R3F hybrid 3D/2D sets, `check_hook.py` question-hook linter, `#ffe042` active-word captions, Cloud API TTS `-14 LUFS`, Linux `swangle` fallback, Cloudinary upload, Activepieces sync, and Buffer publishing). | [`skills/dossierroom-studio/SKILL.md`](skills/dossierroom-studio/SKILL.md) |
| **`factium-studio`** | End-to-end headless Blender 4.4+/5.x Eevee 3D animated Shorts studio for Factium (`knowledgerium`), procedural rigged mannequins (bundled CC0 `UAL1_Standard.glb`), Cloud API TTS (`vo_elevenlabs.py`), Title Case `#FFE042` captions, `-14 LUFS` / `<= 95 MB` mastering, Cloudinary upload, Activepieces sync, and Buffer publishing. | [`skills/factium-studio/SKILL.md`](skills/factium-studio/SKILL.md) |
| **`gdrive-to-gphotos-bulk`** | Bulk-uploads thousands of photos/videos from Google Drive folders & subfolders into Google Photos via browser automation (`browse` / Playwright) using lazy-load pagination fixes, freeze-safe chunked `Shift+Click` selection, reverse-sort bracketed batching, automatic retry handling, and exact filename-boundary verification. | [`skills/gdrive-to-gphotos-bulk/SKILL.md`](skills/gdrive-to-gphotos-bulk/SKILL.md) |
| **`lecture-video-to-latex`** | 7-phase gated pipeline converting recorded online class videos (iPad GoodNotes/Noteful/Apple Notes/Freeform screen shares or slides) into full board-screenshot PDFs + offline `faster-whisper` voice transcripts → chunked exact LaTeX notes with TikZ diagrams → full Q&A PDF **plus** optional clean Mains-separated Questions-Only PDF (default: Yes; removes written-year questions, honors user remove/include overrides, asks per video on spoken-only years) → double-checked adversarial board + audio + separation verification. | [`skills/lecture-video-to-latex/SKILL.md`](skills/lecture-video-to-latex/SKILL.md) |

---

## Repository Structure

```text
my-skills/
├── .gitignore
├── README.md
└── skills/
    ├── social-brand-setup/
    │   ├── SKILL.md
    │   └── references/        # includes bundled optional service workflows
    ├── hark-pro-setup/
    │   └── SKILL.md
    ├── object-storage-setup/
    │   └── SKILL.md
    ├── faceless-youtube/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── setup.bat
    │   ├── references/        # creator-strategy, monetization-2026, craft, markets, production-ops, case-studies, shorts-production
    │   ├── scripts/           # new_video, voice, words, edge_voice, estimate, views_for_revenue, setup, selftest
    │   └── styles/            # deep-dive, night-file, inside-out, stick-story, paper-atlas, tall-tale
    ├── stream-clips/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── AGENTS.md
    │   ├── GEMINI.md
    │   ├── watchlist.txt
    │   └── scripts/           # streamclips.py, setup_env.py, sc/
    ├── historium-studio/
    │   ├── SKILL.md
    │   ├── START_HERE.md
    │   ├── PROMPT.txt
    │   ├── tools/             # brand_ops.py, verify_historium.py
    │   └── Historium/         # AGENTS.md, .env.example, details.csv.example, engine/ (references, library, Remotion/R3F code)
    ├── dossierroom-studio/
    │   ├── SKILL.md
    │   ├── START_HERE.md
    │   ├── PROMPT.txt
    │   ├── tools/             # brand_ops.py
    │   └── Dossierroom/       # .env.example, details.csv.example, engine/ (BEANMEN Remotion/R3F, music/sfx)
    ├── factium-studio/
    │   ├── SKILL.md
    │   ├── START_HERE.md
    │   ├── PROMPT.txt
    │   ├── tools/             # brand_ops.py
    │   └── knowledgerium/     # .env.example, details.csv.example, engine/ (kit.py, UAL1_Standard.glb, scripts, examples)
    ├── gdrive-to-gphotos-bulk/
    │   ├── SKILL.md
    │   └── references/        # picker-snippets.md
    └── lecture-video-to-latex/
        ├── SKILL.md
        ├── references/        # chunk_transcriber_prompt, verification_audit_prompt
        ├── resources/         # preamble_template.tex, questions_only_template.tex
        └── scripts/           # extract_class_pdf, drop_pdf_pages, export_board_pages, transcribe_audio, audit_typed_pdf, audit_questions_pdf
```

---

## Installation

### Using the `skills` CLI

```bash
# Install all skills globally
npx skills add JamesWalton69/my-skills -g

# Or install a single skill
npx skills add JamesWalton69/my-skills --skill social-brand-setup -g
npx skills add JamesWalton69/my-skills --skill hark-pro-setup -g
npx skills add JamesWalton69/my-skills --skill object-storage-setup -g
```

Each optional service skill works independently without the parent. The parent works without installing either child (bundled equivalent modules); if installed, it can delegate to the child using the same approved context. Update standalone and bundled instruction copies together; the parent includes a parity test.

### Manual Installation

Copy any folder from `skills/<skill-name>/` into your agent's skills directory:

| Agent / Tool | Skills Directory |
|---|---|
| **OpenCode / Cross-agent** | `~/.agents/skills/` or `~/.config/opencode/skills/` |
| **AntiGravity** | `~/.gemini/config/skills/` or `~/.agents/skills/` |
| **Claude Code** | `~/.claude/skills/` |
| **Codex** | `~/.codex/skills/` |
| **Gemini CLI** | `~/.gemini/skills/` |

---

## Requirements by Skill

- **`social-brand-setup`, `hark-pro-setup`, `object-storage-setup`**: Authorized integrated browser or local browser controls and private filesystem access for live setup, or guided mode if unavailable. No mandatory Brave or browser MCP. Each skill can be installed separately.
- **`faceless-youtube`**: Python `3.10+`, Node.js `20+`/`22+`, FFmpeg, Chrome/Edge (`scripts/setup.sh` or `setup.bat` installs `kokoro-onnx` and `faster-whisper`).
- **`stream-clips`**: Python `3.9+`, FFmpeg, Deno or Node.js (`python scripts/streamclips.py setup` installs local Whisper, OpenCV, Pillow, and `yt-dlp`).
- **`historium-studio`**: Node.js LTS (`20+`/`22+`), Python `3.10+`, FFmpeg/`ffprobe`, plus your own `Historium/.env` (Cloud TTS, Backblaze B2, Buffer, Activepieces, Discord).
- **`dossierroom-studio`**: Node.js LTS (`20+`/`22+`), Python `3.10+`, FFmpeg/`ffprobe`, plus your own `Dossierroom/.env` (Cloud TTS, Cloudinary, Buffer, Activepieces, Discord).
- **`factium-studio`**: Blender `4.4+` (tested on `5.3`; `xvfb-run -a` on headless Linux VPS), Python `3.10+`, FFmpeg/`ffprobe`, plus your own `knowledgerium/.env` (Cloud TTS, Cloudinary, Buffer, Activepieces, Discord).
- **`gdrive-to-gphotos-bulk`**: Browser automation MCP (`browse` / Playwright) connected to a signed-in Google Photos tab.
- **`lecture-video-to-latex`**: Python (`opencv-python`, `numpy`, `pymupdf`, `pillow`, `faster-whisper`), FFmpeg/`ffprobe`, and a LaTeX compiler (`tectonic`, `pdflatex`, `xelatex`, or `lualatex`).

---

## Security & Secrets

This repository contains **only** generic skill definitions, scripts, and templates — no `.env` files, `.secrets/` folders, API keys, webhooks, cookies, or personal account credentials are included.
