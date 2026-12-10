# Análisis Profundo: Por Qué Triunfa `@unminutodeporques` (Reward Model basado en Views)

> **Objetivo:** Destilar los patrones exactos que llevan a vídeos de formato corto educativo/curioso a pasar de 20K views a **1M – 5M+ views** en Instagram Reels y YouTube Shorts, y traducirlos a reglas programables para **`@viralclipstv`**.

---

## 1. Los Datos como *Reward Model* (Qué se hace viral vs. qué se queda plano)

Al analizar el catálogo público de `@unminutodeporques` (49M+ views en Instagram, 73K+ subs en YouTube Shorts), la distribución de views no es aleatoria: los vídeos que superan el millón comparten **exactamente las mismas 5 propiedades estructurales**.

| Vídeo Top (`@unminutodeporques`) | Views | Tema / Arquetipo | Por qué disparó el algoritmo |
| :--- | :---: | :--- | :--- |
| **Más partidas de ajedrez que átomos en el universo** | **~5.0M** | Escala absurda / Paradoja matemática | Contraste visual inmediato entre algo cotidiano (tablero) y lo infinito (galaxias). |
| **El último engranaje que nunca girará** | **~4.5M** | Paradoja exponencial visual | Objeto mecánico en movimiento constante desde el frame 1 + promesa de un resultado imposible. |
| **Doblar un papel 42 veces llega a la Luna** | **~2.4M** | Exponencial contraintuitiva | Premisa que tu cerebro rechaza ("imposible") → te obliga a quedarte para comprobar el cálculo. |
| **Ácaros viviendo en tu cara ahora mismo** | **~1.1M** | Shock visceral cercano | Afecta directamente al espectador en segunda persona ("en TU cara ahora mismo"). |

### Patrón ganador del *Reward Model*
Los vídeos que se quedan en 10K–40K suelen ser datos curiosos "bonitos" pero pasivos (*"Sabías que los flamencos son rosas porque..."*).  
Los vídeos que rompen el techo de **1M–5M** tienen siempre:
1. **Choque de intuición (Cognitive Dissonance):** Una afirmación en los primeros 2 segundos que parece mentira o absurda.
2. **Progresión exponencial o escalada:** Cada 5 segundos el número, el riesgo o la escala crece.
3. **Metáfora visual literal:** Si dice "doblar un papel", ves el papel doblándose y creciendo hasta la Luna; si dice "engranaje", ves el engranaje girando. **Cero relleno visual.**

---

## 2. Los 6 Pilares del Estilo `@unminutodeporques`

### Pilar 1: Velocidad de cambio de plano (La Regla de los 3–5 Segundos)
- Nunca mantienen un plano estático más de **4–5 segundos**.
- Cada frase narrada tiene su **propio universo visual** o cambio drástico de encuadre (plano general → plano macro → pantalla dividida → contador gigante → giro final).
- El cerebro interpreta cada corte como un "mini-vídeo nuevo", reseteando la fatiga atencional y evitando el *swipe*.

### Pilar 2: Diseño limpio, alto contraste y foco único
- Fondo oscuro o limpio que hace que **1 solo objeto protagonista** brille en el centro de la pantalla.
- Paleta acotada: fondo profundo + 1 color cálido de impacto (amarillo/dorado `#FFD54F` o rojo alerta `#FF4B5C`) + 1 color frío de contraste (cian `#66E0FF` o verde éxito `#3CE398`).
- **Cero ruido decorativo innecesario:** todo lo que está en pantalla existe para explicar la frase que se está escuchando *en ese exacto segundo*.

### Pilar 3: ¿Cuándo usar personaje y cuándo NO?
Uno de los aprendizajes más críticos tras comparar nuestro v5 con `@unminutodeporques`:
- **Vídeos explicativos / ciencia / IA / sesgos:** **NO necesitan un monigote parado abajo.** Poner un personaje quieto mirando a cámara resta dinamismo y compite con la infografía. Lo que retiene es el **motion graphic puro** (espirales, chips, aviones con impactos, cohetes, globos terráqueos).
- **Vídeos de historias reales / anécdotas / negocios:** Sí funcionan los personajes, **PERO SOLO si están haciendo acciones físicas** (caminando, escuchando una turbina con la oreja pegada, empujando un carrito de pudines, flotando en gravedad cero, recogiendo dinero de un tren en marcha) y alternando constantemente con **planos macro de objetos** (facturas, bobinas, cronómetros, billetes).

### Pilar 4: Tono de narración (Ritmo de "amigo listo que te cuenta algo brutal")
- Voz clara, con cadencia firme y pausas estratégicas de **0.25s–0.4s** justo antes del dato clave o el giro.
- Sin introducciones tipo *"Hola chicos, hoy vamos a hablar de..."* (eso mata el 60% de la retención en el segundo 1).
- Frases cortas de 8–14 palabras. Sin subordinadas largas ni lenguaje académico pesado.

### Pilar 5: Curva de tensión (Open Loop → Escalada → Twist → Kicker)
El guion nunca cuenta la conclusión al principio; abre una **brecha de curiosidad** (*open loop*) que solo se cierra al final:
- **Mal:** *"En 1975 Gary Dahl vendió piedras en cajas con agujeros y ganó 15 millones."* (Ya contaste el "cómo", la gente se va en el segundo 4).
- **Bien:** *"Este hombre ganó 15 millones de dólares en seis meses vendiendo piedras de la calle."* (Sabes el **qué**, pero necesitas quedarte para saber el **cómo**).

### Pilar 6: Cierre diseñado para *Saves*, *Shares* y Comentarios
Los últimos 4 segundos no dicen "sígueme y dale like". En su lugar lanzan:
- Una **frase lapidaria guardable** (*"Nunca cobres por tu tiempo, cobra por lo que sabes"*, *"Quien controla la distribución, controla el juego"*), o
- Una **pregunta polarizante de 2 bandos** (*"¿A ti esto te da emoción o vértigo?"*, *"¿Tú comprarías una o te parece una locura?"*).

---

## 3. Cómo lo tradujimos al motor de `@viralclipstv` (Arquitectura v6)

| Patrón de `@unminutodeporques` | Implementación en `reel-studio` |
| :--- | :--- |
| Corte duro / punch cada 3–5s | Componente [`SceneCut`](../src/engine/SceneDirector.tsx) con transiciones `cut`, `zoomIn`, `zoomOut`, `slideUp`, `flash` (6–7 frames). |
| Metáfora visual literal por beat | 5 a 7 bloques `<SceneCut>` independientes por vídeo sincronizados con `*_BEATS` de `subtitles.ts`. |
| Explicativos sin monigote estático | 4 explicativos 100% motion graphics cinéticos (IA Exponencial, Google RSI, Paradoja del Avión, Efecto Overview). |
| Personajes vivos en historias | `<Stickman />` con `walkPhase`, `bodyLean`, `ArmPose` dinámico y expresiones (`steam`, `sweat`, `shoutO`, `bigSmile`) alternando con planos macro. |
| Audio profesional sin silencios muertos | Pipeline [`tools/voiceover_pipeline.py`](../tools/voiceover_pipeline.py) (`edge-tts` AlvaroNeural + EQ broadcast + cama musical con *ducking* automático). |
