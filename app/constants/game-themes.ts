import { NoteColorTheme } from '@/lib/types/game-theme';

export const NOTE_COLOR_THEMES: Record<string, NoteColorTheme> = {
  DEFAULT: {
    id: 'DEFAULT',
    name: 'Classic',
    description: 'Original Rhyffy colors',
    requiredFeatureId: null,
    colors: {
      circle: '#ef4444',
      triangle: '#3b82f6',
      hexagon: '#10b981',
    },
    rarity: 'common',
  },
  NEON: {
    id: 'NEON',
    name: 'Neon',
    description: 'Vibrant neon colors',
    requiredFeatureId: 'COLOR_NEON',
    colors: {
      circle: '#ff006e',
      triangle: '#00f5ff',
      hexagon: '#39ff14',
    },
    rarity: 'rare',
  },
  CYBER: {
    id: 'CYBER',
    name: 'Cyber',
    description: 'Futuristic cyber colors',
    requiredFeatureId: 'COLOR_CYBER',
    colors: {
      circle: '#06b6d4',
      triangle: '#8b5cf6',
      hexagon: '#f59e0b',
    },
    rarity: 'epic',
  },
  SUNSET: {
    id: 'SUNSET',
    name: 'Sunset',
    description: 'Warm sunset colors',
    requiredFeatureId: 'COLOR_SUNSET',
    colors: {
      circle: '#f97316',
      triangle: '#fbbf24',
      hexagon: '#fb923c',
    },
    rarity: 'rare',
  },
  OCEAN: {
    id: 'OCEAN',
    name: 'Ocean',
    description: 'Deep ocean colors',
    requiredFeatureId: 'COLOR_OCEAN',
    colors: {
      circle: '#0891b2',
      triangle: '#06b6d4',
      hexagon: '#22d3ee',
    },
    rarity: 'epic',
  },
  ROYAL: {
    id: 'ROYAL',
    name: 'Royal Gold',
    description: 'Luxurious gold colors',
    requiredFeatureId: 'COLOR_ROYAL',
    colors: {
      circle: '#eab308',
      triangle: '#fbbf24',
      hexagon: '#fde047',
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
