import { useUserData } from '@/contexts/UserDataContext';
import {
  ACCESS_LEVELS,
  FEATURE_ACCESS,
  SUBSCRIPTION_FEATURES,
  type AccessLevel,
} from '@/constants/access-control';

export function useAccessControl() {
  const {
    hasActiveSubscription,
    subscriptionType,
    isYearlySubscription,
    subscriptionStatus,
    loading,
  } = useUserData();

  const getUserAccessLevel = (): AccessLevel => {
    if (!hasActiveSubscription) {
      return ACCESS_LEVELS.FREE;
    }

    if (subscriptionType?.includes('plus')) {
      return ACCESS_LEVELS.PREMIUM_PLUS;
    }

    return ACCESS_LEVELS.PREMIUM;
  };

  const canAccess = (feature: keyof typeof FEATURE_ACCESS): boolean => {
    const requiredLevel = FEATURE_ACCESS[feature];
    const userLevel = getUserAccessLevel();

    switch (requiredLevel) {
      case ACCESS_LEVELS.FREE:
        return true;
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

    if (userLevel >= requiredLevel) {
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
