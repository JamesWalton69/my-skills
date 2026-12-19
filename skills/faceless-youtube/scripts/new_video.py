#!/usr/bin/env python3
"""Start a new video from a style's working example (engine + shots + script).
Usage:
  python new_video.py <style> <short-name> [--dir <parent>]
  python new_video.py --list
"""
import sys
import os
import shutil
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
STYLES_DIR = SKILL / "styles"

def list_styles():
    print("Available styles:")
    for d in sorted(STYLES_DIR.iterdir()):
        if d.is_dir():
            style_md = d / "STYLE.md"
            first_line = ""
            if style_md.exists():
                lines = style_md.read_text(encoding="utf-8").splitlines()
                if lines:
                    first_line = " - " + lines[0].replace("#", "").strip()
            print(f"  • {d.name}{first_line}")

def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("--list", "-l", "list"):
        list_styles()
        sys.exit(0)

    style = sys.argv[1]
    if len(sys.argv) < 3:
        print(f"Usage: python new_video.py <style> <short-name> [--dir <output_directory>]")
        list_styles()
        sys.exit(1)

    name = sys.argv[2]
    parent = Path.home() / "faceless-shorts"
    if "--dir" in sys.argv:
        idx = sys.argv.index("--dir")
        if idx + 1 < len(sys.argv):
            parent = Path(sys.argv[idx + 1])

    src = STYLES_DIR / style / "example"
    if not src.exists():
        print(f"Error: style '{style}' not found.")
        list_styles()
        sys.exit(1)

    dst = parent / name
    if dst.exists():
        print(f"Error: '{dst}' already exists. Pick another name or delete it first.")
        sys.exit(1)

    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dst)
    (dst / "renders").mkdir(exist_ok=True)
    (dst / "review").mkdir(exist_ok=True)

    # Clean previous audio artifacts
    for f in ["narration.wav", "mix.wav", "narration.mp3"]:
        p = dst / "data" / f
        if p.exists():
            p.unlink()

    print(f"✅ Successfully created new project: {dst}")
    print(f"🎨 Style: {style}")
    print(f"📖 Reference: Read {SKILL}/styles/{style}/STYLE.md")
    print(f"👉 Next steps: Rewrite script.json and src/shots.js for your topic!")

if __name__ == "__main__":
    main()
