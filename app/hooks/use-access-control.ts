import {
  ACCESS_LEVELS,
  FEATURE_ACCESS,
  SUBSCRIPTION_FEATURES,
  type AccessLevel,
} from '@/constants/access-control';
import { useUserData } from '@/contexts/UserDataContext';
import { useCallback, useMemo } from 'react';

export function useAccessControl() {
  const {
    hasActiveSubscription,
    subscriptionType,
    isYearlySubscription,
    subscriptionStatus,
    premiumFeatures,
    isAuthenticated,
    loading,
  } = useUserData();

  const getUserAccessLevel = useCallback((): AccessLevel => {
    if (!isAuthenticated) return ACCESS_LEVELS.FREE;

    if (!hasActiveSubscription) {
      return ACCESS_LEVELS.FREE;
    }

    if (subscriptionType?.toLowerCase().includes('plus')) {
      return ACCESS_LEVELS.PREMIUM_PLUS;
    }

    return ACCESS_LEVELS.PREMIUM;
  }, [isAuthenticated, hasActiveSubscription, subscriptionType]);

  const userAccessLevel = useMemo(
    () => getUserAccessLevel(),
    [getUserAccessLevel]
  );

  const featureToPurchaseMap = useMemo<Record<string, string>>(
    () => ({
      STUDIO_BASIC: 'studio_access',
      STUDIO_ADVANCED: 'studio_access',
      UPLOAD_BASIC: 'music_upload',
      UPLOAD_UNLIMITED: 'music_upload',
      GAME_PRACTICE_MODE: 'practice_mode',
      GAME_REPLAY_SYSTEM: 'replay_system',
      GAME_ADVANCED_STATS: 'advanced_stats',
      MUSIC_EXCLUSIVE: 'exclusive_music',
      MUSIC_PREMIUM_SONGS: 'exclusive_music',
    }),
    []
  );

  const guestFeatures = useMemo<Set<keyof typeof FEATURE_ACCESS>>(
    () =>
      new Set([
        'MUSIC_LIBRARY_BASIC',
        'GAME_BASIC',
        'COMMUNITY_BASIC',
        'POINTS_BASIC',
      ]),
    []
  );

  const premiumFeaturesSet = useMemo(
    () => new Set(premiumFeatures),
    [premiumFeatures]
  );

  const canAccess = useCallback(
    (feature: keyof typeof FEATURE_ACCESS): boolean => {
      if (loading) return false;

      const requiredLevel = FEATURE_ACCESS[feature];

      if (requiredLevel === ACCESS_LEVELS.FREE) {
        if (guestFeatures.has(feature)) return true;
        return isAuthenticated;
      }

      if (!isAuthenticated) return false;

      const featureId = feature.toLowerCase();
      if (premiumFeaturesSet.has(featureId)) return true;

      const purchaseId = featureToPurchaseMap[feature];
      if (purchaseId && premiumFeaturesSet.has(purchaseId)) return true;

      switch (requiredLevel) {
        case ACCESS_LEVELS.PREMIUM:
          return (
            userAccessLevel === ACCESS_LEVELS.PREMIUM ||
            userAccessLevel === ACCESS_LEVELS.PREMIUM_PLUS
          );
        case ACCESS_LEVELS.PREMIUM_PLUS:
          return userAccessLevel === ACCESS_LEVELS.PREMIUM_PLUS;
        default:
          return false;
      }
    },
    [
      loading,
      isAuthenticated,
      premiumFeaturesSet,
      featureToPurchaseMap,
      guestFeatures,
      userAccessLevel,
    ]
  );

  const getFeatureAccessLevel = useCallback(
    (feature: keyof typeof FEATURE_ACCESS): AccessLevel => {
      return FEATURE_ACCESS[feature];
    },
    []
  );

  const getAvailableFeatures = useCallback((): string[] => {
    if (!subscriptionType) {
      return Object.keys(FEATURE_ACCESS).filter(
        feature =>
          FEATURE_ACCESS[feature as keyof typeof FEATURE_ACCESS] ===
          ACCESS_LEVELS.FREE
      );
    }

    const features =
      SUBSCRIPTION_FEATURES[
        subscriptionType as keyof typeof SUBSCRIPTION_FEATURES
      ];
    return features ? [...features] : [];
  }, [subscriptionType]);

  const isPremium = useCallback((): boolean => {
    return userAccessLevel !== ACCESS_LEVELS.FREE;
  }, [userAccessLevel]);

  const isPremiumPlus = useCallback((): boolean => {
    return userAccessLevel === ACCESS_LEVELS.PREMIUM_PLUS;
  }, [userAccessLevel]);

  const levelWeights = useMemo<Record<AccessLevel, number>>(
    () => ({
      [ACCESS_LEVELS.FREE]: 0,
      [ACCESS_LEVELS.PREMIUM]: 1,
      [ACCESS_LEVELS.PREMIUM_PLUS]: 2,
    }),
    []
  );

  const getUpgradeMessage = useCallback(
    (feature: keyof typeof FEATURE_ACCESS): string => {
      const requiredLevel = FEATURE_ACCESS[feature];

      if (levelWeights[userAccessLevel] >= levelWeights[requiredLevel]) {
        return '';
      }

      switch (requiredLevel) {
        case ACCESS_LEVELS.PREMIUM:
          return 'Upgrade to Premium to access this feature';
        case ACCESS_LEVELS.PREMIUM_PLUS:
          return 'Upgrade to Premium Plus to access this feature';
        default:
          return 'Upgrade required to access this feature';
      }
    },
    [userAccessLevel, levelWeights]
  );

  const userSubscription = useMemo(
    () => ({
      hasActiveSubscription,
      subscriptionType,
      isYearlySubscription,
      subscriptionStatus,
    }),
    [
      hasActiveSubscription,
      subscriptionType,
      isYearlySubscription,
      subscriptionStatus,
    ]
  );

  return {
    loading,
    canAccess,
    getFeatureAccessLevel,
    getAvailableFeatures,
    isPremium,
    isPremiumPlus,
    getUserAccessLevel,
    getUpgradeMessage,
    userSubscription,
  };
}
