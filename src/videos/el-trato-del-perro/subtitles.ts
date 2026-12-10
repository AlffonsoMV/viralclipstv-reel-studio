import { SubtitleCue } from '../../engine/types';

/**
 * Spanish viral narrative captions for "El Perro que Nunca Ladraba" (@viralclipstv)
 * 30 seconds (900 frames @ 30fps)
 */
export const PERRO_SUBTITLES: SubtitleCue[] = [
  // Shot 1 (0..119): Hook with the millionaire's bet
  {
    startFrame: 6,
    endFrame: 56,
    words: [
      { text: 'Le' },
      { text: 'apostaron' },
      { text: 'un' },
      { text: 'millón', highlight: true },
    ],
  },
  {
    startFrame: 57,
    endFrame: 118,
    words: [
      { text: 'a' },
      { text: 'que' },
      { text: 'su' },
      { text: 'perro', highlight: true },
      { text: 'no' },
      { text: 'aguantaba' },
      { text: 'sin' },
      { text: 'ladrar.' },
    ],
  },

  // Shot 2 (120..209): Setup — Bruno looks angelic, Mateo accepts!
  {
    startFrame: 124,
    endFrame: 205,
    words: [
      { text: 'Una' },
      { text: 'hora', highlight: true },
      { text: 'en' },
      { text: 'silencio...' },
      { text: '¡trato' },
      { text: 'hecho!', highlight: true },
    ],
  },

  // Shot 3 (210..329): Escalation 1 — Tuxedo Cat struts right in front of Bruno
  {
    startFrame: 218,
    endFrame: 274,
    words: [
      { text: 'El' },
      { text: 'millonario' },
      { text: 'jugó' },
      { text: 'sucio:', highlight: true },
    ],
  },
  {
    startFrame: 275,
    endFrame: 326,
    words: [
      { text: 'primero' },
      { text: 'le' },
      { text: 'soltó' },
      { text: 'un' },
      { text: 'gato', highlight: true },
      { text: 'en' },
      { text: 'la' },
      { text: 'nariz...' },
    ],
  },

  // Shot 4 (330..439): Escalation 2 — Pigeons + Butterfly on nose
  {
    startFrame: 338,
    endFrame: 435,
    words: [
      { text: 'Luego' },
      { text: 'palomas' },
      { text: 'y' },
      { text: 'una' },
      { text: 'mariposa.', highlight: true },
      { text: '¡Y' },
      { text: 'nada!' },
    ],
  },

  // Shot 5 (440..549): Escalation 3 — Giant juicy bone waved in his face!
  {
    startFrame: 448,
    endFrame: 500,
    words: [
      { text: 'Hasta' },
      { text: 'un' },
      { text: 'hueso' },
      { text: 'gigante', highlight: true },
      { text: 'en' },
      { text: 'su' },
      { text: 'cara...' },
    ],
  },
  {
    startFrame: 501,
    endFrame: 546,
    words: [
      { text: '¡Ni' },
      { text: 'un' },
      { text: 'solo' },
      { text: 'ladrido!', highlight: true },
    ],
  },

  // Shot 6 (550..659): Climax — Midnight under Victorian streetlamp, briefcase handed over
  {
    startFrame: 560,
    endFrame: 655,
    words: [
      { text: 'Cayó' },
      { text: 'la' },
      { text: 'noche.' },
      { text: 'El' },
      { text: 'millón', highlight: true },
      { text: 'era' },
      { text: 'suyo.' },
    ],
  },

  // Shot 7 (660..739): Mateo celebrates, TopHatMan walks away defeated
  {
    startFrame: 666,
    endFrame: 735,
    words: [
      { text: 'Mateo' },
      { text: 'saltaba' },
      { text: 'de' },
      { text: 'alegría...', highlight: true },
    ],
  },

  // Shot 8 (740..899): Visual Irony Twist!
  {
    startFrame: 748,
    endFrame: 810,
    words: [
      { text: 'Pero' },
      { text: 'nadie' },
      { text: 'sabía' },
      { text: 'el' },
      { text: 'secreto...', highlight: true },
    ],
  },
  {
    startFrame: 814,
    endFrame: 896,
    words: [
      { text: '¡El' },
      { text: 'gato', highlight: true },
      { text: 'era' },
      { text: 'su' },
      { text: 'cómplice!', highlight: true },
    ],
  },
];
