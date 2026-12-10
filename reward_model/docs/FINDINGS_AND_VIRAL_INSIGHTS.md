# 💡 Hallazgos Empíricos sobre Viralidad en Vídeos Explicativos / Animados

Todo lo recogido en esta guía proviene estrictamente de análisis estadístico, ablations out-of-sample y evidencia bayesiana ARD sobre **1,036 vídeos maduros de 16 canales explicativos faceless/animados** — **sin opiniones subjetivas ni reglas de marketing inventadas**.

---

## 1. Lo que realmente impulsa las views: Compartidos y Guardados (NO los Likes)

En nuestro dataset de vídeos explicativos cortos, la correlación intra-canal con el éxito relativo en views (`rel_win10`) fue:

| Métrica de engagement | Correlación con `rel_win10(views)` | Predictibilidad en V5 (5-Fold CV $\rho$) | Conclusión operativa |
|---|---:|---:|---|
| **`repost_rate` (shares / view)** | **`+0.184`** | **`+0.338`** | **Principal motor empírico de viralidad**. Si el vídeo no da ganas de enviárselo a alguien, rara vez escala. |
| **`save_rate` (saves / view)** | **`+0.165`** | **`+0.290`** | **Segundo gran motor** (contenido con valor de referencia, paradojas, frameworks visuales o "dato para recordar"). |
| `like_rate` (likes / view) | **`-0.009`** | — | **Prácticamente ruido puro** respecto al alcance relativo en TikTok/Reels. Optimizar "likes" no predice views. |

Por este motivo, entrenar el cabezal principal sobre el estimador denoised BLUE (`views + 0.28·z(share_rate) + 0.22·z(save_rate)`) mejora incluso la predicción estricta sobre **`rel_win10(views)` puro** (`CV ρ: 0.273 → 0.287`, `LOCO AUC: 0.580 → 0.598`), porque reduce la varianza aleatoria del feed inicial usando señales de calidad más limpias.

---

## 2. La Sinergia Vídeo × Guion domina sobre todo lo demás (65.3% del peso ARD)

El hallazgo más sorprendente del entrenamiento bayesiano ARD en V5 es que el kernel **`interact_vid_scr`** ($K_{\text{E5-Large}} \odot K_{\text{X-CLIP}}$) absorbió **65.3% de toda la varianza explicada** ($\sigma^2 = 1.1785$), muy por encima de:
- `xclip_full` solo (`13.8%`)
- `e5S_full` + `e5L_full` solos (`17.7%` combinados)
- Todas las métricas escalares de física + Teoría de la Información (`0.4%`)

**Qué significa en producción**:
- Un gran guion sobre un fondo estático o desconectado **pierde una fracción masiva del reward**.
- Una animación bonita que no ilustra visualmente el giro concreto del guion tampoco maximiza el reward.
- El máximo se alcanza cuando **lo visual traduce directamente la lógica del guion** (ej. diagramas tipo blueprint que pasan de rojo/problema a verde/solución exactamente cuando llega el giro, o un cambio radical de escenario sincronizado con la historia).

---

## 3. Progresión visual multi-escena y diagramas de alto contraste

Al descomponer `xclip_full` (8 frames uniformes a lo largo del vídeo) sobre los 10 vídeos del estudio `@viralclipstv`:
- **Los 4 mejores renders** (`el_sandwich_espacial`, `la_paradoja_del_avion`, `el_efecto_overview`, `el_hombre_de_los_pudines`) obtuvieron **`xclip_full` entre `+0.164` y `+0.291`**:
  - O bien tenían un **diagrama/infografía central de alto contraste** que cambia de estado ante tus ojos (`WarplaneBlueprintBackdrop`: impactos rojos → escudos verdes; `SpaceCapsuleBackdrop`: Tierra luminosa → alarma roja + migas flotantes),
  - O bien tenían un **corte duro de escenario** (`SupermarketAisleBackdrop` → `AirportLoungeBackdrop`).
- **Los 3 peores renders iniciales** (`el_tornillo_de_diez_mil`, `el_negocio_de_las_piedras`, `el_truco_de_rockefeller`) obtuvieron **`xclip_full` de `-0.418`, `-0.273` y `-0.263`**:
  - Los 3 permanecían en un **único escenario estático** de principio a fin, con los personajes casi quietos y el 40% superior del encuadre vacío.
- **Validación causal**: al transformar exactamente esos 3 vídeos a una arquitectura de **3 actos con diagramas blueprint de alto contraste**, `xclip_full` subió **`+0.174` a `+0.191` puntos en los 3 casos de forma consistente**.

