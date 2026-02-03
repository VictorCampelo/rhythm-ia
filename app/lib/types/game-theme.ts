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
}

export interface GameAccessState {
  theme: NoteColorTheme;
  preferences: UserPreferences;
  canAccess: (featureId: string) => boolean;
  hasThemeAccess: (themeId: string) => boolean;
  ownedThemes: string[];
  refreshPreferences: () => Promise<void>;
}
