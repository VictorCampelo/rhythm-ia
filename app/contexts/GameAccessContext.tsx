'use client';

import { DEFAULT_SHAPE_THEME, getShapeById } from '@/constants/game-shapes';
import {
  DEFAULT_PREFERENCES,
  DEFAULT_THEME,
  getThemeById,
} from '@/constants/game-themes';
import { useUserData } from '@/contexts/UserDataContext';
import { NoteShapeTheme } from '@/lib/types/game-shape';
import {
  GameAccessState,
  NoteColorTheme,
  UserPreferences,
} from '@/lib/types/game-theme';
import { audioFeedback } from '@/lib/utils/audio-feedback';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const GameAccessContext = createContext<GameAccessState | null>(null);

export function GameAccessProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const userData = useUserData();
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userData.isAuthenticated) {
      setPreferences(DEFAULT_PREFERENCES);
      setIsLoading(false);
      return;
    }

    const fetchPreferences = async () => {
      try {
        const response = await fetch('/api/user/preferences');
        if (response.ok) {
          const { data } = await response.json();
          setPreferences(data || DEFAULT_PREFERENCES);
        }
      } catch (error) {
        console.error('Failed to fetch preferences:', error);
        setPreferences(DEFAULT_PREFERENCES);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreferences();
  }, [userData.isAuthenticated]);

  useEffect(() => {
    audioFeedback.setClickVolume(
      preferences.clickVolume ?? audioFeedback.getClickVolume()
    );
    audioFeedback.setClickSoundType(
      preferences.clickSoundType ?? audioFeedback.getClickSoundType()
    );
  }, [preferences.clickVolume, preferences.clickSoundType]);

  const ownedThemes = useMemo(() => {
    const themes = ['DEFAULT'];

    if (userData.premiumFeatures.includes('COLOR_NEON')) themes.push('NEON');
    if (userData.premiumFeatures.includes('COLOR_CYBER')) themes.push('CYBER');
    if (userData.premiumFeatures.includes('COLOR_SUNSET'))
      themes.push('SUNSET');
    if (userData.premiumFeatures.includes('COLOR_OCEAN')) themes.push('OCEAN');
    if (userData.premiumFeatures.includes('COLOR_ROYAL')) themes.push('ROYAL');

    return themes;
  }, [userData.premiumFeatures]);

  const ownedShapes = useMemo(() => {
    const shapes = ['DEFAULT'];

    if (userData.premiumFeatures.includes('SHAPE_HEARTS'))
      shapes.push('HEARTS');
    if (userData.premiumFeatures.includes('SHAPE_STARS')) shapes.push('STARS');
    if (userData.premiumFeatures.includes('SHAPE_GEMS')) shapes.push('GEMS');
    if (userData.premiumFeatures.includes('SHAPE_MUSICAL'))
      shapes.push('MUSICAL');

    return shapes;
  }, [userData.premiumFeatures]);

  const hasThemeAccess = (themeId: string): boolean => {
    return ownedThemes.includes(themeId);
  };

  const hasShapeAccess = (shapeId: string): boolean => {
    return ownedShapes.includes(shapeId);
  };

  const resolvedTheme: NoteColorTheme = useMemo(() => {
    const requestedTheme = getThemeById(preferences.activeThemeId);

    if (requestedTheme.requiredFeatureId === null) {
      return requestedTheme;
    }

    if (hasThemeAccess(preferences.activeThemeId)) {
      return requestedTheme;
    }

    return DEFAULT_THEME;
  }, [preferences.activeThemeId, ownedThemes]);

  const resolvedShape: NoteShapeTheme = useMemo(() => {
    const shapeId = preferences.activeShapeId || 'DEFAULT';
    const requestedShape = getShapeById(shapeId);

    if (requestedShape.requiredFeatureId === null) {
      return requestedShape;
    }

    if (hasShapeAccess(shapeId)) {
      return requestedShape;
    }

    return DEFAULT_SHAPE_THEME;
  }, [preferences.activeShapeId, ownedShapes]);

  const canAccess = (featureId: string): boolean => {
    return (
      userData.premiumFeatures.includes(featureId) ||
      userData.hasActiveSubscription
    );
  };

  const refreshPreferences = async () => {
    try {
      const response = await fetch('/api/user/preferences');
      if (response.ok) {
        const { data } = await response.json();
        setPreferences(data || DEFAULT_PREFERENCES);
      }
    } catch (error) {
      console.error('Failed to refresh preferences:', error);
    }
  };

  const value: GameAccessState = useMemo(
    () => ({
      theme: resolvedTheme,
      shape: resolvedShape,
      preferences,
      canAccess,
      hasThemeAccess,
      hasShapeAccess,
      ownedThemes,
      ownedShapes,
      refreshPreferences,
    }),
    [resolvedTheme, resolvedShape, preferences, ownedThemes, ownedShapes]
  );

  if (isLoading) {
    return null;
  }

  return (
    <GameAccessContext.Provider value={value}>
      {children}
    </GameAccessContext.Provider>
  );
}

export function useGameAccess(): GameAccessState {
  const context = useContext(GameAccessContext);
  if (!context) {
    throw new Error('useGameAccess must be used within GameAccessProvider');
  }
  return context;
}
