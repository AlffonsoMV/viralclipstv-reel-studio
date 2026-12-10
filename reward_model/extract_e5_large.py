#!/usr/bin/env python3
"""
Extract SOTA Multilingual Script Embeddings (intfloat/multilingual-e5-large, 1024-d)
for Hook, Full Script, AND Title-free pure spoken script (3 x 1024 = 3072-d).
Length-sorted batching for fast CPU extraction (~2-3 min for 1,251 scripts).
"""

import argparse
import json
import time
from pathlib import Path
from typing import Dict, List

import numpy as np
import torch
from sentence_transformers import SentenceTransformer

MODEL_ID = "intfloat/multilingual-e5-large"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--metadata", type=Path, default=Path(__file__).resolve().parent / "data" / "metadata.jsonl")
    parser.add_argument("--transcripts", type=Path, default=Path(__file__).resolve().parent / "artifacts" / "transcripts.jsonl")
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "artifacts" / "e5_large_embeddings.npz")
    parser.add_argument("--batch-size", type=int, default=16)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)

    records = [json.loads(l) for l in open(args.metadata, encoding="utf-8") if l.strip()]
    tr_map: Dict[str, dict] = {}
    if args.transcripts.exists():
        for l in open(args.transcripts, encoding="utf-8"):
            if l.strip():
                d = json.loads(l)
                tr_map[d["key"]] = d

    cached: Dict[str, np.ndarray] = {}
    if args.out.exists():
        npz = np.load(args.out, allow_pickle=True)
        for k, v in zip(npz["keys"], npz["embeddings"]):
            cached[str(k)] = v

    skip_chs = {"brightside.official", "3dvisionhub1"}
    todo = []
    for r in records:
        if r["channel"] in skip_chs:
            continue
        key = f"{r['channel']}/{r['id']}"
        if key in cached:
            continue
        t = tr_map.get(key, {})
        hook_spoken = (t.get("hook_text") or "").strip()
        full_spoken = (t.get("full_text") or "").strip()
        title = (r.get("title") or "").strip()

        h_in = hook_spoken if len(hook_spoken) >= 5 else (full_spoken[:120] if full_spoken else title or "video")
        f_in = f"{title}. {full_spoken}".strip() if full_spoken else (title or "video")
        pure_spoken = full_spoken if len(full_spoken) >= 5 else (title or "video")
        todo.append((key, h_in, f_in, pure_spoken))

    todo.sort(key=lambda x: len(x[2]))
    print(f"E5-Large ({MODEL_ID}): total={len(records)} | cached={len(cached)} | remaining={len(todo)}", flush=True)
    if not todo:
        print("All E5-Large embeddings cached!")
        return

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = SentenceTransformer(MODEL_ID, device=device)

    t0 = time.time()
    done = 0
    bs = args.batch_size
    for i in range(0, len(todo), bs):
        batch = todo[i : i + bs]
        keys_b = [x[0] for x in batch]
        h_texts = [f"query: {x[1]}" for x in batch]
        f_texts = [f"passage: {x[2]}" for x in batch]
        s_texts = [f"passage: {x[3]}" for x in batch]

        embs = model.encode(
            h_texts + f_texts + s_texts,
            batch_size=bs,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        n = len(batch)
        eh, ef, es = embs[:n], embs[n : 2 * n], embs[2 * n :]
        for j, k in enumerate(keys_b):
            cached[k] = np.concatenate([eh[j], ef[j], es[j]], axis=0).astype(np.float32)
        done += n

        if done % 128 == 0 or done == len(todo):
            rate = done / max(time.time() - t0, 1e-6)
            eta = (len(todo) - done) / max(rate, 1e-6)
            print(f"  [{done}/{len(todo)}] cached={len(cached)} | {rate:.2f} vid/s | ETA {eta:.0f}s", flush=True)
            keys_arr = np.array(list(cached.keys()))
            mat = np.stack([cached[kk] for kk in keys_arr], axis=0)
            np.savez_compressed(args.out, keys=keys_arr, embeddings=mat, model_id=MODEL_ID)

    print(f"Saved {len(cached)} E5-Large embeddings (3072-d) -> {args.out}", flush=True)


if __name__ == "__main__":
    main()
