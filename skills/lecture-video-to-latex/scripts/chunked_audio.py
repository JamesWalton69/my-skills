"""
Checkpointed per-chunk offline audio transcription/translation helper (faster-whisper + ffmpeg).

Builds active audio windows from export_board_pages.py's meta.json so long lectures
translate/transcribe only around completed board captures (plus opening dictation
windows for long single-page derivations), checkpointing each chunk_XX.{txt,json}
so interrupted runs resume instantly without losing progress.

Recommended for code-switched Indian coaching classes (e.g., Bengali/Hindi + English):
    python -u chunked_audio.py "<video.mkv>" --meta "<scratch>\\pages\\meta.json" ^
        --out-dir "<scratch>\\audio" --model small --language auto --task translate
"""

from __future__ import annotations

import argparse
import json
import os
import re
import tempfile
import time

from transcribe_audio import (
    extract_wav,
    fmt_ts,
    load_wav_float32,
    load_whisper,
    parse_ts,
    probe_audio_duration,
)


def merge_ranges(ws: list[tuple[float, float]], gap: float) -> list[tuple[float, float]]:
    if not ws:
        return []
    ordered = sorted(ws)
    merged: list[tuple[float, float]] = [ordered[0]]
    for a, b in ordered[1:]:
        pa, pb = merged[-1]
        if a <= pb + gap:
            merged[-1] = (pa, max(pb, b))
        else:
            merged.append((a, b))
    return merged


def build_chunk_windows(
    meta: list[dict],
    p_start: int,
    p_end: int,
    dur: float,
    lookback: float,
    lookahead: float,
    dictation_threshold: float,
    dictation_pad: float,
    gap: float,
) -> list[tuple[float, float]]:
    """Build merged active audio windows covering board captures and long-page openings."""
    ws: list[tuple[float, float]] = []
    for p in range(p_start, p_end + 1):
        footer = meta[p - 1].get("footer", "")
        m_cap = re.search(r"Captured:\s*(\d{2}:\d{2}:\d{2})", footer)
        if not m_cap:
            continue
        t_cap = parse_ts(m_cap.group(1))
        end_cap = min(dur, t_cap + lookahead) if dur > 0 else t_cap + lookahead
        ws.append((max(0.0, t_cap - lookback), end_cap))
        m_shown = re.search(r"shown\s+(\d{2}:\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2}:\d{2})", footer)
        if m_shown:
            t_s = parse_ts(m_shown.group(1))
            if t_cap - t_s > dictation_threshold:
                end_s = min(dur, t_s + dictation_pad) if dur > 0 else t_s + dictation_pad
                ws.append((max(0.0, t_s - 10.0), end_s))
    return merge_ranges(ws, gap=gap)


def build_chunks(total_pages: int, chunk_size: int) -> list[tuple[str, int, int]]:
    chunks: list[tuple[str, int, int]] = []
    idx = 1
    p = 1
    while p <= total_pages:
        p_end = min(total_pages, p + chunk_size - 1)
        chunks.append((f"chunk_{idx:02d}", p, p_end))
        idx += 1
        p = p_end + 1
    return chunks


def transcribe_chunk(
    model,
    video: str,
    tmp_dir: str,
    name: str,
    p0: int,
    p1: int,
    ws: list[tuple[float, float]],
    lang: str | None,
    task: str,
    beam: int,
) -> tuple[list[str], list[dict]]:
    lines = [f"# Audio transcript ({task}) for {name} (pages {p0}-{p1})"]
    c_segs: list[dict] = []
    for wi, (a, b) in enumerate(ws, 1):
        wav_p = os.path.join(tmp_dir, f"{name}_{wi}.wav")
        extract_wav(video, wav_p, start=a, end=b)
        lines.append(f"\n--- Window {wi}: {fmt_ts(a)} - {fmt_ts(b)} ---")
        segs, info = model.transcribe(
            load_wav_float32(wav_p),
            language=lang,
            task=task,
            beam_size=beam,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 500},
            condition_on_previous_text=False,
        )
        for s in segs:
            txt = s.text.strip()
            if not txt:
                continue
            item = {
                "chunk": name,
                "lang": info.language,
                "start": round(a + s.start, 2),
                "end": round(a + s.end, 2),
                "start_hms": fmt_ts(a + s.start),
                "end_hms": fmt_ts(a + s.end),
                "text": txt,
            }
            c_segs.append(item)
            lines.append(f"[{item['start_hms']} --> {item['end_hms']}] ({info.language}) {txt}")
    return lines, c_segs