---

## 4. Ritmo de locución, articulación clara y cero silencio inicial

Al cruzar las métricas objetivas (`wps`, `onset`, transcripción ASR) entre los vídeos top y bottom:

1. **Velocidad óptima de narración**: **`3.0 – 3.5 palabras/segundo`** (`rate` de Edge TTS entre `+7%` y `+10%`).
   - Acelerar demasiado (`+14%` → `5.0 – 6.8 wps`) degrada la inteligibilidad tanto humana como automática (nombres propios y palabras clave se atropellan: `"Rockefeller"` → `"Róque Celér"`, `"Gary Dahl"` → `"Garidad"`, `"un centavo"` → `"un cento"`).
   - Solo ralentizar `el_truco_de_rockefeller` de `+14%` a `+7%` recuperó **`+0.23` puntos en texto** sin reescribir la historia.
2. **Latencia de voz (`onset`) = `0.00s`**:
   - Empezar a hablar inmediatamente (sin intros musicales vacías) evita caídas en el primer segundo.
3. **Movimiento en el gancho (`hook_mot` en `0–3.5s`)**:
   - Mantener `hook_mot ≥ 0.030` (zoom dinámico inicial, contador en vivo, partículas/animación en el primer segundo) frente a planos estáticos (`0.019–0.020`).

---

## 5. Teoría de la Información de Shannon en el Guion (`Qwen2.5-0.5B`)

El extractor [`extract_llm_infotheory.py`](../extract_llm_infotheory.py) calcula con un único forward pass de `Qwen2.5-0.5B` (sin generación ni prompts subjetivos):
- **Surprisal por token**: $I(w_t) = -\log_2 P(w_t \mid w_{<t})$ — mide cuánta información inesperada aporta cada palabra.
- **Entropía predictiva**: $H_t = -\sum_v P(v \mid w_{<t}) \log_2 P(v \mid w_{<t})$ — mide matemáticamente el **curiosity gap** (incertidumbre abierta en la mente del espectador sobre qué viene después).
- **Patrón observado**: los mejores vídeos abren con **entropía predictiva alta en el gancho** ($H_{\text{hook}} \approx 6.0 - 6.8$ bits) y **resuelven la tensión** hacia el final ($H_{\text{tail}} < H_{\text{hook}}$), mientras que los guiones planos o excesivamente crípticos mantienen entropía estancada o surprisal caótico.

---

## 6. Por qué SIEMPRE evaluar en lote (Batch-Centering) en canales nuevos

En un canal completamente nuevo (como `@viralclipstv`, nunca visto por el modelo), el valor bruto del GP incluye un offset constante dependiente del estilo base del canal (paleta, voz, formato de subtítulos).
- En **LOCO (16 canales no vistos)**, centrar las features dentro de un lote de candidatos del mismo canal (`batch_center=True`, activado automáticamente en `score_video.py` cuando se pasan $\ge 2$ vídeos) elevó el rendimiento de `LOCO ROC-AUC = 0.567` (vídeo suelto) a **`0.598`** (`Acc 3× = 58.2%`).
- **Uso óptimo del Reward Model**: no lo uses para preguntar *"¿cuántas views exactas hará este único vídeo?"*; úsalo para **comparar lotes de 5–10 guiones/renders o variantes A/B del mismo vídeo**, detectar cuáles están en el quintil inferior y mejorarlos antes de publicar.

---

## ✅ Checklist Práctico de Producción (Basado en V5)

- [ ] **Gancho visual inmediato (`0–3.5s`)**: zoom/movimiento activo (`hook_mot ≥ 0.030`) + dato o diagrama central visible en el primer segundo (`onset = 0.00s`).
- [ ] **Cambios reales de escena (2–3 actos)**: nunca dejar el mismo fondo estático >10 segundos; alternar diagrama explicativo de alto contraste con escena narrativa 2.5D.
- [ ] **Ritmo limpio (`3.0–3.5 wps`)**: `rate` de TTS en `+7%` a `+10%`, verificando que nombres propios y cifras suenen cristalinos.
- [ ] **Ángulo compartible / guardable**: priorizar fenómenos psicológicos sorprendentes, paradojas, datos verificables o frameworks visuales que inviten a enviar (`share`) o guardar (`save`).
- [ ] **Iterar con `--decompose`**: correr `score_video.py renders/*.mp4 --decompose` y atacar directamente el kernel que salga negativo (`xclip_full`, `e5S_full`/`e5L_full` o `interact_vid_scr`).
