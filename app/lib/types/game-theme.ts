export interface NoteColors {
  circle: string;
  triangle: string;
  hexagon: string;
}

export interface NoteColorTheme {
  id: string;
  name: string;
  description: string;
  requiredFeatureId: string | null;
  colors: NoteColors;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface UserPreferences {
  activeThemeId: string;
  activeShapeId?: string;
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
