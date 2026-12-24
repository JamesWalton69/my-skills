#!/usr/bin/env python3
"""Compile Dossierroom Shorts or native 16:9 story renders into a 1920x1080 YouTube longform video."""

from __future__ import annotations

import argparse
import csv
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent.parent
DOSSIER_DIR = ENGINE_DIR.parent
TOOLS_DIR = DOSSIER_DIR.parent / "tools"
sys.path.insert(0, str(TOOLS_DIR))
import brand_ops


def _ffprobe_info(ffprobe: str, path: Path) -> tuple[float, int, int]:
    out = subprocess.check_output(
        [ffprobe, "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height:format=duration",
         "-of", "json", str(path)],
        text=True,
    )
    data = json.loads(out)
    dur = float((data.get("format") or {}).get("duration") or 0.0)
    st = (data.get("streams") or [{}])[0]
    return dur, int(st.get("width") or 1080), int(st.get("height") or 1920)


def _fmt_ts(sec: float) -> str:
    s = max(0, int(round(sec)))
    h, rem = divmod(s, 3600)
    m, sec_i = divmod(rem, 60)
    return f"{h}:{m:02d}:{sec_i:02d}" if h else f"{m:02d}:{sec_i:02d}"


def compile_chapters(items: list[tuple[str, Path]], out_mp4: Path, chapters_txt: Path | None = None):
    ffmpeg = brand_ops.find_ffmpeg()
    ffprobe = brand_ops.find_ffprobe()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="dossier_longform_"))
    normalized = []
    chap_lines = []
    cursor = 0.0

    for idx, (title, src) in enumerate(items, start=1):
        dur, w, h = _ffprobe_info(ffprobe, src)
        seg = tmp_dir / f"seg_{idx:02d}.mp4"
        if w > h:
            vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=#0b0f1a,fps=30,format=yuv420p"
        else:
            # Pillarboxed vertical clip over crisp blurred ambient stage (standard high-retention YT compilation)
            vf = (
                "split=2[bg][fg];"
                "[bg]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
                "gblur=sigma=32,eq=brightness=-0.22:saturation=1.15[bg_out];"
                "[fg]scale=-2:1080[fg_out];"
                "[bg_out][fg_out]overlay=(W-w)/2:0,fps=30,format=yuv420p"
            )
        cmd = [
            ffmpeg, "-y", "-loglevel", "error", "-i", str(src),
            "-vf", vf,
            "-af", "loudnorm=I=-14:TP=-1.0:LRA=9,aresample=48000",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(seg),
        ]
        subprocess.check_call(cmd)
        normalized.append(seg)
        chap_lines.append(f"{_fmt_ts(cursor)} {title}")
        cursor += dur
        print(f"  [{idx}/{len(items)}] normalized {src.name} ({w}x{h}, {dur:.1f}s) -> {_fmt_ts(cursor)}")

    concat_list = tmp_dir / "concat.txt"
    concat_list.write_text("\n".join(f"file '{p.as_posix()}'" for p in normalized), encoding="utf-8")
    subprocess.check_call([
        ffmpeg, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(concat_list),
        "-c", "copy", "-movflags", "+faststart", str(out_mp4),
    ])

    if chapters_txt:
        chapters_txt.write_text("\n".join(chap_lines) + "\n", encoding="utf-8")
    print(f"Compiled {len(normalized)} chapters ({_fmt_ts(cursor)}) -> {out_mp4}")


def main():
    ap = argparse.ArgumentParser(description="Compile Dossierroom clips into a 16:9 1920x1080 YouTube compilation.")
    ap.add_argument("--sl", nargs="+", required=True, help="List of sl_no IDs (e.g. 097 099 101 102 104 109 111 115 121)")
    ap.add_argument("--out", default=str(ENGINE_DIR / "out" / "longform_compilation.mp4"), help="Output 16:9 MP4 path")
    args = ap.parse_args()

    _, rows = brand_ops.read_details_csv("Dossierroom")
    by_sl = {str(r["sl_no"]).strip().zfill(3): r for r in rows}
    vdir = DOSSIER_DIR / "videos"

    items = []
    for s in args.sl:
        sl3 = str(int(s)).zfill(3) if s.isdigit() else s
        r = by_sl.get(sl3, {})
        fn = (r.get("filename") or f"clips{sl3}.mp4").split("/")[-1]
        mp4 = vdir / fn
        if not mp4.exists():
            raise FileNotFoundError(f"Missing video for {sl3}: {mp4}")
        title = r.get("title") or f"Case #{sl3}"
        items.append((title, mp4))

    out_mp4 = Path(args.out)
    chapters_txt = out_mp4.with_suffix(".chapters.txt")
    compile_chapters(items, out_mp4, chapters_txt)


if __name__ == "__main__":
    main()
