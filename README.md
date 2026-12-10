# Reel Studio — `@viralclipstv` 2.5D + WebGL2 RTX Stickman Engine

Programmatic, scalable 2.5D animated Reels studio built with **Remotion + React + SVG + WebGL2 RTX Shaders + Crystalline Water + Verlet Physics** featuring our signature **Polished Stickman** character style (`720×1280 @ 30fps`).

## Included Production Videos

| Composition ID | Title | Duration | Output Script |
| --- | --- | --- | --- |
| `MillonSinHablar` | *Un Millón Sin Hablar* | 71.7s (2153 frames) | `npm run render:millon` |
| `ElTratoDelPerro` | *El Perro que Nunca Ladraba* | 30.0s (900 frames) | `npm run render:perro` |
| `ElTrucoDeEinstein` | *El Truco de Einstein y su Chofer* | 30.0s (900 frames) | `npm run render:einstein` |
| `BoilerplateTemplate` | Starter template for new Reels | 5.0s (150 frames) | — |

## Quick Start (for Developers & AI Agents)

```bash
npm install
npm run typecheck

# Preview interactively in Remotion Studio
npm run studio

# Render individual videos or all 3
npm run render:einstein
npm run render:perro
npm run render:millon
npm run render:all
```

> **Linux / Headless VM note:** `remotion.config.ts` sets `swangle` as the OpenGL renderer so WebGL2 RTX and Crystalline Water shaders render reliably on headless Linux without a hardware GPU. If Chrome is installed at a different path, omit `--browser-executable=/usr/bin/google-chrome`.

## Architecture

```text
reel-studio/
├── src/
│   ├── Root.tsx                  # Composition registry
│   ├── engine/                   # Reusable 2.5D + WebGL2 RTX + Physics engine (barrel: src/engine/index.ts)
│   │   ├── Camera.tsx            # Keyframed 2.5D cinema camera + smooth easing + shake
│   │   ├── SceneContext.tsx      # Dynamic key-light context feeding character rim-light & shadows
│   │   ├── RtxShader.tsx         # 2-pass WebGL2 ray-marched volumetric lighting & soft shadows
│   │   ├── WaterShader.tsx       # Crystalline WebGL2 water refraction, caustics & ripples
│   │   ├── CinemaPostShader.tsx  # Film LUTs (Kodak 2383 / Ghibli), wet floor reflections & painterly shadow grain
│   │   ├── CinemaFX.tsx          # Depth-of-field edge bokeh, particles & 35mm halation
│   │   ├── Lighting.tsx          # SVG atmospheric lighting overlays & bulb cones
│   │   ├── Subtitles.tsx         # Viral word-highlighted captions
│   │   ├── Watermark.tsx         # @viralclipstv channel watermark
│   │   └── physics/              # Verlet cloth, fluid, hair & atmosphere systems
│   ├── assets/                   # Reusable modular SVG assets (barrel: src/assets/index.ts)
│   │   ├── characters/           # CharacterRig (Polished Stickman), Face, Hats, Outfits & presets
│   │   ├── animals/              # Dog, Cat, Butterfly
│   │   ├── props/                # Briefcase, Calendar, CardboardSign, Lightbulb, Radio, WallClock, WaxEnvelope, ParkProps, AcademicProps, Effects
│   │   └── sets/                 # MarketStall, ParkSquare, LectureHall, EnvelopeStage, Produce
│   └── videos/                   # Individual Reel compositions (one folder per video)
│       ├── millon-sin-hablar/
│       ├── el-trato-del-perro/
│       ├── el-truco-de-einstein/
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
   import { Einstein, Mateo, TopHatMan, LectureHallBackdrop, ParkSquare } from '../../assets';
   ```
3. Add optional new Hats/Outfits/Props/Sets under `src/assets/` and export them from `src/assets/index.ts`.
4. Place audio at `public/videos/<your-slug>/audio.m4a` (or generate one via `python3 tools/generate_soundtrack.py`).
5. Register the `<Composition />` in `src/Root.tsx` and run `npm run typecheck`.

See [`PRODUCTION_GUIDE.md`](./PRODUCTION_GUIDE.md) for full lighting recipes, character rig poses, camera choreography, and viral pacing guidelines.
