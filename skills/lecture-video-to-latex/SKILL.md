---
name: lecture-video-to-latex
description: >-
  Convert recorded online class or lecture videos (Maths, Physics, Engineering,
  iPad GoodNotes/Noteful/Apple Notes/Freeform screen shares, or slides) into
  clean, exam-ready, compiled LaTeX PDFs with full double-checked adversarial
  verification. Use this skill whenever the user supplies a lecture video file
  (or folder of recordings) and asks for typed LaTeX notes, a compiled PDF of
  everything taught in the class, board-screenshot extraction into LaTeX, or a
  verified lecture-to-PDF conversion.
---

# Lecture Video to Verified LaTeX PDF

End-to-end, 100% free & local pipeline: **Video File → Crisp Board-Screenshot PDF + Timestamped Audio Transcript (`faster-whisper`) → Chunked Audio-Cross-Checked LaTeX → Compiled PDF → Double-Checked Adversarial Verification (Board + Audio) → Final Verified Delivery**.

Use helper scripts in `./scripts/`, template in `./resources/`, and subagent prompts in `./references/`. Keep all intermediate PNGs, logs, chunks, and contact sheets inside a scratch folder (`<Artifact Directory Path>/scratch/<slug>/` or a temp dir) so the final output folder stays spotless.

---

## Phase 0 — Triage & Tool Check

1. **Inspect input video(s):** Verify file path(s), size, resolution, duration, and keyframe gap via `ffprobe`.
   - In folder mode, skip short clips/reels/test videos unless the user explicitly asks to include them.
   - Sample a frame near 45% duration to confirm layout type:
     - **iPad/tablet screen share** (GoodNotes, Noteful, Apple Notes, Freeform inside Google Meet/Zoom) → supported natively by `extract_class_pdf.py` (per-frame dynamic cropping handles centered, sidebar, and chat-panel layouts).
     - **Generic slide/PDF screen share** → supported natively by `extract_class_pdf.py`.
     - **Physical paper notebook / webcam feed** → flag explicitly to the user; use a fixed portrait crop + frame-correlation sharpness selector rather than iPad header detection.
2. **Verify local tools:**
   - Python packages: `cv2`, `numpy`, `pymupdf`, `PIL`, `faster_whisper` (for offline voice cross-verification).
   - Video tools: `ffmpeg`, `ffprobe`.
   - LaTeX compiler: `tectonic`, `pdflatex`, `xelatex`, or `lualatex`.
   - Check `ctranslate2.get_cuda_device_count()` and cached HuggingFace Whisper models (`base`, `small`, etc.) so Phase 2 chooses the fastest accurate device (`cuda`/`float16` or `cpu`/`int8`).
   - If no LaTeX compiler is installed on Windows, install portable **Tectonic** from the latest GitHub release zip (`x86_64-pc-windows-msvc.zip`) into `%USERPROFILE%\.local\bin\tectonic.exe` (first compile downloads its package bundle once).

---

## Phase 1 — Extract Completed Board Screenshots to PDF

1. Run [extract_class_pdf.py](./scripts/extract_class_pdf.py) with QA contact sheets enabled:
   ```powershell
   python -u "<skill_dir>\scripts\extract_class_pdf.py" "<video.mp4>" -o "<out_dir>\<stem>_Notes.pdf" --qa-dir "<scratch>\qa_board"
   ```
   - Uses `-skip_frame nokey` + `-fps_mode passthrough` (FFmpeg 9 compatible) when median keyframe gap ≤ 5 s, else FPS sampling fallback.
   - Filters Google Meet `"You're sharing your screen"` tabs, blank frames, and white iPad pen-settings popovers on dark boards.
   - Writes crisp lossless PNG pages with searchable vector footers (`Page X/N | <stem> | Captured: HH:MM:SS (shown ...)`) and clickable PDF TOC bookmarks.
