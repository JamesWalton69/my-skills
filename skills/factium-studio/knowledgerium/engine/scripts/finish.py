"""Turn rendered frames into the finished video (any aspect; captions adapt to the frame size):
word captions burned in, voiceover + music + SFX mixed, mastered to -14 LUFS, auto-compressed <= 95 MB.

Usage:
  python finish.py FRAMES_DIR OUT.mp4 --vo vo.mp3 --timing vo_timing.json [--mix mix.json] [--no-captions] [--sheet]
"""
import argparse, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def run(cmd):
    subprocess.run(cmd, check=True)


def probe_media(path: str):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
        text=True,
    )
    d = json.loads(out)
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), {})
    dur = float((d.get("format") or {}).get("duration") or 0)
    return int(v.get("width", 0)), int(v.get("height", 0)), dur


def measure_lufs(path: str):
    p = subprocess.run(
        ["ffmpeg", "-nostdin", "-i", path, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    m = re.search(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", p.stderr)
    return float(m.group(1)) if m else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frames"); ap.add_argument("out")
    ap.add_argument("--vo", required=True); ap.add_argument("--timing", required=True)
    ap.add_argument("--mix"); ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--no-captions", action="store_true"); ap.add_argument("--sheet", action="store_true")
    a = ap.parse_args()
    frames = sorted(f for f in os.listdir(a.frames) if f.startswith("f_") and f.endswith((".jpg", ".png")))
    if not frames:
        sys.exit("no f_####.jpg frames in " + a.frames)
    ext = os.path.splitext(frames[0])[1]
    first = int(frames[0][2:-len(ext)])
    from_img = os.path.join(a.frames, "f_%04d" + ext)
    w, h, _ = probe_media(os.path.join(a.frames, frames[0]))
    out = os.path.abspath(a.out)
    tmp_v = out + ".video.mp4"
    vf = "format=yuv420p"
    cwd = None
    if not a.no_captions:
        cwd = os.path.dirname(out)
        run([sys.executable, os.path.join(HERE, "captions.py"), os.path.abspath(a.timing), os.path.join(cwd, "caps.ass"), str(w), str(h)])
        vf = "subtitles=caps.ass," + vf
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.fps), "-start_number", str(first),
         "-i", os.path.abspath(from_img), "-vf", vf, "-c:v", "libx264", "-preset", "slow",
         "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp_v],
        check=True, cwd=cwd,
    )
    # Mix audio & master final bus strictly to -14 LUFS
    mix = json.load(open(a.mix)) if a.mix else {}
    base = os.path.dirname(os.path.abspath(a.mix)) if a.mix else "."
    inputs = ["-i", tmp_v, "-i", os.path.abspath(a.vo)]
    fc, labels, n = "", ["[1:a]"], 2
    for i, m in enumerate(mix.get("music", [])):
        inputs += ["-i", os.path.join(base, m["file"])]
        st, en, vol = float(m.get("start", 0)), float(m["end"]), float(m.get("volume", 0.2))
        dur = en - st; ms = int(st * 1000)
        fc += (f"[{n}:a]atrim=0:{dur},volume={vol},afade=t=in:st=0:d=1.2,afade=t=out:st={max(0, dur - 1.6)}:d=1.6,"
               f"adelay={ms}|{ms}[m{i}];")
        labels.append(f"[m{i}]"); n += 1
    for i, s in enumerate(mix.get("sfx", [])):
        inputs += ["-i", os.path.join(base, s["file"])]
        ms = int(float(s["t"]) * 1000)
        fc += f"[{n}:a]adelay={ms}|{ms},volume={float(s.get('volume', 0.6))}[s{i}];"
        labels.append(f"[s{i}]"); n += 1
    fc += "".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=first,apad=pad_dur=0.6,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out])
    os.remove(tmp_v)

    # Guard <= 95 MB ceiling (Cloudinary Free / Buffer limit)
    max_bytes = 95 * 1024 * 1024
    if os.path.getsize(out) > max_bytes:
        _, _, dur = probe_media(out)
        target_bps = int((88 * 1024 * 1024 * 8) / max(1.0, dur))
        vbps = max(600_000, target_bps - 192_000)
        tmp_c = out + ".cmp.mp4"
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", out,
             "-c:v", "libx264", "-preset", "medium", "-b:v", str(vbps),
             "-maxrate", str(int(vbps * 1.2)), "-bufsize", str(int(vbps * 2)),
             "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", tmp_c])
        os.replace(tmp_c, out)

    if a.sheet:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-vf", "fps=1,scale=180:-1,tile=10x5", "-frames:v", "1",
             os.path.splitext(out)[0] + "_sheet.jpg"])

    ow, oh, odur = probe_media(out)
    lufs = measure_lufs(out)
    sz_mb = os.path.getsize(out) / (1024 * 1024)
    print(json.dumps({
        "ok": sz_mb <= 95.0 and odur > 0,
        "out": out,
        "resolution": f"{ow}x{oh}",
        "duration_s": round(odur, 2),
        "size_mb": round(sz_mb, 2),
        "lufs": lufs,
    }, indent=2))


if __name__ == "__main__":
    main()
