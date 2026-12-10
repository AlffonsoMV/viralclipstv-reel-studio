# Manual de Creación de Plots y Guiones Virales (`@viralclipstv`)

> **Propósito:** Guía paso a paso (apta para humanos y agentes de IA) para idear, estructurar y producir nuevos Reels desde cero con la fórmula probada de 35–48 segundos y retención máxima.

---

## 1. Los 4 Arquetipos de Plot que Mejor Funcionan (Matriz de Nichos)

Al elegir el tema de un nuevo vídeo, clasifícalo en uno de estos 4 arquetipos de alto rendimiento:

### A. Paradoja / Ciencia / Mente (Estilo puro `@unminutodeporques`)
- **Formato visual:** 100% Motion Graphics cinéticos (sin monigote).
- **Motor emocional:** Asombro + *"¿En serio funciona así?"*
- **Ejemplos:** *La Paradoja del Avión (Sesgo de Supervivencia)*, *El Efecto Overview*, *Doblar un papel 42 veces*, *Por qué el tiempo va más lento cerca de un agujero negro*.
- **Clave del plot:** Empieza con la intuición equivocada que tendría el 99% de la gente, y destrúyela en el minuto 0:22 con un diagrama irrefutable.

### B. Negocio Absurdo / Dinero Contraintuitivo
- **Formato visual:** Híbrido (personajes actuando + contadores de dinero + packaging/objetos macro).
- **Motor emocional:** Incredulidad + envidia sana + aprendizaje de marketing/negocios.
- **Ejemplos:** *Ganó $15M vendiendo piedras*, *El truco de los 12,150 pudines*, *El tornillo de $10,000*.
- **Clave del plot:** Contraste extremo de números (`$0.01 → $15,000,000`, `$1 → $9,999`, `$0.25 → 1,250,000 millas`).

### C. Historia / Geopolítica / Anécdota Increíble
- **Formato visual:** Personajes en acción + mapas/barcos/relojes + documentos/facturas macro.
- **Motor emocional:** *"Esto parece inventado pero pasó de verdad"*.
- **Ejemplos:** *La guerra de 38 minutos*, *El sándwich prohibido en la NASA*, *El truco de Rockefeller*.
- **Clave del plot:** Fecha real + lugar concreto + un detalle absurdo al final que nadie espera (*"y les enviaron la factura de las balas"*, *"por eso hoy la NASA usa tortillas"*).

### D. Futuro / IA / Misterio Existencial
- **Formato visual:** Motion graphics oscuros/neón/cósmicos + gráficas exponenciales + relojes de años.
- **Motor emocional:** Fascinación + vértigo + debate en comentarios.
- **Ejemplos:** *La Exponencial de la IA (Riemann)*, *Google y el RSI (AlphaEvolve)*.
- **Clave del plot:** Contrasta *"dónde estábamos hace 12 meses"* vs *"dónde estamos hoy"* y proyecta la curva hacia lo desconocido cerrando con una pregunta polarizante.

---

## 2. Estructura Maestra de Guion (La Fórmula de 5 a 7 Beats)

Duración óptima: **34 a 48 segundos** (**95 a 135 palabras en español**).  
Más corto de 25s suele sentirse superficial; más largo de 55s dispara el abandono salvo historias excepcionales.

| Beat | Tiempo | Palabras | Función narrativa | Qué pasa en pantalla (`<SceneCut>`) |
| :--- | :---: | :---: | :--- | :--- |
| **1. `hook`** | 0–5s | 16–22 | **Choque + Open Loop.** Afirmación extrema sin revelar el "cómo". | Objeto icónico + número gigante + sello (`zoomIn`). |
| **2. `context` / `setup`** | 5–13s | 22–28 | **El problema o escenario.** Fecha/lugar + por qué parecía imposible. | Escena nueva (`slideUp`), alerta roja o split-screen `❌ vs ✅`. |
| **3. `action` / `escalation`** | 13–22s | 22–28 | **El movimiento clave.** Qué hizo exactamente el protagonista o cómo escala el fenómeno. | Personaje actuando / animación de proceso en vivo (`cut`). |
| **4. `twist` / `climax`** | 22–31s | 20–26 | **El golpe de efecto.** El dato que rompe la expectativa o la revelación principal. | Transición `flash` + macro del desglose/resultado/explosión. |
| **5. `kicker`** | 31–38s | 15–22 | **Moraleja guardable o debate.** Cierre limpio que dispara *Saves* o *Comments*. | `zoomOut` + tarjeta de regla de oro o dilema de 2 opciones. |

