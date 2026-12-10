#!/usr/bin/env python3
"""
Standalone Inference CLI for the V5 Empirical-Bayes Multiple-Kernel Gaussian Process
(MKL-GP) Video Virality Reward Model.

Portable & self-contained — runs from any directory on CPU or CUDA GPU with ZERO CLAP
overhead and ZERO subjective LLM prompts.

Outputs per video:
  - Relative Reward Score (Denoised BLUE GP, batch-centered when scoring >=2 candidates)
  - Predicted Relative View Multiplier vs batch median
  - Predicted Share-Rate Lift & Save-Rate Lift (auxiliary GP heads)
  - Objective Retention Metrics (Hook Motion, Hook WPS, Speech Onset Latency)
  - Optional (--decompose): Exact additive contribution of each of the 11 RKHS kernels
  - Optional (--json): Export structured JSON report for automation/CI

Usage:
  python3 reward_model/score_video.py renders/*.mp4
  python3 reward_model/score_video.py video_a.mp4 video_b.mp4 --decompose --language es
  python3 reward_model/score_video.py renders/*.mp4 --json results.json
"""

import argparse
import json
import math
import os
import sys
from pathlib import Path
from typing import Dict, List, Optional

# Ensure sibling modules resolve cleanly regardless of current working directory
_THIS_DIR = Path(__file__).resolve().parent
if str(_THIS_DIR) not in sys.path:
    sys.path.insert(0, str(_THIS_DIR))

import numpy as np
import torch
from faster_whisper import WhisperModel
from sentence_transformers import SentenceTransformer
from transformers import AutoModelForCausalLM, AutoTokenizer, XCLIPModel, XCLIPProcessor

from extract_audio_text import extract_single_audio_text_features
from extract_embeddings import extract_single_video_features
from extract_llm_infotheory import LLM_MODEL_ID, extract_single_llm_infotheory
from extract_temporal_physics import extract_single_temporal_physics
from train_reward_model_v5 import KERNEL_NAMES, _rbf_kernel


def compute_v5_gp_predictions(
    raw_mods: Dict[str, np.ndarray], ckpt: dict, batch_center: bool = True
) -> Dict[str, np.ndarray]:
    """Compute exact MKL-GP predictive means, Bayesian uncertainty & 11-kernel attribution."""
    B = len(raw_mods["e5L_full"])
    tr_c = ckpt["tr_centered"]
    scales = ckpt["scales"]

    cva: Dict[str, np.ndarray] = {}
    for k in ["e5L_full", "e5L_spoken", "e5L_hook", "qwen_L24", "qwen_L12", "xclip_full", "xclip_hook", "e5S_full"]:
        X = raw_mods[k].astype(np.float32)
        cva[k] = (X - X.mean(axis=0, keepdims=True)) if (batch_center and B >= 2) else X.copy()

    o_s = np.clip((raw_mods["obj_79"] - ckpt["obj_scaler_mean"]) / ckpt["obj_scaler_scale"], -4.0, 4.0).astype(np.float32)
    cva["obj_79"] = (o_s - o_s.mean(axis=0, keepdims=True)) if (batch_center and B >= 2) else o_s

    Kva_list = []
    dva_list = []
    lva_map, ldv_map = {}, {}
    for k in ["e5L_full", "e5L_spoken", "e5L_hook", "qwen_L24", "qwen_L12", "xclip_full", "xclip_hook", "e5S_full", "obj_79"]:
        A, Bmat = tr_c[k], cva[k]
        s = scales[k]
        Kva = ((Bmat @ A.T) / s).astype(np.float32)
        dva = (np.sum(Bmat * Bmat, axis=1) / s).astype(np.float32)
        Kva_list.append(Kva)
        dva_list.append(dva)
        lva_map[k], ldv_map[k] = Kva, dva

    # 10. Exact Video x Script Tensor-Product Kernel (Hadamard product in RKHS)
    s_int = scales["interact_vid_scr"]
    Kva_list.append(((lva_map["e5L_full"] * lva_map["xclip_full"]) / s_int).astype(np.float32))
    dva_list.append(((ldv_map["e5L_full"] * ldv_map["xclip_full"]) / s_int).astype(np.float32))

    # 11. Nonlinear RBF E5-Large Full Kernel
    Kva_list.append(_rbf_kernel(cva["e5L_full"], tr_c["e5L_full"], gamma=scales["rbf_e5L_full"]))
    dva_list.append(np.ones(B, dtype=np.float32))

    Kva_stack = np.stack(Kva_list, axis=0)  # (11, B, N_tr)
    dva_stack = np.stack(dva_list, axis=0)  # (11, B)

    out: Dict[str, np.ndarray] = {}
    for head_name in ["denoised", "views", "shares", "saves"]:
        h = ckpt["heads"][head_name]
        kv = h["kv"]
        alpha = h["alpha"]
        K_star = np.tensordot(kv, Kva_stack, axes=([0], [0]))  # (B, N_tr)
        out[head_name] = (K_star @ alpha).astype(np.float32)
        if head_name == "denoised":
            k_ss = np.tensordot(kv, dva_stack, axes=([0], [0]))
            out["prior_std"] = np.sqrt(np.clip(k_ss + h["nv"], 1e-4, None)).astype(np.float32)
            # Exact additive contribution per kernel: (11, B)
            out["kernel_contribs"] = np.array(
                [kv[m] * (Kva_stack[m] @ alpha) for m in range(len(KERNEL_NAMES))], dtype=np.float32
            )
    return out


