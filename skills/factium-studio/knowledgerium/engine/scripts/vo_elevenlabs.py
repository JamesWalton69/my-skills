"""Cloud API voiceover for knowledgerium (ElevenLabs -> Deepgram Aura-2 failover; never local Kokoro).

Usage: python vo_elevenlabs.py script.md --out . [--voice nPczCjzI2devNBz1zQrb] [--speed 1.08]
Reads ElevenLabs / Deepgram keys automatically from knowledgerium/.env (or ELEVENLABS_API_KEY / --key-file).
Writes vo.mp3 and vo_timing.json in the exact format expected by finish.py and story_template.py.
"""
import argparse
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_common import narration

TOOLS_DIR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools"))
sys.path.insert(0, TOOLS_DIR)
import brand_ops


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out", default=".")
    ap.add_argument("--voice", default="nPczCjzI2devNBz1zQrb", help="ElevenLabs voice ID (default Brian)")
    ap.add_argument("--dg-model", default="aura-2-apollo-en", help="Deepgram Aura-2 Cloud fallback model")
    ap.add_argument("--speed", type=float, default=1.08)
    ap.add_argument("--key-file")
    a = ap.parse_args()

    cfg = brand_ops.parse_brand_env("knowledgerium")
    if a.key_file and os.path.exists(os.path.expanduser(a.key_file)):
        cfg["elevenlabs_key_1"] = open(os.path.expanduser(a.key_file), encoding="utf-8").read().strip()
    elif os.environ.get("ELEVENLABS_API_KEY"):
        cfg["elevenlabs_key_1"] = os.environ["ELEVENLABS_API_KEY"].strip()

    lines, _ = narration(a.script)
    if not lines:
        sys.exit("No narration lines found in script")
    os.makedirs(a.out, exist_ok=True)
    vo = os.path.join(a.out, "vo.mp3")
    spoken = " ".join(lines)

    provider, el_words = brand_ops.cloud_tts_synthesize(
        cfg, spoken, vo, voice=a.voice, dg_model=a.dg_model, speed=a.speed, provider="cloud"
    )

    # Loudness-normalize vo.mp3 to -14 LUFS
    ffmpeg = brand_ops.find_ffmpeg()
    ffprobe = brand_ops.find_ffprobe()
    raw_dur = float(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo], text=True
    ).strip()) if ffprobe else 0.0
    tmp_norm = vo + ".norm.mp3"
    subprocess.check_call([
        ffmpeg, "-y", "-loglevel", "error", "-i", vo,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "libmp3lame", "-b:a", "128k", tmp_norm,
    ])
    os.replace(tmp_norm, vo)
    new_dur = float(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo], text=True
    ).strip()) if ffprobe else raw_dur

    words_raw = []
    if cfg.get("deepgram_key"):
        words_raw = brand_ops.deepgram_stt_words(cfg["deepgram_key"], vo, language="en")
    if not words_raw and el_words:
        scale = (new_dur / raw_dur) if raw_dur > 0 and new_dur > 0 else 1.0
        words_raw = [{"w": x["w"], "s": round(x["s"] * scale, 3), "e": round(x["e"] * scale, 3)} for x in el_words]
    if not words_raw:
        sys.exit("Cloud word alignment failed")

    # SequenceMatcher-align timed words onto script lines so hyphens/numbers never drift
    import difflib
    norm = lambda s: re.sub(r"[^a-z0-9'\u0900-\u097f]", "", s.lower())
    script_toks = []
    line_spans = []
    for ln in lines:
        toks = ln.split()
        line_spans.append((ln, len(script_toks), len(script_toks) + len(toks), toks))
        script_toks.extend(toks)

    sm = difflib.SequenceMatcher(a=[norm(t) for t in script_toks], b=[norm(w["w"]) for w in words_raw], autojunk=False)
    mapped = [None] * len(script_toks)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            w = words_raw[blk.b + k]
            mapped[blk.a + k] = (w["s"], w["e"])

    # Fill any unmatched script tokens cleanly between neighbor anchors
    n_tok = len(script_toks)
    i = 0
    while i < n_tok:
        if mapped[i] is not None:
            i += 1
            continue
        j = i
        while j < n_tok and mapped[j] is None:
            j += 1
        t0 = mapped[i - 1][1] if i > 0 else 0.0
        t1 = mapped[j][0] if j < n_tok else new_dur
        span = max(0.05 * (j - i), t1 - t0)
        step = span / (j - i)
        for k in range(i, j):
            mapped[k] = (t0 + (k - i) * step, t0 + (k - i + 1) * step)
        i = j

    out = []
    for ln, a_idx, b_idx, toks in line_spans:
        seg = [[tok, round(mapped[idx][0], 2), round(mapped[idx][1], 2)] for idx, tok in enumerate(toks, start=a_idx)]
        out.append({
            "text": ln,
            "start": round(seg[0][1], 2),
            "end": round(seg[-1][2], 2),
            "words": seg,
        })
    with open(os.path.join(a.out, "vo_timing.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    print(f"vo ({provider}): {len(out)} lines, {new_dur:.2f}s")
    for o in out:
        print(o["start"], o["text"])


if __name__ == "__main__":
    main()
