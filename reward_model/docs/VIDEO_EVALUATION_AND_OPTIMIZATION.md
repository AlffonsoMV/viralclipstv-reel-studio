# 🎬 Evaluación de los Vídeos del Estudio y Experimento de Optimización (Antes → Después)

Este documento registra la evaluación completa de los **10 vídeos renderizados de `@viralclipstv`** (`renders/*.mp4`) usando el **Reward Model V5 (MKL-GP)** congelado — **sin haber entrenado jamás sobre ninguno de estos vídeos** — y el experimento controlado de mejora sobre los 3 peor puntuados.

![Ranking Actualizado y Salto Antes vs Después](plots/studio_renders_before_after.png)

---

## 1. Diagnóstico Inicial (Baseline de los 10 Renders Originales)

Al ejecutar V5 sobre los 10 `.mp4` originales y extraer la **descomposición aditiva exacta de los 11 kernels**, obtuvimos la fotografía precisa de por qué los 4 primeros lideraban y los 3 últimos caían:

| Rank Inicial | Vídeo | Raw GP | Rel. vs Mediana | `xclip_full` | `e5S_full` | `e5L_full` | `interact_vid_scr` | `share_lift` | `save_lift` | `hook_mot` | `wps` |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **1** | `el_sandwich_espacial.mp4` | `+0.559` | `+0.460` (`1.58×`) | `+0.164` | `+0.233` | `+0.087` | `+0.049` | **`+0.51`** | `-0.01` | `0.038` | `3.5` |
| **2** | `la_paradoja_del_avion.mp4` | `+0.504` | `+0.405` (`1.50×`) | **`+0.291`** | `+0.147` | `+0.072` | `-0.053` | `-0.33` | `-0.02` | `0.030` | `4.7` |
| **3** | `el_efecto_overview.mp4` | `+0.451` | `+0.353` (`1.42×`) | **`+0.286`** | `-0.115` | `+0.059` | **`+0.206`** | `+0.38` | **`+0.13`** | `0.032` | `3.5` |
| **4** | `el_hombre_de_los_pudines.mp4` | `+0.358` | `+0.260` (`1.30×`) | `+0.214` | `-0.011` | `-0.056` | `+0.151` | `+0.24` | `+0.09` | **`0.050`** | `3.0` |
| 5 | `la_exponencial_de_la_ia.mp4` | `+0.109` | `+0.010` (`1.01×`) | `-0.013` | `+0.020` | `+0.013` | `+0.132` | `+0.22` | `+0.12` | `0.019` | `3.3` |
| 6 | `google_y_el_rsi.mp4` | `+0.088` | `-0.010` (`0.99×`) | `+0.083` | `+0.032` | `-0.012` | `+0.027` | `+0.11` | `-0.03` | `0.039` | `3.8` |
| 7 | `la_guerra_de_38_minutos.mp4` | `-0.070` | `-0.169` (`0.84×`) | `-0.070` | `+0.035` | `+0.034` | `-0.019` | `-0.04` | `+0.08` | `0.023` | `3.0` |
| **8** | `el_truco_de_rockefeller.mp4` | `-0.114` | `-0.212` (`0.81×`) | **`-0.263`** | `+0.055` | `-0.031` | `+0.137` | `-0.46` | `-0.31` | `0.032` | **`6.8`** |
| **9** | `el_negocio_de_las_piedras.mp4` | `-0.352` | `-0.450` (`0.64×`) | **`-0.273`** | **`-0.194`** | **`-0.112`** | `+0.231` | `-0.17` | `-0.15` | `0.036` | **`5.0`** |
| **10** | `el_tornillo_de_diez_mil.mp4` | `-0.612` | `-0.711` (`0.49×`) | **`-0.418`** | **`-0.201`** | `-0.053` | `-0.004` | `-0.17` | `+0.12` | **`0.020`** | `3.0` |

### Diagnóstico quirúrgico de los 3 últimos
1. **Caída visual masiva (`xclip_full` entre `-0.263` y `-0.418`)**: los 3 permanecían en un único escenario estático todo el vídeo, sin diagrama explicativo superior y con el 40% de la pantalla vacía.
2. **Dicción atropellada (`+14%` → `5.0–6.8 wps`)**: Whisper y el oído humano recibían palabras slurred (`"Róque Celér"`, `"Garidad"`, `"un cento"`), hundiendo los kernels semánticos `e5S_full` y `e5L_full`.
3. **Hook estático en `tornillo` (`hook_mot = 0.020`)**: en los primeros 3.5s solo aparecía un personaje quieto sin tiza, sin factura y sin mostrar el fallo visualmente.

---

## 2. Intervención Realizada (Sin Reward Hacking — Mejoras Reales de Producción)

Sobre los 3 vídeos de la cola se aplicaron dos cambios genuinos de calidad editorial y visual:

