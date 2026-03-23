export interface NoteColors {
  circle: string;
  triangle: string;
  hexagon: string;
}

export interface ClickSoundSettings {
  // Primary oscillator
  primaryWaveform: OscillatorType; // 'sine' | 'square' | 'sawtooth' | 'triangle'
  primaryStartFreq: number; // Starting frequency in Hz
  primaryEndFreq: number; // Ending frequency in Hz

  // Secondary oscillator (optional)
  secondaryWaveform?: OscillatorType;
  secondaryStartFreq?: number;
  secondaryEndFreq?: number;

  // Envelope settings
  attackTime: number; // Attack time in seconds
  decayTime: number; // Decay time in seconds
  duration: number; // Total sound duration in seconds

  // Filter settings
  filterType?: BiquadFilterType;
  filterFrequency?: number;
  filterQ?: number;

  // Impact settings
  noiseAmount?: number; // Amount of white noise to mix in (0-1)
}

export type ClickSoundType =
  | 'default'
  | 'soft'
  | 'hard'
  | 'electronic'
  | 'drum'
  | 'wood'
  | 'glass'
  | 'metal'
  | 'sci-fi'
  | 'snare'
  | 'cowbell'
  | 'laser'
  | 'bubble'
  | 'theme';

export interface NoteColorTheme {
  id: string;
  name: string;
  description: string;
  requiredFeatureId: string | null;
  colors: NoteColors;
  soundSettings?: ClickSoundSettings; // Optional sound customization
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface UserPreferences {
  activeThemeId: string;
  activeShapeId?: string;
  clickVolume?: number;
  clickSoundType?: ClickSoundType;
}

export interface GameAccessState {
  theme: NoteColorTheme;
  shape: import('./game-shape').NoteShapeTheme;
  preferences: UserPreferences;
  canAccess: (featureId: string) => boolean;
  hasThemeAccess: (themeId: string) => boolean;
  hasShapeAccess: (shapeId: string) => boolean;
  ownedThemes: string[];
  ownedShapes: string[];
  refreshPreferences: () => Promise<void>;
}