2. **Mandatory Visual QA:** Inspect **every** generated contact sheet (`<scratch>\qa_board\*_sheet_*.jpg`) with `read_file` before proceeding.
   - Spot pure non-class screens (Meet `"Ready to join?"`, App Store ads, browser auth tabs, games).
   - Remove pure non-class pages using [drop_pdf_pages.py](./scripts/drop_pdf_pages.py), which renumbers bookmarks while preserving exact video timestamps:
     ```powershell
     python "<skill_dir>\scripts\drop_pdf_pages.py" "<out_dir>\<stem>_Notes.pdf" --drop 1,2
     ```
   - Keep brief notebook app-preview covers or note them explicitly so the Coverage Audit stays 100% transparent.
   - Confirm full-res ink sharpness by rendering 2–3 dense pages if any text looks soft.

---

## Phase 2 — Export Board Pages to PNGs & Transcribe Class Voice (Parallel)

Run both steps concurrently so audio cross-verification adds minimal wait time:

1. **Export board PNGs** via [export_board_pages.py](./scripts/export_board_pages.py):
   ```powershell
   python "<skill_dir>\scripts\export_board_pages.py" "<out_dir>\<stem>_Notes.pdf" --out-dir "<scratch>\pages" --dpi 135
   ```
2. **Transcribe teacher voice offline** via [transcribe_audio.py](./scripts/transcribe_audio.py) (`faster-whisper`, VAD enabled to skip silences):
   ```powershell
   python -u "<skill_dir>\scripts\transcribe_audio.py" "<video.mp4>" --out-dir "<scratch>\audio" --model base --language auto
   ```
   - Produces `<scratch>\audio\transcript.json` and `transcript.txt` (`[HH:MM:SS --> HH:MM:SS] ...`).
   - Use `--language auto` (or `en`/`bn`/`hi`) for code-switched Indian coaching classes; add `--task translate` if you want non-English speech rendered into English text.
   - If the video is silent (no audio stream), the script exits cleanly with `has_audio: false` and notes it.
   - On CPU-only runs for very long (3 hr+) lectures, `--model base` is fast and works well for the full pass; reserve `--model small` (`beam_size=5`) for targeted re-checks of flagged timestamps in Phase 6 (`--from-tex`).

> **Truth Hierarchy (CRITICAL):** Whisper regularly mishears math tokens (`"two"`/`"to"`, `"pi"`/`"pie"`, `"B"`/`"D"`, `"n"`/`"m"`, `"minus"`/`"my"`). Audio **supports and cross-checks** the board — **never** let raw speech silently override clearly written board math! Always cite `\textcolor{audioteal}{[Audio @ HH:MM:SS: ...]}` when resolving ambiguous ink or adding spoken tips, and `\textcolor{checkamber}{[Check: board writes X, audio @ HH:MM:SS says Y]}` whenever board and speech disagree.

---

## Phase 3 — Faithful Chunked LaTeX Transcription

Never feed a 40–130 page lecture into one generation pass (causes skipped steps, summaries, or token cutoffs).

