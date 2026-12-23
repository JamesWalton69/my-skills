"""
Extract clean, completed board/slide screenshots from recorded online classes
(Google Meet / Zoom / iPad GoodNotes / Noteful / Apple Notes / Freeform / PDF slides)
and compile them into a crisp, timestamped PDF — 100% free & offline.

Usage:
    python extract_class_pdf.py "C:\\path\\to\\lecture.mp4"
    python extract_class_pdf.py "C:\\path\\to\\lecture.mp4" -o "output.pdf"
    python extract_class_pdf.py --folder "C:\\path\\to\\videos" --pattern "*.mp4"
"""

from __future__ import annotations

import argparse
import glob
import io
import json
import os
import subprocess
import sys
import time
from dataclasses import dataclass
from typing import Optional

import cv2
import numpy as np
import pymupdf  # PyMuPDF
from PIL import Image


@dataclass
class VideoMeta:
    width: int
    height: int
    duration: float
    median_kf_gap: float


@dataclass
class CandidateFrame:
    ts: float
    crop_box: tuple[int, int, int, int]  # full-res (x1, y1, x2, y2) for this exact frame
    edge_map: np.ndarray                 # ANALYSIS_W x ANALYSIS_H Sobel edge map (pure ink canvas)
    ink_score: float                     # handwriting/equation edge density in pure ink canvas
    pip_penalty: float                   # penalty for floating Meet PiP / pen popover / bottom bar
    is_valid_board: bool                 # True if actual board/slide (not Meet home / black)
    is_light_bg: bool                    # True if white/light slide, False if dark notebook


@dataclass
class SavedShot:
    ts: float
    start_ts: float
    end_ts: float
    crop_box: tuple[int, int, int, int]
    edge_map: np.ndarray
    ink_score: float
    pip_penalty: float
    is_light_bg: bool
    reason: str


ANALYSIS_W, ANALYSIS_H = 320, 200
SCAN_W = 480


def fmt_ts(sec: float) -> str:
    s = max(0, int(round(sec)))
    return f"{s // 3600:02d}:{(s % 3600) // 60:02d}:{s % 60:02d}"


