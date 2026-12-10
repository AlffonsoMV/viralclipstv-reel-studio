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
import { ElNegocioDeLasPiedras } from './videos/el-negocio-de-las-piedras';
import { PIEDRAS_DURATION } from './videos/el-negocio-de-las-piedras/subtitles';
import { ElTrucoDeRockefeller } from './videos/el-truco-de-rockefeller';
import { ROCKEFELLER_DURATION } from './videos/el-truco-de-rockefeller/subtitles';
import { LaGuerraDe38Minutos } from './videos/la-guerra-de-38-minutos';
import { GUERRA_DURATION } from './videos/la-guerra-de-38-minutos/subtitles';
import { GoogleYElRsi } from './videos/google-y-el-rsi';
import { RSI_DURATION } from './videos/google-y-el-rsi/subtitles';
import { LaExponencialDeLaIa } from './videos/la-exponencial-de-la-ia';
import { EXPONENCIAL_DURATION } from './videos/la-exponencial-de-la-ia/subtitles';
import { ElEfectoOverview } from './videos/el-efecto-overview';
import { OVERVIEW_DURATION } from './videos/el-efecto-overview/subtitles';
import { LaParadojaDelAvion } from './videos/la-paradoja-del-avion';
import { AVION_DURATION } from './videos/la-paradoja-del-avion/subtitles';
import { ElHombreQueVendioLaTorreEiffel } from './videos/el-hombre-que-vendio-la-torre-eiffel';
import { EIFFEL_DURATION } from './videos/el-hombre-que-vendio-la-torre-eiffel/subtitles';
import { SobrevivioADosBombasAtomicas } from './videos/sobrevivio-a-dos-bombas-atomicas';
import { YAMAGUCHI_DURATION } from './videos/sobrevivio-a-dos-bombas-atomicas/subtitles';
import { ElEspiaQueEnganoAHitler } from './videos/el-espia-que-engano-a-hitler';
import { GARBO_DURATION } from './videos/el-espia-que-engano-a-hitler/subtitles';
import { LaGuerraDeLosEmus } from './videos/la-guerra-de-los-emus';
import { EMU_DURATION } from './videos/la-guerra-de-los-emus/subtitles';
import { GanoLaLoteria14Veces } from './videos/gano-la-loteria-14-veces';
import { MANDEL_DURATION } from './videos/gano-la-loteria-14-veces/subtitles';
import { BoilerplateTemplate } from './videos/_boilerplate-template';
import { WardrobeShowcase } from './videos/_wardrobe-showcase';

const DEFAULT_PROPS = {
  showSubtitles: true,
  showWatermark: true,
  watermarkText: '@viralclipstv',
  rtxEnabled: true,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="MillonSinHablar" component={MillonSinHablar} durationInFrames={2153} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElTratoDelPerro" component={ElTratoDelPerro} durationInFrames={900} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElTrucoDeEinstein" component={ElTrucoDeEinstein} durationInFrames={900} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElTornilloDeDiezMil" component={ElTornilloDeDiezMil} durationInFrames={TORNILLO_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElHombreDeLosPudines" component={ElHombreDeLosPudines} durationInFrames={PUDINES_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElSandwichEspacial" component={ElSandwichEspacial} durationInFrames={SANDWICH_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />

      {/* A/B Niche Experiment Batch (4 Topics: Weird Business, Rockefeller, Geopolitics War, Google AI RSI) */}
      <Composition id="ElNegocioDeLasPiedras" component={ElNegocioDeLasPiedras} durationInFrames={PIEDRAS_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElTrucoDeRockefeller" component={ElTrucoDeRockefeller} durationInFrames={ROCKEFELLER_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="LaGuerraDe38Minutos" component={LaGuerraDe38Minutos} durationInFrames={GUERRA_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="GoogleYElRsi" component={GoogleYElRsi} durationInFrames={RSI_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />

      {/* High-Substance & Mystery Batch (10th Rendered MP4 Milestone on GitHub!) */}
      <Composition id="LaExponencialDeLaIa" component={LaExponencialDeLaIa} durationInFrames={EXPONENCIAL_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElEfectoOverview" component={ElEfectoOverview} durationInFrames={OVERVIEW_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="LaParadojaDelAvion" component={LaParadojaDelAvion} durationInFrames={AVION_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />

      {/* v7 Turbo Dynamic Batch (Low Skip-Rate, 14–18 Cuts, Word-Synced Punches & SFX) */}
      <Composition id="ElHombreQueVendioLaTorreEiffel" component={ElHombreQueVendioLaTorreEiffel} durationInFrames={EIFFEL_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="SobrevivioADosBombasAtomicas" component={SobrevivioADosBombasAtomicas} durationInFrames={YAMAGUCHI_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="ElEspiaQueEnganoAHitler" component={ElEspiaQueEnganoAHitler} durationInFrames={GARBO_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="LaGuerraDeLosEmus" component={LaGuerraDeLosEmus} durationInFrames={EMU_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />
      <Composition id="GanoLaLoteria14Veces" component={GanoLaLoteria14Veces} durationInFrames={MANDEL_DURATION} fps={30} width={VIEW_W} height={VIEW_H} defaultProps={DEFAULT_PROPS} />

      {/* Studio Utilities */}
      <Composition id="WardrobeShowcase" component={WardrobeShowcase} durationInFrames={1} fps={30} width={VIEW_W} height={VIEW_H} />
      <Composition id="BoilerplateTemplate" component={BoilerplateTemplate} durationInFrames={150} fps={30} width={VIEW_W} height={VIEW_H} />
    </>
  );
};
