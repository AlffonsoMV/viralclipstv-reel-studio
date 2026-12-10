#!/usr/bin/env python3
"""
Extract 100% objective Causal LLM Narrative Representations & Shannon Information-Theory
Dynamics using Qwen/Qwen2.5-0.5B (single forward pass per script, zero subjective prompts).

Outputs per video:
  - llm_embs (1792-d):
      * Layer 12 Hook representation (first 18 tokens, L2-norm, 896-d) -> syntactic & hook structure
      * Layer 24 Full-script representation (L2-norm, 896-d) -> deep pragmatic & narrative semantics
  - info_feats (18-d, 100% mathematical / psycholinguistic):
      * surp_open_3, surp_hook_mean, surp_hook_max, surp_hook_std, surp_body_mean, surp_body_std
      * surp_ratio_hook_body, surp_slope
      * ent_hook_mean, ent_hook_max, ent_body_mean, ent_to_surp_ratio
      * log_n_tokens, type_token_ratio, digit_density, question_count, exclam_count, second_person_density
"""

import argparse
import json
import re
import time
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

LLM_MODEL_ID = "Qwen/Qwen2.5-0.5B"

INFO_FEATURE_NAMES: List[str] = [
    "surp_open_3", "surp_hook_mean", "surp_hook_max", "surp_hook_std",
    "surp_body_mean", "surp_body_std", "surp_ratio_hook_body", "surp_slope",
    "ent_hook_mean", "ent_hook_max", "ent_body_mean", "ent_to_surp_ratio",
    "log_n_tokens", "type_token_ratio", "digit_density", "question_count",
    "exclam_count", "second_person_density",
]

SECOND_PERSON_RE = re.compile(
    r"\b(t[uú]|te|tu|tus|ti|contigo|sab[ií]as|imagina|mira|you|your|yourself|imagine|look)\b",
    re.IGNORECASE,
)


def _linguistic_stats(text: str, n_tokens: int) -> List[float]:
    words = re.findall(r"\w+", text.lower())
    n_w = max(len(words), 1)
    ttr = float(len(set(words)) / n_w)
    digits = len(re.findall(r"\d+", text))
    digit_density = float(digits / n_w * 10.0)
    q_cnt = float(min(text.count("?") + text.count("¿"), 6))
    ex_cnt = float(min(text.count("!") + text.count("¡"), 6))
    sp_cnt = len(SECOND_PERSON_RE.findall(text))
    sp_density = float(sp_cnt / n_w * 10.0)
    return [float(np.log1p(n_tokens)), ttr, digit_density, q_cnt, ex_cnt, sp_density]


@torch.no_grad()
def extract_single_llm_infotheory(
    text: str,
    tokenizer: AutoTokenizer,
    model: AutoModelForCausalLM,
    device: torch.device,
    max_length: int = 128,
) -> Tuple[np.ndarray, np.ndarray]:
    """Single-script extraction (used at inference time in score_video.py)."""
    embs, infos = extract_batch_llm_infotheory([text], tokenizer, model, device, max_length=max_length)
    return embs[0], infos[0]


@torch.no_grad()
def extract_batch_llm_infotheory(
    texts: List[str],
    tokenizer: AutoTokenizer,
    model: AutoModelForCausalLM,
    device: torch.device,
    max_length: int = 128,
) -> Tuple[np.ndarray, np.ndarray]:
    """Batched forward pass of Qwen2.5-0.5B returning (embs[B, 1792], info_feats[B, 18])."""
    clean_texts = [t.strip() if (t and t.strip()) else "video" for t in texts]
    enc = tokenizer(
        clean_texts,
        return_tensors="pt",
        padding=True,
        truncation=True,
        max_length=max_length,
    )
    input_ids = enc["input_ids"].to(device)
    attn_mask = enc["attention_mask"].to(device)

    out = model(input_ids=input_ids, attention_mask=attn_mask, output_hidden_states=True)
    logits = out.logits[:, :-1, :]  # (B, L-1, V)
    targets = input_ids[:, 1:]  # (B, L-1)
    valid_next = attn_mask[:, 1:]  # (B, L-1)

    h_mid_all = out.hidden_states[12]  # (B, L, 896)
    h_last_all = out.hidden_states[-1]  # (B, L, 896)

    embs_out = []
    info_out = []
    B = input_ids.size(0)

    for i in range(B):
        seq_len = int(attn_mask[i].sum().item())
        # Hook = first 18 valid tokens (left or right padded safe via mask)
        valid_pos = torch.where(attn_mask[i] == 1)[0]
        hook_pos = valid_pos[: min(18, len(valid_pos))]

        h_mid = h_mid_all[i, hook_pos, :].mean(dim=0)
        h_last = h_last_all[i, valid_pos, :].mean(dim=0)
        h_mid = torch.nn.functional.normalize(h_mid, p=2, dim=-1).cpu().numpy().astype(np.float32)
        h_last = torch.nn.functional.normalize(h_last, p=2, dim=-1).cpu().numpy().astype(np.float32)
        embs_out.append(np.concatenate([h_mid, h_last], axis=0))

        # Exact Shannon Surprisal & Predictive Entropy over valid next tokens
        v_idx = torch.where(valid_next[i] == 1)[0]
        if len(v_idx) >= 3:
            li = logits[i, v_idx, :]  # (T, V)
            ti = targets[i, v_idx]  # (T,)
            log_p = torch.log_softmax(li, dim=-1)
            surp = (-log_p[torch.arange(len(ti), device=device), ti]).cpu().numpy() / np.log(2.0)  # bits
            p = log_p.exp()
            ent = (-(p * log_p).sum(dim=-1)).cpu().numpy() / np.log(2.0)  # bits

            surp = np.clip(surp, 0.0, 25.0)
            ent = np.clip(ent, 0.0, 20.0)

            h_n = min(18, len(surp))
            surp_open_3 = float(np.mean(surp[: min(3, len(surp))]))
            surp_hook = surp[:h_n]
            surp_body = surp[h_n:] if len(surp) > h_n else surp
            ent_hook = ent[:h_n]
            ent_body = ent[h_n:] if len(ent) > h_n else ent

            surp_hook_mean = float(np.mean(surp_hook))
            surp_hook_max = float(np.max(surp_hook))
            surp_hook_std = float(np.std(surp_hook))
            surp_body_mean = float(np.mean(surp_body))
            surp_body_std = float(np.std(surp_body))
            surp_ratio = float(np.clip(surp_hook_mean / (surp_body_mean + 0.1), 0.0, 5.0))
            surp_slope = float(np.polyfit(np.linspace(0, 1, len(surp)), surp, 1)[0])
            ent_hook_mean = float(np.mean(ent_hook))
            ent_hook_max = float(np.max(ent_hook))
            ent_body_mean = float(np.mean(ent_body))
            ent_to_surp = float(np.clip(np.mean(ent) / (np.mean(surp) + 0.1), 0.0, 5.0))
        else:
            (
                surp_open_3, surp_hook_mean, surp_hook_max, surp_hook_std,
                surp_body_mean, surp_body_std, surp_ratio, surp_slope,
                ent_hook_mean, ent_hook_max, ent_body_mean, ent_to_surp,
            ) = (0.0,) * 12

        ling = _linguistic_stats(clean_texts[i], seq_len)
        vec = np.array(
            [
                surp_open_3, surp_hook_mean, surp_hook_max, surp_hook_std,
                surp_body_mean, surp_body_std, surp_ratio, surp_slope,
                ent_hook_mean, ent_hook_max, ent_body_mean, ent_to_surp,
                *ling,
            ],
            dtype=np.float32,
        )
        info_out.append(np.nan_to_num(vec, nan=0.0, posinf=0.0, neginf=0.0))

    return np.stack(embs_out, axis=0), np.stack(info_out, axis=0)


