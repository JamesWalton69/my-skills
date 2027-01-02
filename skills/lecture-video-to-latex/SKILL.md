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

End-to-end, 100% free & local pipeline: **Video File → User Options (Mains Year Separation, Default: Yes) → Full Board-Screenshot PDF + Timestamped Audio Transcript (`faster-whisper`) → Chunked Audio-Cross-Checked LaTeX → Full Typed Q&A PDF (+ Optional Clean Questions-Only PDF) → Double-Checked Adversarial Verification (Board + Audio + Separation) → Final Verified Delivery**.

Use helper scripts in `./scripts/`, template in `./resources/`, and subagent prompts in `./references/`. Keep all intermediate PNGs, logs, chunks, and contact sheets inside a scratch folder (`<Artifact Directory Path>/scratch/<slug>/` or a temp dir) so the final output folder stays spotless.

---

## Phase 0 — Pre-Flight Options, Triage & Tool Check

1. **Ask the user for lecture options upfront** (use `ask_question` whenever available; skip any option the user already specified in their prompt — **do NOT assume silently**):
   - **Mains year separation? (Default: Yes)** — *"Does this video have exam-year tags (e.g., `2023`, `2024`, JEE Mains) needed for separation?"*
     - If **Yes** → generate **both** PDFs (after FIRST building the full raw board-screenshot PDF `<stem>_Notes.pdf` capturing every page change):
       1. `<stem>_Notes_Typed_Notes.pdf` (+ `.tex`) — **ALL** questions and answers (with and without years), derivations, formulas, appendix, audit table.
       2. `<stem>_Questions_Only.pdf` (+ `.tex`) — **ONLY clean questions** without a written exam year (plus/minus user overrides), compact exam sheet renumbered `Q1, Q2, ...`, keeping `[partial]` setups and skipping theory/formulas/appendix.
     - If **No** → build only `<stem>_Notes.pdf` + `<stem>_Notes_Typed_Notes.pdf` (+ `.tex`).
   - **Custom include / exclude overrides** — *"Any specific question numbers/topics to force-remove or force-include in the Questions-Only PDF (or specific year filter)?"* (Users often supply these alongside the video path.)
   - **Audio language (optional)** — Default `auto` (works for English + Bengali/Hindi code-switched lectures); confirm only if needed.
   - *(Note on spoken-only years: if a question has **no written year** on the board, **but** the teacher **speaks** a year in audio, **pause in Phase 4 and ask the user per video** whether to exclude or keep it in the Questions-Only PDF!)*
2. **Inspect input video(s):** Verify file path(s), size, resolution, duration, and keyframe gap via `ffprobe`.
   - In folder mode, skip short clips/reels/test videos unless the user explicitly asks to include them.
   - Sample a frame near 45% duration to confirm layout type:
     - **iPad/tablet screen share** (GoodNotes, Noteful, Apple Notes, Freeform inside Google Meet/Zoom) → supported natively by `extract_class_pdf.py` (per-frame dynamic cropping handles centered, sidebar, and chat-panel layouts).
     - **Generic slide/PDF screen share** → supported natively by `extract_class_pdf.py`.
     - **Physical paper notebook / webcam feed** → flag explicitly to the user; use a fixed portrait crop + frame-correlation sharpness selector rather than iPad header detection.
3. **Verify local tools:**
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
   - Check the printed `Stabilized crop clusters:` line in stdout for **outlier narrow crops** (e.g., `(0, 0, 856, 1060)` or a truncated `x1` right edge) caused by floating Google Meet/Zoom participant tiles overlapping a corner on specific frames. Sample those exact timestamps from the raw video, confirm whether board ink was clipped, re-crop them unclipped against the main cluster width, replace those pages in `<out_dir>\<stem>_Notes.pdf` (preserving exact `Page X/N` footers & bookmarks), and visually re-inspect them before Phase 2.
   - Spot pure non-class screens (Meet `"Ready to join?"`, `"You are offline"`, App Store ads, browser upload/auth tabs, games).
   - Remove pure non-class pages using [drop_pdf_pages.py](./scripts/drop_pdf_pages.py), which renumbers bookmarks while preserving exact video timestamps:
     ```powershell
     python "<skill_dir>\scripts\drop_pdf_pages.py" "<out_dir>\<stem>_Notes.pdf" --drop 1,2
     ```
     *(If intro pages are dropped, note the baked-in footer offset — e.g., PDF page `X` prints `Page (X+1)/N_orig` — in both the Editorial Key and Page Coverage Audit intro.)*
   - Keep brief notebook app-preview covers or earlier-topic GoodNotes flashes so they are preserved in the Appendix and the Coverage Audit stays 100% transparent.
   - Confirm full-res ink sharpness by rendering 2–3 dense pages if any text looks soft.

