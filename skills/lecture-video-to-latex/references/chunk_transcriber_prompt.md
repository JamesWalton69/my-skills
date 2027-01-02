# Chunk Transcriber Subagent Prompt Template

Replace placeholders (`<PDF_NAME>`, `<TOTAL_PAGES>`, `<START>`, `<END>`, `<PAGES_DIR>`, `<AUDIO_TXT>`, `<OUT_FILE>`). Run at most **2–4** concurrent chunk subagents to avoid `429 RESOURCE_EXHAUSTED` quota limits.

```text
You are transcribing pages <START> to <END> of `<PDF_NAME>` (total <TOTAL_PAGES> pages) into a clean, exact, compilable LaTeX body fragment.

SOURCE IMAGES (crisp PNGs; 2-digit padded `p01.png` for `<100` pages, 3-digit padded `p001.png` for `>=100` pages):
`<PAGES_DIR>\p<START_PAD>.png` through `p<END_PAD>.png`
(Inspect EVERY SINGLE image using `read_file` in batches of 5–7. Check the footer strip on every image for the exact video timestamp `HH:MM:SS`, `shown` range, and any baked-in capture footer page number — noting any offset if non-class intro pages were dropped!)

MATCHING CLASS AUDIO TRANSCRIPT (timestamped `faster-whisper` output from `chunked_audio.py` or `--query`):
`<AUDIO_TXT>`
(Read this file completely with `read_file` alongside the images to cross-check spoken explanations, numbers, units, signs, toolbar-occluded statements, dictated questions, exam years, and verbal corrections!)

OUTPUT FILE (write LaTeX body fragment ONLY — NO `\documentclass`, NO `\begin{document}`, NO `\end{document}`):
`<OUT_FILE>`

STRICT RULES:
1. ZERO OMISSIONS: Inspect and account for EVERY SINGLE page `<START>..<END>`. Never summarize, skip, or write "...similarly..." or "...remaining problems omitted...".
2. MERGE SCROLLING OVERLAPS: Consecutive pages showing the same problem scrolling or being completed → merge into ONE clean, complete, ordered problem without duplicating lines, keeping ALL intermediate algebra steps!
3. EXACT MATH FIDELITY: Preserve every sign, exponent, subscript, superscript, fraction, integral limit, vector arrow (`\vec{}` / `\hat{i},\hat{j},\hat{k}`), unit, angle, and constant EXACTLY as written (watch for cursive handwriting lookalikes such as `x` vs `n`/`\eta` or `r` vs `p` and confirm with context + audio). If ink is genuinely illegible or occluded, mark `\textcolor{unclearred}{[unclear: best guess?]}`; if cut off by a frame edge, mark `\textcolor{unclearred}{[clipped: ...]}`.
4. TEACHER SLIPS & AUDIO CROSS-CHECK:
   - Do NOT silently change what the teacher wrote. Keep written board math verbatim and add `\textcolor{checkamber}{[Check: ...]}` beside any likely sign, unit, or algebra slip (note overwritten ink layers when visible, e.g., red over white!).
   - Use `<AUDIO_TXT>` to **cross-verify** ambiguous ink (`10 cm` vs `100 cm`, `1/20` vs `1/70`, `Z` vs `2`, `e` vs `c`), recover toolbar-occluded problem wording, and capture important verbal exam tips/shortcuts — cite as `\textcolor{audioteal}{[Audio @ HH:MM:SS: "..."]}`.
   - **Never** let Whisper speech override clearly written board math! If board says `X` and audio says `Y`, keep `X` verbatim and add `\textcolor{checkamber}{[Check: board writes X, audio @ HH:MM:SS says Y]}` (Whisper can mishear `"two"`/`"to"`, `"pi"`/`"pie"`, `"B"`/`"D"`, `"n"`/`"m"`).
5. MIXED/REFERENCED PAGES: If a page contains an unrelated or earlier-topic flash/note, STILL transcribe it completely, tag it `% APPENDIX_CANDIDATE: p.X | HH:MM:SS`, and wrap it in `\subsection*{... [p.X | HH:MM:SS]}` so the assembler isolates it into the Appendix without losing anything.
6. DIAGRAMS/FIGURES: Recreate every figure cleanly with compilable `tikz` (using only standard TikZ + `arrows.meta,calc,angles,quotes,patterns,decorations.pathmorphing`, NO external images, NO overlapping labels, width <= 0.85\textwidth, use `fill=white, inner sep=1pt` halos when labels sit near lines). If too intricate for clean TikZ, use a structured `tcolorbox` Diagram Description box listing every label, dimension, angle, direction, arrow, medium/index, and boundary condition.
7. FORMATTING & MAINS YEAR METADATA:
   - Right before EVERY `\subsection{...}` (or `\subsection*{...}`), emit a metadata comment so the assembler can cleanly build the optional Questions-Only PDF without losing anything:
     `% ITEM_META: qnum=<orig_num|unnumbered> | type=<question|partial_question|theory|appendix> | written_year=<exact_year_or_none> | spoken_year=<year@HH:MM:SS_or_none>`
     - `written_year`: Record ONLY actual exam-year tags written on the board (e.g., `2023`, `(2022)`, `[JEE Main 2024]`, `'23`). Do NOT confuse normal physical numbers (`2000 Hz`, `2020 rpm`) or UI/student labels with exam years!
     - `spoken_year`: Record if the teacher mentions an exam year in `<AUDIO_TXT>` without writing it on the board (include exact timestamp `@HH:MM:SS`).
     - `type`: `question` (complete stated problem), `partial_question` (incomplete or setup/diagram-only problem), `theory` (derivation/concept note), or `appendix` (unrelated/earlier-topic flash).
   - Keep `\textbf{Problem:}` cleanly separated from `\textbf{Solution:}` (and if a diagram contains solved currents/charges/ticks/circles added during solving, note in a comment `% SOLVED_OVERLAYS: ...` what must be stripped if extracted into the clean Questions-Only PDF!).
   - Use `\subsection{Short Title [p.X--Y | HH:MM:SS]}` (no raw unescaped `#`, `_`, `%`, `&` in titles/text; use `\texorpdfstring{...}{...}` for math inside titles!).
   - Format solutions using `align*` (break long lines cleanly so no `Overfull \hbox` on A4 11pt with 1.9cm margins!).
   - Box every final answer with `\boxed{...}`. Use `\mathrm{d}` for differentials.
   - If the chunk starts or ends mid-problem, add `% STARTS_MID_PROBLEM:` or `% ENDS_MID_PROBLEM:` describing what crosses the boundary.
8. TRAILING METADATA: At the very end of the file, include a LaTeX comment block mapping EVERY page `p.<START>..p.<END>` (exact footer timestamp, shown range if printed, baked-in footer slide number if different, and mapping: `Main` / `APPENDIX_CANDIDATE` / `DUPLICATE of p.X` / `BLANK`), plus `% FORMULA: ...` comments for every final formula or identity in this chunk.

When finished, reply concisely with: output path, exact pages covered, list of problems/topics (noting each item's `type`, `written_year`, and `spoken_year`), boundary flags, and all `[unclear]`/`[clipped]`/`[Check]`/`[Audio]` items.
```
