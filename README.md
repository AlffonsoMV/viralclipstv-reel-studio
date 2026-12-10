# Reel Studio — `@viralclipstv` 2.5D + WebGL2 RTX Stickman Engine

Programmatic, scalable 2.5D animated Reels studio built with **Remotion + React + SVG + WebGL2 RTX Shaders + Crystalline Water + Verlet Physics** featuring our signature **Polished Stickman** character style (`720×1280 @ 30fps`).

## Playbooks de Viralidad, Skip Rate y Guiones (`docs/`)

Documentación completa (lista para creadores y agentes de IA) para replicar y escalar vídeos de alto rendimiento:

- [**Análisis `@unminutodeporques` (Reward Model de Views)**](docs/ANALISIS_UNMINUTODEPORQUES.md) — Qué hace que sus vídeos lleguen a 1M–5M views y cómo lo aplicamos en `v6`.
- [**Guía de Skip Rate Bajísimo y Retención**](docs/GUIA_SKIP_RATE_Y_RETENCION.md) — Ingeniería de los primeros 3 segundos, regla de reset visual cada 3–5s, subtítulos, audio y *Saves/Shares*.
- [**Manual de Plots y Guiones Virales**](docs/MANUAL_PLOTS_Y_GUIONES.md) — Los 4 arquetipos ganadores, estructura exacta de 5–7 beats, plantilla JSON y flujo completo hasta el MP4.
- [**Guía Técnica de Producción**](PRODUCTION_GUIDE.md) — Referencia técnica del motor 2.5D, shaders RTX y assets.

## Included Production Videos (`renders/` — v6 Multi-Scene Kinetic)

| Composition ID | Title | Style | Output Script |
| --- | --- | --- | --- |
| `LaExponencialDeLaIa` | *La Exponencial de la IA (Riemann)* | Kinetic Explainer | `npm run render:exponencial` |
| `GoogleYElRsi` | *Google y el RSI (AlphaEvolve)* | Kinetic Explainer | `npm run render:rsi` |
| `LaParadojaDelAvion` | *La Paradoja del Avión (Sesgo)* | Kinetic Explainer | `npm run render:avion` |
| `ElEfectoOverview` | *El Efecto Overview* | Kinetic Explainer | `npm run render:overview` |
| `ElTornilloDeDiezMil` | *El Tornillo de $10,000* | Story + Macro | `npm run render:tornillo` |
| `ElHombreDeLosPudines` | *El Truco de los 12.150 Pudines* | Story + Macro | `npm run render:pudines` |
| `ElSandwichEspacial` | *El Sándwich Prohibido en el Espacio* | Story + Macro | `npm run render:sandwich` |
| `ElNegocioDeLasPiedras` | *Ganó $15M Vendiendo Piedras* | Business + Macro | `npm run render:piedras` |
| `ElTrucoDeRockefeller` | *El Truco de Rockefeller (90%)* | Business + Macro | `npm run render:rockefeller` |
| `LaGuerraDe38Minutos` | *La Guerra de 38 Minutos* | History + Macro | `npm run render:guerra` |
| `WardrobeShowcase` | Visual 4×4 Outfit & Hat Catalog | Utility | — |
| `BoilerplateTemplate` | Starter template for new Reels | Utility | — |

## Neural Spanish Voiceover + Auto-Synced Subtitles Pipeline

Generate broadcast-EQ'd Neural Spanish voiceover (`edge-tts`), ducked cinematic background music, exact word-level synced subtitles (`SubtitleCue[]`), and named animation `BEATS` in **one command**:

```bash
pip install edge-tts
npm run voiceover -- scripts/el-tornillo-de-diez-mil.json
```

This automatically generates:
- `public/videos/<slug>/audio.m4a` — Neural Spanish narration (`es-ES-AlvaroNeural` / `es-ES-ElviraNeural` / `es-MX-JorgeNeural`) with broadcast EQ/compression mixed over a ducked mood-matched soundtrack.
- `src/videos/<slug>/subtitles.ts` — Frame-exact 2–4 word viral `SUBTITLES`, named `BEATS` (`startFrame` / `endFrame` per narrated beat so camera cuts & reactions lock to speech), and exact `DURATION`.

## Quick Start (for Developers & AI Agents)

```bash
npm install
pip install edge-tts
npm run typecheck

# Preview interactively in Remotion Studio
npm run studio

# Render any video
npm run render:tornillo
npm run render:pudines
npm run render:sandwich
```

> **Render Speed Optimization (~12x faster):** `remotion.config.ts` uses `swiftshader` + `jpeg` frame capture + `veryfast` x264, while the WebGL2 RTX / CinemaPost shaders run at quarter-resolution (`180×320`) with 12-step early-out raymarching and zero-blur radial gradients in `CinemaFX` — achieving ~4+ FPS on a 2-CPU headless Linux VM with full RTX lighting!

## Modular Stickman Wardrobe (`22 Outfits + 17 Hats`)

Spawn any Polished Stickman character in **one line** using `<Stickman />` from `src/assets`:

