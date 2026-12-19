#!/usr/bin/env python3
"""Fast, free Edge-TTS voice generator + word timing builder for any faceless-shorts project.
No local model downloads required.

Usage:
  python scripts/edge_voice.py <path_to_project> [--voice en-US-ChristopherNeural]
"""
import sys
import os
import json
import asyncio
import subprocess
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

import edge_tts

VOICE_MAP = {
    "deep-dive": "en-US-ChristopherNeural",
    "stick-story": "en-US-GuyNeural",
    "tall-tale": "en-US-BrianNeural",
    "night-file": "en-US-EricNeural",
    "inside-out": "en-US-AndrewNeural",
    "paper-atlas": "en-GB-RyanNeural",
}

async def build_voice(proj_dir: Path, custom_voice: str = None):
    script_path = proj_dir / "script.json"
    if not script_path.exists():
        print(f"Error: {script_path} not found.")
        sys.exit(1)

    script = json.loads(script_path.read_text(encoding="utf-8"))
    lines = script.get("lines", [])
    if not lines:
        print("Error: No lines found in script.json")
        sys.exit(1)

    voice_name = custom_voice or script.get("voice_edge") or "en-US-ChristopherNeural"
    data_dir = proj_dir / "data"
    data_dir.mkdir(exist_ok=True)

    lead = script.get("lead", 0.4)
    gap = script.get("gap", 0.28)
    cur_time = lead
    words_data = []
    lines_data = []
    full_audio = bytearray()

    print(f"🎙️ Synthesizing voiceover with Edge-TTS ({voice_name})...")
    for i, item in enumerate(lines):
        txt = item["text"]
        comm = edge_tts.Communicate(txt, voice_name, rate="+3%")
        line_bytes = bytearray()
        line_words = []

        async for chunk in comm.stream():
            ctype = str(chunk.get("type", "")).lower()
            if ctype == "audio":
                line_bytes.extend(chunk["data"])
            elif "word" in ctype:
                w_off = chunk.get("offset", 0) / 10_000_000
                w_dur = chunk.get("duration", 0) / 10_000_000
                txt_w = chunk.get("text", "")
                if txt_w:
                    line_words.append({
                        "w": txt_w,
                        "line": i,
                        "s": round(cur_time + w_off, 3),
                        "e": round(cur_time + w_off + w_dur, 3)
                    })

        tmp_mp3 = data_dir / f"tmp_{i}.mp3"
        tmp_mp3.write_bytes(bytes(line_bytes))

        # Check line duration via ffprobe
        cmd = f'ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "{tmp_mp3}"'
        dur_res = subprocess.check_output(cmd, shell=True)
        line_dur = float(dur_res.decode("utf-8").strip())
        tmp_mp3.unlink(missing_ok=True)

        if not line_words:
            ws = txt.split()
            w_step = line_dur / max(1, len(ws))
            for j, w in enumerate(ws):
                w_st = cur_time + j * w_step
                line_words.append({
                    "w": w,
                    "line": i,
                    "s": round(w_st, 3),
                    "e": round(w_st + w_step * 0.85, 3)
                })

        line_start = cur_time
        line_end = cur_time + line_dur
        lines_data.append({
            "i": i,
            "start": round(line_start, 2),
            "end": round(line_end, 2),
            "text": txt
        })
        words_data.extend(line_words)
        full_audio.extend(line_bytes)
        cur_time = line_end + item.get("gap", gap)
        print(f"  [{i+1}/{len(lines)}] {line_dur:.2f}s -> {txt[:45]}...")

    tot_dur = round(cur_time + script.get("outro", 0.8), 2)
    print(f"✅ Generated {len(words_data)} word timestamps. Total duration: {tot_dur}s")

    # Save narration files
    mp3_path = data_dir / "narration.mp3"
    wav_path = data_dir / "narration.wav"
    mp3_path.write_bytes(bytes(full_audio))

    subprocess.run(f'ffmpeg -y -v error -i "{mp3_path}" -ar 48000 "{wav_path}"', shell=True, check=True)
    (data_dir / "lines.json").write_text(json.dumps({"duration": tot_dur, "lines": lines_data}, indent=2), encoding="utf-8")
    (data_dir / "words.json").write_text(json.dumps(words_data, indent=2), encoding="utf-8")
    print(f"💾 Saved data/narration.wav, data/lines.json, and data/words.json!")

def main():
    if len(sys.argv) < 2:
        print("Usage: python edge_voice.py <project_directory> [--voice <VoiceName>]")
        sys.exit(1)

    proj_dir = Path(sys.argv[1]).resolve()
    custom_voice = None
    if "--voice" in sys.argv:
        idx = sys.argv.index("--voice")
        if idx + 1 < len(sys.argv):
            custom_voice = sys.argv[idx + 1]

    asyncio.run(build_voice(proj_dir, custom_voice))

if __name__ == "__main__":
    main()
