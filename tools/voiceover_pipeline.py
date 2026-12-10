#!/usr/bin/env python3
"""
Reusable Neural Spanish Voiceover + Auto-Synced Subtitles + Music Mixing Pipeline
for @viralclipstv Reel Studio (Remotion).

Usage:
  python3 tools/voiceover_pipeline.py <script_config.json>

What it produces automatically:
  1. public/videos/<slug>/audio.m4a   — Broadcast-EQ'd Neural Spanish voiceover mixed with
                                        ducked cinematic background music + transition chimes.
  2. src/videos/<slug>/subtitles.ts   — Exact frame-synced SubtitleCue[] (2-4 word viral chunks),
                                        named BEATS frame map (so animations sync to narration!),
                                        and exact DURATION_IN_FRAMES @ 30fps.
"""

import asyncio
import json
import math
import os
import re
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from typing import Any, Dict, List, Tuple

import edge_tts

FPS = 30
SAMPLE_RATE = 44100


def normalize_word(w: str) -> str:
    return re.sub(r"[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ$€%]", "", w).lower()


async def synth_segment_tts(
    text: str, voice: str, rate: str, pitch: str, out_mp3: str
) -> Tuple[float, List[Dict[str, Any]]]:
    """Synthesize a single narration beat via Microsoft Edge Neural TTS and capture WordBoundary timings."""
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words: List[Dict[str, Any]] = []
    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_s = chunk["offset"] / 10_000_000.0
                dur_s = chunk["duration"] / 10_000_000.0
                words.append(
                    {
                        "text": chunk["text"],
                        "start": start_s,
                        "end": start_s + dur_s,
                    }
                )

    # Probe exact decoded audio duration via ffprobe
    probe = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            out_mp3,
        ],
        text=True,
    ).strip()
    duration_s = float(probe)
    return duration_s, words


def generate_music_bed_wav(duration_s: float, mood: str, beat_times: List[float], out_wav: str) -> None:
    """Synthesize a clean, mood-matched cinematic background music bed + subtle beat chimes."""
    num_samples = int(SAMPLE_RATE * duration_s)
    buf_l = [0.0] * num_samples
    buf_r = [0.0] * num_samples

    def nf(midi: int) -> float:
        return 440.0 * (2.0 ** ((midi - 69) / 12.0))

    if mood == "industrial":
        # Clever mystery / tension -> triumphant brass-like resolution
        prog = [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [60, 64, 67, 72]]
        bpm = 112.0
    elif mood == "space":
        # Cosmic ethereal synth pad + quirky marimba plucks
        prog = [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [50, 57, 62, 69]]
        bpm = 104.0
    else:
        # Upbeat playful storytelling bounce
        prog = [[60, 64, 67, 72], [65, 69, 72, 77], [67, 71, 74, 79], [60, 64, 67, 76]]
        bpm = 120.0

    bar_s = 240.0 / bpm / 2.0  # 2 beats per chord change for energetic pacing
    num_bars = int(math.ceil(duration_s / bar_s))

    for b in range(num_bars):
        t0 = b * bar_s
        t1 = min(duration_s, (b + 1) * bar_s)
        s0 = int(t0 * SAMPLE_RATE)
        s1 = min(num_samples, int(t1 * SAMPLE_RATE))
        chord = prog[b % len(prog)]
        dur = max(0.05, t1 - t0)

        # Warm ambient pad
        for idx, midi in enumerate(chord):
            f = nf(midi)
            pan = 0.5 + (idx - 1.5) * 0.14
            gl = math.cos(pan * math.pi * 0.5)
            gr = math.sin(pan * math.pi * 0.5)
            for s in range(s0, s1):
                t = (s - s0) / SAMPLE_RATE
                env = min(1.0, t / 0.08) * math.exp(-t * 0.7) * min(1.0, (dur - t) / 0.08)
                v = (math.sin(2 * math.pi * f * t) + 0.25 * math.sin(4 * math.pi * f * t)) * 0.045 * env
                buf_l[s] += v * gl
                buf_r[s] += v * gr

        # Rhythmic pizzicato pulse on beat & off-beat
        for sub in (0.0, 0.5):
            pt0 = t0 + sub * bar_s
            if pt0 >= duration_s:
                continue
            ps0 = int(pt0 * SAMPLE_RATE)
            ps1 = min(num_samples, int((pt0 + 0.28) * SAMPLE_RATE))
            pf = nf(chord[0] + (12 if sub > 0 else 0))
            for s in range(ps0, ps1):
                t = (s - ps0) / SAMPLE_RATE
                env = min(1.0, t / 0.006) * math.exp(-t * 11.0)
                v = (math.sin(2 * math.pi * pf * t) + 0.35 * math.sin(4 * math.pi * pf * t)) * 0.06 * env
                buf_l[s] += v * 0.72
                buf_r[s] += v * 0.68

    # Subtle sparkle chime on each story beat transition
    for bt in beat_times[1:]:
        s0 = int(bt * SAMPLE_RATE)
        s1 = min(num_samples, int((bt + 0.32) * SAMPLE_RATE))
        f = nf(84 if mood != "space" else 86)
        for s in range(s0, s1):
            t = (s - s0) / SAMPLE_RATE
            env = min(1.0, t / 0.005) * math.exp(-t * 12.0)
            v = math.sin(2 * math.pi * f * t) * 0.055 * env
            buf_l[s] += v
            buf_r[s] += v

    # Smooth fade-out on last 0.6s
    fade_samples = int(0.6 * SAMPLE_RATE)
    for i in range(max(0, num_samples - fade_samples), num_samples):
        k = (num_samples - i) / max(1, fade_samples)
        buf_l[i] *= k
        buf_r[i] *= k

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        raw = bytearray()
        for i in range(num_samples):
            lv = max(-0.95, min(0.95, buf_l[i]))
            rv = max(-0.95, min(0.95, buf_r[i]))
            raw.extend(struct.pack("<hh", int(lv * 32767), int(rv * 32767)))
        wf.writeframes(bytes(raw))


