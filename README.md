# my-skills

A personal collection of reusable **Agent Skills** (`SKILL.md`) for bulk Google Drive → Google Photos uploads and lecture video → verified LaTeX PDF conversion across **OpenCode**, **AntiGravity**, **Claude Code**, **Codex**, and **Gemini CLI**.

> **Social-media skills moved (`2026-12-31`):** All social-media skills (`dossierroom-studio`, `faceless-youtube`, `factium-studio`, `hark-pro-setup`, `historium-studio`, `muse-account-setup`, `object-storage-setup`, `social-brand-setup`, `stream-clips`, plus `social-publishing-ops`) and related docs/caption rules have moved to [`https://github.com/JamesWalton69/Social-Media-Skills`](https://github.com/JamesWalton69/Social-Media-Skills).

---

## Included Skills

| Skill | Summary | Entry Point |
|---|---|---|
| **`gdrive-to-gphotos-bulk`** | Bulk-uploads thousands of photos/videos from Google Drive folders & subfolders into Google Photos via browser automation (`browse` / Playwright) using lazy-load pagination fixes, freeze-safe chunked `Shift+Click` selection, reverse-sort bracketed batching, automatic retry handling, and exact filename-boundary verification. | [`skills/gdrive-to-gphotos-bulk/SKILL.md`](skills/gdrive-to-gphotos-bulk/SKILL.md) |
| **`lecture-video-to-latex`** | 7-phase gated pipeline converting recorded online class videos (iPad GoodNotes/Noteful/Apple Notes/Freeform screen shares or slides) into full board-screenshot PDFs + offline `faster-whisper` voice transcripts → chunked exact LaTeX notes with TikZ diagrams → full Q&A PDF **plus** optional clean Mains-separated Questions-Only PDF (default: Yes; removes written-year questions, honors user remove/include overrides, asks per video on spoken-only years) → double-checked adversarial board + audio + separation verification. | [`skills/lecture-video-to-latex/SKILL.md`](skills/lecture-video-to-latex/SKILL.md) |

---

## Repository Structure

```text
my-skills/
├── .gitignore
├── README.md
└── skills/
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
npx skills add JamesWalton69/my-skills --skill gdrive-to-gphotos-bulk -g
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

- **`gdrive-to-gphotos-bulk`**: Browser automation MCP (`browse` / Playwright) connected to a signed-in Google Photos tab.
- **`lecture-video-to-latex`**: Python (`opencv-python`, `numpy`, `pymupdf`, `pillow`, `faster-whisper`), FFmpeg/`ffprobe`, and a LaTeX compiler (`tectonic`, `pdflatex`, `xelatex`, or `lualatex`).

---

## Security & Secrets

This repository contains **only** generic skill definitions, scripts, and templates — no `.env` files, `.secrets/` folders, API keys, webhooks, cookies, or personal account credentials are included.
