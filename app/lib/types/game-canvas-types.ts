export interface FrequencyAnalysis {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
}

export type NoteType = 'bass' | 'mid' | 'treble' | 'full';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface OnsetData {
  time: number;
  frequency: FrequencyAnalysis;
  strength: number;
  type: NoteType;
  patternId?: string;
  flux: number;
  noteStyle?: 'single' | 'stream';
  subOnsets?: OnsetData[];
  endTime?: number;
  duration?: number;
  isGem?: boolean;
}

export interface ClickablePoint {
  id: string;
  time: number;
  x: number;
  y: number;
  isActive: boolean;
  wasClicked: boolean;
  number: number;
  groupNumber: number;
  groupId: string;
  type: 'circle';
  noteType: 'bass' | 'mid' | 'treble' | 'full';
  noteStyle: 'single' | 'stream';
  requiredHits?: number;
  hits?: number;
  endTime?: number;
  duration?: number;
  color: string;
  intensity: number;
  spawnTime: number;
  isGroupComplete: boolean;
  clickTime?: number;
  isClickable: boolean;
  isNextInSequence: boolean;
  isGem?: boolean;
}

export interface ClickResult {
  accuracy: 'perfect' | 'good' | 'ok' | 'early' | 'miss';
  points: number;
  combo: boolean;
  noteType: string;
  position: { x: number; y: number };
  isGroupComplete?: boolean;
  wasOutOfSequence?: boolean;
  skippedNotes?: number;
  color?: string;
  groupNumber?: number;
}

export interface GenerationSettings {
  // create-groups.ts
  minGroupSize: number;
  maxGroupSize: number;
  maxTimeGapMs: number;

  // position-manager.ts
  minSpacing: number;
  groupSpacing: number;

  // positions.ts
  minDist: number;
  radius: number;

  // pattern controls
  angleMinDegrees: number;
  flowStrength: number;
  flowDamping: number;
  groupAngleCosineThreshold: number;

  // Audio Analysis Settings
  onsetSensitivity: number;
  bassThreshold: number;
  midThreshold: number;
  trebleThreshold: number;
  minOnsetInterval: number;

  // Classification Weights
  energyWeight: number;
  centroidWeight: number;
  fluxBoost: number;

  // Frequency Bands (End ratios)
  bassEnd: number;
  midEnd: number;
  trebleEnd: number;

  // Technical Analysis
  hopSize: number;
  fluxWindow: number;
  smoothFactor: number;
  peakWeight: number;
  autoSnapManualNotes: boolean;
}

export interface AudioStats {
  flux: { mean: number; median: number; std: number; max: number; min: number };
  rms: { mean: number; median: number; std: number; max: number; min: number };
  bass: { mean: number; median: number; max: number; min: number };
  mid: { mean: number; median: number; max: number; min: number };
  treble: { mean: number; median: number; max: number; min: number };
  frameCount: number;
  history: {
    flux: number[];
    rms: number[];
    bass: number[];
    mid: number[];
    treble: number[];
  };
}

export interface GenerationResult {
  points: ClickablePoint[];
  groups: ClickablePoint[][];
  settings: GenerationSettings;
  audioStats?: AudioStats;
}
