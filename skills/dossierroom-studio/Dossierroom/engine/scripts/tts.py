"""Cloud API narration for Dossier Room (ElevenLabs -> Deepgram Aura-2 + Nova-2 word timestamps).

usage: python scripts/tts.py <text_file> <out_mp3> <out_words_json> [voice] [rate] [pitch]
writes the mp3 and a JSON list of {text, start, end} in seconds. Never uses local AI voices.
"""
import json
import os
import re
import subprocess
import sys

TOOLS_DIR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools"))
sys.path.insert(0, TOOLS_DIR)
import brand_ops


def _parse_speed(rate: str) -> float:
    m = re.match(r"^([+-]?\d+(?:\.\d+)?)%$", (rate or "").strip())
    if m:
        return max(0.75, min(1.25, 1.0 + float(m.group(1)) / 100.0))
    try:
        return max(0.75, min(1.25, float(rate)))
    except Exception:
        return 1.12


def main():
    text_file, out_mp3, out_json = sys.argv[1:4]
    raw_voice = sys.argv[4] if len(sys.argv) > 4 else "nPczCjzI2devNBz1zQrb"
    rate = sys.argv[5] if len(sys.argv) > 5 else "+15%"
    # Map legacy edge-tts names onto ElevenLabs Brian + Deepgram Aura-2 Apollo
    el_voice = "nPczCjzI2devNBz1zQrb" if ("Neural" in raw_voice or not raw_voice or raw_voice == "default") else raw_voice
    dg_model = "aura-2-apollo-en"
    speed = _parse_speed(rate)

    text = open(text_file, encoding="utf8").read().strip()
    cfg = brand_ops.parse_brand_env("Dossierroom")
    os.makedirs(os.path.dirname(os.path.abspath(out_mp3)), exist_ok=True)
    provider, el_words = brand_ops.cloud_tts_synthesize(
        cfg, text, out_mp3, voice=el_voice, dg_model=dg_model, speed=speed, provider="cloud"
    )

    # Loudness-normalize MP3 to -14 LUFS for consistent playback
    ffmpeg = brand_ops.find_ffmpeg()
    ffprobe = brand_ops.find_ffprobe()
    raw_dur = float(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_mp3], text=True
    ).strip()) if ffprobe else 0.0
    norm_mp3 = out_mp3 + ".norm.mp3"
    subprocess.check_call([
        ffmpeg, "-y", "-loglevel", "error", "-i", out_mp3,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "libmp3lame", "-b:a", "128k", norm_mp3,
    ])
    os.replace(norm_mp3, out_mp3)
    new_dur = float(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_mp3], text=True
    ).strip()) if ffprobe else raw_dur

    words_raw = []
    if cfg.get("deepgram_key"):
        words_raw = brand_ops.deepgram_stt_words(cfg["deepgram_key"], out_mp3, language="en")
    if not words_raw and el_words:
        scale = (new_dur / raw_dur) if raw_dur > 0 and new_dur > 0 else 1.0
        words_raw = [{"w": x["w"], "s": round(x["s"] * scale, 3), "e": round(x["e"] * scale, 3)} for x in el_words]
    if not words_raw:
        raise RuntimeError("Cloud STT/alignment failed to return word timings")

    words = [{"text": w["w"], "start": w["s"], "end": w["e"]} for w in words_raw]
    # Re-attach punctuation/casing from script tokens
    tokens = text.split()
    ti = 0
    norm = lambda s: "".join(c for c in s.lower() if c.isalnum())
    for w in words:
        nw = norm(w["text"])
        for k in range(ti, min(ti + 4, len(tokens))):
            if norm(tokens[k]) == nw:
                w["text"] = tokens[k]
                ti = k + 1
                break

    with open(out_json, "w", encoding="utf8") as f:
        json.dump(words, f, indent=0, ensure_ascii=False)
    print(f"tts ({provider}): {len(words)} words, {words[-1]['end'] if words else 0:.2f}s")


if __name__ == "__main__":
    main()
