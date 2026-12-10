#!/usr/bin/env python3
"""
Reusable procedural cinematic soundtrack generator for @viralclipstv Reels.
Generates a warm, expressive 30-second acoustic/piano + suspense + comedic reveal
stereo soundtrack and encodes it to AAC (.m4a) via ffmpeg.
"""
import math
import os
import struct
import subprocess
import sys
import wave

SAMPLE_RATE = 44100
DURATION = 30.0
NUM_SAMPLES = int(SAMPLE_RATE * DURATION)


def note_freq(midi: int) -> float:
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def synth_einstein_soundtrack(out_m4a: str) -> None:
    os.makedirs(os.path.dirname(out_m4a), exist_ok=True)
    wav_path = out_m4a.replace(".m4a", ".wav")

    # Cheerful scholarly waltz/pizzicato progression -> suspense hold (13.5-21s) -> triumphant comedic finale (21.5-30s)
    chords = [
        # Act 1: Playful scholarly bounce (0s - 7.3s)
        (0.0, 2.0, [60, 64, 67, 72]),
        (2.0, 4.0, [62, 65, 69, 74]),
        (4.0, 6.0, [59, 62, 67, 71]),
        (6.0, 7.5, [60, 64, 67, 72]),
        # Act 2: Outfit swap & confident lecture (7.5s - 13.5s)
        (7.5, 9.5, [65, 69, 72, 77]),
        (9.5, 11.5, [67, 71, 74, 79]),
        (11.5, 13.5, [64, 67, 72, 76]),
        # Act 3: Impossible question suspense! (13.5s - 21.0s)
        (13.5, 17.2, [57, 60, 63, 69]),  # A dim7 tension
        (17.2, 21.0, [56, 59, 62, 68]),  # G# dim7 rising tension
        # Act 4: Witty twist & applause finale! (21.0s - 30.0s)
        (21.0, 23.0, [60, 64, 67, 72]),
        (23.0, 25.0, [65, 69, 72, 77]),
        (25.0, 27.0, [67, 71, 74, 79]),
        (27.0, 30.0, [60, 64, 67, 72, 76]),
    ]

    melody = [
        (0.2, 0.35, 76), (0.6, 0.35, 79), (1.0, 0.45, 84), (1.6, 0.35, 79),
        (2.2, 0.35, 77), (2.6, 0.35, 81), (3.0, 0.45, 86), (3.6, 0.35, 81),
        (4.2, 0.35, 79), (4.6, 0.35, 83), (5.0, 0.45, 79), (5.5, 0.35, 74),
        (6.1, 0.65, 72),
        # Swap chime
        (7.5, 0.25, 72), (7.8, 0.25, 76), (8.1, 0.25, 79), (8.4, 0.55, 84),
        (9.6, 0.35, 83), (10.1, 0.35, 86), (10.6, 0.35, 83), (11.1, 0.35, 79),
        (11.7, 0.8, 84),
        # Suspense pizzicato heartbeat
        (13.6, 0.25, 69), (14.4, 0.25, 69), (15.2, 0.25, 72), (16.0, 0.25, 69),
        (17.4, 0.22, 68), (18.1, 0.22, 68), (18.8, 0.22, 71), (19.5, 0.22, 74), (20.2, 0.35, 75),
        # Comedic punchline fanfare!
        (21.2, 0.25, 76), (21.6, 0.25, 79), (22.0, 0.45, 84),
        (24.7, 0.22, 79), (25.0, 0.22, 83), (25.3, 0.22, 86), (25.6, 0.65, 91),
        (27.2, 0.3, 84), (27.6, 0.3, 88), (28.0, 1.4, 96),
    ]

    buf_l = [0.0] * NUM_SAMPLES
    buf_r = [0.0] * NUM_SAMPLES

    # Warm felt-piano / pad chords
    for t0, t1, notes in chords:
        s0 = int(t0 * SAMPLE_RATE)
        s1 = min(NUM_SAMPLES, int(t1 * SAMPLE_RATE))
        dur = max(0.05, t1 - t0)
        for idx, midi in enumerate(notes):
            f = note_freq(midi)
            pan = 0.5 + (idx - 1.5) * 0.14
            gl = math.cos(pan * math.pi * 0.5)
            gr = math.sin(pan * math.pi * 0.5)
            for s in range(s0, s1):
                t = (s - s0) / SAMPLE_RATE
                env = min(1.0, t / 0.06) * math.exp(-t * 1.15) * min(1.0, (dur - t) / 0.08)
                v = (math.sin(2 * math.pi * f * t) + 0.32 * math.sin(4 * math.pi * f * t)) * 0.075 * env
                buf_l[s] += v * gl
                buf_r[s] += v * gr

    # Plucky marimba / pizzicato lead melody
    for t0, dur, midi in melody:
        s0 = int(t0 * SAMPLE_RATE)
        s1 = min(NUM_SAMPLES, int((t0 + dur + 0.35) * SAMPLE_RATE))
        f = note_freq(midi)
        for s in range(s0, s1):
            t = (s - s0) / SAMPLE_RATE
            env = min(1.0, t / 0.008) * math.exp(-t * 6.2)
            v = (
                math.sin(2 * math.pi * f * t)
                + 0.45 * math.sin(4 * math.pi * f * t) * math.exp(-t * 10.0)
                + 0.18 * math.sin(6 * math.pi * f * t) * math.exp(-t * 14.0)
            ) * 0.16 * env
            buf_l[s] += v * 0.72
            buf_r[s] += v * 0.68

    # Gentle applause shimmer on the punchline (27.5s - 29.8s)
    seed = 42
    for s in range(int(27.5 * SAMPLE_RATE), int(29.8 * SAMPLE_RATE)):
        t = (s - int(27.5 * SAMPLE_RATE)) / SAMPLE_RATE
        env = min(1.0, t / 0.25) * max(0.0, 1.0 - max(0.0, (t - 1.6) / 0.7))
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        noise = ((seed / 0x7FFFFFFF) * 2.0 - 1.0) * 0.035 * env
        buf_l[s] += noise
        buf_r[s] += noise * 0.9

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        raw = bytearray()
        for i in range(NUM_SAMPLES):
            l_val = max(-0.95, min(0.95, buf_l[i]))
            r_val = max(-0.95, min(0.95, buf_r[i]))
            raw.extend(struct.pack("<hh", int(l_val * 32767), int(r_val * 32767)))
        wf.writeframes(bytes(raw))

    subprocess.run(
        ["ffmpeg", "-y", "-i", wav_path, "-c:a", "aac", "-b:a", "128k", out_m4a],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(wav_path)
    print(f"Generated {out_m4a}")


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "public/videos/el-truco-de-einstein/audio.m4a"
    synth_einstein_soundtrack(out)