class VideoRewardScorerV5:
    """Reusable Python API for scoring local .mp4 videos with the V5 MKL-GP Reward Model."""

    def __init__(
        self,
        checkpoint_path: Optional[Path] = None,
        device: Optional[str] = None,
        whisper_threads: Optional[int] = None,
    ):
        self.checkpoint_path = Path(checkpoint_path) if checkpoint_path else (_THIS_DIR / "artifacts" / "reward_model_v5.pt")
        if not self.checkpoint_path.exists():
            raise FileNotFoundError(f"V5 checkpoint not found: {self.checkpoint_path}")

        self.ckpt = torch.load(self.checkpoint_path, map_location="cpu", weights_only=False)
        if device is None:
            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        else:
            self.device = torch.device(device)

        threads = whisper_threads or min(4, max(1, os.cpu_count() or 2))
        print(
            f"Loading V5 MKL-GP encoders on {self.device} "
            f"(X-CLIP + Whisper-tiny + E5-Small + E5-Large + Qwen2.5-0.5B)...",
            flush=True,
        )
        self.xclip_proc = XCLIPProcessor.from_pretrained("microsoft/xclip-base-patch32")
        self.xclip_model = XCLIPModel.from_pretrained("microsoft/xclip-base-patch32").to(self.device).eval()
        self.whisper_model = WhisperModel("tiny", device="cpu", compute_type="int8", cpu_threads=threads)
        self.e5s_model = SentenceTransformer("intfloat/multilingual-e5-small", device=str(self.device))
        self.e5l_model = SentenceTransformer("intfloat/multilingual-e5-large", device=str(self.device))
        self.q_tok = AutoTokenizer.from_pretrained(LLM_MODEL_ID)
        if self.q_tok.pad_token is None:
            self.q_tok.pad_token = self.q_tok.eos_token
        self.q_model = AutoModelForCausalLM.from_pretrained(LLM_MODEL_ID, dtype=torch.float32).to(self.device).eval()

    def score_videos(
        self,
        video_paths: List[Path],
        language: Optional[str] = "es",
        batch_center: Optional[bool] = None,
    ) -> List[Dict]:
        valid_paths: List[Path] = []
        feats_list: List[Dict] = []
        neutral_nov = self.ckpt["obj_scaler_mean"][46 + 18 + 6 : 46 + 18 + 10].astype(np.float32)

        for vpath in video_paths:
            vp = Path(vpath)
            if not vp.exists():
                print(f"[ERROR] File not found: {vp}", file=sys.stderr)
                continue
            v_vec = extract_single_video_features(str(vp), self.xclip_model, self.xclip_proc, self.device)
            ph_vec = extract_single_temporal_physics(str(vp))
            if v_vec is None or ph_vec is None:
                print(f"[ERROR] Could not decode video: {vp}", file=sys.stderr)
                continue

            title = vp.stem.replace("_", " ").replace("-", " ")
            s_vec, _, t_info = extract_single_audio_text_features(
                str(vp),
                title,
                self.whisper_model,
                self.e5s_model,
                clap_model=None,
                clap_processor=None,
                device=self.device,
                language=language,
            )
            hook_spoken = (t_info.get("hook_text") or "").strip()
            full_spoken = (t_info.get("full_text") or "").strip()
            h_in = hook_spoken if len(hook_spoken) >= 5 else (full_spoken[:120] if full_spoken else title or "video")
            f_in = f"{title}. {full_spoken}".strip() if full_spoken else (title or "video")
            p_in = full_spoken if len(full_spoken) >= 5 else (title or "video")

            e5l_embs = self.e5l_model.encode(
                [f"query: {h_in}", f"passage: {f_in}", f"passage: {p_in}"],
                normalize_embeddings=True,
                show_progress_bar=False,
            ).astype(np.float32)
            q_emb, inf_vec = extract_single_llm_infotheory(p_in, self.q_tok, self.q_model, self.device, max_length=128)

            hook_v, full_v, motion = v_vec[:512], v_vec[512:1024], v_vec[1024:]
            hook_s, full_s, speech = s_vec[:384], s_vec[384:768], s_vec[768:]
            q_hook, q_full = q_emb[:896], q_emb[896:1792]
            cm_vec = np.array(
                [
                    float(np.dot(hook_v, full_v)),
                    float(np.dot(hook_s, full_s)),
                    float(np.dot(q_hook, q_full)),
                    float(np.clip(motion[1] / (motion[3] + 1e-3), 0.0, 5.0)),
                    float(np.clip(motion[2] / (motion[4] + 1e-3), 0.0, 5.0)),
                    float(np.clip(speech[0] / (speech[1] + 0.1), 0.0, 5.0)),
                    *neutral_nov,
                    *speech,
                    motion[5],
                ],
                dtype=np.float32,
            )
            obj_79 = np.nan_to_num(np.concatenate([ph_vec, inf_vec, cm_vec], axis=0).astype(np.float32))

            valid_paths.append(vp)
            feats_list.append(
                {
                    "e5L_hook": e5l_embs[0],
                    "e5L_full": e5l_embs[1],
                    "e5L_spoken": e5l_embs[2],
                    "qwen_L12": q_hook,
                    "qwen_L24": q_full,
                    "xclip_hook": hook_v,
                    "xclip_full": full_v,
                    "e5S_full": full_s,
                    "obj_79": obj_79,
                    "hook_mot": float(motion[1]),
                    "wps": float(speech[0]),
                    "onset": float(ph_vec[26]),
                    "hook_text": hook_spoken,
                }
            )

        if not valid_paths:
            return []

        raw_mods = {
            k: np.stack([f[k] for f in feats_list], axis=0)
            for k in ["e5L_hook", "e5L_full", "e5L_spoken", "qwen_L12", "qwen_L24", "xclip_hook", "xclip_full", "e5S_full", "obj_79"]
        }
        use_bc = (len(valid_paths) >= 2) if batch_center is None else batch_center
        preds = compute_v5_gp_predictions(raw_mods, self.ckpt, batch_center=use_bc)

        rows = []
        for i, vp in enumerate(valid_paths):
            k_breakdown = {KERNEL_NAMES[m]: round(float(preds["kernel_contribs"][m, i]), 4) for m in range(len(KERNEL_NAMES))}
            rows.append(
                {
                    "name": vp.name,
                    "path": str(vp),
                    "raw_reward": round(float(preds["denoised"][i]), 4),
                    "views_only": round(float(preds["views"][i]), 4),
                    "share_lift": round(float(preds["shares"][i]), 4),
                    "save_lift": round(float(preds["saves"][i]), 4),
                    "prior_std": round(float(preds["prior_std"][i]), 4),
                    "hook_mot": round(feats_list[i]["hook_mot"], 4),
                    "wps": round(feats_list[i]["wps"], 2),
                    "onset_s": round(feats_list[i]["onset"], 3),
                    "hook_transcript": feats_list[i]["hook_text"],
                    "kernel_contributions": k_breakdown,
                }
            )

        rows.sort(key=lambda r: r["raw_reward"], reverse=True)
        med_r = float(np.median([r["raw_reward"] for r in rows]))
        for rank, r in enumerate(rows, 1):
            delta = r["raw_reward"] - med_r if len(rows) >= 2 else r["raw_reward"]
            r["rank"] = rank
            r["rel_reward"] = round(delta, 4)
            r["expected_mult"] = round(math.exp(float(np.clip(delta, -3.0, 3.0))), 3)
        return rows


