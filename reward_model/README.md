# 🎯 V5 Video Virality Reward Model (Empirical-Bayes MKL-GP)

Un **Reward Model multimodal 100% objetivo** para predecir y optimizar el éxito relativo (`rel_win10`: log-views respecto a la ventana móvil de los últimos 10 vídeos del canal) en **vídeos cortos explicativos / animados / faceless** (TikTok, Instagram Reels, YouTube Shorts).

- **100% objetivo**: cero prompts subjetivos de LLM-as-a-judge ni rúbricas escritas a mano.
- **Cero entrenamiento sobre tus vídeos**: entrenado exclusivamente sobre **1,036 vídeos maduros (`edad ≥ 7 días`)** de **16 canales públicos faceless/animados** (incluyendo `@unminutodeporques`, `@kurz_gesagt`, `@academiaplay`, `@peroesoesotrahistoria`, `@quepasaria.si`, `@theinfographicsshow`, `@minuteearth`, `@asapscience`, etc.).
- **Modelo preentrenado incluido**: el checkpoint completo V5 ([`artifacts/reward_model_v5.pt`](artifacts/reward_model_v5.pt), ~38 MB) está subido al repositorio listo para ejecutar en cualquier máquina con CPU o GPU.

---

## ⚡ Quickstart (ejecutar en cualquier máquina)

### 1. Instalar dependencias

```bash
git clone https://github.com/AlffonsoMV/viralclipstv-reel-studio.git
cd viralclipstv-reel-studio
pip install -r reward_model/requirements.txt
```

> **Requisitos de sistema**: Python `3.10+`. Funciona en **CPU** (no requiere GPU; ~8–12s por vídeo tras la descarga inicial de los encoders de Hugging Face) o en **CUDA GPU** automáticamente. No requiere `CLAP` en inferencia.

### 2. Puntuar y rankear tus vídeos por CLI

```bash
# Rankear un lote de candidatos (recomendado: activa batch-centering automático)
python3 reward_model/score_video.py renders/*.mp4 --language es

# Ver además la descomposición aditiva exacta de los 11 kernels RKHS por vídeo
python3 reward_model/score_video.py renders/*.mp4 --language es --decompose

# Exportar resultados completos a JSON para automatización / CI
python3 reward_model/score_video.py renders/*.mp4 --language es --json out/scores.json

# Vídeos en inglés o detección automática de idioma
python3 reward_model/score_video.py mi_video.mp4 --language en
python3 reward_model/score_video.py mi_video.mp4 --language auto
```

### 3. Uso desde Python

```python
from pathlib import Path
from reward_model.score_video import VideoRewardScorerV5

scorer = VideoRewardScorerV5()  # carga reward_model/artifacts/reward_model_v5.pt
results = scorer.score_videos(
    [Path("renders/el_sandwich_espacial.mp4"), Path("renders/el_efecto_overview.mp4")],
    language="es",
)
for r in results:
    print(f"#{r['rank']} {r['name']} -> rel={r['rel_reward']:+.3f} ({r['expected_mult']:.2f}x) | share={r['share_lift']:+.2f}")
```

---

## 📊 Rendimiento Verificado (Out-of-Sample estricto sobre `rel_win10(views)`)

| Validación | Spearman $\rho$ | Pairwise Acc ($\ge 2\times$) | Pairwise Acc ($\ge 3\times$) | ROC-AUC (Top 25%) | Lift Q5 vs Q1 (tasa hits $\ge 3\times$) |
|---|---:|---:|---:|---:|---|
| **5-Fold Stratified CV** (`N=1,036`) | **`0.287`** | **`63.1%`** | **`65.3%`** | **`0.662`** | **`42.0%` vs `10.6%`** (`4.0×` más mega-hits; `3.46×` mediana views) |
| **Temporal Future Split** (70% viejos → 30% nuevos) | `0.204` | `58.9%` | `60.2%` | `0.622` | Generaliza hacia adelante en el tiempo |
| **LOCO (16 canales 100% no vistos, batch-centered)** | `0.126` | `56.9%` | `58.2%` | **`0.598`** | **`32.9%` vs `16.8%`** (`2.0×` más mega-hits en canales nuevos) |
| **Cabezales auxiliares (5-Fold CV)** | `share_rate`: **`+0.338`** · `save_rate`: **`+0.290`** | — | — | — | Predicción directa de compartidos y guardados |

---

## 🧠 Arquitectura V5 (Empirical-Bayes MKL-GP)

En lugar de PCA no supervisado o MLPs sobreparametrizados que memorizan la identidad de cada canal, **V5** opera en el **espacio tangente intra-canal de Frisch–Waugh–Lovell** mediante un **Proceso Gaussiano Multi-Kernel (MKL-GP)** exacto con **11 kernels RKHS** (`6,355` dimensiones brutas):

