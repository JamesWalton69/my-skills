"""Standalone verification helper for Historium Studio Kit.

Subcommands:
  state                 Reconcile details.csv, Activepieces Historium Shorts Queue, Buffer, and next serial.
  mp4 --file <path>     Validate rendered MP4 (size <= 95 MB, 1080x1920, duration, audio, LUFS).
  postcheck --sl-no NNN Verify clipsNNN.mp4 is saved locally, in details.csv, in Activepieces, and (if live/scheduled) in Buffer.
"""

import argparse
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import brand_ops

BRAND = "Historium"
AP_PROJECT_ID = os.environ.get("AP_PROJECT_ID", "YOUR_AP_PROJECT_ID")
AP_TABLE_ID = os.environ.get("AP_TABLE_ID", "YOUR_AP_TABLE_ID")


def _load_env_optional():
    env_path = os.path.join(brand_ops.ROOT, BRAND, ".env")
    if not os.path.exists(env_path):
        return None
    return brand_ops.parse_brand_env(BRAND)


def _fetch_ap_rows(cfg):
    ap_key = cfg.get("activepieces_key") if cfg else None
    if not ap_key:
        return None, "missing activepieces_key in Historium/.env"
    hdr = {"Authorization": f"Bearer {ap_key}"}
    st_f, fields = brand_ops.http_json(
        f"https://cloud.activepieces.com/api/v1/fields?tableId={AP_TABLE_ID}", headers=hdr
    )
    if st_f != 200 or not isinstance(fields, list):
        return None, f"AP fields HTTP {st_f}"
    fmap = {f["id"]: f["name"] for f in fields}
    st_r, rec_d = brand_ops.http_json(
        f"https://cloud.activepieces.com/api/v1/records?tableId={AP_TABLE_ID}&limit=10000", headers=hdr
    )
    if st_r != 200 or not isinstance(rec_d, dict):
        return None, f"AP records HTTP {st_r}"
    rows = []
    for rec in rec_d.get("data") or []:
        r = {fmap.get(k, k): (v.get("value") if isinstance(v, dict) else v) for k, v in (rec.get("cells") or {}).items()}
        r["_record_id"] = rec.get("id")
        rows.append(r)
    rows.sort(key=lambda x: str(x.get("sl_no", "")).zfill(3))
    return rows, None


def _fetch_buffer_posts(cfg):
    tok = cfg.get("buffer_token") if cfg else None
    if not tok:
        return None, "missing buffer_token in Historium/.env"
    try:
        oid, chans = brand_ops.buffer_get_channels(tok)
        pdata = brand_ops.buffer_gql(
            tok,
            f'{{ posts(first: 100, input: {{ organizationId: "{oid}" }}) {{ edges {{ node {{ id status channelService sentAt dueAt externalLink metadata {{ ... on YoutubePostMetadata {{ title }} }} assets {{ source }} }} }} }} }}',
        )
        posts = [e["node"] for e in ((pdata.get("posts") or {}).get("edges") or [])]
        return {"org_id": oid, "channels": list(chans.keys()), "posts": posts}, None
    except Exception as e:
        return None, str(e)


def _existing_video_slugs():
    vroot = os.path.join(brand_ops.ROOT, BRAND, "engine", "code", "src", "videos")
    if not os.path.isdir(vroot):
        return []
    return sorted(
        d for d in os.listdir(vroot)
        if os.path.isdir(os.path.join(vroot, d)) and not d.startswith("_") and d != "01_example"
    )


def _next_episode_dir_num(slugs):
    nums = []
    for s in slugs:
        m = re.match(r"^(\d+)_", s)
        if m:
            nums.append(int(m.group(1)))
    return (max(nums) + 1) if nums else 2


