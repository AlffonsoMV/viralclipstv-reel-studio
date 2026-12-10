export interface CameraState {
  /** World-space X coordinate centered in viewport */
  cx: number;
  /** World-space Y coordinate centered in viewport */
  cy: number;
  /** Zoom factor (1.0 = 720 world units span the 720px viewport width) */
  zoom: number;
  /** Rotation in degrees */
  rotate?: number;
  /** Optional shake amplitude in px */
  shake?: number;
}

export interface CameraKeyframe extends CameraState {
  frame: number;
  ease?: 'linear' | 'easeInOut' | 'easeOut' | 'easeIn' | 'easeOutBack';
}

export type EyeStyle =
  | 'normal'
  | 'wide'
  | 'squint'
  | 'happyArc'
  | 'closedLine'
  | 'angry'
  | 'xPain'
  | 'skeptical'
  | 'sad'
  | 'sideRight'
  | 'sideLeft'
  | 'winkRight'
  | 'winkLeft';

export type BrowStyle =
  | 'none'
  | 'neutral'
  | 'raised'
  | 'furrowed'
  | 'sad'
  | 'skeptical'
  | 'skepticalRight'
  | 'pacoWhite'
  | 'pacoAngry';

export type MouthStyle =
  | 'smile'
  | 'bigSmile'
  | 'openO'
  | 'shoutO'
  | 'flat'
  | 'frown'
  | 'sadArc'
  | 'smirk'
  | 'smirkLeft'
  | 'zipped'
  | 'zipping'
  | 'gritted'
  | 'sneezePuff'
  | 'smallO'
  | 'biteFist'
  | 'none';

export type HandShape =
  | 'round'
  | 'open'
  | 'point'
  | 'fist'
  | 'grab'
  | 'thumbsUp';

export interface FaceConfig {
  eyes?: EyeStyle;
  brows?: BrowStyle;
  mouth?: MouthStyle;
  /** 0..1 progress when mouth is 'zipping' */
  zipProgress?: number;
  /** 0..1 blush cheek puff intensity */
  blush?: number;
  /** 0..1 face redness (0 = white, 1 = bright red) */
  redness?: number;
  /** Show Paco-style eyeglasses */
  glasses?: boolean;
  /** Animated diagonal shine sweep on glasses (0..1) */
  glassesGlint?: number;
  /** Show mustache (Neighbor) */
  mustache?: boolean;
  /** Show sweat drops on temples */
  sweat?: boolean;
  /** Show cartoon anger steam puffs (Paco furious / Oscar red face) */
  steam?: boolean;
  /** Slight horizontal gaze offset in world px */
  lookX?: number;
  /** Slight vertical gaze offset in world px */
  lookY?: number;
  /** Automatic natural blink override (0 = open, 1 = closed) */
  blink?: number;
  /** Animation frame for steam/sweat micro-motion */
  frame?: number;
}

export interface ArmPose {
  /** Elbow & hand relative to character center (0,0 = mid-torso) */
  elbow: [number, number];
  hand: [number, number];
  showHandDot?: boolean;
  handShape?: HandShape;
  handRotate?: number;
}

export interface CharacterPose {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  /** 2.5D head turn (-1 = looking far left, 0 = front, +1 = looking far right) */
  headTurn?: number;
  /** Head tilt in degrees */
  headTilt?: number;
  /** Head vertical bob offset */
  headBob?: number;
  /** Body lean in degrees */
  bodyLean?: number;
  /** Body vertical offset */
  bodyBob?: number;
  /** Volume-preserving squash & stretch (-0.25 = tall stretch, +0.25 = wide squash) */
  squash?: number;
  /** Secondary follow-through offset for hat/apron/pencil */
  secondaryLag?: number;
  /** Show legs (false when standing behind counter) */
  showLegs?: boolean;
  /** Optional leg spread / walk phase */
  walkPhase?: number;
  face?: FaceConfig;
  leftArm?: ArmPose;
  rightArm?: ArmPose;
  /** Show pencil behind ear (Oscar) */
  hasPencil?: boolean;
  /** Animation frame for subtle auto-blinks & micro-motion */
  frame?: number;
}

export interface SubtitleWord {
  text: string;
  highlight?: boolean;
  /** Exact frame the narrator starts this word (karaoke-style TurboSubtitles) */
  startFrame?: number;
}

export interface SubtitleCue {
  startFrame: number;
  endFrame: number;
  words: SubtitleWord[];
}

export interface WatermarkKeyframe {
  startFrame: number;
  endFrame: number;
  x: number;
  y: number;
  opacity?: number;
}
