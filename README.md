# my-skills

A personal collection of reusable **Agent Skills** (`SKILL.md`) for social brand automation, faceless YouTube strategy & $0 code-driven video production, AI-assisted stream clipping, bulk Google Drive → Google Photos uploads, and lecture video → verified LaTeX PDF conversion across **OpenCode**, **AntiGravity**, **Claude Code**, **Codex**, and **Gemini CLI**.

---

## Included Skills

| Skill | Summary | Entry Point |
|---|---|---|
| **`social-brand-setup`** | Resumable, approval-gated 6-phase workflow to research a niche, generate a brand kit + avatar/banner assets, set up/configure YouTube, Instagram, and Threads profiles, connect them to Buffer, and optionally issue a Buffer API key with independent live verification. | [`skills/social-brand-setup/SKILL.md`](skills/social-brand-setup/SKILL.md) |
| **`faceless-youtube`** | Unified creator strategy & local video production skill combining `faceless-creator` (2026–2027 YPP compliance, market/RPM math, hooks, packaging, audits) and `faceless-shorts` ($0 code-rendered vertical Shorts in 6 visual styles using Three.js, headless Chrome, Kokoro TTS, Whisper timing, and FFmpeg). | [`skills/faceless-youtube/SKILL.md`](skills/faceless-youtube/SKILL.md) |
| **`stream-clips`** | Finds top livestreams/VODs by topic, transcribes audio locally with Whisper, flags volume and chat spikes, selects viral moments (`reaction`, `skill`, `funny`, `reveal`, `take`, `tip`, `story`), and exports 9:16 captioned clips (`stack`, `crop`, `blur` at `-14 LUFS`) with `POSTING.md` metadata. | [`skills/stream-clips/SKILL.md`](skills/stream-clips/SKILL.md) |
| **`gdrive-to-gphotos-bulk`** | Bulk-uploads thousands of photos/videos from Google Drive folders & subfolders into Google Photos via browser automation (`browse` / Playwright) using lazy-load pagination fixes, freeze-safe chunked `Shift+Click` selection, reverse-sort bracketed batching, automatic retry handling, and exact filename-boundary verification. | [`skills/gdrive-to-gphotos-bulk/SKILL.md`](skills/gdrive-to-gphotos-bulk/SKILL.md) |
| **`lecture-video-to-latex`** | 7-phase gated pipeline converting recorded online class videos (iPad GoodNotes/Noteful/Apple Notes/Freeform screen shares or slides) into crisp board-screenshot PDFs + offline `faster-whisper` voice transcripts → chunked exact LaTeX notes with TikZ diagrams → multi-pass compiled PDFs (`Tectonic`/`pdflatex`) → double-checked adversarial board + audio verification. | [`skills/lecture-video-to-latex/SKILL.md`](skills/lecture-video-to-latex/SKILL.md) |

---

## Repository Structure

```text
my-skills/
├── .gitignore
├── README.md
└── skills/
    ├── social-brand-setup/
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
    ├── gdrive-to-gphotos-bulk/
    │   ├── SKILL.md
    │   └── references/        # picker-snippets.md
    └── lecture-video-to-latex/
        ├── SKILL.md
        ├── references/        # chunk_transcriber_prompt, verification_audit_prompt
        ├── resources/         # preamble_template.tex
        └── scripts/           # extract_class_pdf, drop_pdf_pages, export_board_pages, transcribe_audio, audit_typed_pdf
```

---

## Installation

### Using the `skills` CLI

```bash
# Install all skills globally
npx skills add JamesWalton69/my-skills -g

# Or install a single skill
npx skills add JamesWalton69/my-skills --skill social-brand-setup -g
```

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

- **`social-brand-setup`**: A coding agent with filesystem/shell access plus browser automation (`browse` / browser MCP) for live account setup, or **guided mode** checklists when browser control is unavailable.
- **`faceless-youtube`**: Python `3.10+`, Node.js `20+`/`22+`, FFmpeg, Chrome/Edge (`scripts/setup.sh` or `setup.bat` installs `kokoro-onnx` and `faster-whisper`).
- **`stream-clips`**: Python `3.9+`, FFmpeg, Deno or Node.js (`python scripts/streamclips.py setup` installs local Whisper, OpenCV, Pillow, and `yt-dlp`).
- **`gdrive-to-gphotos-bulk`**: Browser automation MCP (`browse` / Playwright) connected to a signed-in Google Photos tab.
- **`lecture-video-to-latex`**: Python (`opencv-python`, `numpy`, `pymupdf`, `pillow`, `faster-whisper`), FFmpeg/`ffprobe`, and a LaTeX compiler (`tectonic`, `pdflatex`, `xelatex`, or `lualatex`).

---

## Security & Secrets

This repository contains **only** generic skill definitions, scripts, and templates — no `.env` files, `.secrets/` folders, API keys, webhooks, cookies, or personal account credentials are included.
