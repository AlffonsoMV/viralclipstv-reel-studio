import { SubtitleCue } from '../../engine';

/**
 * Spanish viral narrative captions for "El Truco de Einstein y su Chofer" (@viralclipstv)
 * 30 seconds (900 frames @ 30fps)
 */
export const EINSTEIN_SUBTITLES: SubtitleCue[] = [
  // Act 1 (0..219): The setup — Einstein & his chauffeur who memorized the lecture
  {
    startFrame: 6,
    endFrame: 108,
    words: [
      { text: 'Einstein', highlight: true },
      { text: 'daba' },
      { text: 'tantas' },
      { text: 'charlas' },
      { text: 'que' },
      { text: 'su' },
      { text: 'chofer', highlight: true },
      { text: 'se' },
      { text: 'la' },
      { text: 'sabía' },
      { text: 'de' },
      { text: 'memoria.' },
    ],
  },
  {
    startFrame: 112,
    endFrame: 214,
    words: [
      { text: '«Maestro,' },
      { text: 'hoy' },
      { text: 'doy' },
      { text: 'yo', highlight: true },
      { text: 'la' },
      { text: 'conferencia' },
      { text: 'y' },
      { text: 'usted' },
      { text: 'descansa».' },
    ],
  },

  // Act 2 (220..389): Outfit swap & nailed the lecture!
  {
    startFrame: 224,
    endFrame: 312,
    words: [
      { text: 'Se' },
      { text: 'cambiaron', highlight: true },
      { text: 'el' },
      { text: 'abrigo' },
      { text: 'y' },
      { text: 'la' },
      { text: 'gorra.' },
      { text: 'Nadie' },
      { text: 'los' },
      { text: 'conocía.' },
    ],
  },
  {
    startFrame: 316,
    endFrame: 386,
    words: [
      { text: 'El' },
      { text: 'chofer' },
      { text: 'subió' },
      { text: 'al' },
      { text: 'escenario...' },
      { text: '¡y' },
      { text: 'lo' },
      { text: 'clavó!', highlight: true },
    ],
  },

  // Act 3 (390..629): The impossible question from the professor!
  {
    startFrame: 396,
    endFrame: 506,
    words: [
      { text: 'Pero' },
      { text: 'un' },
      { text: 'profesor', highlight: true },
      { text: 'levantó' },
      { text: 'la' },
      { text: 'mano' },
      { text: 'con' },
      { text: 'una' },
      { text: 'ecuación' },
      { text: 'imposible.', highlight: true },
    ],
  },
  {
    startFrame: 512,
    endFrame: 624,
    words: [
      { text: 'Todo' },
      { text: 'el' },
      { text: 'auditorio' },
      { text: 'quedó' },
      { text: 'en' },
      { text: 'silencio.' },
      { text: 'El' },
      { text: 'chofer' },
      { text: 'sudaba', highlight: true },
      { text: 'frío...' },
    ],
  },

  // Act 4 (630..899): The legendary comedic punchline!
  {
    startFrame: 634,
    endFrame: 730,
    words: [
      { text: 'Pero' },
      { text: 'sonrió' },
      { text: 'tranquilo' },
      { text: 'y' },
      { text: 'dijo:' },
      { text: '«Esa' },
      { text: 'pregunta' },
      { text: 'es' },
      { text: 'tan' },
      { text: 'fácil...»', highlight: true },
    ],
  },
  {
    startFrame: 734,
    endFrame: 824,
    words: [
      { text: '«...que' },
      { text: 'la' },
      { text: 'va' },
      { text: 'a' },
      { text: 'responder' },
      { text: 'mi' },
      { text: 'chofer,', highlight: true },
      { text: 'en' },
      { text: 'primera' },
      { text: 'fila».' },
    ],
  },
  {
    startFrame: 828,
    endFrame: 896,
    words: [
      { text: 'Y' },
      { text: 'Einstein', highlight: true },
      { text: 'se' },
      { text: 'levantó' },
      { text: 'y' },
      { text: 'dio' },
      { text: 'la' },
      { text: 'mejor' },
      { text: 'clase', highlight: true },
      { text: 'de' },
      { text: 'su' },
      { text: 'vida.' },
    ],
  },
];
