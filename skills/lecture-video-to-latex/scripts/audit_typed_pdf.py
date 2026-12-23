"""
Automated verification & visual-QA renderer for compiled typed LaTeX lecture PDFs.

Checks:
  1. Compiler log scan (LaTeX errors, undefined refs, Overfull/Underfull hboxes, warnings)
  2. Page Coverage Audit table completeness (1..N, zero missing/dups/extras)
  3. Audit timestamp match against exported board meta.json
  4. Leftover draft comment markers (STARTS_MID_PROBLEM, APPENDIX_CANDIDATE, etc.)
  5. Rendered PDF '??' occurrences (prints context to distinguish broken refs from 'T = ??')
  6. Counts of [unclear], [clipped], and [Check] tags
  7. Potentially sparse/orphan pages
  8. Renders all typed PDF pages into 4x4 contact sheets (+ optional 150 DPI page renders)

Usage:
    python audit_typed_pdf.py --typed-pdf out.pdf --typed-tex out.tex --expected-pages 73 ^
        --meta pages/meta.json --log build/doc.log --out-dir audit/ --render-pages 1,6,14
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
    txt = open(log_path, encoding="utf-8", errors="replace").read()
    lines = txt.splitlines()
    errors = [l for l in lines if l.startswith("!") or "LaTeX Error" in l or "Emergency stop" in l]
    undef = [l for l in lines if "undefined" in l.lower() and "infwarerr" not in l.lower()]
    overfull = [l for l in lines if "Overfull \\hbox" in l]
    underfull = [l for l in lines if "Underfull \\hbox" in l]
    warnings = [
        l for l in lines
        if ("Warning" in l) and ("infwarerr" not in l)
    ]
    # Extract > 10pt overfull count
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


def main() -> int:
    ap = argparse.ArgumentParser(description="Verify compiled typed LaTeX lecture PDF and render QA sheets.")
    ap.add_argument("--typed-pdf", required=True)
    ap.add_argument("--typed-tex", required=True)
    ap.add_argument("--expected-pages", type=int, required=True, help="Total page count of the source board PDF.")
    ap.add_argument("--meta", help="Path to meta.json from export_board_pages.py (for timestamp checks).")
    ap.add_argument("--log", help="Path to compiler .log file (for error/overfull checks).")
    ap.add_argument("--out-dir", required=True, help="Output folder for contact sheets and rendered pages.")
    ap.add_argument("--render-pages", default="", help="Comma-separated 1-indexed typed PDF pages to render at 150 DPI.")
    ap.add_argument("--strict-log", action="store_true", help="Exit non-zero on Overfull > 10pt or any error/undefined ref.")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    tex = open(args.typed_tex, encoding="utf-8").read()
    doc = pymupdf.open(args.typed_pdf)
    n_pages = len(doc)
    toc = doc.get_toc()
    critical_fail = False

    print(f"=== AUDIT: {os.path.basename(args.typed_pdf)} ===")
    print(f"PDF: {os.path.getsize(args.typed_pdf):,} bytes | Pages: {n_pages} | Bookmarks: {len(toc)}")
    print(f"TeX: {len(tex):,} chars | Lines: {tex.count(chr(10)) + 1}")

    # 1. Log check
    if args.log and os.path.exists(args.log):
        log_res = parse_log(args.log)
        print(
            f"Log: errors={len(log_res['errors'])}, undef={len(log_res['undefined'])}, "
            f"overfull={len(log_res['overfull'])} (>10pt: {len(log_res['overfull_gt10'])}), "
            f"underfull={len(log_res['underfull'])}, warnings={len(log_res['warnings'])}"
        )
        for label in ("errors", "undefined", "overfull_gt10", "warnings"):
            for item in log_res[label][:10]:
                print(f"  [{label}] {item}")
        if log_res["errors"] or log_res["undefined"] or (args.strict_log and log_res["overfull_gt10"]):
            critical_fail = True

    # 2. '??' scan in rendered PDF text
    full_txt = "\n".join(doc[i].get_text() for i in range(n_pages))
    qq_matches = list(re.finditer(r".{0,25}\?\?.{0,25}", full_txt))
    print(f'PDF "??" occurrences: {len(qq_matches)}')
    for m in qq_matches[:15]:
        print("  ?? ctx:", repr(m.group(0)))

    # 3. Leftover marker comments
    markers = ["STARTS_MID_PROBLEM", "ENDS_MID_PROBLEM", "APPENDIX_CANDIDATE", "CONTINUE_FROM_PAGE", "TODO", "FIXME"]
    for kw in markers:
        c = tex.count(kw)
        if c:
            print(f"  [WARN] Leftover marker '{kw}': {c}")
            if kw in ("STARTS_MID_PROBLEM", "ENDS_MID_PROBLEM", "APPENDIX_CANDIDATE", "CONTINUE_FROM_PAGE"):
                critical_fail = True

    # 4. Editorial annotation counts
    n_unclear = len(re.findall(r"\[unclear\b", tex, flags=re.I))
    n_clipped = len(re.findall(r"\[clipped\b", tex, flags=re.I))
    n_check = len(re.findall(r"\[Check\b", tex))
    n_audio = len(re.findall(r"\[Audio\b", tex, flags=re.I))
    print(f"Annotations in TeX: [unclear]={n_unclear}, [clipped]={n_clipped}, [Check]={n_check}, [Audio]={n_audio}")

    # 5. Page Coverage Audit table completeness & timestamp verification
    audit_idx = tex.rfind(r"\section*{Page Coverage Audit}")
    if audit_idx == -1:
        print("[FAIL] Missing \\section*{Page Coverage Audit}")
        critical_fail = True
    else:
        audit_sec = tex[audit_idx:]
        row_re = re.compile(r"^\s*(?:\\textbf\{)?(?:p\.\s*)?(\d{1,3})(?:\})?\s*&", flags=re.M)
        nums = [int(x) for x in row_re.findall(audit_sec)]
        expected = list(range(1, args.expected_pages + 1))
        missing = sorted(set(expected) - set(nums))
        dups = sorted(x for x in set(nums) if nums.count(x) > 1)
        extra = sorted(set(nums) - set(expected))
        print(f"Audit table: rows={len(nums)} | unique={len(set(nums))} | missing={missing} | dups={dups} | extra={extra}")
        if missing or dups or extra:
            critical_fail = True

        if args.meta and os.path.exists(args.meta):
            meta = json.load(open(args.meta, encoding="utf-8"))
            ts_mismatches = []
            for m in re.finditer(r"^\s*(?:\\textbf\{)?(?:p\.\s*)?(\d{1,3})(?:\})?\s*&([^\\]+)\\\\", audit_sec, flags=re.M):
                pno = int(m.group(1))
                row_txt = m.group(2)
                if 1 <= pno <= len(meta):
                    tm = re.search(r"(\d{2}:\d{2}:\d{2})", meta[pno - 1]["toc"])
                    if tm and tm.group(1) not in row_txt:
                        ts_mismatches.append((pno, tm.group(1), row_txt[:60].strip()))
            print(f"Audit timestamp mismatches vs meta.json: {len(ts_mismatches)}")
            for mm in ts_mismatches[:10]:
                print("  [TS MISMATCH]", mm)
            if ts_mismatches:
                critical_fail = True

    # 6. Sparse/orphan page check
    sparse = []
    for i in range(n_pages):
        tl = len(doc[i].get_text().strip())
        dr = len(doc[i].get_drawings())
        if tl < 120 and dr < 5:
            sparse.append((i + 1, tl, dr))
    print(f"Potentially sparse/orphan pages: {sparse}")

    # 7. Render 4x4 contact sheets of ALL typed PDF pages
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
        sp = os.path.join(args.out_dir, f"typed_sheet_{si // per + 1:02d}.jpg")
        cv2.imwrite(sp, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
        print(f"Saved sheet: {sp}")

    # 8. Optional 150 DPI renders of high-risk / TikZ / fixed pages
    if args.render_pages.strip():
        for x in args.render_pages.split(","):
            x = x.strip()
            if not x:
                continue
            pno = int(x)
            if 1 <= pno <= n_pages:
                fp = os.path.join(args.out_dir, f"full_p{pno:02d}.png")
                doc[pno - 1].get_pixmap(dpi=150).save(fp)
                print(f"Saved 150 DPI page: {fp}")

    doc.close()
    print(f"RESULT: {'FAIL' if critical_fail else 'PASS (proceed to visual + adversarial audit)'}")
    return 1 if critical_fail else 0


if __name__ == "__main__":
    raise SystemExit(main())
