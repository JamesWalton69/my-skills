"""
Offline audio transcription & targeted cross-verification helper (faster-whisper + ffmpeg).

Supports three workflows:
  1. Full lecture transcript (parallel with PNG export in Phase 2):
       python transcribe_audio.py "<video.mp4>" --out-dir "<scratch>\\audio" --model base
  2. Targeted high-risk window re-transcription (Phase 6 double-check of [unclear]/[Check]/[clipped]):
       python transcribe_audio.py "<video.mp4>" --windows "00:45:50-00:46:40,02:07:00-02:08:50" ^
           --out-dir "<scratch>\\audio_checks" --model small
       python transcribe_audio.py "<video.mp4>" --from-tex "<doc.tex>" --pad 35 ^
           --out-dir "<scratch>\\audio_checks" --model small
  3. Instant slice lookup from an existing transcript.json (Phase 3 chunk context / Phase 6 audit):
       python transcribe_audio.py --query "<scratch>\\audio\\transcript.json" --range "00:16:00-00:49:30" --pad 30

Note on multilingual coaching classes (e.g. English + Bengali/Hindi code-switching):
  Use --language auto (default) to let Whisper auto-detect, or set --language en / bn / hi.
  Use --task translate if you want non-English speech translated to English text.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import wave
from typing import Optional

import numpy as np


def fmt_ts(sec: float) -> str:
    s = max(0, int(round(sec)))
    return f"{s // 3600:02d}:{(s % 3600) // 60:02d}:{s % 60:02d}"


def parse_ts(s: str) -> float:
    parts = [float(p) for p in s.strip().split(":")]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 1:
        return parts[0]
    raise ValueError(f"Invalid timestamp: {s!r}")


def parse_windows(spec: str) -> list[tuple[float, float, str]]:
    windows: list[tuple[float, float, str]] = []
    for raw in spec.split(","):
        raw = raw.strip()
        if not raw:
            continue
        if "-" not in raw:
            t = parse_ts(raw)
            windows.append((max(0.0, t - 30.0), t + 30.0, raw))
        else:
            a, b = raw.split("-", 1)
            t0, t1 = parse_ts(a), parse_ts(b)
            if t1 < t0:
                t0, t1 = t1, t0
            windows.append((max(0.0, t0), t1, raw))
    return merge_windows(windows)


def merge_windows(windows: list[tuple[float, float, str]], gap: float = 10.0) -> list[tuple[float, float, str]]:
    if not windows:
        return []
    ordered = sorted(windows, key=lambda w: w[0])
    merged: list[tuple[float, float, str]] = [ordered[0]]
    for s, e, lbl in ordered[1:]:
        ps, pe, plbl = merged[-1]
        if s <= pe + gap:
            merged[-1] = (ps, max(pe, e), f"{plbl}; {lbl}")
        else:
            merged.append((s, e, lbl))
    return merged


def extract_windows_from_tex(tex_path: str, pad: float) -> list[tuple[float, float, str]]:
    """
    Scan a .tex file for subsections/blocks containing [unclear, [clipped, or [Check
    and extract the video timestamps (HH:MM:SS) from their headings.
    """
    with open(tex_path, encoding="utf-8") as f:
        txt = f.read()
    # Split on \subsection{ or \subsection*{ while keeping headers
    parts = re.split(r"(?=\\subsection\*?\{)", txt)
    raw_windows: list[tuple[float, float, str]] = []
    ts_re = re.compile(r"\b(\d{2}:\d{2}:\d{2})\b")
    flag_re = re.compile(r"\[(?:unclear|clipped|Check)\b", flags=re.I)

    for block in parts:
        if not block.startswith(r"\subsection"):
            continue
        if not flag_re.search(block):
            continue
        hdr_line = block.splitlines()[0]
        # Grab timestamps from header (and up to 2 lines if wrapped)
        hdr = " ".join(block.splitlines()[:3])
        times = [parse_ts(t) for t in ts_re.findall(hdr)]
        if not times:
            continue
        t0, t1 = min(times), max(times)
        # Keep individual targeted slices reasonable; for long problems sample opening
        # dictation AND at least the final 65 s before page capture (final answer).
        short_title = re.sub(r"\\subsection\*?\{|\}", "", hdr_line)[:60].strip()
        end_back = max(pad, 65.0)
        if t1 - t0 > 360:
            raw_windows.append((max(0.0, t0 - pad), t0 + pad, f"{short_title} (start)"))
            raw_windows.append((max(0.0, t1 - end_back), t1 + pad, f"{short_title} (end)"))
        else:
            raw_windows.append((max(0.0, t0 - pad), t1 + pad, short_title))
    return merge_windows(raw_windows, gap=12.0)


def probe_audio_duration(video_path: str) -> tuple[bool, float]:
    r = subprocess.run(
        [
            "ffprobe", "-v", "error", "-select_streams", "a:0",
            "-show_entries", "stream=codec_name",
            "-show_entries", "format=duration",
            "-of", "json", video_path,
        ],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(r.stdout)
    has_audio = bool(info.get("streams"))
    dur = float(info.get("format", {}).get("duration", 0.0))
    return has_audio, dur


def load_wav_float32(wav_path: str) -> np.ndarray:
    """Load 16 kHz mono 16-bit PCM WAV directly into float32 numpy array (bypasses PyAV version quirks)."""
    with wave.open(wav_path, "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def extract_wav(video_path: str, wav_path: str, start: Optional[float] = None, end: Optional[float] = None) -> None:
    cmd = ["ffmpeg", "-v", "error", "-y"]
    if start is not None:
        cmd += ["-ss", f"{max(0.0, start):.2f}"]
    cmd += ["-i", video_path]
    if start is not None and end is not None:
        cmd += ["-t", f"{max(0.5, end - start):.2f}"]
    cmd += ["-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav_path]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg audio extract failed: {res.stderr.decode('utf-8', errors='replace').strip()}")


def load_whisper(model_name: str, device: str, threads: int):
    import ctranslate2
    from faster_whisper import WhisperModel

    if device == "auto":
        if ctranslate2.get_cuda_device_count() > 0:
            device, compute = "cuda", "float16"
        else:
            device, compute = "cpu", "int8"
    else:
        compute = "float16" if device == "cuda" else "int8"

    print(f"Loading faster-whisper '{model_name}' on {device} ({compute}, threads={threads})...", flush=True)
    return WhisperModel(model_name, device=device, compute_type=compute, cpu_threads=threads), device, compute


def query_transcript(json_path: str, range_spec: str, pad: float, out_txt: Optional[str] = None) -> int:
    with open(json_path, encoding="utf-8") as f:
        data = json.load(f)
    segs = data.get("segments", [])
    windows = parse_windows(range_spec)
    lines: list[str] = []
    seen = set()
    for t0, t1, lbl in windows:
        lo, hi = max(0.0, t0 - pad), t1 + pad
        lines.append(f"--- Audio window {fmt_ts(lo)} - {fmt_ts(hi)} ({lbl}) ---")
        hits = 0
        for idx, s in enumerate(segs):
            if s["end"] >= lo and s["start"] <= hi and idx not in seen:
                seen.add(idx)
                lines.append(f"[{s['start_hms']} --> {s['end_hms']}] {s['text']}")
                hits += 1
        if hits == 0:
            lines.append("(no speech segments in this window)")
    output = "\n".join(lines)
    if out_txt:
        os.makedirs(os.path.dirname(os.path.abspath(out_txt)), exist_ok=True)
        with open(out_txt, "w", encoding="utf-8") as f:
            f.write(output + "\n")
        print(f"Wrote {len(seen)} segments -> {out_txt}")
    else:
        print(output)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Offline lecture audio transcriber & targeted cross-verifier (faster-whisper).")
    ap.add_argument("video", nargs="?", help="Path to lecture video file.")
    ap.add_argument("--out-dir", help="Directory to write transcript.json / transcript.txt.")
    ap.add_argument("--model", default="base", help="Whisper model size (default: base; use small for targeted checks).")
    ap.add_argument("--language", default="auto", help="Language code (en, bn, hi, etc.) or 'auto' (default).")
    ap.add_argument("--task", choices=["transcribe", "translate"], default="transcribe", help="Transcribe or translate to English.")
    ap.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    ap.add_argument("--threads", type=int, default=min(8, max(2, (os.cpu_count() or 4) // 2)))
    ap.add_argument("--beam-size", type=int, default=None, help="Beam size (default: 1 full, 5 targeted windows).")
    ap.add_argument("--keep-wav", action="store_true", help="Keep temporary extracted 16kHz WAV file.")
    ap.add_argument("--windows", help="Targeted time windows, e.g. '00:45:50-00:46:40,02:07:00-02:08:50'.")
    ap.add_argument("--from-tex", help="Auto-build targeted windows from [unclear]/[clipped]/[Check] blocks in a .tex file.")
    ap.add_argument("--pad", type=float, default=45.0, help="Seconds of padding around queried/flagged windows (default: 45).")
    ap.add_argument("--query", help="Query an existing transcript.json instead of transcribing audio.")
    ap.add_argument("--range", dest="query_range", help="Time range(s) for --query mode, e.g. '00:16:00-00:49:30'.")
    ap.add_argument("--out-txt", help="Optional output file path for --query mode.")
    args = ap.parse_args()

    if args.query:
        if not args.query_range:
            ap.error("--query requires --range.")
        return query_transcript(args.query, args.query_range, args.pad, args.out_txt)

    if not args.video:
        ap.error("Provide a video path (or use --query).")
    if not args.out_dir:
        ap.error("--out-dir is required when transcribing audio.")
    os.makedirs(args.out_dir, exist_ok=True)

    has_audio, dur = probe_audio_duration(args.video)
    if not has_audio:
        print(f"No audio stream found in {args.video} — skipping audio transcription.", flush=True)
        payload = {"video": args.video, "has_audio": False, "duration": dur, "segments": []}
        with open(os.path.join(args.out_dir, "transcript.json"), "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2)
        return 0

    targeted_windows: Optional[list[tuple[float, float, str]]] = None
    if args.windows:
        targeted_windows = parse_windows(args.windows)
    elif args.from_tex:
        targeted_windows = extract_windows_from_tex(args.from_tex, args.pad)
        print(f"Extracted {len(targeted_windows)} flagged audio window(s) from {os.path.basename(args.from_tex)}.", flush=True)
        if not targeted_windows:
            print("No flagged timestamps found — nothing to re-transcribe.")
            return 0

    beam = args.beam_size if args.beam_size is not None else (5 if targeted_windows else 1)
    lang = None if args.language == "auto" else args.language
    model, device, compute = load_whisper(args.model, args.device, args.threads)

    t0 = time.time()
    all_segments: list[dict] = []
    txt_lines: list[str] = []
    detected_lang = None

    with tempfile.TemporaryDirectory(prefix="lec_audio_") as tmp:
        if targeted_windows is None:
            wav_path = os.path.join(args.out_dir, "full_16k.wav") if args.keep_wav else os.path.join(tmp, "full_16k.wav")
            print(f"Extracting full 16 kHz mono WAV ({fmt_ts(dur)})...", flush=True)
            extract_wav(args.video, wav_path)
            print("Running faster-whisper (VAD enabled to skip silences)...", flush=True)
            segs, info = model.transcribe(
                load_wav_float32(wav_path),
                language=lang,
                task=args.task,
                beam_size=beam,
                vad_filter=True,
                vad_parameters={"min_silence_duration_ms": 600},
                condition_on_previous_text=False,
            )
            detected_lang = info.language
            for s in segs:
                text = s.text.strip()
                if not text:
                    continue
                item = {
                    "start": round(s.start, 2),
                    "end": round(s.end, 2),
                    "start_hms": fmt_ts(s.start),
                    "end_hms": fmt_ts(s.end),
                    "text": text,
                }
                all_segments.append(item)
                txt_lines.append(f"[{item['start_hms']} --> {item['end_hms']}] {text}")
            out_stem = "transcript"
        else:
            for wi, (w0, w1, lbl) in enumerate(targeted_windows, 1):
                w1 = min(dur, w1) if dur > 0 else w1
                if w1 <= w0:
                    continue
                wav_path = os.path.join(tmp, f"w{wi:02d}.wav")
                extract_wav(args.video, wav_path, start=w0, end=w1)
                txt_lines.append(f"\n=== Window {wi}/{len(targeted_windows)}: {fmt_ts(w0)} - {fmt_ts(w1)} ({lbl}) ===")
                segs, info = model.transcribe(
                    load_wav_float32(wav_path),
                    language=lang,
                    task=args.task,
                    beam_size=beam,
                    vad_filter=True,
                    vad_parameters={"min_silence_duration_ms": 400},
                    condition_on_previous_text=False,
                )
                detected_lang = detected_lang or info.language
                for s in segs:
                    text = s.text.strip()
                    if not text:
                        continue
                    abs_s, abs_e = w0 + s.start, w0 + s.end
                    item = {
                        "window": lbl,
                        "start": round(abs_s, 2),
                        "end": round(abs_e, 2),
                        "start_hms": fmt_ts(abs_s),
                        "end_hms": fmt_ts(abs_e),
                        "text": text,
                    }
                    all_segments.append(item)
                    txt_lines.append(f"[{item['start_hms']} --> {item['end_hms']}] {text}")
            out_stem = "windows_transcript"

    dt = time.time() - t0
    json_out = os.path.join(args.out_dir, f"{out_stem}.json")
    txt_out = os.path.join(args.out_dir, f"{out_stem}.txt")
    payload = {
        "video": args.video,
        "has_audio": True,
        "duration": round(dur, 2),
        "model": args.model,
        "language": detected_lang or args.language,
        "task": args.task,
        "device": device,
        "compute_type": compute,
        "elapsed_sec": round(dt, 1),
        "segments": all_segments,
    }
    with open(json_out, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    with open(txt_out, "w", encoding="utf-8") as f:
        f.write("\n".join(txt_lines) + "\n")

    print(f"DONE: {len(all_segments)} segments | lang={payload['language']} | {dt:.1f}s")
    print(f"JSON: {json_out}")
    print(f"TXT : {txt_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
