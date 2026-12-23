"""
Export every page of a board-screenshot PDF to crisp PNGs (p01.png..pNN.png)
plus meta.json containing TOC titles, footer text, and image dimensions.

Usage:
    python export_board_pages.py "C:\\path\\to\\class_Notes.pdf" --out-dir "<scratch>\\pages" --dpi 135
"""

from __future__ import annotations

import argparse
import json
import os

import pymupdf


def main() -> int:
    ap = argparse.ArgumentParser(description="Export PDF pages to PNGs and meta.json for transcription & auditing.")
    ap.add_argument("pdf", help="Input board-screenshot PDF path.")
    ap.add_argument("--out-dir", required=True, help="Output directory for pXX.png and meta.json.")
    ap.add_argument("--dpi", type=int, default=135, help="Render DPI (default: 135).")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    doc = pymupdf.open(args.pdf)
    toc = doc.get_toc()
    pad = max(2, len(str(len(doc))))
    meta = []

    for i in range(len(doc)):
        page = doc[i]
        pix = page.get_pixmap(dpi=args.dpi)
        fn = f"p{i + 1:0{pad}d}.png"
        fp = os.path.join(args.out_dir, fn)
        pix.save(fp)
        txt = page.get_text().strip()
        ts_title = toc[i][1] if i < len(toc) else f"Page {i + 1:0{pad}d}"
        meta.append({
            "page": i + 1,
            "file": fp,
            "toc": ts_title,
            "footer": txt,
            "w": pix.width,
            "h": pix.height,
        })

    meta_path = os.path.join(args.out_dir, "meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    first = toc[0][1] if toc else "-"
    last = toc[-1][1] if toc else "-"
    doc.close()
    print(f"Exported {len(meta)} PNGs ({args.dpi} DPI) -> {args.out_dir}")
    print(f"Range: {first} -> {last}")
    print(f"Meta: {meta_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
