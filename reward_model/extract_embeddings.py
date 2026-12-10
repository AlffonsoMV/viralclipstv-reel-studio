#!/usr/bin/env python3
"""
Extract spatio-temporal video embeddings using microsoft/xclip-base-patch32.

For each video:
  1. Hook spatio-temporal embedding (512-d): 8 frames uniformly sampled from first 3.5s
  2. Full-video spatio-temporal embedding (512-d): 8 frames uniformly sampled across full video
  3. Structural / motion pacing features (6-d): log duration, hook motion mean/std,
     full motion mean/std, visual contrast/brightness std.

Uses fast keyframe seek decoding + batched X-CLIP forward pass (~2.5s/video on CPU).
Total feature vector: 1030 dimensions per video.
"""

import argparse
import json
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import av
import numpy as np
import torch
from PIL import Image
from transformers import XCLIPModel, XCLIPProcessor

MODEL_NAME = "microsoft/xclip-base-patch32"
NUM_FRAMES = 8


def _grab_frame_at(container, stream, t_sec: float) -> Optional[np.ndarray]:
    """Seek near t_sec and decode the next frame, resized to 224x224 uint8 RGB."""
    try:
        target_pts = int(max(0.0, t_sec) / float(stream.time_base))
        container.seek(target_pts, stream=stream, backward=True, any_frame=False)
        for frame in container.decode(video=0):
            img = frame.to_ndarray(format="rgb24")
            pil_small = Image.fromarray(img).resize((224, 224), Image.BILINEAR)
            return np.asarray(pil_small, dtype=np.uint8)
    except Exception:
        return None
    return None


def decode_video_clips(
    video_path: str, num_frames: int = NUM_FRAMES, hook_seconds: float = 3.5
) -> Optional[Tuple[List[Image.Image], List[Image.Image], np.ndarray]]:
    """Decode a video into (hook_frames, full_frames, motion_features) using fast seek."""
    try:
        container = av.open(video_path)
    except Exception:
        return None

    try:
        stream = container.streams.video[0]
        stream.thread_type = "AUTO"
        if stream.duration and stream.time_base:
            duration = float(stream.duration * stream.time_base)
        elif container.duration:
            duration = float(container.duration / av.time_base)
        else:
            duration = 30.0

        duration = max(duration, 1.0)
        hook_end = min(hook_seconds, max(0.5, duration - 0.1))
        full_end = max(0.5, duration - 0.1)

        # 1. Decode hook (0..hook_end) sequentially so long-GOP x264 videos (e.g. Remotion)
        #    never repeat the t=0 keyframe. (~100 frames = ~0.2s on CPU.)
        fps = float(stream.average_rate) if stream.average_rate else 30.0
        hook_ts = np.linspace(0.0, hook_end, num_frames)
        hook_frames_raw: List[Tuple[float, np.ndarray]] = []
        frame_idx = 0
        # Grab ~8 fps during hook window so we have exact frames near every target timestamp
        step = max(1, int(round(fps / 8.0)))
        for frame in container.decode(video=0):
            t_sec = (
                float(frame.pts * stream.time_base)
                if (frame.pts is not None and stream.time_base)
                else frame_idx / max(fps, 1.0)
            )
            if frame_idx % step == 0 or frame_idx == 0:
                img = frame.to_ndarray(format="rgb24")
                pil_small = Image.fromarray(img).resize((224, 224), Image.BILINEAR)
                hook_frames_raw.append((t_sec, np.asarray(pil_small, dtype=np.uint8)))
            frame_idx += 1
            if t_sec > hook_end + 0.15:
                break

        if len(hook_frames_raw) >= 2:
            raw_ts = np.array([t for t, _ in hook_frames_raw])
            hook_arrs = [
                hook_frames_raw[int(np.argmin(np.abs(raw_ts - float(t))))][1]
                for t in hook_ts
            ]
        else:
            hook_arrs = [_grab_frame_at(container, stream, float(t)) for t in hook_ts]

        # 2. Sample full video uniformly with fast keyframe seek (timestamps are spaced far apart)
        full_ts = np.linspace(0.0, full_end, num_frames)
        full_arrs = [_grab_frame_at(container, stream, float(t)) for t in full_ts]
        container.close()
    except Exception:
        try:
            container.close()
        except Exception:
            pass
        return None

    # Fill any missing frames from valid neighbors
    valid_hook = [a for a in hook_arrs if a is not None]
    valid_full = [a for a in full_arrs if a is not None]
    if len(valid_hook) < 2 or len(valid_full) < 2:
        return None

    def pad_to_n(arrs: List[np.ndarray], n: int) -> List[np.ndarray]:
        if len(arrs) == n:
            return arrs
        idxs = np.linspace(0, len(arrs) - 1, n).round().astype(int)
        return [arrs[i] for i in idxs]

    hook_arrs = pad_to_n(valid_hook, num_frames)
    full_arrs = pad_to_n(valid_full, num_frames)

    def clip_motion_stats(arrs: List[np.ndarray]) -> Tuple[float, float]:
        diffs = [
            float(np.abs(a.astype(np.float32) - b.astype(np.float32)).mean() / 255.0)
            for a, b in zip(arrs[:-1], arrs[1:])
        ]
        if not diffs:
            return 0.0, 0.0
        return float(np.mean(diffs)), float(np.std(diffs))

    hook_m_mean, hook_m_std = clip_motion_stats(hook_arrs)
    full_m_mean, full_m_std = clip_motion_stats(full_arrs)
    contrast_std = float(np.mean([a.astype(np.float32).std() / 255.0 for a in full_arrs]))

    motion_feats = np.array(
        [
            np.log1p(max(duration, 0.0)),
            hook_m_mean,
            hook_m_std,
            full_m_mean,
            full_m_std,
            contrast_std,
        ],
        dtype=np.float32,
    )

    hook_pils = [Image.fromarray(a) for a in hook_arrs]
    full_pils = [Image.fromarray(a) for a in full_arrs]
    return hook_pils, full_pils, motion_feats


