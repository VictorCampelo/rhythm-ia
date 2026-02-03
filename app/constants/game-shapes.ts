import { NoteShapeTheme } from '@/lib/types/game-shape';

export const NOTE_SHAPE_THEMES: Record<string, NoteShapeTheme> = {
  DEFAULT: {
    id: 'DEFAULT',
    name: 'Classic Shapes',
    description: 'Original note shapes',
    requiredFeatureId: null,
    shapes: {
      circle: 'circle',
      triangle: 'diamond',
      hexagon: 'hexagon',
    },
    rarity: 'common',
  },
  HEARTS: {
    id: 'HEARTS',
    name: 'Hearts',
    description: 'Lovely heart-shaped notes',
    requiredFeatureId: 'SHAPE_HEARTS',
    shapes: {
      circle: 'heart',
      triangle: 'heart',
      hexagon: 'heart',
    },
    rarity: 'rare',
  },
  STARS: {
    id: 'STARS',
    name: 'Stars',
    description: 'Shining star-shaped notes',
    requiredFeatureId: 'SHAPE_STARS',
    shapes: {
      circle: 'star',
      triangle: 'star',
      hexagon: 'star',
    },
    rarity: 'epic',
  },
  GEMS: {
    id: 'GEMS',
    name: 'Gems',
    description: 'Precious gem-shaped notes',
    requiredFeatureId: 'SHAPE_GEMS',
    shapes: {
      circle: 'gem',
      triangle: 'gem',
      hexagon: 'gem',
    },
    rarity: 'epic',
  },
  MUSICAL: {
    id: 'MUSICAL',
    name: 'Musical Notes',
    description: 'Musical note-shaped notes',
    requiredFeatureId: 'SHAPE_MUSICAL',
    shapes: {
      circle: 'note',
      triangle: 'note',
      hexagon: 'note',
    },
    rarity: 'legendary',
  },
};

export const DEFAULT_SHAPE_THEME = NOTE_SHAPE_THEMES.DEFAULT;

export function getShapeById(shapeId: string): NoteShapeTheme {
  return NOTE_SHAPE_THEMES[shapeId] || DEFAULT_SHAPE_THEME;
}

export function getAllShapes(): NoteShapeTheme[] {
  return Object.values(NOTE_SHAPE_THEMES);
}

export function getPremiumShapes(): NoteShapeTheme[] {
  return getAllShapes().filter(shape => shape.requiredFeatureId !== null);
}
