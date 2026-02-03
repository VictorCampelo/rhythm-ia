'use client';

import { DEFAULT_PREFERENCES, DEFAULT_THEME, getThemeById } from '@/constants/game-themes';
import { useUserData } from '@/contexts/UserDataContext';
import { GameAccessState, NoteColorTheme, UserPreferences } from '@/lib/types/game-theme';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const GameAccessContext = createContext<GameAccessState | null>(null);

export function GameAccessProvider({ children }: { children: React.ReactNode }) {
  const userData = useUserData();
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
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

  const ownedThemes = useMemo(() => {
    const themes = ['DEFAULT'];

    if (userData.premiumFeatures.includes('COLOR_NEON')) themes.push('NEON');
    if (userData.premiumFeatures.includes('COLOR_CYBER')) themes.push('CYBER');
    if (userData.premiumFeatures.includes('COLOR_SUNSET')) themes.push('SUNSET');
    if (userData.premiumFeatures.includes('COLOR_OCEAN')) themes.push('OCEAN');
    if (userData.premiumFeatures.includes('COLOR_ROYAL')) themes.push('ROYAL');

    return themes;
  }, [userData.premiumFeatures]);

  const hasThemeAccess = (themeId: string): boolean => {
    return ownedThemes.includes(themeId);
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

  const canAccess = (featureId: string): boolean => {
    return userData.premiumFeatures.includes(featureId) ||
      userData.hasActiveSubscription;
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

  const value: GameAccessState = useMemo(() => ({
    theme: resolvedTheme,
    preferences,
    canAccess,
    hasThemeAccess,
    ownedThemes,
    refreshPreferences,
  }), [resolvedTheme, preferences, ownedThemes]);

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
