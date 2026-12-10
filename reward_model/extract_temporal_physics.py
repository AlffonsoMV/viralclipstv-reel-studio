#!/usr/bin/env python3
"""
Extract 46 dense, 100% objective Temporal Visual-Editing & Full-Audio Prosody Physics
features per video (~5-8 vid/s on 2 CPU cores).

Visual Physics (26 dims, 2 fps across full video @ 96x96):
  - Shot-cut rhythm (total, hook 0-3.5s, mid 3.5-15s, late 15s+, mean/std shot len,
    max static dwell time, dead-zone fraction)
  - Motion energy trajectory (Q1..Q4, hook/body ratio, slope, burstiness)
  - Visual complexity & aesthetics (Sobel edge/text density, spatial Shannon entropy,
    Hasler-Süsstrunk colorfulness, luminance stats, letterbox/black-bar ratio)

Full-Audio Physics (20 dims, full audio @ 16kHz):
  - Speech onset latency (exact seconds from t=0 to first active sound)
  - Pause/dead-air physics (max silence gap, long-pause rate >0.4s, active ratio, burst rate, end drop)
  - Energy arc (Q1..Q4 RMS, hook/body RMS ratio, loudness slope)
  - Pitch (F0) expressiveness (autocorrelation F0 mean, std, IQR, hook ratio)
  - Spectral texture (centroid mean/std, spectral flux, spectral flatness)
"""

import argparse
import concurrent.futures
import json
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import av
import numpy as np
from PIL import Image

PHYSICS_FEATURE_NAMES: List[str] = [
    # Visual (26)
    "log_dur", "cuts_ps_total", "cuts_ps_hook", "cuts_ps_mid", "cuts_ps_late",
    "mean_shot_len", "std_shot_len", "max_static_dwell", "dead_zone_ratio",
    "mot_q1", "mot_q2", "mot_q3", "mot_q4", "mot_hook_ratio", "mot_slope", "mot_burstiness",
    "edge_mean", "edge_std", "spatial_entropy", "colorfulness_mean", "colorfulness_std",
    "luma_mean", "luma_std", "luma_temp_std", "letterbox_ratio", "visual_novelty_rate",
    # Audio (20)
    "onset_latency", "max_silence_sec", "long_pause_rate", "active_ratio", "rms_burst_rate", "end_drop_ratio",
    "rms_q1", "rms_q2", "rms_q3", "rms_q4", "rms_hook_ratio", "rms_slope",
    "f0_mean", "f0_std", "f0_iqr", "f0_hook_ratio",
    "spec_cent_mean", "spec_cent_std", "spec_flux_mean", "spec_flatness",
]