def main():
    parser = argparse.ArgumentParser(description="Score & rank video(s) with V5 Empirical-Bayes MKL-GP.")
    parser.add_argument("videos", nargs="+", type=Path, help="Path(s) to .mp4 files")
    parser.add_argument(
        "--checkpoint",
        type=Path,
        default=_THIS_DIR / "artifacts" / "reward_model_v5.pt",
        help="Path to reward_model_v5.pt checkpoint",
    )
    parser.add_argument("--language", type=str, default="es", help="Spoken language hint for Whisper (e.g. es, en, auto)")
    parser.add_argument("--device", type=str, default=None, help="Force device: cpu or cuda (default: auto)")
    parser.add_argument("--no-batch-center", action="store_true", help="Disable within-batch centering")
    parser.add_argument("--decompose", action="store_true", help="Print exact 11-kernel additive attribution per video")
    parser.add_argument("--json", type=Path, default=None, help="Optional output path to save structured JSON results")
    args = parser.parse_args()

    lang = None if args.language.lower() == "auto" else args.language
    scorer = VideoRewardScorerV5(checkpoint_path=args.checkpoint, device=args.device)
    rows = scorer.score_videos(
        args.videos,
        language=lang,
        batch_center=False if args.no_batch_center else None,
    )
    if not rows:
        sys.exit(1)

    print("\n=== V5 Empirical-Bayes MKL-GP Video Reward Ranking (11 RKHS Kernels, Video x Script Tensor) ===")
    for r in rows:
        print(
            f"  #{r['rank']:2d} {r['name']:30s} | rel_reward={r['rel_reward']:+.3f} ({r['expected_mult']:.2f}x) | "
            f"share={r['share_lift']:+.2f} save={r['save_lift']:+.2f} | "
            f"hook_mot={r['hook_mot']:.3f} wps={r['wps']:.1f} onset={r['onset_s']:.2f}s"
        )
        if args.decompose:
            kc = r["kernel_contributions"]
            print(
                f"       kernels -> xclip_full={kc['xclip_full']:+.3f} e5S={kc['e5S_full']:+.3f} "
                f"e5L={kc['e5L_full']:+.3f} interact={kc['interact_vid_scr']:+.3f} "
                f"xclip_hk={kc['xclip_hook']:+.3f} qwen12={kc['qwen_L12']:+.3f} obj79={kc['obj_79']:+.3f}"
            )

    if args.json:
        args.json.parent.mkdir(parents=True, exist_ok=True)
        args.json.write_text(json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"\nSaved JSON report -> {args.json}")


if __name__ == "__main__":
    main()