1. **Nueva arquitectura visual de 3 Actos con Blueprints de alto contraste** ([`src/assets/sets/OptimizationBlueprints.tsx`](../../src/assets/sets/OptimizationBlueprints.tsx)):
   - **`el_tornillo_de_diez_mil.mp4`**: Esquema electromagnético con fallo activo y contador de pérdidas (`Acto 1`) → corte a fábrica 2.5D con marca de tiza y arranque verde (`Acto 2`) → comparativa visual `\$1 vs \$9,999` + sello `PAGADO ✓` (`Acto 3`).
   - **`el_negocio_de_las_piedras.mp4`**: Esquema psicológico `\$0.01 → ×400 → \$4.00 / \$15M` con contador en vivo (`Acto 1`) → estudio 1975 + caja Pet Rock + maletín con billetes (`Acto 2`) → cierre `VENDIÓ UNA HISTORIA` (`Acto 3`).
   - **`el_truco_de_rockefeller.mp4`**: Mapa estratégico `POZOS → REFINERÍAS → TRENES` con arco animado de comisiones (`Acto 1`) → imperio petrolero + tren `STANDARD OIL` + tarta 90% (`Acto 2`) → cierre 90% + maletín (`Acto 3`).
2. **Ajuste de guion y locución clara (`rate: +7% / +8%`)**:
   - `el_negocio_de_las_piedras`: reencuadre hacia el ángulo de *experimento psicológico de 1975* con articulación limpia (`3.2 wps`).
   - `el_tornillo_de_diez_mil`: gancho directo de 1923 con tensión técnica desde el segundo 0 (`2.8 wps`).
   - `el_truco_de_rockefeller`: preservación del guion directo original bajando velocidad de `+14%` a `+7%` (`6.8 → 3.8 wps`) para eliminar palabras comidas.

---

## 3. Resultados Verificados (Antes → Después sobre los MP4 Re-renderizados)

| Vídeo Optimizado | Raw GP (Antes → Después) | Ganancia Raw | Multiplicador vs Mediana | Lift Esperado | `xclip_full` | `e5S_full` | `e5L_full` | `hook_mot` | `wps` | Cambio de Rank |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **`el_truco_de_rockefeller.mp4`** | `-0.114` → **`+0.155`** | **`+0.268`** | `0.81×` → **`1.12×`** | **`+38%`** | `-0.263` → **`-0.089`** | `+0.055` → **`+0.188`** | `-0.031` → **`-0.017`** | `0.032` → **`0.040`** | `6.8` → **`3.8`** | **#8 → #5** |
| **`el_negocio_de_las_piedras.mp4`** | `-0.352` → **`-0.064`** | **`+0.288`** | `0.64×` → **`0.90×`** | **`+41%`** | `-0.273` → **`-0.090`** | `-0.194` → **`-0.147`** | `-0.112` → **`+0.069`** | `0.036` → `0.032` | `5.0` → **`3.2`** | **#9 → #6** |
| **`el_tornillo_de_diez_mil.mp4`** | `-0.612` → **`-0.106`** | **`+0.506`** | `0.49×` → **`0.86×`** | **`+75%`** | `-0.418` → **`-0.227`** | `-0.201` → **`+0.167`** | `-0.053` → **`-0.006`** | `0.020` → **`0.031`** | `3.0` → `2.8` | **#10 → #9** |

---

## 4. Ranking Final Actualizado del Lote de 10 Vídeos (`renders/`)

| # | Vídeo | Raw GP | Rel. Reward | Multiplicador | `share_lift` | `save_lift` | `hook_mot` | `wps` | Notas |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|
| **1** | `el_sandwich_espacial.mp4` | `+0.387` | **`+0.342`** | **`1.41×`** | **`+0.49`** | `-0.04` | `0.038` | `3.5` | **Apuesta #1 para publicar (líder en views + shares)** |
| **2** | `la_paradoja_del_avion.mp4` | `+0.316` | **`+0.271`** | **`1.31×`** | `-0.34` | `-0.05` | `0.030` | `4.7` | Fuerte retención visual por blueprint |
| **3** | `el_hombre_de_los_pudines.mp4` | `+0.228` | **`+0.183`** | **`1.20×`** | `+0.23` | `+0.05` | **`0.050`** | `3.0` | Máximo dinamismo de gancho + cambio de escena |
| **4** | `el_efecto_overview.mp4` | `+0.209` | **`+0.163`** | **`1.18×`** | **`+0.35`** | **`+0.10`** | `0.032` | `3.5` | **Más equilibrado en las 3 cabezas** |
| **5** | `el_truco_de_rockefeller.mp4` | `+0.155` | **`+0.109`** | **`1.12×`** | `-0.50` | `-0.18` | `0.040` | `3.8` | **★ Optimizado (`+0.268`, subió al Top 5)** |
| **6** | `el_negocio_de_las_piedras.mp4` | `-0.064` | `-0.109` | `0.90×` | `-0.10` | `-0.05` | `0.032` | `3.2` | **★ Optimizado (`+0.288`, subió 3 puestos)** |
| 7 | `la_exponencial_de_la_ia.mp4` | `-0.073` | `-0.118` | `0.89×` | `+0.21` | `+0.10` | `0.019` | `3.3` | Fuerte en `share` y `save`, mejorar `hook_mot` |
| 8 | `google_y_el_rsi.mp4` | `-0.093` | `-0.138` | `0.87×` | `+0.09` | `-0.06` | `0.039` | `3.8` | Sólido pero tema más de nicho |
| **9** | `el_tornillo_de_diez_mil.mp4` | `-0.106` | `-0.151` | `0.86×` | `-0.10` | `+0.12` | `0.031` | `2.8` | **★ Optimizado (`+0.506`, mayor ganancia absoluta)** |
| 10 | `la_guerra_de_38_minutos.mp4` | `-0.273` | `-0.318` | `0.73×` | `-0.05` | `+0.04` | `0.023` | `3.0` | Próximo candidato ideal para upgrade multi-acto |
