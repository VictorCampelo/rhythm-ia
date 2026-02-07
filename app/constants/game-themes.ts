import { NoteColorTheme } from '@/lib/types/game-theme';

export const NOTE_COLOR_THEMES: Record<string, NoteColorTheme> = {
  DEFAULT: {
    id: 'DEFAULT',
    name: 'Classic',
    description: 'Original Rhyffy colors with classic click sound',
    requiredFeatureId: null,
    colors: {
      circle: '#ef4444',
      triangle: '#3b82f6',
      hexagon: '#10b981',
    },
    soundSettings: {
      primaryWaveform: 'square',
      primaryStartFreq: 1200,
      primaryEndFreq: 600,
      secondaryWaveform: 'triangle',
      secondaryStartFreq: 2400,
      secondaryEndFreq: 800,
      attackTime: 0.002,
      decayTime: 0.035,
      duration: 0.04,
      filterType: 'highpass',
      filterFrequency: 800,
      filterQ: 1,
    },
    rarity: 'common',
  },
  NEON: {
    id: 'NEON',
    name: 'Neon',
    description: 'Vibrant neon colors with sharp, electronic click',
    requiredFeatureId: 'COLOR_NEON',
    colors: {
      circle: '#ff006e',
      triangle: '#00f5ff',
      hexagon: '#39ff14',
    },
    soundSettings: {
      primaryWaveform: 'sawtooth',
      primaryStartFreq: 1500,
      primaryEndFreq: 800,
      secondaryWaveform: 'square',
      secondaryStartFreq: 3000,
      secondaryEndFreq: 1200,
      attackTime: 0.001,
      decayTime: 0.025,
      duration: 0.035,
      filterType: 'lowpass',
      filterFrequency: 2000,
      filterQ: 2,
    },
    rarity: 'rare',
  },
  CYBER: {
    id: 'CYBER',
    name: 'Cyber',
    description: 'Futuristic cyber colors with metallic click sound',
    requiredFeatureId: 'COLOR_CYBER',
    colors: {
      circle: '#06b6d4',
      triangle: '#8b5cf6',
      hexagon: '#f59e0b',
    },
    soundSettings: {
      primaryWaveform: 'triangle',
      primaryStartFreq: 1000,
      primaryEndFreq: 500,
      secondaryWaveform: 'sine',
      secondaryStartFreq: 2000,
      secondaryEndFreq: 1000,
      attackTime: 0.003,
      decayTime: 0.045,
      duration: 0.06,
      filterType: 'bandpass',
      filterFrequency: 1500,
      filterQ: 1.5,
    },
    rarity: 'epic',
  },
  SUNSET: {
    id: 'SUNSET',
    name: 'Sunset',
    description: 'Warm sunset colors with mellow click sound',
    requiredFeatureId: 'COLOR_SUNSET',
    colors: {
      circle: '#f97316',
      triangle: '#fbbf24',
      hexagon: '#fb923c',
    },
    soundSettings: {
      primaryWaveform: 'sine',
      primaryStartFreq: 800,
      primaryEndFreq: 400,
      secondaryWaveform: 'triangle',
      secondaryStartFreq: 1600,
      secondaryEndFreq: 600,
      attackTime: 0.005,
      decayTime: 0.055,
      duration: 0.08,
      filterType: 'lowpass',
      filterFrequency: 1200,
      filterQ: 0.8,
    },
    rarity: 'rare',
  },
  OCEAN: {
    id: 'OCEAN',
    name: 'Ocean',
    description: 'Deep ocean colors with watery click sound',
    requiredFeatureId: 'COLOR_OCEAN',
    colors: {
      circle: '#0891b2',
      triangle: '#06b6d4',
      hexagon: '#22d3ee',
    },
    soundSettings: {
      primaryWaveform: 'sine',
      primaryStartFreq: 600,
      primaryEndFreq: 300,
      secondaryWaveform: 'triangle',
      secondaryStartFreq: 1200,
      secondaryEndFreq: 400,
      attackTime: 0.008,
      decayTime: 0.065,
      duration: 0.09,
      filterType: 'highpass',
      filterFrequency: 400,
      filterQ: 0.7,
    },
    rarity: 'epic',
  },
  ROYAL: {
    id: 'ROYAL',
    name: 'Royal Gold',
    description: 'Luxurious gold colors with regal click sound',
    requiredFeatureId: 'COLOR_ROYAL',
    colors: {
      circle: '#eab308',
      triangle: '#fbbf24',
      hexagon: '#fde047',
    },
    soundSettings: {
      primaryWaveform: 'square',
      primaryStartFreq: 1400,
      primaryEndFreq: 700,
      secondaryWaveform: 'sawtooth',
      secondaryStartFreq: 2800,
      secondaryEndFreq: 1000,
      attackTime: 0.0015,
      decayTime: 0.03,
      duration: 0.045,
      filterType: 'bandpass',
      filterFrequency: 1800,
      filterQ: 2.5,
    },
    rarity: 'legendary',
  },
};

export const DEFAULT_THEME = NOTE_COLOR_THEMES.DEFAULT;

export const DEFAULT_PREFERENCES = {
  activeThemeId: 'DEFAULT',
  activeShapeId: 'DEFAULT',
};

export function getThemeById(themeId: string): NoteColorTheme {
  return NOTE_COLOR_THEMES[themeId] || DEFAULT_THEME;
}

export function getAllThemes(): NoteColorTheme[] {
  return Object.values(NOTE_COLOR_THEMES);
}

export function getPremiumThemes(): NoteColorTheme[] {
  return getAllThemes().filter(theme => theme.requiredFeatureId !== null);
}