def build_subtitle_cues(
    all_words: List[Dict[str, Any]], max_words_per_cue: int = 4
) -> List[Dict[str, Any]]:
    """Group word-level timestamps into snappy 2-4 word viral subtitle cues."""
    cues: List[Dict[str, Any]] = []
    i = 0
    n = len(all_words)
    while i < n:
        chunk = [all_words[i]]
        i += 1
        while i < n and len(chunk) < max_words_per_cue:
            # Break on beat change or strong punctuation
            if all_words[i]["beat"] != chunk[-1]["beat"]:
                break
            if chunk[-1]["text"].endswith((".", "!", "?", ":")):
                break
            # Keep total character length readable on 720px mobile width
            curr_len = sum(len(w["text"]) + 1 for w in chunk) + len(all_words[i]["text"])
            if curr_len > 28 and len(chunk) >= 2:
                break
            chunk.append(all_words[i])
            i += 1

        start_f = max(0, int(round(chunk[0]["start"] * FPS)))
        end_f = max(start_f + 4, int(round(chunk[-1]["end"] * FPS)) + 2)
        cues.append(
            {
                "startFrame": start_f,
                "endFrame": end_f,
                "words": [
                    (
                        {"text": w["text"], "highlight": True}
                        if w["highlight"]
                        else {"text": w["text"]}
                    )
                    for w in chunk
                ],
            }
        )

    # Prevent frame overlap between consecutive cues
    for idx in range(len(cues) - 1):
        if cues[idx]["endFrame"] >= cues[idx + 1]["startFrame"]:
            cues[idx]["endFrame"] = max(cues[idx]["startFrame"] + 2, cues[idx + 1]["startFrame"] - 1)
    return cues


def write_subtitles_ts(
    out_ts: Path,
    const_prefix: str,
    title: str,
    cues: List[Dict[str, Any]],
    beats: Dict[str, Dict[str, int]],
    total_frames: int,
) -> None:
    out_ts.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "import { SubtitleCue } from '../../engine';",
        "",
        f"/**",
        f" * Auto-synced Neural Spanish Voiceover subtitles & beat timings for \"{title}\" (@viralclipstv)",
        f" * Generated by tools/voiceover_pipeline.py — {total_frames} frames ({total_frames / FPS:.2f}s @ {FPS}fps)",
        f" */",
        f"export const {const_prefix}_DURATION = {total_frames};",
        "",
        f"export const {const_prefix}_BEATS = {json.dumps(beats, indent=2, ensure_ascii=False)} as const;",
        "",
        f"export const {const_prefix}_SUBTITLES: SubtitleCue[] = {json.dumps(cues, indent=2, ensure_ascii=False)};",
        "",
    ]
    out_ts.write_text("\n".join(lines), encoding="utf-8")


