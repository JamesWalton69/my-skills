r"""
Automated verification & visual-QA renderer for the clean Questions-Only PDF
generated when Mains year separation is enabled.

Checks:
  1. Compiler log scan (LaTeX errors, undefined refs, Overfull/Underfull hboxes, warnings)
  2. Sequential question numbering (\examq / \examqpartial or Q1., Q2., ...) with zero gaps/dups
  3. Solution / hint / metadata leak scan (boxed answers, Solution, [Check], [Audio], timestamps,
     [p.X], Appendix, Key Formulas, Page Coverage Audit, answer key)
  4. Possible written exam-year leak scan (4-digit years 1990-2029 in rendered PDF text)
  5. Optional --manifest JSON cross-check:
       - Confirms unresolved spoken-only years were NOT silently decided without user input
       - Confirms final included count matches \examq + \examqpartial count
       - Prints exact exclusion/inclusion breakdown
  6. Sparse/orphan page check and '??' broken-ref check
  7. Renders all pages into 4x4 contact sheets (+ optional 150 DPI page renders)

Usage:
    python audit_questions_pdf.py --questions-pdf q.pdf --questions-tex q.tex ^
        --log build/q.log --manifest scratch/separation_manifest.json --out-dir audit_q/ --render-pages 1,2
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys

import cv2
import numpy as np
import pymupdf


def parse_log(log_path: str) -> dict:
    with open(log_path, encoding="utf-8", errors="replace") as f:
        txt = f.read()
    lines = txt.splitlines()
    errors = [l for l in lines if l.startswith("!") or "LaTeX Error" in l or "Emergency stop" in l]
    undef = [l for l in lines if "undefined" in l.lower() and "infwarerr" not in l.lower()]
    overfull = [l for l in lines if "Overfull \\hbox" in l]
    underfull = [l for l in lines if "Underfull \\hbox" in l]
    warnings = [l for l in lines if "Warning" in l and "infwarerr" not in l]
    over_gt10 = []
    for l in overfull:
        m = re.search(r"([0-9.]+)pt too wide", l)
        if m and float(m.group(1)) > 10.0:
            over_gt10.append(l)
    return {
        "errors": errors,
        "undefined": undef,
        "overfull": overfull,
        "overfull_gt10": over_gt10,
        "underfull": underfull,
        "warnings": warnings,
    }


def strip_tex_comments(tex: str) -> str:
    """Strip unescaped % comments so template instructions do not cause false leak hits."""
    out_lines = []
    for line in tex.splitlines():
        out_lines.append(re.sub(r"(?<!\\)%.*$", "", line))
    return "\n".join(out_lines)


def main() -> int:
    ap = argparse.ArgumentParser(description="Verify clean Questions-Only LaTeX PDF and render QA contact sheets.")
    ap.add_argument("--questions-pdf", required=True)
    ap.add_argument("--questions-tex", required=True)
    ap.add_argument("--log", help="Path to compiler .log file.")
    ap.add_argument("--manifest", help="Optional JSON manifest tracking every class item's year/type/decision.")
    ap.add_argument("--out-dir", required=True, help="Output folder for contact sheets and rendered pages.")
    ap.add_argument("--render-pages", default="", help="Comma-separated 1-indexed pages to render at 150 DPI.")
    ap.add_argument("--strict-log", action="store_true", help="Fail on Overfull > 10pt or any error/undefined ref.")
    ap.add_argument("--allow-years", default="", help="Comma-separated 4-digit numbers allowed in text (e.g. 2000).")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    with open(args.questions_tex, encoding="utf-8") as f:
        tex_raw = f.read()
    # Restrict leak scans to document body (after \begin{document}) without comments
    body_start = tex_raw.find(r"\begin{document}")
    tex_body = strip_tex_comments(tex_raw[body_start:] if body_start != -1 else tex_raw)

    doc = pymupdf.open(args.questions_pdf)
    n_pages = len(doc)
    full_txt = "\n".join(doc[i].get_text() for i in range(n_pages))
    critical_fail = False
    warnings_found = 0

    print(f"=== QUESTIONS-ONLY AUDIT: {os.path.basename(args.questions_pdf)} ===")
    print(f"PDF: {os.path.getsize(args.questions_pdf):,} bytes | Pages: {n_pages}")
    print(f"TeX: {len(tex_raw):,} chars | Lines: {tex_raw.count(chr(10)) + 1}")

    # 1. Log check
    if args.log and os.path.exists(args.log):
        lr = parse_log(args.log)
        print(
            f"Log: errors={len(lr['errors'])}, undef={len(lr['undefined'])}, "
            f"overfull={len(lr['overfull'])} (>10pt: {len(lr['overfull_gt10'])}), "
            f"underfull={len(lr['underfull'])}, warnings={len(lr['warnings'])}"
        )
        for label in ("errors", "undefined", "overfull_gt10", "warnings"):
            for item in lr[label][:10]:
                print(f"  [{label}] {item}")
        if lr["errors"] or lr["undefined"] or (args.strict_log and lr["overfull_gt10"]):
            critical_fail = True

    # 2. Sequential question count (TeX macro usage + rendered Q1..QM check)
    tex_q_full = len(re.findall(r"\\examq(?!partial)\b", tex_body))
    tex_q_part = len(re.findall(r"\\examqpartial\b", tex_body))
    tex_q_total = tex_q_full + tex_q_part
    rendered_q_nums = [int(m) for m in re.findall(r"(?:^|\n)\s*Q(\d+)\.", full_txt)]
    print(f"TeX questions: total={tex_q_total} (complete={tex_q_full}, partial={tex_q_part})")
    if rendered_q_nums:
        expected = list(range(1, len(rendered_q_nums) + 1))
        ok_seq = rendered_q_nums == expected
        print(f"Rendered Q labels: count={len(rendered_q_nums)} | sequential={ok_seq} | found={rendered_q_nums[:25]}")
        if not ok_seq or (tex_q_total > 0 and len(rendered_q_nums) != tex_q_total):
            print("  [FAIL] Question numbering gap, duplicate, or count mismatch!")
            critical_fail = True
    elif tex_q_total == 0:
        print("  [FAIL] Zero questions found in Questions-Only PDF!")
        critical_fail = True

    # 3. Solution / hint / metadata leak scan
    leak_patterns = [
        ("boxed_answer", r"\\boxed\b", tex_body),
        ("solution_heading", r"\bSolution\s*:|\bSolutions\b|\\textbf\{Solution", tex_body),
        ("answer_label", r"\bAnswer\s*:|\\textbf\{Ans\b|\bAns\s*[:=]", tex_body),
        ("check_note", r"\[Check\b", full_txt),
        ("audio_note", r"\[Audio\b|Audio\s*@", full_txt),
        ("timestamp", r"\b\d{2}:\d{2}:\d{2}\b", full_txt),
        ("source_page_ref", r"\[p\.\s*\d+", full_txt),
        ("meta_sections", r"Key Formulas|Page Coverage Audit|Appendix\s*:", full_txt),
        ("draft_markers", r"STARTS_MID_PROBLEM|ENDS_MID_PROBLEM|APPENDIX_CANDIDATE|CONTINUE_FROM_PAGE", tex_raw),
    ]
    print("Leak scan:")
    for name, pat, hay in leak_patterns:
        hits = list(re.finditer(pat, hay, flags=re.I))
        if hits:
            print(f"  [FAIL LEAK] {name}: {len(hits)} hit(s)")
            for h in hits[:5]:
                s0 = max(0, h.start() - 25)
                s1 = min(len(hay), h.end() + 25)
                print(f"     ctx: {hay[s0:s1]!r}")
            critical_fail = True
    if not critical_fail:
        print("  0 solution/metadata leaks detected (verify TikZ/ticks visually too!).")

    # 4. Written exam-year check in rendered PDF text (warn for human/auditor inspection)
    allowed = {x.strip() for x in args.allow_years.split(",") if x.strip()}
    year_hits = []
    for m in re.finditer(r"\b(199\d|20[0-2]\d)\b", full_txt):
        if m.group(1) in allowed:
            continue
        s0, s1 = max(0, m.start() - 24), min(len(full_txt), m.end() + 24)
        year_hits.append((m.group(1), full_txt[s0:s1].replace("\n", " ")))
    print(f"4-digit year-like tokens in PDF (1990-2029): {len(year_hits)}")
    for yr, ctx in year_hits[:15]:
        print(f"  [YEAR CHECK] {yr}: ...{ctx}...")
        warnings_found += 1

    # 5. '??' scan
    qq_matches = list(re.finditer(r".{0,20}\?\?.{0,20}", full_txt))
    print(f'PDF "??" occurrences: {len(qq_matches)}')
    for m in qq_matches[:10]:
        print("  ?? ctx:", repr(m.group(0)))

    # 6. Optional manifest cross-check
    if args.manifest and os.path.exists(args.manifest):
        with open(args.manifest, encoding="utf-8") as f:
            mf = json.load(f)
        items = mf if isinstance(mf, list) else mf.get("items", [])
        included = [x for x in items if x.get("decision") == "include"]
        excluded = [x for x in items if x.get("decision") == "exclude"]
        skipped = [x for x in items if x.get("decision") == "skip"]
        unresolved_spoken = [
            x for x in items
            if str(x.get("written_year", "none")).lower() in ("none", "", "null")
            and str(x.get("spoken_year", "none")).lower() not in ("none", "", "null")
            and not x.get("user_decided", False)
            and x.get("type") in ("question", "partial_question")
        ]
        print(
            f"Manifest: total={len(items)} | include={len(included)} | "
            f"exclude={len(excluded)} | skip(theory/appendix)={len(skipped)} | "
            f"unresolved_spoken_year={len(unresolved_spoken)}"
        )
        if tex_q_total > 0 and len(included) != tex_q_total:
            print(f"  [FAIL] Manifest include count ({len(included)}) != TeX question count ({tex_q_total})!")
            critical_fail = True
        if unresolved_spoken:
            print("  [FAIL] Unresolved spoken-only year question(s) — ASK user per video before finalizing:")
            for x in unresolved_spoken:
                print(f"     {x.get('id', '?')} | spoken={x.get('spoken_year')} | {x.get('title', '')}")
            critical_fail = True

    # 7. Sparse/orphan page check
    sparse = []
    for i in range(n_pages):
        tl = len(doc[i].get_text().strip())
        dr = len(doc[i].get_drawings())
        if tl < 100 and dr < 5:
            sparse.append((i + 1, tl, dr))
    print(f"Potentially sparse/orphan pages: {sparse}")

    # 8. Render 4x4 contact sheets
    thumbs = []
    for i in range(n_pages):
        pix = doc[i].get_pixmap(dpi=100)
        arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
        if pix.n == 4:
            arr = cv2.cvtColor(arr, cv2.COLOR_RGBA2BGR)
        elif pix.n == 3:
            arr = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
        tw = 420
        th = int(round(arr.shape[0] * tw / arr.shape[1]))
        tb = cv2.resize(arr, (tw, th), interpolation=cv2.INTER_AREA)
        cv2.rectangle(tb, (0, 0), (tw - 1, th - 1), (120, 120, 120), 1)
        cv2.rectangle(tb, (0, 0), (70, 22), (20, 40, 90), -1)
        cv2.putText(tb, f"p.{i + 1}", (6, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.52, (255, 255, 255), 1, cv2.LINE_AA)
        thumbs.append(tb)

    cols, rows = 4, 4
    per = cols * rows
    tw = thumbs[0].shape[1]
    th = max(t.shape[0] for t in thumbs)
    for si in range(0, len(thumbs), per):
        batch = thumbs[si:si + per]
        sheet = np.full((rows * th, cols * tw, 3), 235, dtype=np.uint8)
        for j, tb in enumerate(batch):
            rr, cc = divmod(j, cols)
            sheet[rr * th:rr * th + tb.shape[0], cc * tw:cc * tw + tb.shape[1]] = tb
        sp = os.path.join(args.out_dir, f"questions_sheet_{si // per + 1:02d}.jpg")
        cv2.imwrite(sp, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
        print(f"Saved sheet: {sp}")

    if args.render_pages.strip():
        for x in args.render_pages.split(","):
            x = x.strip()
            if not x:
                continue
            pno = int(x)
            if 1 <= pno <= n_pages:
                fp = os.path.join(args.out_dir, f"q_full_p{pno:02d}.png")
                doc[pno - 1].get_pixmap(dpi=150).save(fp)
                print(f"Saved 150 DPI page: {fp}")

    doc.close()
    print(f"RESULT: {'FAIL' if critical_fail else f'PASS (year_check_warnings={warnings_found}; proceed to visual + adversarial audit)'}")
    return 1 if critical_fail else 0


if __name__ == "__main__":
    raise SystemExit(main())
