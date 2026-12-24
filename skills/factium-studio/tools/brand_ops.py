"""Shared CLI for faceless-shorts brands: serial tracking, session checks, compression, media upload, Buffer publishing, Activepieces Tables sync, and Discord alerts."""

import argparse
import base64
import csv
import datetime
import hashlib
import hmac
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRANDS = ("Dossierroom", "Historium", "knowledgerium")

ACTIVEPIECES_TABLES = {
    "Dossierroom": {"project_id": os.environ.get("AP_PROJECT_ID", "YOUR_AP_PROJECT_ID"), "table_id": os.environ.get("AP_TABLE_ID", "YOUR_AP_TABLE_ID")},
    "knowledgerium": {"project_id": os.environ.get("AP_PROJECT_ID", "YOUR_AP_PROJECT_ID"), "table_id": os.environ.get("AP_TABLE_ID", "YOUR_AP_TABLE_ID")},
    "Historium": {"project_id": os.environ.get("HISTORIUM_AP_PROJECT_ID", os.environ.get("AP_PROJECT_ID", "YOUR_AP_PROJECT_ID")), "table_id": os.environ.get("HISTORIUM_AP_TABLE_ID", os.environ.get("AP_TABLE_ID", "YOUR_AP_TABLE_ID"))},
}

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"


def find_brand_env_path(brand: str):
    """Auto-discover <brand>/.env across workspace, CWD, and cloud-upload paths."""
    override = os.environ.get(f"{brand.upper()}_ENV_FILE") or os.environ.get("BRAND_ENV_FILE")
    candidates = []
    if override:
        candidates.append(override)
    cwd = os.getcwd()
    candidates.extend([
        os.path.join(ROOT, brand, ".env"),
        os.path.join(ROOT, f"{brand}.env"),
        os.path.join(ROOT, ".env"),
        os.path.join(cwd, brand, ".env"),
        os.path.join(cwd, f"{brand}.env"),
        os.path.join(cwd, ".env"),
        f"/mnt/data/{brand}.env",
        f"/mnt/data/{brand}/.env",
        "/mnt/data/.env",
    ])
    for cand in candidates:
        if cand and os.path.isfile(cand):
            return cand
    return None


def parse_brand_env(brand: str) -> dict:
    path = find_brand_env_path(brand)
    cfg = {}
    lines = open(path, encoding="utf-8", errors="replace").read().splitlines() if path else []
    section = ""
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        if line.startswith("##"):
            section = line.lstrip("#").strip().rstrip(":").lower()
            continue
        if line.startswith("#"):
            continue
        if "=" in line:
            k, v = line.split("=", 1)
            kl, v = k.strip().lower(), v.strip()
            if "activep" in kl:
                cfg["activepieces_key"] = v
            elif "eleven" in kl and "1" in kl:
                cfg["elevenlabs_key_1"] = v
            elif "eleven" in kl:
                cfg["elevenlabs_key_2"] = v
            elif "assembly" in kl:
                cfg["assemblyai_key"] = v
            elif "deepgram" in kl:
                cfg["deepgram_key"] = v
            continue
        if ":" in line and not line.startswith("http"):
            k, v = line.split(":", 1)
            kl, v = k.strip().lower(), v.strip()
            if "cloud name" in kl:
                cfg["cloudinary_cloud"] = v
            elif "api secret" in kl:
                cfg["cloudinary_secret"] = v
            elif "api key" in kl or kl == "api key":
                cfg["cloudinary_key"] = v
            elif "bucket name" in kl:
                cfg["b2_bucket"] = v
            elif "endpoint" in kl:
                cfg["b2_endpoint"] = v
            elif kl == "id" or "key id" in kl:
                cfg["b2_key_id"] = v
            elif "application key" in kl:
                cfg["b2_app_key"] = v
            elif "buffer" in kl:
                cfg["buffer_token"] = v
            elif "databse token" in kl or "database token" in kl:
                cfg["baserow_token"] = v
            elif "table id" in kl:
                cfg["baserow_table_id"] = v
            elif "databse id" in kl or "database id" in kl:
                cfg["baserow_db_id"] = v
            elif kl == "base":
                cfg["baserow_base"] = v
            elif "assembly" in kl:
                cfg["assemblyai_key"] = v
            elif "deepgram" in kl:
                cfg["deepgram_key"] = v
            continue
        # Bare value under a ## Section heading
        if "discord" in section and line.startswith("https://discord.com/api/webhooks/"):
            cfg["discord_webhook"] = line
        elif "activep" in section:
            cfg["activepieces_key"] = line
        elif "buffer" in section:
            cfg["buffer_token"] = line
    env_fallbacks = {
        "activepieces_key": ("ACTIVEPIECES_API_KEY",),
        "buffer_token": ("BUFFER_API_KEY", "BUFFER_TOKEN"),
        "cloudinary_cloud": ("CLOUDINARY_CLOUD_NAME",),
        "cloudinary_key": ("CLOUDINARY_API_KEY",),
        "cloudinary_secret": ("CLOUDINARY_API_SECRET",),
        "b2_bucket": ("B2_BUCKET",),
        "b2_endpoint": ("B2_ENDPOINT",),
        "b2_key_id": ("B2_KEY_ID",),
        "b2_app_key": ("B2_APPLICATION_KEY", "B2_APP_KEY"),
        "elevenlabs_key_1": ("ELEVENLABS_API_KEY", "ELEVENLABS_API_KEY_1"),
        "elevenlabs_key_2": ("ELEVENLABS_API_KEY_2",),
        "deepgram_key": ("DEEPGRAM_API_KEY",),
        "assemblyai_key": ("ASSEMBLYAI_API_KEY",),
        "discord_webhook": ("DISCORD_WEBHOOK_URL",),
    }
    for key, env_names in env_fallbacks.items():
        if not cfg.get(key):
            for en in env_names:
                val = os.environ.get(en)
                if val:
                    cfg[key] = val.strip()
                    break
    if not path and not cfg:
        raise FileNotFoundError(
            f"Missing .env for {brand} (checked {ROOT}/{brand}/.env, {brand}.env, .env, /mnt/data/.env, and env vars)"
        )
    return cfg


def http_json(url, method="GET", headers=None, body=None, timeout=30):
    hdrs = {"User-Agent": UA}
    if headers:
        hdrs.update(headers)
    data = None
    if body is not None:
        if isinstance(body, (dict, list)):
            hdrs.setdefault("Content-Type", "application/json")
            data = json.dumps(body).encode("utf-8")
        elif isinstance(body, str):
            data = body.encode("utf-8")
        else:
            data = body
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            txt = resp.read().decode("utf-8", errors="replace")
            try:
                return resp.status, json.loads(txt)
            except Exception:
                return resp.status, txt
    except urllib.error.HTTPError as e:
        txt = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(txt)
        except Exception:
            return e.code, txt


