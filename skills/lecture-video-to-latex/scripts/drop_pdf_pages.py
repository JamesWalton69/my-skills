"""
Remove pure non-class pages (e.g. Meet 'Ready to join?', App Store ads, browser auth tabs)
from a board-screenshot PDF and renumber TOC bookmarks while preserving video timestamps.

Usage:
    python drop_pdf_pages.py "C:\\path\\to\\class_Notes.pdf" --drop 1,2
    python drop_pdf_pages.py "in.pdf" --drop 1,3 -o "out.pdf"
"""

from __future__ import annotations

import argparse
import os
import sys

import pymupdf


def main() -> int:
    ap = argparse.ArgumentParser(description="Drop 1-indexed pages from a PDF and renumber TOC bookmarks.")
    ap.add_argument("pdf", help="Input PDF path.")
    ap.add_argument("--drop", required=True, help="Comma-separated 1-indexed page numbers to remove (e.g. 1,2,5).")
    ap.add_argument("-o", "--output", help="Output PDF path (defaults to overwriting input atomically).")
    args = ap.parse_args()

    drop_set = {int(x.strip()) for x in args.drop.split(",") if x.strip()}
    if not drop_set:
        print("No valid page numbers specified in --drop.", file=sys.stderr)
        return 1

    doc = pymupdf.open(args.pdf)
    old_n = len(doc)
    old_toc = doc.get_toc()
    keep = [i for i in range(old_n) if (i + 1) not in drop_set]
    if not keep:
        doc.close()
        print("Refusing to drop all pages.", file=sys.stderr)
        return 1

    new_doc = pymupdf.open()
    for old_i in keep:
        new_doc.insert_pdf(doc, from_page=old_i, to_page=old_i)

    new_toc = []
    for new_i, old_i in enumerate(keep, 1):
        orig_title = old_toc[old_i][1] if old_i < len(old_toc) else f"Page {new_i:02d}"
        ts_part = orig_title[orig_title.find("("):] if "(" in orig_title else ""
        new_toc.append([1, f"Page {new_i:02d}  {ts_part}".rstrip(), new_i])
    new_doc.set_toc(new_toc)

    out_path = args.output or args.pdf
    tmp_path = out_path + ".tmp"
    new_doc.save(tmp_path, deflate=True, garbage=3)
    new_doc.close()
    doc.close()
    os.replace(tmp_path, out_path)
    dropped_actual = sorted(p for p in drop_set if 1 <= p <= old_n)
    print(f"{os.path.basename(out_path)}: {old_n} -> {len(keep)} pages (dropped {dropped_actual})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