1. `e5L_full` (`intfloat/multilingual-e5-large`, 1024-d) — Título + guion transcrito
2. `e5L_spoken` (`e5-large`, 1024-d) — Guion hablado puro
3. `e5L_hook` (`e5-large`, 1024-d) — Gancho hablado (primeros 6s)
4. `qwen_L24` (`Qwen/Qwen2.5-0.5B`, 896-d) — Estado oculto capa 24 del guion completo
5. `qwen_L12` (`Qwen/Qwen2.5-0.5B`, 896-d) — Estado oculto capa 12 del gancho
6. `xclip_full` (`microsoft/xclip-base-patch32`, 512-d) — Embedding espacio-temporal de todo el vídeo
7. `xclip_hook` (`xclip-base-patch32`, 512-d) — Embedding espacio-temporal secuencial de los primeros 3.5s
8. `e5S_full` (`intfloat/multilingual-e5-small`, 384-d) — Semántica complementaria ligera
9. `obj_79` (79-d) — 46 físicas visuales/prosódicas + 18 métricas de Teoría de la Información de Shannon ($I(w_t)$, $H_t$) + 15 cross-modal
10. `interact_vid_scr` ($K_{\text{E5-Large}} \odot K_{\text{X-CLIP}}$) — **Producto tensorial exacto Vídeo × Guion** (`524,288` dimensiones implícitas; captura el **65% de la evidencia bayesiana total**)
11. `rbf_e5L_full` — Kernel RBF no lineal sobre el espacio semántico del guion

Los pesos $\sigma_m^2$ de cada kernel se optimizan analíticamente por **Maximum Marginal Likelihood (ARD con Cholesky)** — evitando sobreajuste por búsqueda manual de hiperparámetros — con ruido heterocedástico por volumen del canal y target de entrenamiento BLUE (`views + share_rate + save_rate`), evaluado estrictamente sobre `rel_win10(views)` puro.

---

## 📁 Estructura del módulo `reward_model/`

```text
reward_model/
├── README.md                                 # Esta guía y quickstart
├── requirements.txt                          # Dependencias Python mínimas
├── score_video.py                            # CLI + API Python portable para puntuar vídeos con V5
├── train_reward_model_v5.py                  # Entrenamiento y validación completa V5 MKL-GP
├── scrape_and_download.py                    # Scraper TikTok (yt-dlp) para canales explicativos
├── extract_embeddings.py                     # Extractor X-CLIP (con decodificación secuencial de hook)
├── extract_audio_text.py                     # Extractor faster-whisper + E5-Small + prosodia
├── extract_e5_large.py                       # Extractor Multilingual-E5-Large (3 x 1024-d)
├── extract_llm_infotheory.py                 # Extractor Qwen2.5-0.5B + 18 features de Shannon
├── extract_temporal_physics.py               # Extractor de 46 físicas de edición visual y prosodia
├── artifacts/
│   ├── reward_model_v5.pt                    # Modelo V5 entrenado listo para usar (38 MB)
│   ├── evaluation_report_v5.json             # Métricas verificadas CV / Temporal / LOCO / ARD
│   └── oof_predictions_v5.csv                # Predicciones out-of-fold sobre los 1,036 vídeos
└── docs/
    ├── EXPERIMENTS_AND_EVOLUTION.md          # Crónica completa V1 -> V5, ablations, fallos y plots
    ├── FINDINGS_AND_VIRAL_INSIGHTS.md        # Hallazgos empíricos sobre viralidad en Reels explicativos
    ├── VIDEO_EVALUATION_AND_OPTIMIZATION.md  # Evaluación de los 10 renders y experimento Antes -> Después
    └── plots/                                # Gráficas de diagnóstico y optimización
```

---

## 📚 Documentación Detallada

1. **[Evolución y Experimentos (V1 → V5)](docs/EXPERIMENTS_AND_EVOLUTION.md)** — Todos los experimentos probados, por qué fallaron las versiones iniciales, el salto matemático de V5, pesos ARD y gráficas comparativas.
2. **[Descubrimientos y Reglas Empíricas de Viralidad](docs/FINDINGS_AND_VIRAL_INSIGHTS.md)** — Qué señales objetivas predicen realmente las views, shares y saves en vídeos explicativos/animados.
3. **[Evaluación y Optimización de los Vídeos del Estudio](docs/VIDEO_EVALUATION_AND_OPTIMIZATION.md)** — Ranking completo de los 10 renders de `@viralclipstv`, descomposición de los 11 kernels y mejora verificada (`+38%` a `+75%` lift esperado) al optimizar los 3 últimos vídeos.

---

## 🔄 Reentrenamiento completo desde cero (opcional)

Si quieres raspar un dataset nuevo y reentrenar V5 en otra máquina:

```bash
python3 reward_model/scrape_and_download.py
python3 reward_model/extract_embeddings.py
python3 reward_model/extract_audio_text.py
python3 reward_model/extract_e5_large.py
python3 reward_model/extract_temporal_physics.py
python3 reward_model/extract_llm_infotheory.py
python3 reward_model/train_reward_model_v5.py
```