def read_details_csv(brand: str):
    path = os.path.join(ROOT, brand, "details.csv")
    if not os.path.exists(path):
        return ["sl_no", "title", "style", "caption", "filename", "status", "done", "notes"], []
    with open(path, "r", encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
        f.seek(0)
        header = next(csv.reader(f))
    return header, rows


def write_details_csv(brand: str, rows: list):
    path = os.path.join(ROOT, brand, "details.csv")
    cols = ["sl_no", "title", "style", "caption", "filename", "status", "done", "notes"]
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for r in rows:
            w.writerow({c: r.get(c, "") for c in cols})


def get_next_serial(brand: str):
    _, rows = read_details_csv(brand)
    nums = []
    for r in rows:
        m = re.match(r"^(\d+)$", str(r.get("sl_no", "")).strip())
        if m:
            nums.append(int(m.group(1)))
    vdir = os.path.join(ROOT, brand, "videos")
    if os.path.exists(vdir):
        for fn in os.listdir(vdir):
            m = re.match(r"^clips(\d+)\.mp4$", fn, re.I)
            if m:
                nums.append(int(m.group(1)))
    highest = max(nums) if nums else 0
    nxt = highest + 1
    return highest, nxt, f"{nxt:03d}", f"clips{nxt:03d}.mp4"


def find_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        raise RuntimeError("ffmpeg not found on PATH and imageio_ffmpeg unavailable")


def find_ffprobe():
    exe = shutil.which("ffprobe")
    if exe:
        return exe
    ff = find_ffmpeg()
    cand = os.path.join(os.path.dirname(ff), "ffprobe.exe" if os.name == "nt" else "ffprobe")
    return cand if os.path.exists(cand) else None


def ensure_under_95mb(src_mp4: str, dst_mp4: str):
    max_bytes = 95 * 1024 * 1024
    sz = os.path.getsize(src_mp4)
    if sz <= max_bytes:
        if os.path.abspath(src_mp4) != os.path.abspath(dst_mp4):
            shutil.copy2(src_mp4, dst_mp4)
        return os.path.getsize(dst_mp4), False

    ffmpeg = find_ffmpeg()
    ffprobe = find_ffprobe()
    dur = 58.0
    if ffprobe:
        try:
            out = subprocess.check_output(
                [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src_mp4],
                text=True,
            ).strip()
            if out:
                dur = max(1.0, float(out))
        except Exception:
            pass
    # Target ~88 MB total (video + 128k audio)
    target_total_bps = int((88 * 1024 * 1024 * 8) / dur)
    audio_bps = 128_000
    video_bps = max(600_000, target_total_bps - audio_bps)
    tmp = dst_mp4 + ".tmp_enc.mp4"
    cmd = [
        ffmpeg, "-y", "-loglevel", "error", "-i", src_mp4,
        "-c:v", "libx264", "-preset", "medium", "-b:v", str(video_bps),
        "-maxrate", str(int(video_bps * 1.2)), "-bufsize", str(int(video_bps * 2)),
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        tmp,
    ]
    subprocess.check_call(cmd)
    os.replace(tmp, dst_mp4)
    new_sz = os.path.getsize(dst_mp4)
    if new_sz > max_bytes:
        raise RuntimeError(f"Compressed file still too large: {new_sz / 1048576:.1f} MB")
    return new_sz, True


def upload_cloudinary(cfg: dict, filepath: str, public_id: str, folder: str = "faceless-short") -> str:
    cloud = cfg["cloudinary_cloud"]
    api_key = cfg["cloudinary_key"]
    secret = cfg["cloudinary_secret"]
    ts = str(int(datetime.datetime.now(datetime.timezone.utc).timestamp()))
    params = {"folder": folder, "overwrite": "true", "public_id": public_id, "timestamp": ts}
    sign_str = "&".join(f"{k}={params[k]}" for k in sorted(params.keys())) + secret
    sig = hashlib.sha1(sign_str.encode("utf-8")).hexdigest()

    boundary = f"----AntigravityBoundary{uuid.uuid4().hex}"
    parts = []
    for k, v in list(params.items()) + [("api_key", api_key), ("signature", sig)]:
        parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode("utf-8"))
    fname = os.path.basename(filepath)
    parts.append(
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{fname}\"\r\nContent-Type: video/mp4\r\n\r\n".encode("utf-8")
    )
    with open(filepath, "rb") as f:
        parts.append(f.read())
    parts.append(f"\r\n--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(parts)

    url = f"https://api.cloudinary.com/v1_1/{cloud}/video/upload"
    st, res = http_json(url, method="POST", headers={"Content-Type": f"multipart/form-data; boundary={boundary}"}, body=body, timeout=180)
    if st not in (200, 201) or not isinstance(res, dict) or not res.get("secure_url"):
        raise RuntimeError(f"Cloudinary upload failed ({st}): {res}")
    return res["secure_url"]


def _s3_sign_key(secret: str, date_stamp: str, region: str, service: str) -> bytes:
    k_date = hmac.new(("AWS4" + secret).encode("utf-8"), date_stamp.encode("utf-8"), hashlib.sha256).digest()
    k_reg = hmac.new(k_date, region.encode("utf-8"), hashlib.sha256).digest()
    k_svc = hmac.new(k_reg, service.encode("utf-8"), hashlib.sha256).digest()
    return hmac.new(k_svc, b"aws4_request", hashlib.sha256).digest()


def _b2_auth_session(cfg: dict):
    """Authorize Backblaze B2 native API session and return (api_url, dl_url, bucket, bucket_id, headers)."""
    creds = base64.b64encode(f"{cfg['b2_key_id']}:{cfg['b2_app_key']}".encode("utf-8")).decode("ascii")
    st_auth, auth_res = http_json(
        "https://api.backblazeb2.com/b2api/v2/b2_authorize_account",
        headers={"Authorization": f"Basic {creds}"},
        timeout=30,
    )
    if st_auth != 200 or not isinstance(auth_res, dict) or not auth_res.get("authorizationToken"):
        raise RuntimeError(f"B2 authorize failed ({st_auth}): {auth_res}")
    api_url = str(auth_res["apiUrl"]).rstrip("/")
    dl_url = str(auth_res["downloadUrl"]).rstrip("/")
    b2_hdr = {"Authorization": auth_res["authorizationToken"], "Content-Type": "application/json"}
    bucket = cfg["b2_bucket"]
    st_b, b_res = http_json(
        f"{api_url}/b2api/v2/b2_list_buckets",
        method="POST",
        headers=b2_hdr,
        body={"accountId": auth_res["accountId"], "bucketName": bucket},
        timeout=30,
    )
    buckets = b_res.get("buckets") if isinstance(b_res, dict) else None
    if st_b != 200 or not buckets:
        raise RuntimeError(f"B2 list_buckets failed ({st_b}): {b_res}")
    return api_url, dl_url, bucket, buckets[0]["bucketId"], b2_hdr


def b2_signed_url_if_matches(cfg: dict, object_key: str, expected_bytes: int, valid_seconds: int = 604800):
    """Return a signed B2 native download URL without re-uploading when remote object byte size already matches."""
    api_url, dl_url, bucket, bucket_id, b2_hdr = _b2_auth_session(cfg)
    if expected_bytes > 0:
        st_l, f_res = http_json(
            f"{api_url}/b2api/v2/b2_list_file_names",
            method="POST",
            headers=b2_hdr,
            body={"bucketId": bucket_id, "startFileName": object_key, "prefix": object_key, "maxFileCount": 10},
            timeout=30,
        )
        files = (f_res.get("files") if isinstance(f_res, dict) else None) or []
        match = next((f for f in files if f.get("fileName") == object_key), None)
        if not match or int(match.get("contentLength") or 0) != int(expected_bytes):
            return None
    st_dl, dl_res = http_json(
        f"{api_url}/b2api/v2/b2_get_download_authorization",
        method="POST",
        headers=b2_hdr,
        body={"bucketId": bucket_id, "fileNamePrefix": object_key, "validDurationInSeconds": valid_seconds},
        timeout=30,
    )
    if st_dl != 200 or not isinstance(dl_res, dict) or not dl_res.get("authorizationToken"):
        raise RuntimeError(f"B2 get_download_authorization failed ({st_dl}): {dl_res}")
    dl_tok = urllib.parse.quote(str(dl_res["authorizationToken"]), safe="")
    return f"{dl_url}/file/{bucket}/{urllib.parse.quote(object_key, safe='/')}?Authorization={dl_tok}"


def upload_b2_s3(cfg: dict, filepath: str, object_key: str) -> str:
    endpoint = cfg["b2_endpoint"]
    bucket = cfg["b2_bucket"]
    access_key = cfg["b2_key_id"]
    secret_key = cfg["b2_app_key"]
    region = endpoint.split(".")[1] if "." in endpoint else "us-east-005"

    data = open(filepath, "rb").read()
    now = datetime.datetime.now(datetime.timezone.utc)
    amz_date = now.strftime("%Y%m%dT%H%M%SZ")
    date_stamp = now.strftime("%Y%m%d")
    canonical_uri = f"/{bucket}/{urllib.parse.quote(object_key, safe='/')}"
    payload_hash = hashlib.sha256(data).hexdigest()
    canonical_headers = f"content-type:video/mp4\nhost:{endpoint}\nx-amz-content-sha256:{payload_hash}\nx-amz-date:{amz_date}\n"
    signed_headers = "content-type;host;x-amz-content-sha256;x-amz-date"
    canonical_request = f"PUT\n{canonical_uri}\n\n{canonical_headers}\n{signed_headers}\n{payload_hash}"
    scope = f"{date_stamp}/{region}/s3/aws4_request"
    sts = f"AWS4-HMAC-SHA256\n{amz_date}\n{scope}\n{hashlib.sha256(canonical_request.encode('utf-8')).hexdigest()}"
    sig = hmac.new(_s3_sign_key(secret_key, date_stamp, region, "s3"), sts.encode("utf-8"), hashlib.sha256).hexdigest()
    auth = f"AWS4-HMAC-SHA256 Credential={access_key}/{scope}, SignedHeaders={signed_headers}, Signature={sig}"

    import http.client, time
    put_headers = {
        "User-Agent": UA,
        "Content-Type": "video/mp4",
        "Content-Length": str(len(data)),
        "x-amz-date": amz_date,
        "x-amz-content-sha256": payload_hash,
        "Authorization": auth,
    }
    last_err = None
    for attempt in range(3):
        conn = None
        try:
            conn = http.client.HTTPSConnection(endpoint, timeout=120)
            conn.putrequest("PUT", canonical_uri)
            for hk, hv in put_headers.items():
                conn.putheader(hk, hv)
            conn.endheaders()
            view = memoryview(data)
            chunk_sz = 262144
            for off in range(0, len(data), chunk_sz):
                conn.send(view[off:off + chunk_sz])
            resp = conn.getresponse()
            resp_body = resp.read().decode("utf-8", errors="replace")
            if resp.status not in (200, 201):
                raise RuntimeError(f"B2 PUT failed ({resp.status}): {resp_body}")
            last_err = None
            break
        except Exception as exc:
            last_err = exc
            if attempt < 2:
                time.sleep(3)
        finally:
            if conn is not None:
                try:
                    conn.close()
                except Exception:
                    pass
    if last_err is not None:
        raise last_err

    # Generate 7-day Backblaze B2 native download authorization URL (supports both HEAD and GET for Buffer)
    return b2_signed_url_if_matches(cfg, object_key, 0, 604800)


def buffer_gql(token: str, query: str, variables=None):
    payload = {"query": query}
    if variables is not None:
        payload["variables"] = variables
    st, res = http_json(
        "https://api.buffer.com",
        method="POST",
        headers={"Authorization": f"Bearer {token}", "Accept": "application/json"},
        body=payload,
        timeout=90,
    )
    if st != 200 or not isinstance(res, dict):
        raise RuntimeError(f"Buffer HTTP {st}: {res}")
    if res.get("errors"):
        raise RuntimeError(f"Buffer GraphQL error: {res['errors']}")
    return res["data"]


def buffer_get_channels(token: str):
    d = buffer_gql(token, "{ account { email organizations { id } } }")
    orgs = (d.get("account") or {}).get("organizations") or []
    if not orgs:
        raise RuntimeError("No Buffer organizations found")
    oid = orgs[0]["id"]
    ch_data = buffer_gql(
        token,
        f'{{ channels(input: {{ organizationId: "{oid}" }}) {{ id name service isDisconnected }} }}',
    )
    by_svc = {}
    for ch in ch_data.get("channels") or []:
        if not ch.get("isDisconnected"):
            by_svc[ch["service"]] = ch
    return oid, by_svc


def _parse_iso_utc(value: str):
    if not value:
        return None
    return datetime.datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(datetime.timezone.utc)


def buffer_assert_daily_quota_clear(token: str, oid: str, chans: dict, target_iso: str = None):
    """Enforce strict once-per-IST-day and >=24h rolling gap across YouTube, Instagram, and Threads."""
    target_dt = _parse_iso_utc(target_iso) if target_iso else datetime.datetime.now(datetime.timezone.utc)
    ist_tz = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
    target_day = target_dt.astimezone(ist_tz).strftime("%Y-%m-%d")

    parts, aliases = [], []
    for svc in ("youtube", "instagram", "threads"):
        ch = chans.get(svc)
        if not ch:
            continue
        aliases.append(svc)
        parts.append(
            f'{svc}: posts(input: {{ organizationId: "{oid}", filter: {{ channelIds: ["{ch["id"]}"] }} }}, first: 50) '
            f'{{ edges {{ node {{ id status dueAt sentAt }} }} }}'
        )
    if not parts:
        return
    data = buffer_gql(token, "query CheckDailyStrict { " + " ".join(parts) + " }")

    for svc in aliases:
        edges = ((data.get(svc) or {}).get("edges")) or []
        for e in edges:
            n = e.get("node") or {}
            st = (n.get("status") or "").lower()
            if st not in ("sent", "scheduled", "sending"):
                continue
            ts = n.get("sentAt") or n.get("dueAt")
            post_dt = _parse_iso_utc(ts)
            if not post_dt:
                continue
            post_day = post_dt.astimezone(ist_tz).strftime("%Y-%m-%d")
            delta_s = abs((post_dt - target_dt).total_seconds())
            if post_day == target_day or delta_s < 86400:
                raise RuntimeError(
                    f"Strict 1/day rule blocked publish: {svc} already has {st} post {n.get('id')} at {ts} "
                    f"(IST day {post_day}, {delta_s / 3600:.2f}h from target)."
                )


def buffer_create_post(token: str, channel_id: str, service: str, video_url: str, title: str, caption: str, mode: str, due_at: str = None):
    inp = {
        "channelId": channel_id,
        "text": caption,
        "assets": [{"video": {"url": video_url}}],
        "mode": mode,
        "schedulingType": "automatic",
        "source": "faceless-shorts automated publisher",
    }
    if due_at and mode == "customScheduled":
        inp["dueAt"] = due_at
    if service == "youtube":
        inp["metadata"] = {
            "youtube": {
                "title": title[:100],
                "privacy": "public",
                "categoryId": "27",
                "notifySubscribers": True,
            }
        }
    elif service == "instagram":
        inp["metadata"] = {"instagram": {"type": "reel", "shouldShareToFeed": True}}

    mutation = """
    mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess {
          post { id text status dueAt sentAt channelId channelService externalLink error { message } }
        }
        ... on MutationError { message }
      }
    }
    """
    data = buffer_gql(token, mutation, {"input": inp})
    cp = data.get("createPost") or {}
    post = cp.get("post")
    if post:
        err_msg = (post.get("error") or {}).get("message")
        if (post.get("status") or "").lower() == "error" or err_msg:
            raise RuntimeError(err_msg or f"Buffer rejected {service} post {post.get('id')} with status=error")
        return post
    raise RuntimeError(cp.get("message") or f"Buffer CreatePost failed: {data}")


def ap_table_sync_row(cfg: dict, brand: str, row: dict):
    ap_key = cfg.get("activepieces_key")
    tinfo = ACTIVEPIECES_TABLES.get(brand)
    if not ap_key or not tinfo:
        return None
    tid = tinfo["table_id"]
    hdr = {"Authorization": f"Bearer {ap_key}"}
    _, fields = http_json(f"https://cloud.activepieces.com/api/v1/fields?tableId={tid}", headers=hdr)
    if not isinstance(fields, list):
        return None
    fmap = {f["name"]: f["id"] for f in fields}

    # Fetch existing records to match (brand, sl_no) — Activepieces /records returns next=None, so request full limit
    recs = []
    st_r, r_data = http_json(f"https://cloud.activepieces.com/api/v1/records?tableId={tid}&limit=10000", headers=hdr)
    if st_r == 200 and isinstance(r_data, dict):
        recs = r_data.get("data") or []

    match_id = None
    for rec in recs:
        cells = rec.get("cells") or {}
        b_val = (cells.get(fmap.get("brand", ""), {})).get("value")
        s_val = (cells.get(fmap.get("sl_no", ""), {})).get("value")
        if b_val == brand and s_val == row.get("sl_no"):
            match_id = rec["id"]
            break

    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    payload_map = {"updated_at": now_iso, **row, "brand": brand}
    cells_list = [{"fieldId": fmap[k], "value": str(v)} for k, v in payload_map.items() if k in fmap]
    if "Name" in fmap:
        cells_list.append({"fieldId": fmap["Name"], "value": f"{brand}:{row.get('sl_no','')}"})

    if match_id:
        st_u, res_u = http_json(
            f"https://cloud.activepieces.com/api/v1/records/{match_id}",
            method="POST",
            headers=hdr,
            body={"tableId": tid, "cells": cells_list},
        )
        return st_u, res_u
    else:
        st_c, res_c = http_json(
            "https://cloud.activepieces.com/api/v1/records",
            method="POST",
            headers=hdr,
            body={"tableId": tid, "records": [cells_list]},
        )
        return st_c, res_c


def send_discord(cfg: dict, content: str):
    url = cfg.get("discord_webhook")
    if not url:
        return
    http_json(url, method="POST", body={"content": content[:1900]})


def cmd_next_serial(brand: str):
    highest, nxt, sl3, fname = get_next_serial(brand)
    print(json.dumps({
        "brand": brand,
        "highest_sl_no": f"{highest:03d}" if highest else None,
        "next_sl_no": sl3,
        "next_filename": fname,
        "target_path": os.path.join(ROOT, brand, "videos", fname),
    }, indent=2))


def cmd_check(brand: str):
    cfg = parse_brand_env(brand)
    _, rows = read_details_csv(brand)
    oid, chans = buffer_get_channels(cfg["buffer_token"])

    # Fetch recent 50 Buffer posts
    pdata = buffer_gql(
        cfg["buffer_token"],
        f'{{ posts(input: {{ organizationId: "{oid}" }}, first: 50) {{ edges {{ node {{ id status text sentAt dueAt channelService externalLink assets {{ source }} }} }} }} }}',
    )
    posts = [e["node"] for e in ((pdata.get("posts") or {}).get("edges") or [])]

    # Index Buffer posts by clips### or reel###
    by_sl = {}
    for p in posts:
        src = ((p.get("assets") or [{}])[0]).get("source") or ""
        m = re.search(r"(?:clips|reel)(\d{3})", src)
        if m:
            by_sl.setdefault(m.group(1), []).append(p)

    updated_rows = []
    for r in rows:
        sl = str(r.get("sl_no", "")).strip().zfill(3)
        if sl in by_sl and (r.get("done") != "yes" or "sending (" in (r.get("notes") or "")):
            items = by_sl[sl]
            by_svc = {}
            for x in sorted(items, key=lambda n: n.get("sentAt") or n.get("dueAt") or ""):
                svc = x.get("channelService")
                if not svc:
                    continue
                if svc not in by_svc or (x.get("status") == "sent" and by_svc[svc].get("status") != "sent"):
                    by_svc[svc] = x
            if len(by_svc) == 3 and all(x["status"] == "sent" for x in by_svc.values()):
                links = " | ".join(f"{s}:{by_svc[s].get('externalLink') or by_svc[s].get('sentAt','')[:10]}" for s in ("youtube", "instagram", "threads"))
                r["status"] = "published"
                r["done"] = "yes"
                r["notes"] = f"Buffer sent ({links})"
                r["_urls"] = {s: (by_svc[s].get("externalLink") or "") for s in ("youtube", "instagram", "threads")}
                updated_rows.append(r)

    updated = len(updated_rows)
    if updated:
        for r in rows:
            urls = r.pop("_urls", None)
            if urls is not None:
                try:
                    ap_table_sync_row(cfg, brand, {
                        "sl_no": r.get("sl_no", ""),
                        "filename": r.get("filename", ""),
                        "title": r.get("title", ""),
                        "style": r.get("style", ""),
                        "caption": r.get("caption", ""),
                        "status": r.get("status", ""),
                        "done": r.get("done", "yes"),
                        "yt_url": urls.get("youtube", ""),
                        "ig_url": urls.get("instagram", ""),
                        "threads_url": urls.get("threads", ""),
                    })
                except Exception:
                    pass
        write_details_csv(brand, rows)

    ap_info = {"table_records_total": 0, "table_records_brand": 0, "failed_runs": 0}
    if cfg.get("activepieces_key") and brand in ACTIVEPIECES_TABLES:
        tinfo = ACTIVEPIECES_TABLES[brand]
        hdr = {"Authorization": f"Bearer {cfg['activepieces_key']}"}
        _, flds = http_json(f"https://cloud.activepieces.com/api/v1/fields?tableId={tinfo['table_id']}", headers=hdr)
        brand_fid = next((f["id"] for f in (flds if isinstance(flds, list) else []) if f.get("name") == "brand"), None)
        st_rec, rec_d = http_json(f"https://cloud.activepieces.com/api/v1/records?tableId={tinfo['table_id']}&limit=10000", headers=hdr)
        if st_rec == 200 and isinstance(rec_d, dict):
            chunk = rec_d.get("data") or []
            ap_info["table_records_total"] = len(chunk)
            if brand_fid:
                ap_info["table_records_brand"] = sum(
                    1 for rec in chunk if ((rec.get("cells") or {}).get(brand_fid, {})).get("value") == brand
                )
        st_run, run_d = http_json(f"https://cloud.activepieces.com/api/v1/flow-runs?projectId={tinfo['project_id']}&limit=20", headers=hdr)
        if st_run == 200 and isinstance(run_d, dict):
            ap_info["failed_runs"] = sum(1 for x in (run_d.get("data") or []) if x.get("status") == "FAILED")

    done_counts = {}
    for r in rows:
        d = r.get("done", "no") or "no"
        done_counts[d] = done_counts.get(d, 0) + 1

    print(json.dumps({
        "brand": brand,
        "buffer_channels": list(chans.keys()),
        "csv_total_rows": len(rows),
        "csv_done_counts": done_counts,
        "csv_rows_updated_from_buffer": updated,
        "activepieces": ap_info,
    }, indent=2))


def cmd_sync_table(brand: str):
    cfg = parse_brand_env(brand)
    _, rows = read_details_csv(brand)
    ap_key = cfg["activepieces_key"]
    tinfo = ACTIVEPIECES_TABLES[brand]
    tid = tinfo["table_id"]
    hdr = {"Authorization": f"Bearer {ap_key}"}
    _, fields = http_json(f"https://cloud.activepieces.com/api/v1/fields?tableId={tid}", headers=hdr)
    fmap = {f["name"]: f["id"] for f in fields}

    # Load existing records to avoid duplicates (limit=10000 since /records returns next=None)
    existing = {}
    st, d = http_json(f"https://cloud.activepieces.com/api/v1/records?tableId={tid}&limit=10000", headers=hdr)
    if st == 200 and isinstance(d, dict):
        for rec in d.get("data") or []:
            c = rec.get("cells") or {}
            b = (c.get(fmap.get("brand", ""), {})).get("value")
            s = (c.get(fmap.get("sl_no", ""), {})).get("value")
            if b and s:
                existing[(b, s)] = rec["id"]

    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    to_create = []
    updated_cnt = 0
    for r in rows:
        payload = {
            "brand": brand,
            "sl_no": r.get("sl_no", ""),
            "filename": r.get("filename", ""),
            "title": r.get("title", ""),
            "style": r.get("style", ""),
            "caption": r.get("caption", ""),
            "status": r.get("status", ""),
            "done": r.get("done", "no"),
            "error_log": (r.get("notes", "") if r.get("status") == "partial" else ""),
            "updated_at": now_iso,
        }
        cells = [{"fieldId": fmap[k], "value": str(v)} for k, v in payload.items() if k in fmap]
        if "Name" in fmap:
            cells.append({"fieldId": fmap["Name"], "value": f"{brand}:{r.get('sl_no','')}"})
        key = (brand, r.get("sl_no", ""))
        if key in existing:
            http_json(f"https://cloud.activepieces.com/api/v1/records/{existing[key]}", method="POST", headers=hdr, body={"tableId": tid, "cells": cells})
            updated_cnt += 1
        else:
            to_create.append(cells)

    created_cnt = 0
    for i in range(0, len(to_create), 50):
        chunk = to_create[i:i + 50]
        st_c, res_c = http_json("https://cloud.activepieces.com/api/v1/records", method="POST", headers=hdr, body={"tableId": tid, "records": chunk})
        if st_c not in (200, 201):
            raise RuntimeError(f"Batch create failed ({st_c}): {res_c}")
        created_cnt += len(chunk)

    print(json.dumps({"brand": brand, "table_id": tid, "created": created_cnt, "updated": updated_cnt}, indent=2))


def _prepare_and_upload_media(cfg: dict, brand: str, src_path: str, sl_no_arg: str = "", reuse_b2: bool = False):
    src = os.path.abspath(src_path)
    if not os.path.exists(src):
        raise FileNotFoundError(f"Video file not found: {src}")

    vdir = os.path.join(ROOT, brand, "videos")
    os.makedirs(vdir, exist_ok=True)
    if sl_no_arg:
        sl3 = str(int(sl_no_arg)).zfill(3)
    else:
        existing_clip = re.match(r"^clips(\d+)\.mp4$", os.path.basename(src), re.I)
        if existing_clip and os.path.normcase(os.path.dirname(src)) == os.path.normcase(os.path.abspath(vdir)):
            sl3 = str(int(existing_clip.group(1))).zfill(3)
        else:
            _, _, sl3, _ = get_next_serial(brand)
    fname = f"clips{sl3}.mp4"
    dst = os.path.join(vdir, fname)

    final_bytes, compressed = ensure_under_95mb(src, dst)
    print(f"Video ready: {dst} ({final_bytes / 1048576:.2f} MB, compressed={compressed})")

    if brand == "Historium":
        obj_key = f"Historium/{fname}"
        media_url = b2_signed_url_if_matches(cfg, obj_key, final_bytes, 604800) if reuse_b2 else None
        if not media_url:
            media_url = upload_b2_s3(cfg, dst, obj_key)
    else:
        media_url = upload_cloudinary(cfg, dst, f"clips{sl3}_{brand.lower()}")
    print(f"Uploaded media URL: {media_url.split('?')[0]}")
    return sl3, fname, dst, media_url


def _upsert_details_csv(brand: str, new_row: dict):
    _, rows = read_details_csv(brand)
    sl3 = str(new_row["sl_no"]).strip().zfill(3)
    replaced = False
    for idx, r in enumerate(rows):
        if str(r.get("sl_no", "")).strip().zfill(3) == sl3:
            rows[idx] = new_row
            replaced = True
            break
    if not replaced:
        rows.append(new_row)
    write_details_csv(brand, rows)


def cmd_queue(args):
    """Save <=95MB clips###.mp4, upload to B2/Cloudinary, and stage status=ready/done=no in CSV + Activepieces Table."""
    brand = args.brand
    cfg = parse_brand_env(brand)
    sl3, fname, _, media_url = _prepare_and_upload_media(cfg, brand, args.file, args.sl_no, getattr(args, "reuse_b2", False))
    base_url = media_url.split("?")[0]
    notes = f"Uploaded to Backblaze B2 (Historium/{fname}); queued in Historium Shorts Queue" if brand == "Historium" else f"Uploaded ({base_url}); queued"
    new_row = {
        "sl_no": sl3,
        "title": args.title,
        "style": args.style,
        "caption": args.caption,
        "filename": fname,
        "status": "ready",
        "done": "no",
        "notes": notes,
    }
    _upsert_details_csv(brand, new_row)
    ap_table_sync_row(cfg, brand, {
        "sl_no": sl3,
        "filename": fname,
        "title": args.title,
        "style": args.style,
        "caption": args.caption,
        "media_url": base_url,
        "status": "ready",
        "done": "no",
        "yt_url": "",
        "ig_url": "",
        "threads_url": "",
        "error_log": "",
    })
    if not args.no_discord:
        send_discord(cfg, f"[{brand}] {fname} queued (7:00 PM IST workflow)\nTitle: {args.title}")
    print(json.dumps({"brand": brand, "sl_no": sl3, "filename": fname, "status": "ready", "done": "no", "media_url": base_url}, indent=2))


def cmd_publish(args):
    brand = args.brand
    cfg = parse_brand_env(brand)
    sl3, fname, _, media_url = _prepare_and_upload_media(cfg, brand, args.file, args.sl_no, getattr(args, "reuse_b2", False))

    # Publish via Buffer GraphQL
    mode_map = {"shareNow": "shareNow", "schedule": "customScheduled", "customScheduled": "customScheduled", "queue": "addToQueue", "addToQueue": "addToQueue"}
    gql_mode = mode_map[args.mode]
    oid, chans = buffer_get_channels(cfg["buffer_token"])
    if not getattr(args, "force", False):
        if gql_mode == "addToQueue":
            raise RuntimeError("Strict 1/day rule forbids unverified --mode addToQueue (pass --force to override).")
        buffer_assert_daily_quota_clear(cfg["buffer_token"], oid, chans, args.schedule_at if gql_mode == "customScheduled" else None)
    links = {}
    post_ids = {}
    errors = []
    for svc in ("youtube", "instagram", "threads"):
        ch = chans.get(svc)
        if not ch:
            errors.append(f"{svc}: channel not connected")
            continue
        try:
            post = buffer_create_post(cfg["buffer_token"], ch["id"], svc, media_url, args.title, args.caption, gql_mode, args.schedule_at)
            post_ids[svc] = post.get("id")
            links[svc] = post.get("externalLink") or f"{post.get('status')} ({post.get('id')})"
        except Exception as e:
            errors.append(f"{svc}: {e}")
            if not post_ids:
                raise RuntimeError(f"Aborted before publishing remaining channels: {e}")

    if gql_mode == "shareNow" and post_ids:
        import time
        time.sleep(20)
        for svc, pid in post_ids.items():
            try:
                pd = buffer_gql(cfg["buffer_token"], f'{{ post(input: {{ id: "{pid}" }}) {{ id status externalLink }} }}')
                p = pd.get("post") or {}
                if p.get("externalLink"):
                    links[svc] = p["externalLink"]
                elif p.get("status"):
                    links[svc] = f"{p['status']} ({pid})"
            except Exception:
                pass

    if not errors:
        status = "published" if gql_mode == "shareNow" else "scheduled"
        done = "yes" if gql_mode == "shareNow" else "queued"
    elif links:
        status, done = "partial", "partial"
    else:
        status, done = "error", "no"

    note_parts = [f"{k}:{v}" for k, v in links.items()] + errors
    notes = " | ".join(note_parts)

    new_row = {
        "sl_no": sl3,
        "title": args.title,
        "style": args.style,
        "caption": args.caption,
        "filename": fname,
        "status": status,
        "done": done,
        "notes": notes,
    }
    _upsert_details_csv(brand, new_row)

    ap_sync_row = {
        "sl_no": sl3,
        "filename": fname,
        "title": args.title,
        "style": args.style,
        "caption": args.caption,
        "media_url": media_url.split("?")[0],
        "status": status,
        "done": done,
        "yt_url": links.get("youtube", ""),
        "ig_url": links.get("instagram", ""),
        "threads_url": links.get("threads", ""),
        "error_log": " | ".join(errors),
    }
    if gql_mode == "customScheduled" and args.schedule_at and not errors:
        ap_sync_row["updated_at"] = args.schedule_at
    ap_table_sync_row(cfg, brand, ap_sync_row)

    if not args.no_discord:
        send_discord(cfg, f"[{brand}] {fname} ({status}, mode={args.mode})\nTitle: {args.title}\n{notes}")

    print(json.dumps({"brand": brand, "sl_no": sl3, "filename": fname, "status": status, "done": done, "links": links, "errors": errors}, indent=2))
    if errors:
        sys.exit(2)


def _split_tts_chunks(text: str, max_chars: int = 1800) -> list[str]:
    """Split narration text cleanly on sentence boundaries for Cloud TTS chunk limits."""
    sents = re.split(r"(?<=[.!?])\s+", text.strip())
    chunks, cur = [], ""
    for s in sents:
        if cur and len(cur) + 1 + len(s) > max_chars:
            chunks.append(cur)
            cur = s
        else:
            cur = f"{cur} {s}".strip() if cur else s
    if cur:
        chunks.append(cur)
    return chunks or [text]


def cloud_tts_synthesize(cfg: dict, text: str, out_mp3: str, voice: str = "nPczCjzI2devNBz1zQrb",
                         dg_model: str = "aura-2-apollo-en", speed: float = 1.08,
                         provider: str = "cloud") -> tuple[str, list]:
    """Synthesize narration strictly via Cloud APIs (ElevenLabs -> Deepgram Aura-2). Never uses local voices."""
    ffmpeg = find_ffmpeg()
    el_speed = max(0.7, min(1.2, float(speed)))
    chunks = _split_tts_chunks(text, 1800)

    def _concat_mp3(parts: list[str], dst: str):
        if len(parts) == 1:
            os.replace(parts[0], dst)
            return
        lst = dst + ".concat.txt"
        with open(lst, "w", encoding="utf-8") as lf:
            for p in parts:
                lf.write(f"file '{os.path.abspath(p).replace(chr(92), '/')}'\n")
        subprocess.check_call([ffmpeg, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "libmp3lame", "-b:a", "128k", dst])
        for p in parts + [lst]:
            if os.path.exists(p):
                os.remove(p)

    # 1. Try ElevenLabs Cloud TTS (with timestamps)
    last_err = None
    if provider in ("cloud", "auto", "elevenlabs"):
        for kname in ("elevenlabs_key_1", "elevenlabs_key_2"):
            el_key = cfg.get(kname)
            if not el_key:
                continue
            try:
                part_files, all_words, off = [], [], 0.0
                ffprobe = find_ffprobe()
                for idx, ch in enumerate(chunks):
                    payload = {
                        "text": ch,
                        "model_id": "eleven_multilingual_v2",
                        "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "speed": el_speed},
                    }
                    if idx > 0:
                        payload["previous_text"] = chunks[idx - 1][-800:]
                    req = urllib.request.Request(
                        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
                        data=json.dumps(payload).encode("utf-8"),
                        headers={"xi-api-key": el_key, "Content-Type": "application/json", "User-Agent": UA},
                        method="POST",
                    )
                    with urllib.request.urlopen(req, timeout=90) as resp:
                        res = json.loads(resp.read().decode("utf-8"))
                    pfile = f"{out_mp3}.el_{idx}.mp3"
                    with open(pfile, "wb") as f:
                        f.write(base64.b64decode(res["audio_base64"]))
                    part_files.append(pfile)
                    al = res.get("alignment") or {}
                    cur, ws, pe = "", None, 0.0
                    for c, cs, ce in zip(al.get("characters") or [], al.get("character_start_times_seconds") or [], al.get("character_end_times_seconds") or []):
                        if c.isspace():
                            if cur:
                                all_words.append({"w": cur, "s": round(ws + off, 3), "e": round(pe + off, 3)})
                                cur = ""
                        else:
                            if not cur:
                                ws = float(cs)
                            cur += c
                            pe = float(ce)
                    if cur:
                        all_words.append({"w": cur, "s": round(ws + off, 3), "e": round(pe + off, 3)})
                    if len(chunks) > 1 and ffprobe:
                        off += float(subprocess.check_output([ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", pfile], text=True).strip() or 0)
                _concat_mp3(part_files, out_mp3)
                return f"elevenlabs:{kname}", all_words
            except Exception as exc:
                last_err = exc
                for pf in locals().get("part_files", []):
                    if os.path.exists(pf):
                        os.remove(pf)
        if provider == "elevenlabs":
            raise RuntimeError(f"ElevenLabs Cloud TTS failed: {last_err or 'no valid keys'}")

    # 2. Failover to Deepgram Aura-2 Cloud TTS
    dg_key = cfg.get("deepgram_key")
    if provider in ("cloud", "auto", "deepgram") and dg_key:
        try:
            part_files = []
            for idx, ch in enumerate(chunks):
                req = urllib.request.Request(
                    f"https://api.deepgram.com/v1/speak?model={urllib.parse.quote(dg_model)}&encoding=mp3",
                    data=json.dumps({"text": ch}).encode("utf-8"),
                    headers={"Authorization": f"Token {dg_key}", "Content-Type": "application/json", "User-Agent": UA},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=90) as resp:
                    audio_bytes = resp.read()
                pfile = f"{out_mp3}.dg_{idx}.mp3"
                with open(pfile, "wb") as f:
                    f.write(audio_bytes)
                part_files.append(pfile)
            _concat_mp3(part_files, out_mp3)
            # Apply slight speaking rate polish via ffmpeg atempo when speed != 1.0
            if abs(float(speed) - 1.0) > 0.02:
                atempo = max(0.7, min(1.5, float(speed)))
                tmp_sp = out_mp3 + ".tempo.mp3"
                subprocess.check_call([ffmpeg, "-y", "-loglevel", "error", "-i", out_mp3, "-filter:a", f"atempo={atempo:.3f}", "-c:a", "libmp3lame", "-b:a", "128k", tmp_sp])
                os.replace(tmp_sp, out_mp3)
            return f"deepgram:{dg_model}", []
        except Exception as exc:
            last_err = exc

    raise RuntimeError(f"All Cloud TTS providers failed (local TTS disabled by policy): {last_err}")


def deepgram_stt_words(dg_key: str, audio_path: str, language: str = "en") -> list:
    """Transcribe word-level timestamps using Deepgram Nova-2 Cloud STT."""
    ext = os.path.splitext(audio_path)[1].lower()
    ctype = "audio/wav" if ext == ".wav" else "audio/mpeg"
    data = open(audio_path, "rb").read()
    lang_param = f"language={urllib.parse.quote(language)}" if language and language != "multi" else "detect_language=true"
    url = f"https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true&{lang_param}"
    req = urllib.request.Request(url, data=data, headers={"Authorization": f"Token {dg_key}", "Content-Type": ctype, "User-Agent": UA}, method="POST")
    with urllib.request.urlopen(req, timeout=120) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    words = []
    alts = (((res.get("results") or {}).get("channels") or [{}])[0].get("alternatives") or [{}])
    for w in (alts[0].get("words") or []):
        tok = (w.get("punctuated_word") or w.get("word") or "").strip()
        if tok:
            words.append({"w": tok, "s": round(float(w["start"]), 3), "e": round(float(w["end"]), 3)})
    return words


def cmd_tts_align(args):
    """Generate loudnorm voice.wav (-14 LUFS), bed.wav, and cloud-aligned words.json from script.txt (Cloud APIs only)."""
    cfg = parse_brand_env(args.brand)
    script_path = os.path.abspath(args.script)
    raw = open(script_path, "r", encoding="utf-8").read()
    # Strip [shotname] markers so spoken TTS reads pure prose while timeline.py keeps markers from script.txt
    spoken = re.sub(r"\[\s*\w+\s*\]", "", raw)
    spoken = re.sub(r"\s+", " ", spoken).strip()
    if not spoken:
        raise ValueError(f"No spoken text found in {script_path}")

    out_dir = os.path.abspath(args.out_dir)
    os.makedirs(out_dir, exist_ok=True)
    raw_audio = os.path.join(out_dir, "_raw_voice.mp3")
    voice_wav = os.path.join(out_dir, "voice.wav")
    bed_wav = os.path.join(out_dir, "bed.wav")
    words_json = os.path.abspath(args.words_out) if args.words_out else os.path.join(out_dir, "words.json")
    os.makedirs(os.path.dirname(words_json), exist_ok=True)

    lang = getattr(args, "lang", "en")
    dg_model = getattr(args, "dg_model", "aura-2-apollo-en")
    provider_used, word_bounds = cloud_tts_synthesize(
        cfg, spoken, raw_audio, voice=args.voice, dg_model=dg_model, speed=args.speed, provider=args.tts
    )

    ffmpeg = find_ffmpeg()
    ffprobe = find_ffprobe()
    raw_dur = float(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw_audio],
        text=True,
    ).strip())
    subprocess.check_call([
        ffmpeg, "-y", "-loglevel", "error", "-i", raw_audio,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ac", "1", "-ar", "44100", voice_wav,
    ])
    if os.path.exists(raw_audio):
        os.remove(raw_audio)

    dur = float(subprocess.check_output(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice_wav],
        text=True,
    ).strip())

    if args.bed:
        subprocess.check_call([
            ffmpeg, "-y", "-loglevel", "error", "-stream_loop", "-1", "-i", os.path.abspath(args.bed),
            "-t", f"{dur + 0.5:.3f}", "-af", "volume=0.14", "-ac", "2", "-ar", "44100", bed_wav,
        ])
    else:
        subprocess.check_call([
            ffmpeg, "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
            "-t", f"{dur + 0.5:.3f}", bed_wav,
        ])

    words = []
    if cfg.get("deepgram_key"):
        words = deepgram_stt_words(cfg["deepgram_key"], voice_wav, language=lang or "en")
    if not words and word_bounds:
        scale = (dur / raw_dur) if raw_dur > 0 else 1.0
        words = [{"w": wb["w"], "s": round(wb["s"] * scale, 3), "e": round(wb["e"] * scale, 3)} for wb in word_bounds]
    if not words:
        raise RuntimeError("Cloud word alignment returned 0 words (check Deepgram/ElevenLabs response)")

    # Re-attach exact script punctuation/casing onto timed tokens
    sp_toks = spoken.split()
    norm = lambda s: re.sub(r"[^a-z0-9'\u0900-\u097f]", "", s.lower())
    ti = 0
    for w in words:
        nw = norm(w["w"])
        for j in range(ti, min(len(sp_toks), ti + 4)):
            if norm(sp_toks[j]) == nw:
                w["w"] = sp_toks[j]
                ti = j + 1
                break

    with open(words_json, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False)

    print(json.dumps({
        "brand": args.brand,
        "provider": provider_used,
        "duration_s": round(dur, 3),
        "words": len(words),
        "voice_wav": voice_wav,
        "bed_wav": bed_wav,
        "words_json": words_json,
    }, indent=2))


def main():
    p = argparse.ArgumentParser(description="Faceless-shorts unified brand operations CLI")
    sub = p.add_subparsers(dest="cmd", required=True)

    for name in ("next-serial", "check", "sync-table"):
        sp = sub.add_parser(name)
        sp.add_argument("--brand", choices=BRANDS, required=True)

    qp = sub.add_parser("queue")
    qp.add_argument("--brand", choices=BRANDS, required=True)
    qp.add_argument("--file", required=True)
    qp.add_argument("--title", required=True)
    qp.add_argument("--caption", required=True)
    qp.add_argument("--style", default="")
    qp.add_argument("--sl-no", default="")
    qp.add_argument("--no-discord", action="store_true")

    pp = sub.add_parser("publish")
    pp.add_argument("--brand", choices=BRANDS, required=True)
    pp.add_argument("--file", required=True)
    pp.add_argument("--title", required=True)
    pp.add_argument("--caption", required=True)
    pp.add_argument("--style", default="")
    pp.add_argument("--sl-no", default="")
    pp.add_argument("--mode", choices=("shareNow", "schedule", "customScheduled", "queue", "addToQueue"), default="shareNow")
    pp.add_argument("--schedule-at", dest="schedule_at", default=None)
    pp.add_argument("--reuse-b2", dest="reuse_b2", action="store_true")
    pp.add_argument("--force", action="store_true", help="Override strict 1/day (IST) + 24h cross-channel quota guard")
    pp.add_argument("--no-discord", action="store_true")

    tp = sub.add_parser("tts-align")
    tp.add_argument("--brand", choices=BRANDS, required=True)
    tp.add_argument("--script", required=True)
    tp.add_argument("--out-dir", required=True, help="Output folder for voice.wav and bed.wav (e.g. engine/code/public/<id>)")
    tp.add_argument("--words-out", default="", help="Path for words.json (defaults to <out-dir>/words.json)")
    tp.add_argument("--tts", choices=("cloud", "elevenlabs", "deepgram", "auto"), default="cloud")
    tp.add_argument("--voice", default="nPczCjzI2devNBz1zQrb", help="ElevenLabs voice ID (default Brian)")
    tp.add_argument("--dg-model", dest="dg_model", default="aura-2-apollo-en", help="Deepgram Aura-2 Cloud TTS voice")
    tp.add_argument("--speed", type=float, default=1.08)
    tp.add_argument("--lang", default="en")
    tp.add_argument("--bed", default="", help="Optional background music track path")

    args = p.parse_args()
    if args.cmd == "next-serial":
        cmd_next_serial(args.brand)
    elif args.cmd == "check":
        cmd_check(args.brand)
    elif args.cmd == "sync-table":
        cmd_sync_table(args.brand)
    elif args.cmd == "queue":
        cmd_queue(args)
    elif args.cmd == "publish":
        cmd_publish(args)
    elif args.cmd == "tts-align":
        cmd_tts_align(args)


if __name__ == "__main__":
    main()