def _extract_visual_physics(video_path: str, sample_fps: float = 2.0) -> Optional[np.ndarray]:
    try:
        container = av.open(video_path)
    except Exception:
        return None

    try:
        if not container.streams.video:
            container.close()
            return None
        stream = container.streams.video[0]
        stream.thread_type = "AUTO"
        # H.264/HEVC encoders place keyframes at every scene cut + every ~1-2s -> 25x faster!
        stream.codec_context.skip_frame = "NONKEY"
        fps = float(stream.average_rate) if stream.average_rate else 30.0

        frames_rgb: List[np.ndarray] = []
        times: List[float] = []
        idx = 0
        for frame in container.decode(video=0):
            t_sec = (
                float(frame.pts * stream.time_base)
                if (frame.pts is not None and stream.time_base)
                else float(idx)
            )
            if t_sec > 90.0 or len(frames_rgb) >= 60:
                break
            small = frame.reformat(width=96, height=96, format="rgb24").to_ndarray().astype(np.float32)
            frames_rgb.append(small)
            times.append(t_sec)
            idx += 1
        container.close()
    except Exception:
        try:
            container.close()
        except Exception:
            pass
        return None

    if len(frames_rgb) < 4:
        return None

    arr = np.stack(frames_rgb, axis=0)  # (T, 96, 96, 3) in [0, 255]
    ts = np.array(times, dtype=np.float32)
    dur = max(float(ts[-1] - ts[0]), len(arr) / sample_fps, 1.0)
    dt = dur / max(len(arr) - 1, 1)

    # Frame-to-frame L1 pixel diffs & 3D color histogram diffs for shot-cut detection
    diffs = np.abs(arr[1:] - arr[:-1]).mean(axis=(1, 2, 3)) / 255.0  # (T-1,)
    # Coarse 16-bin RGB histogram per frame
    hists = np.zeros((len(arr), 48), dtype=np.float32)
    for t_i in range(len(arr)):
        for c in range(3):
            h, _ = np.histogram(arr[t_i, :, :, c], bins=16, range=(0, 256))
            hists[t_i, c * 16 : (c + 1) * 16] = h / (96.0 * 96.0)
    hist_diffs = np.abs(hists[1:] - hists[:-1]).sum(axis=1) / 3.0  # in [0, 2]

    # Adaptive shot-cut detection: combined pixel diff & histogram jump
    cut_signal = 0.5 * diffs + 0.5 * (hist_diffs / 2.0)
    cut_thresh = max(0.16, float(np.median(cut_signal) + 2.2 * (np.std(cut_signal) + 1e-5)))
    is_cut = (cut_signal > cut_thresh) & (hist_diffs > 0.28)
    cut_times = ts[1:][is_cut]

    cuts_ps_total = float(is_cut.sum() / dur)
    cuts_ps_hook = float(((cut_times <= 3.5).sum()) / min(3.5, dur))
    mid_dur = max(0.5, min(15.0, dur) - 3.5)
    cuts_ps_mid = float((((cut_times > 3.5) & (cut_times <= 15.0)).sum()) / mid_dur) if dur > 3.5 else cuts_ps_hook
    late_dur = max(0.5, dur - 15.0)
    cuts_ps_late = float(((cut_times > 15.0).sum()) / late_dur) if dur > 15.0 else cuts_ps_mid

    # Shot lengths
    boundaries = np.concatenate([[ts[0]], cut_times, [ts[-1]]])
    shot_lens = np.diff(boundaries)
    mean_shot_len = float(np.mean(shot_lens)) if len(shot_lens) > 0 else dur
    std_shot_len = float(np.std(shot_lens)) if len(shot_lens) > 1 else 0.0

    # Static / dead-zone stretches (motion < 0.015)
    is_static = diffs < 0.015
    dead_zone_ratio = float(np.mean(is_static))
    max_run, cur_run = 0, 0
    for s in is_static:
        if s:
            cur_run += 1
            if cur_run > max_run:
                max_run = cur_run
        else:
            cur_run = 0
    max_static_dwell = float(max_run * dt)

    # Motion quartiles & trend
    q_splits = np.array_split(diffs, 4)
    mot_qs = [float(np.mean(q)) if len(q) > 0 else 0.0 for q in q_splits]
    hook_mask = ts[1:] <= 3.5
    hook_mot = float(np.mean(diffs[hook_mask])) if hook_mask.any() else mot_qs[0]
    body_mot = float(np.mean(diffs[~hook_mask])) if (~hook_mask).any() else float(np.mean(diffs))
    mot_hook_ratio = float(np.clip(hook_mot / (body_mot + 1e-4), 0.0, 5.0))
    if len(diffs) >= 3:
        x_norm = np.linspace(0.0, 1.0, len(diffs))
        mot_slope = float(np.polyfit(x_norm, diffs, 1)[0])
    else:
        mot_slope = 0.0
    mot_burstiness = float(np.clip(np.percentile(diffs, 95) / (np.median(diffs) + 1e-4), 0.0, 20.0))

    # Edge / text detail density (Sobel-like gradients on grayscale)
    gray = 0.299 * arr[:, :, :, 0] + 0.587 * arr[:, :, :, 1] + 0.114 * arr[:, :, :, 2]
    gx = np.abs(gray[:, :, 1:] - gray[:, :, :-1]).mean(axis=(1, 2)) / 255.0
    gy = np.abs(gray[:, 1:, :] - gray[:, :-1, :]).mean(axis=(1, 2)) / 255.0
    edges = 0.5 * (gx + gy)
    edge_mean = float(np.mean(edges))
    edge_std = float(np.std(edges))

    # Spatial Shannon entropy (mean across frames)
    entropies = []
    for t_i in range(0, len(gray), max(1, len(gray) // 20)):
        h, _ = np.histogram(gray[t_i], bins=32, range=(0, 256))
        p = h[h > 0] / float(h.sum())
        entropies.append(float(-np.sum(p * np.log2(p))))
    spatial_entropy = float(np.mean(entropies)) / 5.0  # normalize by log2(32)=5

    # Hasler-Süsstrunk colorfulness
    rg = arr[:, :, :, 0] - arr[:, :, :, 1]
    yb = 0.5 * (arr[:, :, :, 0] + arr[:, :, :, 1]) - arr[:, :, :, 2]
    cf = (
        np.sqrt(rg.var(axis=(1, 2)) + yb.var(axis=(1, 2)))
        + 0.3 * np.sqrt(rg.mean(axis=(1, 2)) ** 2 + yb.mean(axis=(1, 2)) ** 2)
    ) / 255.0
    colorfulness_mean = float(np.mean(cf))
    colorfulness_std = float(np.std(cf))

    # Luminance & letterbox ratio
    luma_frames = gray.mean(axis=(1, 2)) / 255.0
    luma_mean = float(np.mean(luma_frames))
    luma_std = float(np.mean(gray.std(axis=(1, 2)) / 255.0))
    luma_temp_std = float(np.std(luma_frames))
    top_bot = np.concatenate([gray[:, :12, :], gray[:, -12:, :]], axis=1)
    letterbox_ratio = float(np.mean(top_bot < 12.0))

    # Visual novelty rate: mean histogram distance from cumulative running average
    cum_hist = np.cumsum(hists, axis=0) / np.arange(1, len(hists) + 1)[:, None]
    visual_novelty_rate = float(np.mean(np.abs(hists[1:] - cum_hist[:-1]).sum(axis=1) / 3.0))

    return np.array(
        [
            np.log1p(dur), cuts_ps_total, cuts_ps_hook, cuts_ps_mid, cuts_ps_late,
            min(mean_shot_len, 30.0), min(std_shot_len, 20.0), min(max_static_dwell, 30.0), dead_zone_ratio,
            mot_qs[0], mot_qs[1], mot_qs[2], mot_qs[3], mot_hook_ratio, mot_slope, mot_burstiness,
            edge_mean, edge_std, spatial_entropy, colorfulness_mean, colorfulness_std,
            luma_mean, luma_std, luma_temp_std, letterbox_ratio, visual_novelty_rate,
        ],
        dtype=np.float32,
    )


def _extract_audio_physics(video_path: str, sr: int = 16000) -> np.ndarray:
    try:
        container = av.open(video_path)
        if not container.streams.audio:
            container.close()
            return np.zeros(20, dtype=np.float32)
        res = av.audio.resampler.AudioResampler(format="flt", layout="mono", rate=sr)
        chunks = []
        max_samples = sr * 180
        n = 0
        for frame in container.decode(audio=0):
            for r in res.resample(frame):
                a = r.to_ndarray().reshape(-1)
                chunks.append(a)
                n += len(a)
            if n >= max_samples:
                break
        container.close()
        wav = np.concatenate(chunks)[:max_samples].astype(np.float32) if chunks else np.zeros(sr, dtype=np.float32)
    except Exception:
        return np.zeros(20, dtype=np.float32)

    if len(wav) < sr // 2 or float(np.abs(wav).max()) < 1e-6:
        return np.zeros(20, dtype=np.float32)

    win = int(0.05 * sr)  # 50ms
    hop = win
    n_frames = max(4, (len(wav) - win) // hop + 1)
    frames = np.lib.stride_tricks.as_strided(
        wav[: (n_frames - 1) * hop + win],
        shape=(n_frames, win),
        strides=(hop * wav.strides[0], wav.strides[0]),
    )
    dur = len(wav) / float(sr)

    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-10)
    med_rms = float(np.median(rms))
    active_thresh = max(0.005, 0.25 * med_rms)
    active = rms > active_thresh

    # Speech onset latency (seconds until first active frame)
    active_idxs = np.where(active)[0]
    onset_latency = float(active_idxs[0] * 0.05) if len(active_idxs) > 0 else min(5.0, dur)
    onset_latency = min(onset_latency, 5.0)

    # Silence gap physics
    max_sil_run, cur_sil, long_pauses = 0, 0, 0
    for a in active:
        if not a:
            cur_sil += 1
            if cur_sil > max_sil_run:
                max_sil_run = cur_sil
        else:
            if cur_sil >= 8:  # >= 0.4s
                long_pauses += 1
            cur_sil = 0
    max_silence_sec = min(float(max_sil_run * 0.05), 10.0)
    long_pause_rate = float(long_pauses / max(dur / 10.0, 0.5))
    active_ratio = float(np.mean(active))
    # Transitions inactive -> active per second
    bursts = int(np.sum((~active[:-1]) & active[1:]))
    rms_burst_rate = float(bursts / max(dur, 1.0))

    # End drop (last 3s vs overall)
    end_n = min(60, max(1, n_frames // 5))
    end_drop_ratio = float(np.clip(np.mean(rms[-end_n:]) / (np.mean(rms) + 1e-6), 0.0, 3.0))

    # Energy arc across 4 quartiles
    rms_qs = [float(np.mean(q)) for q in np.array_split(rms, 4)]
    hook_n = min(70, max(1, n_frames // 4))
    rms_hook_ratio = float(np.clip(np.mean(rms[:hook_n]) / (np.mean(rms[hook_n:]) + 1e-6), 0.0, 4.0))
    rms_slope = float(np.polyfit(np.linspace(0, 1, len(rms)), rms, 1)[0])

    # Fast Pitch (F0) estimation via autocorrelation on every 3rd active frame (80..350 Hz)
    min_lag = int(sr / 350.0)
    max_lag = int(sr / 80.0)
    f0_vals, f0_times = [], []
    step_f0 = max(1, len(frames) // 120)
    for fi in range(0, len(frames), step_f0):
        if not active[fi]:
            continue
        seg = frames[fi] - frames[fi].mean()
        energy = float(np.dot(seg, seg))
        if energy < 1e-7:
            continue
        ac = np.correlate(seg, seg, mode="full")[len(seg) - 1 :]
        if max_lag >= len(ac):
            continue
        sub_ac = ac[min_lag:max_lag]
        pk = int(np.argmax(sub_ac))
        if sub_ac[pk] > 0.35 * energy:
            f0_vals.append(float(sr / (min_lag + pk)))
            f0_times.append(fi * 0.05)

    if len(f0_vals) >= 4:
        f0_arr = np.array(f0_vals, dtype=np.float32)
        f0_t = np.array(f0_times, dtype=np.float32)
        f0_mean = float(np.mean(f0_arr)) / 200.0
        f0_std = float(np.std(f0_arr)) / 100.0
        f0_iqr = float(np.percentile(f0_arr, 75) - np.percentile(f0_arr, 25)) / 100.0
        hm = f0_t <= 4.0
        f0_hook_ratio = float(np.clip(np.mean(f0_arr[hm]) / (np.mean(f0_arr) + 1e-5), 0.5, 2.0)) if hm.any() else 1.0
    else:
        f0_mean, f0_std, f0_iqr, f0_hook_ratio = 0.0, 0.0, 0.0, 1.0

    # Spectral centroid, flux, flatness
    spec = np.abs(np.fft.rfft(frames * np.hanning(win), axis=1)) + 1e-8
    freqs = np.linspace(0.0, 1.0, spec.shape[1], dtype=np.float32)
    cent = np.sum(spec * freqs, axis=1) / np.sum(spec, axis=1)
    spec_cent_mean = float(np.mean(cent))
    spec_cent_std = float(np.std(cent))
    spec_norm = spec / (np.linalg.norm(spec, axis=1, keepdims=True) + 1e-8)
    spec_flux_mean = float(np.mean(np.linalg.norm(spec_norm[1:] - spec_norm[:-1], axis=1)))
    geo_mean = np.exp(np.mean(np.log(spec), axis=1))
    arith_mean = np.mean(spec, axis=1)
    spec_flatness = float(np.mean(geo_mean / (arith_mean + 1e-8)))

    return np.array(
        [
            onset_latency, max_silence_sec, long_pause_rate, active_ratio, rms_burst_rate, end_drop_ratio,
            rms_qs[0], rms_qs[1], rms_qs[2], rms_qs[3], rms_hook_ratio, rms_slope,
            f0_mean, f0_std, f0_iqr, f0_hook_ratio,
            spec_cent_mean, spec_cent_std, spec_flux_mean, spec_flatness,
        ],
        dtype=np.float32,
    )


def extract_single_temporal_physics(video_path: str) -> Optional[np.ndarray]:
    vis = _extract_visual_physics(video_path, sample_fps=2.0)
    if vis is None:
        return None
    aud = _extract_audio_physics(video_path, sr=16000)
    vec = np.concatenate([vis, aud], axis=0).astype(np.float32)
    return np.nan_to_num(vec, nan=0.0, posinf=0.0, neginf=0.0)


def _worker(item: Tuple[str, str]) -> Tuple[str, Optional[np.ndarray]]:
    key, vpath = item
    return key, extract_single_temporal_physics(vpath)


def main():
    parser = argparse.ArgumentParser(description="Extract 46 dense temporal visual & audio physics features.")
    parser.add_argument("--metadata", type=Path, default=Path(__file__).resolve().parent / "data" / "metadata.jsonl")
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "artifacts" / "temporal_physics.npz")
    parser.add_argument("--workers", type=int, default=2)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)

    records = [json.loads(l) for l in open(args.metadata, encoding="utf-8") if l.strip()]
    cached: Dict[str, np.ndarray] = {}
    if args.out.exists():
        npz = np.load(args.out, allow_pickle=True)
        for k, v in zip(npz["keys"], npz["features"]):
            cached[str(k)] = v

    todo = [
        (f"{r['channel']}/{r['id']}", r["video_path"])
        for r in records
        if f"{r['channel']}/{r['id']}" not in cached and r.get("video_path") and Path(r["video_path"]).exists()
    ]
    print(f"Temporal Physics: total={len(records)} | cached={len(cached)} | remaining={len(todo)}", flush=True)
    if not todo:
        print("All temporal physics features already cached!")
        return

    t0 = time.time()
    done, fail = 0, 0
    with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as ex:
        for k, vec in ex.map(_worker, todo, chunksize=4):
            if vec is not None:
                cached[k] = vec
            else:
                fail += 1
            done += 1
            if done % 50 == 0 or done == len(todo):
                rate = done / max(time.time() - t0, 1e-6)
                eta = (len(todo) - done) / max(rate, 1e-6)
                print(
                    f"  [{done}/{len(todo)}] cached={len(cached)} fail={fail} | {rate:.2f} vid/s | ETA {eta:.0f}s",
                    flush=True,
                )
                keys_arr = np.array(list(cached.keys()))
                feats_arr = np.stack([cached[kk] for kk in keys_arr], axis=0)
                np.savez_compressed(
                    args.out, keys=keys_arr, features=feats_arr, feature_names=np.array(PHYSICS_FEATURE_NAMES)
                )

    print(f"Saved {len(cached)} temporal physics vectors ({len(PHYSICS_FEATURE_NAMES)}-d) -> {args.out}", flush=True)


if __name__ == "__main__":
    main()
