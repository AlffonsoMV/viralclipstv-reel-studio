#!/usr/bin/env python3
"""
Multi-channel short-form video scraper & downloader (TikTok via yt-dlp).

Downloads ALL videos from @unminutodeporques plus videos from similar
Spanish science/curiosity/history/explainer channels, along with full
engagement metadata (view_count, like_count, comment_count, timestamp, etc.).
"""

import argparse
import concurrent.futures
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from typing import Dict, List, Optional

DEFAULT_CHANNELS: List[Dict] = [
    # Target anchor channel — download ALL videos (limit=0 means unlimited)
    {"handle": "unminutodeporques", "limit": 0},
    # Spanish pure faceless / animated / narrated explainer channels
    {"handle": "quepasaria.si", "limit": 75},
    {"handle": "academiaplay", "limit": 75},
    {"handle": "peroesoesotrahistoria", "limit": 75},
    {"handle": "xpresstv", "limit": 75},
    {"handle": "misteriosmundo.oficial", "limit": 75},
    {"handle": "elcubildepeter", "limit": 75},
    {"handle": "historiaen1minuto", "limit": 75},
    # Global pure 2D/3D animated / stickman / AI curiosity & science explainers
    {"handle": "kurz_gesagt", "limit": 75},
    {"handle": "theinfographicsshow", "limit": 75},
    {"handle": "minuteearth", "limit": 75},
    {"handle": "asapscience", "limit": 75},
    {"handle": "brightside.official", "limit": 75},
    {"handle": "factflow006", "limit": 75},
    {"handle": "thinking.about.whatif", "limit": 75},
    {"handle": "funnyanimation0612", "limit": 75},
    {"handle": "3dvisionhub1", "limit": 75},
    {"handle": "vertexview3", "limit": 75},
]


def fetch_channel_metadata(handle: str, limit: int = 0) -> List[Dict]:
    """Fetch video metadata for a TikTok channel using yt-dlp flat-playlist."""
    url = f"https://www.tiktok.com/@{handle}"
    cmd = ["yt-dlp", "--flat-playlist", "--dump-json", "--no-warnings"]
    if limit and limit > 0:
        cmd += ["--playlist-end", str(limit)]
    cmd.append(url)

    try:
        proc = subprocess.run(
            cmd, capture_output=True, text=True, timeout=120, check=False
        )
    except subprocess.TimeoutExpired:
        print(f"  [WARN] Timeout fetching metadata for @{handle}", flush=True)
        return []

    records = []
    for line in proc.stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            d = json.loads(line)
        except json.JSONDecodeError:
            continue

        vid_id = str(d.get("id", "")).strip()
        view_count = d.get("view_count")
        timestamp = d.get("timestamp")
        duration = d.get("duration") or 0
        webpage_url = d.get("webpage_url") or d.get("url") or f"https://www.tiktok.com/@{handle}/video/{vid_id}"

        if not vid_id or view_count is None or timestamp is None:
            continue
        if duration <= 2 or duration > 300:
            # Skip static photo slideshows (duration=0) or very long videos (>5m)
            continue

        records.append(
            {
                "id": vid_id,
                "channel": handle,
                "channel_name": d.get("channel") or handle,
                "title": d.get("title") or "",
                "description": d.get("description") or "",
                "view_count": int(view_count),
                "like_count": int(d.get("like_count") or 0),
                "comment_count": int(d.get("comment_count") or 0),
                "repost_count": int(d.get("repost_count") or 0),
                "save_count": int(d.get("save_count") or 0),
                "duration": float(duration),
                "timestamp": int(timestamp),
                "upload_date": d.get("upload_date") or "",
                "url": webpage_url,
            }
        )
    return records