---

## Phase 2 — Export Board Pages to PNGs & Transcribe Class Voice (Parallel)

Export PNGs first (creates `meta.json`), then run audio transcription so both Phase 2 and Phase 3 have exact timestamp windows:

1. **Export board PNGs** via [export_board_pages.py](./scripts/export_board_pages.py):
   ```powershell
   python "<skill_dir>\scripts\export_board_pages.py" "<out_dir>\<stem>_Notes.pdf" --out-dir "<scratch>\pages" --dpi 135
   ```
   *(Pages are zero-padded dynamically — e.g. `p01.png` for `<100` pages, `p001.png` for `>=100` pages.)*
2. **Transcribe teacher voice offline** (supports PyAV-free `wave` + `numpy` WAV loading; exits cleanly with `has_audio: false` on silent videos):
   - **Recommended for code-switched classes (Bengali/Hindi + English) or long CPU runs:** use [chunked_audio.py](./scripts/chunked_audio.py) with `--model small --language auto --task translate` (avoids `base` repetition loops in `transcribe` mode, checkpoints each `chunk_XX.{txt,json}` for instant resume after restarts, and captures opening dictation windows for long single-page derivations shown `> 120 s`):
     ```powershell
     python -u "<skill_dir>\scripts\chunked_audio.py" "<video.mkv>" `
       --meta "<scratch>\pages\meta.json" `
       --out-dir "<scratch>\audio" `
       --chunk-size 19 --model small --language auto --task translate
     ```
   - **Alternative for pure-English lectures:** single-pass [transcribe_audio.py](./scripts/transcribe_audio.py):
     ```powershell
     python -u "<skill_dir>\scripts\transcribe_audio.py" "<video.mp4>" --out-dir "<scratch>\audio" --model base --language en
     ```
   - Produces `<scratch>\audio\transcript.json`, `transcript.txt` (`[HH:MM:SS --> HH:MM:SS] ...`), and (in chunked mode) ready-made `chunk_XX.txt` slices matching each transcription chunk.
   - Reserve `--model small --beam-size 3` (or `5`) for targeted re-checks of flagged timestamps in Phase 6 (`--from-tex` / `--windows`).

> **Truth Hierarchy (CRITICAL):** Whisper regularly mishears math tokens (`"two"`/`"to"`, `"pi"`/`"pie"`, `"B"`/`"D"`, `"n"`/`"m"`, `"minus"`/`"my"`). Audio **supports and cross-checks** the board — **never** let raw speech silently override clearly written board math! Always cite `\textcolor{audioteal}{[Audio @ HH:MM:SS: ...]}` when resolving ambiguous ink or adding spoken tips, and `\textcolor{checkamber}{[Check: board writes X, audio @ HH:MM:SS says Y]}` whenever board and speech disagree.

---

## Phase 3 — Faithful Chunked LaTeX Transcription

Never feed a 40–130 page lecture into one generation pass (causes skipped steps, summaries, or token cutoffs).

1. **Split sequentially into chunks of 15–20 pages** (e.g., `p.1–19`, `p.20–38`, ...).
2. **Confirm matching audio context for each chunk:** If you ran `chunked_audio.py` with the same `--chunk-size`, `<scratch>\audio\chunk_XX.txt` already matches pages `p.start..p.end` (including long-page opening dictation). Otherwise, slice from `transcript.json` using [transcribe_audio.py](./scripts/transcribe_audio.py) `--query` (pad ±30–45 s around the chunk's earliest `shown` start and latest `shown` end from `meta.json`):
   ```powershell
   python "<skill_dir>\scripts\transcribe_audio.py" --query "<scratch>\audio\transcript.json" --range "<HH:MM:SS>-<HH:MM:SS>" --pad 45 --out-txt "<scratch>\audio\chunk_01.txt"
   ```
3. Read [chunk_transcriber_prompt.md](./references/chunk_transcriber_prompt.md) and dispatch chunks to `self` subagents writing `<scratch>\tex\chunk_01.tex`, `chunk_02.tex`, ...
   - **Concurrency cap:** Run at most **2–4** concurrent transcription subagents to avoid API `429 RESOURCE_EXHAUSTED` errors. If a subagent hits 429, fall back to smaller batches or direct sequential transcription.
   - Every chunk transcriber must inspect **every single PNG** in its range with `read_file` **AND** read its matching `chunk_XX.txt` audio slice to recover toolbar-occluded statements, clarify illegible ink (`[Audio @ HH:MM:SS: ...]`), catch verbal shortcuts/corrections, and flag board-vs-audio mismatches (`[Check: ...]`) without silently altering board math.
   - Merge scrolling overlaps without duplicating lines, mark illegible/cut-off ink with `[unclear: ...]` / `[clipped: ...]`, recreate figures in compilable `tikz` (or structured `tcolorbox`), isolate unrelated/earlier-topic flashes as `% APPENDIX_CANDIDATE`, tag `% STARTS_MID_PROBLEM` / `% ENDS_MID_PROBLEM`, and end with a complete page-map + `% FORMULA:` comment block.
   - **Record Mains year & item metadata** before every `\subsection` (and inside `% ITEM_META:` comments): `% ITEM_META: qnum=... | type=question|partial_question|theory|appendix | written_year=2023|none | spoken_year=2023@HH:MM:SS|none`. Never confuse normal numeric quantities (`2000 Hz`, `2020 rpm`) or UI names with exam years!
   - Prefer `\mathrm{d}` over `\dd{}` for differentials so notation is clean and unambiguous across engines.

---

## Phase 4 — Assemble `.tex` File(s) & Compile Multi-Pass PDF(s)

> **Always build the full board-screenshot PDF (`<stem>_Notes.pdf`) first**, then assemble `<stem>_Notes_Typed_Notes.tex` with **all** questions and answers. When Mains year separation = **Yes**, also assemble `<stem>_Questions_Only.tex`.

### 4A. Full Complete Typed Notes (`<stem>_Notes_Typed_Notes.tex` → `.pdf`)
1. Start from [preamble_template.tex](./resources/preamble_template.tex) (deep navy/slate headings, amber `[Check]`, muted crimson `[unclear]`, teal `[Audio]`, `tcolorbox`, `booktabs`, `longtable`, `tikz`, `fancyhdr`, `hyperref`).
2. Stitch all chunks cleanly into `<out_dir>\<stem>_Notes_Typed_Notes.tex`:
   - **Merge boundary splits** seamlessly (problems starting at the end of chunk `k` and continuing in chunk `k+1`, or revisited pages later in the recording). Keep zero duplicates and zero blended distinct problems.
   - **Organize chronologically** under clear `\section{...}` topic headings.
   - **Move all `% APPENDIX_CANDIDATE` blocks** into `\section*{Appendix: Briefly Referenced Pages}` (added to TOC via `\addcontentsline`).
   - **Include `\section{Key Formulas \& Shortcuts}`** consolidating every `% FORMULA:` item and final boxed result (main + appendix).
   - **Include `\section*{Page Coverage Audit}`** using `longtable` + `booktabs` mapping **every single PDF page `1..N`** (note any baked-in footer offset if intro pages were dropped in Phase 1!), exact timestamp, mapped section/appendix, and status.
   - When Mains year separation = **Yes**, add `\newpage`, `\subsection*{Mains Year Separation Summary}`, and `\markboth{Mains Year Separation Summary}{}` (so the running header updates cleanly) inside the Full Notes PDF after the Coverage Audit, listing each item's written/spoken year, user override, and `Included (Q#)` vs `Excluded (reason)`.
   - **Strip draft markers** (`STARTS_MID_PROBLEM`, `ENDS_MID_PROBLEM`, `APPENDIX_CANDIDATE`, `ITEM_META`) from the final `.tex`.
3. **Compile on a space-free scratch copy** (critical on Windows with Tectonic + `hyperref`, which can emit MD5 rerun errors when `\jobname` contains spaces):
   ```powershell
   Copy-Item "<out_dir>\<stem>_Notes_Typed_Notes.tex" "<scratch>\build\doc.tex" -Force
   tectonic.exe -X compile "<scratch>\build\doc.tex" --outdir "<scratch>\build" --keep-logs
   Copy-Item "<scratch>\build\doc.pdf" "<out_dir>\<stem>_Notes_Typed_Notes.pdf" -Force
   ```
   *(If using `pdflatex` / `xelatex` instead of `tectonic`, run it **twice** so the TOC and bookmarks resolve.)*

### 4B. Clean Questions-Only PDF (`<stem>_Questions_Only.tex` → `.pdf`, when separation = Yes)
1. **Build `<scratch>\separation_manifest.json`** listing every item from the chunks: `id`, `title`, `qnum`, `type` (`question`/`partial_question`/`theory`/`appendix`), `written_year`, `spoken_year`, `override` (`remove`/`include`/null), `user_decided` (bool), and `decision` (`include`/`exclude`/`skip`).
2. **Spoken-only year pause gate (mandatory):** If ANY item has `written_year == "none"` AND `spoken_year != "none"` AND `type` is `question`/`partial_question`:
   - **STOP and ask the user per video** (`ask_question`) listing every such question, its short statement, and the spoken quote/timestamp — let the user decide **exclude** or **keep**, and set `"user_decided": true`.
3. **Default inclusion rule:**
   - Include if `type` is `question` or `partial_question` AND `written_year == "none"` (unless spoken-only-year decision or user `remove` excludes it).
   - Force-include if user specified it in the `include` override list (even if it has a written year).
   - Skip `theory` derivations, formula sheets, and unrelated `appendix` flashes.
4. **Assemble `<out_dir>\<stem>_Questions_Only.tex`** using [questions_only_template.tex](./resources/questions_only_template.tex):
   - Renumber sequentially with `\examq` (complete questions) and `\examqpartial` (partial/setup-only questions tagged **`[partial]`**), separated by `\qsep`.
   - **Strictly clean exam sheet:** NO solutions, NO boxed answers, NO answer blanks/extra workspace, NO source timestamps, NO `[p.X]`, NO `[Check]`, NO `[Audio]`, NO Key Formulas, NO Appendix, NO Coverage Audit.
   - **Clean question diagrams:** Keep only diagrams/circuits/graphs/options belonging to the question statement; **strip** solved currents/charges, ticks/circles on correct MCQ options, final result annotations, or answer hints!
   - Keep a neutral `[unclear: ...]` / `[clipped: ...]` tag **only** when question-statement ink itself is genuinely unreadable/cut off (never invent numbers).
5. **Compile on a space-free scratch copy:**
   ```powershell
   Copy-Item "<out_dir>\<stem>_Questions_Only.tex" "<scratch>\build\questions.tex" -Force
   tectonic.exe -X compile "<scratch>\build\questions.tex" --outdir "<scratch>\build" --keep-logs
   Copy-Item "<scratch>\build\questions.pdf" "<out_dir>\<stem>_Questions_Only.pdf" -Force
   ```

---

## Phase 5 — Automated & Visual Build Verification Gate

Run [audit_typed_pdf.py](./scripts/audit_typed_pdf.py) on the full notes PDF:
```powershell
python "<skill_dir>\scripts\audit_typed_pdf.py" `
  --typed-pdf "<out_dir>\<stem>_Notes_Typed_Notes.pdf" `
  --typed-tex "<out_dir>\<stem>_Notes_Typed_Notes.tex" `
  --expected-pages <N> `
  --meta "<scratch>\pages\meta.json" `
  --log "<scratch>\build\doc.log" `
  --out-dir "<scratch>\audit" `
  --strict-log
```
When Mains year separation = **Yes**, also run [audit_questions_pdf.py](./scripts/audit_questions_pdf.py) on the Questions-Only PDF:
```powershell
python "<skill_dir>\scripts\audit_questions_pdf.py" `
  --questions-pdf "<out_dir>\<stem>_Questions_Only.pdf" `
  --questions-tex "<out_dir>\<stem>_Questions_Only.tex" `
  --log "<scratch>\build\questions.log" `
  --manifest "<scratch>\separation_manifest.json" `
  --out-dir "<scratch>\audit_q" `
  --strict-log
```
**Gate requirements before moving to Phase 6:**
- Full Notes PDF: `0` LaTeX errors, `0` undefined refs, `0` `Overfull \hbox > 10pt` (target `0` total), `0` `Underfull \hbox`, audit table `1..N` exact (`missing=[]`, `dups=[]`, `extra=[]`, `timestamp_mismatches=0`), zero leftover draft markers, every `??` verified as literal teacher notation, zero orphan pages.
- Questions-Only PDF (if generated): `0` LaTeX errors/undefined refs/overfulls, strictly sequential `Q1..QM`, **0** solution/hint/timestamp/`[Check]`/`[Audio]`/`\boxed` leaks *(inspect any word-regex flag like `"number of solutions"` to distinguish question text from answer leaks)*, `unresolved_spoken_year=0`, manifest include count matches `M`, every 4-digit year-like token confirmed non-exam (e.g., class date in title/header or math exponent like `2007`, or user-overridden).
- Visually inspect **all** generated `typed_sheet_*.jpg` **and** `questions_sheet_*.jpg` contact sheets with `read_file`.

---

## Phase 6 — Double-Check Adversarial Verification Audit: Board + Voice (Mandatory)

First, run a **targeted higher-accuracy Whisper pass (`--model small`, `--beam-size 3`, `--pad 45`)** on every timestamped subsection containing `[unclear]`, `[clipped]`, or `[Check]` so the auditor hears the clearest possible audio for every ambiguous spot (for problems longer than 6 min, `transcribe_audio.py` automatically samples both the opening dictation AND at least the final `65 s` before page capture so spoken final answers are never skipped):
```powershell
python -u "<skill_dir>\scripts\transcribe_audio.py" "<video.mp4>" --from-tex "<out_dir>\<stem>_Notes_Typed_Notes.tex" --pad 45 --out-dir "<scratch>\audio_checks" --model small --language auto --task translate --beam-size 3
```
*(Skip only if the video has no audio track. On code-switched lectures where a spoken year or final answer still falls in a gap between windows, run a quick `--windows "HH:MM:SS-HH:MM:SS"` pass to close it!)*

Then read [verification_audit_prompt.md](./references/verification_audit_prompt.md) and run all checks **independently** (Checks 1–6 for single PDF, Checks 1–7 when Questions-Only PDF is generated, plus Verdict):
- Prefer a **fresh-context verifier subagent** (`self`) with zero transcription history so it checks adversarially.
- **Fallback:** If the subagent fails with `429 RESOURCE_EXHAUSTED`, perform the exact same checks directly in the current session — **never skip this phase**.
- Side-by-side comparison requirements:
  1. **Page Coverage (`1..N`)** — audit table + actual presence in `.tex` body/appendix.
  2. **High-Risk Math Spot-Check (≥ 10–14 problems)** — open original `pXX.png` directly against typed `.tex`/PDF; crop zoomed PNGs of ambiguous handwritten regions when needed!
  3. **Audio Cross-Verification Check** — compare `windows_transcript.txt` (+ `transcript.txt`) against every `[unclear]`, `[clipped]`, `[Check]`, toolbar-occluded problem statement, final answer, and spoken sign/unit correction. Resolve confirmed ambiguities with `[Audio @ HH:MM:SS: ...]`, and flag any remaining board-vs-voice discrepancy explicitly!
  4. **Diagram & Figure Check** — re-render TikZ-heavy typed pages at **150 DPI** (`--render-pages`) and inspect visually for label touches, overlaps, clipping, missing arrows, or inverted geometry.
  5. **Duplicate / Overlap Check** — inspect every chunk seam and revisited scroll page.
  6. **PDF Visual & Formatting Check** — inspect every contact sheet + Title/TOC, Key Formulas, and Audit `longtable`.
  7. **Questions-Only Separation & Cleanliness Check** *(when Mains year separation = Yes)* — confirm every written-year question is excluded (unless force-included), every user remove/include override is applied, every spoken-only-year question matches the user's decision, **zero** solution/answer/tick/hint/timestamp leaks (including inside TikZ diagrams!), `[partial]` items retained, theory/appendix excluded, sequential `Q1..QM`, and all `questions_sheet_*.jpg` pages visually clean.
  8. **Verdict Scorecard** — `Check 1..7 | Status | Issues Found`, ending with `FINAL STATUS: PASS (Ready to Study)` or `FINAL STATUS: NEEDS FIXES (<count> issues)`.

---

## Phase 7 — Surgical Patch, Re-Verify & Clean Delivery

1. For **every** issue found in Phase 6 (even minor TikZ label touches or a leaked tick mark on a Questions-Only diagram), edit the affected `.tex` file(s), **recompile** via the space-free build path, check `.log`, **re-render the modified PDF pages at 150 DPI**, and **visually inspect the fresh images** with `read_file` to prove the fix landed cleanly without introducing a new collision!
2. Ensure the output directory contains **only** the clean final deliverables (no stray `.aux`, `.log`, `.out`, `.toc` files):
   - `<stem>_Notes.pdf` (original full cropped board screenshots)
   - `<stem>_Notes_Typed_Notes.pdf` (verified complete Q&A typed PDF)
   - `<stem>_Notes_Typed_Notes.tex` (complete compilable LaTeX source)
   - `<stem>_Questions_Only.pdf` *(when Mains year separation = Yes)* (verified clean yearless practice sheet)
   - `<stem>_Questions_Only.tex` *(when Mains year separation = Yes)* (clean LaTeX source)
3. Present a concise summary with clickable `file:///` links, page/bookmark/diagram counts, `[unclear]` / `[clipped]` / `[Check]` / `[Audio]` totals, key teacher slips & voice-resolved items, the **Mains Year Separation summary** (included `Q#`, excluded written-year questions, spoken-year decisions, user overrides), and the final **Verification Audit Scorecard**.
