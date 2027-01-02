# Adversarial Verification Audit Prompt Template

Run **after** assembling, compiling, and running `scripts/audit_typed_pdf.py`. Prefer a fresh-context `self` subagent (zero transcription history). **Fallback:** if the subagent hits `429 RESOURCE_EXHAUSTED`, execute these exact same 6 checks directly in the parent turn — never skip verification!

```text
Perform a STRICT, ADVERSARIAL VERIFICATION AUDIT comparing the generated typed notes PDF/LaTeX against the ORIGINAL class board screenshots (`<SRC_PDF>`, `<N>` pages).

DO NOT assume anything is right until verified directly against the original board PNGs and rendered typed PDF pages!

FILES:
- Typed PDF: `<TYPED_PDF>`
- Typed LaTeX: `<TYPED_TEX>`
- Original board PNGs (`p01.png`..`p<N>.png`): `<PAGES_DIR>`
- Full audio transcript (`transcript.txt`): `<AUDIO_FULL_TXT>` (if audio stream present)
- Targeted high-accuracy audio checks (`windows_transcript.txt`, `small` model): `<AUDIO_CHECKS_TXT>` (if audio stream present)
- Clean Questions-Only PDF & TeX (if Mains year separation = Yes): `<QUESTIONS_PDF>`, `<QUESTIONS_TEX>`, `<MANIFEST_JSON>`
- User overrides (if any): `<USER_OVERRIDES>`
- Audit render dir: `<AUDIT_DIR>`

Execute ALL checks independently:

1. PAGE COVERAGE (100% check):
   Verify programmatically + visually that EVERY page `1..<N>` of the original board PDF is listed in the Page Coverage Audit table AND actually represented in the `.tex` body or Appendix (zero silent drops, zero missing sub-questions, zero dropped final answers or referenced diagrams).

2. HIGH-RISK MATH SPOT-CHECK (at least 10–14 problems/derivations, especially dense/scrolled/overwritten ones):
   Open the ACTUAL original board PNGs side-by-side with the `.tex` and rendered typed PDF pages.
   When handwritten ink is ambiguous (e.g., red written over white, cramped zeros/exponents, faint subscripts), crop a zoomed PNG of that exact region with OpenCV/Python and inspect it with `read_file`!
   Verify:
   - Signs (`+` / `-`), powers/exponents, square roots, fractions, `2` vs `1/2`, `sin` vs `cos`
   - Limits of integration, subscripts, vector arrows, units, angles, charges
   - Final boxed answer matches the original board (or explicitly carries a `[Check: ...]` note)
   Report every mismatch as: `Original (p.X, timestamp)` vs `Typed (p.Y)` → exact fix needed.

3. AUDIO CROSS-VERIFICATION CHECK (skip only if video has no audio track):
   Read `<AUDIO_CHECKS_TXT>` (and relevant slices of `<AUDIO_FULL_TXT>`) and cross-check against EVERY `[unclear]`, `[clipped]`, `[Check]`, toolbar-occluded or shorthand-only problem statement (e.g., dictated `"find the ordinate..."` / `"find the minimum..."`), overwritten ink layer, and final boxed answer:
   - Verify `<AUDIO_CHECKS_TXT>` actually covers the opening dictation AND final-answer timestamps of every flagged/long problem; flag any timestamp gap so the parent can run a quick `--windows` pass.
   - Did the teacher speak a digit/unit/sign/statement/question goal that resolves an `[unclear]`, `[clipped]`, or shorthand prompt? Recommend replacing or supplementing with `\textcolor{audioteal}{[Audio @ HH:MM:SS: "..."]}`.
   - Did the teacher verbally catch a board slip (`"sorry, minus sign"`, `"seventy not twenty"`, `"five centimeters"`)? Confirm the `[Check]` note captures it accurately and flags the slip clearly inline.
   - Did Whisper clearly mishear a math token relative to unambiguous board ink (e.g., `"one by one"` for `"1/e"`, `"die-tricks"` for `"directrix"`)? Confirm board ink was NOT corrupted by speech.
   - Verify no stale `"pending audio re-check"` wording remains anywhere in the `.tex`!
   - Were any critical spoken exam shortcuts/hints completely missed?
   List every resolution, gap, or board-vs-voice conflict with exact timestamp.

4. DIAGRAM & FIGURE CHECK:
   Render TikZ-heavy pages of `<TYPED_PDF>` at 150 DPI under `<AUDIT_DIR>` and inspect every image visually with `read_file` alongside the corresponding original board PNG. Flag ANY inverted, misplaced, touching, overlapping, or clipped TikZ label, or missing arrow/dimension/charge/polarity.

5. DUPLICATE / OVERLAP CHECK:
   Verify NO problem was duplicated across sections (especially across chunk seams and revisited scroll pages) and NO two distinct problems accidentally blended into one.

6. PDF VISUAL & FORMATTING CHECK:
   Inspect ALL contact sheets (`typed_sheet_*.jpg`) plus full-res renders of Title/TOC, Key Formulas, and Page Coverage Audit `longtable`. Check for clipped/overflowing equations (`Overfull \hbox`), broken glyphs, `??` references (distinguishing literal teacher `T = ??` notation from broken refs!), empty/orphan pages, bad page breaks, and TOC link accuracy.

7. QUESTIONS-ONLY PDF SEPARATION & CLEANLINESS CHECK (only when Mains year separation = Yes):
   Compare `<QUESTIONS_PDF>` + `<QUESTIONS_TEX>` + `<MANIFEST_JSON>` against the full notes PDF, original board PNGs, and `<USER_OVERRIDES>`:
   - **Year filter accuracy:** Confirm NO question with a written exam year (e.g., `2023`, `2022`, `JEE Main 2024`) leaked in unless explicitly force-included by the user. Confirm NO question without a written year was accidentally dropped unless excluded by a user remove override or spoken-only-year user decision.
   - **Spoken-only year compliance:** Confirm every question with `written_year=none` and `spoken_year!=none` carries an explicit user decision (`user_decided=true`).
   - **Question-type filter:** Confirm pure theory derivations, formulas, and unrelated appendix flashes are excluded, while valid `partial_question` setups ARE included with a clean `[partial]` marker.
   - **Zero solution/spoilers leak:** Confirm NO solution steps, NO boxed answers, NO answer keys, NO `[Check]`/`[Audio]` notes, NO video timestamps or `[p.X]`, NO extra blank solve workspace, and inspect TikZ diagrams visually to confirm NO solved currents/charges, correct-option ticks/circles, or final-answer labels leaked into the diagrams!
   - **Numbering & layout:** Confirm sequential `Q1., Q2., ..., QM.`, crisp compact spacing, and inspect ALL `questions_sheet_*.jpg` pages visually.

8. VERDICT:
   - Output an exact scorecard table: `Check 1..6` (or `Check 1..7` when separation = Yes) `| Status (PASS/FAIL) | Issues Found`
   - Report exact surgical `.tex` fixes needed for ANY failed or minor-polish issue (do NOT edit `.tex` directly if acting as an independent read-only auditor — let the parent apply, recompile, re-render the fixed pages at 150 DPI, and visually confirm!).
   - End with a final line: `FINAL STATUS: PASS (Ready to Study)` or `FINAL STATUS: NEEDS FIXES (<count> issues)`.
```