def cmd_state():
    _, csv_rows = brand_ops.read_details_csv(BRAND)
    slugs = _existing_video_slugs()
    next_ep_nn = f"{_next_episode_dir_num(slugs):02d}"
    highest_csv, _, next_sl, next_fname = brand_ops.get_next_serial(BRAND)

    cfg = _load_env_optional()
    ap_rows, ap_err = _fetch_ap_rows(cfg)
    buf, buf_err = _fetch_buffer_posts(cfg)

    # Ensure next_sl clears AP table too (in case local CSV is behind!)
    nums = [int(highest_csv)] if highest_csv else []
    if ap_rows:
        for r in ap_rows:
            s = str(r.get("sl_no", "")).strip()
            if s.isdigit():
                nums.append(int(s))
    safe_next_int = (max(nums) + 1) if nums else 1
    safe_next_sl = f"{safe_next_int:03d}"

    # Check status summary
    ap_summary = {}
    if ap_rows:
        for r in ap_rows:
            k = f"{r.get('status') or 'none'}/{r.get('done') or 'none'}"
            ap_summary[k] = ap_summary.get(k, 0) + 1

    # Compare CSV vs AP
    mismatches = []
    if ap_rows is not None:
        csv_by_sl = {str(r.get("sl_no", "")).strip().zfill(3): r for r in csv_rows}
        ap_by_sl = {str(r.get("sl_no", "")).strip().zfill(3): r for r in ap_rows}
        for sl in sorted(set(csv_by_sl) | set(ap_by_sl)):
            c = csv_by_sl.get(sl)
            a = ap_by_sl.get(sl)
            if c and not a:
                mismatches.append(f"{sl}: in details.csv only")
            elif a and not c:
                mismatches.append(f"{sl}: in AP table only (run sync or reconcile)")
            elif (c.get("status"), c.get("done")) != (a.get("status"), a.get("done")):
                mismatches.append(f"{sl}: csv={c.get('status')}/{c.get('done')} vs ap={a.get('status')}/{a.get('done')}")

    out = {
        "brand": BRAND,
        "env_present": cfg is not None,
        "env_keys_found": sorted(cfg.keys()) if cfg else [],
        "safe_next_sl_no": safe_next_sl,
        "safe_next_filename": f"clips{safe_next_sl}.mp4",
        "next_episode_folder_prefix": next_ep_nn,
        "existing_episode_folders": slugs,
        "csv_count": len(csv_rows),
        "used_titles": [
            f"{str(r.get('sl_no','')).zfill(3)}: {r.get('title','')}"
            for r in (ap_rows if ap_rows else csv_rows)
        ],
        "activepieces": {
            "table_id": AP_TABLE_ID,
            "error": ap_err,
            "total_rows": len(ap_rows) if ap_rows is not None else None,
            "status_counts": ap_summary,
        },
        "buffer": {
            "error": buf_err,
            "channels": buf["channels"] if buf else None,
            "recent_posts_count": len(buf["posts"]) if buf else None,
            "scheduled_posts": [
                {
                    "svc": p["channelService"],
                    "dueAt": p.get("dueAt"),
                    "title": ((p.get("metadata") or {}).get("title") or (p.get("text") or ""))[:60],
                }
                for p in (buf["posts"] if buf else [])
                if p.get("status") == "scheduled"
            ],
        },
        "csv_vs_ap_mismatches": mismatches,
    }
    print(json.dumps(out, indent=2, ensure_ascii=False))


