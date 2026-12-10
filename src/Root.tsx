import React from 'react';
import { Composition } from 'remotion';
import { VIEW_W, VIEW_H } from './engine/Camera';
import { MillonSinHablar } from './videos/millon-sin-hablar';
import { ElTratoDelPerro } from './videos/el-trato-del-perro';
import { ElTrucoDeEinstein } from './videos/el-truco-de-einstein';
import { ElTornilloDeDiezMil } from './videos/el-tornillo-de-diez-mil';
import { TORNILLO_DURATION } from './videos/el-tornillo-de-diez-mil/subtitles';
import { ElHombreDeLosPudines } from './videos/el-hombre-de-los-pudines';
import { PUDINES_DURATION } from './videos/el-hombre-de-los-pudines/subtitles';
import { ElSandwichEspacial } from './videos/el-sandwich-espacial';
import { SANDWICH_DURATION } from './videos/el-sandwich-espacial/subtitles';
import { BoilerplateTemplate } from './videos/_boilerplate-template';
import { WardrobeShowcase } from './videos/_wardrobe-showcase';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Video 1: "Un Millón Sin Hablar" (@viralclipstv) */}
      <Composition
        id="MillonSinHablar"
        component={MillonSinHablar}
        durationInFrames={2153}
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

      {/* Video 2: "El Perro que Nunca Ladraba" (@viralclipstv) */}
      <Composition
        id="ElTratoDelPerro"
        component={ElTratoDelPerro}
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

      {/* Video 3: "El Truco de Einstein y su Chofer" (@viralclipstv) */}
      <Composition
        id="ElTrucoDeEinstein"
        component={ElTrucoDeEinstein}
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

      {/* Video 4: "El Tornillo de $10,000" — Neural Spanish Voiceover + Synced Subtitles (@viralclipstv) */}
      <Composition
        id="ElTornilloDeDiezMil"
        component={ElTornilloDeDiezMil}
        durationInFrames={TORNILLO_DURATION}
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

      {/* Video 5: "El Truco de los 12.150 Pudines" — Neural Spanish Voiceover + Synced Subtitles (@viralclipstv) */}
      <Composition
        id="ElHombreDeLosPudines"
        component={ElHombreDeLosPudines}
        durationInFrames={PUDINES_DURATION}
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

      {/* Video 6: "El Sándwich Prohibido en el Espacio" — Neural Spanish Voiceover + Synced Subtitles (@viralclipstv) */}
      <Composition
        id="ElSandwichEspacial"
        component={ElSandwichEspacial}
        durationInFrames={SANDWICH_DURATION}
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

      {/* Visual 4x4 Wardrobe Catalog (22 Outfits + 17 Hats) */}
      <Composition
        id="WardrobeShowcase"
        component={WardrobeShowcase}
        durationInFrames={1}
        fps={30}
        width={VIEW_W}
        height={VIEW_H}
      />

      {/* Reusable Boilerplate Starter Template for creating future Reels */}
      <Composition
        id="BoilerplateTemplate"
        component={BoilerplateTemplate}
        durationInFrames={150}
        fps={30}
        width={VIEW_W}
        height={VIEW_H}
      />
    </>
  );
};