def main() -> int:
    ap = argparse.ArgumentParser(description="Checkpointed per-chunk Whisper audio runner from meta.json.")
    ap.add_argument("video", help="Path to lecture video file.")
    ap.add_argument("--meta", required=True, help="Path to meta.json from export_board_pages.py.")
    ap.add_argument("--out-dir", required=True, help="Directory for chunk_XX.{txt,json} and combined transcript.")
    ap.add_argument("--chunk-size", type=int, default=19, help="Pages per chunk (default: 19).")
    ap.add_argument("--model", default="small", help="Whisper model size (default: small).")
    ap.add_argument("--language", default="auto", help="Language code or 'auto' (default).")
    ap.add_argument("--task", choices=["transcribe", "translate"], default="translate")
    ap.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    ap.add_argument("--threads", type=int, default=min(8, max(2, (os.cpu_count() or 4) // 2)))
    ap.add_argument("--beam-size", type=int, default=1)
    ap.add_argument("--lookback", type=float, default=75.0, help="Seconds before Captured timestamp (default: 75).")
    ap.add_argument("--lookahead", type=float, default=25.0, help="Seconds after Captured timestamp (default: 25).")
    ap.add_argument("--dictation-threshold", type=float, default=120.0, help="Add opening window if page shown > N s.")
    ap.add_argument("--dictation-pad", type=float, default=50.0, help="Seconds to capture after long-page shown start.")
    ap.add_argument("--gap", type=float, default=25.0, help="Merge audio windows separated by <= N s.")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    with open(args.meta, encoding="utf-8") as f:
        meta = json.load(f)
    if not meta:
        ap.error("meta.json is empty.")

    has_audio, dur = probe_audio_duration(args.video)
    if not has_audio:
        print(f"No audio stream found in {args.video} — skipping chunked audio.", flush=True)
        with open(os.path.join(args.out_dir, "transcript.json"), "w", encoding="utf-8") as f:
            json.dump({"video": args.video, "has_audio": False, "duration": dur, "segments": []}, f, indent=2)
        return 0

    chunks = build_chunks(len(meta), args.chunk_size)
    win_map = {
        name: build_chunk_windows(
            meta, p0, p1, dur, args.lookback, args.lookahead,
            args.dictation_threshold, args.dictation_pad, args.gap,
        )
        for name, p0, p1 in chunks
    }
    total_sec = sum(sum(b - a for a, b in ws) for ws in win_map.values())
    print(f"Total merged audio windows across {len(chunks)} chunks: {total_sec/60:.1f} min (out of {dur/60:.1f} min)", flush=True)

    lang = None if args.language == "auto" else args.language
    model, device, compute = load_whisper(args.model, args.device, args.threads)
    all_segs: list[dict] = []

    with tempfile.TemporaryDirectory(prefix="lec_chk_aud_") as tmp_dir:
        for name, p0, p1 in chunks:
            out_txt = os.path.join(args.out_dir, f"{name}.txt")
            out_json = os.path.join(args.out_dir, f"{name}.json")
            if os.path.exists(out_json) and os.path.getsize(out_json) > 20:
                print(f"[SKIP cached] {name} (p.{p0:02d}-{p1:02d})", flush=True)
                with open(out_json, encoding="utf-8") as f:
                    all_segs.extend(json.load(f))
                continue
            ws = win_map[name]
            mins = sum(b - a for a, b in ws) / 60.0
            print(f"[START] {name} (p.{p0:02d}-{p1:02d}): {len(ws)} window(s), {mins:.1f} min audio...", flush=True)
            t0 = time.time()
            lines, c_segs = transcribe_chunk(
                model, args.video, tmp_dir, name, p0, p1, ws, lang, args.task, args.beam_size,
            )
            with open(out_txt, "w", encoding="utf-8") as f:
                f.write("\n".join(lines) + "\n")
            with open(out_json, "w", encoding="utf-8") as f:
                json.dump(c_segs, f, indent=2, ensure_ascii=False)
            all_segs.extend(c_segs)
            print(f"[DONE ] {name}: {len(c_segs)} segs in {time.time()-t0:.1f}s -> {out_txt}", flush=True)

    full_json = os.path.join(args.out_dir, "transcript.json")
    full_txt = os.path.join(args.out_dir, "transcript.txt")
    with open(full_json, "w", encoding="utf-8") as f:
        json.dump(
            {
                "video": args.video,
                "has_audio": True,
                "duration": round(dur, 2),
                "model": args.model,
                "language": args.language,
                "task": args.task,
                "device": device,
                "compute_type": compute,
                "segments": all_segs,
            },
            f,
            indent=2,
            ensure_ascii=False,
        )
    with open(full_txt, "w", encoding="utf-8") as f:
        for s in all_segs:
            f.write(f"[{s['start_hms']} --> {s['end_hms']}] ({s['lang']}) {s['text']}\n")
    print(f"ALL DONE: {len(all_segs)} total segments -> {full_txt}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