*(En historias con más matices, como `el-tornillo-de-diez-mil`, el bloque central se divide en 2–3 sub-beats para mantener siempre el límite de 4–6 segundos por escena).*

---

## 3. Reglas de Escritura de Guion (Micro-Copy)

1. **Escribe para el oído, no para un ensayo:**
   - Lee cada frase en voz alta. Si te quedas sin aire, córtala en dos.
2. **Sustantivos concretos > Adjetivos abstractos:**
   - ❌ *"Una situación económica extremadamente desfavorable."*
   - ✅ *"Perdían fortunas cada minuto."*
3. **Usa "Conectores de Retención" entre beats:**
   - Palabras como **"Pero..."**, **"Así que..."**, **"El problema era..."**, **"Resultado:"**, **"Hasta que..."** obligan al espectador a cruzar al siguiente beat.
4. **Marca las palabras `highlight` pensando en lectura rápida:**
   - Solo 1 o 2 palabras por cada bloque de 4 palabras (números, verbos de impacto, sustantivos clave). Si todo está resaltado, nada destaca.

---

## 4. Plantilla Lista para Usar (Copia y Rellena para un Nuevo Vídeo)

```json
{
  "slug": "nombre-del-video",
  "title": "Título Corto de Alto Impacto",
  "archetype": "explainer | business | history | ai_mystery",
  "use_stickman": false,
  "beats": [
    {
      "id": "hook",
      "text": "[Sujeto] + [hecho increíble con número concreto] + [detalle inesperado].",
      "visual_metaphor": "Macro del objeto principal + sello gigante con el número.",
      "transition": "zoomIn"
    },
    {
      "id": "setup",
      "text": "En [año/contexto], [el problema parecía imposible porque...].",
      "visual_metaphor": "Split-screen o escena de alerta mostrando el problema.",
      "transition": "slideUp"
    },
    {
      "id": "action",
      "text": "Pero [protagonista/mecanismo] hizo algo distinto: [acción concreta].",
      "visual_metaphor": "Animación paso a paso o personaje ejecutando la acción física.",
      "transition": "cut"
    },
    {
      "id": "twist",
      "text": "Resultado: [giro brutal / número final / consecuencia absurda].",
      "visual_metaphor": "Flash blanco + contador/gráfica/factura macro revelando el golpe.",
      "transition": "flash"
    },
    {
      "id": "kicker",
      "text": "[Frase lapidaria guardable en 1 línea]. ¿[Pregunta polarizante corta]?",
      "visual_metaphor": "Tarjeta limpia de moraleja o encuesta visual A vs B.",
      "transition": "zoomOut"
    }
  ]
}
```

---

## 5. Flujo Completo de Producción en `reel-studio` (De Idea a MP4)

1. **Diseñar el guion** siguiendo la plantilla de arriba (95–135 palabras, 5–7 beats).
2. **Generar voz neuronal + subtítulos sincronizados al frame:**
   - Añadir la entrada en [`tools/voiceover_pipeline.py`](../tools/voiceover_pipeline.py) y ejecutarla → crea automáticamente `public/videos/<slug>/audio.m4a` y `src/videos/<slug>/subtitles.ts` (con `*_BEATS`, `*_SUBTITLES` y `*_DURATION`).
3. **Construir la composición multi-escena en `src/videos/<slug>/index.tsx`:**
   - Envolver cada beat en [`<SceneCut>`](../src/engine/SceneDirector.tsx).
   - **Explicativos:** 100% gráficos vectoriales cinéticos + contadores + diagramas animados.
   - **Historias:** `<Stickman />` del catálogo [`Wardrobe.tsx`](../src/assets/characters/Wardrobe.tsx) (22 outfits + 17 sombreros) siempre con movimiento (`walkPhase`, `bodyLean`, brazos IK, expresiones) + planos macro entre medias.
   - Mantener la capa de shaders optimizados (`RtxShaderLayer`, `CinemaPostShaderLayer`, `CinemaFXLayer`) + `Watermark` (`@viralclipstv`) + `Subtitles` (`y={1088}`).
4. **Registrar en [`src/Root.tsx`](../src/Root.tsx) y `package.json`:**
   - Añadir `<Composition>` y script `"render:<alias>"`.
5. **Verificar y renderizar:**
   ```bash
   npm run typecheck
   npm run render:<alias>
   ```
6. **Publicar:** Copiar el MP4 a `renders/` y hacer `git push` para tener el vídeo listo en cualquier dispositivo.