def download_one_video(record: Dict, videos_dir: Path) -> Optional[Dict]:
    """Download a single video as MP4 (preferring smaller height for fast embedding)."""
    channel_dir = videos_dir / record["channel"]
    channel_dir.mkdir(parents=True, exist_ok=True)
    out_path = channel_dir / f"{record['id']}.mp4"

    if out_path.exists() and out_path.stat().st_size > 10_000:
        record["video_path"] = str(out_path)
        return record

    tmp_tpl = str(channel_dir / f"{record['id']}.%(ext)s")
    cmd = [
        "yt-dlp",
        "--no-warnings",
        "--quiet",
        "--no-playlist",
        "-f",
        "worst[ext=mp4][height>=240]/best[height<=720][ext=mp4]/best[ext=mp4]/best",
        "--merge-output-format",
        "mp4",
        "-o",
        tmp_tpl,
        record["url"],
    ]

    try:
        subprocess.run(cmd, capture_output=True, text=True, timeout=60, check=False)
    except subprocess.TimeoutExpired:
        return None

    # Locate downloaded file
    if out_path.exists() and out_path.stat().st_size > 10_000:
        record["video_path"] = str(out_path)
        return record

    # Fallback if yt-dlp saved under another extension
    matches = list(channel_dir.glob(f"{record['id']}.*"))
    for m in matches:
        if m.suffix in (".mp4", ".webm", ".mkv", ".mov") and m.stat().st_size > 10_000:
            record["video_path"] = str(m)
            return record

    return None


def main():
    parser = argparse.ArgumentParser(description="Scrape & download TikTok videos for reward model.")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path(__file__).resolve().parent / "data",
        help="Output data directory",
    )
    parser.add_argument("--workers", type=int, default=6, help="Parallel download workers")
    parser.add_argument(
        "--per-channel",
        type=int,
        default=None,
        help="Override max videos per non-target channel",
    )
    args = parser.parse_args()

    out_dir: Path = args.out_dir
    videos_dir = out_dir / "videos"
    videos_dir.mkdir(parents=True, exist_ok=True)
    meta_path = out_dir / "metadata.jsonl"

    channels = DEFAULT_CHANNELS
    if args.per_channel is not None:
        channels = [
            {
                "handle": c["handle"],
                "limit": 0 if c["handle"] == "unminutodeporques" else args.per_channel,
            }
            for c in channels
        ]

    print(f"[1/2] Fetching metadata for {len(channels)} channels...", flush=True)
    all_records: List[Dict] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = {
            ex.submit(fetch_channel_metadata, c["handle"], c["limit"]): c["handle"]
            for c in channels
        }
        for fut in concurrent.futures.as_completed(futs):
            handle = futs[fut]
            recs = fut.result()
            print(f"  @{handle}: {len(recs)} valid videos found", flush=True)
            all_records.extend(recs)

    # Deduplicate by (channel, id)
    seen = set()
    unique_records = []
    for r in all_records:
        key = (r["channel"], r["id"])
        if key not in seen:
            seen.add(key)
            unique_records.append(r)

    print(
        f"\n[2/2] Downloading {len(unique_records)} videos with {args.workers} workers...",
        flush=True,
    )
    t0 = time.time()
    downloaded: List[Dict] = []
    failed = 0

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = [ex.submit(download_one_video, r, videos_dir) for r in unique_records]
        for idx, fut in enumerate(concurrent.futures.as_completed(futs), 1):
            res = fut.result()
            if res is not None:
                downloaded.append(res)
            else:
                failed += 1
            if idx % 25 == 0 or idx == len(unique_records):
                elapsed = time.time() - t0
                print(
                    f"  Progress: {idx}/{len(unique_records)} "
                    f"(ok={len(downloaded)}, fail={failed}, {elapsed:.1f}s)",
                    flush=True,
                )

    # Sort deterministically by channel & chronological timestamp
    downloaded.sort(key=lambda r: (r["channel"], r["timestamp"], r["id"]))

    with open(meta_path, "w", encoding="utf-8") as f:
        for r in downloaded:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    print(f"\nDone! Saved {len(downloaded)} videos & metadata to {meta_path}", flush=True)
    # Summary per channel
    counts: Dict[str, int] = {}
    for r in downloaded:
        counts[r["channel"]] = counts.get(r["channel"], 0) + 1
    for ch, cnt in sorted(counts.items()):
        print(f"  @{ch}: {cnt} videos", flush=True)


if __name__ == "__main__":
    main()