async def run_pipeline(config_path: str) -> None:
    cfg = json.loads(Path(config_path).read_text(encoding="utf-8"))
    slug: str = cfg["slug"]
    title: str = cfg["title"]
    const_prefix: str = cfg["constPrefix"]
    voice: str = cfg.get("voice", "es-ES-AlvaroNeural")
    rate: str = cfg.get("rate", "+10%")
    pitch: str = cfg.get("pitch", "+2Hz")
    music_mood: str = cfg.get("musicMood", "upbeat")
    segments: List[Dict[str, Any]] = cfg["segments"]

    out_audio = Path(f"public/videos/{slug}/audio.m4a")
    out_audio.parent.mkdir(parents=True, exist_ok=True)
    out_ts = Path(f"src/videos/{slug}/subtitles.ts")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        concat_entries: List[str] = []
        all_words: List[Dict[str, Any]] = []
        beats: Dict[str, Dict[str, int]] = {}
        beat_times: List[float] = []

        # Leading 0.15s breath so frame 0 isn't clipped
        lead_wav = tmp / "lead.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo", "-t", "0.15", str(lead_wav)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        concat_entries.append(f"file '{lead_wav}'")
        cursor_s = 0.15

        for idx, seg in enumerate(segments):
            beat_id = seg["id"]
            text = seg["text"]
            highlights = {normalize_word(h) for h in seg.get("highlights", [])}
            pause_ms = int(seg.get("pauseAfterMs", 260))

            seg_mp3 = tmp / f"seg_{idx:02d}.mp3"
            seg_wav = tmp / f"seg_{idx:02d}.wav"
            dur_s, seg_words = await synth_segment_tts(text, voice, rate, pitch, str(seg_mp3))

            # Convert segment MP3 to uniform 44.1kHz stereo WAV
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(seg_mp3), "-ar", str(SAMPLE_RATE), "-ac", "2", str(seg_wav)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            concat_entries.append(f"file '{seg_wav}'")

            beat_start_s = cursor_s
            beat_times.append(beat_start_s)
            for w in seg_words:
                all_words.append(
                    {
                        "text": w["text"],
                        "start": cursor_s + w["start"],
                        "end": cursor_s + w["end"],
                        "highlight": normalize_word(w["text"]) in highlights,
                        "beat": beat_id,
                    }
                )
            cursor_s += dur_s

            if pause_ms > 0:
                pause_wav = tmp / f"pause_{idx:02d}.wav"
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-f",
                        "lavfi",
                        "-i",
                        f"anullsrc=r={SAMPLE_RATE}:cl=stereo",
                        "-t",
                        f"{pause_ms / 1000.0:.3f}",
                        str(pause_wav),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                concat_entries.append(f"file '{pause_wav}'")
                cursor_s += pause_ms / 1000.0

            beats[beat_id] = {
                "startFrame": int(round(beat_start_s * FPS)),
                "endFrame": int(round(cursor_s * FPS)),
            }

        # Tail pad (0.6s) for clean viral ending
        tail_wav = tmp / "tail.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo", "-t", "0.60", str(tail_wav)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        concat_entries.append(f"file '{tail_wav}'")
        cursor_s += 0.60

        concat_txt = tmp / "concat.txt"
        concat_txt.write_text("\n".join(concat_entries) + "\n", encoding="utf-8")

        voice_full = tmp / "voice_full.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c:a", "pcm_s16le", str(voice_full)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        # Synthesize matching background music bed
        music_wav = tmp / "music.wav"
        generate_music_bed_wav(cursor_s, music_mood, beat_times, str(music_wav))

        # Mix: crisp broadcast voice EQ/compression + subtle ducked music bed -> AAC .m4a
        filter_complex = (
            "[0:a]highpass=f=85,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-16dB:ratio=3:attack=5:release=60,volume=1.35[v];"
            "[1:a]volume=0.42[m];"
            "[v][m]amix=inputs=2:duration=first:dropout_transition=1,alimiter=limit=0.94[out]"
        )
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(voice_full),
                "-i",
                str(music_wav),
                "-filter_complex",
                filter_complex,
                "-map",
                "[out]",
                "-c:a",
                "aac",
                "-b:a",
                "160k",
                str(out_audio),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    total_frames = int(math.ceil(cursor_s * FPS))
    cues = build_subtitle_cues(all_words, max_words_per_cue=4)
    write_subtitles_ts(out_ts, const_prefix, title, cues, beats, total_frames)

    print(f"✓ Generated voiceover+music: {out_audio} ({cursor_s:.2f}s / {total_frames} frames)")
    print(f"✓ Generated synced subtitles: {out_ts} ({len(cues)} cues, {len(beats)} beats)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 tools/voiceover_pipeline.py <script_config.json>")
        sys.exit(1)
    asyncio.run(run_pipeline(sys.argv[1]))
