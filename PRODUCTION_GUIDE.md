# 🎬 Guía Maestra de Producción Escalable — Reel Studio 2.5D + RTX (`@viralclipstv`)

> **Objetivo de este documento:** Permitir crear, animar, iluminar con WebGL2 RTX 2D y renderizar **cualquier nueva idea o trama viral** (fábulas con giro final, retos absurdos, historias con animales, explicadores tipo *"Fábrica de Stickmans"*) en **menos de 15 minutos**, reutilizando la arquitectura modular de `reel-studio` y manteniendo calidad de estudio de animación 2.5D en cada fotograma.

---

## Índice

1. [La Fórmula Narrativa Viral (Estructura de 5 Beats)](#1-la-fórmula-narrativa-viral-estructura-de-5-beats)
2. [Arquitectura del Proyecto](#2-arquitectura-del-proyecto)
3. [Cómo Crear un Nuevo Video en 10 Minutos (Paso a Paso)](#3-cómo-crear-un-nuevo-video-en-10-minutos-paso-a-paso)
4. [Catálogo Completo de Assets Reutilizables](#4-catálogo-completo-de-assets-reutilizables)
   - [Personajes Humanos (`src/assets/characters/`)](#41-personajes-humanos)
   - [Animales Articulados (`src/assets/animals/`)](#42-animales-articulados)
   - [Escenarios 2.5D Parallax (`src/assets/sets/`)](#43-escenarios-25d-parallax)
   - [Props y Efectos Visuales (`src/assets/props/`)](#44-props-y-efectos-visuales)
5. [Guía de Diseño: Cómo Crear Nuevos Assets con el Mismo Estilo 2.5D](#5-guía-de-diseño-cómo-crear-nuevos-assets-con-el-mismo-estilo-25d)
   - [Nuevos Personajes (Sombrero + Outfit + Preset)](#51-crear-un-nuevo-personaje-humano-en-3-minutos)
   - [Nuevos Animales Articulados](#52-crear-un-nuevo-animal-articulado)
   - [Nuevos Escenarios 2.5D con Parallax y Auto-DoF](#53-crear-un-nuevo-escenario-25d-con-parallax-y-auto-dof)
6. [Dominando el Motor 2.5D + WebGL2 RTX (`RtxShaderLayer`)](#6-dominando-el-motor-25d--webgl2-rtx)
7. [Los 12 Principios de Animación en Código (`src/engine/math.ts`)](#7-los-12-principios-de-animación-en-código)
8. [Dirección de Cámara, Ritmo y Auto-DoF](#8-dirección-de-cámara-ritmo-y-auto-dof)
9. [Audio, Voz en Off (TTS), Música y Sincronización de Subtítulos](#9-audio-voz-en-off-tts-música-y-sincronización-de-subtítulos)
10. [Control de Calidad Visual (QA) y Comandos de Renderizado](#10-control-de-calidad-visual-qa-y-comandos-de-renderizado)
11. [Banco de Ideas y Tramas Listas para Producir](#11-banco-de-ideas-y-tramas-listas-para-producir)
12. [Solución de Problemas Comunes (Troubleshooting) y Checklist Final](#12-solución-de-problemas-comunes-troubleshooting-y-checklist-final)
13. [Motor v3.0: Físicas (Telas, Pelo, Agua, Viscosos), Normal Maps PBR, Sombras Dinámicas y Shaders de Agua](#13-motor-v30-físicas-telas-pelo-agua-viscosos-normal-maps-pbr-sombras-dinámicas-y-shaders-de-agua)
14. [Motor v4.0: Técnicas de Largometraje (Klaus SSS, Suelo Mojado, Arcane Painterly, Niebla Atmosférica y Smear Frames)](#14-motor-v40-técnicas-de-largometraje-klaus-sss-suelo-mojado-arcane-painterly-niebla-atmosférica-y-smear-frames)

---

## 1. La Fórmula Narrativa Viral (Estructura de 5 Beats)

Los Reels con mayor retención en formato vertical (`720x1280`, 30fps, estilo `@unminutodeporques` / `@viralclipstv`) siguen siempre una arquitectura rítmica muy precisa de **25 a 65 segundos**:

| Beat | Tiempo típico | Duración (30fps) | Objetivo psicológico | Recursos visuales clave |
| :--- | :---: | :---: | :--- | :--- |
| **1. HOOK (El Trato Absurdo)** | `0s – 4s` | `0 – 120f` | Detener el scroll en 0.8s con una cifra o premio gigantesco y un antagonista misterioso. | `TopHatMan` + `Briefcase` abriéndose con `easeSpring` + billetes volando + `impactPulse` en el protagonista. |
| **2. SETUP (Aceptación)** | `4s – 7s` | `120 – 210f` | Establecer las reglas simples y el carisma del protagonista (o mascota). | Plano medio-corto con **Auto-DoF** (`zoom >= 1.5`) + `CardboardSign` (`¡TRATO HECHO!`) + sonrisa `happyArc`. |
| **3. ESCALADA EN 3 GOLPES** | `7s – 18s` | `210 – 550f` | Comedia visual pura: 3 obstáculos o trampas cada vez más absurdas (regla de 3). | Cambio de luz a `goldenHour`, caras rojas (`redness`), sudor (`sweat`), animales traviesos, macro planos (`zoom ~ 2.0`). |
| **4. CLÍMAX ATMOSFÉRICO** | `18s – 25s` | `550 – 740f` | Subida cinematográfica: el paso del tiempo culmina en una escena nocturna espectacular. | Transición a `midnightTungsten` + **God Rays WebGL2** reales desde farola/bombilla + `DustPuff` al soltar el premio. |
| **5. GIRO IRÓNICO VISUAL** | `25s – 30s` | `740 – 900f` | Recompensa inesperada que invita a **volver a ver el video** (*rewatch loop* + comentarios). | Easter egg plantado desde el frame 0 (ej. `Michi` vigilando en la fuente) que cobra sentido + `Starburst` + cartel remate (`TRATO: 50 / 50`). |

> **Regla de Oro de Retención:** Cada **2.5 a 4 segundos** debe ocurrir un cambio visual notable: un corte de cámara, un cambio de expresión facial, un prop que entra con rebote elástico (`easeOutBack`), o un cambio de iluminación (`day` → `goldenHour` → `night`). Nunca dejes un plano estático más de 4 segundos.

---

## 2. Arquitectura del Proyecto

Todo vive organizado en `/home/antigravity/reel-studio` con separación estricta entre **motor**, **librería de assets reutilizables** y **videos individuales**:

```text
reel-studio/
├── public/
│   └── videos/
│       ├── millon-sin-hablar/audio.m4a
│       └── el-trato-del-perro/audio.m4a     # Audios por video (cargados con staticFile)
├── src/
│   ├── Root.tsx                             # Registro central de todas las composiciones
│   ├── engine/                              # MOTOR REUTILIZABLE (no tocar por video)
│   │   ├── Camera.tsx                       # Viewport 720x1280, Camera, ParallaxLayer, useCamera
│   │   ├── SceneContext.tsx                 # Contexto reactivo de luz global (rim-lights, sombras, DoF)
│   │   ├── themes.ts                        # Presets de color-script y RTX (day, goldenHour, night, sepia)
│   │   ├── RtxShader.tsx                    # Shader WebGL2 GLSL ES 3.00 de 2 pasadas (God Rays + SDF Shadows)
│   │   ├── Lighting.tsx                     # Atmósfera 2D (sunbeams, pools nocturnos, sepia, flash, viñeta)
│   │   ├── math.ts                          # Curvas de easing, squash/stretch, blink, evalCamera, ruido
│   │   ├── palette.ts                       # Tokens maestros de tinta (#251D2B) y materiales
│   │   ├── types.ts                         # Interfaces TypeScript estrictas
│   │   ├── Subtitles.tsx                    # Subtítulos Montserrat ExtraBold con resaltado amarillo
│   │   └── Watermark.tsx                    # Marca de agua (@viralclipstv) con keyframes opcionales
│   ├── assets/                              # LIBRERÍA COMPARTIDA DE ASSETS 2.5D
│   │   ├── characters/                      # Rig articulado + caras + sombreros + ropa + presets
│   │   │   ├── CharacterRig.tsx
│   │   │   ├── Face.tsx
│   │   │   ├── Hats.tsx                     # OrangeCap, TopHat, BeretWithTufts, BowlHair, NeighborHair, BeanieHat
│   │   │   ├── Outfits.tsx                  # Oscar, TopHat, Paco, Customer, Neighbor, Hoodie
│   │   │   └── presets.tsx                  # Oscar, TopHatMan, Paco, Customer, Neighbor, Mateo
│   │   ├── animals/                         # Animales 2.5D articulados reactivos a luz
│   │   │   ├── Dog.tsx                      # Bruno (perro dorado expresivo)
│   │   │   ├── Cat.tsx                      # Michi (gato esmoquin con pajarita opcional)
│   │   │   └── Butterfly.tsx                # Mariposa animada 3D
│   │   ├── sets/                            # Escenarios 2.5D multi-plano con Parallax y Auto-DoF
│   │   │   ├── MarketStall.tsx              # Mercado (FRUTAS ÓSCAR / VERDURAS PACO)
│   │   │   ├── Produce.tsx                  # Cajas de madera y pirámides de frutas/verduras 3D
│   │   │   ├── EnvelopeStage.tsx            # Escenario macro de sobre lacrado + tarjeta Acepto
│   │   │   └── ParkSquare.tsx               # Plaza de parque europeo (día / atardecer / noche estrellada)
│   │   └── props/                           # Objetos interactivos y VFX reutilizables
│   │       ├── Briefcase.tsx                # Maletín de cuero 3D con billetes volando
│   │       ├── CardboardSign.tsx            # Cartel de cartón corrugado 3D personalizable
│   │       ├── ParkProps.tsx                # DogBone, VictorianLamp, ParkBench, StoneFountain
│   │       ├── WallClock.tsx                # WallClock + Pigeon (paloma volando o caminando)
│   │       ├── Effects.tsx                  # Starburst, ShoutWaves, DustPuff
│   │       ├── Radio.tsx, Calendar.tsx, Lightbulb.tsx, WaxEnvelope.tsx
│   └── videos/                              # CADA VIDEO ES UNA CARPETA AUTOCONTENIDA
│       ├── _boilerplate-template/           # Plantilla lista para clonar
│       ├── millon-sin-hablar/               # Video 1 (71.7s, 2153 frames)
│       └── el-trato-del-perro/              # Video 2 (30.0s, 900 frames, @viralclipstv)
├── tools/                                   # Scripts rápidos de QA (renderizado por lotes de stills)
└── out/                                     # Renders finales y carpetas de QA visual
```

---

## 3. Cómo Crear un Nuevo Video en 10 Minutos (Paso a Paso)

### Paso 1 — Duplica la plantilla base
Crea una nueva carpeta dentro de `src/videos/<slug-de-tu-video>/`:
```bash
mkdir -p src/videos/mi-nuevo-reel public/videos/mi-nuevo-reel
cp src/videos/_boilerplate-template/index.tsx src/videos/mi-nuevo-reel/index.tsx
```

### Paso 2 — Diseña el Guion y Tabla de Planos (*Shot Sheet*)
Antes de escribir JSX, divide la historia en bloques de frames a `30 fps` (ej. 30 segundos = `900 frames`):

```text
Shot 1 (f000..f119) — DAY         — Wide -> Push-in — Hook (Premio / Reto)
Shot 2 (f120..f209) — DAY         — Close-up (1.6x) — Aceptación + CardboardSign
Shot 3 (f210..f329) — GOLDEN HOUR — Medium (1.4x)   — Escalada 1
Shot 4 (f330..f439) — GOLDEN HOUR — Macro (2.0x)    — Escalada 2 (Auto-DoF)
Shot 5 (f440..f549) — GOLDEN HOUR — Medium (1.5x)   — Escalada 3 (Tensión máxima)
Shot 6 (f550..f659) — NIGHT RTX   — Wide (1.0x)     — Clímax bajo farola/bombilla
Shot 7 (f660..f739) — NIGHT RTX   — Medium (1.15x)  — Celebración / Salida antagonista
Shot 8 (f740..f899) — NIGHT RTX   — Tight (1.9x)    — Giro visual irónico + remate
```

### Paso 3 — Define los Subtítulos (`subtitles.ts`)
Usa la interfaz `SubtitleCue`. Resalta solo **1 o 2 palabras clave por bloque** con `highlight: true` (amarillo `#F7CF4E`):
```ts
import { SubtitleCue } from '../../engine/types';

export const MI_SUBTITLES: SubtitleCue[] = [
  {
    startFrame: 5,
    endFrame: 60,
    words: [
      { text: 'Le' },
      { text: 'ofrecieron' },
      { text: 'un' },
      { text: 'millón', highlight: true },
    ],
  },
];
```

### Paso 4 — Ensambla la Composición (`index.tsx`)
La anatomía estándar de cualquier composición en `reel-studio` tiene siempre estas **6 capas apiladas en orden**:

```tsx
<SceneLightProvider value={{ ...theme.sceneLight, keyX: keyWorldX, keyY: keyWorldY }}>
  <div style={{ position: 'relative', width: VIEW_W, height: VIEW_H, overflow: 'hidden', filter: 'contrast(1.06) saturate(1.1)' }}>
    {/* 1. Audio sincronizado */}
    <Audio src={staticFile('videos/mi-nuevo-reel/audio.m4a')} volume={0.9} />

    {/* 2. Escenario 2.5D + Personajes + Animales + Props dentro de <Camera> */}
    <Camera state={cam}>
      <ParkSquare timeOfDay={timeOfDay} frame={f} midground={...} onBench={...} foreground={...} />
    </Camera>

    {/* 3. Atmósfera 2D (oscurecimiento nocturno, rayos solares, sepia, viñeta) */}
    <LightingOverlay night={theme.night} bulbGlow={...} sunbeams={theme.sunbeams} vignette={theme.vignette} />

    {/* 4. Shader WebGL2 RTX de 2 pasadas (Sombras SDF + God Rays + Flare Anamórfico + Grano 35mm) */}
    <RtxShaderLayer lights={rtxLights} occluders={occluders} volumetric={theme.rtxVolumetric} shadowDepth={theme.rtxShadowDepth} />

    {/* 5. Marca de agua del canal */}
    <Watermark text="@viralclipstv" defaultX={74} defaultY={118} opacity={0.68} />

    {/* 6. Subtítulos dinámicos */}
    <Subtitles cues={MI_SUBTITLES} y={1088} fontSize={44} />
  </div>
</SceneLightProvider>
```

### Paso 5 — Registra la Composición en `src/Root.tsx`
```tsx
<Composition
  id="MiNuevoReel"
  component={MiNuevoReel}
  durationInFrames={900}
  fps={30}
  width={VIEW_W}
  height={VIEW_H}
  defaultProps={{
    showSubtitles: true,
    showWatermark: true,
    watermarkText: '@viralclipstv',
    rtxEnabled: true,
  }}
/>
```

### Paso 6 — Valida tipos, haz QA visual de todos los planos y renderiza
```bash
npm run typecheck
node tools/render_perro_showcase.mjs   # o duplícalo para tu Composition ID
npx remotion render src/index.ts MiNuevoReel out/mi_nuevo_reel.mp4 --concurrency=2
```

---

## 4. Catálogo Completo de Assets Reutilizables

### 4.1 Personajes Humanos — Estilo Firma «Polished Stickman 2.5D» (`src/assets/characters/presets.tsx`)

Todos comparten [`CharacterRig`](file:///home/antigravity/reel-studio/src/assets/characters/CharacterRig.tsx) en el **estilo firma de `@viralclipstv`**:
- **Cabeza blanca esculpida tipo porcelana/marshmallow** (`buildStickmanHeadPath`) con **cel-shading direccional en 2 pasos** (`#C8C1D8`), brillo superior especular, **rim-light reactivo a la luz clave** y **Contact AO** bajo la barbilla.
- **Ojos expresivos altos con doble destello corneal**, extremidades limpias con *rim-light* y **zapatos cartoon esculpidos en forma de "D"** con reflejo en la puntera.

| Preset | Rol típico | Aspecto | Anclaje de pies (`footY`) |
| :--- | :--- | :--- | :---: |
| `Oscar` | Tendero / Protagonista entusiasta | Gorra naranja 3D con lápiz de carpintero, camisa de cuadros, delantal crema | `showLegs: false` (detrás de mostrador) |
| `TopHatMan` | Millonario misterioso / Antagonista de apuestas | Chistera de seda negra 3D, esmoquin satinado y pajarita roja | `y + 305 * scale` |
| `Paco` | Rival gruñón / Vecino escéptico | Boina de lana, gafas con reflejo animado (`glassesGlint`), camisa granate, delantal vaquero | `y + 283 * scale` |
| `Customer` | Cliente / Transeúnte | Pelo castaño 3D, camiseta de rayas naranja/blanco | `y + 285 * scale` |
| `Neighbor` | Vecino curioso / Pescadero | Bigote clásico, pelo lateral, jersey azul | `y + 240 * scale` |
| `Mateo` | Protagonista joven / Dueño de mascota | Gorro beanie de punto mostaza + sudadera teal 3D con cordones | `y + 292 * scale` |
| `Einstein` | Científico / Genio carismático | Pelo blanco alborotado 3D, chaqueta de tweed con pajarita y bigote (`disguisedAsChauffeur`) | `y + 292 * scale` |
| `Chauffeur` | Chofer ingenioso | Uniforme azul marino de botones dorados y gorra con visera (`disguisedAsEinstein`) | `y + 292 * scale` |
| `UniversityProfessor` | Académico / Experto | Chaqueta tweed pizarra, gafas y gesto inquisitivo | `y + 285 * scale` |

**Expresiones faciales disponibles en `pose.face` (`FaceConfig`):**
- **`eyes`**: `'normal' | 'wide' | 'squint' | 'happyArc' | 'closedLine' | 'angry' | 'xPain' | 'skeptical' | 'sad' | 'sideRight' | 'sideLeft' | 'winkRight' | 'winkLeft'`
- **`brows`**: `'none' | 'neutral' | 'raised' | 'furrowed' | 'sad' | 'skeptical' | 'skepticalRight' | 'pacoWhite' | 'pacoAngry'`
- **`mouth`**: `'smile' | 'bigSmile' | 'openO' | 'shoutO' | 'flat' | 'frown' | 'sadArc' | 'smirk' | 'smirkLeft' | 'zipped' | 'zipping' | 'gritted' | 'sneezePuff' | 'smallO' | 'biteFist' | 'none'`
- **Extras emocionales:** `blush` (`0..1`), `redness` (`0..1`), `sweat` (`boolean`), `steam` (`boolean`), `glasses` (`boolean`), `glassesGlint` (`0..1`), `mustache` (`boolean`).

---

### 4.2 Animales Articulados (`src/assets/animals/` y `WallClock.tsx`)

| Componente | Archivo | Props clave de actuación | Anclaje al suelo |
| :--- | :--- | :--- | :---: |
| `Dog` ("Bruno") | `animals/Dog.tsx` | `eyes`: `'normal' \| 'puppyWide' \| 'happyArc' \| 'crossed' \| 'clenched' \| 'smug'`<br>`mouth`: `'pant' \| 'smile' \| 'sealed' \| 'puffed' \| 'smirk' \| 'drool'`<br>`tailWag` (`0..2`), `pawRaise` (`0..1`), `pawProp`, `blush`, `redness`, `sweat`, `squash`, `headTilt` | `y + 76 * scale` |
| `Cat` ("Michi") | `animals/Cat.tsx` | `eyes`: `'smug' \| 'normal' \| 'happyArc' \| 'wide'`<br>`tailSwish` (`0..2`), `hasBowtie` (`boolean`), `pawRaise` (`0..1`), `squash`, `headTilt` | `y + 62 * scale` |
| `Butterfly` | `animals/Butterfly.tsx` | `x`, `y`, `scale`, `color` (hex), `frame` (aleteo 3D + flotación automática) | Centro `(x, y)` |
| `Pigeon` | `props/WallClock.tsx` | `x`, `y`, `scale`, `flipX`, `flying` (`boolean`), `frame` (aleteo rápido al volar) | Patas en `y + 15 * scale` |

---

### 4.3 Escenarios 2.5D Parallax (`src/assets/sets/`)

| Escenario | Slots de profundidad | Modos / Props | Puntos de referencia clave |
| :--- | :--- | :--- | :--- |
| **`MarketStall`** | `behindCounter`, `onCounter`, `inFrontOfCounter` | `variant: 'oscar' \| 'paco'`, `signText`, `calendarDay`, `radioPlaying`, `showCounterPyramids`, `showNeighbor`, `isNight`, `lightbulbOn`, `lightbulbSway` | Mostrador superior en `y = 744`; Bombilla colgante en `(186, 252)`; Personaje detrás en `(202, 662)`. |
| **`ParkSquare`** | `midground` (fuente), `onBench` (banco), `foreground` (plaza) | `timeOfDay: 'day' \| 'goldenHour' \| 'night'`, `lampsLit`, `frame` | Suelo de adoquines `y = 849+`; Fuente en `(360, 868)` (borde del estanque `y = 764`); **Farola Victoriana en `(92, 920)` con linterna exacta en `(92, 363)`**; Banco en `(215, 992)` (asiento `y = 928`). |
| **`LectureHall`** | `LectureHallBackdrop`, `LecturePodium`, `AuditoriumForegroundSeats` | `mood: 'golden' \| 'dramatic' \| 'spotlight'`, `spotlightX`, `equationHighlight`, `frame` | Pizarra con `E = mc²`, atril en `(360, 962)`, butacas rojas en primer plano `y = 1175`. |
| **`EnvelopeStage`** | `cardContent` / `cardText` | Macro nocturno desenfocado con sobre lacrado que se abre, brillo metálico y tarjeta deslizándose | Ideal para contratos, apuestas escritas, cartas secretas o cheques. |

---

### 4.4 Props y Efectos Visuales (`src/assets/props/`)

- **`Briefcase`**: `open` (`0..1`), `flyingBillsFrame` (explosión de 8 billetes de 50€ con rotación 3D), `pinchedBill`, `frame` (destellos).
- **`CardboardSign`**: `lines: string[]`, `accentLineIndex` (pinta esa línea en rojo marcador `#C42624`), `width`, `height`, `fontSize`, `rotate`, `showGripHands`.
- **`AcademicProps`**: `FormulaQuestionBubble` (burbuja con integral cuántica), `ChalkStick` (tiza blanca en mano), `ApplauseBurst` (explosión de estrellas doradas).
- **`DogBone`**: Hueso 3D brillante (`x, y, scale, rotate`), ideal para pasar dentro de `leftHandProp` o `rightHandProp` de cualquier personaje.
- **`VictorianLamp` / `ParkBench` / `StoneFountain`**: Reutilizables por separado en cualquier plaza, calle o jardín futuro.
- **`WallClock`**: Reloj analógico con manecillas exactas (`hour`, `minute`) para elipsis de tiempo rápidas.
- **`Calendar`**: Calendario arrancable día por día (`day`).
- **`Radio`**: Radio vintage animada con notas musicales flotantes (`playing`).
- **`Effects.tsx`**:
  - `Starburst`: Destello estelar dorado afilado (impactos, chocar los cinco, revelaciones).
  - `ShoutWaves`: Ondas concéntricas de grito/ladrido.
  - `DustPuff`: Nube de polvo cómica al golpear un maletín, aterrizar un salto o soltar una caja (`progress: 0..1`).

---

## 5. Guía de Diseño: Cómo Crear Nuevos Assets con el Mismo Estilo 2.5D

Para que cualquier asset nuevo parezca salido exactamente del mismo estudio (estilo *"Polished Stickman 2.5D + Tinta Firme"*), respeta estas **5 reglas visuales inquebrantables**:

1. **Tinta Maestra (`PALETTE.ink = '#251D2B'`):** Nunca uses `#000000` puro. Los contornos de personajes y animales llevan `stroke={INK}` con `strokeWidth` entre `6.5` y `8.5` (y `3.5–4.5` en props/escenario) + `strokeLinejoin="round"` y `strokeLinecap="round"`.
2. **Volumen Esférico 3D, Nunca Colores Planos:** Todo volumen principal (cabezas, cuerpos, copas de árboles, fruta, cuero) usa `<radialGradient>` o `<linearGradient>` de 3 paradas (luz especular cálida → tono medio saturado → sombra profunda fría/cálida).
3. **Reactividad a `useSceneLight()`:** Todo personaje o animal nuevo debe leer `const sceneLight = useSceneLight()` para desplazar el foco de su gradiente (`cx`) hacia `(keyX, keyY)` y pintar el halo de **rim-light** dentro de un `<clipPath>`. Así funcionará automáticamente de día, al atardecer y de noche sin tocar nada.
4. **Sombra de Contacto Anclada:** Todo elemento apoyado en el suelo o mesa lleva debajo un `<ellipse fill="#18101C" opacity={0.22..0.28} />` justo en la base de contacto.
5. **IDs de `<defs>` Únicos:** Si un componente puede aparecer dos veces en escena (o en distintos frames), prefija sus IDs SVG con `uid = \`nombre-${Math.round(x)}-${Math.round(y)}\`` para evitar colisiones de gradientes/clipPaths en el DOM.

### 5.1 Crear un Nuevo Personaje Humano en 3 Minutos
Solo añade 3 piezas y ya hereda todo el rig, física, manos, parpadeo y RTX:
1. Añade su sombrero o peinado en `src/assets/characters/Hats.tsx` (acepta `{ turnOffset, lagY }`).
2. Añade su ropa en `src/assets/characters/Outfits.tsx` (se renderiza dentro del `clipPath` del torso `[-75..75, -110..110]`).
3. Expórtalo como Preset en `src/assets/characters/presets.tsx`:
```tsx
export const Chef: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="chef"
    pose={{ showLegs: true, ...pose }}
    outfit={<ChefOutfit />}
    hat={({ turnOffset, lagY }) => <ChefToque turnOffset={turnOffset} lagY={lagY} />}
    torsoW={148}
    torsoH={215}
    headRx={94}
    headRy={84}
    blinkPhase={51}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);
```

### 5.2 Crear un Nuevo Animal Articulado
Crea `src/assets/animals/<Animal>.tsx` siguiendo la plantilla de `Dog.tsx` o `Cat.tsx`:
- Raíz `<g transform="translate(x, y + bodyBob) scale(flipX ? -scale : scale, scale)">`
- Envoltura de `squash & stretch` anclada a las patas: `<g transform="translate(0, baseH) scale(sqX, sqY) translate(0, -baseH)">`
- Movimiento secundario autónomo con `frame`: cola (`Math.sin(frame * speed)`), orejas/alas con rebote, `autoBlink(frame)`.
- Mínimo 4 estados de ojos (`normal`, `wide`, `happyArc`, `smug/clenched`) para comedia instantánea.

### 5.3 Crear un Nuevo Escenario 2.5D con Parallax y Auto-DoF
Crea `src/assets/sets/<SetName>.tsx` dividido en **3 planos Z** (como `ParkSquare.tsx` y `MarketStall.tsx`):
- **Plane 0 (`<ParallaxLayer depth={-0.10}>`):** Cielo, nubes/estrellas, montañas o silueta de ciudad.
- **Plane 1 (`<ParallaxLayer depth={-0.045}>`):** Árboles, edificios medios, vallas o paredes traseras.
  - Envuelve Plane 0 + Plane 1 en un `<g filter={bgBlur > 0.05 ? \`url(#${dofId})\` : undefined}>` donde `bgBlur` se activa automáticamente cuando `cam.zoom > 1.38`. ¡Esto genera **bokeh óptico cinematográfico** en cada primer plano!
- **Plane 2 (`depth = 0`, siempre nítido):** Suelo, mobiliario principal y slots `{midground}`, `{foreground}`.

---

## 6. Dominando el Motor 2.5D + WebGL2 RTX

El realismo cinematográfico proviene de combinar **3 sistemas sincronizados**:

### A. `LIGHTING_THEMES` (`src/engine/themes.ts`)
Elige un preset listo para usar:
- `'daylightMarket'` — Mañana luminosa, rayos solares suaves, rim crema + back-rim celeste.
- `'goldenHour'` — Atardecer dorado cálido, rayos ámbar largos, flare anamórfico sutil.
- `'midnightTungsten'` — Noche estrellada con foco cálido de tungsteno + contra-luz azul lunar + **God Rays WebGL2 intensos**.
- `'midnightDark'` — Noche profunda azulada de suspenso antes de encender la luz.
- `'sepiaMemory'` — Flashback cinematográfico cálido con grano 35mm reforzado.

### B. Sincronizar Coordenadas Mundo → Pantalla para `RtxShaderLayer`
`RtxShaderLayer` dibuja en espacio de pantalla (`0..720`, `0..1280`). **SIEMPRE** convierte las coordenadas de tus luces (farolas, bombillas, maletines, explosiones) y oclusores (cabezas de personajes) usando la cámara actual `cam`:

```ts
function worldToScreen(wx: number, wy: number, cam: { cx: number; cy: number; zoom: number }): [number, number] {
  return [(wx - cam.cx) * cam.zoom + VIEW_W / 2, (wy - cam.cy) * cam.zoom + VIEW_H / 2];
}
```
Así, cuando la cámara hace *zoom* o *pan*, los **God Rays** siguen naciendo exactamente del cristal de la farola y las sombras SDF ray-marched siguen proyectándose con precisión física detrás de cada personaje.

### C. Límites y Parámetros de `RtxShaderLayer`
- Hasta **4 luces simultáneas** (`lights`: `x, y, color [r,g,b], intensity, radius, anamorphic`).
  - *Truco Pro:* En noche, pon siempre **1 luz principal cálida** `[1.0, 0.84, 0.44]` (farola/bombilla) + **1 luz secundaria azul lunar** `[0.28, 0.52, 1.0]` desde el lado opuesto + **1 luz de acento dorado** `[1.0, 0.80, 0.28]` cuando se abre un maletín o salta un `Starburst`.
- Hasta **6 oclusores SDF** (`occluders`: `{ x, y, r }`) centrados en las cabezas/cuerpos principales para tallar haces de luz volumétricos reales.
- **No tocar `preserveDrawingBuffer: true` ni `useLayoutEffect`**: garantizan renderizado determinista fotograma a fotograma en Remotion con **cero parpadeos**.

---

## 7. Los 12 Principios de Animación en Código (`src/engine/math.ts`)

Nunca animes nada con interpolación lineal aburrida. Usa las funciones del motor:

| Principio de Animación | Helper del Motor | Ejemplo práctico |
| :--- | :--- | :--- |
| **Respiración viva (Idle)** | `breathe(f, speed, amp, phase)` | `bodyBob: breathe(f, 0.15, 2.5)` (desfasado por personaje con `phase`) |
| **Rebote elástico / Pop** | `easeOutBack(t)` | Entrada de `CardboardSign`, `Starburst` o props sorpresa |
| **Muelle físico real** | `easeSpring(t, stiffness, damping)` | Apertura de la tapa del `Briefcase` o chocar los cinco (`pawRaise`) |
| **Squash & Stretch de impacto** | `impactPulse(f, hitFrame, dur, amp)` | Aplastamiento al caer un maletín (`+0.12`), estiramiento al saltar (`-0.14`) |
| **Anticipación y desaceleración** | `easeInOut(t)` / `easeOut(t)` | Caminatas, saltos parabólicos (`-Math.sin(t * Math.PI) * jumpHeight`) |
| **Parpadeo orgánico** | `autoBlink(f, period, offset)` | Automático en `CharacterRig`, `Dog` y `Cat` |
| **Giro 2.5D de cabeza** | `headTurn` (`-1..1`) | Desplaza rasgos faciales, sombrero y orejas con paralaje esférico |
| **Tensión / Temblor cómico** | `Math.sin(f * 3.8) * amp` | Cuando un personaje aguanta la risa, un estornudo o un ladrido |
| **Cámara táctil (Camera Shake)** | `cam.shake` | `shake: 6.5` durante 12 frames en golpes fuertes o revelaciones |

---

## 8. Dirección de Cámara, Ritmo y Auto-DoF

`CAMERA_KEYFRAMES` usa `evalCamera(f, CAMERA_KEYFRAMES)`:
- **Corte seco (Jump Cut / Cambio de plano):** Coloca dos keyframes en frames consecutivos (`frame: 119` y `frame: 120`). La cámara salta instantáneamente sin arrastre.
- **Push-in dramático:** Durante un mismo plano (ej. `f120 → f209`), aumenta suavemente `zoom` en `+0.08` a `+0.18` con `ease: 'easeInOut'`. Mantiene la sensación cinematográfica viva incluso cuando los personajes solo hablan o reaccionan.
- **Activación automática de Auto-DoF:** En `ParkSquare` y `MarketStall`, cualquier plano con `zoom > 1.38` activa automáticamente el desenfoque gaussiano óptico en los planos lejanos (`Plane 0` y `Plane 1`) dejando a los protagonistas en `Plane 2` completamente nítidos.

---

## 9. Audio, Voz en Off (TTS), Música y Sincronización de Subtítulos

### Flujo recomendado para producción real en `@viralclipstv`
1. **Genera primero la locución (Voiceover):**
   - Usa ElevenLabs, OpenAI TTS o Edge-TTS en español con ritmo ágil (velocidad `1.08x – 1.15x`, sin silencios muertos mayores a `0.25s`).
2. **Extrae timestamps exactos de palabras** (con Whisper o el JSON de alineación de ElevenLabs) y convierte segundos a frames: `frame = Math.round(seconds * 30)`.
3. **Mezcla Música + SFX + Voz con `ffmpeg`** en un único `audio.m4a` (`44.1kHz`, `192kbps`):
   - Voz en off: `0 dB` (clara y protagonista).
   - Música pizzicato/marimba/cinemática: `-16 dB` a `-19 dB` (*ducking* bajo la voz).
   - SFX clave (apertura de maletín, pop de cartel, ladrido contenido, golpe de premio, *high-five*): `-4 dB` alineados al frame exacto del `impactPulse`.
4. Coloca el archivo final en `public/videos/<slug>/audio.m4a` y cárgalo con `<Audio src={staticFile('videos/<slug>/audio.m4a')} />`.

---

## 10. Control de Calidad Visual (QA) y Comandos de Renderizado

### Regla Obligatoria de QA antes de Renderizar el MP4 Completo
Nunca lances un render completo de 900–2000 frames a ciegas. **Renderiza siempre primero 8–12 fotogramas clave (1 por plano)** en ~20 segundos e inspecciónalos visualmente:

```bash
# 1. Validar tipos TypeScript (0 errores obligatorio)
npm run typecheck

# 2. Renderizar fotogramas clave de todos los planos en ~20 segundos
node tools/render_perro_showcase.mjs

# 3. Revisar visualmente en out/perro_showcase/:
#    - ¿Algún personaje flota o corta el suelo?
#    - ¿Los subtítulos tapan la boca o un cartel?
#    - ¿La marca de agua @viralclipstv es legible y limpia?
#    - ¿Los God Rays RTX nacen del punto exacto de la luz?
```

### Comandos de Renderizado (Optimizados para esta VM de 2 núcleos)
> ⚠️ **Importante:** En entornos de 2 CPU cores, usa siempre `--concurrency=2` (valores mayores provocan error de validación de Remotion).

```bash
# Renderizar un clip corto de prueba de movimiento (ej. los últimos 6 segundos = frames 720..899)
npx remotion render src/index.ts ElTratoDelPerro out/el_trato_del_perro_preview.mp4 \
  --frames=720-899 --concurrency=2 --crf=18 --browser-executable=/usr/bin/google-chrome

# Renderizar el video completo en calidad máxima (720x1280 @ 30fps, H.264 + AAC)
npx remotion render src/index.ts ElTratoDelPerro out/el_trato_del_perro.mp4 \
  --concurrency=2 --crf=18 --browser-executable=/usr/bin/google-chrome

# Renderizar un único fotograma rápido para depurar un frame específico
npx remotion still src/index.ts ElTratoDelPerro out/debug_f845.png \
  --frame=845 --browser-executable=/usr/bin/google-chrome
```

---

## 11. Banco de Ideas y Tramas Listas para Producir (`@viralclipstv`)

Todas estas ideas se pueden montar en **<15 minutos** reutilizando `ParkSquare`, `MarketStall`, `TopHatMan`, `Oscar`, `Mateo`, `Paco`, `Dog`, `Cat`, `Pigeon`, `Briefcase` y `CardboardSign`:

1. **«El Gato que Votó por el Rival»** *(Escenario: `MarketStall`)* — Paco y Óscar se juegan el mercado a ver a qué puesto entra primero `Michi`. El gato ignora el pescado caro de Paco y entra en Frutas Óscar… porque Óscar tenía una caja de cartón vacía (`WoodenCrate`).
2. **«100.000€ si No Miras el Teléfono»** *(Escenario: `ParkSquare`)* — `TopHatMan` reta a `Mateo` en el banco del parque. Las palomas (`Pigeon`), `Bruno` y un vendedor intentan distraerlo; gana el millón al anochecer… y el giro es que el móvil llevaba sin batería desde el minuto 0.
3. **«La Paloma Más Lista de la Plaza»** *(Escenario: `ParkSquare`)* — `Pigeon` intercambia monedas brillantes perdidas por comida hasta que descubre los billetes de 50€ del `Briefcase` de `TopHatMan`.
4. **«El Trato del Caracol Inmortal»** *(Escenario: `ParkSquare` + `EnvelopeStage`)* — Clásico viral de *Fábrica de Stickmans*: un millón hoy, pero un caracol te persigue para siempre. Solo necesitas crear el asset `Snail.tsx` (50 líneas siguiendo la guía de la sección 5.2).
5. **«El Vendedor que Solo Decía la Verdad»** *(Escenario: `MarketStall`)* — `Oscar` pone carteles brutales (`CardboardSign`: `"MANZANAS FEAS PERO DULCES"`) y crea una cola gigante frente a `Paco` rabioso.

---

## 12. Solución de Problemas Comunes (Troubleshooting) y Checklist Final

| Síntoma | Causa típica | Solución exacta |
| :--- | :--- | :--- |
| Error `concurrency is set higher than CPU cores` | Remotion detecta 2 núcleos en la VM | Pasar siempre `--concurrency=2` en `npx remotion render`. |
| Un personaje aparece «flotando» o cortado | `pose.y` no compensa `footY` | Usar `pose.y = sueloY - footY * scale` (ver tabla de anclajes en sección 4.1 y 4.2). |
| Los God Rays RTX no coinciden con la farola al hacer zoom | Se pasaron coordenadas de mundo en lugar de pantalla | Convertir con `worldToScreen(wx, wy, cam)` antes de pasar `lights` y `occluders` a `RtxShaderLayer`. |
| Un prop o pajarita queda oculto detrás de una cabeza | Orden de pintado SVG (painter's algorithm) | Renderizar el prop/accesorio **después** del grupo de la cabeza o en una capa superior (`foreground`). |
| Un gradiente o `clipPath` falla al duplicar un animal/personaje | Colisión de `id` en `<defs>` | Prefijar siempre los IDs con `uid = \`asset-${Math.round(x)}-${Math.round(y)}\``. |
| Los subtítulos tapan a un personaje bajo (perro/gato) | `y` de `<Subtitles>` coincide con el personaje | Ajustar `y={1088}` (zona inferior segura de adoquines) o `y={888}` según el escenario. |

### Checklist Exprés antes de Publicar en `@viralclipstv`
- [ ] `npm run typecheck` pasa con **0 errores**.
- [ ] Todos los planos fueron revisados visualmente con script de stills por lotes (`tools/render_*_showcase.mjs`).
- [ ] Un clip de prueba en movimiento de 4–6 segundos (`--frames=...`) fue revisado a `30 fps` confirmando **cero parpadeos WebGL**, **audio sincronizado** y **transiciones suaves**.
- [ ] Marca de agua **`@viralclipstv`** visible y legible en zona segura superior (`x: 74, y: 118`).
- [ ] Todos los assets nuevos quedaron guardados en `src/assets/` (nunca hardcodeados dentro de `src/videos/`).

---

## 13. Motor v3.0: Físicas (Telas, Pelo, Agua, Viscosos), Normal Maps PBR, Sombras Dinámicas y Shaders de Agua

El motor **Reel Studio v3.0** incorpora simulación física determinista por fotograma, iluminación por mapas de normales PBR en tiempo real, sombras dinámicas proyectadas por bombillas oscilantes, shader WebGL2 interactivo para agua y postprocesado cinematográfico **CinemaFX**.

### 13.1 Sombras Dinámicas en Pared según la Bombilla + PBR Normal-Map Rim-Light
- **Automático en `Camera`, `CharacterRig`, `Dog` y `Cat`:**
  - [`Camera`](file:///home/antigravity/reel-studio/src/engine/Camera.tsx) inyecta automáticamente [`<PbrWorldDefs />`](file:///home/antigravity/reel-studio/src/engine/PbrMaterials.tsx), que expone texturas PBR reactivas a la luz viva (`url(#pbr-ceramic-sheen)`, `url(#pbr-fabric-weave)`, `url(#pbr-wood-bump)`, `url(#pbr-stone-bump)`).
  - [`CharacterRig`](file:///home/antigravity/reel-studio/src/assets/characters/CharacterRig.tsx), [`Dog`](file:///home/antigravity/reel-studio/src/assets/animals/Dog.tsx) y [`Cat`](file:///home/antigravity/reel-studio/src/assets/animals/Cat.tsx) calculan un filtro local `<feSpecularLighting>` + `<fePointLight>` sobre el mapa de altura esférico de su propia silueta, generando **normal-map rim-light físico píxel a píxel** que rota automáticamente con la bombilla o farola.
  - Cuando `showLegs={false}` (personajes junto a una pared) o usando [`<DynamicWallShadow>`](file:///home/antigravity/reel-studio/src/engine/PbrMaterials.tsx), la sombra proyectada en la pared **pivota, se estira en perspectiva (`skewX`, `scale`) y suaviza su penumbra** en función de `(keyX, keyY)` de la bombilla colgante.

### 13.2 Motor de Físicas Deterministas 2D (`src/engine/physics/`)
Todas las físicas son **100% deterministas dado `frame`** (cero parpadeos al renderizar en paralelo en Remotion):

| Subsistema | Componente / Función | Archivo | Uso típico |
| :--- | :--- | :--- | :--- |
| **Telas 2D Verlet** | `ClothBanner`, `ClothScarf`, `simulateClothGrid` | `engine/physics/Cloth.tsx`, `verlet.ts` | Banderas, capas, bufandas, cortinas, banderines con pliegues que captan luz viva según su inclinación. |
| **Pelos y Cuerdas Verlet** | `PhysicsHair`, `PhysicsCord`, `simulateVerletChain` | `engine/physics/Hair.tsx`, `verlet.ts` | Melenas multicapa con colisión esférica contra la cabeza (`collider`), coletas, cordones de sudadera y colas. |
| **Agua y Ondas 2D** | `LiquidSurface`, `SplashEmitter`, `evalFluidWaveY` | `engine/physics/Fluid.tsx`, `verlet.ts` | Estanques, peceras, charcos, fuentes con ondas dispersivas, espuma de cresta, reflejos de luz y gotas balísticas. |
| **Líquidos Viscosos (Metaballs)** | `ViscousBlob` | `engine/physics/Fluid.tsx` | Miel, slime, cera derretida, mermelada o lava con efecto *gooey metaball* real (cuellos elásticos que estiran, se rompen y gotean con brillo especular). |

Ejemplo rápido de uso combinado:
```tsx
<ClothBanner x={44} y={195} width={158} height={78} frame={f} wind={1.4} showPole label="RTX v3" />
<PhysicsHair x={248} y={505} frame={f} strands={6} collider={{ x: 248, y: 562, r: 86 }} />
<ViscousBlob x={548} y={404} frame={f} color="#F5A623" viscosity={0.78} drips={4} />
<LiquidSurface x={60} y={974} width={600} height={158} frame={f} waveAmp={9} />
<SplashEmitter x={245} y={972} frame={f} loopPeriod={36} count={10} />
```

### 13.3 Shader WebGL2 de Agua Cristalina y Refracción Óptica (`src/engine/WaterShader.tsx`)
[`<WaterShaderLayer>`](file:///home/antigravity/reel-studio/src/engine/WaterShader.tsx) + [`<LiquidSurface>`](file:///home/antigravity/reel-studio/src/engine/physics/Fluid.tsx) combinan volumen translúcido limpio con física óptica real en GLSL ES 3.00:
- **Volumen cristalino con menisco 3D:** deja ver claramente el fondo sumergido (piedras, arena, azulejos, plantas) con gradiente de profundidad translúcido y borde luminoso.
- **Refracción por Ley de Snell (`n = 1.333`):** los haces de luz de cada bombilla o farola se doblan al entrar en el agua y atraviesan el volumen como rayos subacuáticos sedosos que siguen la luz en tiempo real.
- **Cáusticas prismáticas suaves en el fondo (`silkyCaustic` + dispersión R/G/B):** concentradas delicadamente en el lecho inferior sin ensuciar la transparencia del volumen.
- **Ondas concéntricas (`ripples`) + oclusión limpia (`occludeRects`)** para que los objetos en primer plano nunca se mezclen con el shader.

### 13.4 Cinematografía Selectiva y Partículas (`src/engine/CinemaFX.tsx`)
[`<CinemaFXLayer>`](file:///home/antigravity/reel-studio/src/engine/CinemaFX.tsx) añade automáticamente sobre cualquier video:
- **Depth of Field Selectivo de 3 Planos** en todos los primeros planos (`zoom > 1.22`): Fondo desenfocado (`MarketStall`/`ParkSquare`) → Sujeto nítido → Bokeh cálido en primer plano (`foregroundBokeh`).
- **Partículas ambientales vivas (`particles`)**: `'fireflies'` (luciérnagas pulsantes), `'pollen'` (polen solar), `'petals'` (pétalos cayendo), `'rain'` (lluvia estilizada).
- **Halación óptica 35mm (`halation`)**, dispersión cromática sutil en bordes (`chromaticEdge`) y barras anamórficas opcionales (`cinemaBars`).

### 13.5 Demo Técnica Interactiva (`EngineV3Showcase`)
Para probar o inspeccionar todas las físicas y shaders a la vez:
```bash
node tools/render_v4_showcase.mjs
npm run render:v3
```

---

## 14. Motor v4.0: Técnicas de Largometraje (Klaus SSS, Suelo Mojado, Arcane Painterly, Niebla Atmosférica y Smear Frames)

El motor **v4.0** añade una capa completa de **look de cine de animación** inspirada en *Klaus*, *Arcane*, *Spider-Verse* y *Studio Ghibli*:

| Técnica de Estudio | Módulo / Prop | Qué aporta visualmente |
| :--- | :--- | :--- |
| **Reflejos de Suelo Mojado WebGL2** | [`CinemaPostShaderLayer`](file:///home/antigravity/reel-studio/src/engine/CinemaPostShader.tsx) (`wetFloorY`, `wetness`) | Refleja verticalmente con ondas de charco las farolas, bombillas, luna y maletines sobre adoquines y baldosas nocturnas. |
| **Textura Pictórica Selectiva en Sombras + LUT Fílmico** | [`CinemaPostShaderLayer`](file:///home/antigravity/reel-studio/src/engine/CinemaPostShader.tsx) (`painterlyShadows`, `grade`: `'arcaneNoir' \| 'kodak2383' \| 'ghibliPastel' \| 'tealOrange'`) | Aplica grano de papel gouache + *cross-hatching* artesanal a 12fps **solo en zonas de sombra**, con sombras coloreadas azul/índigo y *roll-off* ACES en luces. |
| **Polvo Óptico en Lente (*Lens Dirt*)** | [`CinemaPostShaderLayer`](file:///home/antigravity/reel-studio/src/engine/CinemaPostShader.tsx) (`lensDirt`) | Ilumina motas micro-bokeh sutiles sobre el cristal de la cámara cuando un foco potente brilla de frente. |
| **Subsurface Scattering (*Klaus SSS*) + Tinta Reactiva + Rebote de Color** | [`SceneContext.tsx`](file:///home/antigravity/reel-studio/src/engine/SceneContext.tsx) (`sssIntensity`, `bounceColor`, `bounceIntensity`) | Brillo coral cálido translúcido en orejas de perro/gato, línea de tinta que se calienta en el borde iluminado y rebote inferior de color (agua turquesa o maletín dorado) bajo barbillas y cuerpos. |
| **Perspectiva Atmosférica + Foreground Framing** | [`DepthHazeLayer`](file:///home/antigravity/reel-studio/src/engine/DepthAtmosphere.tsx) + [`ForegroundFrame`](file:///home/antigravity/reel-studio/src/engine/DepthAtmosphere.tsx) | Niebla cromática entre planos Z lejanos + ramas/siluetas desenfocadas en `depth: +0.18` cruzando por delante de la cámara. |
| **Vapor Iluminado, Hojas Interactivas y *Smear Frames*** | [`VolumetricSteam`](file:///home/antigravity/reel-studio/src/engine/physics/Atmosphere.tsx), [`InteractiveLeaves`](file:///home/antigravity/reel-studio/src/engine/physics/Atmosphere.tsx), [`SmearTrail`](file:///home/antigravity/reel-studio/src/engine/physics/Atmosphere.tsx) | Vapor que brilla por dentro al acercarse a la luz, hojas en el suelo que se levantan en remolino ante impactos/pasos y estelas de movimiento *Spider-Verse* en golpes rápidos. |

---

*Generado para el estudio escalable `reel-studio` — canal **`@viralclipstv`**.*