def cmd_mp4(path: str):
    p = os.path.abspath(path)
    if not os.path.exists(p):
        print(json.dumps({"ok": False, "error": f"File not found: {p}"}))
        sys.exit(1)
    size_mb = os.path.getsize(p) / (1024 * 1024)
    ffprobe = brand_ops.find_ffprobe()
    ffmpeg = brand_ops.find_ffmpeg()
    probe = json.loads(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_streams", "-show_format", "-of", "json", p], text=True
    ))
    v = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), None)
    dur = float((probe.get("format") or {}).get("duration") or 0)
    w = int(v.get("width", 0)) if v else 0
    h = int(v.get("height", 0)) if v else 0

    # Measure integrated LUFS if audio stream exists
    lufs = None
    if a:
        proc = subprocess.run(
            [ffmpeg, "-nostdin", "-i", p, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
            capture_output=True, text=True, encoding="utf-8", errors="replace"
        )
        m = re.search(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", proc.stderr)
        if m:
            lufs = float(m.group(1))

    issues = []
    if size_mb > 95.0:
        issues.append(f"size {size_mb:.2f} MB > 95 MB limit (brand_ops.py will compress)")
    if (w, h) != (1080, 1920):
        issues.append(f"resolution {w}x{h} != 1080x1920")
    if not (35.0 <= dur <= 75.0):
        issues.append(f"duration {dur:.1f}s outside typical Shorts range 35-75s (target 45-65s)")
    if not a:
        issues.append("missing audio stream")
    if lufs is not None and not (-18.0 <= lufs <= -10.5):
        issues.append(f"loudness {lufs:.1f} LUFS far from -14.0 LUFS target")

    res = {
        "ok": len(issues) == 0,
        "file": p,
        "size_mb": round(size_mb, 2),
        "width": w,
        "height": h,
        "duration_s": round(dur, 2),
        "has_audio": a is not None,
        "lufs": lufs,
        "issues": issues,
    }
    print(json.dumps(res, indent=2))
    if not res["ok"]:
        sys.exit(2)


def cmd_postcheck(sl_no: str):
    sl3 = str(int(sl_no)).zfill(3)
    fname = f"clips{sl3}.mp4"
    local_mp4 = os.path.join(brand_ops.ROOT, BRAND, "videos", fname)
    _, csv_rows = brand_ops.read_details_csv(BRAND)
    csv_row = next((r for r in csv_rows if str(r.get("sl_no", "")).strip().zfill(3) == sl3), None)

    cfg = _load_env_optional()
    ap_rows, ap_err = _fetch_ap_rows(cfg)
    ap_row = next((r for r in (ap_rows or []) if str(r.get("sl_no", "")).strip().zfill(3) == sl3), None)
    buf, buf_err = _fetch_buffer_posts(cfg)
    buf_hits = []
    if buf:
        for p in buf["posts"]:
            src = ((p.get("assets") or [{}])[0]).get("source") or ""
            if re.search(rf"clips{sl3}\b", src, re.I):
                buf_hits.append({
                    "service": p["channelService"],
                    "status": p["status"],
                    "dueAt": p.get("dueAt"),
                    "sentAt": p.get("sentAt"),
                    "externalLink": p.get("externalLink"),
                })

    ok = (
        os.path.exists(local_mp4)
        and (os.path.getsize(local_mp4) <= 95 * 1024 * 1024)
        and csv_row is not None
        and ap_row is not None
        and bool(ap_row.get("media_url"))
    )
    print(json.dumps({
        "ok": ok,
        "sl_no": sl3,
        "local_mp4_exists": os.path.exists(local_mp4),
        "local_size_mb": round(os.path.getsize(local_mp4) / 1048576, 2) if os.path.exists(local_mp4) else None,
        "in_details_csv": csv_row is not None,
        "csv_status_done": f"{csv_row.get('status')}/{csv_row.get('done')}" if csv_row else None,
        "ap_error": ap_err,
        "in_activepieces": ap_row is not None,
        "ap_status_done": f"{ap_row.get('status')}/{ap_row.get('done')}" if ap_row else None,
        "ap_has_media_url": bool(ap_row.get("media_url")) if ap_row else False,
        "buffer_error": buf_err,
        "buffer_matches": buf_hits,
    }, indent=2))
    if not ok:
        sys.exit(2)


def main():
    p = argparse.ArgumentParser(description="Historium Studio Kit verification helper")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("state")
    mp = sub.add_parser("mp4")
    mp.add_argument("--file", required=True)
    pp = sub.add_parser("postcheck")
    pp.add_argument("--sl-no", required=True)
    args = p.parse_args()
    if args.cmd == "state":
        cmd_state()
    elif args.cmd == "mp4":
        cmd_mp4(args.file)
    elif args.cmd == "postcheck":
        cmd_postcheck(args.sl_no)


if __name__ == "__main__":
    main()