def main():
    parser = argparse.ArgumentParser(description="Extract Qwen2.5-0.5B hidden states & Shannon info-theory.")
    parser.add_argument("--metadata", type=Path, default=Path(__file__).resolve().parent / "data" / "metadata.jsonl")
    parser.add_argument("--transcripts", type=Path, default=Path(__file__).resolve().parent / "artifacts" / "transcripts.jsonl")
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "artifacts" / "llm_infotheory.npz")
    parser.add_argument("--batch-size", type=int, default=8)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)

    records = [json.loads(l) for l in open(args.metadata, encoding="utf-8") if l.strip()]
    tr_map: Dict[str, str] = {}
    if args.transcripts.exists():
        for l in open(args.transcripts, encoding="utf-8"):
            if l.strip():
                d = json.loads(l)
                tr_map[d["key"]] = (d.get("full_text") or "").strip()

    cached_emb: Dict[str, np.ndarray] = {}
    cached_info: Dict[str, np.ndarray] = {}
    if args.out.exists():
        npz = np.load(args.out, allow_pickle=True)
        for k, e, f in zip(npz["keys"], npz["llm_embeddings"], npz["info_features"]):
            cached_emb[str(k)] = e
            cached_info[str(k)] = f

    todo = []
    for r in records:
        key = f"{r['channel']}/{r['id']}"
        if key in cached_emb:
            continue
        spoken = tr_map.get(key, "")
        # Use spoken script (fallback to title ONLY if silent/music-only)
        text = spoken if len(spoken) >= 8 else (r.get("title") or "").strip()
        todo.append((key, text))

    # Sort by text length to minimize padding waste (~2x speedup on CPU!)
    todo.sort(key=lambda x: len(x[1]))

    print(f"LLM InfoTheory ({LLM_MODEL_ID}): total={len(records)} | cached={len(cached_emb)} | remaining={len(todo)}", flush=True)
    if not todo:
        print("All LLM info-theory features already cached!")
        return

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    tokenizer = AutoTokenizer.from_pretrained(LLM_MODEL_ID)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    model = AutoModelForCausalLM.from_pretrained(LLM_MODEL_ID, dtype=torch.float32).to(device).eval()

    t0 = time.time()
    done = 0
    for i in range(0, len(todo), args.batch_size):
        batch = todo[i : i + args.batch_size]
        keys_b = [x[0] for x in batch]
        texts_b = [x[1] for x in batch]
        embs_b, infos_b = extract_batch_llm_infotheory(texts_b, tokenizer, model, device, max_length=128)
        for k, e, f in zip(keys_b, embs_b, infos_b):
            cached_emb[k] = e
            cached_info[k] = f
        done += len(batch)

        if done % 64 == 0 or done == len(todo):
            rate = done / max(time.time() - t0, 1e-6)
            eta = (len(todo) - done) / max(rate, 1e-6)
            print(f"  [{done}/{len(todo)}] cached={len(cached_emb)} | {rate:.2f} vid/s | ETA {eta:.0f}s", flush=True)
            keys_arr = np.array(list(cached_emb.keys()))
            e_arr = np.stack([cached_emb[kk] for kk in keys_arr], axis=0)
            f_arr = np.stack([cached_info[kk] for kk in keys_arr], axis=0)
            np.savez_compressed(
                args.out,
                keys=keys_arr,
                llm_embeddings=e_arr,
                info_features=f_arr,
                model_id=LLM_MODEL_ID,
                info_feature_names=np.array(INFO_FEATURE_NAMES),
            )

    print(f"Saved {len(cached_emb)} Qwen2.5-0.5B embeddings & Shannon info-theory features -> {args.out}", flush=True)


if __name__ == "__main__":
    main()