def probe_video(video_path: str) -> VideoMeta:
    r = subprocess.run(
        [
            "ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries", "stream=width,height",
            "-show_entries", "format=duration",
            "-of", "json", video_path,
        ],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(r.stdout)
    w = int(info["streams"][0]["width"])
    h = int(info["streams"][0]["height"])
    dur = float(info["format"]["duration"])

    rk = subprocess.run(
        [
            "ffprobe", "-v", "error", "-select_streams", "v:0",
            "-skip_frame", "nokey", "-read_intervals", "%+120",
            "-show_entries", "frame=pts_time", "-of", "csv=p=0", video_path,
        ],
        capture_output=True, text=True,
    )
    kfs = [float(x.strip()) for x in rk.stdout.splitlines() if x.strip()]
    med_gap = float(np.median(np.diff(kfs))) if len(kfs) >= 3 else 999.0
    return VideoMeta(width=w, height=h, duration=dur, median_kf_gap=med_gap)


def find_ipad_box_small(gray: np.ndarray) -> Optional[tuple[int, int, int, int]]:
    """
    Detect an iPad/tablet note-app screen share (GoodNotes / Noteful / Apple Notes / Freeform)
    inside a Google Meet / Zoom recording — handles BOTH centered (sidebar hidden) AND
    left-aligned (participant sidebar open) layouts dynamically per frame!

    Returns (x1, y1, x2, y2) in gray's pixel coordinates, or None if not an iPad board frame
    (e.g. Google Meet "You're sharing your screen" or loading screen).
    """
    h, w = gray.shape
    # Look for a bright continuous white header/title bar in the top 25% of the frame
    # (25% catches Google Meet layouts with a top title bar like math 3 (2).mp4!).
    # Google Meet "You're sharing" UI is dark gray across this entire band!
    row_white = (gray[:int(h * 0.25), :] > 200).mean(axis=1)
    bright_rows = np.where(row_white > 0.36)[0]
    if len(bright_rows) < 3:
        return None

    # Take the FIRST contiguous band of bright header rows (so a white slide below never merges in)
    band_start = int(bright_rows[0])
    band_end = band_start
    for ry in bright_rows[1:]:
        ry_i = int(ry)
        if ry_i - band_end <= 3 and (ry_i - band_start) <= int(h * 0.11):
            band_end = ry_i
        else:
            break
    if band_end - band_start < 2:
        return None
    y_bar_top, y_bar_bot = band_start, band_end

    # Focus on the lower half of the white header/title bar (below iOS status icons & red recording pill!)
    mid_r = max(y_bar_top, y_bar_bot - max(2, (y_bar_bot - y_bar_top) // 2))
    # Use 80th percentile per column so tiny dark title text / icons never break the contiguous white bar
    hdr_col = np.percentile(gray[mid_r:y_bar_bot + 1, :], 80, axis=0)
    on = np.where(hdr_col > 165)[0]
    if len(on) < int(w * 0.36):
        return None

    # Allow bridging small gaps (up to ~4.8% width) while stopping at real dark Meet gutters
    max_gap = max(8, int(w * 0.048))
    best_start, best_end = int(on[0]), int(on[0])
    cur_start, cur_end = int(on[0]), int(on[0])
    for col in on[1:]:
        col_i = int(col)
        if col_i - cur_end <= max_gap:
            cur_end = col_i
        else:
            if cur_end - cur_start > best_end - best_start:
                best_start, best_end = cur_start, cur_end
            cur_start = cur_end = col_i
    if cur_end - cur_start > best_end - best_start:
        best_start, best_end = cur_start, cur_end

    if best_end - best_start < int(w * 0.36):
        return None

    x1 = best_start
    x2 = best_end + 1

    # Also double-check the exact vertical bottom of the iPad screen
    inner_x1 = x1 + int((x2 - x1) * 0.12)
    inner_x2 = x2 - int((x2 - x1) * 0.12)
    bot_band = (gray[int(h * 0.78):, inner_x1:inner_x2] > 26).mean(axis=1)
    by = np.where(bot_band > 0.55)[0]
    y2 = int(h * 0.78) + int(by[-1]) + 1 if len(by) else h

    # Trim outer slight rounding edge noise safely
    x1 = max(0, x1 - 1)
    y1 = max(0, y_bar_top - 1)
    x2 = min(w, x2 + 1)
    y2 = min(h, y2 + 1)
    return (x1, y1, x2, y2)


def detect_video_mode(video_path: str, meta: VideoMeta) -> bool:
    """
    Sample 10 frames to determine whether this recording contains an iPad note-app header
    (allowing dynamic per-frame cropping that tracks centered <-> sidebar layouts and skips
    Google Meet 'You're sharing' frames). If False, treats the entire frame as a generic screen share.
    """
    n = 10
    hits = 0
    for i in range(n):
        t = meta.duration * (i + 1) / (n + 1)
        sh = max(120, int(round(meta.height * SCAN_W / meta.width / 2)) * 2)
        cmd = [
            "ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", video_path,
            "-frames:v", "1", "-vf", f"scale={SCAN_W}:{sh}",
            "-f", "rawvideo", "-pix_fmt", "gray", "-",
        ]
        raw = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL).stdout
        if len(raw) == SCAN_W * sh:
            g = np.frombuffer(raw, dtype=np.uint8).reshape((sh, SCAN_W))
            if find_ipad_box_small(g) is not None:
                hits += 1
    return hits >= 4


def compute_pip_penalty(
    crop_gray: np.ndarray,
    canvas_gray: np.ndarray,
    is_light_bg: bool,
    is_ipad_mode: bool,
) -> float:
    if not is_ipad_mode:
        return 0.0
    sh, sw = crop_gray.shape
    penalty = 0.0
    # Floating Meet PiP window covers the top-right portion of the white title bar
    hdr = crop_gray[int(sh * 0.008):int(sh * 0.055), int(sw * 0.62):int(sw * 0.94)]
    if hdr.size and float((hdr > 190).mean()) < 0.45:
        penalty += 4.0
    # Giant white iPad Pen-Settings popover covering the interior of a dark-mode board!
    # Check ONLY the interior (x in 18%..82%) so zoomed-out PDF white side margins don't false-trigger.
    if not is_light_bg:
        ch, cw = canvas_gray.shape
        interior = canvas_gray[:, int(cw * 0.18):int(cw * 0.82)]
        white_frac = float((interior > 225).mean())
        if white_frac > 0.08:
            penalty += 25.0
    # Floating Meet mic/camera pill occasionally overlaps bottom-center of canvas
    bot = crop_gray[int(sh * 0.90):int(sh * 0.99), int(sw * 0.25):int(sw * 0.78)]
    if bot.size:
        bot_edge = float((np.abs(np.diff(bot.astype(np.float32), axis=1)) > 28).mean())
        if bot_edge > 0.09:
            penalty += 1.0
    return penalty


def compute_edge_map(canvas_gray: np.ndarray) -> tuple[np.ndarray, float, bool]:
    """
    Sobel edge map that works identically on dark-mode handwritten boards
    AND light-mode slides/PDFs/Apple Notes.
    """
    is_light = float(np.median(canvas_gray)) > 140.0
    gx = cv2.Sobel(canvas_gray, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(canvas_gray, cv2.CV_32F, 0, 1, ksize=3)
    mag = cv2.magnitude(gx, gy)
    edges = np.clip((mag - 44.0) / 140.0, 0.0, 1.0)
    ink_score = float((edges > 0.18).mean())
    return edges, ink_score, is_light


def estimate_shift_and_overlap(
    ref_edges: np.ndarray,
    cur_edges: np.ndarray,
) -> tuple[float, float, float, float]:
    """
    Estimate shift (dx, dy) in normalized canvas fractions from ref_edges -> cur_edges,
    returning (dx, dy, ref_retained, corr_score).
    """
    h, w = ref_edges.shape
    ref_bin = (ref_edges > 0.18).astype(np.float32)
    cur_bin = (cur_edges > 0.18).astype(np.float32)
    ref_sum = float(ref_bin.sum())
    cur_sum = float(cur_bin.sum())

    if ref_sum < 15.0 or cur_sum < 15.0:
        return 0.0, 0.0, 1.0 if (ref_sum < 15.0 and cur_sum < 15.0) else 0.0, 0.0

    k3 = np.ones((3, 3), np.uint8)
    cur_dil = cv2.dilate(cur_bin, k3)

    unshifted_ret = float((ref_bin * cur_dil).sum() / (ref_sum + 1e-6))
    if unshifted_ret >= 0.72:
        return 0.0, 0.0, unshifted_ret, unshifted_ret

    rb = cv2.GaussianBlur(ref_bin, (5, 5), 1.2)
    cb = cv2.GaussianBlur(cur_bin, (5, 5), 1.2)
    hann = cv2.createHanningWindow((w, h), cv2.CV_32F)
    (pdx, pdy), _ = cv2.phaseCorrelate(rb * hann, cb * hann)

    candidate_shifts = [(0, 0), (int(round(pdx)), int(round(pdy)))]

    # Strip template matching catches vertical scrolling even with ~33% overlap
    band_h = h // 3
    for bi in range(3):
        y0 = bi * band_h
        y1 = y0 + band_h
        tmpl = rb[y0:y1, int(w * 0.05):int(w * 0.95)]
        if tmpl.sum() < 20.0:
            continue
        search = cb[:, int(w * 0.01):int(w * 0.99)]
        if search.shape[0] <= tmpl.shape[0] or search.shape[1] <= tmpl.shape[1]:
            continue
        res = cv2.matchTemplate(search, tmpl, cv2.TM_CCOEFF_NORMED)
        _, max_val, _, max_loc = cv2.minMaxLoc(res)
        if max_val > 0.35:
            est_dx = max_loc[0] + int(w * 0.01) - int(w * 0.05)
            est_dy = max_loc[1] - y0
            candidate_shifts.append((est_dx, est_dy))

    best_ret = unshifted_ret
    best_dx, best_dy = 0, 0
    for sdx, sdy in candidate_shifts:
        if abs(sdx) >= int(w * 0.85) or abs(sdy) >= int(h * 0.85):
            continue
        rx0, rx1 = max(0, -sdx), min(w, w - sdx)
        ry0, ry1 = max(0, -sdy), min(h, h - sdy)
        if rx1 - rx0 < w * 0.35 or ry1 - ry0 < h * 0.25:
            continue
        r_ov = ref_bin[ry0:ry1, rx0:rx1]
        r_ov_sum = float(r_ov.sum())
        if r_ov_sum < 18.0:
            continue
        c_ov = cur_dil[ry0 + sdy:ry1 + sdy, rx0 + sdx:rx1 + sdx]
        ov_ret = float((r_ov * c_ov).sum() / (r_ov_sum + 1e-6))
        if ov_ret > best_ret:
            best_ret = ov_ret
            best_dx, best_dy = sdx, sdy

    return best_dx / w, best_dy / h, best_ret, best_ret


def is_same_board_content(a_edges: np.ndarray, b_edges: np.ndarray) -> bool:
    """
    True if two saved shots represent essentially the same board view
    (even with minor scroll jitter or added handwriting strokes).
    """
    h, w = a_edges.shape
    a_bin = (a_edges > 0.18).astype(np.float32)
    b_bin = (b_edges > 0.18).astype(np.float32)
    a_sum = float(a_bin.sum())
    b_sum = float(b_bin.sum())
    if a_sum < 10.0 and b_sum < 10.0:
        return True
    if a_sum < 10.0 or b_sum < 10.0:
        return False

    dx, dy, _, _ = estimate_shift_and_overlap(a_edges, b_edges)
    if abs(dy) > 0.20 or abs(dx) > 0.20:
        return False

    sdx, sdy = int(round(dx * w)), int(round(dy * h))
    k5 = np.ones((5, 5), np.uint8)
    a_dil = cv2.dilate(a_bin, k5)
    b_dil = cv2.dilate(b_bin, k5)
    rx0, rx1 = max(0, -sdx), min(w, w - sdx)
    ry0, ry1 = max(0, -sdy), min(h, h - sdy)
    if rx1 - rx0 < w * 0.65 or ry1 - ry0 < h * 0.65:
        return False

    ra = a_bin[ry0:ry1, rx0:rx1]
    rb = b_bin[ry0 + sdy:ry1 + sdy, rx0 + sdx:rx1 + sdx]
    ra_d = a_dil[ry0:ry1, rx0:rx1]
    rb_d = b_dil[ry0 + sdy:ry1 + sdy, rx0 + sdx:rx1 + sdx]

    a_in_b = float((ra * rb_d).sum() / (ra.sum() + 1e-6))
    b_in_a = float((rb * ra_d).sum() / (rb.sum() + 1e-6))

    if a_in_b >= 0.72 and b_in_a >= 0.72:
        return True
    if a_in_b >= 0.80 and b_sum >= a_sum * 1.05:
        return True
    if b_in_a >= 0.80 and a_sum >= b_sum * 1.05:
        return True
    return False


def scan_frames(
    video_path: str,
    meta: VideoMeta,
    is_ipad_mode: bool,
    sample_interval: float = 4.0,
) -> list[CandidateFrame]:
    """
    Ultra-fast ffmpeg decode pass at 480px wide. Uses -skip_frame nokey when keyframes <= 5s.
    Detects exact iPad crop box PER FRAME (handles centered <-> sidebar switches cleanly!)
    and analyzes ONLY the pure handwriting canvas ROI (excluding ALL toolbars & UI chrome).
    """
    sw = SCAN_W
    sh = max(120, int(round(meta.height * sw / meta.width / 2)) * 2)
    scale_x = meta.width / sw
    scale_y = meta.height / sh

    use_nokey = meta.median_kf_gap <= 5.0
    if use_nokey:
        step = meta.median_kf_gap
        cmd = [
            "ffmpeg", "-v", "error", "-skip_frame", "nokey", "-i", video_path,
            "-vf", f"scale={sw}:{sh}", "-fps_mode", "passthrough",
            "-f", "rawvideo", "-pix_fmt", "gray", "-",
        ]
        print(f"  Fast keyframe scan (every ~{step:.2f}s) -> ~{int(meta.duration / step)} frames...")
    else:
        step = sample_interval
        cmd = [
            "ffmpeg", "-v", "error", "-i", video_path,
            "-vf", f"fps={1.0/step:.4f},scale={sw}:{sh}",
            "-f", "rawvideo", "-pix_fmt", "gray", "-",
        ]
        print(f"  Sampling every {step:.1f}s -> ~{int(meta.duration / step)} frames...")

    t0 = time.time()
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, bufsize=10**7)
    frame_bytes = sw * sh
    candidates: list[CandidateFrame] = []

    idx = 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        gray = np.frombuffer(buf, dtype=np.uint8).reshape((sh, sw))
        ts = min(meta.duration - 0.1, idx * step)

        if is_ipad_mode:
            box_sm = find_ipad_box_small(gray)
            if box_sm is None:
                candidates.append(
                    CandidateFrame(
                        ts=ts,
                        crop_box=(0, 0, meta.width, meta.height),
                        edge_map=np.zeros((ANALYSIS_H, ANALYSIS_W), dtype=np.float32),
                        ink_score=0.0,
                        pip_penalty=100.0,
                        is_valid_board=False,
                        is_light_bg=False,
                    )
                )
                idx += 1
                continue
            sx1, sy1, sx2, sy2 = box_sm
        else:
            sx1, sy1, sx2, sy2 = 0, 0, sw, sh

        # Convert back to full-res coords safely
        fx1 = max(0, int(round(sx1 * scale_x)))
        fy1 = max(0, int(round(sy1 * scale_y)))
        fx2 = min(meta.width, int(round(sx2 * scale_x)))
        fy2 = min(meta.height, int(round(sy2 * scale_y)))

        crop = gray[sy1:sy2, sx1:sx2]
        ch, cw = crop.shape
        if ch < 80 or cw < 120:
            candidates.append(
                CandidateFrame(
                    ts=ts,
                    crop_box=(fx1, fy1, fx2, fy2),
                    edge_map=np.zeros((ANALYSIS_H, ANALYSIS_W), dtype=np.float32),
                    ink_score=0.0,
                    pip_penalty=100.0,
                    is_valid_board=False,
                    is_light_bg=False,
                )
            )
            idx += 1
            continue

        # Pure handwriting canvas ROI inside the shared screen — excludes:
        #   top white title bar + floating translucent pill toolbar (y < 16%)
        #   vertical right pen palette + white bezel (x > 85%)
        #   bottom Meet mic bar / border (y > 90%)
        if is_ipad_mode:
            cy0, cy1 = int(ch * 0.16), int(ch * 0.90)
            cx0, cx1 = int(cw * 0.04), int(cw * 0.85)
        else:
            cy0, cy1 = int(ch * 0.06), int(ch * 0.92)
            cx0, cx1 = int(cw * 0.03), int(cw * 0.97)

        canvas = crop[cy0:cy1, cx0:cx1]
        canvas_sm = cv2.resize(canvas, (ANALYSIS_W, ANALYSIS_H), interpolation=cv2.INTER_AREA)
        edges, ink, is_light = compute_edge_map(canvas_sm)
        pip_pen = compute_pip_penalty(crop, canvas_sm, is_light, is_ipad_mode)

        is_valid = ink >= 0.004
        # Reject dark blank loading frames
        if float(crop.std()) < 6.0 and float(crop.mean()) < 35.0:
            is_valid = False

        candidates.append(
            CandidateFrame(
                ts=ts,
                crop_box=(fx1, fy1, fx2, fy2),
                edge_map=edges,
                ink_score=ink,
                pip_penalty=pip_pen,
                is_valid_board=is_valid,
                is_light_bg=is_light,
            )
        )
        idx += 1

    stderr_out = proc.stderr.read().decode("utf-8", errors="replace").strip() if proc.stderr else ""
    proc.wait()
    dt = time.time() - t0
    valid_n = sum(1 for c in candidates if c.is_valid_board)
    print(f"  Scanned {len(candidates)} frames in {dt:.1f}s ({len(candidates)/max(dt,0.1):.1f} fps); {valid_n} valid board frames.")
    if not candidates:
        raise RuntimeError(f"ffmpeg decoded 0 frames. stderr: {stderr_out}")

    # Align with exact keyframe PTS timestamps when using nokey mode
    if use_nokey:
        rk = subprocess.run(
            [
                "ffprobe", "-v", "error", "-select_streams", "v:0",
                "-skip_frame", "nokey", "-show_entries", "frame=pts_time",
                "-of", "csv=p=0", video_path,
            ],
            capture_output=True, text=True,
        )
        kfs = [float(x.strip()) for x in rk.stdout.splitlines() if x.strip()]
        if len(kfs) == len(candidates):
            for c, kf_t in zip(candidates, kfs):
                c.ts = kf_t

    return candidates


def segment_and_select_boards(
    candidates: list[CandidateFrame],
    scroll_threshold_y: float = 0.42,
    scroll_threshold_x: float = 0.40,
    retention_threshold: float = 0.48,
    min_ink: float = 0.008,
) -> list[SavedShot]:
    shots: list[SavedShot] = []

    def score_frame(c: CandidateFrame) -> float:
        # Strongly favor clean un-occluded frames (no pen popover / Meet PiP!) and fuller writing.
        return c.ink_score - (c.pip_penalty * 0.030) + (c.ts * 1e-7)

    def flush_segment(seg: list[CandidateFrame], reason: str) -> None:
        if not seg:
            return
        best = max(seg, key=score_frame)
        if best.ink_score < min_ink:
            return
        # Skip single-frame (< 4s) quick page-flip flashes unless substantial and clean
        if len(seg) == 1 and (best.ink_score < 0.045 or best.pip_penalty >= 3.0):
            return
        # Skip frames completely dominated by a pen popover with no clean alternative in segment
        if best.pip_penalty >= 20.0:
            return
        shots.append(
            SavedShot(
                ts=best.ts,
                start_ts=seg[0].ts,
                end_ts=seg[-1].ts,
                crop_box=best.crop_box,
                edge_map=best.edge_map,
                ink_score=best.ink_score,
                pip_penalty=best.pip_penalty,
                is_light_bg=best.is_light_bg,
                reason=reason,
            )
        )

    anchor: Optional[CandidateFrame] = None
    seg: list[CandidateFrame] = []

    for c in candidates:
        if not c.is_valid_board:
            if seg and (c.ts - seg[-1].ts > 10.0):
                flush_segment(seg, "app_switch")
                seg = []
                anchor = None
            continue

        if anchor is None:
            anchor = c
            seg = [c]
            continue

        if c.is_light_bg != anchor.is_light_bg:
            flush_segment(seg, "bg_flip")
            anchor = c
            seg = [c]
            continue

        dx, dy, ov_ret, _ = estimate_shift_and_overlap(anchor.edge_map, c.edge_map)
        _, _, pret, _ = estimate_shift_and_overlap(seg[-1].edge_map, c.edge_map)

        is_scroll_far = (abs(dy) >= scroll_threshold_y) or (abs(dx) >= scroll_threshold_x)
        is_content_lost = (ov_ret < retention_threshold) and (pret < 0.62)

        # If teacher started on a mostly empty page and kept filling it in place, stay in segment!
        if anchor.ink_score < 0.015 and abs(dy) < 0.25 and abs(dx) < 0.25:
            is_content_lost = False

        if is_scroll_far or is_content_lost:
            flush_segment(seg, "scroll" if is_scroll_far else "page_change")
            anchor = c
            seg = [c]
        else:
            # Refresh anchor once if page started nearly blank so retention tracks real problem content
            if anchor.ink_score < 0.018 and c.ink_score > anchor.ink_score * 2.0:
                anchor = c
            seg.append(c)

    flush_segment(seg, "end")

    # Global deduplication across all emitted shots (updates earlier shot in place if fuller/cleaner)
    deduped: list[SavedShot] = []
    for s in shots:
        matched_idx = None
        for i, existing in enumerate(deduped):
            if existing.is_light_bg != s.is_light_bg:
                continue
            if is_same_board_content(existing.edge_map, s.edge_map):
                matched_idx = i
                s_q = s.ink_score - s.pip_penalty * 0.030
                e_q = existing.ink_score - existing.pip_penalty * 0.030
                if s_q > e_q:
                    deduped[i] = SavedShot(
                        ts=s.ts,
                        start_ts=min(existing.start_ts, s.start_ts),
                        end_ts=max(existing.end_ts, s.end_ts),
                        crop_box=s.crop_box,
                        edge_map=s.edge_map,
                        ink_score=s.ink_score,
                        pip_penalty=s.pip_penalty,
                        is_light_bg=s.is_light_bg,
                        reason=f"{existing.reason}+upd",
                    )
                break
        if matched_idx is None:
            deduped.append(s)

    return deduped


def extract_full_frame(
    video_path: str,
    ts: float,
    crop_box: tuple[int, int, int, int],
) -> Image.Image:
    x1, y1, x2, y2 = crop_box
    cw = max(16, (x2 - x1) // 2 * 2)
    ch = max(16, (y2 - y1) // 2 * 2)
    cmd = [
        "ffmpeg", "-v", "error", "-ss", f"{ts:.3f}", "-i", video_path,
        "-frames:v", "1", "-vf", f"crop={cw}:{ch}:{x1}:{y1}",
        "-f", "image2pipe", "-vcodec", "png", "-",
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode != 0 or not res.stdout:
        raise RuntimeError(
            f"ffmpeg frame extract failed at {ts:.2f}s crop={crop_box}: "
            f"{res.stderr.decode('utf-8', errors='replace').strip()}"
        )
    return Image.open(io.BytesIO(res.stdout)).convert("RGB")


def build_pdf_and_contact_sheet(
    video_path: str,
    out_pdf: str,
    shots: list[SavedShot],
    contact_sheet_dir: Optional[str] = None,
) -> tuple[int, float]:
    if not shots:
        raise RuntimeError("No board shots selected — nothing to write to PDF.")

    os.makedirs(os.path.dirname(os.path.abspath(out_pdf)), exist_ok=True)
    title = os.path.splitext(os.path.basename(video_path))[0]

    doc = pymupdf.open()
    thumbs: list[np.ndarray] = []

    footer_h_pts = 24.0
    for idx, s in enumerate(shots, 1):
        img = extract_full_frame(video_path, s.ts, s.crop_box)
        iw, ih = img.size

        buf = io.BytesIO()
        img.save(buf, format="PNG", optimize=True)
        png_bytes = buf.getvalue()

        scale = 792.0 / iw
        img_w_pts = iw * scale
        img_h_pts = ih * scale
        page = doc.new_page(width=img_w_pts, height=img_h_pts + footer_h_pts)
        page.insert_image(pymupdf.Rect(0, 0, img_w_pts, img_h_pts), stream=png_bytes)

        # Crisp vector footer strip (searchable/selectable text, zero overlap with board ink)
        page.draw_rect(
            pymupdf.Rect(0, img_h_pts, img_w_pts, img_h_pts + footer_h_pts),
            color=None,
            fill=(0.094, 0.094, 0.110),
        )
        page.draw_line(
            pymupdf.Point(0, img_h_pts),
            pymupdf.Point(img_w_pts, img_h_pts),
            color=(0.28, 0.28, 0.34),
            width=1.0,
        )
        label = (
            f"Page {idx}/{len(shots)}   |   {title}   |   "
            f"Captured: {fmt_ts(s.ts)}   (shown {fmt_ts(s.start_ts)} - {fmt_ts(s.end_ts)})"
        )
        page.insert_text(
            pymupdf.Point(12, img_h_pts + 16),
            label,
            fontsize=10.5,
            fontname="helv",
            color=(0.86, 0.88, 0.92),
        )

        if idx % 15 == 0 or idx == len(shots):
            print(f"  Rendered {idx}/{len(shots)} pages...", flush=True)

        if contact_sheet_dir:
            tw = 420
            th = int(round(ih * tw / iw))
            bgr = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
            tb = cv2.resize(bgr, (tw, th), interpolation=cv2.INTER_AREA)
            cv2.rectangle(tb, (0, 0), (156, 26), (0, 0, 0), -1)
            cv2.putText(
                tb, f"P{idx:02d} {fmt_ts(s.ts)}", (6, 19),
                cv2.FONT_HERSHEY_SIMPLEX, 0.56, (80, 230, 255), 1, cv2.LINE_AA,
            )
            thumbs.append(tb)

    toc = [[1, f"Page {i:02d}  ({fmt_ts(s.ts)})", i] for i, s in enumerate(shots, 1)]
    doc.set_toc(toc)
    doc.save(out_pdf, deflate=True, garbage=3)
    doc.close()

    size_mb = os.path.getsize(out_pdf) / (1024 * 1024)

    if contact_sheet_dir and thumbs:
        os.makedirs(contact_sheet_dir, exist_ok=True)
        cols, rows = 4, 5
        per_sheet = cols * rows
        tw = thumbs[0].shape[1]
        th = max(t.shape[0] for t in thumbs)
        for si in range(0, len(thumbs), per_sheet):
            batch = thumbs[si:si + per_sheet]
            sheet = np.full((rows * th, cols * tw, 3), 18, dtype=np.uint8)
            for j, tb in enumerate(batch):
                r, c = divmod(j, cols)
                h0, w0 = tb.shape[:2]
                sheet[r * th:r * th + h0, c * tw:c * tw + w0] = tb
            p = os.path.join(contact_sheet_dir, f"{title}_sheet_{si // per_sheet + 1:02d}.jpg")
            cv2.imwrite(p, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])

    return len(shots), size_mb


def process_video(
    video_path: str,
    out_pdf: Optional[str] = None,
    contact_sheet_dir: Optional[str] = None,
    scroll_y: float = 0.42,
    retention: float = 0.48,
) -> tuple[str, int, float]:
    t_all = time.time()
    base = os.path.splitext(os.path.basename(video_path))[0]
    if out_pdf is None:
        out_dir = os.path.join(os.path.dirname(video_path), "Class_Notes_PDF")
        out_pdf = os.path.join(out_dir, f"{base}_Notes.pdf")

    print(f"\n=== Processing: {video_path} ===", flush=True)
    meta = probe_video(video_path)
    print(
        f"  Resolution: {meta.width}x{meta.height} | Duration: {fmt_ts(meta.duration)} | "
        f"Median keyframe gap: {meta.median_kf_gap:.2f}s",
        flush=True,
    )

    is_ipad = detect_video_mode(video_path, meta)
    print(f"  Layout mode: {'iPad/Tablet screen share (per-frame auto-crop)' if is_ipad else 'Generic screen share'}", flush=True)

    candidates = scan_frames(video_path, meta, is_ipad)
    shots = segment_and_select_boards(
        candidates,
        scroll_threshold_y=scroll_y,
        retention_threshold=retention,
    )
    # Cluster per-shot crop boxes by x1 (+-80px) and y1 (+-40px) so:
    # - Layout switches (centered <-> sidebar <-> chat panel open) keep their exact tight box
    # - Occasional Meet PiP clipping the right edge of x2 snaps cleanly back to the cluster's outer edge!
    if is_ipad and shots:
        clusters: list[list[SavedShot]] = []
        for s in shots:
            placed = False
            for cl in clusters:
                ref = cl[0].crop_box
                if abs(s.crop_box[0] - ref[0]) <= 80 and abs(s.crop_box[1] - ref[1]) <= 40:
                    cl.append(s)
                    placed = True
                    break
            if not placed:
                clusters.append([s])

        desc = []
        for cl in clusters:
            if len(cl) >= 2:
                arr = np.array([s.crop_box for s in cl], dtype=np.float32)
                box = (
                    max(0, int(np.percentile(arr[:, 0], 10))),
                    max(0, int(np.percentile(arr[:, 1], 20))),
                    min(meta.width, int(np.percentile(arr[:, 2], 95))),
                    min(meta.height, int(np.percentile(arr[:, 3], 85))),
                )
                for s in cl:
                    s.crop_box = box
                desc.append(f"{box} ({len(cl)})")
            else:
                desc.append(f"{cl[0].crop_box} (1)")
        print(f"  Stabilized crop clusters: {', '.join(desc)}", flush=True)

    shots.sort(key=lambda s: s.ts)
    print(f"  Selected {len(shots)} unique completed board pages:", flush=True)
    for i, s in enumerate(shots, 1):
        print(
            f"    P{i:02d}  {fmt_ts(s.ts)}  [{fmt_ts(s.start_ts)}-{fmt_ts(s.end_ts)}]  "
            f"crop={s.crop_box}  ink={s.ink_score:.3f}  pip={s.pip_penalty:.1f}  "
            f"light={int(s.is_light_bg)}  ({s.reason})",
            flush=True,
        )

    n_pages, size_mb = build_pdf_and_contact_sheet(
        video_path, out_pdf, shots, contact_sheet_dir=contact_sheet_dir
    )
    print(f"  DONE -> {out_pdf} ({n_pages} pages, {size_mb:.1f} MB) in {time.time() - t_all:.1f}s", flush=True)
    return out_pdf, n_pages, size_mb


def main() -> int:
    ap = argparse.ArgumentParser(description="Convert recorded class videos into crisp board-screenshot PDFs.")
    ap.add_argument("video", nargs="?", help="Path to a single lecture video file.")
    ap.add_argument("-o", "--output", help="Output PDF path (single-video mode).")
    ap.add_argument("--folder", help="Batch-process all matching videos in a folder.")
    ap.add_argument("--pattern", default="*.mp4", help="Glob pattern for --folder mode (default: *.mp4).")
    ap.add_argument("--out-dir", help="Output directory for --folder mode.")
    ap.add_argument("--qa-dir", help="Optional folder to save contact-sheet thumbnails for visual verification.")
    ap.add_argument("--scroll-y", type=float, default=0.42, help="Vertical scroll fraction triggering a new page (default: 0.42).")
    ap.add_argument("--retention", type=float, default=0.48, help="Anchor ink retention threshold below which a new page starts (default: 0.48).")
    args = ap.parse_args()

    if args.folder:
        paths = sorted(glob.glob(os.path.join(args.folder, args.pattern)))
        if not paths:
            print(f"No files matched {args.pattern} in {args.folder}", file=sys.stderr)
            return 1
        out_dir = args.out_dir or os.path.join(args.folder, "Class_Notes_PDF")
        os.makedirs(out_dir, exist_ok=True)
        for p in paths:
            name = os.path.splitext(os.path.basename(p))[0]
            process_video(p, os.path.join(out_dir, f"{name}_Notes.pdf"), args.qa_dir, args.scroll_y, args.retention)
        return 0

    if not args.video:
        ap.error("Provide a video path or --folder.")
    process_video(args.video, args.output, args.qa_dir, args.scroll_y, args.retention)
    return 0


if __name__ == "__main__":
    import traceback
    try:
        raise SystemExit(main())
    except Exception:
        traceback.print_exc(file=sys.stdout)
        sys.stdout.flush()
        raise SystemExit(1)
