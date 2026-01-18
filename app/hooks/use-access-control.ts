import {
  ACCESS_LEVELS,
  FEATURE_ACCESS,
  SUBSCRIPTION_FEATURES,
  type AccessLevel,
} from '@/constants/access-control';
import { useUserData } from '@/contexts/UserDataContext';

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

  const getUserAccessLevel = (): AccessLevel => {
    if (!isAuthenticated) return ACCESS_LEVELS.FREE;

    if (!hasActiveSubscription) {
      return ACCESS_LEVELS.FREE;
    }

    if (subscriptionType?.toLowerCase().includes('plus')) {
      return ACCESS_LEVELS.PREMIUM_PLUS;
    }

    return ACCESS_LEVELS.PREMIUM;
  };

  const canAccess = (feature: keyof typeof FEATURE_ACCESS): boolean => {
    if (loading) return false;

    // 1. Check if it's a FREE feature (still requires login if not explicitly allowed for guests)
    const requiredLevel = FEATURE_ACCESS[feature];

    // Explicit list of features allowed for non-logged in users (guests)
    const guestFeatures: (keyof typeof FEATURE_ACCESS)[] = [
      'MUSIC_LIBRARY_BASIC',
      'GAME_BASIC',
      'COMMUNITY_BASIC',
      'POINTS_BASIC',
    ];

    if (requiredLevel === ACCESS_LEVELS.FREE) {
      if (guestFeatures.includes(feature)) return true;
      return isAuthenticated;
    }

    if (!isAuthenticated) return false;

    // 2. Check purchased features (Store purchases)
    // Feature keys in FEATURE_ACCESS usually map to specific IDs in premiumFeatures
    // We'll normalize the check by checking both the key and common variations
    const featureId = feature.toLowerCase();
    if (premiumFeatures.includes(featureId)) return true;

    // Special mapping for common feature names to purchase IDs
    const featureToPurchaseMap: Record<string, string> = {
      STUDIO_BASIC: 'studio_access',
      STUDIO_ADVANCED: 'studio_access',
      UPLOAD_BASIC: 'music_upload',
      UPLOAD_UNLIMITED: 'music_upload',
      GAME_PRACTICE_MODE: 'practice_mode',
      GAME_REPLAY_SYSTEM: 'replay_system',
      GAME_ADVANCED_STATS: 'advanced_stats',
      MUSIC_EXCLUSIVE: 'exclusive_music',
      MUSIC_PREMIUM_SONGS: 'exclusive_music',
    };

    const purchaseId = featureToPurchaseMap[feature];
    if (purchaseId && premiumFeatures.includes(purchaseId)) return true;

    // 3. Check subscription level
    const userLevel = getUserAccessLevel();

    switch (requiredLevel) {
      case ACCESS_LEVELS.PREMIUM:
        return (
          userLevel === ACCESS_LEVELS.PREMIUM ||
          userLevel === ACCESS_LEVELS.PREMIUM_PLUS
        );
      case ACCESS_LEVELS.PREMIUM_PLUS:
        return userLevel === ACCESS_LEVELS.PREMIUM_PLUS;
      default:
        return false;
    }
  };

  const getFeatureAccessLevel = (
    feature: keyof typeof FEATURE_ACCESS
  ): AccessLevel => {
    return FEATURE_ACCESS[feature];
  };

  const getAvailableFeatures = (): string[] => {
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
  };

  const isPremium = (): boolean => {
    return getUserAccessLevel() !== ACCESS_LEVELS.FREE;
  };

  const isPremiumPlus = (): boolean => {
    return getUserAccessLevel() === ACCESS_LEVELS.PREMIUM_PLUS;
  };

  const getUpgradeMessage = (feature: keyof typeof FEATURE_ACCESS): string => {
    const requiredLevel = FEATURE_ACCESS[feature];
    const userLevel = getUserAccessLevel();

    const levelWeights: Record<AccessLevel, number> = {
      [ACCESS_LEVELS.FREE]: 0,
      [ACCESS_LEVELS.PREMIUM]: 1,
      [ACCESS_LEVELS.PREMIUM_PLUS]: 2,
    };

    if (levelWeights[userLevel] >= levelWeights[requiredLevel]) {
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
  };

  return {
    loading,
    canAccess,
    getFeatureAccessLevel,
    getAvailableFeatures,
    isPremium,
    isPremiumPlus,
    getUserAccessLevel,
    getUpgradeMessage,
    userSubscription: {
      hasActiveSubscription,
      subscriptionType,
      isYearlySubscription,
      subscriptionStatus,
    },
  };
}