1. **Split sequentially into chunks of 15–20 pages** (e.g., `p.1–19`, `p.20–38`, ...).
2. **Slice matching audio context for each chunk** using [transcribe_audio.py](./scripts/transcribe_audio.py) `--query` (pad ±30 s around the chunk's earliest `shown` start and latest `shown` end from the PDF footers):
   ```powershell
   python "<skill_dir>\scripts\transcribe_audio.py" --query "<scratch>\audio\transcript.json" --range "<HH:MM:SS>-<HH:MM:SS>" --pad 30 --out-txt "<scratch>\audio\chunk_01.txt"
   ```
3. Read [chunk_transcriber_prompt.md](./references/chunk_transcriber_prompt.md) and dispatch chunks to `self` subagents writing `<scratch>\tex\chunk_01.tex`, `chunk_02.tex`, ...
   - **Concurrency cap:** Run at most **2–4** concurrent transcription subagents to avoid API `429 RESOURCE_EXHAUSTED` errors. If a subagent hits 429, fall back to smaller batches or direct sequential transcription.
   - Every chunk transcriber must inspect **every single PNG** in its range with `read_file` **AND** read its matching `chunk_XX.txt` audio slice to recover toolbar-occluded statements, clarify illegible ink (`[Audio @ HH:MM:SS: ...]`), catch verbal shortcuts/corrections, and flag board-vs-audio mismatches (`[Check: ...]`) without silently altering board math.
   - Merge scrolling overlaps without duplicating lines, mark illegible/cut-off ink with `[unclear: ...]` / `[clipped: ...]`, recreate figures in compilable `tikz` (or structured `tcolorbox`), isolate unrelated/earlier-topic flashes as `% APPENDIX_CANDIDATE`, tag `% STARTS_MID_PROBLEM` / `% ENDS_MID_PROBLEM`, and end with a complete page-map + `% FORMULA:` comment block.
   - Prefer `\mathrm{d}` over `\dd{}` for differentials so notation is clean and unambiguous across engines.

---

## Phase 4 — Assemble Cohesive `.tex` & Compile Multi-Pass PDF

1. Start from [preamble_template.tex](./resources/preamble_template.tex) (deep navy/slate headings, amber `[Check]`, muted crimson `[unclear]`, `tcolorbox`, `booktabs`, `longtable`, `tikz`, `fancyhdr`, `hyperref`).
2. Stitch all chunks cleanly into `<out_dir>\<stem>_Notes_Typed_Notes.tex`:
   - **Merge boundary splits** seamlessly (problems starting at the end of chunk `k` and continuing in chunk `k+1`, or revisited pages later in the recording). Keep zero duplicates and zero blended distinct problems.
   - **Organize chronologically** under clear `\section{...}` topic headings.
   - **Move all `% APPENDIX_CANDIDATE` blocks** into `\section*{Appendix: Briefly Referenced Pages}` (added to TOC via `\addcontentsline`).
   - **Include `\section{Key Formulas \& Shortcuts}`** consolidating every `% FORMULA:` item and final boxed result (main + appendix).
   - **Include `\section*{Page Coverage Audit}`** using `longtable` + `booktabs` mapping **every single PDF page `1..N`** (note any baked-in footer offset if intro pages were dropped in Phase 1!), exact timestamp, mapped section/appendix, and status.
   - **Strip draft markers** (`STARTS_MID_PROBLEM`, `ENDS_MID_PROBLEM`, `APPENDIX_CANDIDATE`) from the assembled final `.tex`.
3. **Compile on a space-free scratch copy** (critical on Windows with Tectonic + `hyperref`, which can emit MD5 rerun errors when `\jobname` contains spaces):
   ```powershell
   Copy-Item "<out_dir>\<stem>_Notes_Typed_Notes.tex" "<scratch>\build\doc.tex" -Force
   tectonic.exe -X compile "<scratch>\build\doc.tex" --outdir "<scratch>\build" --keep-logs
   Copy-Item "<scratch>\build\doc.pdf" "<out_dir>\<stem>_Notes_Typed_Notes.pdf" -Force
   ```
   *(If using `pdflatex` / `xelatex` instead of `tectonic`, run it **twice** so the TOC and bookmarks resolve.)*

---

## Phase 5 — Automated & Visual Build Verification Gate

Run [audit_typed_pdf.py](./scripts/audit_typed_pdf.py):
```powershell
python "<skill_dir>\scripts\audit_typed_pdf.py" `
  --typed-pdf "<out_dir>\<stem>_Notes_Typed_Notes.pdf" `
  --typed-tex "<out_dir>\<stem>_Notes_Typed_Notes.tex" `
  --expected-pages <N> `
  --meta "<scratch>\pages\meta.json" `
  --log "<scratch>\build\doc.log" `
  --out-dir "<scratch>\audit"
```
**Gate requirements before moving to Phase 6:**
- `0` LaTeX errors, `0` undefined references, `0` `Overfull \hbox > 10pt` (target `0` total), `0` `Underfull \hbox` warnings.
- Audit table rows match `1..N` exactly (`missing=[]`, `dups=[]`, `extra=[]`, `timestamp_mismatches=0`).
- Zero leftover draft markers (`STARTS_MID_PROBLEM`, `ENDS_MID_PROBLEM`, `APPENDIX_CANDIDATE`, `CONTINUE_FROM_PAGE`).
- Every `??` hit verified as literal teacher notation (e.g., `T = ??`), NOT a broken LaTeX reference.
- Zero unintentional sparse/orphan pages.
- Visually inspect **all** generated `typed_sheet_*.jpg` contact sheets with `read_file`.

---

## Phase 6 — Double-Check Adversarial Verification Audit: Board + Voice (Mandatory)

First, run a **targeted higher-accuracy Whisper pass (`--model small`, `beam_size=5`)** on every timestamped subsection containing `[unclear]`, `[clipped]`, or `[Check]` so the auditor hears the clearest possible audio for every ambiguous spot:
```powershell
python -u "<skill_dir>\scripts\transcribe_audio.py" "<video.mp4>" --from-tex "<out_dir>\<stem>_Notes_Typed_Notes.tex" --pad 35 --out-dir "<scratch>\audio_checks" --model small --language auto
```
*(Skip only if the video has no audio track.)*

Then read [verification_audit_prompt.md](./references/verification_audit_prompt.md) and run all **7 checks** (6 verification checks + Verdict) **independently**:
- Prefer a **fresh-context verifier subagent** (`self`) with zero transcription history so it checks adversarially.
- **Fallback:** If the subagent fails with `429 RESOURCE_EXHAUSTED`, perform the exact same checks directly in the current session — **never skip this phase**.
- Side-by-side comparison requirements:
  1. **Page Coverage (`1..N`)** — audit table + actual presence in `.tex` body/appendix.
  2. **High-Risk Math Spot-Check (≥ 10–14 problems)** — open original `pXX.png` directly against typed `.tex`/PDF; crop zoomed PNGs of ambiguous handwritten regions when needed!
  3. **Audio Cross-Verification Check** — compare `windows_transcript.txt` (+ `transcript.txt`) against every `[unclear]`, `[clipped]`, `[Check]`, toolbar-occluded problem statement, final answer, and spoken sign/unit correction. Resolve confirmed ambiguities with `[Audio @ HH:MM:SS: ...]`, and flag any remaining board-vs-voice discrepancy explicitly!
  4. **Diagram & Figure Check** — re-render TikZ-heavy typed pages at **150 DPI** (`--render-pages`) and inspect visually for label touches, overlaps, clipping, missing arrows, or inverted geometry.
  5. **Duplicate / Overlap Check** — inspect every chunk seam and revisited scroll page.
  6. **PDF Visual & Formatting Check** — inspect every contact sheet + Title/TOC, Key Formulas, and Audit `longtable`.
  7. **Verdict Scorecard** — `Check 1..6 | Status | Issues Found`, ending with `FINAL STATUS: PASS (Ready to Study)` or `FINAL STATUS: NEEDS FIXES (<count> issues)`.

---

## Phase 7 — Surgical Patch, Re-Verify & Clean Delivery

1. For **every** issue found in Phase 6 (even minor TikZ label touches), edit `<stem>_Notes_Typed_Notes.tex`, **recompile** via the space-free build path, check `.log`, **re-render the modified PDF pages at 150 DPI**, and **visually inspect the fresh images** with `read_file` to prove the fix landed cleanly without introducing a new collision!
2. Ensure the output directory contains **only** the clean final deliverables (no stray `.aux`, `.log`, `.out`, `.toc` files):
   - `<stem>_Notes.pdf` (original cropped board screenshots)
   - `<stem>_Notes_Typed_Notes.pdf` (verified compiled final PDF)
   - `<stem>_Notes_Typed_Notes.tex` (complete compilable LaTeX source)
3. Present a concise summary with clickable `file:///` links, page/bookmark/diagram counts, `[unclear]` / `[clipped]` / `[Check]` / `[Audio]` totals, key teacher slips & voice-resolved items, and the final **Verification Audit Scorecard**.