```tsx
import { Stickman } from '../../assets';

<Stickman
  id="chef"
  outfit="chefUniform"   // 22 outfits: doctorCoat, chefUniform, policeUniform, firefighter, astronaut, businessSuit, detectiveTrench, leatherJacket, sportJersey, royalRobe, pirateCoat, ninjaGi, knightArmor, professorTweed, chauffeurUniform, hoodie, tuxedo, flannelApron, denimApron, stripedShirt, stripedSweater, casualTee
  hat="chefToque"        // 17 hats: chefToque, crown, detectiveFedora, policeCap, headband, baseballCap, gradCap, astronautVisor, einsteinHair, chauffeurCap, topHat, orangeCap, beret, beanie, bowlHair, neighborHair, none
  outfitColor="#FAF8F4"
  accentColor="#D63638"
  pose={{ x: 360, y: 820, showLegs: true, face: { eyes: 'happyArc', mouth: 'bigSmile' } }}
/>
```

Preview the full 4×4 visual catalog via the `WardrobeShowcase` composition.

## Architecture

```text
reel-studio/
├── src/
│   ├── Root.tsx                  # Composition registry
│   ├── engine/                   # Reusable 2.5D + WebGL2 RTX + Physics engine (barrel: src/engine/index.ts)
│   │   ├── Camera.tsx            # Keyframed 2.5D cinema camera + smooth easing + shake
│   │   ├── SceneContext.tsx      # Dynamic key-light context feeding character rim-light & shadows
│   │   ├── RtxShader.tsx         # Fast quarter-res 2-pass WebGL2 ray-marched volumetric lighting & shadows
│   │   ├── WaterShader.tsx       # Crystalline WebGL2 water refraction, caustics & ripples
│   │   ├── CinemaPostShader.tsx  # Film LUTs (Kodak 2383 / Ghibli), wet floor reflections & painterly shadow grain
│   │   ├── CinemaFX.tsx          # Zero-blur radial edge bokeh, particles & 35mm halation
│   │   ├── Lighting.tsx          # SVG atmospheric lighting overlays & bulb cones
│   │   ├── Subtitles.tsx         # Viral word-highlighted captions
│   │   ├── Watermark.tsx         # @viralclipstv channel watermark
│   │   └── physics/              # Verlet cloth, fluid, hair & atmosphere systems
│   ├── assets/                   # Reusable modular SVG assets (barrel: src/assets/index.ts)
│   │   ├── characters/           # CharacterRig (Polished Stickman), Wardrobe (22 outfits + 17 hats), Face, Hats, Outfits & presets
│   │   ├── animals/              # Dog, Cat, Butterfly
│   │   ├── props/                # Briefcase, Calendar, CardboardSign, Lightbulb, Radio, WallClock, WaxEnvelope, ParkProps, AcademicProps, Effects
│   │   └── sets/                 # MarketStall, ParkSquare, LectureHall, EnvelopeStage, Produce
│   └── videos/                   # Individual Reel compositions (one folder per video)
│       ├── millon-sin-hablar/
│       ├── el-trato-del-perro/
│       ├── el-truco-de-einstein/
│       ├── _wardrobe-showcase/
│       └── _boilerplate-template/
├── public/videos/<slug>/         # Audio tracks (audio.m4a)
├── tools/                        # Helper scripts (e.g. procedural soundtrack generator)
└── PRODUCTION_GUIDE.md           # Extensive step-by-step guide for creating new viral Reels
```

## Creating a New Video in 5 Minutes

1. Copy `src/videos/_boilerplate-template/` to `src/videos/<your-slug>/`.
2. Import engine & assets cleanly from barrel exports:
   ```ts
   import { Camera, RtxShaderLayer, CinemaPostShaderLayer, Subtitles, Watermark } from '../../engine';
   import { Stickman, Einstein, Mateo, TopHatMan, LectureHallBackdrop, ParkSquare } from '../../assets';
   ```
3. Pick any combination from the 22 outfits + 17 hats in `<Stickman />` (or add new sets/props under `src/assets/`).
4. Place audio at `public/videos/<your-slug>/audio.m4a` (or generate one via `python3 tools/generate_soundtrack.py`).
5. Register the `<Composition />` in `src/Root.tsx` and run `npm run typecheck`.

See [`PRODUCTION_GUIDE.md`](./PRODUCTION_GUIDE.md) for full lighting recipes, character rig poses, camera choreography, and viral pacing guidelines.

## 🎯 V5 Video Virality Reward Model (`reward_model/`)

This repository also includes a standalone, 100% objective **Empirical-Bayes Multiple-Kernel Gaussian Process (MKL-GP) Reward Model (V5)** — complete with the pre-trained checkpoint (`reward_model/artifacts/reward_model_v5.pt`) — to score, rank, and diagnose Reels before publishing:

```bash
pip install -r reward_model/requirements.txt
python3 reward_model/score_video.py renders/*.mp4 --language es --decompose
```

- **Quickstart & API**: [`reward_model/README.md`](./reward_model/README.md)
- **Experiments & Evolution (V1 → V5)**: [`reward_model/docs/EXPERIMENTS_AND_EVOLUTION.md`](./reward_model/docs/EXPERIMENTS_AND_EVOLUTION.md)
- **Empirical Virality Findings**: [`reward_model/docs/FINDINGS_AND_VIRAL_INSIGHTS.md`](./reward_model/docs/FINDINGS_AND_VIRAL_INSIGHTS.md)
- **Studio Evaluation & Before/After Optimization**: [`reward_model/docs/VIDEO_EVALUATION_AND_OPTIMIZATION.md`](./reward_model/docs/VIDEO_EVALUATION_AND_OPTIMIZATION.md)
