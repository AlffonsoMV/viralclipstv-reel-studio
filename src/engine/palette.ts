/**
 * Exact color tokens sampled from reference frames of the target animation style.
 * Centralizing all palette tokens here makes it effortless to re-skin future videos
 * while keeping 100% consistent ink, shading, and material harmony.
 */
export const PALETTE = {
  // Core ink & shading
  ink: '#241C24',
  inkSoft: '#352A35',
  headWhite: '#FBF9F6',
  headShadow: '#DEDBE0',
  faceRed: '#E85E4A',
  blushPink: '#F6B8C0',
  sweatBlue: '#8FD6FA',

  // Frutas Oscar stall
  awningGreen: '#318454',
  awningGreenDark: '#23633E',
  awningWhite: '#EFF1ED',
  awningWhiteShade: '#D6D9D5',
  signGreen: '#266942',
  signGreenInner: '#E8E3D5',
  pillarTeal: '#357E6D',
  pillarTealDark: '#23594C',

  // Verduras Paco stall
  awningRed: '#D93B2B',
  awningRedDark: '#A8281C',
  signRed: '#7E2829',

  // Neighbor fish stall
  awningBlue: '#2E6DB4',
  fishCounterBlue: '#9CA8C2',
  fishCounterBlueDark: '#7C88A4',

  // Architecture & Wood
  extWall: '#ECE5D5',
  tileBg: '#EFF2EE',
  tileGrout: '#D8DDD7',
  shelfWood: '#A4713E',
  shelfWoodDark: '#784E26',
  crateLight: '#D8A262',
  crateMid: '#C68F50',
  crateDark: '#9D6935',
  counterLipTop: '#B5834B',
  counterLipFront: '#966736',
  counterPlankTop: '#D5A05A',
  counterPlankBot: '#BC8C51',
  counterSeam: '#A7773F',
  floorLight: '#E5DDD0',
  floorDark: '#D2B494',

  // Characters
  oscarCapTop: '#F8B557',
  oscarCapMid: '#F29A38',
  oscarCapDark: '#D97C22',
  oscarCapVisor: '#2D242C',
  oscarShirtBase: '#E95A3F',
  oscarShirtDark: '#B83924',
  oscarShirtGrid: '#91291A',
  oscarApron: '#469758',
  oscarApronDark: '#337542',
  pencilYellow: '#F0C74A',
  pencilWood: '#E8C59B',

  tophatBlack: '#221E2A',
  tophatHighlight: '#5A5568',
  tophatBand: '#A82E32',
  tophatBowtie: '#DC3434',
  tophatGold: '#F0C850',

  pacoBeret: '#282534',
  pacoBeretHighlight: '#474358',
  pacoHair: '#E0DFE4',
  pacoShirt: '#9A2E34',
  pacoShirtDark: '#6A1C21',
  pacoApron: '#4482C8',
  pacoApronDark: '#2E609A',

  customerHair: '#68442C',
  customerStripeOrange: '#D97B38',
  customerStripeWhite: '#F5EFE6',

  neighborGreen: '#4E9456',
  neighborLight: '#D8E8D6',
  neighborScarf: '#D94336',

  // Props
  briefcaseBrown: '#9C5B2E',
  briefcaseDark: '#733E1B',
  briefcaseInterior: '#DC3E2E',
  briefcaseGold: '#F2C94C',
  cashYellow: '#F5DA7A',
  cashOrange: '#E8A844',

  radioRed: '#DC4732',
  radioDark: '#A62F1F',
  radioDial: '#F5E7B8',
  radioSpeaker: '#E6E2DC',

  calendarRed: '#C8282B',
  calendarPaper: '#F6F4EF',

  envelopeDark: '#262434',
  envelopeFlap: '#322F42',
  envelopeGold: '#E8C148',
  waxRed: '#D42828',
  waxRedDark: '#9A1A1A',
  cardBg: '#F7F3EA',
  cardGold: '#DFBC42',

  cardboardBg: '#C89458',
  cardboardDark: '#A0703B',

  // Lighting & UI
  subtitleWhite: '#FFFFFF',
  subtitleYellow: '#F7CF4E',
  subtitleStroke: '#120E14',
  nightTint: '#111A3D',
  bulbGlow: '#FFF2B8',
} as const;

/** Default stroke width in world coordinates (world width ~1400) */
export const STROKE = {
  thick: 6,
  medium: 4.5,
  thin: 3,
  fine: 2,
} as const;