@torch.no_grad()
def extract_single_video_features(
    video_path: str,
    model: XCLIPModel,
    processor: XCLIPProcessor,
    device: torch.device,
) -> Optional[np.ndarray]:
    """Extract full 1030-dim spatio-temporal + motion feature vector for one video."""
    decoded = decode_video_clips(video_path)
    if decoded is None:
        return None
    hook_pils, full_pils, motion_feats = decoded
    inputs = processor(videos=[hook_pils, full_pils], return_tensors="pt")
    pixel_values = inputs["pixel_values"].to(device)
    feats = model.get_video_features(pixel_values=pixel_values)
    if not isinstance(feats, torch.Tensor):
        feats = feats.pooler_output if hasattr(feats, "pooler_output") else feats[0]
    feats = torch.nn.functional.normalize(feats, p=2, dim=-1).cpu().numpy().astype(np.float32)
    return np.concatenate([feats[0], feats[1], motion_feats], axis=0)


def main():
    parser = argparse.ArgumentParser(description="Extract X-CLIP spatio-temporal video embeddings.")
    parser.add_argument(
        "--metadata",
        type=Path,
        default=Path(__file__).resolve().parent / "data" / "metadata.jsonl",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parent / "artifacts" / "embeddings.npz",
    )
    parser.add_argument("--model", type=str, default=MODEL_NAME)
    args = parser.parse_args()

    args.out.parent.mkdir(parents=True, exist_ok=True)

    # Load metadata
    records: List[Dict] = []
    with open(args.metadata, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                records.append(json.loads(line))
    print(f"Loaded {len(records)} video records from {args.metadata}", flush=True)

    # Load existing cache if present (resumable)
    cached: Dict[str, np.ndarray] = {}
    if args.out.exists():
        npz = np.load(args.out, allow_pickle=True)
        for k, v in zip(npz["keys"], npz["embeddings"]):
            cached[str(k)] = v
        print(f"Loaded {len(cached)} cached embeddings from {args.out}", flush=True)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Loading spatio-temporal model {args.model} on {device}...", flush=True)
    processor = XCLIPProcessor.from_pretrained(args.model)
    model = XCLIPModel.from_pretrained(args.model).to(device).eval()

    t0 = time.time()
    processed = 0
    failed = 0
    for idx, rec in enumerate(records, 1):
        key = f"{rec['channel']}/{rec['id']}"
        if key in cached:
            continue

        vpath = rec.get("video_path", "")
        if not vpath or not Path(vpath).exists():
            failed += 1
            continue

        vec = extract_single_video_features(vpath, model, processor, device)
        if vec is None:
            failed += 1
            continue

        cached[key] = vec
        processed += 1

        if processed % 15 == 0 or idx == len(records):
            elapsed = time.time() - t0
            rate = processed / max(elapsed, 1e-6)
            remaining = len(records) - idx
            eta = remaining / max(rate, 1e-6)
            print(
                f"  [{idx}/{len(records)}] extracted={len(cached)} (new={processed}, fail={failed}) "
                f"| {rate:.2f} vid/s | ETA {eta:.0f}s",
                flush=True,
            )
            keys_arr = np.array(list(cached.keys()))
            embs_arr = np.stack([cached[k] for k in keys_arr], axis=0)
            np.savez_compressed(
                args.out, keys=keys_arr, embeddings=embs_arr, model_name=args.model
            )

    keys_arr = np.array(list(cached.keys()))
    embs_arr = np.stack([cached[k] for k in keys_arr], axis=0)
    np.savez_compressed(
        args.out, keys=keys_arr, embeddings=embs_arr, model_name=args.model
    )
    print(
        f"\nSaved {len(keys_arr)} embeddings of shape {embs_arr.shape} to {args.out}",
        flush=True,
    )


if __name__ == "__main__":
    main()
